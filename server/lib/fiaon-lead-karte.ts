// ═══════════════════════════════════════════════════════════════════════════
// DIE LEAD-MAIL „VISITENKARTE“ — EINE VORLAGE FÜR ALLE INTERNEN LEAD-MAILS (E-602, 18.12.2026)
//
// Justin (18.12.2026): „Nimm die Visitenkarte mit einer Mail pro Lead.“ Entwurf und Befund:
// ~/Desktop/FIAON/10_Nacharbeit/2026-12-18_Lead-Mails_neu/ (Layout 1, die Zeile „NEU · Uhrzeit“ aus Layout 3).
//
// ── WAS HIER STEHT ─────────────────────────────────────────────────────────
//   · REIN: keine Datenbank, kein Netz, keine Uhr (jetzt/am kommen als Parameter). Prüfstand, Vorschau und Versand
//     rendern dieselbe Mail.
//   · Aufbau (von oben): Kopfzeile · bei Folgemails „NEU · HH:MM — was passiert ist“ · die Navy-Karte (Name, Firma,
//     Telefon als tel:, WhatsApp als wa.me, Mail als mailto) · Urteil heiß/warm/kalt mit Grund, Termin, „Für dich“ je
//     Empfänger · der Anlass (die Abschnitte der bisherigen Mail dieses Anlasses, z. B. die Gesprächshilfe der Anruf-Karte)
//     · die Prüfung mit acht Ampel-Punkten · Die Person · Die Firma · Seine Angaben · Bestand und Stand · Knöpfe · Quellen.
//   · ALLE Angaben der bisherigen Mails bleiben (Kontakt, Antworten, Check, Hintergrund, Bestand, Anruf, Quellen).
//   · Gmail-tauglich: höchstens 640 px, nur Tabellen und Blöcke, alles inline, kein Bild, kein Skript; unter 100 KB.
//     Dunkelmodus: color-scheme „light dark“ mit eigenen Farben für Apple Mail; Gmail dreht selbst um (die Karte bleibt lesbar).
//   · Sicherheit (Gutachten E-476): Alles vom Lead oder von Webseiten wird maskiert und entschärft — ein Link entsteht nur
//     aus Adressen, die wir selbst bauen (tel:, wa.me aus der geprüften Nummer, mailto: nur bei gültiger Adresse, Cockpit,
//     „Ich rufe selbst an“) oder die die Websuche geliefert und die Prüfung behalten hat (Quellen). Die Website des Leads
//     steht als Text da, nie als Link.
//   · Intern: Justin, Daniel und Florentine werden geduzt. Kein Bank-Satz, keine Zinszahl, keine Zusage (E-468).
// Repo öffentlich: keine Kundendaten im Code — Beispiele nur im Prüfstand mit erfundenen Menschen (*.invalid).
// ═══════════════════════════════════════════════════════════════════════════
import {
  berlinZeit, linksEntschaerfen, antwortZeile, firmaBrauchbar, landAusTelefon, telefonLesbar, mailDomainAus, istFreemail,
  istWegwerf, firmenDomain, leadAnzeigeName, namenForm, TEMPERATUR_WORT, type LeadTemperatur, type LeadAntwort,
} from "@shared/fiaon-global-lead";
import { leadAngebotImHonorarrechner, honorarrechnerUrl } from "@shared/fiaon-global-vertrieb";
import type { DossierBasis } from "./fiaon-lead-dossier";
import type { HintergrundErgebnis, KiAussage, PersonErgebnis, PersonVermutung } from "./fiaon-lead-hintergrund";

// ═══════════════════════════════════════════════════════════════════════════
// DIE TYPEN
// ═══════════════════════════════════════════════════════════════════════════
/** Wer die Mail bekommt: Justin, das Team (Daniel ruft an) oder wer das Gespräch führt (z. B. Florentine). */
export type KartenRolle = "justin" | "team" | "gespraech";
export type KartenArt =
  | "neu" | "weitere" | "buchung" | "recherche" | "termin_steht" | "anruf_karte" | "lead_schreibt" | "wartet"
  | "erinnerung" | "erledigt" | "abgesagt" | "zweiter" | "termin" | "pruefversand";

export interface KartenKnopf { text: string; url: string; leise?: boolean }
export interface KartenAbschnitt { titel: string | null; zeilen: string[] }

/** Was gerade passiert ist — die Zeile „NEU · HH:MM“ und die Abschnitte dieses Anlasses. */
export interface KartenEreignis {
  art: KartenArt;
  am: Date;
  /** Ein Satz: „hat selbst gebucht: heute 14:30 bei Florentine“. Schon entschärft. */
  titel: string;
  /** Der Inhalt, den nur dieser Anlass hat (Gesprächshilfe, „So geht's“, Auszug der Antwort …). Schon entschärft. */
  abschnitte?: KartenAbschnitt[];
  /** Knöpfe dieses Anlasses (Ergebnis eintragen, Kalender …) — Adressen, die WIR gebaut haben. */
  knoepfe?: KartenKnopf[];
  /** Kleiner Satz über den Anlass-Knöpfen. */
  hinweis?: string | null;
  /** Adressen in den Abschnitten, die ein Link werden dürfen (z. B. der Honorarrechner). */
  links?: string[];
}

export interface KartenFuer { rolle: KartenRolle; vorname: string; satz: string }

type Farbe = "gruen" | "gelb" | "rot" | "grau";
export interface AmpelPunkt { farbe: Farbe; titel: string; wert: string; q: number[] }
export interface KartenZeile { lbl: string; wert: string; q: number[]; leise?: string | null }
export interface KartenTermin { beginn: string; bei: string | null; art: string | null; status: string | null }

/** Die Karte eines Leads — alles, was die Mail zeigt, schon aufbereitet und nummeriert (Quellen). */
export interface KartenDaten {
  version: 1;
  anfrageId: number | null;
  terminId: number | null;
  firmaId: number | null;
  eingangAm: string;
  woher: string;
  istTest: boolean;
  kopf: {
    rolle: string | null; name: string; firma: string | null; firmaGrund: string | null; zeile: string | null;
    temperatur: LeadTemperatur; privat: boolean;
  };
  kontakt: {
    telefon: { lesbar: string; e164: string | null; landText: string; pruefen: string | null; eingetragen: string | null } | null;
    bekannt: { lesbar: string; e164: string; quelle: string } | null;
    /** Die Nummer, die „Anrufen“ wählt (bei „bitte prüfen“ die bekannte). */
    wahl: { e164: string; lesbar: string } | null;
    whatsapp: string | null;
    email: string | null;
    emailArt: string | null;
    mailto: boolean;
    website: string | null;
  };
  urteil: { wert: LeadTemperatur; grund: string; termin: KartenTermin | null };
  warnungen: string[];
  leise: string[];
  ampel: AmpelPunkt[];
  person: {
    zeilen: KartenZeile[];
    kurz: { text: string; q: number[] } | null;
    kacheln: { zahl: string; text: string }[];
    kurzGesagt: KartenZeile[];
    mandate: KartenZeile[];
    netz: { name: string; boxen: { firma: string; rolle: string; status: string; aktiv: boolean }[] } | null;
    oeffentlich: KartenZeile[];
    status: string | null;
  };
  firma: { titel: string; zeilen: KartenZeile[]; hinweise: string[] };
  angaben: { chips: string[]; nachricht: string | null; wunschzeit: string | null; zeilen: KartenZeile[] };
  bestand: string[];
  stand: string[];
  knoepfe: KartenKnopf[];
  quellen: { url: string; datum: string | null }[];
  recherche: { am: string | null; suchen: number; quellen: number; verworfen: number; kostenCents: number } | null;
  /** Adressen, die in dieser Karte ein Link sind (Prüfstand: nur diese). */
  links: string[];
}

export interface KarteEingabe {
  basis: DossierBasis;
  ki: HintergrundErgebnis | null;
  /** Ohne Ergebnis: der Zustand der Recherche (folgt, pausiert, aus …) und der Grund. */
  kiStatus?: string | null;
  kiGrund?: string | null;
  kiAm?: string | null;
  /** Ein Termin, den der Anlass kennt (D2/D3: Beginn und wer das Gespräch führt) — sonst der kommende aus dem Bestand. */
  termin?: KartenTermin | null;
  /** „Ich rufe selbst an“ (nur für Justin, nur bei offenem Anruf-Auftrag). */
  selbstUrl?: string | null;
  /** Was der Lead von Justin bekommen hat (leadMailHinweis) — ein Satz. */
  leadMail?: string | null;
  /** Was das Team im Gespräch notiert hat (Lead-Weg „erzählt“). Schon entschärft. */
  erzaehlt?: string[];
  /** Gespräch auf Englisch. */
  englisch?: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════
// KLEINE HELFER (rein)
// ═══════════════════════════════════════════════════════════════════════════
const zwei = (n: number) => String(n).padStart(2, "0");
/** „09:41“ (Berlin). */
export function uhrBerlin(d: Date | string): string { const z = berlinZeit(new Date(d)); return `${zwei(z.stunde)}:${zwei(z.minute)}`; }
/** „Fr 18.12., 09:41“ (Berlin). */
export function tagUhrBerlin(d: Date | string): string { const z = berlinZeit(new Date(d)); return `${z.wochentag.slice(0, 2)} ${z.datum}, ${zwei(z.stunde)}:${zwei(z.minute)}`; }
/** „heute 14:30“, „morgen 10:00“ oder „Mo 21.12., 10:00“ — gemessen an `jetzt` (Berlin). */
export function wannKurz(d: Date | string, jetzt: Date): string {
  const z = berlinZeit(new Date(d));
  const h = berlinZeit(jetzt).iso;
  const m = berlinZeit(new Date(jetzt.getTime() + 86_400_000)).iso;
  const uhr = `${zwei(z.stunde)}:${zwei(z.minute)}`;
  if (z.iso === h) return `heute ${uhr}`;
  if (z.iso === m) return `morgen ${uhr}`;
  return `${z.wochentag.slice(0, 2)} ${z.datum}, ${uhr}`;
}

/** HTML maskieren — jede Angabe, die nicht von uns stammt, läuft hier durch. */
export function esc(s: unknown): string {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
/** Fremder Text: entschärft (kein https://, kein www.) und maskiert. */
const fremd = (s: unknown) => esc(linksEntschaerfen(String(s ?? "")));
const einzeilig = (s: unknown) => String(s ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();

const MAIL_GUELTIG = /^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,24}$/;
/** Eine Adresse, die ein mailto:-Link werden darf (nichts außer Buchstaben, Ziffern und ._%+- vor dem @). Rein. */
export function mailtoErlaubt(email: unknown): boolean { return MAIL_GUELTIG.test(String(email ?? "").trim()); }
/** Der wa.me-Link zu einer geprüften Nummer (+E.164, nur Ziffern) — sonst null. Rein. */
export function whatsappLink(e164: unknown): string | null {
  const s = String(e164 ?? "").trim();
  return /^\+[1-9]\d{6,14}$/.test(s) ? `https://wa.me/${s.slice(1)}` : null;
}

const KANAL_KURZ: Record<string, string> = { meta: "Meta", website: "Website", buchung: "Global-Kalender", justin: "fiaon.com/justin" };
const PLATTFORM: Record<string, string> = { instagram: "Instagram", ig: "Instagram", facebook: "Facebook", fb: "Facebook", messenger: "Messenger", audience_network: "Audience Network" };
const FAKT_ZEICHEN: Record<string, string> = { ja: "✓", nein: "✗", unklar: "?" };

const KI_STATUS_SATZ: Record<string, string> = {
  folgt: "folgt — kommt sie mit Neuem, steht sie hier im Faden",
  pausiert: "folgt, sobald die KI wieder läuft (sie ist gerade pausiert)",
  frist: "folgt (die Websuche brauchte zu lange)",
  unvollstaendig: "folgt (die KI-Antwort war unvollständig)",
  fehler: "folgt (ein Versuch ist fehlgeschlagen)",
  anbieter: "nicht verfügbar — die KI läuft gerade über den Claude-Rückweg ohne prüfbare Quellen; neuer Versuch, sobald OpenAI wieder trägt",
  deckel: "heute nicht mehr — der Tagesdeckel für die Recherche ist erreicht",
  aus: "ausgeschaltet (Lead-Motor: KI-Hintergrund ist aus)",
  entfallen: "entfallen — die KI war 48 Stunden nicht verfügbar",
  lead_deckel: "entfallen — der Kostendeckel je Lead ist erreicht",
  leer: "nichts Verlässliches gefunden",
  vorschau: "in dieser Vorschau ausgeschaltet — im Betrieb steht hier die Websuche mit Quellen (oder „folgt“)",
  laeuft: "läuft gerade",
};
/** Der Satz zur Recherche ohne Ergebnis. Rein. */
export function rechercheSatz(status: string | null | undefined, grund: string | null | undefined): string {
  const s = String(status ?? "");
  if (s === "keine_firma" || s === "gebremst") return `keine — ${grund ?? "kein Beleg für eine Firma"}`;
  const t = KI_STATUS_SATZ[s];
  if (!t) return grund || "nicht gelaufen";
  return t;
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE KARTE AUS DOSSIER-BASIS UND RECHERCHE (rein)
// ═══════════════════════════════════════════════════════════════════════════
/**
 * Eine Basis aus den nackten Kontaktdaten — wenn es (noch) kein Dossier gibt (D3 baut sonst ohne, Termin-Meldung). Alles,
 * was nur das Netz weiß, steht auf „nicht abgefragt“. Rein.
 */
export function basisAusKontakt(ein: { name: string; firma: string; email: string; telefon: string; anfrageId?: number | null; terminId?: number | null; firmaId?: number | null; kanal?: DossierBasis["kanal"]; eingangAm?: string; cockpitUrl?: string | null }): DossierBasis {
  const tel = landAusTelefon(ein.telefon);
  const domain = mailDomainAus(ein.email);
  const fu = firmaBrauchbar(ein.firma, ein.name);
  return {
    version: 2, anlass: ein.anfrageId ? "anfrage" : "termin", anlassId: Number(ein.anfrageId ?? ein.terminId ?? 0),
    anfrageId: ein.anfrageId ?? null, terminId: ein.terminId ?? null, firmaId: ein.firmaId ?? null, personIds: [],
    kanal: ein.kanal ?? "buchung", eingangAm: ein.eingangAm ?? new Date(0).toISOString(), echterEingang: null, istTest: false,
    kontakt: {
      name: ein.name, email: String(ein.email ?? "").trim().toLowerCase(), domain, freemail: istFreemail(domain), wegwerf: istWegwerf(domain),
      firmenDomain: firmenDomain(ein.email), mx: null, telefon: ein.telefon, telefonLesbar: telefonLesbar(tel, ein.telefon), tel, bekannt: null,
    },
    firma: { formular: ein.firma, brauchbar: fu.brauchbar, grund: fu.grund, rechtsform: fu.rechtsform, anzeige: leadAnzeigeName(ein.firma, ein.name) },
    quelle: { text: KANAL_KURZ[ein.kanal ?? "buchung"] ?? "Buchung", formular: null, plattform: null, anzeige: null, kampagne: null },
    antworten: [], paketwunsch: null, nachricht: null, wunschzeit: null,
    temperatur: { wert: "offen", grund: "keine Auswahlfragen" },
    register: { status: "nicht_abgefragt", grund: "kein Dossier", land: null, quelle: null, treffer: 0, credits: 0 },
    impressum: { status: "nicht_gelesen", grund: "kein Dossier", url: null, nenntFirma: null, nenntPerson: null, registernummer: null, ustId: null, ort: null },
    registerBestaetigt: false,
    fakten: { firma: "unklar", firmaText: "nicht geprüft (kein Dossier)", mail: "unklar", mailText: "nicht geprüft (kein Dossier)", telefonText: tel.text },
    bestand: { privat: [], globalKunde: false, angebote: [], anfragen: [], termine: [], supportTermine: 0, cockpit: null },
    hinweis: null, signalLeise: [], anruf: { wer: null, text: "", auftrag: null, offen: false },
    kiErlaubt: { erlaubt: false, grund: "kein Dossier" }, kiBremse: null, termin: null, cockpitUrl: ein.cockpitUrl ?? null,
  };
}

/** Die Quellen-Nummern: jede URL einmal, in der Reihenfolge des ersten Auftretens. */
class QuellenListe {
  liste: { url: string; datum: string | null }[] = [];
  nr(url: string | null | undefined, datum?: string | null): number[] {
    const u = String(url ?? "").trim();
    if (!/^https:\/\//i.test(u)) return [];
    let i = this.liste.findIndex((q) => q.url === u);
    if (i < 0) { this.liste.push({ url: u, datum: datum ?? null }); i = this.liste.length - 1; }
    else if (datum && !this.liste[i].datum) this.liste[i].datum = datum;
    return [i + 1];
  }
}

const aussageText = (a: KiAussage) => linksEntschaerfen(einzeilig(a.text));
const mitDatum = (a: KiAussage) => `${aussageText(a)}${a.datum ? ` (${linksEntschaerfen(a.datum)})` : ""}`;

/** Ob die Recherche gelaufen ist (dann sagt „nichts gefunden“ etwas). */
function kiGelaufen(ki: HintergrundErgebnis | null): boolean { return !!ki; }

/** Die acht Punkte der Prüfung. Rein. */
function ampelBauen(b: DossierBasis, ki: HintergrundErgebnis | null, q: QuellenListe): AmpelPunkt[] {
  const r = b.register, i = b.impressum;
  const punkte: AmpelPunkt[] = [];
  // 1 — Firma im Register
  if (r.status === "eindeutig") punkte.push({ farbe: "gruen", titel: "Firma im Register", wert: [r.aktiv ?? "aktiv", r.register, r.ort].filter(Boolean).join(" · ") + (b.registerBestaetigt ? " · Impressum nennt dieselbe Nummer" : ""), q: [] });
  else if (r.status === "geloescht") punkte.push({ farbe: "rot", titel: "Firma im Register", wert: `nicht aktiv: ${r.grund ?? "gelöscht"}`, q: [] });
  else if (r.status === "keiner") punkte.push({ farbe: b.fakten.firma === "nein" ? "rot" : "gelb", titel: "Firma im Register", wert: r.grund ?? "kein Eintrag", q: [] });
  else if (r.status === "mehrdeutig") punkte.push({ farbe: "gelb", titel: "Firma im Register", wert: r.grund ?? "mehrere Einträge", q: [] });
  else punkte.push({ farbe: "grau", titel: "Firma im Register", wert: `nicht geprüft — ${r.grund ?? "kein Register"}`, q: [] });
  // 2 — Rolle der Person
  if (r.vertreterPasst === true) punkte.push({ farbe: "gruen", titel: "Rolle in der Firma", wert: `laut Register: ${linksEntschaerfen(r.vertreterTreffer ?? "eingetragen")}`, q: [] });
  else if (r.vertreterPasst === false) punkte.push({ farbe: "gelb", titel: "Rolle in der Firma", wert: "steht nicht unter den Vertretern im Register", q: [] });
  else if (ki?.personRolle) punkte.push({ farbe: "gruen", titel: "Rolle in der Firma", wert: aussageText(ki.personRolle), q: q.nr(ki.personRolle.url) });
  else punkte.push({ farbe: "grau", titel: "Rolle in der Firma", wert: "nicht geprüft", q: [] });
  // 3 — Mail
  const f = b.fakten;
  const mailFarbe: Farbe = f.mail === "ja" ? "gruen" : b.kontakt.wegwerf || b.kontakt.mx === "keine" ? "rot" : f.mail === "nein" ? "gelb" : b.kontakt.email ? "gelb" : "grau";
  const mailWert = b.kontakt.wegwerf ? "Wegwerf-Adresse — nicht dauerhaft erreichbar" : b.kontakt.freemail ? "Freemail — keine Firmen-Mail"
    : f.mail === "ja" ? `Firmen-Domain${b.kontakt.mx === "mx" ? ", Mailserver ok" : ""}` : einzeilig(f.mailText).slice(0, 140);
  punkte.push({ farbe: mailFarbe, titel: "Mail passt zur Firma", wert: mailWert, q: [] });
  // 4 — Telefon
  const t = b.kontakt.tel;
  if (!b.kontakt.telefon) punkte.push({ farbe: "rot", titel: "Telefon", wert: "keine Nummer", q: [] });
  else if (t.pruefen) punkte.push({ farbe: "gelb", titel: "Telefon", wert: `bitte prüfen: ${t.pruefen}`, q: [] });
  else if (!t.e164) punkte.push({ farbe: "gelb", titel: "Telefon", wert: t.text, q: [] });
  else if (t.ausland) punkte.push({ farbe: "gelb", titel: "Telefon", wert: t.text, q: [] });
  else punkte.push({ farbe: "gruen", titel: "Telefon", wert: t.text, q: [] });
  // 5–7 — Insolvenz, Sanktionen, Warnlisten (laut Websuche — ein Listenabgleich ist das nicht)
  const alle: KiAussage[] = [...(ki?.auffaelligkeiten ?? []), ...(ki?.person?.treffer ?? []), ...(ki?.person?.bekanntmachungen ?? []).filter((x) => /insolvenz/i.test(String(x.art ?? "")))];
  const fund = (arten: RegExp) => alle.filter((a) => arten.test(String(a.art ?? "")));
  const punkt = (titel: string, arten: RegExp, gut: string) => {
    const f2 = fund(arten);
    if (f2.length) {
      const bestaetigt = f2.find((a) => !a.unbestaetigt);
      const a = bestaetigt ?? f2[0];
      punkte.push({ farbe: bestaetigt ? "rot" : "gelb", titel, wert: `${a.unbestaetigt ? "unbestätigt, bitte selbst prüfen: " : ""}${aussageText(a)}`, q: q.nr(a.url, a.datum) });
    } else if (kiGelaufen(ki)) punkte.push({ farbe: "gruen", titel, wert: gut, q: [] });
    else punkte.push({ farbe: "grau", titel, wert: "nicht geprüft (Recherche fehlt)", q: [] });
  };
  punkt("Insolvenz", /^(insolvenz|liquidation)$/, ki?.person ? "Websuche: nichts — zur Firma und zur Person" : "Websuche: nichts zur Firma");
  punkt("Sanktionen", /^sanktion$/, "Websuche: kein Treffer (kein Listenabgleich)");
  punkt("Warnlisten", /^warnliste$/, "Websuche: kein Treffer (BaFin, FMA, FINMA)");
  // 8 — Adresse: Register und Impressum
  const ro = einzeilig(r.ort ?? ""), io = einzeilig(i.ort ?? "");
  if (ro && io) {
    const gleich = namenForm(ro).includes(namenForm(io)) || namenForm(io).includes(namenForm(ro));
    punkte.push({ farbe: gleich ? "gruen" : "gelb", titel: "Adresse", wert: gleich ? `Register und Impressum: ${linksEntschaerfen(ro)}` : `Register ${linksEntschaerfen(ro)} ≠ Impressum ${linksEntschaerfen(io)}`, q: [] });
  } else if (ro || io) punkte.push({ farbe: "grau", titel: "Adresse", wert: ro ? `nur Register: ${linksEntschaerfen(ro)}` : `nur Impressum: ${linksEntschaerfen(io)}`, q: [] });
  else punkte.push({ farbe: "grau", titel: "Adresse", wert: "nicht geprüft", q: [] });
  return punkte;
}

function vermutungZeile(lbl: string, v: PersonVermutung | null, q: QuellenListe): KartenZeile | null {
  if (!v || !einzeilig(v.text)) return null;
  const nrn = Array.from(new Set(v.belege.flatMap((u) => q.nr(u))));
  return { lbl, wert: linksEntschaerfen(einzeilig(v.text)), q: nrn, leise: "Vermutung" };
}

/** Der Block „Die Person“. Rein. */
function personBauen(b: DossierBasis, ki: HintergrundErgebnis | null, q: QuellenListe, ein: KarteEingabe): KartenDaten["person"] {
  const zeilen: KartenZeile[] = [];
  const r = b.register;
  if (r.vertreterTreffer) zeilen.push({ lbl: "Register", wert: `${linksEntschaerfen(r.vertreterTreffer)} ✓${r.name ? ` · ${linksEntschaerfen(r.name)}` : ""}`, q: [] });
  else if (r.vertreter?.length) zeilen.push({ lbl: "Register", wert: `Vertretung laut Register: ${linksEntschaerfen(r.vertreter.join(", "))} — die anfragende Person steht nicht darunter`, q: [] });
  if (ki?.personRolle && r.vertreterPasst !== true) zeilen.push({ lbl: "Rolle", wert: aussageText(ki.personRolle), q: q.nr(ki.personRolle.url) });
  for (const z of ein.erzaehlt ?? []) zeilen.push({ lbl: "Erzählt", wert: z, q: [] });
  const p: PersonErgebnis | null | undefined = ki?.person;
  if (!p) {
    const status = !ki ? null : "Die Personen-Recherche lief nicht (Schalter aus oder ältere Recherche) — nur Register und Rolle.";
    return { zeilen, kurz: null, kacheln: [], kurzGesagt: [], mandate: [], netz: null, oeffentlich: [], status };
  }
  const kurz = p.kurz ? { text: aussageText(p.kurz), q: q.nr(p.kurz.url, p.kurz.datum) } : null;
  const aktiv = p.mandate.filter((m) => m.status === "aktiv").length;
  const insolvenz = p.bekanntmachungen.filter((x) => /insolvenz/i.test(String(x.art ?? ""))).length + p.treffer.filter((x) => /insolvenz/i.test(String(x.art ?? ""))).length;
  const sanktion = p.treffer.filter((x) => /sanktion|warnliste/i.test(String(x.art ?? ""))).length;
  const kacheln = p.mandate.length || insolvenz || sanktion
    ? [{ zahl: String(p.mandate.length), text: "Mandate gefunden" }, { zahl: String(aktiv), text: "davon heute aktiv" },
      { zahl: String(insolvenz), text: "Insolvenzen (Websuche)" }, { zahl: String(sanktion), text: "Treffer Warn-/Sanktionslisten" }]
    : [];
  const kurzGesagt: KartenZeile[] = [];
  const tickt = vermutungZeile("Wie er tickt", p.wieErTickt, q); if (tickt) kurzGesagt.push(tickt);
  const will = vermutungZeile("Was er wirklich will", p.wasErWill, q); if (will) kurzGesagt.push(will);
  p.aufhaenger.slice(0, 3).forEach((a, i) => { const z = vermutungZeile(`Aufhänger ${i + 1}`, a, q); if (z) kurzGesagt.push(z); });
  p.risiken.slice(0, 4).forEach((a) => { const z = vermutungZeile("Risiko", a, q); if (z) kurzGesagt.push(z); });
  const mandate: KartenZeile[] = p.mandate.slice(0, 8).map((m) => ({
    lbl: linksEntschaerfen(einzeilig(m.zeitraum ?? (m.status === "aktiv" ? "heute" : m.status === "frueher" ? "früher" : "—"))),
    wert: `${linksEntschaerfen(einzeilig(m.firma))} — ${linksEntschaerfen(einzeilig(m.rolle))}${m.text && namenForm(m.text) !== namenForm(m.firma) ? ` · ${aussageText(m)}` : ""}`,
    q: q.nr(m.url, m.datum), leise: m.status === "aktiv" ? "aktiv" : m.status === "frueher" ? "früher" : null,
  }));
  const netz = p.mandate.length ? {
    name: linksEntschaerfen(einzeilig(b.kontakt.name || "Person")),
    boxen: p.mandate.slice(0, 6).map((m) => ({ firma: linksEntschaerfen(einzeilig(m.firma)), rolle: linksEntschaerfen(einzeilig([m.rolle, m.zeitraum].filter(Boolean).join(" · "))), status: m.status === "aktiv" ? "aktiv" : m.status === "frueher" ? "früher" : "unklar", aktiv: m.status === "aktiv" })),
  } : null;
  const oeffentlich: KartenZeile[] = [];
  const liste = (lbl: string, xs: KiAussage[], fn: (a: KiAussage) => string = mitDatum) => {
    if (!xs.length) return;
    xs.forEach((a, i) => oeffentlich.push({ lbl: i === 0 ? lbl : "", wert: fn(a), q: q.nr(a.url, a.datum) }));
  };
  liste("Bekanntmachungen", p.bekanntmachungen);
  liste("Treffer", p.treffer, (a) => `${a.unbestaetigt ? "unbestätigt, bitte selbst prüfen: " : "ACHTUNG: "}${mitDatum(a)}`);
  liste("Werdegang", p.werdegang);
  liste("Auftritte", p.auftritte);
  liste("Was er sagt", p.zitate, (a) => `${a.zitat ? `„${linksEntschaerfen(einzeilig(a.zitat))}“` : aussageText(a)}${a.datum ? ` — ${linksEntschaerfen(a.datum)}` : ""}`);
  liste("Business-Social", p.social);
  liste("Bewertungen", p.bewertungen);
  if (!p.bekanntmachungen.length && !p.treffer.length) oeffentlich.push({ lbl: "Bekanntmachungen", wert: "keine gefunden (Websuche zur Person und ihren Firmen)", q: [] });
  return { zeilen, kurz, kacheln, kurzGesagt, mandate, netz, oeffentlich, status: p.verworfen ? `${p.verworfen} Aussage${p.verworfen === 1 ? "" : "n"} zur Person verworfen (ohne Beleg, nicht wörtlich oder privat)` : null };
}

/** Der Block „Die Firma“. Rein. */
function firmaBauen(b: DossierBasis, ki: HintergrundErgebnis | null, q: QuellenListe, kiStatus: string | null | undefined, kiGrund: string | null | undefined): KartenDaten["firma"] {
  const z: KartenZeile[] = [];
  const hinweise: string[] = [];
  const add = (lbl: string, a: KiAussage | null) => { if (a) z.push({ lbl, wert: aussageText(a), q: q.nr(a.url, a.datum) }); };
  add("Was sie macht", ki?.kurz ?? null);
  add("Branche", ki?.branche ?? null);
  const r = b.register;
  if (r.status === "eindeutig") z.push({ lbl: "Register", wert: linksEntschaerfen([r.name, r.rechtsform, r.register, r.ort, r.aktiv].filter(Boolean).join(" · ")) + (r.ausImpressum ? " (gesucht mit dem Namen aus dem Impressum)" : ""), q: [] });
  else z.push({ lbl: "Register", wert: linksEntschaerfen(einzeilig(b.fakten.firmaText)), q: [], leise: `${FAKT_ZEICHEN[b.fakten.firma] ?? "?"} ${b.fakten.firma}` });
  if (r.status === "eindeutig" && r.zweck) z.push({ lbl: "Gegenstand", wert: linksEntschaerfen(einzeilig(r.zweck)), q: [] });
  add("Gegründet", ki?.gegruendet ?? null);
  add("Sitz", ki?.sitz ?? null);
  if (ki?.mitarbeiter || ki?.umsatz) {
    const teile = [ki.mitarbeiter, ki.umsatz].filter((x): x is KiAussage => !!x);
    z.push({ lbl: "Größe", wert: teile.map(aussageText).join(" · "), q: teile.flatMap((a) => q.nr(a.url, a.datum)) });
  }
  add("US-Bezug", ki?.usBezug ?? null);
  const i = b.impressum;
  if (i.status === "gelesen") z.push({ lbl: "Impressum", wert: linksEntschaerfen([i.firmaName ? `nennt „${i.firmaName}“` : i.nenntFirma ? "nennt die Firma" : "nennt die Firma nicht wörtlich", i.registernummer, i.ustId ? `USt-IdNr. ${i.ustId}` : null, i.ort, i.nenntPerson ? "nennt die Person" : null].filter(Boolean).join(" · ")), q: [] });
  else if (i.status !== "keine_domain") z.push({ lbl: "Impressum", wert: `nicht gelesen${i.grund ? `: ${linksEntschaerfen(i.grund)}` : ""}`, q: [] });
  for (const p of ki?.presse ?? []) z.push({ lbl: "Presse", wert: mitDatum(p), q: q.nr(p.url, p.datum) });
  for (const bw of ki?.bewertungen ?? []) z.push({ lbl: "Bewertung", wert: aussageText(bw), q: q.nr(bw.url, bw.datum) });
  if (ki) {
    for (const a of ki.auffaelligkeiten.filter((x) => !/^(insolvenz|liquidation|sanktion|warnliste)$/.test(String(x.art ?? "")))) {
      const nr = q.nr(a.url, a.datum);
      hinweise.push(`${a.unbestaetigt ? "Hinweis (unbestätigt, bitte selbst prüfen)" : "ACHTUNG"}${a.art ? ` (${String(a.art).replace(/_/g, " ")})` : ""}: ${aussageText(a)}${nr.length ? ` [${nr[0]}]` : ""}`);
    }
    const fehlt = [!ki.branche && "Branche", !ki.gegruendet && "Gründung", !ki.sitz && "Sitz", !(ki.mitarbeiter || ki.umsatz) && "Größe", !ki.usBezug && "US-Bezug"].filter(Boolean) as string[];
    if (fehlt.length) z.push({ lbl: "Unbekannt", wert: fehlt.join(", "), q: [] });
    if (ki.hinweis) z.push({ lbl: "Recherche", wert: linksEntschaerfen(ki.hinweis), q: [] });
    if (!ki.auffaelligkeiten.length) z.push({ lbl: "Auffälligkeiten", wert: `keine gefunden (${ki.suchen ? `${ki.suchen} Websuche${ki.suchen === 1 ? "" : "n"}` : "Websuche"} nach Insolvenz, Warnlisten, negativer Presse)`, q: [] });
  } else {
    z.push({ lbl: "Recherche", wert: linksEntschaerfen(rechercheSatz(kiStatus, kiGrund)), q: [] });
  }
  const titel = b.firma.brauchbar ? linksEntschaerfen(einzeilig(b.firma.formular)) : r.name ? linksEntschaerfen(r.name) : (b.firma.grund ?? "keine Firma");
  return { titel, zeilen: z, hinweise };
}

/** Bestand wie im bisherigen Dossier (BESTAND). Rein. */
function bestandBauen(b: DossierBasis): string[] {
  const best: string[] = [];
  for (const p of b.bestand.privat) {
    const was = p.kategorie === "global" ? "Global-Bestellung" : p.kategorie === "auskunft" ? "Privat-Zusatz (Bonitätsauskunft)" : "Privat-Bestellung";
    best.push(`${was} ${p.ref}${p.paket ? ` (${p.paket})` : ""}${p.am ? ` vom ${berlinZeit(new Date(p.am)).datum}` : ""}: ${p.bezahlt ? "bezahlt" : "nicht bezahlt"}${p.archiviert ? ", archiviert" : ""}${p.betreuer ? ` · Betreuung ${p.betreuer}` : ""}`);
  }
  if (b.bestand.globalKunde) best.push("ist schon Global-Kunde");
  for (const g of b.bestand.angebote) best.push(`Global-Angebot ${g.ref}: ${g.status}${g.gueltigBis ? `, gültig bis ${g.gueltigBis.split("-").reverse().join(".")}` : ""}${g.auftrag ? `, Auftrag ${g.auftrag}` : ""}`);
  const eingangMs = new Date(b.eingangAm).getTime();
  const vorher = b.bestand.anfragen.filter((x) => new Date(x.am).getTime() < eingangMs);
  const danach = b.bestand.anfragen.filter((x) => new Date(x.am).getTime() >= eingangMs);
  const kurz = (d: string) => { const z = berlinZeit(new Date(d)); return `${z.datum} ${zwei(z.stunde)}:${zwei(z.minute)}`; };
  if (vorher.length) best.push(`frühere Anfragen: ${vorher.map((x) => `#${x.id} (${kurz(x.am)})`).join(", ")}`);
  if (danach.length) best.push(`danach noch angefragt: ${danach.map((x) => `#${x.id} (${kurz(x.am)})`).join(", ")}`);
  for (const x of b.bestand.termine) best.push(`${x.kommend ? "Termin" : "Früherer Termin"}${x.agent ? ` bei ${x.agent}` : ""}: ${tagUhrBerlin(x.beginn)} (${x.quelleText}, ${x.status})`);
  if (b.bestand.supportTermine) best.push(`${b.bestand.supportTermine} Support-Termin${b.bestand.supportTermine === 1 ? "" : "e"} als Bestandskunde`);
  if (b.bestand.cockpit?.letzte) best.push(`Cockpit zuletzt: ${b.bestand.cockpit.letzte}`);
  if (!best.length) best.push("Erster Kontakt: keine Bestellung, kein Global-Angebot, keine frühere Anfrage.");
  return best.map((s) => linksEntschaerfen(s));
}

/** Die Karte. Rein — der Prüfstand rendert dieselbe Karte wie der Versand. */
export function karteBauen(ein: KarteEingabe): KartenDaten {
  const b = ein.basis;
  const ki = ein.ki;
  const q = new QuellenListe();
  const k = b.kontakt;
  const tel = k.tel;
  // Der Knopf wählt die bereinigte Nummer — oder die bekannte, wenn die eingetragene fraglich ist (wie bisher).
  const wahl = tel.pruefen && k.bekannt ? { e164: k.bekannt.e164, lesbar: k.bekannt.lesbar } : tel.e164 ? { e164: tel.e164, lesbar: k.telefonLesbar } : null;
  const email = k.email ? linksEntschaerfen(k.email) : null;
  const emailArt = !k.email ? null : k.wegwerf ? "Wegwerf-Adresse" : k.freemail ? "Freemail" : k.firmenDomain ? `Firmen-Adresse${k.mx === "mx" ? ", Mailserver ✓" : k.mx === "keine" ? ", KEIN Mailserver" : ""}` : "Adresse";
  // Kopfzeile unter dem Namen: Ort · Branche · Gründung · Größe (nur Belegtes).
  const zeileTeile = [
    b.register.status === "eindeutig" ? b.register.ort : b.impressum.ort,
    ki?.branche ? einzeilig(ki.branche.text).replace(/\.$/, "").slice(0, 60) : null,
  ].filter(Boolean).map((s) => linksEntschaerfen(String(s)));
  const rolle = b.register.vertreterTreffer
    ? (/\(([^)]+)\)/.exec(b.register.vertreterTreffer)?.[1] ?? "laut Register Vertretung")
    : ki?.personRolle ? einzeilig(ki.personRolle.text).replace(/\.$/, "").slice(0, 60) : null;
  const plattform = b.quelle.plattform ? (PLATTFORM[b.quelle.plattform] ?? b.quelle.plattform) : null;
  const woher = b.kanal === "meta" ? `Meta${plattform ? `/${plattform}` : ""}` : KANAL_KURZ[b.kanal] ?? b.kanal;
  const kommend = b.bestand.termine.find((x) => x.kommend);
  const termin: KartenTermin | null = ein.termin
    ?? (b.termin && b.termin.status === "gebucht" ? { beginn: b.termin.beginn, bei: b.termin.agent, art: "Gespräch", status: b.termin.status } : null)
    ?? (kommend ? { beginn: kommend.beginn, bei: kommend.agent, art: kommend.quelleText, status: kommend.status } : null);

  // Warnungen (oben, rot) und leise Hinweise.
  const warnungen: string[] = [];
  if (b.istTest) warnungen.push("Als TEST markierte Anfrage.");
  if (b.hinweis) {
    const w = [...b.hinweis.beschwerde, ...b.hinweis.privat].slice(0, 6).join(", ");
    const p = b.bestand.privat.filter((x) => x.kategorie !== "global");
    const haupt = p.find((x) => x.bezahlt && x.kategorie === "konto") ?? p.find((x) => x.bezahlt) ?? p[0];
    warnungen.push(`Klingt nach ${b.hinweis.art === "beschwerde" ? "Privatkunde mit Beschwerde" : "Privatkunde"}${w ? ` (Signale: ${w})` : ""}`
      + `${haupt ? `; Privat-Bestellung ${haupt.ref}${haupt.paket ? ` (${haupt.paket})` : ""}${haupt.bezahlt ? ", bezahlt" : ""}${haupt.betreuer ? `, Betreuung ${haupt.betreuer}` : ""}` : ""}.`
      + (p.length ? " Bitte beim Kundendienst klären, nicht als Business-Lead führen." : " Bitte im Gespräch klären, ob es um eine bestehende Privat-Bestellung geht."));
  }
  if (b.bestand.cockpit?.terminOhneKalender) warnungen.push(`Im Cockpit steht „Termin“, im Kalender steht keiner — die Zeit bei ${b.anruf.wer ?? "der zuständigen Person"} erfragen.`);
  for (const a of ki?.auffaelligkeiten ?? []) if (!a.unbestaetigt && /^(insolvenz|liquidation|sanktion|warnliste)$/.test(String(a.art ?? ""))) warnungen.push(`${String(a.art).replace(/_/g, " ")}: ${aussageText(a)}`);
  if (ein.englisch) warnungen.push("Sprache: ENGLISCH — er hat auf Englisch angefragt bzw. gebucht.");
  const leise = (b.signalLeise ?? []).length ? [`Signalwörter in der Nachricht: ${b.signalLeise.join(", ")} — allein kein Hinweis auf eine Beschwerde.`] : [];

  const ampel = ampelBauen(b, ki, q);
  const person = personBauen(b, ki, q, ein);
  const firma = firmaBauen(b, ki, q, ein.kiStatus, ein.kiGrund);

  // Seine Angaben
  const chips: string[] = [];
  if (b.paketwunsch) chips.push(`Paketwunsch: ${b.paketwunsch}`);
  for (const a of b.antworten) chips.push(antwortZeile(a));
  const n = b.nachricht ? b.nachricht.replace(/\s+/g, " ").trim() : null;
  const nachricht = n ? (n.length > 600 ? `${n.slice(0, 600).replace(/\s+\S*$/, "")} … (ganze Nachricht im Cockpit)` : n) : null;
  const angabenZeilen: KartenZeile[] = [];
  angabenZeilen.push({ lbl: "Einschätzung", wert: `${TEMPERATUR_WORT[b.temperatur.wert]} — ${b.temperatur.grund}`, q: [] });
  // quelle.text trägt bei Meta schon Formular, Plattform, Anzeige und Kampagne (quelleText im Dossier).
  angabenZeilen.push({ lbl: "Kam über", wert: b.quelle.text, q: [] });
  if (!chips.length && !nachricht && !b.wunschzeit) angabenZeilen.push({ lbl: "Fragen", wert: b.kanal === "website" ? "Website-Formular ohne Auswahlfragen" : "keine Auswahlfragen", q: [] });
  const honorar = leadAngebotImHonorarrechner(b.antworten) ? honorarrechnerUrl(ein.englisch ? "en" : "de") : null;
  angabenZeilen.push({ lbl: "Passender Weg", wert: honorar ? "Angebot im Honorarrechner (nur Deutschland und Schweiz) — Link nach dem Gespräch schicken" : "persönlich — das Angebot nach dem Gespräch anlegen", q: [] });

  // Stand: Anruf, Mail an den Lead, „Ich rufe selbst an“.
  const stand: string[] = [];
  if (b.anruf.text) stand.push(`${b.anruf.text}${b.anruf.auftrag && b.anruf.offen ? ` (${b.anruf.auftrag})` : ""}`);
  if (ein.leadMail) stand.push(ein.leadMail);

  const knoepfe: KartenKnopf[] = [];
  if (b.cockpitUrl) knoepfe.push({ text: "Im Firmen-Cockpit öffnen", url: b.cockpitUrl });
  if (ein.selbstUrl && b.anruf.offen) knoepfe.push({ text: "Ich rufe selbst an", url: ein.selbstUrl, leise: true });

  const recherche = ki ? { am: ein.kiAm ?? null, suchen: ki.suchen, quellen: q.liste.length, verworfen: ki.verworfen + (ki.person?.verworfen ?? 0), kostenCents: Math.round(Number(ki.kostenCents) || 0) } : null;
  const whatsapp = wahl ? whatsappLink(wahl.e164) : null;
  const mailto = !!k.email && mailtoErlaubt(k.email);
  const links = [
    ...(wahl ? [`tel:${wahl.e164}`] : []), ...(whatsapp ? [whatsapp] : []), ...(mailto ? [`mailto:${k.email}`] : []),
    ...knoepfe.map((x) => x.url), ...q.liste.map((x) => x.url),
  ];
  return {
    version: 1, anfrageId: b.anfrageId, terminId: b.terminId, firmaId: b.firmaId,
    eingangAm: b.echterEingang ?? b.eingangAm, woher, istTest: b.istTest,
    kopf: {
      rolle: rolle ? linksEntschaerfen(rolle) : null,
      name: linksEntschaerfen(einzeilig(k.name)) || "ohne Namen",
      firma: b.firma.brauchbar ? linksEntschaerfen(einzeilig(b.firma.formular)) : (b.register.status === "eindeutig" && b.register.name ? linksEntschaerfen(b.register.name) : null),
      firmaGrund: b.firma.brauchbar ? null : b.firma.grund,
      zeile: zeileTeile.length ? zeileTeile.join(" · ") : null,
      temperatur: b.temperatur.wert, privat: !!b.hinweis?.imBetreff,
    },
    kontakt: {
      telefon: k.telefon ? { lesbar: linksEntschaerfen(k.telefonLesbar || k.telefon), e164: tel.e164, landText: tel.ausland ? `Ausland: ${tel.landName ?? "unbekanntes Land"}` : (tel.landName ?? "ohne Ländervorwahl"), pruefen: tel.pruefen, eingetragen: tel.eingetragen ? linksEntschaerfen(tel.eingetragen) : null } : null,
      bekannt: k.bekannt, wahl, whatsapp, email, emailArt, mailto,
      website: k.firmenDomain ? linksEntschaerfen(k.firmenDomain) : null,
    },
    urteil: { wert: b.temperatur.wert, grund: linksEntschaerfen(b.temperatur.grund), termin },
    warnungen: warnungen.map((w) => linksEntschaerfen(w)), leise,
    ampel, person, firma,
    angaben: { chips: chips.map((c) => linksEntschaerfen(c)), nachricht: nachricht ? linksEntschaerfen(nachricht) : null, wunschzeit: b.wunschzeit ? linksEntschaerfen(b.wunschzeit) : null, zeilen: angabenZeilen.map((z) => ({ ...z, wert: linksEntschaerfen(z.wert) })) },
    bestand: bestandBauen(b),
    stand: stand.map((s) => linksEntschaerfen(s)),
    knoepfe, quellen: q.liste, recherche, links,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// BETREFF, VORSCHAU, „FÜR DICH“ (rein)
// ═══════════════════════════════════════════════════════════════════════════
/** „Lead · Max Muster · Muster Cloud GmbH · heiß“ — Name und Firma zuerst, nie „Hallo Justin“. Rein. */
export function karteBetreff(k: Pick<KartenDaten, "kopf">): string {
  const t = k.kopf.privat ? "Privatkunde?" : k.kopf.temperatur === "offen" ? null : TEMPERATUR_WORT[k.kopf.temperatur];
  return ["Lead", k.kopf.name, k.kopf.firma, t].filter(Boolean).join(" · ").replace(/[\r\n]+/g, " ").slice(0, 150);
}

const ART_WORT: Record<KartenArt, string> = {
  neu: "NEUER LEAD", weitere: "WEITERE ANFRAGE", buchung: "NEUE BUCHUNG", recherche: "RECHERCHE", termin_steht: "TERMIN STEHT",
  anruf_karte: "ANRUF-KARTE", lead_schreibt: "LEAD SCHREIBT", wartet: "LEAD WARTET", erinnerung: "ERINNERUNG", erledigt: "ERLEDIGT",
  abgesagt: "ABGESAGT", zweiter: "ZWEITER EINGANG", termin: "TERMIN", pruefversand: "PRÜFVERSAND",
};

/** Zeigt die Mail die Zeile „NEU · HH:MM“? Jede Folgemail — und jede erste Mail, die nicht der Eingang selbst ist. Rein. */
export function zeigtNeu(art: KartenArt, erste: boolean): boolean { return !erste || !["neu", "weitere"].includes(art); }

/** Die Vorschauzeile (der graue Text im Posteingang): beginnt mit Name und Firma. Rein. */
export function karteVorschau(k: KartenDaten, e: KartenEreignis, erste: boolean): string {
  const teile = [
    k.kopf.name, k.kopf.firma,
    zeigtNeu(e.art, erste) ? `NEU ${uhrBerlin(e.am)}: ${einzeilig(e.titel)}` : null,
    k.kontakt.wahl?.lesbar ?? k.kontakt.telefon?.lesbar ?? null,
    k.kopf.rolle,
    k.kopf.privat ? "Privatkunde?" : TEMPERATUR_WORT[k.urteil.wert],
  ].filter(Boolean);
  return teile.join(" · ").replace(/[\r\n]+/g, " ").slice(0, 220);
}

/** Der Satz „Für dich“, wenn der Anlass keinen mitbringt. Rein. */
export function fuerDichSatz(k: KartenDaten, rolle: KartenRolle, vorname: string, jetzt: Date, offen?: { wer: string | null; offen: boolean }): string {
  const t = k.urteil.termin;
  const tel = k.kontakt.wahl?.lesbar ?? k.kontakt.telefon?.lesbar ?? null;
  const istDu = (bei: string | null) => !!bei && namenForm(bei).split(" ")[0] === namenForm(vorname).split(" ")[0];
  if (t && new Date(t.beginn).getTime() > jetzt.getTime() - 3_600_000) {
    const wann = wannKurz(t.beginn, jetzt);
    if (istDu(t.bei)) return `Dein Gespräch ${wann}${tel ? ` — Telefon ${tel}` : ""}. Danach das Ergebnis im Cockpit eintragen.`;
    return rolle === "team" ? `Erledigt — er hat einen Termin (${wann}${t.bei ? ` bei ${t.bei}` : ""}). Bitte nicht anrufen.`
      : `Nichts zu tun — nur zur Info. ${t.bei ?? "Das Team"} führt das Gespräch ${wann}.`;
  }
  if (rolle === "team") return offen?.offen === false ? "Nur zur Info — der Anruf-Auftrag ist geschlossen." : `Bitte anrufen${tel ? `: ${tel}` : ""} und das Ergebnis im Cockpit eintragen.`;
  if (rolle === "justin" && offen?.offen) return `Nichts zu tun — ${offen.wer ?? "das Team"} ruft an. Willst du selbst anrufen: „Ich rufe selbst an“ schließt den Auftrag.`;
  return "Nur zur Info.";
}

// ═══════════════════════════════════════════════════════════════════════════
// DER ANLASS AUS DEM TEXT DER BISHERIGEN MAIL (rein)
// ═══════════════════════════════════════════════════════════════════════════
/**
 * Die bisherigen Mails (D2, D3, T1, Erinnerung …) bleiben die EINE Quelle für ihren Inhalt: Aus ihrem Text werden die
 * Abschnitte des Anlasses. Die Kopfzeile („TERMIN STEHT: …“) wird zum Titel, „Hallo X,“ fällt weg, Abschnitte, die die
 * Karte ohnehin zeigt (`ohne`, z. B. KONTAKT), fallen weg. Rein.
 */
export function textZuAnlass(text: string, ohne: readonly string[] = []): { titel: string | null; abschnitte: KartenAbschnitt[] } {
  const bloecke = String(text ?? "").split(/\n{2,}/).map((x) => x.split("\n").map((z) => z.trimEnd()).filter((z) => z.trim()));
  let titel: string | null = null;
  const abschnitte: KartenAbschnitt[] = [];
  const ohneSet = new Set(ohne.map((x) => x.toUpperCase()));
  bloecke.forEach((zeilen, i) => {
    if (!zeilen.length) return;
    if (/^Hallo\s[^,]{1,60},$/.test(zeilen[0])) zeilen = zeilen.slice(1);
    if (!zeilen.length) return;
    if (i === 0 && /^[A-ZÄÖÜ0-9][A-ZÄÖÜ0-9 .'’\-]{2,}(?::|\s—)/.test(zeilen[0]) && zeilen.length === 1) {
      titel = zeilen[0];
      return;
    }
    const kopf = /^([A-ZÄÖÜ][A-ZÄÖÜ'’ ]{2,})(?:\s*\(.*\))?$/.exec(zeilen[0]);
    if (kopf) {
      const t = kopf[1].trim();
      if (ohneSet.has(t)) return;
      abschnitte.push({ titel: zeilen[0], zeilen: zeilen.slice(1).map((z) => z.replace(/^[–-]\s+/, "")) });
      return;
    }
    abschnitte.push({ titel: null, zeilen: zeilen.map((z) => z.replace(/^[–-]\s+/, "")) });
  });
  return { titel, abschnitte };
}

// ═══════════════════════════════════════════════════════════════════════════
// DAS HTML (rein) — Bausteine aus dem Entwurf (quelle/teile.py, layout1.py)
// ═══════════════════════════════════════════════════════════════════════════
const F = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const NAVY = "#12284a", T1 = "#101828", T2 = "#475467", T3 = "#667085", LINIE = "#e7eaf0", SOFT = "#f6f8fb", BG = "#eef1f6";
const FARBE: Record<Farbe, string> = { gruen: "#12a150", gelb: "#e0a100", rot: "#d92d20", grau: "#98a2b3" };
const TEMP_FARBE: Record<LeadTemperatur, string> = { heiss: "#f04a23", warm: "#e0a100", kalt: "#4a90d9", offen: "#98a2b3" };

const punktHtml = (c: string, s = 8) => `<span style="display:inline-block;width:${s}px;height:${s}px;border-radius:${s}px;background:${c};vertical-align:middle;line-height:${s}px;font-size:1px;">&nbsp;</span>`;
const ringHtml = (c: string, s = 8) => `<span style="display:inline-block;width:${s - 2}px;height:${s - 2}px;border-radius:${s}px;border:1px solid ${c};vertical-align:middle;line-height:1px;font-size:1px;">&nbsp;</span>`;
const qHtml = (n: number[], farbe = "#98a2b3") => n.length ? `<span style="font-size:10px;color:${farbe};vertical-align:super;line-height:0;font-weight:400;">&#8202;${n.join(",")}</span>` : "";
const tab = (inner: string, extra = "") => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${extra}>${inner}</table>`;
const luecke = (h: number) => `<div style="height:${h}px;line-height:${h}px;font-size:1px;">&nbsp;</div>`;

function vorkopf(t: string, rechts = ""): string {
  const r = rechts ? `<td align="right" class="k-t3" style="font-size:11px;color:${T3};font-family:${F};">${rechts}</td>` : "";
  return tab(`<tr><td class="k-t3" style="font-family:${F};font-size:11px;letter-spacing:.14em;font-weight:500;color:${T3};">${t}</td>${r}</tr>`);
}
function karteBox(inhalt: string, pad = "22px 26px"): string {
  return `<tr><td style="padding-top:12px;">${tab(`<tr><td class="px k-karte" style="background:#ffffff;border-radius:18px;padding:${pad};font-family:${F};">${inhalt}</td></tr>`)}</td></tr>`;
}
function zeileHtml(z: KartenZeile, oben: boolean): string {
  const rand = oben ? `border-top:1px solid ${LINIE};` : "";
  const leise = z.leise ? ` <span class="k-t3" style="color:${T3};font-size:12px;">(${esc(z.leise)})</span>` : "";
  return `<tr><td class="lbl k-t3" valign="top" style="${rand}width:132px;padding:9px 12px 9px 0;font-size:12.5px;color:${T3};font-family:${F};">${esc(z.lbl)}</td>`
    + `<td class="k-t1" valign="top" style="${rand}padding:9px 0;font-size:14px;line-height:1.5;color:${T1};font-family:${F};">${esc(z.wert)}${leise}${qHtml(z.q)}</td></tr>`;
}
function zeilenHtml(zs: KartenZeile[]): string {
  // Eine Zeile ohne Beschriftung gehört zur vorigen (Liste) — dann ohne Trennlinie.
  return tab(zs.map((z, i) => zeileHtml(z, i > 0 && !!z.lbl)).join(""));
}
function pruefPunktHtml(p: AmpelPunkt): string {
  const zeichen = p.farbe === "gruen" || p.farbe === "rot" ? punktHtml(FARBE[p.farbe], 8) : ringHtml(FARBE[p.farbe], 9);
  return `<div class="halb" style="display:inline-block;width:50%;max-width:296px;min-width:240px;vertical-align:top;box-sizing:border-box;padding:6px 8px 6px 0;">`
    + `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td valign="top" style="padding:5px 9px 0 0;">${zeichen}</td>`
    + `<td class="k-t1" style="font-family:${F};font-size:13.5px;line-height:1.45;color:${T1};"><span style="font-weight:500;">${esc(p.titel)}</span>`
    + `<br><span class="k-t3" style="color:${T3};font-size:12.5px;">${esc(p.wert)}${qHtml(p.q)}</span></td></tr></table></div>`;
}
function knopfNavy(text: string, url: string, primaer: boolean): string {
  const st = primaer ? `background:#ffffff;color:${NAVY};border:1px solid #ffffff;` : "background:transparent;color:#ffffff;border:1px solid rgba(255,255,255,.38);";
  return `<a class="knopf" href="${esc(url)}" style="${st}display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border-radius:22px;font-family:${F};font-size:14px;font-weight:500;text-decoration:none;white-space:nowrap;">${esc(text)}</a>`;
}
function knopfHell(text: string, url: string, primaer: boolean): string {
  const st = primaer ? `background:${NAVY};color:#ffffff;border:1px solid ${NAVY};` : `background:#ffffff;color:${NAVY};border:1px solid #c9d2e0;`;
  return `<a class="knopf" href="${esc(url)}" style="${st}display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border-radius:22px;font-family:${F};font-size:14px;font-weight:500;text-decoration:none;white-space:nowrap;">${esc(text)}</a>`;
}
function kontaktZeile(lbl: string, wertHtml: string): string {
  return `<tr><td class="lbl" valign="top" style="width:92px;padding:6px 10px 6px 0;font-family:${F};font-size:11px;letter-spacing:.1em;color:#9db0cc;">${lbl}</td>`
    + `<td style="padding:6px 0;font-family:${F};font-size:16px;font-weight:400;color:#ffffff;">${wertHtml}</td></tr>`;
}
const weissLink = (url: string, text: string) => `<a href="${esc(url)}" style="color:#ffffff;text-decoration:none;">${esc(text)}</a>`;
const klein = (t: string) => `<span style="font-size:12.5px;color:#9db0cc;">${t}</span>`;

/** Ein Abschnitt des Anlasses: Überschrift (klein) und Zeilen; Adressen aus der Erlaubt-Liste werden Links. */
function abschnittHtml(a: KartenAbschnitt, links: ReadonlySet<string>, oben: boolean): string {
  const verlinkt = (z: string) => esc(z).replace(/https:\/\/[^\s<>"']+/g, (ganz) => {
    const ende = /[.,;:!?)\]]+$/.exec(ganz)?.[0] ?? "";
    const url = ende ? ganz.slice(0, -ende.length) : ganz;
    return links.has(url.replace(/&amp;/g, "&")) ? `<a href="${url}" style="color:#1d4ed8;">${url}</a>${ende}` : ganz;
  });
  const kopf = a.titel ? `<div class="k-t3" style="padding:${oben ? "14px" : "0"} 0 4px;font-size:11px;letter-spacing:.14em;font-weight:500;color:${T3};">${esc(a.titel)}</div>` : (oben ? luecke(10) : "");
  const zeilen = a.zeilen.map((z) => `<div class="k-t1" style="padding:3px 0;font-size:14px;line-height:1.5;color:${T1};">${verlinkt(z)}</div>`).join("");
  return kopf + zeilen;
}

const DUNKEL_CSS = "@media (prefers-color-scheme: dark){"
  + ".k-body{background:#0b1220!important}.k-karte{background:#141d2e!important}"
  + ".k-t1{color:#e6ebf3!important}.k-t2{color:#c3ccda!important}.k-t3{color:#97a3b6!important}"
  + ".k-soft{background:#1b2638!important;color:#dbe4f3!important}.k-chip{background:#1b2638!important;border-color:#2a3850!important;color:#e6ebf3!important}"
  + ".k-hell{background:#1b2638!important;color:#e6ebf3!important;border-color:#2a3850!important}"
  + ".k-warn{background:#3a1717!important;color:#ffd6d1!important}.k-navy{border:1px solid #2a4a7a!important}}";

export interface KartenMail { betreff: string; vorschau: string; html: string; text: string; links: string[] }

/**
 * Die Mail. `betreff` kommt aus dem Faden (immer derselbe je Lead und Empfänger); ohne Faden der neue Betreff. Rein.
 */
export function karteMail(k: KartenDaten, opt: { ereignis: KartenEreignis; fuer: KartenFuer; erste: boolean; betreff?: string | null; jetzt?: Date }): KartenMail {
  const e = opt.ereignis;
  const jetzt = opt.jetzt ?? e.am;
  const betreff = opt.betreff || karteBetreff(k);
  const vorschau = karteVorschau(k, e, opt.erste);
  const neu = zeigtNeu(e.art, opt.erste);
  const linkSet = new Set<string>([...k.links, ...(e.links ?? []), ...(e.knoepfe ?? []).map((x) => x.url)]);
  const h: string[] = [];
  h.push(`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${esc(betreff)}</title>`
    + `<style>body{margin:0!important;padding:0!important;}a{text-decoration:none;}`
    + "@media (max-width:540px){.aussen{padding:8px 6px 24px!important}.px{padding-left:18px!important;padding-right:18px!important}"
    + ".name{font-size:28px!important}.knopf{padding:10px 15px!important;font-size:13.5px!important}.lbl{width:92px!important}.weg{display:none!important}"
    + ".halb{width:100%!important;max-width:100%!important}.kachel{width:50%!important}}" + DUNKEL_CSS + "</style></head>");
  h.push(`<body class="k-body" style="margin:0;padding:0;background:${BG};">`);
  // Vorschauzeile (versteckt) — Gmail zeigt sie im Posteingang neben dem Betreff.
  h.push(`<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${esc(vorschau)}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>`);
  h.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="k-body" style="background:${BG};"><tr><td align="center" class="aussen" style="padding:22px 12px 34px;">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;">`);
  const nr = k.anfrageId ? `#${k.anfrageId}` : k.terminId ? `Termin #${k.terminId}` : "";
  h.push(`<tr><td style="padding:0 6px 10px;">${vorkopf(`FIAON&nbsp;·&nbsp;${esc(ART_WORT[e.art])}`, esc([tagUhrBerlin(k.eingangAm).replace(",", " ·"), k.woher, nr].filter(Boolean).join(" · ")))}</td></tr>`);

  // „NEU · HH:MM“ — bei jeder Folgemail ganz oben.
  if (neu) {
    h.push(`<tr><td style="padding:0 0 12px;">${tab(`<tr><td style="width:3px;background:${TEMP_FARBE.heiss};border-radius:3px;font-size:1px;line-height:1px;">&nbsp;</td>`
      + `<td style="padding:4px 0 4px 14px;font-family:${F};"><div style="font-size:11px;letter-spacing:.14em;font-weight:500;color:${TEMP_FARBE.heiss};">NEU · ${esc(uhrBerlin(e.am))}</div>`
      + `<div class="k-t1" style="font-size:16px;line-height:1.5;color:${T1};padding-top:3px;">${esc(e.titel)}</div></td></tr>`)}</td></tr>`);
  }

  // Die Visitenkarte
  const kp = k.kopf, kt = k.kontakt;
  const tempPill = `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="border:1px solid rgba(255,255,255,.28);border-radius:16px;padding:7px 12px;font-family:${F};font-size:12px;color:#ffffff;white-space:nowrap;">${punktHtml(TEMP_FARBE[k.urteil.wert], 8)}&nbsp; ${esc(kp.privat ? "Privatkunde?" : TEMPERATUR_WORT[k.urteil.wert])}</td></tr></table>`;
  const kontaktRows: string[] = [];
  if (kt.telefon) {
    const nummer = kt.telefon.e164 ? weissLink(`tel:${kt.telefon.e164}`, kt.telefon.lesbar) : esc(kt.telefon.lesbar);
    kontaktRows.push(kontaktZeile("TELEFON", `${nummer}<br>${klein(esc(kt.telefon.landText) + (kt.telefon.pruefen ? ` · bitte prüfen: ${esc(kt.telefon.pruefen)}; eingetragen war „${esc(kt.telefon.eingetragen ?? "")}“` : ""))}`));
  } else kontaktRows.push(kontaktZeile("TELEFON", klein("keine Nummer")));
  if (kt.bekannt) kontaktRows.push(kontaktZeile("BEKANNT", `${weissLink(`tel:${kt.bekannt.e164}`, kt.bekannt.lesbar)}<br>${klein(esc(kt.bekannt.quelle))}`));
  if (kt.whatsapp && kt.wahl) kontaktRows.push(kontaktZeile("WHATSAPP", weissLink(kt.whatsapp, kt.bekannt && kt.telefon?.pruefen ? "bekannte Nummer" : "gleiche Nummer")));
  if (kt.email) kontaktRows.push(kontaktZeile("E-MAIL", `${kt.mailto ? weissLink(`mailto:${kt.email}`, kt.email) : esc(kt.email)}${kt.emailArt ? `<br>${klein(esc(kt.emailArt))}` : ""}`));
  if (kt.website) kontaktRows.push(kontaktZeile("WEBSITE", esc(kt.website)));
  const navyKnoepfe = [
    kt.wahl ? knopfNavy("Anrufen", `tel:${kt.wahl.e164}`, true) : "",
    kt.whatsapp ? knopfNavy("WhatsApp", kt.whatsapp, false) : "",
    kt.mailto && kt.email ? knopfNavy("Mail", `mailto:${kt.email}`, false) : "",
  ].join("");
  h.push(`<tr><td class="px k-navy" style="background:${NAVY};border-radius:22px;padding:28px 30px 22px;font-family:${F};">`
    + tab(`<tr><td valign="top">${kp.rolle ? `<div style="font-size:11px;letter-spacing:.14em;color:#9db0cc;font-weight:500;">${esc(kp.rolle.toUpperCase())}</div>` : ""}`
      + `<div class="name" style="font-size:34px;line-height:1.12;font-weight:300;color:#ffffff;padding:8px 0 4px;">${esc(kp.name)}</div>`
      + `<div style="font-size:18px;line-height:1.35;color:#e3ebf7;font-weight:400;">${esc(kp.firma ?? "Firma noch offen")}</div>`
      + (kp.zeile || (!kp.firma && kp.firmaGrund) ? `<div style="font-size:13px;line-height:1.5;color:#9db0cc;padding-top:3px;">${esc(kp.zeile ?? kp.firmaGrund ?? "")}</div>` : "")
      + `</td><td valign="top" align="right" class="weg" style="width:120px;">${tempPill}</td></tr>`)
    + `<div style="height:1px;background:rgba(255,255,255,.14);margin:18px 0 10px;line-height:1px;font-size:1px;">&nbsp;</div>`
    + tab(kontaktRows.join(""))
    + (navyKnoepfe ? `<div style="margin-top:16px;">${navyKnoepfe}</div>` : "")
    + `</td></tr>`);

  // Urteil, Termin, Für dich
  const t = k.urteil.termin;
  const urteil = tab(`<tr><td valign="top" style="width:18px;padding-top:8px;">${punktHtml(TEMP_FARBE[k.urteil.wert], 10)}</td>`
      + `<td class="k-t1" style="font-size:16px;line-height:1.55;color:${T1};"><span style="font-weight:500;">${esc(TEMPERATUR_WORT[k.urteil.wert].replace(/^./, (c) => c.toUpperCase()))}</span> — ${esc(k.urteil.grund)}</td></tr>`)
    + (t ? `<div class="k-t2" style="border-top:1px solid ${LINIE};margin-top:12px;padding-top:12px;font-size:14px;line-height:1.5;color:${T2};"><span class="k-t3" style="color:${T3};">Termin</span>&nbsp; <span class="k-t1" style="color:${T1};font-weight:500;">${esc(wannKurz(t.beginn, jetzt))}</span>${t.bei ? ` · bei ${esc(t.bei)}` : ""}${t.art ? ` · ${esc(t.art)}` : ""}${t.status && t.status !== "gebucht" ? ` · ${esc(t.status)}` : ""}</div>` : "")
    + `<div class="k-soft" style="margin-top:12px;background:${SOFT};border-radius:12px;padding:11px 14px;font-size:14px;line-height:1.5;color:${NAVY};"><span style="font-weight:500;">Für dich, ${esc(opt.fuer.vorname)}:</span> ${esc(opt.fuer.satz)}</div>`
    + k.warnungen.map((w) => `<div class="k-warn" style="margin-top:10px;background:#fdecea;border-radius:12px;padding:10px 14px;font-size:14px;line-height:1.5;color:#912018;"><span style="font-weight:600;">ACHTUNG</span> — ${esc(w)}</div>`).join("")
    + k.leise.map((w) => `<div class="k-t3" style="margin-top:8px;font-size:12.5px;line-height:1.5;color:${T3};">${esc(w)}</div>`).join("");
  h.push(karteBox(urteil, "18px 24px 18px"));

  // Der Anlass (was nur diese Mail hat)
  if ((e.abschnitte ?? []).some((a) => a.zeilen.length) || (e.knoepfe ?? []).length) {
    const inhalt = vorkopf(esc(neu ? "ZUM ANLASS" : "SO GEHT'S WEITER"), esc(uhrBerlin(e.am)))
      + (e.abschnitte ?? []).filter((a) => a.zeilen.length).map((a, i) => abschnittHtml(a, linkSet, i > 0)).join("")
      + (e.hinweis ? `<div class="k-t2" style="padding-top:10px;font-size:13px;line-height:1.55;color:${T2};">${esc(e.hinweis)}</div>` : "")
      + ((e.knoepfe ?? []).length ? `<div style="margin-top:12px;">${(e.knoepfe ?? []).map((x) => knopfHell(x.text, x.url, !x.leise)).join("")}</div>` : "");
    h.push(karteBox(inhalt));
  }

  // Die Prüfung
  const gruen = k.ampel.filter((p) => p.farbe === "gruen").length;
  h.push(karteBox(vorkopf("PRÜFUNG", esc(`${k.ampel.length} Punkte · ${gruen} grün`)) + luecke(8)
    + `<div style="font-size:0;line-height:0;">${k.ampel.map(pruefPunktHtml).join("")}</div>`
    + (k.firma.hinweise.length ? `<div style="border-top:1px solid ${LINIE};margin-top:10px;padding-top:10px;">${k.firma.hinweise.map((x) => `<div class="k-t1" style="padding:3px 0;font-size:13.5px;line-height:1.5;color:${T1};">${esc(x)}</div>`).join("")}</div>` : "")));

  // Die Person
  const p = k.person;
  const personTeile: string[] = [vorkopf("DIE PERSON", k.recherche?.am ? esc(`Stand ${tagUhrBerlin(k.recherche.am)}`) : "")];
  if (p.kurz) personTeile.push(`<div class="k-t1" style="font-size:19px;line-height:1.45;font-weight:300;color:${T1};padding:12px 0 4px;">${esc(p.kurz.text)}${qHtml(p.kurz.q)}</div>`);
  if (p.zeilen.length) personTeile.push(luecke(6) + zeilenHtml(p.zeilen));
  if (p.kacheln.length) {
    personTeile.push(luecke(10) + `<div style="font-size:0;line-height:0;text-align:left;">${p.kacheln.map((x) => `<div class="kachel" style="display:inline-block;width:25%;vertical-align:top;padding:4px;box-sizing:border-box;"><div class="k-soft" style="background:${SOFT};border-radius:12px;padding:12px 12px 11px;font-family:${F};"><div style="font-size:26px;line-height:1.1;font-weight:300;color:${NAVY};">${esc(x.zahl)}</div><div class="k-t3" style="font-size:11.5px;line-height:1.35;color:${T3};padding-top:3px;">${esc(x.text)}</div></div></div>`).join("")}</div>`);
  }
  if (p.kurzGesagt.length) personTeile.push(`<div style="margin-top:14px;border:1px solid ${LINIE};border-radius:14px;padding:14px 16px;"><div class="k-t3" style="font-size:11px;letter-spacing:.14em;font-weight:500;color:${T3};">KURZ GESAGT</div>${zeilenHtml(p.kurzGesagt)}</div>`);
  if (p.netz) {
    const boxen = p.netz.boxen.map((x) => `<td width="${Math.floor(100 / Math.min(3, p.netz!.boxen.length))}%" valign="top" style="padding:0 3px 6px;">`
      + tab(`<tr><td style="border:1px ${x.aktiv ? "solid" : "dashed"} #c9d2e0;border-radius:10px;padding:8px 8px 9px;font-family:${F};"><div class="k-t1" style="font-size:12px;line-height:1.3;color:${x.aktiv ? T1 : T3};font-weight:500;">${esc(x.firma)}</div><div class="k-t3" style="font-size:11px;line-height:1.35;color:${T3};padding-top:2px;">${esc(x.rolle)}</div><div class="k-t3" style="font-size:11px;line-height:1.35;color:${T3};padding-top:3px;">${x.aktiv ? punktHtml(FARBE.gruen, 6) : ringHtml(FARBE.grau, 7)}&nbsp;${esc(x.status)}</div></td></tr>`) + `</td>`);
    const reihen: string[] = [];
    for (let i = 0; i < boxen.length; i += 3) reihen.push(`<tr>${boxen.slice(i, i + 3).join("")}</tr>`);
    personTeile.push(`<div class="k-t3" style="padding:20px 0 10px;font-size:11px;letter-spacing:.14em;font-weight:500;color:${T3};">BETEILIGUNGEN</div>`
      + `<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:${NAVY};border-radius:20px;padding:7px 14px;font-family:${F};font-size:12px;color:#ffffff;font-weight:500;white-space:nowrap;">${esc(p.netz.name)}</td></tr></table>`
      + `<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td style="width:1px;height:12px;background:#c9d2e0;font-size:1px;line-height:1px;">&nbsp;</td></tr></table>`
      + tab(reihen.join("")));
  }
  if (p.mandate.length) personTeile.push(`<div class="k-t3" style="padding:18px 0 4px;font-size:11px;letter-spacing:.14em;font-weight:500;color:${T3};">ALLE MANDATE</div>` + zeilenHtml(p.mandate));
  if (p.oeffentlich.length) personTeile.push(`<div class="k-t3" style="padding:18px 0 4px;font-size:11px;letter-spacing:.14em;font-weight:500;color:${T3};">ÖFFENTLICH ÜBER IHN</div>` + zeilenHtml(p.oeffentlich));
  if (p.status) personTeile.push(`<div class="k-t3" style="padding-top:10px;font-size:12.5px;line-height:1.5;color:${T3};">${esc(p.status)}</div>`);
  if (personTeile.length > 1) h.push(karteBox(personTeile.join(""), "22px 26px 18px"));

  // Die Firma
  h.push(karteBox(vorkopf("DIE FIRMA", esc(k.firma.titel)) + zeilenHtml(k.firma.zeilen)));

  // Seine Angaben
  const chip = (x: string) => `<span class="k-chip" style="display:inline-block;margin:0 6px 6px 0;padding:6px 11px;border-radius:14px;background:${SOFT};border:1px solid ${LINIE};font-size:13px;line-height:1.45;color:${T1};">${esc(x)}</span>`;
  h.push(karteBox(vorkopf("SEINE ANGABEN", esc(`${k.woher} · ${uhrBerlin(k.eingangAm)}`))
    + (k.angaben.chips.length ? `<div style="padding-top:10px;">${k.angaben.chips.map(chip).join("")}</div>` : "")
    + (k.angaben.nachricht ? `<div class="k-t1" style="padding:8px 0 4px;font-size:14px;line-height:1.55;color:${T1};">„${esc(k.angaben.nachricht)}“</div>` : "")
    + (k.angaben.wunschzeit ? `<div class="k-t2" style="padding:4px 0;font-size:14px;line-height:1.5;color:${T2};">Wunschzeit: ${esc(k.angaben.wunschzeit)}</div>` : "")
    + luecke(4) + zeilenHtml(k.angaben.zeilen)));

  // Bestand und Stand
  const listeHtml = (xs: string[]) => xs.map((x) => `<div class="k-t2" style="padding:5px 0;font-size:14px;line-height:1.45;color:${T2};">${punktHtml("#c9d2e0", 7)}&nbsp; ${esc(x)}</div>`).join("");
  h.push(karteBox(vorkopf("VERLAUF UND BESTAND") + luecke(4) + listeHtml(k.bestand)
    + (k.stand.length ? `<div style="border-top:1px solid ${LINIE};margin-top:8px;padding-top:12px;">${vorkopf("ANRUF")}${luecke(4)}${listeHtml(k.stand)}</div>` : "")));

  // Knöpfe
  if (k.knoepfe.length) h.push(`<tr><td style="padding:18px 0 4px;"><div>${k.knoepfe.map((x) => knopfHell(x.text, x.url, !x.leise)).join("")}</div></td></tr>`);

  // Quellen und Fuß
  const abgerufen = k.recherche?.am ? ` · abgerufen ${berlinZeit(new Date(k.recherche.am)).datum}${berlinZeit(new Date(k.recherche.am)).iso.slice(0, 4)}` : "";
  const qz = k.quellen.map((x, i) => `<tr><td valign="top" class="k-t3" style="width:22px;padding:2px 0;font-size:11px;color:${T3};font-family:${F};">${i + 1}</td>`
    + `<td class="k-t3" style="padding:2px 0;font-size:11px;line-height:1.5;color:${T3};font-family:${F};word-break:break-all;"><a href="${esc(x.url)}" style="color:${T3};text-decoration:underline;">${esc(x.url)}</a>${x.datum ? ` · ${esc(x.datum)}` : ""}${esc(abgerufen)}</td></tr>`).join("");
  const r = k.recherche;
  h.push(`<tr><td style="padding:14px 6px 0;">${k.quellen.length ? vorkopf("QUELLEN") + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;">${qz}</table>` + luecke(14) : ""}`
    + `<div class="k-t3" style="font-size:11px;line-height:1.6;color:${T3};font-family:${F};">Nur öffentliche Firmen- und Unternehmerquellen und seine eigenen Angaben — jede Aussage mit Quelle, Vermutungen sind als Vermutung markiert. Eine Lesehilfe fürs Gespräch, keine Entscheidung.<br>`
    + (r ? esc(`Recherche${r.am ? ` ${uhrBerlin(r.am)}` : ""} · ${r.suchen} Suche${r.suchen === 1 ? "" : "n"} · ${r.quellen} Quelle${r.quellen === 1 ? "" : "n"} · ${r.verworfen} verworfen · ${(r.kostenCents / 100).toFixed(2).replace(".", ",")} $`) + "<br>" : "")
    + `FIAON · intern · <a href="https://www.fiaon.com/impressum" style="color:${T3};text-decoration:underline;">Impressum</a> · <a href="https://www.fiaon.com/datenschutz" style="color:${T3};text-decoration:underline;">Datenschutz</a></div></td></tr>`);
  h.push("</table></td></tr></table></body></html>");

  return { betreff, vorschau, html: h.join(""), text: karteText(k, opt.ereignis, opt.fuer, opt.erste, jetzt), links: Array.from(linkSet) };
}

/** Die Textfassung derselben Mail (für Postfächer ohne HTML) — gleiche Reihenfolge, gleiche Angaben. Rein. */
export function karteText(k: KartenDaten, e: KartenEreignis, fuer: KartenFuer, erste: boolean, jetzt: Date): string {
  const t: string[] = [];
  t.push(`${k.kopf.name}${k.kopf.firma ? ` · ${k.kopf.firma}` : ""}${k.kopf.rolle ? ` (${k.kopf.rolle})` : ""}`);
  if (zeigtNeu(e.art, erste)) t.push(`NEU ${uhrBerlin(e.am)}: ${e.titel}`);
  if (k.kontakt.telefon) t.push(`Telefon: ${k.kontakt.telefon.lesbar} (${k.kontakt.telefon.landText})${k.kontakt.telefon.pruefen ? ` — ? bitte prüfen: ${k.kontakt.telefon.pruefen}; eingetragen war „${k.kontakt.telefon.eingetragen ?? ""}“` : ""}`);
  if (k.kontakt.bekannt) t.push(`Bekannte Nummer (${k.kontakt.bekannt.quelle}): ${k.kontakt.bekannt.lesbar}`);
  if (k.kontakt.whatsapp) t.push(`WhatsApp: ${k.kontakt.whatsapp}`);
  if (k.kontakt.email) t.push(`E-Mail: ${k.kontakt.email}${k.kontakt.emailArt ? ` (${k.kontakt.emailArt})` : ""}`);
  if (k.kontakt.website) t.push(`Website: ${k.kontakt.website}`);
  t.push("", `→ ${TEMPERATUR_WORT[k.urteil.wert]} — ${k.urteil.grund}`);
  if (k.urteil.termin) t.push(`Termin: ${wannKurz(k.urteil.termin.beginn, jetzt)}${k.urteil.termin.bei ? ` bei ${k.urteil.termin.bei}` : ""}`);
  t.push(`Für dich, ${fuer.vorname}: ${fuer.satz}`);
  for (const w of k.warnungen) t.push(`ACHTUNG — ${w}`);
  for (const w of k.leise) t.push(w);
  for (const a of e.abschnitte ?? []) { if (!a.zeilen.length) continue; t.push(""); if (a.titel) t.push(a.titel); for (const z of a.zeilen) t.push(`– ${z}`); }
  for (const x of e.knoepfe ?? []) t.push(`${x.text}: ${x.url}`);
  t.push("", `PRÜFUNG (${k.ampel.length} Punkte · ${k.ampel.filter((p) => p.farbe === "gruen").length} grün)`);
  const zeichen: Record<Farbe, string> = { gruen: "✓", gelb: "?", rot: "✗", grau: "–" };
  const qn = (n: number[]) => (n.length ? ` [${n.join(",")}]` : "");
  for (const p of k.ampel) t.push(`${zeichen[p.farbe]} ${p.titel}: ${p.wert}${qn(p.q)}`);
  for (const x of k.firma.hinweise) t.push(x);
  const zeilen = (titel: string, zs: KartenZeile[]) => { if (!zs.length) return; t.push("", titel); for (const z of zs) t.push(`– ${z.lbl ? `${z.lbl}: ` : ""}${z.wert}${z.leise ? ` (${z.leise})` : ""}${qn(z.q)}`); };
  const p = k.person;
  if (p.kurz || p.zeilen.length || p.kurzGesagt.length || p.mandate.length || p.oeffentlich.length || p.status) {
    t.push("", "DIE PERSON");
    if (p.kurz) t.push(`${p.kurz.text}${qn(p.kurz.q)}`);
    for (const z of [...p.zeilen, ...p.kurzGesagt]) t.push(`– ${z.lbl}: ${z.wert}${z.leise ? ` (${z.leise})` : ""}${qn(z.q)}`);
    if (p.mandate.length) { t.push("Mandate:"); for (const z of p.mandate) t.push(`– ${z.lbl}: ${z.wert}${z.leise ? ` (${z.leise})` : ""}${qn(z.q)}`); }
    for (const z of p.oeffentlich) t.push(`– ${z.lbl ? `${z.lbl}: ` : ""}${z.wert}${qn(z.q)}`);
    if (p.status) t.push(p.status);
  }
  zeilen(`DIE FIRMA — ${k.firma.titel}`, k.firma.zeilen);
  t.push("", "SEINE ANGABEN");
  for (const c of k.angaben.chips) t.push(`– ${c}`);
  if (k.angaben.nachricht) t.push(`– Nachricht: „${k.angaben.nachricht}“`);
  if (k.angaben.wunschzeit) t.push(`– Wunschzeit: ${k.angaben.wunschzeit}`);
  for (const z of k.angaben.zeilen) t.push(`– ${z.lbl}: ${z.wert}`);
  t.push("", "VERLAUF UND BESTAND");
  for (const s of k.bestand) t.push(`– ${s}`);
  if (k.stand.length) { t.push("", "ANRUF"); for (const s of k.stand) t.push(s); }
  if (k.knoepfe.length) { t.push(""); for (const x of k.knoepfe) t.push(`${x.text}: ${x.url}`); }
  if (k.quellen.length) { t.push("", "QUELLEN"); k.quellen.forEach((x, i) => t.push(`[${i + 1}] ${x.url}${x.datum ? ` · ${x.datum}` : ""}`)); }
  if (k.recherche) t.push("", `Recherche: ${k.recherche.suchen} Suchen · ${k.recherche.quellen} Quellen · ${k.recherche.verworfen} verworfen · ${(k.recherche.kostenCents / 100).toFixed(2).replace(".", ",")} $`);
  t.push("", "Nur öffentliche Firmen- und Unternehmerquellen und seine eigenen Angaben — eine Lesehilfe fürs Gespräch, keine Entscheidung.");
  return t.join("\n");
}

/** Die Antworten-Zeilen für fremde Module (Prüfstand). Rein. */
export const antwortenAlsZeilen = (a: readonly LeadAntwort[]) => a.map((x) => linksEntschaerfen(antwortZeile(x)));
