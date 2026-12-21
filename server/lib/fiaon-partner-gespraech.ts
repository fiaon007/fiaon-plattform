// ═══════════════════════════════════════════════════════════════════════════
// FIAON — DAS GESPRÄCH BEIM VORSORGE-PARTNER: PROFIL, TERMIN, KALENDER, MAILS, ERINNERUNG (E-617, 21.12.2026)
//
// Regeln und Texte: shared/fiaon-partner-gespraech.ts · Kern (Einwilligung, Buchung, Sperren): server/lib/fiaon-koop-lieferung.ts
// Terminseite des Kunden: server/lib/fiaon-vorsorge.ts · Tabellen: db/migrations/147_partner_gespraech.sql
//
// ── DIE TÜREN ─────────────────────────────────────────────────────────────
//   gespraechProfil         was der Kunde vom Partner sieht — aus der Partner-Akte (Telefon, Büro, Foto) und seinem Profil
//   terminVerschieben       Kunde (Terminseite) oder Partner (Partnerbereich) — unter derselben Partner-Sperre wie die Buchung
//   partnerAbsagen          der Partner kann nicht: Der Kunde bekommt sofort den Weg zu einem neuen Termin
//   ergebnisSetzen          nur OB das Gespräch stattfand
//   partnerSichtVorsorge    was sein Partnerbereich zeigt (ergänzt koopPartnerSicht)
//   partnerTerminMail / kundeTerminMail   Terminkarte, Kalenderdatei, ein Knopf
//   partnerKalenderFeed / terminIcs       Kalender-Abo des Partners, Einzeldatei für beide
//   gespraechLauf           alle 10 Minuten: Erinnerungen an den Kunden (Vortag, eine Stunde vorher), Morgenüberblick an den Partner
//
// ── WAS HIER GILT ─────────────────────────────────────────────────────────
//   · Private Adressen gehen nie an Kunden: Die Vertragsanschrift und die Vertragsmail werden für die Kundenseite NICHT gelesen —
//     nur die Büroanschrift der Partner-Akte und das, was der Partner in seinem Profil für Kunden hinterlegt.
//   · Jede Mail an den Kunden gehört zu einem Termin, den er selbst gebucht hat. Werbung ist hier keine.
//   · Das Repo ist öffentlich (E-242): keine Partner- oder Kundendaten in dieser Datei.
// ═══════════════════════════════════════════════════════════════════════════
import { createHmac, timingSafeEqual } from "node:crypto";
import { sqlPool } from "./db-pool";
import { absoluteUrl } from "../fiaon-base-url";
import { berlinToday, formatBerlin } from "./fiaon-time";
import { icsKalender, type IcsEreignis } from "./fiaon-ics";
import { angebotLesen, type AngebotZeile } from "./fiaon-global-angebot";
import { koopDatenAus } from "./fiaon-global-angebot-koop";
import { koopFreieTermine, koopPartnerLink, koopSchalterAus, ensureKoopTabellen } from "./fiaon-koop-lieferung";
import { koopBerechnungAusgesetzt } from "@shared/fiaon-koop-empfehlung";
import { koopPartnerAnrede, koopPartnerName } from "@shared/fiaon-global-angebot-koop";
import { koopTerminArtText, KOOP_TERMIN_ARTEN } from "@shared/fiaon-koop-lieferung";
import { VORSORGE_TEXTE, vorsorgeFiaonSatz, vorsorgeRollenZeile, vorsorgeRolle, vorsorgeRolleGueltig } from "@shared/fiaon-vorsorge";
import {
  GESPRAECH_ERGEBNISSE, GESPRAECH_THEMEN, gespraechErgebnisText, gespraechGoogleLink, gespraechKalenderKunde, gespraechKalenderPartner, gespraechProfilPruefen,
  gespraechTag, gespraechTagLang, gespraechTelefonLink, gespraechTelefonText, gespraechTerminLang, gespraechUhr,
  type GespraechErgebnis, type GespraechProfil, type GespraechTerminWorte,
} from "@shared/fiaon-partner-gespraech";

type Lauf = any;
type Ergebnis<T = Record<string, unknown>> = ({ ok: true } & T) | { ok: false; status: number; error: string; code?: string };
const nein = (error: string, status = 400, code?: string) => ({ ok: false as const, status, error, ...(code ? { code } : {}) });
/** Derselbe Sperrschlüssel wie im Kern: Eine Buchung und ein Verschieben greifen nie gleichzeitig nach derselben Zeit. */
const SPERRE_KLASSE = 7385;
const ESC = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ═══════════════════════════════════════════════════════════════════════════
// SIGNIERTE ADRESSEN: Foto und Kalenderdatei (ohne Anmeldung, in Mails verwendbar)
// ═══════════════════════════════════════════════════════════════════════════
function geheimnis(): string { return process.env.SESSION_SECRET || process.env.MAKE_WEBHOOK_URL || "fiaon-dev-invoice-secret"; }
function signatur(inhalt: string): string { return createHmac("sha256", geheimnis()).update(inhalt).digest("hex").slice(0, 24); }
function stimmt(inhalt: string, sig: unknown): boolean {
  const a = Buffer.from(signatur(inhalt)); const b = Buffer.from(String(sig ?? ""));
  return a.length === b.length && timingSafeEqual(a, b);
}
export function gespraechFotoPfad(dokumentId: number): string { return `/api/fiaon/koop/foto/${dokumentId}.${signatur(`koop-foto.${dokumentId}`)}.jpg`; }
export async function gespraechFotoLesen(datei: string): Promise<{ mime: string; inhalt: Buffer } | null> {
  const m = String(datei ?? "").match(/^(\d{1,9})\.([0-9a-f]{24})(?:\.jpg)?$/);
  if (!m || !stimmt(`koop-foto.${m[1]}`, m[2])) return null;
  const [d] = (await sqlPool`SELECT mime, inhalt FROM fiaon_partner_dokumente WHERE id = ${Number(m[1])} AND art = 'foto' AND entfernt_am IS NULL`) as any[];
  return d ? { mime: String(d.mime), inhalt: Buffer.from(d.inhalt) } : null;
}
type Seite = "kunde" | "partner";
export function terminIcsPfad(kontaktId: number, fuer: Seite): string {
  return `/api/fiaon/koop/termin/${kontaktId}.${fuer}.${signatur(`koop-termin.${fuer}.${kontaktId}`)}.ics`;
}

// ═══════════════════════════════════════════════════════════════════════════
// DAS PROFIL
// ═══════════════════════════════════════════════════════════════════════════
export interface GespraechProfilIntern {
  profil: GespraechProfil;
  /** ohne „Partner von FIAON“ */
  rolleRoh: string;
  video: string | null;
  /** zusätzliche Adresse für neue Termine */
  meldungAn: string | null;
  /** schalter.profil — für die Themen (gespraechThemenFuer) */
  eigen: Record<string, unknown>;
  /** FIAON berechnet diesem Partner einen Betrag je Termin — dann sagt es die Seite (§ 5a Abs. 4 UWG). */
  verguetet: boolean;
}
const lesbar = (v: unknown) => String(v ?? "").trim();
/**
 * Was der Kunde vom Partner sieht. Reihenfolge je Feld: sein Profil (Partnerbereich) → Partner-Akte. Die Anschrift ist IMMER die der
 * Partner-Akte („Büro“), nie die Vertragsanschrift; die E-Mail nur aus Profil oder Hauptkontakt, nie die Vertragsadresse.
 */
export async function gespraechProfil(z: AngebotZeile, l: Lauf = sqlPool): Promise<GespraechProfilIntern> {
  const d = koopDatenAus(z);
  const s = koopSchalterAus(z);
  const p = (s.profil && typeof s.profil === "object" ? s.profil : {}) as Record<string, unknown>;
  let akte: any = null; let foto: any = null;
  try {
    [akte] = (await l`
      SELECT f.id, f.telefon, f.strasse, f.hausnummer, f.plz, f.ort,
             (SELECT k.email FROM fiaon_partner_kontakte k WHERE k.firma_id = f.id AND k.entfernt_am IS NULL AND NULLIF(TRIM(k.email), '') IS NOT NULL ORDER BY k.haupt DESC, k.id LIMIT 1) AS k_email
        FROM fiaon_partner_firmen f WHERE f.angebot_id = ${Number(z.id)} AND f.archiviert_am IS NULL ORDER BY f.id LIMIT 1`) as any[];
    if (akte) [foto] = (await l`SELECT id FROM fiaon_partner_dokumente WHERE firma_id = ${Number(akte.id)} AND art = 'foto' AND entfernt_am IS NULL ORDER BY id DESC LIMIT 1`) as any[];
  } catch (e) { console.error("[GESPRÄCH] Partner-Akte:", e instanceof Error ? e.message : e); }
  const strasse = [lesbar(akte?.strasse), lesbar(akte?.hausnummer)].filter(Boolean).join(" ");
  const plzOrt = [lesbar(akte?.plz), lesbar(akte?.ort)].filter(Boolean).join(" ");
  const telefon = lesbar(p.telefon) || lesbar(akte?.telefon);
  const name = `${lesbar(d.partner.vorname)} ${lesbar(d.partner.nachname)}`.trim();
  return {
    profil: {
      name,
      herrFrau: d.partner.anrede === "Herr" || d.partner.anrede === "Frau" ? `${d.partner.anrede} ${lesbar(d.partner.nachname)}` : name,
      rolle: vorsorgeRollenZeile(s.rolle, d.partner.anrede),
      foto: foto ? gespraechFotoPfad(Number(foto.id)) : null,
      vorstellung: lesbar(p.vorstellung) || null,
      telefon: telefon ? gespraechTelefonText(telefon) : null,
      email: lesbar(p.email) || lesbar(akte?.k_email) || null,
      angaben: lesbar(p.angaben) || null,
      buero: strasse && plzOrt ? { strasse, plzOrt, karte: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${strasse}, ${plzOrt}`)}` } : null,
    },
    rolleRoh: vorsorgeRolle(s.rolle, d.partner.anrede),
    video: lesbar(p.video) || null,
    meldungAn: lesbar(p.meldungAn) || null,
    eigen: p, verguetet: !koopBerechnungAusgesetzt(s) && d.parameter.preisCents > 0,
  };
}
async function schalterErgaenzen(z: AngebotZeile, neu: Record<string, unknown>): Promise<void> {
  await sqlPool`UPDATE fiaon_global_angebote SET schalter = COALESCE(schalter, '{}'::jsonb) || ${sqlPool.json(neu as any)}, updated_at = NOW() WHERE id = ${Number(z.id)}`;
}
async function vertragVerlauf(z: AngebotZeile, wer: string, satz: string): Promise<void> {
  const { verlaufAngebot } = await import("./fiaon-global-angebot");
  await verlaufAngebot(Number(z.id), wer, satz);
}
/** Der Partner pflegt, was Kunden von ihm sehen (Partnerbereich › Profil). */
export async function profilSetzen(z: AngebotZeile, roh: any, wer: string): Promise<Ergebnis<{ meldung: string }>> {
  const p = gespraechProfilPruefen(roh);
  if (!p.ok) return nein(p.error);
  const rolle = String(roh?.rolle ?? "").replace(/\s+/g, " ").trim();
  if (!vorsorgeRolleGueltig(rolle)) return nein("Bitte geben Sie Ihre Berufsbezeichnung nur mit Buchstaben an (höchstens 60 Zeichen).");
  await schalterErgaenzen(z, { profil: p.wert, ...(rolle ? { rolle } : {}) });
  await vertragVerlauf(z, wer, "Profil für die Terminseite geändert (Partnerbereich).");
  return { ok: true, meldung: "Gespeichert. So sehen Ihre Kunden Sie ab sofort." };
}
/** Neues Foto aus dem Partnerbereich — landet als Dokument „Foto“ in der Partner-Akte; das jüngste gilt. */
export async function fotoSetzen(z: AngebotZeile, base64: unknown, wer: string): Promise<Ergebnis<{ meldung: string }>> {
  const roh = String(base64 ?? "").replace(/^data:image\/(?:jpeg|png);base64,/, "");
  if (!roh || roh.length > 8_000_000 || !/^[A-Za-z0-9+/=\s]+$/.test(roh)) return nein("Bitte ein Foto als JPG oder PNG wählen, höchstens 5 MB.");
  const [f] = (await sqlPool`SELECT id FROM fiaon_partner_firmen WHERE angebot_id = ${Number(z.id)} AND archiviert_am IS NULL ORDER BY id LIMIT 1`) as any[];
  if (!f) return nein("Ihr Foto ließ sich gerade nicht ablegen. Schreiben Sie uns kurz an support@fiaon.com.", 409);
  const { dokumentAblegen } = await import("./fiaon-partner-crm");
  const r = await dokumentAblegen({ firmaId: Number(f.id), art: "foto", titel: "Foto für die Terminseite" }, { buffer: Buffer.from(roh, "base64"), originalname: "foto.jpg" }, wer);
  return r.ok ? { ok: true, meldung: "Ihr neues Foto ist auf der Seite." } : nein(r.error, r.status);
}

// ═══════════════════════════════════════════════════════════════════════════
// EIN TERMIN: Zeile → Worte, Kalender
// ═══════════════════════════════════════════════════════════════════════════
const endeVon = (k: any) => new Date(new Date(k.termin_beginn).getTime() + Number(k.termin_dauer_min || 60) * 60_000);
const kundeName = (k: any) => `${lesbar(k.vorname)} ${lesbar(k.nachname)}`.trim() || "Kunde";
const bueroText = (p: GespraechProfil) => (p.buero ? `${p.buero.strasse}, ${p.buero.plzOrt}` : null);
/** Ist der Termin abgesagt? Ein Zeichen für alle: abgesagt_am, storniert (nie übermittelt) oder reklamiert. */
export const terminAbgesagt = (k: any): boolean => !!k.abgesagt_am || k.status === "storniert" || k.status === "reklamiert";

export function terminWorte(k: any, i: GespraechProfilIntern, fuer: Seite, link: string | null): GespraechTerminWorte {
  if (fuer === "partner") {
    return gespraechKalenderPartner({ kunde: kundeName(k), themen: String(k.thema ?? ""), art: String(k.termin_art), telefon: k.telefon ? gespraechTelefonText(k.telefon) : null, email: k.email ?? null, nachricht: k.notiz ?? null, buero: bueroText(i.profil), video: i.video, bereich: link });
  }
  return gespraechKalenderKunde({ partner: i.profil.name, rolle: i.profil.rolle, themen: String(k.thema ?? ""), art: String(k.termin_art), telefonKunde: k.telefon ? gespraechTelefonText(k.telefon) : null, telefonPartner: i.profil.telefon, emailPartner: i.profil.email, buero: bueroText(i.profil), video: i.video, seite: link });
}
function ereignis(k: any, i: GespraechProfilIntern, fuer: Seite, link: string | null): IcsEreignis {
  const w = terminWorte(k, i, fuer, link);
  return {
    uid: `koop-gespraech-${Number(k.id)}@fiaon.com`, stempel: new Date(k.geaendert_am ?? k.created_at), beginn: new Date(k.termin_beginn), ende: endeVon(k),
    titel: w.titel, beschreibung: w.beschreibung, ort: w.ort, url: link, sequenz: Number(k.kal_sequenz ?? 0),
    status: terminAbgesagt(k) ? "CANCELLED" : "CONFIRMED",
    alarme: terminAbgesagt(k) ? [] : [{ minutenVorher: fuer === "partner" ? 15 : 60, text: w.titel }],
  };
}
async function kundenSeite(personId: number): Promise<string> { return (await import("./fiaon-vorsorge")).vorsorgeLink(personId); }

/** Die einzelne Kalenderdatei (Knopf auf der Seite, Verweis in den Mails). */
export async function terminIcs(datei: string): Promise<{ ics: string; dateiname: string } | null> {
  const m = String(datei ?? "").match(/^(\d{1,12})\.(kunde|partner)\.([0-9a-f]{24})\.ics$/);
  if (!m || !stimmt(`koop-termin.${m[2]}.${m[1]}`, m[3])) return null;
  await ensureKoopTabellen();
  const [k] = (await sqlPool`SELECT * FROM fiaon_koop_kontakte WHERE id = ${Number(m[1])}`) as any[];
  const z = k ? await angebotLesen({ id: Number(k.angebot_id) }) : null;
  if (!k || !z) return null;
  const i = await gespraechProfil(z);
  const link = m[2] === "partner" ? koopPartnerLink(z) : await kundenSeite(Number(k.person_id));
  return { ics: icsKalender({ ereignisse: [ereignis(k, i, m[2] as Seite, link)] }), dateiname: "Gespraech.ics" };
}
/** Das Kalender-Abo des Partners — alle Termine ab 30 Tage zurück; abgesagte verschwinden von selbst. */
export async function partnerKalenderFeed(z: AngebotZeile): Promise<string> {
  await ensureKoopTabellen();
  const i = await gespraechProfil(z);
  const zeilen = (await sqlPool`
    SELECT * FROM fiaon_koop_kontakte WHERE angebot_id = ${Number(z.id)} AND status = 'uebermittelt' AND abgesagt_am IS NULL
       AND termin_beginn > NOW() - INTERVAL '30 days' ORDER BY termin_beginn LIMIT 600`) as any[];
  return icsKalender({ abo: { name: "FIAON Gespräche", beschreibung: "Ihre Gespräche mit FIAON-Kunden" }, ereignisse: zeilen.map((k) => ereignis(k, i, "partner", koopPartnerLink(z))) });
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE MAILS — Terminkarte, ein Knopf, Kalenderdatei
// ═══════════════════════════════════════════════════════════════════════════
const SCHRIFT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
/** Die Karte des Partners in der Kundenmail: Foto, Name, Rolle, Direktkontakt. Tabellen, weil Mails nichts anderes sicher können. */
export function partnerKarteMail(p: GespraechProfil): string {
  const zeile = (href: string, t: string) => `<a href="${ESC(href)}" style="color:#1d4ed8;text-decoration:none;">${ESC(t)}</a>`;
  const kontakt = [p.telefon ? zeile(gespraechTelefonLink(p.telefon), p.telefon) : "", p.email ? zeile(`mailto:${p.email}`, p.email) : "", p.buero ? ESC(`${p.buero.strasse}, ${p.buero.plzOrt}`) : ""].filter(Boolean).join("<br />");
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:6px 0 20px;background:#f4f7fc;border-radius:16px;"><tr>
${p.foto ? `<td width="112" style="padding:16px 0 16px 16px;vertical-align:top;"><img src="${ESC(absoluteUrl(p.foto))}" width="96" height="120" alt="${ESC(p.name)}" style="display:block;width:96px;height:120px;object-fit:cover;object-position:50% 12%;border-radius:12px;" /></td>` : ""}
<td style="padding:18px 18px 16px;vertical-align:middle;font:400 14px/1.6 ${SCHRIFT};color:#475569;"><span style="font:600 17px/1.3 ${SCHRIFT};color:#0f2044;">${ESC(p.name)}</span><br />${ESC(p.rolle)}${kontakt ? `<br />${kontakt}` : ""}</td></tr></table>`;
}
async function senden(an: string, betreff: string, absaetze: string, ein: {
  anrede: string; event: string; personId: number | null; absender: "welcome" | "team"; baustein: Record<string, unknown>; ics?: string | null;
}): Promise<{ ok: boolean; messageId: string | null; grund?: string }> {
  const { freitextSenden } = await import("../mail/motor");
  const r = await freitextSenden({
    an, betreff, text: absaetze, anrede: ein.anrede, absender: ein.absender, baustein: ein.baustein as any,
    anhaenge: ein.ics ? [{ name: "Gespraech.ics", inhalt: Buffer.from(ein.ics, "utf8") }] : undefined,
  });
  const { mailProtokoll } = await import("./fiaon-mail-log");
  await mailProtokoll({ event: ein.event, personId: ein.personId, empfaenger: an, status: r.ok ? "versandt" : "fehlgeschlagen", grund: r.grund ?? null, payload: { betreff }, ausgeloestVon: "Gespräch beim Partner (Automatik)", brevoMessageId: r.messageId });
  return r;
}
const kopf = { kopfSatz: "Ihr persönliches Gespräch", rechtsSatz: "FIAON empfiehlt keine Produkte. Das Gespräch führt Ihr Gesprächspartner selbst." };

export type PartnerMailArt = "neu" | "verschoben" | "abgesagt";
/** Die Mail an den Partner — rein (Vorschau und Prüfstand nutzen dieselbe Funktion). */
export function partnerMailInhalt(z: AngebotZeile, k: any, ew: any, i: GespraechProfilIntern, art: PartnerMailArt, vorher?: Date | null): { betreff: string; text: string; baustein: Record<string, unknown> } {
  const d = koopDatenAus(z); const wer = kundeName(k); const wann = gespraechTerminLang(k.termin_beginn);
  const link = koopPartnerLink(z); const w = terminWorte(k, i, "partner", link);
  const selbst = String(ew?.kanal ?? "") === "kundenbereich";
  const kurz = `${gespraechTagLang(k.termin_beginn).replace(/^(\w{2})\w*/, "$1")}, ${gespraechUhr(k.termin_beginn)} Uhr`;
  const daten = [
    { label: "Wann", wert: `${ESC(wann)} · ${Number(k.termin_dauer_min)} Min.` }, { label: "Wie", wert: ESC(artGross(k.termin_art)) },
    { label: "Thema", wert: ESC(k.thema) },
    ...(k.telefon ? [{ label: "Telefon", wert: `<a href="${ESC(gespraechTelefonLink(k.telefon))}" style="color:#1d4ed8;text-decoration:none;">${ESC(gespraechTelefonText(k.telefon))}</a>` }] : []),
    ...(k.email ? [{ label: "E-Mail", wert: `<a href="mailto:${ESC(k.email)}" style="color:#1d4ed8;text-decoration:none;">${ESC(k.email)}</a>` }] : []),
  ];
  const kalender = { ics: absoluteUrl(terminIcsPfad(Number(k.id), "partner")), google: ESC(gespraechGoogleLink(w, new Date(k.termin_beginn), endeVon(k))) };
  const kopfFuerPartner = { kopfSatz: "Partner-Kooperation", rechtsSatz: `Kooperationsvertrag ${ESC(d.ref)}.`, automatischSatz: "Diese Nachricht kommt aus Ihrem FIAON-Partnerbereich." };
  if (art === "abgesagt") {
    return {
      betreff: `Abgesagt: ${wer}, ${kurz}`,
      text: `${wer} hat den Termin am ${wann} abgesagt. Die Zeit ist in Ihrem Kalender wieder frei.\n\nBitte rufen Sie dazu nicht mehr an und löschen Sie die Daten, soweit Sie sie nicht aufbewahren müssen.`,
      baustein: { ...kopfFuerPartner, titel: `${ESC(wer)} hat abgesagt`, marke: "Termin entfällt", knopf: { text: "Partnerbereich öffnen", url: link }, kalender: { ics: kalender.ics, entfernen: true } },
    };
  }
  if (art === "verschoben") {
    return {
      betreff: `Neue Zeit: ${wer}, ${kurz}`,
      text: `${wer} hat den Termin selbst verschoben${vorher ? `, bisher war es ${gespraechTerminLang(vorher)}` : ""}.`,
      baustein: { ...kopfFuerPartner, titel: `${ESC(wer)} kommt zu einer neuen Zeit`, marke: "Termin verschoben", daten, knopf: { text: "Termin ansehen", url: link }, kalender },
    };
  }
  return {
    betreff: `Neuer Termin: ${wer}, ${kurz}`,
    text: [
      `${wer} freut sich auf ein Gespräch mit Ihnen${selbst ? " und hat den Termin selbst gebucht" : ""}.`,
      ...(k.notiz ? [`Nachricht für Sie: „${k.notiz}“`] : []),
    ].join("\n\n"),
    baustein: {
      ...kopfFuerPartner, titel: `${ESC(wer)} möchte mit Ihnen sprechen`, marke: k.ersatz_fuer_id ? "Ersatztermin" : "Neuer Termin", daten,
      knopf: { text: "Im Partnerbereich ansehen", url: link }, kalender,
      fussnote: `Einwilligung: ${ESC(formatBerlin(new Date(ew.erteilt_am)))}, ${selbst ? "vom Kunden selbst auf der Terminseite erteilt" : "am Telefon erteilt"} (Fassung ${ESC(ew.fassung)}). Sie umfasst Ihren Anruf und Ihre E-Mail zu diesem Gespräch, den Wortlaut zeigen wir Ihnen gern. Bitte informieren Sie beim ersten Kontakt nach Art. 14 DSGVO und nutzen Sie die Daten nur für dieses Gespräch.`,
    },
  };
}
const artGross = (a: unknown) => { const t = koopTerminArtText(a); return t === "vor Ort" ? "In Ihrem Büro" : t; };

export async function partnerTerminMail(z: AngebotZeile, k: any, ew: any, art: PartnerMailArt, vorher?: Date | null): Promise<{ ok: boolean; messageId: string | null; grund?: string }> {
  const d = koopDatenAus(z); const i = await gespraechProfil(z);
  const m = partnerMailInhalt(z, k, ew, i, art, vorher);
  const ics = art === "abgesagt" ? null : icsKalender({ ereignisse: [ereignis(k, i, "partner", koopPartnerLink(z))] });
  const ein = { anrede: `${koopPartnerAnrede(d.partner)},`, event: art === "neu" ? "koop_kontakt_partner" : art === "verschoben" ? "koop_termin_verschoben_partner" : "koop_widerruf_partner", personId: z.person_id != null ? Number(z.person_id) : null, absender: "team" as const, baustein: m.baustein, ics };
  const r = await senden(d.partner.email, m.betreff, m.text, ein);
  // Zweite Adresse (z. B. das Büropostfach): zusätzlich, ihr Ergebnis entscheidet nichts.
  if (r.ok && i.meldungAn && i.meldungAn.toLowerCase() !== String(d.partner.email).toLowerCase()) await senden(i.meldungAn, m.betreff, m.text, ein).catch((e) => console.error("[GESPRÄCH] zweite Adresse:", e));
  return r;
}

export type KundeMailArt = "gebucht" | "verschoben_kunde" | "verschoben_partner" | "abgesagt_partner" | "erinnerung_tag" | "erinnerung_stunde";
export function kundeMailInhalt(k: any, i: GespraechProfilIntern, art: KundeMailArt, seite: string, vorher?: Date | null): { betreff: string; text: string; baustein: Record<string, unknown> } {
  const p = i.profil; const wann = gespraechTerminLang(k.termin_beginn); const w = terminWorte(k, i, "kunde", seite);
  const nummer = k.telefon ? gespraechTelefonText(k.telefon) : "";
  const wie = k.termin_art === "telefon" ? `Anruf unter ${ESC(nummer)}`
    : k.termin_art === "video" ? (i.video ? `<a href="${ESC(i.video)}" style="color:#1d4ed8;">Video-Link öffnen</a>` : "Video, der Link kommt per E-Mail")
      : p.buero ? `Im Büro: ${ESC(p.buero.strasse)}, ${ESC(p.buero.plzOrt)}` : "Vor Ort";
  const daten = [{ label: "Wann", wert: ESC(wann) }, { label: "Dauer", wert: `${Number(k.termin_dauer_min)} Minuten, kostenlos` }, { label: "Wie", wert: wie }, { label: "Thema", wert: ESC(k.thema) }];
  const kalender = { ics: absoluteUrl(terminIcsPfad(Number(k.id), "kunde")), google: ESC(gespraechGoogleLink(w, new Date(k.termin_beginn), endeVon(k))) };
  const basis = { ...kopf, automatischSatz: "Sie bekommen diese Nachricht, weil Sie einen Termin gebucht haben.", signatur: partnerKarteMail(p), daten, kalender, knopf: { text: "Termin ansehen oder verschieben", url: seite } };
  const vorbereitung = "Sie müssen nichts vorbereiten. Wenn Sie mögen, legen Sie sich Ihre Fragen bereit.";
  const kommt = k.termin_art === "telefon" ? `${p.name} ruft Sie zur vereinbarten Zeit an.` : k.termin_art === "video" ? `Sie treffen ${p.name} per Video.` : `${p.name} erwartet Sie im Büro.`;
  switch (art) {
    case "verschoben_kunde":
      return { betreff: `Neue Zeit: ${wann}`, text: `Ihr neuer Termin steht${vorher ? ` (bisher ${gespraechTerminLang(vorher)})` : ""}. ${kommt}`, baustein: { ...basis, titel: "Ihr Termin ist verschoben", marke: "Neue Zeit" } };
    case "verschoben_partner":
      return { betreff: `${p.name} schlägt eine neue Zeit vor: ${wann}`, text: `${p.name} musste Ihren Termin verlegen${vorher ? `, bisher war es ${gespraechTerminLang(vorher)}` : ""}. Passt Ihnen die neue Zeit? Dann müssen Sie nichts tun. Wenn nicht, suchen Sie sich mit einem Klick eine andere aus.`, baustein: { ...basis, titel: "Ihr Termin hat eine neue Zeit", marke: "Neue Zeit", knopf: { text: "Ansehen oder andere Zeit wählen", url: seite } } };
    case "abgesagt_partner":
      return { betreff: `Ihr Gespräch am ${gespraechTagLang(k.termin_beginn)} fällt aus`, text: `${p.name} kann den Termin am ${wann} leider nicht halten. Bitte suchen Sie sich gleich eine neue Zeit aus, das dauert nur eine Minute.`, baustein: { ...basis, titel: "Bitte wählen Sie eine neue Zeit", marke: "Termin entfällt", daten: undefined, kalender: { ics: kalender.ics, entfernen: true }, knopf: { text: "Neue Zeit aussuchen", url: seite } } };
    case "erinnerung_tag":
      return { betreff: `Morgen um ${gespraechUhr(k.termin_beginn)} Uhr: Ihr Gespräch mit ${p.name}`, text: `Morgen ist es so weit. ${kommt} ${vorbereitung}`, baustein: { ...basis, titel: "Bis morgen", marke: "Erinnerung" } };
    case "erinnerung_stunde":
      return { betreff: `Gleich um ${gespraechUhr(k.termin_beginn)} Uhr: Ihr Gespräch mit ${p.name}`, text: `In etwa einer Stunde beginnt Ihr Gespräch. ${kommt}`, baustein: { ...basis, titel: "Gleich geht es los", marke: "Erinnerung" } };
    default:
      return {
        betreff: `Ihr Termin steht: ${wann}`,
        text: `Schön, dass Sie sich die Zeit nehmen. ${kommt} ${vorbereitung}`,
        baustein: { ...basis, titel: "Ihr Termin steht", marke: "Bestätigung", fussnote: `${vorsorgeFiaonSatz(i.verguetet)} Sie möchten doch nicht? Sagen Sie über den Knopf ab oder antworten Sie auf diese E-Mail, damit endet auch Ihre Einwilligung.` },
      };
  }
}
export async function kundeTerminMail(z: AngebotZeile, k: any, art: KundeMailArt, vorher?: Date | null): Promise<{ ok: boolean; messageId: string | null; grund?: string }> {
  if (!k?.email) return { ok: false, messageId: null, grund: "keine Adresse" };
  const i = await gespraechProfil(z); const seite = await kundenSeite(Number(k.person_id));
  const m = kundeMailInhalt(k, i, art, seite, vorher);
  const ics = art === "abgesagt_partner" || art === "erinnerung_stunde" ? null : icsKalender({ ereignisse: [ereignis(k, i, "kunde", seite)] });
  const event = art === "gebucht" ? "koop_kontakt_kunde" : `koop_termin_${art}`.slice(0, 60);
  return senden(String(k.email), m.betreff, m.text, { anrede: `Guten Tag ${kundeName(k)},`, event, personId: Number(k.person_id), absender: "welcome", baustein: m.baustein, ics });
}

// ═══════════════════════════════════════════════════════════════════════════
// VERSCHIEBEN · ABSAGEN · ERGEBNIS
// ═══════════════════════════════════════════════════════════════════════════
async function verlaufAkte(personId: number, notiz: string, wer: string): Promise<void> {
  try {
    const [a] = (await sqlPool`SELECT ref FROM fiaon_applications WHERE person_id = ${personId} AND merged_into IS NULL ORDER BY (payment_status = 'paid') DESC, created_at DESC LIMIT 1`) as any[];
    if (a?.ref) await sqlPool`INSERT INTO fiaon_contact_log (ref, person_id, agent_id, agent_name, type, note) VALUES (${String(a.ref)}, ${personId}, NULL, ${wer}, 'system', ${notiz})`;
  } catch (e) { console.error("[GESPRÄCH] Verlauf der Akte:", e); }
}
/** Neue Zeit für einen bestehenden Termin — nur eine freie Zeit des Partners, unter der Partner-Sperre. Die Einwilligung gilt weiter. */
export async function terminVerschieben(z: AngebotZeile, kontaktId: number, ein: { termin: unknown; art?: unknown }, von: "kunde" | "partner", personId?: number | null, jetzt = new Date()): Promise<Ergebnis<{ meldung: string }>> {
  await ensureKoopTabellen();
  const neu = new Date(String(ein.termin ?? ""));
  if (Number.isNaN(neu.getTime())) return nein("Bitte wählen Sie eine neue Zeit.", 400, "termin");
  const artRoh = String(ein.art ?? "");
  const erg = await sqlPool.begin(async (tx: any) => {
    await tx`SELECT pg_advisory_xact_lock(${SPERRE_KLASSE}, ${Number(z.id)})`;
    const [k] = (await tx`
      SELECT k.* FROM fiaon_koop_kontakte k JOIN fiaon_koop_einwilligungen e ON e.id = k.einwilligung_id AND e.widerrufen_am IS NULL
       WHERE k.id = ${kontaktId} AND k.angebot_id = ${Number(z.id)} AND k.status = 'uebermittelt' AND k.abgesagt_am IS NULL
         AND (${personId ?? null}::int IS NULL OR k.person_id = ${personId ?? null}::int) FOR UPDATE OF k`) as any[];
    if (!k) return { fehler: "Diesen Termin gibt es nicht mehr.", status: 404, code: "partner" };
    if (k.ergebnis === "gefuehrt" || k.ergebnis === "folgetermin") return { fehler: "Dieses Gespräch ist schon geführt.", status: 409, code: "partner" };
    if (von === "kunde" && new Date(k.termin_beginn) <= jetzt) return { fehler: "Dieser Termin ist schon vorbei.", status: 409, code: "termin" };
    const frei = await koopFreieTermine(z, tx, jetzt);
    if (!frei.some((s) => s.iso === neu.toISOString())) return { fehler: "Diese Zeit ist nicht mehr frei. Bitte wählen Sie eine andere.", status: 409, code: "nicht_frei" };
    const arten: string[] = koopSchalterAus(z).zeiten?.arten ?? [];
    const art = artRoh && KOOP_TERMIN_ARTEN.some((a) => a.key === artRoh) && arten.includes(artRoh) ? artRoh : String(k.termin_art);
    const dauer = Number(koopSchalterAus(z).zeiten?.dauerMin) || Number(k.termin_dauer_min);
    const [n] = (await tx`
      UPDATE fiaon_koop_kontakte SET termin_beginn = ${neu}, termin_dauer_min = ${dauer}, termin_art = ${art}, kal_sequenz = kal_sequenz + 1, geaendert_am = NOW(),
             verschoben_am = NOW(), verschoben_von = ${von}, verschoben_anzahl = verschoben_anzahl + 1, erinnert_tag_am = NULL, erinnert_stunde_am = NULL,
             ergebnis = NULL, ergebnis_am = NULL, partner_gesehen_am = CASE WHEN ${von} = 'kunde' THEN NULL ELSE partner_gesehen_am END
       WHERE id = ${kontaktId} RETURNING *`) as any[];
    return { k: n, vorher: new Date(k.termin_beginn) };
  });
  if ("fehler" in erg) return nein(String(erg.fehler), Number(erg.status), String(erg.code));
  const { k, vorher } = erg as { k: any; vorher: Date };
  const wer = von === "kunde" ? kundeName(k) : koopPartnerName(koopDatenAus(z).partner);
  await verlaufAkte(Number(k.person_id), `Partner-Gespräch verschoben (${von === "kunde" ? "vom Kunden" : "vom Partner"}): ${formatBerlin(vorher)} → ${formatBerlin(new Date(k.termin_beginn))}.`, wer);
  await kundeTerminMail(z, k, von === "kunde" ? "verschoben_kunde" : "verschoben_partner", vorher).catch((e) => console.error("[GESPRÄCH] Mail an den Kunden:", e));
  if (von === "kunde") await partnerTerminMail(z, k, null, "verschoben", vorher).catch((e) => console.error("[GESPRÄCH] Mail an den Partner:", e));
  return { ok: true, meldung: von === "kunde" ? VORSORGE_TEXTE.verschoben : `Verschoben auf ${gespraechTerminLang(k.termin_beginn)}. ${kundeName(k)} bekommt gerade die neue Zeit per E-Mail.` };
}
/** Der Partner kann nicht. Die Einwilligung bleibt (der Kunde möchte das Gespräch ja) — er bekommt den Weg zu einer neuen Zeit. */
export async function partnerAbsagen(z: AngebotZeile, kontaktId: number): Promise<Ergebnis<{ meldung: string }>> {
  await ensureKoopTabellen();
  const [k] = (await sqlPool`
    UPDATE fiaon_koop_kontakte SET abgesagt_am = NOW(), abgesagt_von = 'partner', geaendert_am = NOW(), kal_sequenz = kal_sequenz + 1
     WHERE id = ${kontaktId} AND angebot_id = ${Number(z.id)} AND status = 'uebermittelt' AND abgesagt_am IS NULL AND ergebnis IS NULL AND termin_beginn > NOW() RETURNING *`) as any[];
  if (!k) return nein("Dieser Termin lässt sich nicht mehr absagen.", 409);
  await verlaufAkte(Number(k.person_id), `Partner-Gespräch am ${formatBerlin(new Date(k.termin_beginn))} vom Partner abgesagt. Der Kunde bekam den Link für eine neue Zeit.`, koopPartnerName(koopDatenAus(z).partner));
  await kundeTerminMail(z, k, "abgesagt_partner").catch((e) => console.error("[GESPRÄCH] Absage an den Kunden:", e));
  return { ok: true, meldung: `Abgesagt. ${kundeName(k)} bekommt gerade eine E-Mail und sucht sich eine neue Zeit aus.` };
}
export async function ergebnisSetzen(z: AngebotZeile, kontaktId: number, roh: unknown): Promise<Ergebnis<{ meldung: string }>> {
  await ensureKoopTabellen();
  const zurueck = roh === null || roh === "";
  const e = GESPRAECH_ERGEBNISSE.find((x) => x.key === roh)?.key as GespraechErgebnis | undefined;
  if (!e && !zurueck) return nein("Bitte ein Ergebnis wählen.");
  const [k] = (await sqlPool`
    UPDATE fiaon_koop_kontakte SET ergebnis = ${e ?? null}, ergebnis_am = CASE WHEN ${zurueck} THEN NULL ELSE NOW() END, partner_gesehen_am = COALESCE(partner_gesehen_am, NOW())
     WHERE id = ${kontaktId} AND angebot_id = ${Number(z.id)} AND status = 'uebermittelt' AND abgesagt_am IS NULL AND termin_beginn < NOW() + INTERVAL '15 minutes' RETURNING person_id, termin_beginn`) as any[];
  if (!k) return nein("Das Ergebnis tragen Sie ein, sobald der Termin begonnen hat.", 409);
  await verlaufAkte(Number(k.person_id), zurueck ? "Partner-Gespräch: Ergebnis zurückgenommen." : `Partner-Gespräch am ${formatBerlin(new Date(k.termin_beginn))}: ${gespraechErgebnisText(e)} (Meldung des Partners, ohne Inhalte).`, koopPartnerName(koopDatenAus(z).partner));
  return { ok: true, meldung: zurueck ? "Zurückgenommen." : e === "nicht_erreicht" ? "Notiert. Mit „Verschieben“ geben Sie dem Gespräch gleich eine neue Zeit." : "Notiert. Schön, dass es geklappt hat." };
}
export async function gesehenSetzen(z: AngebotZeile): Promise<void> {
  await sqlPool`UPDATE fiaon_koop_kontakte SET partner_gesehen_am = NOW() WHERE angebot_id = ${Number(z.id)} AND partner_gesehen_am IS NULL AND status = 'uebermittelt'`;
}

// ═══════════════════════════════════════════════════════════════════════════
// DER PARTNERBEREICH — was koopPartnerSicht für Vorsorge zusätzlich trägt
// ═══════════════════════════════════════════════════════════════════════════
export async function partnerSichtVorsorge(z: AngebotZeile, zeilen: any[], jetzt = new Date()): Promise<Record<string, unknown>> {
  const i = await gespraechProfil(z); const s = koopSchalterAus(z); const p = (s.profil ?? {}) as Record<string, unknown>;
  const { koopPartnerPfadFuer } = await import("./fiaon-koop-lieferung");
  const token = koopPartnerPfadFuer(z).replace(/^\/partner\//, "");
  const abo = absoluteUrl(`/api/fiaon/koop/partner/${token}/kalender.ics`);
  const { vorsorgeVorschauLink } = await import("./fiaon-vorsorge");
  return {
    neu: true,
    profil: i.profil,
    profilEingabe: { rolle: i.rolleRoh, vorstellung: lesbar(p.vorstellung), telefon: lesbar(p.telefon) || i.profil.telefon || "", email: lesbar(p.email) || i.profil.email || "", meldungAn: lesbar(p.meldungAn), video: lesbar(p.video), angaben: lesbar(p.angaben), finanzierungOk: p.finanzierungOk === true, themenAus: Array.isArray(p.themenAus) ? p.themenAus.map(String) : [] },
    themenAlle: GESPRAECH_THEMEN.map((t) => ({ key: t.key, titel: t.titel, frage: t.frage, erlaubnis: !!t.erlaubnis })),
    seiteVorschau: vorsorgeVorschauLink(jetzt.getTime()),
    kalenderAbo: { webcal: abo.replace(/^https?:/, "webcal:"), adresse: abo, google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(abo.replace(/^https?:/, "webcal:"))}` },
    frei: (await koopFreieTermine(z, sqlPool, jetzt)).slice(0, 400),
    gespraeche: zeilen.map((k) => ({
      id: Number(k.id), name: kundeName(k), telefon: k.telefon ? gespraechTelefonText(k.telefon) : null, email: k.email ?? null,
      themen: String(k.thema ?? "").split(", ").filter(Boolean), nachricht: k.notiz ?? null, termin: new Date(k.termin_beginn).toISOString(), dauerMin: Number(k.termin_dauer_min),
      art: String(k.termin_art), artText: artGross(k.termin_art), abgesagt: terminAbgesagt(k) || !!k.widerrufen_am, abgesagtVon: k.abgesagt_von ?? (k.widerrufen_am ? "kunde" : null),
      ergebnis: k.ergebnis ?? null, neu: !k.partner_gesehen_am && !terminAbgesagt(k), gebuchtAm: new Date(k.created_at).toISOString(),
      verschobenVon: k.verschoben_von ?? null, keinKontakt: !!k.kein_kontakt_am, ics: terminIcsPfad(Number(k.id), "partner"),
      einwilligung: { am: k.ew_am ? new Date(k.ew_am).toISOString() : null, selbst: k.ew_kanal === "kundenbereich", wortlaut: k.ew_wortlaut ?? null },
    })),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// ERINNERUNGEN — alle 10 Minuten (server/routes.ts, tageslauf „koop_gespraech“)
// ═══════════════════════════════════════════════════════════════════════════
export async function gespraechLauf(jetzt = new Date()): Promise<{ tag: number; stunde: number; partner: number }> {
  await ensureKoopTabellen();
  const aus = { tag: 0, stunde: 0, partner: 0 };
  const stunde = Number(gespraechUhr(jetzt).slice(0, 2));
  const heute = berlinToday(jetzt);
  const offen = (await sqlPool`
    SELECT k.* FROM fiaon_koop_kontakte k JOIN fiaon_koop_einwilligungen e ON e.id = k.einwilligung_id AND e.widerrufen_am IS NULL
      JOIN fiaon_global_angebote g ON g.id = k.angebot_id
     WHERE k.status = 'uebermittelt' AND k.abgesagt_am IS NULL AND k.ergebnis IS NULL AND k.themen IS NOT NULL
       AND k.termin_beginn > ${jetzt} AND k.termin_beginn < ${new Date(jetzt.getTime() + 38 * 3600_000)} ORDER BY k.termin_beginn LIMIT 300`) as any[];
  // Eine Termin-Mail an den Partner, die beim Buchen nicht hinausging: höchstens zwölf Versuche, solange der Termin noch kommt.
  const klemmt = (await sqlPool`
    SELECT k.*, e.kanal AS ew_kanal, e.erteilt_am AS ew_am, e.fassung AS ew_fassung FROM fiaon_koop_kontakte k JOIN fiaon_koop_einwilligungen e ON e.id = k.einwilligung_id AND e.widerrufen_am IS NULL
     WHERE k.status = 'uebermittelt' AND k.mail_fehler IS NOT NULL AND k.themen IS NOT NULL AND k.abgesagt_am IS NULL AND k.termin_beginn > ${jetzt} AND k.mail_versuche < 12 ORDER BY k.id LIMIT 20`) as any[];
  for (const k of klemmt) {
    const z = await angebotLesen({ id: Number(k.angebot_id) }); if (!z) continue;
    const r = await partnerTerminMail(z, k, { kanal: k.ew_kanal, erteilt_am: k.ew_am, fassung: k.ew_fassung }, "neu").catch((e) => ({ ok: false, messageId: null, grund: String(e) }));
    await sqlPool`UPDATE fiaon_koop_kontakte SET mail_versuche = mail_versuche + 1, mail_fehler = ${r.ok ? null : String(r.grund ?? "unbekannt").slice(0, 300)}, mail_message_id = COALESCE(${r.messageId}, mail_message_id) WHERE id = ${Number(k.id)}`;
    if (r.ok) aus.partner++;
  }
  const vertraege = new Map<number, AngebotZeile | null>();
  const vertrag = async (id: number) => { if (!vertraege.has(id)) vertraege.set(id, await angebotLesen({ id })); return vertraege.get(id) ?? null; };
  for (const k of offen) {
    const beginn = new Date(k.termin_beginn); const min = (beginn.getTime() - jetzt.getTime()) / 60_000;
    const morgen = gespraechTag(new Date(jetzt.getTime() + 24 * 3600_000));
    // Am Vortag zwischen 10 und 20 Uhr; wer erst heute gebucht oder verschoben hat, hat seine Bestätigung gerade bekommen.
    const frisch = gespraechTag(new Date(k.verschoben_am ?? k.created_at)) === heute;
    const art: KundeMailArt | null = min <= 75 && min >= 10 && !k.erinnert_stunde_am ? "erinnerung_stunde" : gespraechTag(beginn) === morgen && stunde >= 10 && stunde < 20 && !k.erinnert_tag_am && !frisch ? "erinnerung_tag" : null;
    if (!art) continue;
    const z = await vertrag(Number(k.angebot_id)); if (!z) continue;
    // Erst die Marke, dann die Mail: lieber keine Erinnerung als zwei.
    const [mein] = (art === "erinnerung_tag"
      ? await sqlPool`UPDATE fiaon_koop_kontakte SET erinnert_tag_am = NOW() WHERE id = ${Number(k.id)} AND erinnert_tag_am IS NULL RETURNING id`
      : await sqlPool`UPDATE fiaon_koop_kontakte SET erinnert_stunde_am = NOW() WHERE id = ${Number(k.id)} AND erinnert_stunde_am IS NULL RETURNING id`) as any[];
    if (!mein) continue;
    const r = await kundeTerminMail(z, k, art).catch((e) => { console.error("[GESPRÄCH] Erinnerung:", e); return { ok: false }; });
    if (r.ok) aus[art === "erinnerung_tag" ? "tag" : "stunde"]++;
  }
  // Der Morgenüberblick für den Partner: 7 bis 10 Uhr, einmal am Tag, nur wenn heute etwas ansteht.
  if (stunde >= 7 && stunde < 10) {
    const { koopVorsorgePartner } = await import("./fiaon-koop-lieferung");
    for (const z of await koopVorsorgePartner(jetzt)) {
      if (String(koopSchalterAus(z).morgenAm ?? "") === heute) continue;
      const liste = (await sqlPool`
        SELECT * FROM fiaon_koop_kontakte WHERE angebot_id = ${Number(z.id)} AND status = 'uebermittelt' AND abgesagt_am IS NULL AND ergebnis IS NULL
           AND (termin_beginn AT TIME ZONE 'Europe/Berlin')::date = ${heute}::date ORDER BY termin_beginn`) as any[];
      if (!liste.length) continue;
      await schalterErgaenzen(z, { morgenAm: heute });
      const d = koopDatenAus(z); const m = morgenMailInhalt(z, liste);
      const r = await senden(d.partner.email, m.betreff, m.text, { anrede: `${koopPartnerAnrede(d.partner)},`, event: "koop_morgen_partner", personId: z.person_id != null ? Number(z.person_id) : null, absender: "team", baustein: m.baustein });
      if (r.ok) aus.partner++;
    }
  }
  return aus;
}
export function morgenMailInhalt(z: AngebotZeile, liste: any[]): { betreff: string; text: string; baustein: Record<string, unknown> } {
  const n = liste.length; const satz = n === 1 ? "Heute haben Sie ein Gespräch." : `Heute haben Sie ${n} Gespräche.`;
  return {
    betreff: n === 1 ? `Heute um ${gespraechUhr(liste[0].termin_beginn)} Uhr: ${kundeName(liste[0])}` : `Heute ${n} Gespräche, das erste um ${gespraechUhr(liste[0].termin_beginn)} Uhr`,
    text: `${satz} Gute Gespräche wünscht Ihnen Ihr FIAON-Team.`,
    baustein: {
      kopfSatz: "Partner-Kooperation", rechtsSatz: `Kooperationsvertrag ${ESC(koopDatenAus(z).ref)}.`, automatischSatz: "Diese Nachricht kommt aus Ihrem FIAON-Partnerbereich.",
      titel: gespraechTagLang(liste[0].termin_beginn), marke: "Ihr Tag",
      daten: liste.map((k) => ({ label: `${gespraechUhr(k.termin_beginn)} Uhr`, wert: `${ESC(kundeName(k))}<br /><span style="font-weight:400;font-size:13px;color:#6b7280;">${ESC(k.thema)}${k.telefon ? ` · <a href="${ESC(gespraechTelefonLink(k.telefon))}" style="color:#1d4ed8;text-decoration:none;">${ESC(gespraechTelefonText(k.telefon))}</a>` : ""}</span>` })),
      knopf: { text: "Partnerbereich öffnen", url: koopPartnerLink(z) },
    },
  };
}
