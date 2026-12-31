// ═══════════════════════════════════════════════════════════════════════════
// E-611 (21.12.2026): LEADS ANRUFEN — Justins Anrufseite für FIAON Global (/chef/s/global-anrufen)
//
// Justin: „Mach mir eine eigene Seite mit Dialer … von den Global Leads, aber so, dass ich genau weiß, was der ehemalige
// Stand ist: neuer Lead (noch nie kontaktiert, neueste zuerst), Angebot draußen, abgelaufen … und immer Link der Website …
// jedes Gespräch durch die KI erfasst und Handlungen damit gemacht werden.“
//
// Diese Datei ist der VERTRAG zwischen Server und Seite: Typen, Gruppen, Reihenfolge, Texte. Rein — kein Netz, keine
// Datenbank, keine Uhr (jetzt/heute kommen als Parameter). Geprüft von scripts/pruef-global-dialer.ts.
//
// Die Einteilung ist lückenlos: Jeder Lead steht in GENAU EINER Gruppe, die erste passende Regel gewinnt.
// ═══════════════════════════════════════════════════════════════════════════
import type { WebsiteKandidat, SuchLinks } from "./fiaon-lead-website";
import { istFeiertag } from "./fiaon-feiertage";
import { GESPRAECH_LAEUFT_MIN, startTageZwischen, startTagPlus } from "./fiaon-global-start";
import { RUECKRUF_ZEITEN, rueckrufLesen } from "./fiaon-lead-takt";
import { istRuhig, pruefTagKurz, pruefungLaeuftSatz, type LaufendePruefung } from "./fiaon-lead-ohne-anruf";

/** So steht es unter `erledigt`, sobald der Mail-Entwurf in Gmail liegt — Server und Seite erkennen daran, dass er nicht noch einmal nötig ist. */
export const DIALER_MAIL_LIEGT = "Mail-Entwurf liegt in js@";

/** Ein Ziel in der Liste: eine Lead-Karte (k<firmaId>) oder ein Angebot ohne Karte (a<angebotId>). */
export type DialerKey = `k${number}` | `a${number}`;

export type DialerGruppe =
  | "rueckruf" | "neu" | "angebot" | "abgelaufen" | "geplatzt" | "interesse" | "nicht_erreicht"  // zum Anrufen
  | "pruefung" | "eingereicht" | "termin" | "schriftlich" | "kunde" | "abgelehnt" | "falsche_nummer" | "gesperrt"; // nur zum Nachsehen

export interface DialerGruppeInfo {
  key: DialerGruppe;
  titel: string;
  /** Ein kurzer Satz, was hier steht (höchstens ~60 Zeichen). */
  satz: string;
  /** Kommt in die Reihe zum Anrufen? */
  anrufbar: boolean;
}

/** Die Reihenfolge hier IST die Reihenfolge zum Anrufen (Justin: neue zuerst, dann Angebot draußen, dann abgelaufen …). */
export const DIALER_GRUPPEN: readonly DialerGruppeInfo[] = [
  { key: "rueckruf", titel: "Rückruf", satz: "Zugesagt, gewünscht oder der Lead hat geschrieben.", anrufbar: true },
  { key: "neu", titel: "Neu", satz: "Noch nie kontaktiert, neueste zuerst.", anrufbar: true },
  { key: "angebot", titel: "Angebot draußen", satz: "Gültig, noch nicht angenommen.", anrufbar: true },
  { key: "abgelaufen", titel: "Angebot abgelaufen", satz: "Verlängern oder neu ansetzen.", anrufbar: true },
  { key: "geplatzt", titel: "Termin geplatzt", satz: "Verpasst, abgesagt oder ohne Ergebnis.", anrufbar: true },
  { key: "interesse", titel: "Interesse", satz: "Gesprochen, aber noch kein Angebot.", anrufbar: true },
  { key: "nicht_erreicht", titel: "Nicht erreicht", satz: "Schon versucht, noch kein Gespräch.", anrufbar: true },
  // E-692 (31.12.2026): die ruhige Gruppe. Wer Hilfe möchte, schreibt oder einen Rückruf zugesagt bekam, steht weiter oben in der Reihe.
  { key: "pruefung", titel: "Prüfung läuft", satz: "E-Mail und WhatsApp führen den Lead, kein Anruf nötig.", anrufbar: false },
  { key: "eingereicht", titel: "Bei dir zur Prüfung", satz: "Unterschrieben, wartet auf deine Annahme.", anrufbar: false },
  { key: "termin", titel: "Termin steht", satz: "Gespräch ist gebucht.", anrufbar: false },
  { key: "schriftlich", titel: "Lieber schriftlich", satz: "Wollte Mail oder WhatsApp statt Anruf.", anrufbar: false },
  { key: "kunde", titel: "Schon Klient", satz: "Angebot angenommen oder Auftrag da.", anrufbar: false },
  { key: "abgelehnt", titel: "Kein Interesse", satz: "Hat abgelehnt.", anrufbar: false },
  { key: "falsche_nummer", titel: "Falsche Nummer", satz: "Nummer stimmt nicht.", anrufbar: false },
  { key: "gesperrt", titel: "Nicht anrufen", satz: "Kontakt gesperrt.", anrufbar: false },
];

/** Ab so vielen Versuchen ohne Gespräch ruht ein Lead: er bleibt sichtbar, steht aber ganz hinten. */
export const DIALER_VERSUCHE_RUHT = 7;

export type DialerErgebnis =
  | "erreicht_interesse" | "erreicht_termin" | "erreicht_kein_interesse"
  | "nicht_erreicht" | "mailbox" | "nummer_falsch";

export const DIALER_ERGEBNIS_TEXT: Record<DialerErgebnis, string> = {
  erreicht_interesse: "Interesse",
  erreicht_termin: "Termin vereinbart",
  erreicht_kein_interesse: "Kein Interesse",
  nicht_erreicht: "Nicht erreicht",
  mailbox: "Mailbox",
  nummer_falsch: "Falsche Nummer",
};

export interface DialerAngebot {
  id: number;
  ref: string;
  status: "offen" | "eingereicht" | "angenommen" | "abgelaufen";
  /** JJJJ-MM-TT */
  gueltigBis: string | null;
  /** Tage bis zum Ablauf (0 = heute, negativ = abgelaufen). */
  tage: number | null;
  /** Interne Ansicht des Angebots (zählt nicht als Kundenbesuch). */
  link: string | null;
  geoeffnet: { besuche: number; zuletzt: string | null; lesezeitSek: number | null } | null;
  erstelltAm: string | null;
}

/** Alles, was die Einteilung braucht — vom Server aus der Datenbank gefüllt. */
export interface DialerLage {
  gesperrt: boolean;
  schriftlichAbgesagt: boolean;
  /** Status der Karte (fiaon_firmen_leads.status); null bei einem Angebot ohne Karte. */
  status: string | null;
  hatAuftrag: boolean;
  auftragZahlungOffen: boolean;
  angebote: DialerAngebot[];
  /** Zählt ALLE Anrufe ohne Zeitfenster, ohne Protokoll-Zeilen. */
  anrufe: number;
  jeErreicht: boolean;
  jeInteresse: boolean;
  letzterAnruf: { ergebnis: string; am: string; von: string | null } | null;
  /**
   * Ein Gespräch von dieser Seite, zu dem noch niemand ein Ergebnis eingetragen hat (Beginn des Gesprächs). Der Firmenverlauf kennt es nicht —
   * ohne diese Angabe hieße der Lead weiter „noch nie kontaktiert“ und stünde gleich wieder in der Reihe.
   */
  ohneErgebnis?: { am: string } | null;
  letztesKeinInteresseAm: string | null;
  gespraechGefuehrt: boolean;
  hatProtokoll: boolean;
  /** Der JÜNGSTE Termin. */
  termin: { beginn: string; status: string } | null;
  rueckrufUm: string | null;
  /** Vereinbarter Rückruf nur mit Tag (JJJJ-MM-TT). */
  rueckrufTag: string | null;
  wiedervorlage: string | null;
  /** Nachricht des Leads, auf die noch niemand reagiert hat. */
  nachrichtOffen: { am: string; kanal: "whatsapp" | "mail"; text: string | null } | null;
  /** „Justin ruft selbst an“ geklickt und seither kein Anruf. */
  selbstVorgemerkt: boolean;
  /**
   * E-692: Er hat ausdrücklich um einen Anruf gebeten (Rückruf-Bitte über seinen Link, „lieber telefonieren“ auf WhatsApp), und seither hat sich
   * niemand gemeldet. `zeit` = seine Wunschzeit in seinen Worten. Dafür gibt es die Anrufe noch, also steht er oben.
   */
  rufWunsch?: { am: string; zeit: string | null } | null;
  wunschweg: "mail" | "whatsapp" | "telefon" | null;
  eingangAm: string;
  /**
   * E-692: Seine Prüfung läuft noch, E-Mail und WhatsApp erinnern ihn (server/lib/fiaon-lead-ohne-anruf.ts › pruefungenLesen). `hilfe` = zu ihm
   * wartet eine Aufgabe, dann bleibt er in der Reihe. Leer = keine laufende Prüfung (oder der Schalter lead_anruf_neu_an ist an).
   */
  pruefung?: Pick<LaufendePruefung, "bis" | "vorbereitung" | "hilfe"> | null;
}

export interface DialerUrteil {
  gruppe: DialerGruppe;
  /** EIN fertiger Satz: der bisherige Stand, so genau wie möglich („Angebot seit 4 Tagen draußen, gültig bis Do 24.12., gestern geöffnet“). */
  stand: string;
  /** Jetzt dran? false = liegt auf Wiedervorlage oder wurde heute schon angerufen. */
  dran: boolean;
  /** Nur wenn nicht dran: „Wieder dran am 23.12.“ */
  wiederAm: string | null;
  /** Sortierschlüssel innerhalb der Gruppe, kleiner = weiter oben. */
  rang: number;
  /** Ab DIALER_VERSUCHE_RUHT Versuchen ohne Gespräch. */
  ruht: boolean;
  /** Ein zugesagter Rückruf mit Uhrzeit, der JETZT fällig ist (Zeitpunkt, sonst null) — er geht jedem anderen Lead vor. */
  faelligUm: string | null;
}

export interface DialerZeile extends DialerUrteil {
  key: DialerKey;
  firmaId: number | null;
  angebotId: number | null;
  personId: number | null;
  firma: string | null;
  name: string | null;
  telefon: string;
  /** E.164, wählbar; null = Nummer nicht wählbar (Grund in `nummerGrund`). */
  waehlbar: string | null;
  nummerGrund: string | null;
  land: string | null;
  /** Uhrzeit beim Lead, falls er nicht in Mitteleuropa sitzt („dort 03:40“), sonst null. */
  ortszeit: string | null;
  /** Beim Lead ist es gerade vor 8 oder nach 20 Uhr — die Reihe überspringt ihn, und Enter wählt nicht. */
  nachts: boolean;
  englisch: boolean;
  temperatur: "heiss" | "warm" | "kalt" | null;
  website: WebsiteKandidat | null;
  eingangAm: string;
  versuche: number;
  letzterAnruf: DialerLage["letzterAnruf"];
  zustaendig: string | null;
}

export interface DialerEreignis {
  am: string;
  art: "eingang" | "anruf" | "gespraech" | "mail" | "whatsapp" | "termin" | "angebot" | "notiz";
  titel: string;
  text: string | null;
  von: string | null;
}

export interface DialerLead extends DialerZeile {
  email: string | null;
  websites: WebsiteKandidat[];
  suche: SuchLinks;
  antworten: { frage: string; antwort: string }[];
  wunschzeit: string | null;
  /** Was die KI beim Lead-Check über Firma und Person gefunden hat (nur belegte Sätze). */
  check: { firma: string | null; person: string | null; auffaellig: string[] } | null;
  erzaehlt: string | null;
  angebote: DialerAngebot[];
  /** Neueste zuerst. */
  verlauf: DialerEreignis[];
  /** Ein Satz für den Einstieg ins Gespräch — aus Regeln, nicht erfunden. */
  einstieg: string;
  /** Laufende Nachfass-Mails (N1–N3) an diesen Lead. */
  nachfass: { laeuft: boolean; naechsteAm: string | null } | null;
  officeLink: string | null;
}

export interface DialerListe {
  ok: true;
  gruppen: (DialerGruppeInfo & { anzahl: number; dran: number })[];
  zeilen: DialerZeile[];
  heute: { angerufen: number; erreicht: number; interesse: number };
  /** Gespräche, bei denen die KI fertig ist und Justins Klick fehlt. */
  offen: DialerOffen[];
  /** Pflichtsatz zur Aufzeichnung (Einstellung telefon_hinweis_satz). */
  hinweisSatz: string;
  /** Teile, die beim Laden fehlten — ehrlich anzeigen statt „0“. */
  luecken: string[];
  /** Darf die KI ein eindeutiges Ergebnis allein eintragen, wenn Justin weitergezogen ist? Vorgabe: nein. */
  kiAllein: boolean;
}

/** `kiLaeuft`: Das Ergebnis fehlt, und die KI hat das Gespräch noch nicht gelesen (sie schreibt noch oder macht Pause). */
export interface DialerOffen { callId: number; key: DialerKey; titel: string; am: string; ergebnis: DialerErgebnis | null; kiLaeuft?: boolean }

/** Was die KI aus der Abschrift liest — jede Handlung mit Beleg aus dem Gespräch. */
export interface DialerKi {
  /** null = nicht eindeutig, Justin wählt. */
  ergebnis: DialerErgebnis | null;
  sicher: boolean;
  beleg: string | null;
  notiz: string;
  temperatur: "heiss" | "warm" | "kalt" | null;
  rueckruf: { tag: string; zeit: string | null; beleg: string } | null;
  aufgaben: { titel: string; faellig: string | null; beleg: string }[];
  mail: { betreff: string; text: string; warum: string } | null;
  whatsapp: { text: string; warum: string } | null;
  /** Genannte Website — nur Vorschlag, nie automatisch übernehmen. */
  website: string | null;
  /** Der Lead will keinen Anruf / keine Mails mehr. */
  keinKontakt: boolean;
  /**
   * Was er wollte, die Prüfung aber nicht durchließ (Rückruf ohne passenden Beleg, verpasster Tag, Mail an der Wortwand) — als fertige Sätze an
   * Justin. Solange hier etwas steht, trägt die KI nichts allein ein: Eine Zusage darf nie still verschwinden.
   */
  offen: string[];
}

export type DialerKiStatus = "wartet" | "laeuft" | "fertig" | "fehler" | "entfaellt";

export interface DialerAnruf {
  ok: true;
  callId: number;
  key: DialerKey;
  /** fiaon_calls.status */
  status: string;
  dauerSek: number | null;
  angenommen: "mensch" | "mailbox" | "fax" | "unklar" | null;
  transkriptStatus: string | null;
  protokoll: string | null;
  kiStatus: DialerKiStatus;
  /** Ein Satz, wenn nichts kommt („Ohne Aufzeichnung — trag das Ergebnis bitte selbst ein.“). */
  kiHinweis: string | null;
  ki: DialerKi | null;
  ergebnis: { wert: DialerErgebnis; von: "justin" | "ki" | "technik"; am: string } | null;
  /** Was schon erledigt ist, als fertige kurze Sätze („Rückruf Do 14:00 eingetragen“). */
  erledigt: string[];
  uebernommenAm: string | null;
}

// ── Ereignisse zwischen Seite und Telefon (client/src/components/Softphone.tsx) ──────────────────────────────
export const DIALER_QUELLE = "global-dialer" as const;

/** window „fiaon-anrufen“: `sofort` wählt ohne zweiten Klick. Läuft schon ein Anruf, kommt „fiaon-anruf-abgelehnt“. */
export interface AnrufenDetail {
  nummer: string; personId?: number | null; name?: string | null; rateId?: number | null;
  firmaId?: number | null; angebotId?: number | null; sofort?: boolean; quelle?: string | null;
}
/** window „fiaon-anruf-stand“: aktiv und personId wie bisher, der Rest neu. */
export interface AnrufStandDetail {
  aktiv: boolean; personId: number | null;
  phase: "bereit" | "waehlt" | "klingelt" | "gespraech"; callId: number | null; nummer: string | null;
  firmaId: number | null; quelle: string | null;
}
/** window „fiaon-anruf-ende“: genau EINMAL je selbst gewähltem Anruf. */
export interface AnrufEndeDetail {
  callId: number | null; firmaId: number | null; angebotId: number | null; personId: number | null; nummer: string | null;
  dauerSek: number; verbunden: boolean; mitAufnahme: boolean; weg: "browser" | "handy"; quelle: string | null;
}
/** window „fiaon-anruf-abgelehnt“: Der Anruf kam nicht zustande (besetzte Leitung, Mikrofon, Nummer, Richtlinie). */
export interface AnrufAbgelehntDetail { grund: string; firmaId: number | null; angebotId: number | null; quelle: string | null }

// ═══════════════════════════════════════════════════════════════════════════
// DIE REGELN — wo steht dieser Lead, ist er jetzt dran, und was sage ich zuerst?
//
// Reihenfolge der Prüfung (die erste, die passt, gewinnt). Gemessen am 21.12.2026 gehen alle Global-Karten darin auf:
//    1 gesperrt        Kontakt-Sperre oder schriftliche Absage
//    2 kunde           Auftrag, angenommenes Angebot oder Karte auf Antrag/Kunde
//    3 falsche_nummer  4 abgelehnt (außer: danach kam ein neues Angebot oder eine Nachricht)
//    5 eingereicht     6 termin (steht noch bevor)
//    7 rueckruf        Nachricht ohne Antwort, fälliger Rückruf, seine Bitte um einen Anruf (E-692), „ich rufe selbst an“
//    8 pruefung        seine Prüfung läuft per E-Mail und WhatsApp, und niemand wartet auf uns (E-692, 31.12.2026)
//    9 angebot        10 abgelaufen
//   11 geplatzt       12 interesse (gesprochen, kein Angebot)
//   13 neu            14 schriftlich   15 nicht_erreicht (der Rest)
//
// Eine fällige Wiedervorlage ist KEINE Gruppe: Sie träfe fast jede Karte. Sie entscheidet nur über „dran“.
// ═══════════════════════════════════════════════════════════════════════════

/** So lange gilt ein Angebot nach dem letzten Öffnen als „eben gelesen“ — solche Leads stehen in ihrer Gruppe oben. */
export const DIALER_FRISCH_GEOEFFNET_STD = 72;
/** Vor 8 und ab 20 Uhr Ortszeit wird bei einem Lead in einer anderen Zeitzone nicht angerufen. */
export const DIALER_TAG_AB_STD = 8, DIALER_TAG_BIS_STD = 20;
/** So viele Minuten vor der zugesagten Uhrzeit rückt ein Rückruf in die Reihe (kurz nach der Erinnerungs-Mail). */
export const DIALER_RUECKRUF_VORLAUF_MIN = 10;
/** Karten, die schon weiter sind: Dort landet ein Ergebnis nur als Notiz (gleich KARTE_NUR_NOTIZ, fiaon-global-backoffice.ts). */
const NUR_NOTIZ_STATUS: readonly string[] = ["termin", "antrag", "kunde"];

const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;
const gruppenPlatz = new Map<DialerGruppe, number>(DIALER_GRUPPEN.map((g, i) => [g.key, i]));
const istAnrufbar = (g: DialerGruppe): boolean => DIALER_GRUPPEN.some((x) => x.key === g && x.anrufbar);

// ── ZEIT: Kalendertag und Uhrzeit immer in Berlin, nur über formatToParts (Zeit-Falle 01.09.2026) ─────────────
// EIN Formatierer für alle Zeilen: Ihn je Aufruf neu zu bauen (wie startBerlinTag) kostete je Laden der Liste das Achtfache.
const BERLIN = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
function berlin(roh: Date | string): { tag: string; uhr: string } | null {
  const d = roh instanceof Date ? roh : new Date(roh);
  if (Number.isNaN(d.getTime())) return null;
  const t: Record<string, string> = {};
  for (const p of BERLIN.formatToParts(d)) t[p.type] = p.value;
  return { tag: `${t.year}-${t.month}-${t.day}`, uhr: `${t.hour}:${t.minute}` };
}
const gross = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const uhrzeit = (roh: Date | string): string => berlin(roh)?.uhr ?? "";
/** Zeitpunkt in Millisekunden, null statt NaN. */
function zeitMs(roh: string | null | undefined): number | null {
  if (!roh) return null;
  const t = new Date(roh).getTime();
  return Number.isFinite(t) ? t : null;
}
/** Der Berliner Tag eines Zeitpunkts — ein reiner Tag (JJJJ-MM-TT) bleibt, was er ist. */
const berlinTag = (roh: string | null | undefined): string => (roh && ISO_TAG.test(roh) ? roh : roh ? berlin(roh)?.tag ?? "" : "");
const tagMitte = (tag: string): number => Date.parse(`${tag}T12:00:00Z`);
const tagUtc = (tag: string): Date => new Date(tagMitte(tag));

const WOCHENTAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
/** „24.12.“ — mit Jahr, wenn der Tag mehr als ein halbes Jahr weg ist und das Datum sonst zweideutig wäre. */
function datum(tag: string, heute: string): string {
  const weit = Math.abs(startTageZwischen(heute, tag)) > 180;
  return `${tag.slice(8, 10)}.${tag.slice(5, 7)}.${weit ? tag.slice(0, 4) : ""}`;
}
/** „Do 24.12.“ */
const mitWochentag = (tag: string, heute: string): string => `${WOCHENTAG[new Date(`${tag}T12:00:00Z`).getUTCDay()]} ${datum(tag, heute)}`;
/** Nach vorn: „heute“, „morgen“, „Do 24.12.“ */
function kommend(tag: string, heute: string): string {
  const n = startTageZwischen(heute, tag);
  return n === 0 ? "heute" : n === 1 ? "morgen" : mitWochentag(tag, heute);
}
/** Zurück: „heute“, „gestern“, „am Fr 18.12.“, ab einer Woche „am 14.12.“ (der Wochentag hilft dann nicht mehr). */
function vergangen(tag: string, heute: string): string {
  const n = startTageZwischen(tag, heute);
  return n === 0 ? "heute" : n === 1 ? "gestern" : `am ${n < 7 ? mitWochentag(tag, heute) : datum(tag, heute)}`;
}
/** „gestern 18:20“ — aus einem reinen Tag nur „gestern“. */
function vergangenMitUhr(roh: string, heute: string): string {
  const tag = berlinTag(roh);
  if (!tag) return "";
  return ISO_TAG.test(roh) ? vergangen(tag, heute) : `${vergangen(tag, heute)} ${uhrzeit(roh)}`;
}
const feiertagWort = (tag: string): string => (istFeiertag("DE", tag) ? " (Feiertag)" : "");

const kuerzen = (roh: string, max: number): string => {
  const s = roh.replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
};
const teileSatz = (...teile: (string | null | false | undefined)[]): string => teile.filter(Boolean).join(", ");
const vorname = (von: string | null | undefined): string => String(von ?? "").trim().split(/\s+/)[0] ?? "";
const vonWem = (von: string | null | undefined): string => (vorname(von) ? ` von ${vorname(von)}` : "");
/** „Einmal nicht erreicht“, „3× nicht erreicht“ */
const malWort = (n: number, was: string): string => (n === 1 ? `Einmal ${was}` : `${n}× ${was}`);

// ── DIE BAUSTEINE DER LAGE ───────────────────────────────────────────────────────────────────────────────────
/**
 * Gesprochen, aber noch kein Ergebnis eingetragen? Steht an der Karte ein späterer Anruf mit Ergebnis, ist das Gespräch überholt — dann zählt der.
 */
function offenesGespraech(l: DialerLage): { am: string; ms: number } | null {
  const ms = zeitMs(l.ohneErgebnis?.am);
  if (ms === null || !l.ohneErgebnis) return null;
  const letzter = zeitMs(letzterVersuch(l)?.am);
  return letzter !== null && letzter >= ms ? null : { am: l.ohneErgebnis.am, ms };
}
/** Der letzte Anruf mit einem echten Ergebnis. „protokoll“ ist das Schriftstück der KI zum selben Gespräch, kein eigener Versuch. */
const letzterVersuch = (l: DialerLage): DialerLage["letzterAnruf"] => (l.letzterAnruf && l.letzterAnruf.ergebnis !== "protokoll" ? l.letzterAnruf : null);

/**
 * Der maßgebliche Termin aus allen Terminen eines Leads: der nächste, der noch bevorsteht, sonst der JÜNGSTE. In der Vertriebs-Ansicht
 * gewinnt irgendein alter Termin, der noch auf „gebucht“ steht, und verdeckt den verpassten danach — hier nicht. Ein abgesagter zählt am
 * Tag der Absage, sonst schlüge „für Freitag abgesagt“ ein Gespräch, das vorher stattfand. Rein.
 */
export function dialerTerminWaehlen<T extends { beginn: string; status: string; abgesagtAm?: string | null }>(termine: readonly T[], jetzt: Date): T | null {
  const mitZeit = termine.map((t) => ({ t, ms: zeitMs(t.beginn) })).filter((x): x is { t: T; ms: number } => x.ms !== null);
  const vorUns = mitZeit.filter((x) => stehtBevor(x.t, jetzt)).sort((a, b) => a.ms - b.ms)[0];
  const zaehltAb = (x: { t: T; ms: number }): number => (x.t.status === "abgesagt" ? Math.min(x.ms, zeitMs(x.t.abgesagtAm) ?? x.ms) : x.ms);
  return (vorUns ?? mitZeit.sort((a, b) => zaehltAb(b) - zaehltAb(a))[0])?.t ?? null;
}
const stehtBevor = (t: { beginn: string; status: string } | null, jetzt: Date): boolean => {
  const ms = zeitMs(t?.beginn);
  return !!t && t.status === "gebucht" && ms !== null && ms > jetzt.getTime() - GESPRAECH_LAEUFT_MIN * 60_000;
};

/** Der Stundenlauf setzt „abgelaufen“ erst später — bis dahin zählt der Tag, nicht das Wort. */
const angebotGueltig = (a: DialerAngebot, heute: string): boolean => a.status === "offen" && (!a.gueltigBis || a.gueltigBis >= heute);
const angebotVorbei = (a: DialerAngebot, heute: string): boolean => a.status === "abgelaufen" || (a.status === "offen" && !!a.gueltigBis && a.gueltigBis < heute);
const ablauf = (a: DialerAngebot): string => a.gueltigBis ?? "9999-12-31";
const neuestes = (liste: readonly DialerAngebot[]): DialerAngebot | null =>
  [...liste].sort((a, b) => (zeitMs(b.erstelltAm) ?? 0) - (zeitMs(a.erstelltAm) ?? 0) || b.id - a.id)[0] ?? null;
const zuletztAbgelaufen = (l: DialerLage, heute: string): DialerAngebot | null =>
  l.angebote.filter((a) => angebotVorbei(a, heute)).sort((a, b) => ablauf(b).localeCompare(ablauf(a)) || b.id - a.id)[0] ?? null;
const frischGeoeffnet = (a: DialerAngebot, jetzt: Date): boolean => {
  const ms = zeitMs(a.geoeffnet?.zuletzt);
  return ms !== null && (a.geoeffnet?.besuche ?? 0) > 0 && jetzt.getTime() - ms <= DIALER_FRISCH_GEOEFFNET_STD * 3_600_000;
};

/**
 * Der zugesagte Rückruf: sein Tag, seine Uhrzeit (falls genannt) und ob er noch offen ist. Ein Anruf NACH der zugesagten Zeit hat ihn
 * eingelöst — sonst stünde derselbe Lead nach jedem Versuch sofort wieder oben.
 */
function rueckrufLage(l: DialerLage): { tag: string; ms: number | null; uhr: string | null } | null {
  // Auch ein Gespräch, dessen Ergebnis noch fehlt, löst die Zusage ein.
  const gesprochenAm = offenesGespraech(l);
  const angerufenAm = Math.max(zeitMs(l.letzterAnruf?.am) ?? 0, gesprochenAm?.ms ?? 0) || null;
  const ms = l.rueckrufUm && !ISO_TAG.test(l.rueckrufUm) ? zeitMs(l.rueckrufUm) : null;
  if (ms !== null && l.rueckrufUm) return angerufenAm !== null && angerufenAm > ms ? null : { tag: berlinTag(l.rueckrufUm), ms, uhr: uhrzeit(l.rueckrufUm) };
  const tag = l.rueckrufUm && ISO_TAG.test(l.rueckrufUm) ? l.rueckrufUm : l.rueckrufTag;
  if (!tag || !ISO_TAG.test(tag)) return null;
  // Nur mit Tag: Der Anruf am selben Tag kann der sein, in dem er vereinbart wurde — erst ein Anruf an einem späteren Tag löst ihn ein.
  return (l.letzterAnruf && berlinTag(l.letzterAnruf.am) > tag) || (gesprochenAm && berlinTag(gesprochenAm.am) > tag) ? null : { tag, ms: null, uhr: null };
}

/** Der zugesagte, noch nicht eingelöste Rückruf als Tag und Uhrzeit. Das Aufräumen der alten Aufgaben (E-692) lässt solche Leads in Ruhe. Rein. */
export const dialerRueckruf = (l: DialerLage): { tag: string; uhr: string | null } | null => { const r = rueckrufLage(l); return r && { tag: r.tag, uhr: r.uhr }; };

/**
 * Kam nach dem letzten „kein Interesse“ etwas Neues? Ohne Datum der Absage lässt sich das nicht belegen — dann bleibt es bei Nein.
 * Eine Unterschrift schlägt jedes Nein am Telefon: Ein eingereichtes Angebot darf nie unter „Kein Interesse“ verschwinden. Und ein Angebot, das NACH
 * dem Nein kam, bleibt der neueste Stand, auch wenn es inzwischen ablief — sonst fiele der Lead am Tag des Ablaufs still aus der Reihe, statt
 * unter „Angebot abgelaufen“ zu stehen. Der Satz nennt das frühere Nein mit.
 */
function absageUeberholt(l: DialerLage, heute: string): boolean {
  if (l.angebote.some((a) => a.status === "eingereicht")) return true;
  const neinAm = zeitMs(l.letztesKeinInteresseAm);
  if (neinAm === null) return false;
  const danach = (roh: string | null | undefined): boolean => (zeitMs(roh) ?? 0) > neinAm;
  return danach(l.nachrichtOffen?.am) || danach(l.rufWunsch?.am) || l.angebote.some((a) => (angebotGueltig(a, heute) || angebotVorbei(a, heute)) && danach(a.erstelltAm));
}

/** Wollte er es lieber schriftlich — und hat noch niemand mit ihm gesprochen? */
const willSchriftlich = (l: DialerLage): boolean => (l.wunschweg === "mail" || l.wunschweg === "whatsapp") && !l.jeErreicht && !l.gespraechGefuehrt;

/** Kam an einem Tag NACH diesem Termin ein Gespräch zustande? (Am selben Tag gehört der Anruf zum Termin und trägt sein Ergebnis.) */
function gesprochenNach(l: DialerLage, beginn: string): boolean {
  const v = letzterVersuch(l);
  return !!v && v.ergebnis.startsWith("erreicht") && berlinTag(v.am) > berlinTag(beginn);
}

function gruppeBestimmen(l: DialerLage, jetzt: Date, heute: string): DialerGruppe {
  const status = String(l.status ?? "").trim().toLowerCase();
  // Ein Angebot ohne Karte hat keinen Karten-Status: Dort sagt das letzte Ergebnis, ob Schluss ist.
  const ohneKarte = !status;
  const letztes = letzterVersuch(l)?.ergebnis ?? null;

  if (l.gesperrt || l.schriftlichAbgesagt) return "gesperrt";
  if (l.hatAuftrag || l.angebote.some((a) => a.status === "angenommen") || status === "antrag" || status === "kunde") return "kunde";
  if (status === "ungueltig" || (ohneKarte && letztes === "nummer_falsch")) return "falsche_nummer";
  if ((status === "kein_interesse" || (ohneKarte && letztes === "erreicht_kein_interesse")) && !absageUeberholt(l, heute)) return "abgelehnt";
  if (l.angebote.some((a) => a.status === "eingereicht")) return "eingereicht";
  if (stehtBevor(l.termin, jetzt)) return "termin";

  const rueckruf = rueckrufLage(l);
  if (l.nachrichtOffen || (rueckruf && rueckruf.tag <= heute) || l.rufWunsch || l.selbstVorgemerkt) return "rueckruf";
  // E-692 (31.12.2026), vorher → nachher: jeder Lead stand sofort zum Anrufen bereit → zuerst die Prüfung, ein Anruf nur bei Hilfe-Wunsch. Endet
  // die Prüfung ohne Abschluss, gilt wieder die Regel darunter: Der Lead taucht von selbst wieder auf.
  if (istRuhig(l.pruefung)) return "pruefung";
  if (l.angebote.some((a) => angebotGueltig(a, heute))) return "angebot";
  if (l.angebote.some((a) => angebotVorbei(a, heute))) return "abgelaufen";
  // Alles, was nicht „erledigt“ ist und nicht mehr bevorsteht: verpasst, abgesagt oder gebucht ohne Ergebnis. Hat an einem späteren Tag jemand
  // mit ihm gesprochen, zählt das Gespräch — der alte Termin bleibt im Kalender, wie er ist, sagt aber nichts mehr darüber, wo der Lead steht.
  if (l.termin && l.termin.status !== "erledigt" && !(l.termin.status === "gebucht" && gesprochenNach(l, l.termin.beginn))) return "geplatzt";

  // „Erreicht“ ohne Interesse und ohne Absage gibt es nur nach „Termin vereinbart“ — auch das war ein Gespräch.
  const gesprochen = l.gespraechGefuehrt || l.termin?.status === "erledigt" || l.jeInteresse || (l.jeErreicht && !l.letztesKeinInteresseAm);
  // Ein Protokoll ohne eingetragenes Ergebnis belegt ein Telefonat: Der Lead ist nicht mehr neu.
  if (gesprochen || (l.hatProtokoll && l.anrufe === 0) || offenesGespraech(l)) return "interesse";
  // Wer „bitte per Mail“ gewählt hat, ist auch ohne Anruf nicht „neu“: Er hat geantwortet und will nicht angerufen werden.
  if (willSchriftlich(l)) return "schriftlich";
  if (l.anrufe === 0) return "neu";
  return "nicht_erreicht";
}

// ── DER SATZ: der bisherige Stand ────────────────────────────────────────────────────────────────────────────
/**
 * „noch nicht geöffnet“, „gestern geöffnet“, „3× geöffnet, zuletzt gestern“. geoeffnet = null heißt: kein Besuch des Kunden (so füllt es der
 * Server, so liest es die Seite). Fällt die Abfrage aus, steht das unter `luecken` in der Liste. Die Zahl zählt alle Besuche, nicht die eines
 * Tages — „gestern 3× geöffnet“ stünde sonst da, obwohl zwei davon letzte Woche waren.
 */
function geoeffnetText(angebote: readonly DialerAngebot[], heute: string, niemals: string): string {
  const besuche = angebote.reduce((n, a) => n + Math.max(0, a.geoeffnet?.besuche ?? 0), 0);
  if (besuche === 0) return niemals;
  const zuletzt = angebote.map((a) => a.geoeffnet?.zuletzt ?? null).filter((x): x is string => zeitMs(x) !== null).sort((a, b) => (zeitMs(b) ?? 0) - (zeitMs(a) ?? 0))[0];
  const wann = zuletzt ? vergangen(berlinTag(zuletzt), heute) : "";
  if (besuche === 1) return wann ? `${wann} geöffnet` : "einmal geöffnet";
  return `${besuche}× geöffnet${wann ? `, zuletzt ${wann}` : ""}`;
}

/** Eine Absage, über die etwas Neues hinweggegangen ist (neues Angebot, neue Nachricht) — Justin soll sie trotzdem kennen. */
const frueheresNein = (l: DialerLage, heute: string): string => {
  const tag = berlinTag(l.letztesKeinInteresseAm);
  return tag ? `hatte ${vergangen(tag, heute)} kein Interesse` : "";
};

const seitWort = (tag: string, heute: string): string => {
  const n = startTageZwischen(tag, heute);
  return n <= 0 ? "seit heute" : n === 1 ? "seit gestern" : `seit ${n} Tagen`;
};

function standAngebot(l: DialerLage, heute: string): string {
  const gueltig = l.angebote.filter((a) => angebotGueltig(a, heute));
  const bis = gueltig.map(ablauf).sort();
  const erstes = bis[0] ?? "9999-12-31";
  const frist = erstes === "9999-12-31" ? "" : erstes === heute ? "nur noch heute gültig" : `gültig bis ${kommend(erstes, heute)}`;
  const gelesen = geoeffnetText(gueltig, heute, "noch nicht geöffnet");
  if (gueltig.length > 1) return teileSatz(`${gueltig.length} Angebote draußen`, frist && bis[bis.length - 1] !== erstes ? `das erste ${frist}` : frist, gelesen, frueheresNein(l, heute));
  const seit = berlinTag(gueltig[0]?.erstelltAm);
  return teileSatz(seit ? `Angebot ${seitWort(seit, heute)} draußen` : "Angebot draußen", frist, gelesen, frueheresNein(l, heute));
}
function standAbgelaufen(l: DialerLage, a: DialerAngebot, heute: string): string {
  return teileSatz(a.gueltigBis ? `Angebot ${vergangen(a.gueltigBis, heute)} abgelaufen` : "Angebot abgelaufen", geoeffnetText([a], heute, "nie geöffnet"), frueheresNein(l, heute));
}
const NACH_ANRUF: Readonly<Record<string, string>> = {
  nicht_erreicht: "nicht erreicht", mailbox: "Mailbox", erreicht_interesse: "am Telefon Interesse", erreicht_termin: "neuen Termin zugesagt", erreicht_kein_interesse: "kein Interesse",
};
/** „zuletzt gestern nicht erreicht“ — für Gruppen, in denen der Anruf nur die Nebensache ist. */
function standNachAnruf(l: DialerLage, heute: string, nurNach: number | null = null): string {
  const v = letzterVersuch(l);
  const ms = zeitMs(v?.am);
  if (!v || ms === null || (nurNach !== null && ms <= nurNach)) return "";
  const wort = NACH_ANRUF[v.ergebnis] ?? "";
  return wort ? `zuletzt ${vergangen(berlinTag(v.am), heute)} ${wort}` : "";
}

/** „Prüfung läuft bis 14.01.“ — für Leads, die in der Reihe stehen, obwohl ihre Prüfung läuft (jemand wartet auf uns). "" = keine Prüfung. */
const pruefungKurz = (p: DialerLage["pruefung"]): string =>
  !p ? "" : p.vorbereitung ? "seine Prüfung entsteht gerade" : p.bis ? `Prüfung läuft bis ${pruefTagKurz(p.bis)}` : "Prüfung läuft";
/** In diesen Gruppen gehört der Hinweis auf die laufende Prüfung dazu: Sonst fängt am Telefon jemand bei null an. */
const MIT_PRUEFUNG: readonly DialerGruppe[] = ["neu", "nicht_erreicht", "interesse", "geplatzt"];

function standBauen(l: DialerLage, gruppe: DialerGruppe, ruht: boolean, jetzt: Date, heute: string): string {
  const v = letzterVersuch(l);
  switch (gruppe) {
    case "gesperrt": return l.gesperrt ? "Kontakt gesperrt" : "Hat schriftlich abgesagt";
    case "kunde":
      if (l.hatAuftrag) return l.auftragZahlungOffen ? "Schon Klient, Zahlung noch offen" : "Schon Klient, Auftrag ist da";
      if (l.angebote.some((a) => a.status === "angenommen")) return "Angebot angenommen";
      return l.status === "antrag" ? "Antrag läuft" : "Schon Klient";
    case "falsche_nummer": return v?.ergebnis === "nummer_falsch" ? `Nummer stimmt nicht, gemerkt ${vergangen(berlinTag(v.am), heute)}${vonWem(v.von)}` : "Nummer stimmt nicht";
    case "abgelehnt": {
      const neinAm = l.letztesKeinInteresseAm;
      const alt = zuletztAbgelaufen(l, heute);
      return teileSatz(
        neinAm && berlinTag(neinAm) ? `Kein Interesse, gesagt ${vergangen(berlinTag(neinAm), heute)}` : "Kein Interesse",
        alt?.gueltigBis ? `Angebot abgelaufen ${vergangen(alt.gueltigBis, heute)}` : "",
        l.nachrichtOffen && `hat ${vergangenMitUhr(l.nachrichtOffen.am, heute)} geschrieben`,
      );
    }
    case "eingereicht": return teileSatz("Hat unterschrieben, wartet auf deine Annahme", l.nachrichtOffen && `hat ${vergangenMitUhr(l.nachrichtOffen.am, heute)} geschrieben`);
    case "termin": {
      const beginn = l.termin?.beginn ?? "";
      const tag = berlinTag(beginn);
      const wann = `${kommend(tag, heute)} ${uhrzeit(beginn)}${feiertagWort(tag)}`;
      const laeuft = (zeitMs(beginn) ?? Infinity) <= jetzt.getTime();
      return teileSatz(laeuft ? `Gespräch läuft gerade, seit ${uhrzeit(beginn)}` : `Gespräch gebucht für ${wann}`, l.nachrichtOffen && `hat ${vergangenMitUhr(l.nachrichtOffen.am, heute)} geschrieben`);
    }
    case "rueckruf": return standRueckruf(l, heute);
    case "pruefung": {
      const r = rueckrufLage(l), offen = l.angebote.filter((a) => angebotGueltig(a, heute));
      return teileSatz(
        pruefungLaeuftSatz(l.pruefung ?? { bis: null }), r && `Rückruf zugesagt für ${kommend(r.tag, heute)}${r.uhr ? ` ${r.uhr}` : ""}`,
        offen.length > 0 && geoeffnetText(offen, heute, "noch nicht geöffnet"), standNachAnruf(l, heute),
      );
    }
    case "angebot": return standAngebot(l, heute);
    case "abgelaufen": { const a = zuletztAbgelaufen(l, heute); return a ? standAbgelaufen(l, a, heute) : "Angebot abgelaufen"; }
    case "geplatzt": {
      const beginn = l.termin?.beginn ?? "";
      const tag = berlinTag(beginn);
      // Abgesagt, bevor er dran war: Der Tag liegt noch vor uns, „am Do 24.12. abgesagt“ läse sich wie der Tag der Absage.
      if (tag > heute) return teileSatz(`Termin für ${kommend(tag, heute)} ${uhrzeit(beginn)} ${l.termin?.status === "abgesagt" ? "abgesagt" : "findet nicht statt"}`, standNachAnruf(l, heute));
      const wann = vergangenMitUhr(beginn, heute);
      const was = l.termin?.status === "verpasst" ? `Termin ${wann} verpasst`
        : l.termin?.status === "abgesagt" ? `Termin ${/^am /.test(wann) ? wann.replace(/^am /, "vom ") : `von ${wann}`} abgesagt`
        : l.termin?.status === "gebucht" ? `Termin war ${wann}, Ergebnis fehlt` : `Termin ${wann} fand nicht statt`;
      return teileSatz(was, standNachAnruf(l, heute, zeitMs(beginn)), l.gespraechGefuehrt && "davor schon gesprochen");
    }
    case "interesse": {
      if (l.termin?.status === "erledigt") return teileSatz(`Gespräch ${vergangen(berlinTag(l.termin.beginn), heute)} geführt, noch kein Angebot`, standNachAnruf(l, heute, zeitMs(l.termin.beginn)));
      if (l.gespraechGefuehrt) return teileSatz("Gespräch geführt, noch kein Angebot", standNachAnruf(l, heute));
      if (v && (v.ergebnis === "erreicht_interesse" || v.ergebnis === "erreicht_termin")) return `${v.ergebnis === "erreicht_termin" ? "Wollte einen Termin" : "Interesse am Telefon"}, ${vergangen(berlinTag(v.am), heute)}${vorname(v.von) ? ` bei ${vorname(v.von)}` : ""}, noch kein Angebot`;
      if (l.jeInteresse || l.jeErreicht) return teileSatz(l.jeInteresse ? "Hatte am Telefon Interesse" : "Schon am Telefon gesprochen", standNachAnruf(l, heute), "noch kein Angebot");
      return "Telefonat mitgeschrieben, Ergebnis noch nicht eingetragen";
    }
    case "neu": {
      const tag = berlinTag(l.eingangAm);
      if (!tag) return "Noch nie kontaktiert";
      const n = startTageZwischen(tag, heute);
      return `Noch nie kontaktiert, seit ${n <= 1 ? vergangenMitUhr(l.eingangAm, heute) : vergangen(tag, heute).replace(/^am /, "")} da`;
    }
    case "schriftlich": return teileSatz(`Möchte lieber ${l.wunschweg === "whatsapp" ? "WhatsApp" : "E-Mail"} statt Anruf`, l.anrufe > 0 && `${malWort(l.anrufe, "nicht erreicht").replace(/^E/, "e")}`);
    case "nicht_erreicht": {
      const n = Math.max(1, Math.floor(l.anrufe));
      const wer = v ? `${vergangen(berlinTag(v.am), heute)}${vonWem(v.von)}${v.ergebnis === "mailbox" ? " (Mailbox)" : ""}` : "";
      // Früher einmal abgelehnt, die Karte aber wieder geöffnet: „3× nicht erreicht“ wäre hier falsch gezählt.
      if (l.jeErreicht && l.letztesKeinInteresseAm) return teileSatz(`Hatte ${vergangen(berlinTag(l.letztesKeinInteresseAm), heute)} kein Interesse, Karte ist wieder offen`, standNachAnruf(l, heute, zeitMs(l.letztesKeinInteresseAm)));
      return teileSatz(malWort(n, "nicht erreicht"), wer && (n === 1 ? wer : `zuletzt ${wer}`), ruht && "ruht");
    }
  }
}

function standRueckruf(l: DialerLage, heute: string): string {
  // Das Angebot gehört dazu: Es bestimmt, worum es in dem Rückruf geht.
  const gueltig = l.angebote.filter((a) => angebotGueltig(a, heute));
  const vorbei = zuletztAbgelaufen(l, heute);
  const erstes = gueltig.map(ablauf).sort()[0];
  // E-692: Läuft seine Prüfung, ist sie das Thema — „Angebot“ hieße dieselbe Seite nur unter altem Namen.
  const dazu = l.pruefung ? pruefungKurz(l.pruefung) : erstes ? (erstes === "9999-12-31" ? "Angebot draußen" : `Angebot gültig bis ${kommend(erstes, heute)}`) : vorbei?.gueltigBis ? `Angebot ${vergangen(vorbei.gueltigBis, heute)} abgelaufen` : "";

  const rueckruf = rueckrufLage(l);
  const zugesagt = rueckruf && rueckruf.tag <= heute
    ? (rueckruf.tag === heute ? `Rückruf zugesagt für heute${rueckruf.uhr ? ` ${rueckruf.uhr}` : ""}`
      : `Rückruf war zugesagt für ${startTageZwischen(rueckruf.tag, heute) === 1 ? "gestern" : mitWochentag(rueckruf.tag, heute)}${rueckruf.uhr ? ` ${rueckruf.uhr}` : ""}`)
    : "";
  const n = l.nachrichtOffen;
  if (n) {
    const zitat = n.text && n.text.trim() ? (/^(Sprachnachricht|Datei geschickt)$/.test(n.text.trim()) ? ` (${n.text.trim()})` : `: „${kuerzen(n.text, 90)}“`) : "";
    return `${teileSatz(`Hat ${vergangenMitUhr(n.am, heute)} ${n.kanal === "whatsapp" ? "per WhatsApp" : "per Mail"} geschrieben`, zugesagt, dazu, frueheresNein(l, heute))}${zitat}`;
  }
  if (zugesagt) return teileSatz(zugesagt, dazu, !dazu && l.wunschweg === "mail" && !l.jeErreicht && "wollte lieber E-Mail");
  if (l.rufWunsch) return teileSatz(`Möchte angerufen werden, gesagt ${vergangenMitUhr(l.rufWunsch.am, heute)}`, l.rufWunsch.zeit && `am liebsten: ${kuerzen(l.rufWunsch.zeit, 40)}`, dazu, frueheresNein(l, heute));
  return teileSatz("Du wolltest selbst anrufen", berlinTag(l.eingangAm) && `gemeldet ${vergangenMitUhr(l.eingangAm, heute)}`, dazu);
}

// ── DRAN ODER NICHT ──────────────────────────────────────────────────────────────────────────────────────────
/**
 * „dran“ steuert die Reihe zum Anrufen: Nur solche Leads öffnet „Nächster“. In den Gruppen zum Nachsehen (Klient, gesperrt, kein
 * Interesse …) ist nie jemand dran — so kann eine Reihe, die nur auf „dran“ schaut, keinen Gesperrten wählen.
 */
function dranBestimmen(l: DialerLage, gruppe: DialerGruppe, jetzt: Date, heute: string): { dran: boolean; wiederAm: string | null } {
  if (!istAnrufbar(gruppe)) return { dran: false, wiederAm: null };
  // Mit ihm ist gesprochen, nur das Ergebnis fehlt: Er kommt nicht noch einmal an die Reihe, solange Justin es nicht eingetragen hat (das Gespräch
  // steht oben unter „wartet auf dich“). Schreibt er danach, zählt die Nachricht.
  if (offenesGespraech(l) && !l.nachrichtOffen && !l.rufWunsch) return { dran: false, wiederAm: null };
  const wieder = (tag: string, uhr: string | null): string => {
    const n = startTageZwischen(heute, tag);
    return `Wieder dran ${n === 0 ? "heute" : n === 1 ? "morgen" : `am ${mitWochentag(tag, heute)}`}${uhr ? ` um ${uhr}` : ""}`;
  };
  const rueckruf = rueckrufLage(l);
  if (gruppe === "rueckruf") {
    if (l.nachrichtOffen || l.rufWunsch || l.selbstVorgemerkt) return { dran: true, wiederAm: null };
    // Zugesagt ist 16:00, nicht 10:00: Bis kurz vorher überspringt ihn die Reihe.
    const zuFrueh = !!rueckruf && rueckruf.ms !== null && rueckruf.ms - jetzt.getTime() > DIALER_RUECKRUF_VORLAUF_MIN * 60_000;
    return zuFrueh ? { dran: false, wiederAm: wieder(heute, rueckruf!.uhr) } : { dran: true, wiederAm: null };
  }
  // Ein zugesagter Rückruf geht vor der Wiedervorlage: Er ist ein Versprechen, sie nur unsere eigene Merkhilfe.
  if (rueckruf && rueckruf.tag > heute) return { dran: false, wiederAm: wieder(rueckruf.tag, rueckruf.uhr) };
  const spaeter = l.wiedervorlage && ISO_TAG.test(l.wiedervorlage) && l.wiedervorlage > heute ? l.wiedervorlage : null;
  const heuteAngerufen = !!l.letzterAnruf && berlinTag(l.letzterAnruf.am) === heute;
  if (!spaeter && !heuteAngerufen) return { dran: true, wiederAm: null };
  return { dran: false, wiederAm: wieder(spaeter ?? startTagPlus(heute, 1), null) };
}

// ── DER RANG INNERHALB DER GRUPPE (kleiner = weiter oben) ────────────────────────────────────────────────────
/** Abstand zwischen zwei Blöcken einer Gruppe — größer als jeder Zeitpunkt in Millisekunden. */
const BLOCK = 1e14;

function rangBestimmen(l: DialerLage, gruppe: DialerGruppe, jetzt: Date, heute: string): number {
  const neuesteZuerst = (...roh: (string | null | undefined)[]): number => -Math.max(0, ...roh.map((x) => zeitMs(x) ?? 0));
  switch (gruppe) {
    case "rueckruf": {
      const r = rueckrufLage(l);
      const heuteMitUhr = !!r && r.tag === heute && r.ms !== null;
      const zuFrueh = heuteMitUhr && r!.ms! - jetzt.getTime() > DIALER_RUECKRUF_VORLAUF_MIN * 60_000;
      // Zuerst die Zusage von heute, deren Zeit da ist; dann, was zuletzt hereinkam; am Ende, was erst später am Tag dran ist.
      if (heuteMitUhr && !zuFrueh) return r!.ms! - BLOCK;
      if (zuFrueh && !l.nachrichtOffen && !l.rufWunsch && !l.selbstVorgemerkt) return BLOCK + r!.ms!;
      const faelligSeit = r && r.tag <= heute ? r.ms ?? tagMitte(r.tag) : 0;
      return -Math.max(faelligSeit, zeitMs(l.nachrichtOffen?.am) ?? 0, zeitMs(l.rufWunsch?.am) ?? 0, l.selbstVorgemerkt ? zeitMs(l.eingangAm) ?? 0 : 0);
    }
    case "neu": case "pruefung": return neuesteZuerst(l.eingangAm);
    case "angebot": {
      const gueltig = l.angebote.filter((a) => angebotGueltig(a, heute));
      const erstes = gueltig.map(ablauf).sort()[0] ?? "9999-12-31";
      const ende = erstes === "9999-12-31" ? BLOCK / 2 : tagMitte(erstes);
      return (gueltig.some((a) => frischGeoeffnet(a, jetzt)) ? 0 : BLOCK) + ende;
    }
    case "abgelaufen": {
      const a = zuletztAbgelaufen(l, heute);
      return (a && frischGeoeffnet(a, jetzt) ? 0 : BLOCK) - (a?.gueltigBis ? tagMitte(a.gueltigBis) : 0);
    }
    case "geplatzt": return neuesteZuerst(l.termin?.beginn);
    case "interesse": return neuesteZuerst(l.termin?.beginn, l.letzterAnruf?.am, l.ohneErgebnis?.am);
    // Wenige Versuche zuerst; bei gleich vielen der, der am längsten nichts von uns gehört hat (wie in der Vertriebs-Ansicht).
    case "nicht_erreicht": return Math.min(500, Math.max(0, l.anrufe)) * 1e13 + (zeitMs(l.letzterAnruf?.am) ?? 0);
    case "termin": return zeitMs(l.termin?.beginn) ?? 0;
    case "eingereicht": return neuesteZuerst(neuestes(l.angebote)?.erstelltAm);
    case "abgelehnt": return neuesteZuerst(l.letztesKeinInteresseAm);
    default: return neuesteZuerst(l.letzterAnruf?.am, l.eingangAm);
  }
}

/**
 * Wo steht dieser Lead? `jetzt` = der Augenblick, `heute` = der Berliner Kalendertag dazu (JJJJ-MM-TT).
 * Lückenlos: Jede Lage ergibt genau eine Gruppe, einen Satz und einen Platz in der Reihe. Rein.
 */
export function dialerEinordnen(lage: DialerLage, jetzt: Date, heute: string): DialerUrteil {
  const gruppe = gruppeBestimmen(lage, jetzt, heute);
  // Nur hier: Wer ein Angebot oder einen Termin hatte, ist auch nach sieben Versuchen einen Anruf wert.
  const ruht = gruppe === "nicht_erreicht" && !lage.jeErreicht && lage.anrufe >= DIALER_VERSUCHE_RUHT;
  const dran = dranBestimmen(lage, gruppe, jetzt, heute);
  const offen = istAnrufbar(gruppe) ? offenesGespraech(lage) : null;
  const sonst = teileSatz(standBauen(lage, gruppe, ruht, jetzt, heute), MIT_PRUEFUNG.includes(gruppe) && pruefungKurz(lage.pruefung));
  const ohneErgebnis = offen ? `${gross(vergangenMitUhr(offen.am, heute))} angerufen, Ergebnis fehlt` : "";
  const rueckruf = gruppe === "rueckruf" && dran.dran ? rueckrufLage(lage) : null;
  return {
    gruppe,
    // Unter „Interesse“ wäre der übliche Satz dazu nur geraten — dort genügt, dass gesprochen wurde.
    stand: !ohneErgebnis ? sonst : gruppe === "interesse" && !lage.jeInteresse && !lage.jeErreicht ? ohneErgebnis : `${ohneErgebnis} · ${sonst}`,
    ...dran,
    rang: rangBestimmen(lage, gruppe, jetzt, heute),
    ruht,
    faelligUm: rueckruf?.ms != null ? new Date(rueckruf.ms).toISOString() : null,
  };
}

/**
 * Die Reihe: Gruppen in der Reihenfolge von DIALER_GRUPPEN, darin der Rang, Ruhende am Ende ihrer Gruppe. Bei Gleichstand der neuere
 * Eingang, dann der Schlüssel — so springt beim Nachladen nichts. Die Eingabe bleibt unverändert. Rein.
 */
export function dialerSortieren<Z extends Pick<DialerZeile, "key" | "gruppe" | "rang" | "ruht" | "eingangAm">>(zeilen: readonly Z[]): Z[] {
  const platz = (z: Z): number => gruppenPlatz.get(z.gruppe) ?? DIALER_GRUPPEN.length;
  return [...zeilen].sort((a, b) => platz(a) - platz(b)
    || Number(a.ruht) - Number(b.ruht)
    || a.rang - b.rang
    || (zeitMs(b.eingangAm) ?? 0) - (zeitMs(a.eingangAm) ?? 0)
    || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

/** Die Zahlen am Gruppen-Filter — alle fünfzehn, auch die leeren. Die Summe ist immer die Zahl der Zeilen. Rein. */
export function dialerGruppenZaehlen(zeilen: readonly Pick<DialerZeile, "gruppe" | "dran">[]): DialerListe["gruppen"] {
  return DIALER_GRUPPEN.map((g) => {
    const meine = zeilen.filter((z) => z.gruppe === g.key);
    return { ...g, anzahl: meine.length, dran: meine.filter((z) => z.dran).length };
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// DER ERSTE SATZ AM TELEFON
// ═══════════════════════════════════════════════════════════════════════════
/** Antworten, die allein nichts sagen („Beides“, „Noch offen …“) — vorgelesen klängen sie leer. */
const LEERE_ANTWORT = /^(beides|noch offen|etwas anderes|sp[äa]ter|keine angabe|ich informiere mich)/i;

/** Was er im Formular gewählt hat, als Satzteil: „ und als Vorhaben „…“ angegeben“. Leer, wenn nichts davon trägt. */
function vorhabenTeil(antworten: readonly { frage: string; antwort: string }[]): string {
  const taugt = antworten.filter((a) => a.antwort?.trim() && !LEERE_ANTWORT.test(a.antwort.trim()));
  const rahmen = (f: string): boolean => /kapitalrahmen/i.test(f);
  const finde = (p: (frage: string) => boolean) => taugt.find((a) => p(a.frage ?? ""));
  const vorhaben = finde((f) => !rahmen(f) && /\bplanen\b|wof[üu]r|vorhaben|\bziel\b/i.test(f));
  const treffer: [string, { frage: string; antwort: string } | undefined][] = [
    ["als Vorhaben", vorhaben], ["als Kapitalrahmen", finde(rahmen)], ["als Start", finde((f) => /\bstarten\b|gründen/i.test(f))],
  ];
  const [was, a] = treffer.find((x) => x[1]) ?? ["", undefined];
  if (a) return ` und ${was} „${kuerzen(a.antwort, 80)}“ angegeben`;
  const rest = taugt[0];
  return rest?.frage?.trim() ? ` und bei „${kuerzen(rest.frage, 80)}“ „${kuerzen(rest.antwort, 80)}“ angegeben` : "";
}

/**
 * EIN Satz für den Einstieg — nur, was belegt ist, so formuliert, dass man ihn vorlesen kann. Zwei Dinge stehen hier nie: dass wir sehen, wann
 * er sein Angebot geöffnet hat (das wirkt überwacht), und ein Vorwurf („Sie haben den Termin verpasst“).
 *
 * Bei Gruppen zum Nachsehen ist der Satz ein Hinweis an Justin statt einer Begrüßung. `heute` ist freiwillig: mit ihm heißt es „gestern“,
 * ohne ihn steht das Datum da. Rein.
 */
export function dialerEinstieg(ein: { lage: DialerLage; urteil: DialerUrteil; name: string | null; antworten: { frage: string; antwort: string }[]; heute?: string }): string {
  const { lage: l, urteil } = ein;
  const heute = ein.heute && ISO_TAG.test(ein.heute) ? ein.heute : null;
  // Platzhalter und Nummern im Namensfeld nicht vorlesen („Mia Muster (Firma noch offen)“, „+49 …“).
  const name = String(ein.name ?? "").replace(/\(.*?\)/g, " ").replace(/\s+/g, " ").trim();
  const anrede = name && name.length <= 60 && !/[\d@/]/.test(name) ? `Guten Tag ${name}` : "Guten Tag";
  const tagWort = (roh: string | null | undefined): string => {
    const tag = berlinTag(roh);
    if (!tag) return "";
    const n = heute ? startTageZwischen(tag, heute) : null;
    return n === 0 ? "heute" : n === 1 ? "gestern" : `am ${tag.slice(8, 10)}.${tag.slice(5, 7)}.`;
  };
  const fuerTag = (roh: string | null | undefined): string => tagWort(roh).replace(/^am /, "den ");
  const mitUhr = (roh: string): string => (ISO_TAG.test(roh) ? "" : ` um ${uhrzeit(roh)} Uhr`);
  const gemeldet = tagWort(l.eingangAm) ? `Sie haben sich ${tagWort(l.eingangAm)} bei uns gemeldet` : "Sie haben sich bei uns gemeldet";
  const mitVorhaben = `${gemeldet}${vorhabenTeil(ein.antworten ?? [])}`;
  const sage = (satz: string): string => `${anrede}, ${satz.trim().replace(/[.\s]+$/, "")}.`;
  const v = letzterVersuch(l);

  switch (urteil.gruppe) {
    case "rueckruf": {
      const n = l.nachrichtOffen;
      if (n) return sage(`Sie haben uns ${tagWort(n.am)} ${n.kanal === "whatsapp" ? "per WhatsApp" : "per Mail"} geschrieben, und ich melde mich jetzt direkt`);
      const r = rueckrufLage(l);
      if (r) return sage(`wir hatten für ${fuerTag(l.rueckrufUm ?? r.tag)}${r.uhr ? ` um ${r.uhr} Uhr` : ""} einen Rückruf vereinbart`);
      if (l.rufWunsch) return sage(`Sie haben${tagWort(l.rufWunsch.am) ? ` ${tagWort(l.rufWunsch.am)}` : ""} um einen Anruf gebeten, und ich helfe Ihnen jetzt gern direkt weiter`);
      return sage(mitVorhaben);
    }
    case "neu": return sage(mitVorhaben);
    case "angebot": {
      const a = neuestes(l.angebote.filter((x) => x.status === "offen"));
      const seit = tagWort(a?.erstelltAm), bis = a?.gueltigBis ? `${a.gueltigBis.slice(8, 10)}.${a.gueltigBis.slice(5, 7)}.` : "";
      return sage(`Ihr Angebot liegt ${seit ? `seit ${seit.replace(/^am /, "dem ")} ` : ""}bei Ihnen${bis ? ` und gilt noch bis ${heute && a?.gueltigBis === heute ? "heute" : `zum ${bis}`}` : ""}`);
    }
    case "abgelaufen": {
      const a = l.angebote.filter((x) => x.status === "abgelaufen" || x.status === "offen").sort((x, y) => (y.gueltigBis ?? "").localeCompare(x.gueltigBis ?? ""))[0];
      return sage(a?.gueltigBis ? `Ihr Angebot war bis zum ${a.gueltigBis.slice(8, 10)}.${a.gueltigBis.slice(5, 7)}. gültig, und ich rufe an, um den nächsten Schritt mit Ihnen zu klären` : "ich rufe wegen Ihres Angebots an");
    }
    case "geplatzt": {
      const beginn = l.termin?.beginn ?? "";
      if (l.termin?.status === "gebucht") return sage(`für ${fuerTag(beginn)}${mitUhr(beginn)} war unser Gespräch eingetragen`);
      if (l.termin?.status === "abgesagt") return sage(`unser Gespräch ${tagWort(beginn)}${mitUhr(beginn)} wurde abgesagt, darum melde ich mich jetzt direkt`);
      return sage(`unser Gespräch ${tagWort(beginn)}${mitUhr(beginn)} kam nicht zustande, darum melde ich mich jetzt direkt`);
    }
    case "interesse": {
      if (l.termin?.status === "erledigt") return sage(`wir haben ${tagWort(l.termin.beginn)} miteinander gesprochen, und daran möchte ich anknüpfen`);
      if (v?.ergebnis.startsWith("erreicht")) return sage(`wir haben ${tagWort(v.am)} miteinander telefoniert, und daran möchte ich anknüpfen`);
      return sage("wir haben schon miteinander gesprochen, und daran möchte ich anknüpfen");
    }
    case "nicht_erreicht": return l.jeErreicht ? sage("wir haben schon einmal miteinander telefoniert") : sage(`${mitVorhaben}, und am Telefon haben wir uns bisher nicht erreicht`);
    case "pruefung": return l.pruefung?.vorbereitung ? "Kein Anruf nötig: Seine Prüfung wird gerade vorbereitet und kommt per E-Mail."
      : "Kein Anruf nötig: E-Mail und WhatsApp führen ihn durch die Prüfung. Rufst du trotzdem an, frag ihn, wo er Hilfe braucht.";
    case "eingereicht": return "Hat unterschrieben: Die Annahme liegt bei dir.";
    case "termin": return sage(`unser Gespräch ist für ${fuerTag(l.termin?.beginn)}${mitUhr(l.termin?.beginn ?? "")} eingetragen`);
    case "schriftlich": return `Bitte schreiben statt anrufen: Er hat ${l.wunschweg === "whatsapp" ? "WhatsApp" : "E-Mail"} gewählt.`;
    case "kunde": return "Schon Klient: kein Verkaufsgespräch.";
    case "abgelehnt": return "Hat kein Interesse gezeigt: nur anrufen, wenn es etwas Neues gibt.";
    case "falsche_nummer": return "Die Nummer stimmt nicht: bitte erst eine richtige suchen.";
    case "gesperrt": return "Bitte nicht anrufen.";
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// NACH DEM GESPRÄCH
// ═══════════════════════════════════════════════════════════════════════════
export interface DialerErgebnisPlan {
  /**
   * Die Seite fragt gleich „Wann wieder?“, weil der nächste Schritt noch offen ist. Kein Zwang: Ohne Antwort gilt die Standard-Wiedervorlage —
   * Justin muss nie auf ein Feld warten.
   */
  rueckrufNoetig: boolean;
  /** In so vielen Tagen kommt der Lead ohne eigenen Rückruf wieder. null = es wird keine Wiedervorlage gesetzt. */
  standardWiedervorlageTage: number | null;
}

/**
 * Was folgt aus einem Ergebnis? Die Tage sind dieselben, die firmaAnrufSpeichern (server/routes/fiaon-firmen.ts) selbst setzt — hier stehen sie, damit
 * die Seite sie vorher nennen kann. Karten auf Termin/Antrag/Kunde bekommen nur eine Notiz und deshalb keinen Tag. Für ein Angebot ohne Karte
 * gelten dieselben Tage; dort rechnet sie die Liste aus dem letzten Anruf. Rein.
 */
export function dialerErgebnisPlan(lage: DialerLage, ergebnis: DialerErgebnis): DialerErgebnisPlan {
  const status = String(lage.status ?? "").trim().toLowerCase();
  const tage = ergebnis === "nicht_erreicht" ? 2 : ergebnis === "mailbox" || ergebnis === "erreicht_interesse" ? 1 : null;
  const beiUns = lage.angebote.some((a) => a.status === "eingereicht" || a.status === "angenommen");
  return {
    rueckrufNoetig: ergebnis === "erreicht_interesse" && !beiUns && !lage.hatAuftrag,
    standardWiedervorlageTage: NUR_NOTIZ_STATUS.includes(status) ? null : tage,
  };
}

/**
 * Prüft einen Rückruf aus dem Formular oder aus dem Gespräch. Der Tag nach derselben Regel wie im Office (rueckrufLesen: ab heute, höchstens
 * 120 Tage, kein 31.02.); die Uhrzeit muss zwischen 08:00 und 20:00 liegen und wird auf die halbe Stunde ABgerundet: „viertel nach drei“ heißt
 * 15:00, nie 15:30 — lieber ein paar Minuten zu früh als nach der vereinbarten Zeit. Was genannt war, steht dann in `genannt`. „14“, „14.30“ und
 * „14:30 Uhr“ gelten. `heute` ist der Berliner Kalendertag; mit `jetzt` dazu fällt auch eine Uhrzeit heraus, die heute schon vorbei ist. Rein.
 */
export function dialerRueckrufPruefen(tag: unknown, zeit: unknown, heute: string, jetzt?: Date): { ok: boolean; tag?: string; zeit?: string | null; genannt?: string; fehler?: string } {
  const zeitRoh = String(zeit ?? "").trim();
  let uhr = "", genannt = "";
  if (zeitRoh) {
    const m = /^(\d{1,2})(?:[:.](\d{2}))?(?::\d{2})?\s*(?:uhr|h)?$/i.exec(zeitRoh);
    const minuten = m ? Number(m[1]) * 60 + Number(m[2] ?? 0) : NaN;
    if (!m || Number(m[2] ?? 0) > 59 || minuten >= 24 * 60) return { ok: false, fehler: "Die Uhrzeit für den Rückruf ist ungültig — bitte neu wählen." };
    const rund = Math.floor(minuten / 30) * 30;
    uhr = `${String(Math.floor(rund / 60)).padStart(2, "0")}:${rund % 60 ? "30" : "00"}`;
    if (rund !== minuten) genannt = `${String(Math.floor(minuten / 60)).padStart(2, "0")}:${String(minuten % 60).padStart(2, "0")}`;
    if (!RUECKRUF_ZEITEN.includes(uhr)) return { ok: false, fehler: `Ein Rückruf geht nur zwischen ${RUECKRUF_ZEITEN[0]} und ${RUECKRUF_ZEITEN[RUECKRUF_ZEITEN.length - 1]} Uhr.` };
  }
  const r = rueckrufLesen(tag, uhr, heute);
  if (r.fehler) return { ok: false, fehler: r.fehler };
  if (!r.tag) return { ok: false, fehler: "Bitte den Tag für den Rückruf wählen." };
  if (r.zeit && jetzt && r.tag === heute && r.zeit <= uhrzeit(jetzt)) return { ok: false, fehler: "Diese Uhrzeit ist heute schon vorbei — bitte eine spätere wählen." };
  return { ok: true, tag: r.tag, zeit: r.zeit, ...(genannt ? { genannt } : {}) };
}

/** Sonntag oder Feiertag (Deutschland und das Land des Leads)? Dann fragt die Seite nach, und die KI trägt nichts allein ein. Rein. */
export function dialerRuhetag(tag: string, land?: string | null): "Sonntag" | "Feiertag" | null {
  if (!ISO_TAG.test(tag)) return null;
  if (istFeiertag("DE", tag) || ((land === "AT" || land === "CH") && istFeiertag(land, tag))) return "Feiertag";
  return tagUtc(tag).getUTCDay() === 0 ? "Sonntag" : null;
}

/**
 * Ist es beim Lead gerade Nacht? `ortMinuten` = seine Uhrzeit in Minuten seit Mitternacht. Zurück kommt, in wie vielen Minuten es dort acht Uhr ist
 * (null = es ist Tag). Rein.
 */
export function dialerNachtRest(ortMinuten: number): number | null {
  const ab = DIALER_TAG_AB_STD * 60, bis = DIALER_TAG_BIS_STD * 60;
  return ortMinuten >= ab && ortMinuten < bis ? null : (ab - ortMinuten + 1440) % 1440;
}
