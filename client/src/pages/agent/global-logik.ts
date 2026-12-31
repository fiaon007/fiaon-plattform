// ═══════════════════════════════════════════════════════════════════════════
// /agent/global — DIE REINE LOGIK DES WERKZEUGS (17.09.2026, E-188)
//
// ── WARUM EINE EIGENE DATEI ────────────────────────────────────────────────
// Liste (global.tsx) und Akte (global-akte.tsx) sind Oberfläche. Alles, was
// sich OHNE Bildschirm prüfen lässt, steht hier — ohne React, ohne Netz:
//   · das Lesen der Serverantwort (nichts stürzt ab, wenn ein Feld fehlt — der
//     Server zu dieser Oberfläche entstand gleichzeitig in einem anderen Zweig),
//   · Reihenfolge, Kopfzahlen, Filter der Liste,
//   · Datums- und Größenangaben,
//   · die Prüfung einer Datei VOR dem Hochladen,
//   · die Sätze, die das Werkzeug dem KUNDEN vorschlägt (Sie-Form, durch die
//     Wortwand und die schärferen Global-Regeln geprüft),
//   · der Kasten „Was ich dem Kunden NICHT zusage" — zusammengesetzt aus
//     shared/fiaon-global-vertrieb.ts und shared/fiaon-global.ts, nichts davon
//     ist hier neu erfunden.
//     E-556 (08.12.2026): „Wer was tut“ aus shared/fiaon-global-saetze.ts statt
//     GLOBAL_ROLLEN; die Sätze zum Angebot je nach Vertrag (angebotArt).
//     E-556 Runde 3 (09.12.2026): auch die Vorbelegung im Dialog „Etappe setzen“
//     je nach Vertrag (etappeVorbelegung) — Kapital-Aufträge ohne den Text des
//     Individualangebots von 10/2026.
// scripts/pruef-global-office.ts ruft genau diese Funktionen auf.
//
// ── DIE SCHNITTSTELLE ──────────────────────────────────────────────────────
// GET  /api/fiaon/agent/global/auftraege        → { ok, zeilen[] }
// GET  /api/fiaon/agent/global/auftraege/:ref   → { ok, auftrag }
// 403 = kein Zugriff (nur zuständige Person, Vertriebsleitung, Admin/Chef).
//
// 19.09.2026 (E-196): Beide Antworten tragen `jahresbetreuung` (im Auftrag
// angekreuzt) und den Preis je Betreuungsjahr; die Akte dazu, ab wann die
// Rechnung für das zweite Betreuungsjahr gestellt wird. Die Marke dafür steht
// hier EINMAL (JAHRESBETREUUNG_MARKE) — Liste, Akte und Chefbüro lesen sie.
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_PFLICHTHINWEIS_VERTRAG, globalKatalog, globalPaket } from "@shared/fiaon-global";
import { globalLeitfaden } from "@shared/fiaon-global-vertrieb";
import { globalWortPruefen, type GlobalWorthinweis } from "@shared/fiaon-global-wortregeln";
import { ANGEBOT_GARANTIE_FEST, ANGEBOT_PFLICHTHINWEIS } from "@shared/fiaon-global-angebot";
// E-556 (08.12.2026): feste Sätze aus der einen Quelle (Sprachleitfaden E-510) — bindet nur Firmendaten und Preisquelle ein, kein Kreis.
import { FESTE_SAETZE, WEITERE_SAETZE, beleg } from "@shared/fiaon-global-saetze";
import { sucheLesen, suchePasst } from "@shared/fiaon-angebotsliste";

// ── Typen ───────────────────────────────────────────────────────────────────
export type GlobalStatus = "offen" | "bezahlt" | "gestartet" | "abgeschlossen" | "storniert";
const STATUS_WERTE: GlobalStatus[] = ["offen", "bezahlt", "gestartet", "abgeschlossen", "storniert"];

export interface GlobalSchritt { text: string; bis: string | null }
export interface GlobalFristKurz { titel: string; faelligAm: string }

export interface GlobalZeile {
  ref: string; firma: string; ort: string; land: string;
  /** E-579: der Name des Ansprechpartners („Vorname Nachname“) — für die Namenssuche; fehlt bei alten Antworten. */
  kunde?: string;
  paket: string; paketName: string; status: GlobalStatus; etappe: number;
  stichtag: string | null; naechsterSchritt: GlobalSchritt | null;
  offeneUnterlagen: number; naechsteFrist: GlobalFristKurz | null;
  zustaendig: { id: number; name: string } | null;
  /** E-554: null = der Server nennt diesen Betrag bewusst nicht (fremder Auftrag im Back Office). */
  alterTage: number; bezahltAm: string | null; betragCents: number | null;
  /** E-196: Jahresbetreuung ab dem zweiten Jahr im Auftrag angekreuzt. */
  jahresbetreuung: boolean;
}

/** Die Marke für einen Auftrag mit Jahresbetreuung (E-196) — eine Stelle für Liste, Akte und Chefbüro. */
export const JAHRESBETREUUNG_MARKE = "Jahresbetreuung gebucht (ab Jahr 2)";

export interface GlobalEtappe { nr: number; titel: string; text: string; stand: "fertig" | "jetzt" | "offen"; seit: string | null }
export interface GlobalUnterlage { art: string; titel: string; hinweis: string; vorhanden: boolean }
export interface GlobalDokument { id: string; art: string; artText: string; name: string; groesse: number; von: "kunde" | "fiaon"; am: string | null; sichtbar: boolean | null }
export interface GlobalFrist { id: string; titel: string; faelligAm: string; erledigt: boolean; hinweis: string; regel: boolean }
export interface GlobalNotiz { id: string; am: string | null; von: string; text: string; sichtbar: boolean }
export interface GlobalVerlaufZeile { am: string | null; art: string; text: string; sichtbar: boolean; von: string }
export interface GlobalGesellschaft { name: string; form: "" | "LLC" | "Corporation"; bundesstaat: string; gegruendetAm: string; einVorhanden: boolean; itinStand: "offen" | "beantragt" | "vorhanden" }

export interface GlobalAkte {
  ref: string; status: GlobalStatus; sprache: "de" | "en"; paket: string; paketName: string; betragCents: number | null;
  /** 19.09.2026 (E-191): Wer beauftragt hat — und beim Privatauftrag die Widerrufsfrist. */
  auftraggeber: "unternehmen" | "privat";
  widerruf: { fristEnde: string; startAb: string; sofortBeginn: boolean } | null;
  /**
   * 19.09.2026 (E-196): im Auftrag angekreuzt, Preis je Betreuungsjahr, und — sobald Start oder Gründung
   * bekannt sind — der Beginn des zweiten Jahres und der Tag, ab dem die Rechnung dafür gestellt wird.
   */
  jahresbetreuung: { gebucht: boolean; preisCents: number | null; jahrestag: string | null; rechnungAb: string | null; basis: "gruendung" | "start" | null };
  firma: { name: string; ort: string; land: string };
  zahlung: { status: "offen" | "bezahlt"; zahlungsseite: string | null };
  etappe: number; etappen: GlobalEtappe[];
  stichtag: string | null; naechsterSchritt: GlobalSchritt | null;
  ansprechpartner: { name: string; email: string; telefon: string } | null;
  gesellschaft: GlobalGesellschaft;
  unterlagen: GlobalUnterlage[]; dokumente: GlobalDokument[]; fristen: GlobalFrist[];
  /** Arten, die der Upload anbietet: vom Server (dokumentArten), sonst die Arten der Unterlagenliste. */
  dokumentArten: { art: string; titel: string }[];
  verlauf: { am: string | null; text: string }[];
  vertragUrl: string | null; rechnungUrl: string | null;
  kontakt: { anrede: string; vorname: string; nachname: string; funktion: string; email: string; telefon: string };
  firmaVoll: Record<string, string>;
  ustId: string;
  notizen: GlobalNotiz[]; verlaufAlles: GlobalVerlaufZeile[];
  kundenLink: string | null;
  /**
   * E-554 Nachbesserung: true = beschränkte Sicht (Back Office oder Gründungs-Weg in einer fremden Akte). Der Server gibt dann
   * keinen Kundenlink, keinen Vertrag/keine Rechnung und keine Beträge — die Akte blendet die gesperrten Knöpfe aus.
   */
  eingeschraenkt: boolean;
  /** 01.10.2026 (E-268): Auftrag aus einem Individualangebot — Teile, Frist, Bürgin (nur lesen; die Knöpfe hat die Leitung). */
  angebot: GlobalAngebotBlock | null;
}
export interface GlobalAngebotBlock {
  /**
   * E-556 (08.12.2026): die Art des Vertrags, wie der Server sie schickt — „kapital“ (Kapital-Angebot, seit E-509 auch aus dem
   * Honorarrechner), „firma“ (Firmenangebot), „begleit“ (Begleitvertrag); leer = Individualangebot von 10/2026 (E-271). Siehe angebotArt.
   */
  art: string;
  ref: string; fristBeginn: string | null; fristEnde: string | null; buergin: string; erstattungAusgeloest: boolean;
  teile: { nr: number; titel: string; betragCents: number | null; stand: string; rechnungsnummer: string | null }[];
  /** E-271 (Kreditgarantie): „Kreditrahmen von … und drei Business-Kreditkarten“ und wann sie erfüllt war. */
  garantieZiel: string | null; garantieErfuelltAm: string | null;
  /** E-273 (02.10.2026): das vom System gebuchte Startgespräch — „Montag, 05.10.2026, 10:00 Uhr mit …“ oder der Satz, warum keins. */
  startgespraech: { stand: string; zeile: string | null; satz: string | null } | null;
  /** E-646: „Garantie aufgehoben durch Folgevertrag … vom …“ — sonst null. */
  garantieAufgehoben?: string | null;
}

// ── Kleine Leser: aus „irgendwas" wird ein sicherer Wert ────────────────────
const txt = (w: unknown): string => (typeof w === "string" ? w.trim() : typeof w === "number" && Number.isFinite(w) ? String(w) : "");
const zahl = (w: unknown, sonst = 0): number => { const n = Number(w); return Number.isFinite(n) ? n : sonst; };
const liste = (w: unknown): any[] => (Array.isArray(w) ? w : []);
const ding = (w: unknown): Record<string, any> => (w && typeof w === "object" && !Array.isArray(w) ? (w as Record<string, any>) : {});
/** „2026-10-01" aus „2026-10-01", „2026-10-01T00:00:00.000Z" oder einem Date; sonst null. */
export function isoTagAus(w: unknown): string | null {
  if (w instanceof Date) return Number.isNaN(w.getTime()) ? null : berlinTag(w);
  const s = txt(w);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // Ein reines Datum, das als Mitternacht UTC ankommt, bleibt derselbe Tag.
  if (/^\d{4}-\d{2}-\d{2}T00:00:00(\.0+)?Z$/.test(s)) return s.slice(0, 10);
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : berlinTag(d);
}
const statusAus = (w: unknown): GlobalStatus => (STATUS_WERTE.includes(txt(w) as GlobalStatus) ? (txt(w) as GlobalStatus) : "offen");
const etappeAus = (w: unknown): number => Math.min(5, Math.max(0, Math.round(zahl(w, 0))));

function schrittAus(w: unknown): GlobalSchritt | null {
  if (typeof w === "string") return w.trim() ? { text: w.trim(), bis: null } : null;
  const o = ding(w); const text = txt(o.text);
  return text ? { text, bis: isoTagAus(o.bis) } : null;
}

// ── Berlin-Zeit im Browser ──────────────────────────────────────────────────
// Bewusst formatToParts: Number(Intl.format()) hat im Haus schon einmal NaN
// geliefert (Zeit-Falle Berlin-Stunde). Hier wird nur zusammengesetzt, nie gerechnet.
export function berlinTag(d: Date = new Date()): string {
  const teile = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const t = (art: string) => teile.find((x) => x.type === art)?.value ?? "";
  return `${t("year")}-${t("month")}-${t("day")}`;
}
/** Ganze Kalendertage von `heute` bis `tag` (negativ = vorbei). Rechnet auf UTC-Mitternacht — ohne Sommerzeit-Sprung. */
export function tageBis(tag: string | null, heute: string = berlinTag()): number | null {
  if (!tag || !/^\d{4}-\d{2}-\d{2}$/.test(tag) || !/^\d{4}-\d{2}-\d{2}$/.test(heute)) return null;
  const ms = Date.parse(`${tag}T00:00:00Z`) - Date.parse(`${heute}T00:00:00Z`);
  return Number.isFinite(ms) ? Math.round(ms / 86_400_000) : null;
}
/** „01.10.2026" — aus dem ISO-Tag gesetzt, nicht über die Zeitzone des Rechners gerechnet. */
export function tagText(w: unknown): string {
  const tag = isoTagAus(w);
  if (!tag) return "—";
  const [j, m, t] = tag.split("-");
  return `${t}.${m}.${j}`;
}
/** „17.09.2026, 14:05" für Zeitpunkte aus dem Verlauf (Berliner Zeit). */
export function zeitText(w: unknown): string {
  const s = txt(w);
  if (!s) return "—";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return tagText(s);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
/** „in 12 Tagen", „heute", „seit 3 Tagen überfällig". */
export function fristLage(tag: string | null, heute: string = berlinTag()): { text: string; ton: "rot" | "warn" | "still" } {
  const n = tageBis(tag, heute);
  if (n === null) return { text: "", ton: "still" };
  if (n < 0) return { text: n === -1 ? "seit gestern überfällig" : `seit ${-n} Tagen überfällig`, ton: "rot" };
  if (n === 0) return { text: "heute", ton: "rot" };
  if (n === 1) return { text: "morgen", ton: "warn" };
  return { text: `in ${n} Tagen`, ton: n <= 30 ? "warn" : "still" };
}

export function groesseText(bytes: unknown): string {
  const b = zahl(bytes, 0);
  if (b <= 0) return "";
  if (b < 1024 * 1024) return `${Math.max(1, Math.round(b / 1024))} KB`;
  return `${(b / (1024 * 1024)).toLocaleString("de-DE", { maximumFractionDigits: 1 })} MB`;
}
export function euroText(cents: unknown): string {
  const c = zahl(cents, NaN);
  if (!Number.isFinite(c)) return "—";
  return `${(c / 100).toLocaleString("de-DE", { minimumFractionDigits: c % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 })} €`;
}

// ── Die Serverantwort lesen ─────────────────────────────────────────────────
export function zeileLesen(roh: unknown): GlobalZeile | null {
  const o = ding(roh); const ref = txt(o.ref);
  if (!ref) return null;
  const frist = ding(o.naechsteFrist); const fristTag = isoTagAus(frist.faelligAm);
  const z = ding(o.zustaendig);
  return {
    ref, firma: txt(o.firma) || txt(ding(o.firma).name) || "Ohne Firmennamen", ...(txt(o.kunde) ? { kunde: txt(o.kunde) } : {}), ort: txt(o.ort), land: txt(o.land),
    paket: txt(o.paket), paketName: txt(o.paketName) || globalKatalog(o.paket)?.label || txt(o.paket) || "FIAON Global",
    status: statusAus(o.status), etappe: etappeAus(o.etappe), stichtag: isoTagAus(o.stichtag),
    naechsterSchritt: schrittAus(o.naechsterSchritt), offeneUnterlagen: Math.max(0, Math.round(zahl(o.offeneUnterlagen, 0))),
    naechsteFrist: fristTag && txt(frist.titel) ? { titel: txt(frist.titel), faelligAm: fristTag } : null,
    zustaendig: txt(z.name) ? { id: zahl(z.id, 0), name: txt(z.name) } : null,
    alterTage: Math.max(0, Math.round(zahl(o.alterTage, 0))), bezahltAm: txt(o.bezahltAm) || null,
    betragCents: o.ohneBetrag === true ? null : zahl(o.betragCents, globalKatalog(o.paket)?.preisCents ?? 0),
    // Nur ein echtes true — eine halbe Antwort macht aus keinem Auftrag einen mit Jahresbetreuung.
    jahresbetreuung: o.jahresbetreuung === true,
  };
}
export function zeilenLesen(json: unknown): GlobalZeile[] {
  return liste(ding(json).zeilen).map(zeileLesen).filter((z): z is GlobalZeile => !!z);
}

function angebotLesen(w: unknown): GlobalAngebotBlock | null {
  const o = ding(w); const ref = txt(o.ref);
  if (!ref) return null;
  return {
    art: txt(o.art),
    ref, fristBeginn: isoTagAus(o.fristBeginn), fristEnde: isoTagAus(o.fristEnde), buergin: txt(o.buergin), erstattungAusgeloest: o.erstattungAusgeloest === true,
    teile: liste(o.teile).map((t) => { const x = ding(t); return { nr: zahl(x.nr, 0), titel: txt(x.titel), betragCents: x.betragCents == null ? null : zahl(x.betragCents, 0), stand: txt(x.stand), rechnungsnummer: txt(x.rechnungsnummer) || null }; }).filter((t) => t.nr > 0),
    garantieZiel: txt(o.garantieZiel) || null, garantieErfuelltAm: isoTagAus(o.garantieErfuelltAm),
    ...(txt(o.garantieAufgehoben) ? { garantieAufgehoben: txt(o.garantieAufgehoben) } : {}),
    startgespraech: (() => { const g = ding(o.startgespraech); return txt(g.stand) ? { stand: txt(g.stand), zeile: txt(g.zeile) || null, satz: txt(g.satz) || null } : null; })(),
  };
}

/** Die sechs Etappen, falls die Antwort sie nicht mitbringt. Die TITEL sind die aus der
 *  Schnittstelle; Wahrheit für Titel UND Kundentexte ist shared/fiaon-global-bereich.ts im Server. */
export const ETAPPEN_TITEL: string[] = ["Auftrag angelegt", "Gründung und Dokumente", "Die erste Firmenkarte", "Die Kartenleiter", "Das Bankdarlehen", "Abgeschlossen"];

function etappenLesen(w: unknown, aktuelle: number): GlobalEtappe[] {
  const vomServer = new Map<number, Record<string, any>>();
  for (const e of liste(w)) { const o = ding(e); const nr = Math.round(zahl(o.nr, -1)); if (nr >= 0 && nr <= 5) vomServer.set(nr, o); }
  return ETAPPEN_TITEL.map((titel, nr) => {
    const o = vomServer.get(nr) ?? {};
    const stand = ["fertig", "jetzt", "offen"].includes(txt(o.stand)) ? (txt(o.stand) as GlobalEtappe["stand"]) : nr < aktuelle ? "fertig" : nr === aktuelle ? "jetzt" : "offen";
    return { nr, titel: txt(o.titel) || titel, text: txt(o.text), stand, seit: isoTagAus(o.seit) };
  });
}

/** Welche Arten der Upload anbietet. Nennt der Server sie (dokumentArten), gilt seine Liste.
 *  Sonst: die Arten der Unterlagenliste — die kennt der Server sicher — und „sonstiges". */
export const ART_SONSTIGES = "sonstiges";
function artenLesen(a: Record<string, any>): { art: string; titel: string }[] {
  const aus: { art: string; titel: string }[] = [];
  const dazu = (art: string, titel: string) => { if (art && !aus.some((x) => x.art === art)) aus.push({ art, titel: titel || art }); };
  for (const x of liste(a.dokumentArten)) { const o = ding(x); dazu(txt(o.art), txt(o.titel)); }
  if (!aus.length) {
    for (const x of liste(a.unterlagen)) { const o = ding(x); dazu(txt(o.art), txt(o.titel)); }
    dazu(ART_SONSTIGES, "Sonstiges Dokument");
  }
  return aus;
}

export function akteLesen(json: unknown): GlobalAkte | null {
  const a = ding(ding(json).auftrag); const ref = txt(a.ref);
  if (!ref) return null;
  const firma = ding(a.firma), voll = ding(a.firmaVoll), zahlung = ding(a.zahlung), g = ding(a.gesellschaft), k = ding(a.kontakt), intern = ding(a.intern), ap = ding(a.ansprechpartner);
  const etappe = etappeAus(a.etappe);
  const status = statusAus(a.status);
  const form = txt(g.form);
  const itin = txt(g.itinStand);
  const firmaVoll: Record<string, string> = {};
  for (const [schluessel, wert] of Object.entries(voll)) { const t = txt(wert); if (t) firmaVoll[schluessel] = t; }
  const apName = txt(ap.name) || [txt(ap.vorname), txt(ap.nachname)].filter(Boolean).join(" ");
  const w = ding(a.widerruf);
  const fristEnde = isoTagAus(w.fristEnde); const startAb = isoTagAus(w.startAb);
  const jbGebucht = a.jahresbetreuung === true;
  const jbPreis = zahl(a.jahresbetreuungPreisCents, NaN);
  const jbBasis = txt(a.jahresbetreuungBasis);
  return {
    ref, status, sprache: txt(a.sprache) === "en" ? "en" : "de",
    auftraggeber: txt(a.auftraggeber) === "privat" || txt(voll.art) === "privat" ? "privat" : "unternehmen",
    widerruf: fristEnde && startAb ? { fristEnde, startAb, sofortBeginn: w.sofortBeginn === true } : null,
    jahresbetreuung: {
      gebucht: jbGebucht,
      preisCents: jbGebucht && Number.isFinite(jbPreis) && jbPreis > 0 ? jbPreis : null,
      jahrestag: jbGebucht ? isoTagAus(a.jahresbetreuungJahrestag) : null,
      rechnungAb: jbGebucht ? isoTagAus(a.jahresbetreuungRechnungAb) : null,
      basis: jbGebucht && (jbBasis === "gruendung" || jbBasis === "start") ? jbBasis : null,
    },
    paket: txt(a.paket), paketName: txt(a.paketName) || globalKatalog(a.paket)?.label || txt(a.paket) || "FIAON Global",
    betragCents: ding(a.rechte).eingeschraenkt === true ? null : a.betragCents != null && Number.isFinite(Number(a.betragCents)) ? Number(a.betragCents) : globalKatalog(a.paket)?.preisCents ?? null,
    firma: { name: txt(firma.name) || txt(voll.name) || "Ohne Firmennamen", ort: txt(firma.ort) || txt(voll.ort), land: txt(firma.land) || txt(voll.land) },
    zahlung: { status: txt(zahlung.status) === "bezahlt" || ["bezahlt", "gestartet", "abgeschlossen"].includes(status) ? "bezahlt" : "offen", zahlungsseite: txt(zahlung.zahlungsseite) || null },
    etappe, etappen: etappenLesen(a.etappen, etappe),
    stichtag: isoTagAus(a.stichtag), naechsterSchritt: schrittAus(a.naechsterSchritt),
    ansprechpartner: apName ? { name: apName, email: txt(ap.email), telefon: txt(ap.telefon) } : null,
    gesellschaft: {
      name: txt(g.name), form: form === "LLC" || form === "Corporation" ? form : "", bundesstaat: txt(g.bundesstaat).toUpperCase(),
      gegruendetAm: isoTagAus(g.gegruendetAm) ?? "", einVorhanden: g.einVorhanden === true,
      itinStand: itin === "beantragt" || itin === "vorhanden" ? itin : "offen",
    },
    unterlagen: liste(a.unterlagen).map((u) => { const o = ding(u); return { art: txt(o.art), titel: txt(o.titel) || txt(o.art), hinweis: txt(o.hinweis), vorhanden: o.vorhanden === true }; }).filter((u) => u.art),
    dokumente: liste(a.dokumente).map((d) => {
      const o = ding(d);
      const sichtbar = typeof o.sichtbar === "boolean" ? o.sichtbar : typeof o.sichtbarFuerKunde === "boolean" ? o.sichtbarFuerKunde : null;
      return { id: txt(o.id), art: txt(o.art), artText: txt(o.artText) || txt(o.art) || "Dokument", name: txt(o.name) || "Datei", groesse: zahl(o.groesse, 0), von: txt(o.von) === "fiaon" ? "fiaon" as const : "kunde" as const, am: txt(o.am) || null, sichtbar };
    }).filter((d) => d.id),
    fristen: liste(a.fristen).map((f) => {
      const o = ding(f); const tag = isoTagAus(o.faelligAm);
      return { id: txt(o.id), titel: txt(o.titel) || "Frist", faelligAm: tag ?? "", erledigt: o.erledigt === true, hinweis: txt(o.hinweis), regel: o.regel === true || txt(o.quelle) === "regel" };
    }).filter((f) => f.id && f.faelligAm),
    dokumentArten: artenLesen(a),
    verlauf: liste(a.verlauf).map((v) => { const o = ding(v); return { am: txt(o.am) || null, text: txt(o.text) }; }).filter((v) => v.text),
    vertragUrl: txt(a.vertragUrl) || null, rechnungUrl: txt(a.rechnungUrl) || null,
    kontakt: { anrede: txt(k.anrede), vorname: txt(k.vorname), nachname: txt(k.nachname), funktion: txt(k.funktion), email: txt(k.email), telefon: txt(k.telefon) },
    firmaVoll, ustId: txt(a.ustId) || txt(voll.ustId),
    notizen: liste(intern.notizen).map((n) => { const o = ding(n); return { id: txt(o.id), am: txt(o.am) || null, von: txt(o.von), text: txt(o.text), sichtbar: o.sichtbar === true }; }).filter((n) => n.text),
    verlaufAlles: liste(intern.verlaufAlles).map((v) => { const o = ding(v); return { am: txt(o.am) || null, art: txt(o.art), text: txt(o.text), sichtbar: o.sichtbar === true, von: txt(o.von) }; }).filter((v) => v.text),
    kundenLink: txt(a.kundenLink) || null,
    eingeschraenkt: ding(a.rechte).eingeschraenkt === true,
    angebot: angebotLesen(a.angebot),
  };
}

// ── Die Liste: Reihenfolge, Kopfzahlen, Filter ──────────────────────────────
// Reihenfolge (Auftrag): bezahlt-nicht-gestartet zuerst — dort liegt Geld ohne
// Arbeit. Dann die nächste Frist (wer keine hat, steht dahinter), dann das
// Alter (der ältere wartet länger). Abgeschlossenes und Storniertes ganz unten.
const RANG: Record<GlobalStatus, number> = { bezahlt: 0, gestartet: 1, offen: 1, abgeschlossen: 2, storniert: 3 };
export function sortiere(zeilen: GlobalZeile[]): GlobalZeile[] {
  return [...zeilen].sort((a, b) => {
    if (RANG[a.status] !== RANG[b.status]) return RANG[a.status] - RANG[b.status];
    const fa = a.naechsteFrist?.faelligAm ?? "9999-12-31", fb = b.naechsteFrist?.faelligAm ?? "9999-12-31";
    if (fa !== fb) return fa < fb ? -1 : 1;
    if (a.alterTage !== b.alterTage) return b.alterTage - a.alterTage;
    return a.ref < b.ref ? -1 : a.ref > b.ref ? 1 : 0;
  });
}

export interface GlobalKopfzahlen { offen: number; bezahlt: number; inArbeit: number; fristen30: number; offenCents: number }
export function kopfZahlen(zeilen: GlobalZeile[], heute: string = berlinTag()): GlobalKopfzahlen {
  const laufend = (z: GlobalZeile) => z.status !== "storniert" && z.status !== "abgeschlossen";
  return {
    offen: zeilen.filter((z) => z.status === "offen").length,
    bezahlt: zeilen.filter((z) => z.status === "bezahlt").length,
    inArbeit: zeilen.filter((z) => z.status === "gestartet").length,
    // Überfällige zählen mit: Eine verpasste Frist ist dringender als eine in 29 Tagen.
    fristen30: zeilen.filter((z) => laufend(z) && z.naechsteFrist && (tageBis(z.naechsteFrist.faelligAm, heute) ?? 999) <= 30).length,
    offenCents: zeilen.filter((z) => z.status === "offen").reduce((s, z) => s + (z.betragCents ?? 0), 0),
  };
}

export type GlobalFilter = "laufend" | "offen" | "bezahlt" | "gestartet" | "abgeschlossen" | "alle";
export const FILTER_TEXT: [GlobalFilter, string][] = [
  ["laufend", "Laufend"], ["offen", "Offen, unbezahlt"], ["bezahlt", "Bezahlt, nicht gestartet"],
  ["gestartet", "In Arbeit"], ["abgeschlossen", "Abgeschlossen"], ["alle", "Alle"],
];
// E-579 (17.12.2026), vorher → nachher: Vorher `toLowerCase().includes()` über Firma, Ort, Nummer … — der NAME des Kunden stand nicht
// darin (Team-Treffen 14./16.12.: „keine Namenssuche“), und „Nachname Vorname“, „Muller“/„Müller“ oder Bindestriche fanden nichts. Nachher
// suchePasst() (shared/fiaon-angebotsliste.ts) über dieselben Felder plus den Namen des Ansprechpartners.
export function filtere(zeilen: GlobalZeile[], filter: GlobalFilter, suche: string): GlobalZeile[] {
  const q = sucheLesen(suche);
  return zeilen.filter((z) => {
    if (filter === "laufend" && (z.status === "storniert" || z.status === "abgeschlossen")) return false;
    if (filter !== "laufend" && filter !== "alle" && z.status !== filter) return false;
    if (!q) return true;
    return suchePasst([z.firma, z.kunde, z.ort, z.ref, z.paketName, z.zustaendig?.name, z.naechsterSchritt?.text], q);
  });
}

export const STATUS_TEXT: Record<GlobalStatus, [string, "warn" | "dringend" | "gut" | "still" | ""]> = {
  offen: ["Offen — wartet auf Zahlung", "warn"],
  bezahlt: ["Bezahlt — nicht gestartet", "dringend"],
  gestartet: ["In Arbeit", ""],
  abgeschlossen: ["Abgeschlossen", "gut"],
  storniert: ["Storniert", "still"],
};

/** Dieselben Stände in der Kurzform für die Listenzeile (die Spalte ist bei 1180 px rund 150 px breit). */
export const STATUS_KURZ: Record<GlobalStatus, string> = {
  offen: "Offen — unbezahlt", bezahlt: "Bezahlt — Start fehlt", gestartet: "In Arbeit", abgeschlossen: "Abgeschlossen", storniert: "Storniert",
};

/** Bis zu welcher Etappe das Paket reicht — abgeleitet aus den Leistungen in shared/fiaon-global.ts:
 *  Struktur endet mit dem ersten Konto- und Kartenantrag, Banking mit der Reihenfolge weiterer
 *  Herausgeber, Kapital und VIP mit den Unterlagen für ein späteres Bankdarlehen. */
export function etappenImPaket(paket: string): number {
  const key = globalPaket(paket)?.key;
  return key === "global_struktur" ? 2 : key === "global_banking" ? 3 : 4;
}

// ── Was das Werkzeug dem KUNDEN vorschlägt (Sie-Form, wandkonform) ──────────
// Der Mitarbeiter darf jeden Satz ändern. Was hier steht, sagt nur, was FIAON
// tut — nie, was ein Institut entscheidet, und nie eine Frist.
export const ETAPPE_KUNDENTEXT: string[] = [
  "Ihr Auftrag ist bei uns angelegt. Mit dem Zahlungseingang beginnt die Arbeit an Ihrer US-Gesellschaft.",
  "Wir bereiten die Gründung Ihrer US-Gesellschaft vor und stellen die Unterlagen zusammen. Welche Dokumente wir von Ihnen brauchen, sehen Sie in Ihrem Auftrag unter „Unterlagen“.",
  "Ihre Gesellschaft steht. Wir bereiten jetzt den ersten Konto- und Kartenantrag vollständig vor. Über Konto, Karte und Rahmen entscheidet allein das jeweilige Institut.",
  "Die erste Kartenbeziehung läuft. Wir planen mit Ihnen die Reihenfolge weiterer Herausgeber und bereiten jeden weiteren Antrag vollständig vor. Über jeden Antrag entscheidet das jeweilige Institut.",
  "Wir stellen mit Ihnen die Kennzahlen-Mappe und die Unterlagen für ein späteres Bankdarlehen zusammen. Ob und zu welchen Bedingungen ein Darlehen vergeben wird, entscheidet allein die Bank.",
  "Ihr Auftrag ist abgeschlossen. Ihre Dokumente und den Pflichtenkalender finden Sie weiterhin in Ihrem Auftrag.",
];
export const KUNDEN_PLATZHALTER = {
  schritt: "z. B. Bitte laden Sie Ihren Reisepass und einen Adressnachweis in Ihrem Auftrag hoch.",
  notiz: "z. B. Ihre Gründungsunterlagen sind eingereicht. Sobald die Bestätigung des Bundesstaates vorliegt, finden Sie sie in Ihrem Dokumentenraum.",
  // E-556 (08.12.2026): Vorher „Alle Leistungen aus Ihrem Paket …“ → nachher ohne Paket (gilt für alte und neue Aufträge).
  abschluss: "z. B. Alle vereinbarten Leistungen sind erbracht. Ihre Dokumente und den Pflichtenkalender finden Sie weiterhin in Ihrem Auftrag.",
  // Titel und Hinweis einer eigenen Frist stehen im Pflichtenkalender des Kunden — auch sie sind Kundentext.
  fristTitel: "z. B. Monatlicher Durchgang mit Ihrem Ansprechpartner",
  fristHinweis: "z. B. Bitte halten Sie dafür die Unterlagen Ihres Steuerberaters bereit.",
};
// Wer auf /en/business/start unterschrieben hat, liest Englisch (Feld `sprache` der Akte).
// Britisches Englisch wie der ganze englische Auftritt; dieselben Grenzen wie im Deutschen.
export const ETAPPE_KUNDENTEXT_EN: string[] = [
  "Your order has been set up. Work on your US company begins once your payment has been received.",
  "We are preparing the formation of your US company and putting the documents together. The documents we need from you are listed in your order under “Documents”.",
  "Your company has been formed. We are now preparing the first account and card application in full. The institution alone decides on the account, the card and the limit.",
  "The first card relationship is in place. Together with you we plan the sequence of further issuers and prepare every further application in full. Each institution decides on its own application.",
  "Together with you we are compiling the key-figures file and the documents for a later bank loan. Whether a loan is granted, and on what terms, is decided by the bank alone.",
  "Your order is complete. You will continue to find your documents and the compliance calendar in your order.",
];
export const KUNDEN_PLATZHALTER_EN = {
  schritt: "e.g. Please upload your passport and a proof of address in your order.",
  notiz: "e.g. Your formation documents have been filed. As soon as the state has confirmed them, you will find the confirmation in your document room.",
  abschluss: "e.g. All agreed services have been delivered. You will continue to find your documents and the compliance calendar in your order.",
  fristTitel: "e.g. Monthly review with your dedicated contact",
  fristHinweis: "e.g. Please have the documents from your tax adviser ready.",
};
/**
 * E-271 (Kreditgarantie): Beim Individualangebot ohne Institut-Satz und ohne „späteres Bankdarlehen“ — der Vertrag
 * garantiert Kreditrahmen und Karten in der Frist. Nur deutsch (die Fassung des Angebots ist deutsch).
 */
export const ETAPPE_KUNDENTEXT_INDIVIDUELL: string[] = [
  ETAPPE_KUNDENTEXT[0], ETAPPE_KUNDENTEXT[1],
  "Ihre Gesellschaft steht. Wir bereiten jetzt den ersten Konto- und Kartenantrag vollständig vor; Sie unterschreiben, was wir Ihnen fertig zuschicken.",
  "Die erste Karte ist da. Wir stellen die weiteren Kartenanträge in der abgestimmten Reihenfolge und bereiten jeden Antrag vollständig vor.",
  "Wir bereiten die Anträge für den vereinbarten Kreditrahmen vor und begleiten sie bis zur Zusage — mit der Bürgin an Ihrer Seite, wo ein Institut sie verlangt.",
  ETAPPE_KUNDENTEXT[5],
];
export const etappeKundentext = (nr: number, sprache: "de" | "en", individuell = false): string =>
  (sprache === "en" ? ETAPPE_KUNDENTEXT_EN : individuell ? ETAPPE_KUNDENTEXT_INDIVIDUELL : ETAPPE_KUNDENTEXT)[Math.min(5, Math.max(0, Math.round(nr)))] ?? "";
export const kundenPlatzhalter = (sprache: "de" | "en") => (sprache === "en" ? KUNDEN_PLATZHALTER_EN : KUNDEN_PLATZHALTER);

// ── Die Vorbelegung im Dialog „Etappe setzen“ — nach der Art des Vertrags ───
// E-556 Runde 3 (09.12.2026, Fund K2-4): Vorher belegte der Dialog bei JEDER Akte mit Angebots-Block die Fassung des
// Individualangebots von 10/2026 vor (ETAPPE_KUNDENTEXT_INDIVIDUELL: „Die erste Karte ist da …“, „… mit der Bürgin an Ihrer
// Seite …“) — also auch bei jedem Kapital-Auftrag aus dem Honorarrechner, auch für die Schweiz; mit dem Haken ging das als
// E-Mail an den Kunden, neben dem Etappen-Text seines eigenen Vertrags → nachher nach der Art des Vertrags (angebotArt, unten):
//   ohne Angebot (Auftrag aus der Paket-Zeit)  → wie bisher ETAPPE_KUNDENTEXT bzw. _EN (Bauplan Teil 8: nicht diese Runde);
//   Individualangebot von 10/2026 (E-271)      → wie bisher ETAPPE_KUNDENTEXT_INDIVIDUELL (englisch wie bisher _EN);
//   Kapital-Angebot und jede andere Art        → LEER. Den Etappen-Text des Vertrags schreibt der Server selbst in die Mail
//                                                (etappeTextFuerAkte in server/lib/fiaon-global-bereich.ts); leer speichern geht
//                                                (dort ist `text` freiwillig — das Chefbüro setzt Etappen seit jeher so).
/** true = der Dialog belegt nichts vor, weil der Kunde den Etappen-Text aus seinem Vertrag bekommt (Kapital, Firmenangebot, Begleitvertrag, neue Art). */
export function etappeTextAusVertrag(angebot: { art?: string | null } | null | undefined): boolean {
  const art = angebotArt(angebot);
  return art === "kapital" || art === "anderes";
}
/** Was der Dialog „Etappe setzen“ als Text für den Kunden vorbelegt. Beispiel: etappeVorbelegung(3, "de", { art: "kapital" }) → "" */
export function etappeVorbelegung(nr: number, sprache: "de" | "en", angebot: { art?: string | null } | null | undefined): string {
  if (etappeTextAusVertrag(angebot)) return "";
  return etappeKundentext(nr, sprache, angebotArt(angebot) === "individual");
}
/** Der Hinweis im Dialog, wenn nichts vorbelegt ist (Anweisung an den Mitarbeiter, kein Kundentext). */
export const ETAPPE_TEXT_AUS_VERTRAG_HINWEIS = "Der Kunde bekommt den Etappen-Text aus seinem Vertrag; hier nur ergänzen, was FIAON gerade tut.";
/**
 * E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 8): derselbe Hinweis OHNE die Aussage über den Vertragstext — für das
 * Firmenangebot und jede neue Art. Dort wählt der Server (etappeFassungFuerAkte) noch die Fassung des Individualangebots; „Der
 * Kunde bekommt den Etappen-Text aus seinem Vertrag“ stimmte da nicht. Für Kapital-Auftrag und Begleitvertrag bleibt der volle Satz.
 */
export const ETAPPE_TEXT_NEUTRAL_HINWEIS = "Hier nur ergänzen, was FIAON gerade tut.";
/** Welcher Hinweis im Dialog „Etappe setzen“ steht, wenn nichts vorbelegt ist — null, wenn vorbelegt wird. Rein. */
export function etappeDialogHinweis(angebot: { art?: string | null } | null | undefined): string | null {
  if (!etappeTextAusVertrag(angebot)) return null;
  const art = txt(angebot?.art);
  return art === "kapital" || art === "begleit" || art === "folge" ? ETAPPE_TEXT_AUS_VERTRAG_HINWEIS : ETAPPE_TEXT_NEUTRAL_HINWEIS;
}

/** Hinweise zu einem Satz, der an den Kunden geht — Hausregeln und Global-Regeln. */
export function kundentextHinweise(text: string): GlobalWorthinweis[] {
  // „meldet sich bei Ihnen" ist im Auftrag GEDECKT: Jede Kundennachricht legt eine Aufgabe
  // bei der zuständigen Person an — und die schreibt diesen Satz gerade selbst.
  return globalWortPruefen(text, ["aufgabe_an_betreuer", "notiz_an_betreuer"]);
}

// ── Der Kasten „Was ich dem Kunden NICHT zusage" ────────────────────────────
// E-556 (08.12.2026), Funde K1 und K2 der Gegenprüfung:
//   · „Wer was tut“ — Vorher GLOBAL_ROLLEN (Paket, Festpreis, Partner-Steuerberater „auf Ihr Mandat“, „Termine vor Ort“) → nachher
//     in JEDER Akte drei feste Sätze aus shared/fiaon-global-saetze.ts: beleg("rolle"), UEBERGANG-EINREICHUNG, S10.
//   · Akte mit Angebot — Vorher bekam jede Akte mit Angebots-Block die Garantie-Sätze des Individualangebots von 10/2026 (E-271:
//     „Ihr Vertrag garantiert … Kreditrahmen und … Karten“), auch die Kapital-Aufträge aus dem Honorarrechner → nachher je nach Vertrag
//     (angebotArt): E-271 wie bisher; Kapital (Geld zurück nur für die Finanzierung, Ziffer 4) mit der „NIE zusagen“-Zeile aus dem
//     Leitfaden und — beide unter [DE/CH] — dem ersten Satz von S2 sowie S7 mit der Frist-Zeile; Firmenangebot, Begleitvertrag und
//     jede neue Art wie ohne Angebot (nichts zusagen).
//   · E-576 (17.12.2026): die Marke [DE/CH] → [DE/AT/CH] (Österreich wie Deutschland, wie im Leitfaden).
export interface NichtZusagen { verbote: string[]; saetze: string[]; pflicht: string[]; rollen: string[] }

/** Der erste Satz eines festen Wortlauts (bis zum ersten Punkt mit Leerzeichen danach) — geholt, nicht abgetippt. */
const ersterSatz = (t: string): string => { const i = t.indexOf(". "); return i < 0 ? t : t.slice(0, i + 1); };
/** „Wir bereiten jeden Antrag bei Instituten vollständig vor; Sie stellen ihn selbst.“ — der erste Satz von S2 (E-556). */
export const ANTRAG_SATZ = ersterSatz(FESTE_SAETZE.S2.de);
/** „Wer was tut“ — in jeder Akte dieselben drei festen Sätze (E-556, Fund K1). */
const ROLLEN_SAETZE: readonly string[] = [beleg("rolle"), WEITERE_SAETZE["UEBERGANG-EINREICHUNG"].de, FESTE_SAETZE.S10.de];
/** Team-Leitfaden vom 08.12.2026, Abschnitt 6 „Kapital und Geld zurück“ — wörtlich. */
const GELD_ZURUECK_OHNE_KONTO = "Für Konten und Karten gilt die Geld-zurück-Regel nicht.";

/**
 * E-556 (08.12.2026): Welcher Vertrag hinter dem Angebots-Block steht — die Weiche für den Kasten und den Block „Individualangebot“.
 *   „individual“ = Individualangebot von 10/2026 (E-268/E-271: Kreditrahmen und Karten garantiert) — dort schickt der Server KEIN `art`;
 *   „kapital“    = Kapital-Angebot (E-401/E-407; seit E-509 Fassung C aus dem Honorarrechner oder von Justin): Geld zurück nur für die
 *                  Finanzierung (Ziffer 4), Konto und Karten nie;
 *   „anderes“    = Firmenangebot („firma“), Begleitvertrag („begleit“) oder eine neue Art — die Akte sagt dort nichts zu.
 * E-556 Runde 3 (09.12.2026, Funde K2-15/T2-12): „kapital“ kennt bewusst nur EINEN Fall, mit Geld zurück nach Ziffer 4.
 * Fassung A (ohne Geld-zurück-Frist) gab es nie als Angebot in Produktion (gezählt 09.12.2026).
 */
export type AngebotArt = "individual" | "kapital" | "anderes";
export function angebotArt(a: { art?: string | null } | null | undefined): AngebotArt | null {
  if (!a) return null;
  const art = txt(a.art);
  return art === "" ? "individual" : art === "kapital" ? "kapital" : "anderes";
}

// Die Form `opts: { angebot?: boolean }` bleibt wörtlich (scripts/pruef-individualangebot.ts liest sie); `art` kommt mit E-556 dazu.
// Ohne `art` bleibt eine Akte mit Angebot beim Individualangebot (E-271) — so wie vorher.
export function nichtZusagen(opts: { angebot?: boolean } & { art?: string | null; aufgehoben?: string | null } = {}): NichtZusagen {
  const alle = globalLeitfaden().flatMap((b) => b.s);
  // Anweisungen an den Mitarbeiter (Du-Form) und Kundensätze (Sie-Form) — wörtlich aus dem Leitfaden.
  const anweisungen = (muster: RegExp) => alle.filter((s) => !s.kunde && muster.test(s.text)).map((s) => s.text);
  const kundensaetze = (muster: RegExp) => alle.filter((s) => s.kunde && muster.test(s.text)).map((s) => s.text);
  const art = opts.angebot ? angebotArt({ art: opts.art }) : null;
  // E-271 (Gegenprüfung, oberflaeche-1): Beim Individualangebot garantiert der Vertrag Kreditrahmen und Karten — der
  // Kasten sagt dem Mitarbeiter genau das (statt „NIE zusagen … einen Rahmen“ und dem Institut-Satz der Pakete).
  if (art === "individual") {
    return {
      verbote: [ANGEBOT_GARANTIE_FEST.officeVerbot, ...anweisungen(/^Steuer und Recht/)],
      saetze: [ANGEBOT_GARANTIE_FEST.officeSatz, ...kundensaetze(/^„Spare ich damit Steuern/)],
      pflicht: [...ANGEBOT_PFLICHTHINWEIS],
      rollen: [...ROLLEN_SAETZE],
    };
  }
  // E-556: Kapital-Angebot — Konto und Karten sagt der Vertrag nicht zu; für die Finanzierung gilt Geld zurück nach Ziffer 4
  // (die Frist-Zeile nur bei Verträgen ab 16.11., sagt der Leitfaden gleich dazu). Die Länder-Marke wie im Leitfaden.
  // E-576 (17.12.2026), vorher → nachher: „[DE/CH] — Österreich bekommt keinen Satz zu Anträgen bei Instituten“ → [DE/AT/CH]:
  // Österreich wie Deutschland (Justin 16.12.: „Österreich FMA Regel löschen und behandeln wie jeden Klienten“); der Satz zur
  // Finanzierung kommt mit derselben Marke aus dem Leitfaden („„Und wenn die Finanzierung nicht kommt?“ [DE/AT/CH] …“).
  if (art === "kapital" && !opts.aufgehoben) {
    return {
      verbote: [...anweisungen(/^NIE zusagen/), GELD_ZURUECK_OHNE_KONTO, ...anweisungen(/^Die Frist-Zeile gilt nur/), ...anweisungen(/^Steuer und Recht/)],
      saetze: [`[DE/AT/CH] „${ANTRAG_SATZ}“`, ...kundensaetze(/^„Und wenn die Finanzierung nicht kommt/), ...kundensaetze(/^„Spare ich damit Steuern/)],
      pflicht: [...ANGEBOT_PFLICHTHINWEIS],
      rollen: [...ROLLEN_SAETZE],
    };
  }
  return {
    // Die Anweisungen an den Mitarbeiter (Du-Form) — wörtlich aus dem Leitfaden.
    verbote: anweisungen(/^(NIE zusagen|Steuer und Recht)/),
    // Die zwei Antworten, mit denen er es dem Kunden sagt (Sie-Form) — wörtlich aus den Einwänden.
    saetze: kundensaetze(/^„(Bekomme ich dann sicher|Spare ich damit Steuern)/),
    pflicht: [...GLOBAL_PFLICHTHINWEIS_VERTRAG.de],
    rollen: [...ROLLEN_SAETZE],
  };
}

// ── Der Block „Individualangebot“ im Reiter „Stand“ (E-268) ─────────────────
// E-556 (08.12.2026, Fund K2): Vorher stand bei JEDEM Angebot „FIAON garantiert bis dahin … den Kreditrahmen und die Karten“ (E-271) —
// auch bei Kapital-Aufträgen aus dem Honorarrechner, deren Vertrag Konto und Karten nicht zusagt → nachher je nach Vertrag (angebotArt).
// Das Individualangebot (E-271) behält seinen Wortlaut Zeichen für Zeichen.
const MITWIRKUNG = "Fehlt eine Unterlage, Angabe oder Unterschrift des Kunden, fordere sie per E-Mail an und gib der Leitung Bescheid.";

/** Die Frist-Zeile des Blocks — was der Vertrag bis wann regelt. */
/** E-646: Satz, wenn ein Folgevertrag die Garantie dieses Angebots aufgehoben hat, sonst null. */
export const angebotAufgehoben = (a: GlobalAngebotBlock | null | undefined): string | null => a?.garantieAufgehoben ?? null;
export function angebotFristText(a: GlobalAngebotBlock): string {
  const art = angebotArt(a);
  // E-646: Folgevertrag (keine Garantie) und der bisherige Vertrag, dessen Garantie er aufgehoben hat.
  if (a.garantieAufgehoben) return `${a.garantieAufgehoben}. Konto, Karten und Finanzierung laufen über die neue Gesellschaft.`;
  if (txt(a.art) === "folge") return "Folgevertrag: Die Gründung trägt FIAON. Es gibt keine Rechnung, keine Frist und keine Geld-zurück-Garantie.";
  if (art === "kapital") {
    return a.garantieErfuelltAm ? `Finanzierung ausgezahlt am ${tagText(a.garantieErfuelltAm)} — Geld zurück nach Ziffer 4 ist damit erledigt.`
      : a.erstattungAusgeloest ? "Frist abgelaufen, die Finanzierung ist nicht ausgezahlt — die Erstattung nach Ziffer 4 (alles Gezahlte) ist vorgemerkt."
      : a.fristEnde ? `Frist bis ${tagText(a.fristEnde)} (Ziffer 4): Ist die Finanzierung bis dahin nicht ausgezahlt, erstattet FIAON alles Gezahlte. Ruhezeiten verschieben den Tag.`
      : "Die Frist nach Ziffer 4 beginnt mit der Zahlung von Teil 1.";
  }
  if (art === "anderes") {
    return a.garantieErfuelltAm ? `Vertragsziel erfüllt am ${tagText(a.garantieErfuelltAm)} — eingetragen von der Leitung.`
      : a.erstattungAusgeloest ? "Frist abgelaufen — die Erstattung nach dem Vertrag ist vorgemerkt."
      : a.fristEnde ? `Frist bis ${tagText(a.fristEnde)} — was bis dahin gilt, steht im Vertrag des Kunden. Fragen dazu gibst du an Justin.`
      : "Was dieser Vertrag zusagt, steht im Vertrag des Kunden. Fragen dazu gibst du an Justin.";
  }
  // E-271 (Kreditgarantie): FIAON garantiert Kreditrahmen + Karten bis zum Fristende, sonst alles Gezahlte zurück.
  return a.garantieErfuelltAm ? `Garantie erfüllt am ${tagText(a.garantieErfuelltAm)} — Kreditrahmen und Karten liegen vor.`
    : a.erstattungAusgeloest ? "Frist abgelaufen, Garantieziel nicht erreicht — die Erstattung (alles Gezahlte) ist vorgemerkt; eine offene Teil-2-Rechnung entfällt."
    : a.fristEnde ? `Frist bis ${tagText(a.fristEnde)}: FIAON garantiert bis dahin ${a.garantieZiel ?? "den Kreditrahmen und die Karten aus dem Angebot"} für die Gesellschaft — sonst erstattet FIAON alles Gezahlte.`
    : "Die Frist beginnt mit dem Start (Zahlung Teil 1; ohne sofortigen Beginn nach der Widerrufsfrist).";
}

/** Der Hinweis darunter — Bürgin und wann du der Leitung Bescheid gibst. */
export function angebotLeitungText(a: GlobalAngebotBlock): string {
  const art = angebotArt(a);
  if (art === "kapital") {
    // Team-Leitfaden Abschnitt 6: „Die Bürgschaft … nennst du nie von dir aus.“
    return `${a.buergin ? `Bürgin: ${a.buergin} — die Bürgschaft nennst du nie von dir aus. ` : ""}Wann die weiteren Teile fällig werden, steht im Vertrag; die Rechnungen dazu löst die Leitung im Chefbüro aus. Sag ihr Bescheid, sobald die Gesellschaft eingetragen oder die Finanzierung ausgezahlt ist. ${MITWIRKUNG}`;
  }
  if (art === "anderes") {
    return `${a.buergin ? `Bürgin: ${a.buergin}. ` : ""}Ist ein Meilenstein aus dem Vertrag erreicht — etwa die Eintragung der Gesellschaft oder eine Auszahlung —, sag es der Leitung; sie trägt ihn ein. ${MITWIRKUNG}`;
  }
  return `Bürgin: ${a.buergin}. Ist das erste Kapital ausgezahlt oder die erste Karte freigeschaltet, sag es der Leitung — sie trägt den Meilenstein ein, dann geht die Rechnung über Teil 2 raus. Sind Kreditrahmen und Karten vollständig da, ebenfalls der Leitung sagen („Garantie erfüllt“). Fehlt eine Mitwirkung des Kunden, fordere sie schriftlich an (mindestens sieben Tage Frist) und gib der Leitung Bescheid.`;
}

// ── Hochladen: prüfen, BEVOR 15 MB auf die Reise gehen ──────────────────────
export const UPLOAD_MAX_BYTES = 15 * 1024 * 1024;
export const UPLOAD_ERLAUBT = ".pdf,.jpg,.jpeg,.png,.heic,application/pdf,image/jpeg,image/png,image/heic";
const ENDUNGEN = ["pdf", "jpg", "jpeg", "png", "heic"];
const MIME = ["application/pdf", "image/jpeg", "image/png", "image/heic", "image/heif"];
/** null = in Ordnung; sonst der Satz für den Mitarbeiter. */
export function dateiPruefen(datei: { name: string; size: number; type?: string } | null | undefined): string | null {
  if (!datei) return "Bitte wähl eine Datei aus.";
  const endung = String(datei.name || "").toLowerCase().split(".").pop() || "";
  // HEIC-Fotos kommen aus manchen Browsern ohne Typangabe — dann entscheidet die Endung.
  const typOk = datei.type ? MIME.includes(String(datei.type).toLowerCase()) : ENDUNGEN.includes(endung);
  if (!typOk || !ENDUNGEN.includes(endung)) return "Dieser Dateityp geht nicht. Erlaubt sind PDF, JPG, PNG und HEIC.";
  if (!(datei.size > 0)) return "Die Datei ist leer.";
  if (datei.size > UPLOAD_MAX_BYTES) return `Die Datei ist ${groesseText(datei.size)} groß — erlaubt sind 15 MB.`;
  return null;
}

// ── Die 50 Bundesstaaten und der District of Columbia ───────────────────────
export const US_STAATEN: [string, string][] = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "Kalifornien"], ["CO", "Colorado"],
  ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"],
  ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"],
  ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"], ["MA", "Massachusetts"],
  ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"],
  ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"],
  ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"],
  ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"],
  ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"],
  ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
];
export const staatName = (kuerzel: string): string => US_STAATEN.find(([k]) => k === kuerzel)?.[1] ?? kuerzel;

/** Beschriftung der Firmenfelder aus dem Auftrag (firmaVoll) — Unbekanntes zeigt seinen Schlüssel. */
export const FIRMA_FELDER: [string, string][] = [
  ["name", "Firma"], ["rechtsform", "Rechtsform"], ["strasse", "Straße"], ["plz", "PLZ"], ["ort", "Ort"], ["land", "Land"],
  ["registergericht", "Registergericht"], ["registernummer", "Registernummer"], ["website", "Website"], ["branche", "Branche"],
];
export const LAND_NAME: Record<string, string> = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz" };
/** Wie die Art eines Verlaufseintrags im Office heißt. Eine Art, die hier fehlt, zeigt ihren Schlüssel. */
export const VERLAUF_ART: Record<string, string> = {
  auftrag: "Auftrag", zahlung: "Zahlung", start: "Start", etappe: "Etappe", schritt: "Nächster Schritt", "naechster-schritt": "Nächster Schritt",
  stichtag: "Stichtag", gesellschaft: "Gesellschaft", frist: "Frist", dokument: "Dokument", notiz: "Notiz", nachricht: "Nachricht des Kunden",
  zugang: "Zugang", mail: "E-Mail", abschluss: "Abschluss", abschliessen: "Abschluss", storno: "Storno",
  jahresbetreuung: "Jahresbetreuung", konto_hilfe: "Konto-Hilfe",
};

export const telLink = (telefon: string): string => `tel:${String(telefon || "").replace(/[^0-9+]/g, "")}`;
