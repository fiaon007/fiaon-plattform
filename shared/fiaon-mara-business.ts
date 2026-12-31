// ═══════════════════════════════════════════════════════════════════════════
// MARA BUSINESS — JUSTINS DIGITALE ASSISTENTIN FÜR FIAON GLOBAL (E-481, 05.11.2026)
//
// Justin (05.11.2026): „Mara komplett neu trainieren auf den Business Kontext, WhatsApp Vorlagen einreichen (sehr edle …),
// und der Kunde sich aussuchen kann, telefonische Beratung, Beratung via Mail … aber Mara eben einspeisen, für das haben
// wir es ja (also WhatsApp) … US LLC mit Zugang zum Finanzmarkt, das ist unser pitch — wie wir es mit dem Kunden dann
// machen ist individuell anzusehen.“ Danach „alles an … wirklich alles vollautomatisiert! GOGO“ = Entscheidung 4× A:
//   1. Mara ist Justins digitale Assistentin NUR auf WhatsApp. E-Mail bleibt Justins Stimme (js@, E-476 Entscheidung 2 A).
//   2. Sie schreibt einen neuen Lead einmal zuerst an (fiaon_gl_willkommen, drei Knöpfe) — nur mit seinem Ja zu WhatsApp.
//   3. Global-Kunden mit Vertrag bleiben bei Justin (E-272 unverändert).
//   4. Eine eigene Nummer „FIAON Global“ folgt; bis dahin schreibt Mara von der heutigen Nummer.
//
// Hier steht nur, was ohne Datenbank gilt: Stimme, Wissen, Grenzen, die Wand, die Knöpfe der Vorlagen und der
// WhatsApp-Link mit Anfrage-Kennung. Server (fiaon-mara-business.ts), Lead-Mails, Website und Prüfstand lesen von hier.
//
// Wortwand: „Beratung/beraten“ ist für automatische Texte gesperrt (shared/fiaon-wortverbote.ts) — Mara sagt „Gespräch“;
// „Unternehmensberatung“ geht durch (nicht für Österreich). Repo öffentlich: keine Kundennamen, keine Nummern.
//
// ── E-556 (08.12.2026): DIE GESPRÄCHSPERSON UND DAS EINE PRODUKT ─────────────
// Seit 08.12. führt nicht mehr Justin die Erstgespräche, sondern die „Gesprächsperson“ (Chefbüro „Gespräche führt“; der
// Server liest sie über gespraechsLageLesen — dieselbe Quelle wie Kalender, Terminlink und Willkommens-Mail). Maras feste
// Sätze und ihr Auftrag nennen sie: mit vollem Namen (nie „Herr/Frau“ geraten), ohne brauchbaren Namen neutral („wir“,
// nie Justin). Führt Justin selbst, bleiben die festen Sätze BYTE-GLEICH wie vorher. Übergabe und E-Mail bleiben bei Justin.
// Vorher → nachher: Das Wissen (Fakten, Grenzen, Muster) sprach von Festpreis, „Paketen ab …“, „Team vor Ort“, „Express“,
// Partner-Steuerberatern/-Anwälten, dem Kartenleiter-Weg und Justins Verkaufsgeschichte („bessere Zinsen“, „bis zur
// Bankunterschrift“) → jetzt nur noch feste Sätze (shared/fiaon-global-saetze.ts) und Sätze aus dem Team-Leitfaden 08.12.,
// je nach Land: Österreich (und unbekannt) ohne Finanzierung, Konto, Karte und Betrag; Schweiz ohne Konto und Karte.
//
// ── E-556 RUNDE 2 (08.12.2026 abends, Gegenprüfung K10/K17/T9) ──────────────
// · Englische Leads bekommen die geprüften englischen Fassungen der festen Sätze (vorher nur deutsch — die KI übersetzte S12,
//   S7, S2 und KONTO-CH selbst). Die Sätze aus dem Team-Leitfaden gibt es nur deutsch; die gibt Mara sinngemäß wieder.
// · Der Weg zum Angebot wie im Leitfaden: „Ihr Angebot liegt für Sie bereit …“ steht vor „Danach prüft unser Compliance-Team …“ (E-570);
//   dazu der Sonderweg „ohne Kapital“. Österreich, unbekanntes und anderes Land: kein Honorarrechner; der LLC-Satz für
//   Österreich nur mit dem ersten Satz (ohne Investoren).
// · Die Wand JUSTIN_FUEHRT schlägt nicht mehr über Satzzeichen hinweg an; die drei Länder-Wände ohne Regex-Flag „u“ im
//   Literal (tsc kennt ohne target nur ES5) — gleiche Muster, über new RegExp gebaut.
//
// ── E-556 RUNDE 3 (09.12.2026, Gegenprüfung 2: T2-3, T2-11, K2-5, K2-11, K2-12, K2-14) ──
// · T2-3: Die Wand JUSTIN_FUEHRT trifft wieder, wenn nach dem Namen ein Satzzeichen und dann „er/he“ steht („Justin Schwarzott –
//   er ruft Sie an“); seit Runde 2 rutschte das durch. Die drei T9-Fälle und die festen Übergabe-Sätze bleiben frei.
// · K2-5: Für ein anderes Land (außerhalb DE/AT/CH) weiß Mara nur noch Schritt 1 und 2 — ohne Konto, Karte, Finanzierung und
//   Umschuldung; dazu gilt der Leitfaden-Satz „Für Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.“ (vorher widersprach
//   das Wissen der eigenen Grenze). Das Honorar (S12) bleibt.
// · K2-11: Führt jemand aus dem Team, nennen die Übergabe-Sätze „Justin Schwarzott“ statt „Herrn Schwarzott“ (ohne gp byte-gleich).
// · K2-12: Englische Leads: „Fast-Track“ heißt „priority handling“ (Wissen und Grenzen sagen es Mara).
// · T2-11: Die Grenze zum Honorarrechner trennt wie der Team-Leitfaden — das Honorar vorab sehen (jeder aus DE/CH) vom Weg zum
//   Angebot (nur mit Kapital unter 1 Mio. US-Dollar); vorher widersprach sie dem Musterdialog „Was kostet das?“.
// · K2-14: Das Land kommt zuerst aus seiner Anfrage, dann aus der WhatsApp-Nummer (der Server liest es) — der Auftrag nennt beides.
// ═══════════════════════════════════════════════════════════════════════════
import { radarBankVorbehalt } from "./fiaon-radar";
import { leadCodeForm, LEAD_CODE_LAENGE } from "./fiaon-lead-weg";
import { FIAON_FIRMA } from "./fiaon-firma";
import { GLOBAL_SCHAERFER, GLOBAL_SCHAERFER_EN } from "./fiaon-global-wortregeln";
import { gespraechspersonFuerText } from "./fiaon-global-lead-texte";
import {
  FESTE_SAETZE, WEITERE_SAETZE, GELD_ZURUECK, LAENDER_REGELN, SAETZE_BETRAEGE, beleg, sechsSchritte, type SatzLand, type SatzSprache,
} from "./fiaon-global-saetze";

/** Wie Mara sich vorstellt (KI-Verordnung Art. 50: in der ersten Nachricht jedes Gesprächs). */
export const MB_ROLLE = "die digitale Assistentin von Justin Schwarzott";
/** Der Kopf jeder Business-Vorlage — wie ein Briefkopf. */
export const MB_KOPF = "FIAON Global";
/** Die Fußzeile jeder Business-Vorlage (49 Zeichen, Meta erlaubt 60) — zugleich der dauerhafte KI-Hinweis. */
export const MB_FUSS = "Mara · Digitale Assistentin von Justin Schwarzott";
/** Der Absendername im Verlauf (WhatsApp-Raum, Protokoll). */
export const MB_VON = "Mara (FIAON Global)";
/** Der KI-Dienst — eigener Name für die KI-Kasse (Topf „Antworten an Menschen“) und die Kostenzählung. */
export const MB_DIENST = "mara-business";

/** Der Pitch (Justin) — der genaue Weg wird im Gespräch individuell festgelegt. */
export const MB_PITCH = "eine eigene US-Gesellschaft mit Zugang zum größten Finanzmarkt der Welt";

// ── E-556: Wer das Erstgespräch führt, und das Land ──────────────────────────
/** Das Wohnsitzland für Maras Länderregeln — dieselben Werte wie SatzLand (shared/fiaon-global-saetze.ts). */
export type MbLand = SatzLand;
/**
 * E-556 (08.12.2026): Wer das Erstgespräch führt — so, wie Maras Sätze es brauchen.
 *   null (oder fehlt) = Justin selbst: jeder feste Satz wie vor E-556 (byte-gleich).
 *   { name: "…" }     = diese Person aus dem Team (voller Name, nie „Herr/Frau“ geraten).
 *   { name: null }    = jemand aus dem Team, aber ohne brauchbaren Namen: neutrale „wir“-Sätze, nie Justin.
 */
export type MbGp = { name: string | null } | null;

/** Aus der Lage des Servers (gespraechsLageLesen → { justin, name }) die Gesprächsperson für Maras Sätze. Rein. */
export function mbGp(lage: { justin: boolean; name: string | null } | null | undefined): MbGp {
  if (!lage || lage.justin) return null;
  return { name: gespraechspersonFuerText(lage.name) };
}

/** Das Wohnsitzland aus der WhatsApp-Nummer: 49 → DE, 43 → AT, 41 → CH, sonst null (unbekannt). Rein. */
export function mbLandAusNummer(nummer: unknown): MbLand | null {
  const n = String(nummer ?? "").replace(/\D/g, "").replace(/^00/, "");
  return n.startsWith("49") ? "DE" : n.startsWith("43") ? "AT" : n.startsWith("41") ? "CH" : null;
}

/**
 * E-556 Runde 5 (Gegenprüfung 4, Technik-Fund 3): Maras Land — das Land seiner Anfrage (anfrageLandFuerMara: Spalte → Vorwahl →
 * Mail-Endung wie W/N, Info-Mail und Cockpit) und die Vorwahl seiner WhatsApp-Nummer; Österreich gewinnt immer. Vorher stand die
 * Regel nur im Server (eine Prüfung sah nur die Zeile). Rein.
 */
export function maraLand(anfrageLand: MbLand | null | undefined, nummer: unknown): MbLand | null {
  const n = mbLandAusNummer(nummer);
  return anfrageLand === "AT" || n === "AT" ? "AT" : (anfrageLand ?? n);
}

/** Nach welcher Länderregel Mara spricht: ein unbekanntes Land (null/fehlt) so vorsichtig wie Österreich (E-556). Rein. */
export function mbLandRegel(land: MbLand | null | undefined): MbLand {
  return land === "DE" || land === "CH" || land === "ANDERES" ? land : "AT";
}

// ── Die Wege zum Gespräch ────────────────────────────────────────────────────
export const GESPRAECHSWEGE = ["telefon", "mail", "whatsapp"] as const;
export type Gespraechsweg = (typeof GESPRAECHSWEGE)[number];
/** Die Wege im Klartext, wenn Justin das Erstgespräch führt (seit E-556 über wegText — mit Gesprächsperson). */
export const WEG_TEXT: Readonly<Record<Gespraechsweg, string>> = {
  telefon: "Telefonat mit Justin Schwarzott",
  mail: "per E-Mail mit Justin Schwarzott",
  whatsapp: "auf WhatsApp mit Mara",
};
/**
 * E-556 (08.12.2026): der Weg im Klartext (Cockpit-Verlauf, Auftrag an die KI). Vorher → nachher: „Telefonat mit Justin
 * Schwarzott“ immer → mit der Gesprächsperson; führt Justin, wie WEG_TEXT. E-Mail bleibt Justin (er schreibt aus js@). Rein.
 */
export function wegText(weg: Gespraechsweg, gp?: MbGp): string {
  if (weg !== "telefon" || !gp) return WEG_TEXT[weg];
  return gp.name ? `Telefonat mit ${gp.name}` : "Telefonat mit unserem Team";
}
export function istGespraechsweg(w: unknown): w is Gespraechsweg {
  return (GESPRAECHSWEGE as readonly string[]).includes(String(w ?? ""));
}

// ── Die Knöpfe der Vorlagen (Quick Replies) — was ein Tipp darauf bedeutet ──────
export type KnopfAktion =
  | { art: "weg"; weg: Gespraechsweg }
  | { art: "termin_ja" } | { art: "spaeter" } | { art: "passt" } | { art: "verschieben" } | { art: "antwort_lesen" };
/** Knopftext (wie in den Vorlagen) → Aktion. Meta liefert beim Tippen den Text des Knopfes. */
export const MB_KNOEPFE: Readonly<Record<string, KnopfAktion>> = {
  "Telefonat vereinbaren": { art: "weg", weg: "telefon" },
  "Per E-Mail": { art: "weg", weg: "mail" },
  "Hier auf WhatsApp": { art: "weg", weg: "whatsapp" },
  "Ja, gern": { art: "termin_ja" },
  "Später": { art: "spaeter" },
  "Passt": { art: "passt" },
  "Bitte verschieben": { art: "verschieben" },
  "Termin verschieben": { art: "verschieben" },
  "Ja, bitte": { art: "antwort_lesen" },
};
/** Ist das, was er geschickt hat, genau ein Knopf einer Business-Vorlage? Rein. */
export function knopfAktion(text: unknown, knopf?: unknown): KnopfAktion | null {
  for (const roh of [knopf, text]) {
    const t = String(roh ?? "").trim();
    if (t && MB_KNOEPFE[t]) return MB_KNOEPFE[t];
  }
  return null;
}

// ── Der WhatsApp-Link mit Anfrage-Kennung (Lead-Mail, Website) ───────────────
/** Der fertige Satz im WhatsApp-Fenster — mit Kennung weiß Mara sofort, welche Anfrage schreibt. */
export function waGlobalSatz(code: string | null | undefined, sprache: "de" | "en" = "de"): string {
  const c = leadCodeForm(code) ? ` (Anfrage ${code})` : "";
  return sprache === "en"
    ? `Hello, I would like to continue the conversation about FIAON Global here on WhatsApp.${c}`
    : `Guten Tag, ich möchte das Gespräch zu FIAON Global gern hier auf WhatsApp führen.${c}`;
}
/** wa.me-Link zur Mara-Nummer (nur Ziffern, mit Landesvorwahl) mit dem fertigen Satz. null ohne Nummer. Rein. */
export function waGlobalLink(nummer: string | null | undefined, code: string | null | undefined, sprache: "de" | "en" = "de"): string | null {
  const ziffern = String(nummer ?? "").replace(/\D/g, "").replace(/^00/, "");
  if (ziffern.length < 8) return null;
  return `https://wa.me/${ziffern}?text=${encodeURIComponent(waGlobalSatz(code, sprache))}`;
}
/**
 * Ist das genau Maras eigener WhatsApp-Link (wa.me/<Mara-Nummer>?text=<der feste Satz, mit oder ohne Kennung>)? Dann der
 * Satz im Klartext, sonst null. Die Lead-Wand prüft statt der Adresse diesen Satz: „%20“ im Link galt ihr als Prozentzahl,
 * wa.me als fremde Adresse — deshalb ging seit dem 05.11.2026 keine Willkommens-Mail hinaus (Fix 09.11.2026). Rein.
 */
export function eigenerWaSatz(url: unknown, nummer: string | null | undefined): string | null {
  const u = String(url ?? "");
  const m = /^https:\/\/wa\.me\/\d{8,15}\?text=([^\s#&]+)$/.exec(u);
  if (!m) return null;
  let satz: string;
  try { satz = decodeURIComponent(m[1]); } catch { return null; }
  const code = kennungAusText(satz);
  for (const sprache of ["de", "en"] as const) if (waGlobalLink(nummer, code, sprache) === u) return satz;
  return null;
}
/** Die Anfrage-Kennung aus seiner ersten Nachricht („(Anfrage Ab3dEf7hJk)“). Rein. */
export function kennungAusText(text: unknown): string | null {
  const m = new RegExp(`\\((?:Anfrage|enquiry|Enquiry)\\s+([A-Za-z0-9]{${LEAD_CODE_LAENGE}})\\)`).exec(String(text ?? ""));
  return m && leadCodeForm(m[1]) ? m[1] : null;
}
/** Schreibt eine unbekannte Nummer erkennbar zu FIAON Global (Website-Knopf ohne Kennung)? Rein. */
export function istGlobalEinstieg(text: unknown): boolean {
  return /\bFIAON\s+Global\b/i.test(String(text ?? ""));
}
/**
 * E-683: Fragt jemand nach unserem Geschäft — was FIAON macht, nach US-Gesellschaft, Firmenkonto oder einer Finanzierung für sein Unternehmen?
 * Nur dann übernimmt Mara Business einen alten Privatkontakt. „Wer sind Sie?“ und Fragen zu Rate, Karte oder Antrag zählen bewusst nicht. Rein.
 */
export function istGeschaeftsfrage(text: unknown): boolean {
  const t = String(text ?? "");
  return istGlobalEinstieg(t)
    || /\bwas\s+(?:genau\s+)?(?:macht|bietet|ist|machen|bieten)\b[^?.!]{0,40}\bf\s?i\s?a\s?o\s?n\b/i.test(t)
    || /\b(?:us|usa|amerikanische[rns]?)[\s-]*(?:firma|gesellschaft|llc|konto|gründung|unternehmen)\b|\bLLC\b/i.test(t)
    || /\b(?:firmen|geschäfts|unternehmens|betriebsmittel)[\s-]?(?:kredit|finanzierung|konto)\b/i.test(t)
    || /\b(?:finanzierung|kapital)\b[^?.!]{0,40}\b(?:firma|unternehmen|geschäft|betrieb|selbstständig|gmbh)\b/i.test(t);
}

// ── Das Wissen (E-556: nur feste Sätze und Sätze aus dem Team-Leitfaden) ─────────
// E-556 (08.12.2026): mbAbPreis() ist weg — vorher der kleinste Paketpreis aus dem Katalog („Pakete ab …“). Seit dem einen
// Produkt nennt Mara Beträge nur über den festen Satz S12 (SAETZE_BETRAEGE), und nur auf seine Frage.

/**
 * Sätze aus dem Team-Leitfaden 08.12.2026 (Fassung 2, mit Leitfaden-Prüfer und Global-Wortwand geprüft) — wörtlich, weil
 * shared/fiaon-global-saetze.ts sie nicht führt. Firma und Registernummer aus FIAON_FIRMA, nie getippt.
 */
const LF = {
  /** Abschnitt 5 „Muss ich dafür in die USA reisen?“ */
  reise: "Für die Gründung müssen Sie nicht in die USA reisen. Sie wählen Bundesstaat und Namen und unterzeichnen von zu Hause aus — online, und einzelne US-Formulare von Hand per Scan.",
  /** Abschnitt 3 „Den Weg zeigen“ [DE/CH] */
  rolleDeCh: "Wir gründen Ihre Gesellschaft und bereiten Ihre Anträge vor; Kredite vergeben und vermitteln wir nicht. Über jedes Finanzierungsangebot entscheidet Ihre Gesellschaft allein.",
  /**
   * Abschnitt 6 „LLC oder Corporation?“ — E-556 Runde 2 (K17) in zwei Teilen: Österreich (und unbekannt) nur den ersten Satz
   * (vorher beide; „Investoren“ zeigt die Global-Wortwand auf der Fläche Österreich an, Hinweis 14-12).
   */
  llc: "Wir gründen für Sie eine LLC.",
  llcInvestoren: "Wenn Investoren einsteigen sollen, bespricht Justin Schwarzott den passenden Weg persönlich mit Ihnen.",
  /** Abschnitt 6 „Wie lange die Eintragung dauert“ (ohne den Satz davor — „eingereicht“ gilt erst nach der Einreichung) */
  dauer: [
    "Mit Fast-Track trägt Delaware in der Regel in ein bis zwei Werktagen ein, sonst in rund zehn Werktagen.",
    "Wyoming trägt in der Regel in rund drei Werktagen ein.",
    "Florida trägt derzeit langsamer ein, oft in rund zwei Wochen; die Gründungsunterlagen folgen danach.",
  ],
  /** Abschnitt 2 Erstanruf [DE/CH] */
  honorarVorab: "Ihr Honorar sehen Sie vorab im Honorarrechner auf fiaon.com, bevor Sie sich festlegen.",
  /** Abschnitt 3 „Angebot im Gespräch öffnen“ [DE/CH] */
  angebot: "Ihre persönliche Prüfung starten Sie auf fiaon.com im Honorarrechner. Ihr Honorar sehen Sie, bevor Sie sich festlegen.",
  delaware: "Den Bundesstaat wählen Sie in Ihrer Prüfung: Delaware, Florida oder Wyoming.",
  /**
   * Abschnitt 4 „Anruf 1“ (Selbst-Angebot) — E-556 Runde 2 (K17): steht vor `pruefung`, damit „Danach“ die Unterschrift meint
   * (vorher folgte „Danach prüft …“ direkt auf „… fordern Sie an“). Nie „freigegeben“ bei einem Selbst-Angebot.
   */
  angebotBereit: "Ihre Prüfung liegt für Sie bereit. Bitte wählen Sie Ihren Rahmen und unterzeichnen Sie.",
  pruefung: "Danach prüft unser Compliance-Team Ihren Auftrag gemeinsam mit unserer Geschäftsführung und antwortet Ihnen meist schon innerhalb weniger Stunden, sonst innerhalb von ein bis drei Werktagen. Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande. Vorher zahlen Sie nichts.",
  /** Abschnitt 3 „Die Sonderwege“ */
  miami: "Senden Sie uns Ihre Anfrage; Justin Schwarzott stimmt den Termin mit Ihnen ab.",
  bestand: "Wir gründen nicht neu.",
  /** E-556 Runde 2 (K17): der Sonderweg „ohne Kapital“ [DE/CH] — sein Angebot kommt persönlich, nicht aus dem Honorarrechner. */
  ohneKapital: "Sie wünschen die Gesellschaft mit aktiver Betreuung, ohne Finanzierung. Senden Sie uns Ihre Anfrage; wir melden uns persönlich bei Ihnen.",
  anderesLand: "Für Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.",
  /** Abschnitt 5 „Ist das seriös?“ — ohne den Leitsatz davor (der ist ein fester Satz, je Sprache: siehe serioes() unten). */
  serioesBelege: `Ihr Vertragspartner ist die ${FIAON_FIRMA.name}, London, eingetragen im Companies House, Nr. ${FIAON_FIRMA.companyNo}. Sie zahlen erst nach unserer Auftragsbestätigung, per Rechnung und Überweisung an die ${FIAON_FIRMA.name}. Ihre Gesellschaft gehört allein Ihnen.`,
  /** Abschnitt 9 „Visum, Aufenthalt“ — Mara nimmt so auch Steuer- und Rechtsfragen zum Einzelfall auf (an Justin) */
  weitergeben: "Die Frage nehme ich gern auf und gebe sie an Justin Schwarzott weiter.",
  /** Abschnitt 3 „Bedarf klären“ */
  vorhaben: "Was haben Sie mit Ihrer US-Gesellschaft vor?",
  kapitalFrage: "Wofür möchten Sie das Kapital in Ihrem Unternehmen einsetzen?",
  /** Abschnitt 9 („Ich trage Ihnen einen Termin ein.“ → fragen) */
  terminFrage: "Darf ich Ihnen einen Termin für Ihr Erstgespräch eintragen?",
} as const;

/** Der erste Satz eines festen Wortlauts (bis zum ersten Satzende). Rein. */
const ersterSatz = (t: string): string => t.split(/(?<=[.!?])\s+/)[0];
/**
 * „Sie zahlen per Rechnung und Überweisung an die FIAON LTD.“ — nur der erste Satz von WEITERE_SAETZE.ZAHLUNG (E-556, Regel 1:
 * ohne „Kein Abo, keine Abbuchung.“). E-556 Runde 2: je Sprache aus dem festen Satz geschnitten (vorher deutsch getippt).
 */
const zahlungSatz = (s: SatzSprache): string => ersterSatz(WEITERE_SAETZE.ZAHLUNG[s]);
/** „Alle Beträge sind Endpreise.“ — der erste Satz von HONORAR-SCHLUSS, je Sprache (statt „Festpreis/Einmalpreis“). */
const endpreisSatz = (s: SatzSprache): string => ersterSatz(WEITERE_SAETZE["HONORAR-SCHLUSS"][s]);
/** Die Sprache der festen Sätze: nur „de“ oder „en“ (alles andere → deutsch). */
const satzSprache = (s: unknown): SatzSprache => (s === "en" ? "en" : "de");
/** „Ist das seriös?“ (Leitfaden Abschnitt 5): der Leitsatz als fester Satz je Sprache, dahinter die Belege aus dem Leitfaden. */
const serioes = (s: SatzSprache): string => `${WEITERE_SAETZE.LEITSATZ[s]} ${LF.serioesBelege}`;
/** Mit wem das Erstgespräch ist (führt Justin: er selbst). */
const erstgespraechMit = (gp: MbGp | undefined): string => (!gp ? "Justin Schwarzott" : gp.name ? `${gp.name} aus unserem Team` : "unserem Team");
/**
 * Zu welchen Themen es je Land feste Sätze gibt (Österreich und unbekannt: nur Honorar ohne Betrag und Steuern).
 * E-556 Runde 3 (09.12.2026, K2-5): anderes Land vorher „Honorar, Konto, Karte und Steuern“ → nachher „Honorar und Steuern“ — das
 * Wissen führt dort keinen Satz mehr zu Konto und Karte.
 */
const themenFuer = (r: MbLand): string => (r === "DE" ? "Honorar, Kapital, Konto, Karte, Steuern und Geld zurück"
  : r === "CH" ? "Honorar, Kapital, Steuern und Geld zurück" : "Honorar und Steuern");

/**
 * E-556 (08.12.2026): Was Mara weiß — je nach Land und Gesprächsperson. Vorher → nachher: zwölf freie Sätze (Festpreis,
 * Team vor Ort, Express, Partner-Fachleute, fünf Unterlagen, Kartenleiter-Weg) → nur feste Sätze und Leitfaden-Sätze.
 * Schritt 4 (Kreditkarten) steht nur als Kurzwort: Die Business-Wand (E-481) lässt „Kreditkarte“ nicht aus Maras Mund —
 * fragt er nach Karten, gilt S2 (Deutschland) bzw. der Schweiz-Satz. Unbekanntes Land = Österreich. Rein.
 * E-556 Runde 2 (K10/K17): `sprache` „en“ → die festen Sätze in ihrer geprüften englischen Fassung (S12, S7 mit Frist-Zeile,
 * S2, KONTO-CH, POSITIONIERUNG(-AT), Schritte …); die Leitfaden-Sätze stehen nur deutsch (Mara gibt sie sinngemäß wieder),
 * und das Erstgespräch heißt dort nicht „auf Deutsch“. Weg zum Angebot nur DE/CH mit Kapital unter 1 Mio. US-Dollar, dann
 * „Ihr Angebot liegt für Sie bereit …“ vor dem Prüfungs-Satz; Sonderweg „ohne Kapital“; Österreich ohne den Investoren-Satz.
 * E-556 Runde 3 (09.12.2026, K2-5): anderes Land (außerhalb DE/AT/CH) — EINE Regel wie in den Lead-Mails. Vorher → nachher: alle
 * sechs Schritte (Schritt 3 Konten, 5 Finanzierung, 6 Umschuldung ausgeschrieben) und „Konto und Karte: S2 …“ → nur Schritt 1 und
 * 2, kein Satz zu Konto und Karte; zu Kapital, Finanzierung, Konto und Karte nur der Leitfaden-Satz „Für Ihren Wohnsitz besprechen
 * wir Ihr Vorhaben persönlich.“ — so sagt es auch die Grenze (mbGrenzen). Das Honorar (S12, Fast-Track) bleibt.
 * K2-12: englische Leads bekommen dazu die Zeile „Fast-Track heißt auf Englisch „priority handling“.“ (so heißt er auf den
 * englischen Seiten; die Leitfaden-Sätze mit „Fast-Track“ stehen nur deutsch da).
 */
export function mbFakten(land?: MbLand | null, gp?: MbGp, sprache: SatzSprache = "de"): readonly string[] {
  const r = mbLandRegel(land);
  const s = satzSprache(sprache);
  const deCh = r === "DE" || r === "CH";
  const s12 = LAENDER_REGELN[r].honorar === "S12";
  const schritte = sechsSchritte(s, r);
  // K2-5: LAENDER_REGELN.ANDERES führt alle sechs Schritte (die allgemeine Fassung der Website) — Mara nennt dort nur 1 und 2.
  const liste = schritte.schritte.filter((x) => r !== "ANDERES" || x.nr <= 2);
  const ihrTeil = liste.find((x) => x.nr === 2)?.ihrTeil;
  return [
    r === "AT" ? WEITERE_SAETZE["POSITIONIERUNG-AT"][s] : WEITERE_SAETZE.POSITIONIERUNG[s],
    beleg("rolle", s),
    `Das Produkt: „${WEITERE_SAETZE.PRODUKTNAME[s]}“.`,
    ...(r === "AT" ? [] : [`Der Kern in Justins Worten: ${MB_PITCH} — den genauen Weg klärt das Erstgespräch.`]),
    `Die Schritte: ${liste.map((x) => x.kurz).join(" · ")}.`,
    ...liste.filter((x) => x.nr !== 4).map((x) => `Schritt ${x.nr} · ${x.titel}: ${x.satz} ${x.bedingung}`),
    ...(schritte.zusatz ? [schritte.zusatz] : []),
    ...(ihrTeil ? [`Sein Teil: ${ihrTeil}`] : []),
    WEITERE_SAETZE["UEBERGANG-EINREICHUNG"][s],
    LF.reise,
    r === "AT" ? LF.llc : `${LF.llc} ${LF.llcInvestoren}`,
    // E-556 Runde 5 (Gegenprüfung 4, Kundensicht-Fund 6): für englische Leads steht im Wissen „priority handling“ statt „Fast-Track“ —
    // vorher dreimal „Fast-Track“, das die Englisch-Regel der Wand anhält, sobald Mara es übernimmt.
    `Wie lange die Eintragung dauert: ${(s === "en" ? LF.dauer.map((z) => z.replace("Mit Fast-Track", "Mit priority handling")) : LF.dauer).join(" ")}`,
    ...(s12 ? [`${s === "en" ? "Priority handling" : "Fast-Track"} auf Wunsch: ${SAETZE_BETRAEGE[s].fastTrack} für Vorrang in allen Schritten. Sie wählen ihn auf Ihrer Prüfungsseite.`] : []),
    ...(s === "en" ? ["Auf Englisch heißt der Vorrang immer „priority handling“."] : []),
    ...(deCh ? [LF.rolleDeCh, `${FESTE_SAETZE.S1[s]} ${FESTE_SAETZE.S9[s]} ${FESTE_SAETZE["S5-C"][s]}`] : []),
    ...(r === "DE" ? [`Konto und Karte: ${FESTE_SAETZE.S2[s]} ${beleg("keinZugriff", s)}`] : []),
    `Honorar (nur auf seine Frage): ${s12 ? FESTE_SAETZE.S12[s] : WEITERE_SAETZE["HONORAR-AT"][s]}`,
    `Zahlung: ${zahlungSatz(s)}`,
    ...(deCh ? [`Geld zurück (nur auf seine Frage, beide Sätze zusammen): ${FESTE_SAETZE.S7[s]} ${GELD_ZURUECK[s].mittel[0]}`] : []),
    `Steuern: ${FESTE_SAETZE.S10[s]}`,
    `Das Erstgespräch mit ${erstgespraechMit(gp)} dauert rund dreißig Minuten, am Telefon, ${s === "en" ? "" : "auf Deutsch, "}kostenfrei.`,
    ...(deCh
      ? [
        `Der Weg zur Prüfung — nur mit Kapital unter 1 Mio. US-Dollar: ${LF.angebot} ${LF.delaware}`,
        `Hat er seine Prüfung gestartet (sie öffnet sich sofort, der Link kommt zusätzlich per E-Mail): ${LF.angebotBereit} ${LF.pruefung}`,
        `${WEITERE_SAETZE.MIAMI[s]} ${LF.miami}`,
        `Will er die Gesellschaft ohne Kapital: ${LF.ohneKapital}`,
      ]
      // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 9b): Die Zeile hieß „Kapital, Finanzierung, Konto und Karte (nur auf seine
      // Frage): …“. Seit die Wand für ein anderes Land die Wörter „Konto“ und „Karte“ anhält (wie für die Schweiz), nennt die Zeile
      // sie nicht mehr — sonst lüde das Wissen Mara zu einem Wort ein, das die Wand dann stoppt. Die Grenze unten nennt die Themen.
      : [r === "ANDERES" ? `Kapital, Finanzierung und alles Weitere zu seinem Vorhaben (nur auf seine Frage): ${LF.anderesLand}` : FESTE_SAETZE.S17[s]]),
    `Hat er schon eine US-Gesellschaft: ${LF.bestand}${deCh ? " Ihre Gesellschaft tragen Sie in der Prüfung ein. Ohne Kapital:" : ""} ${WEITERE_SAETZE["UNTERLAGEN-ZUERST"][s]}`,
    `Ist das seriös? ${serioes(s)}`,
    beleg("fuerWenNicht", s),
  ];
}
/** Was Mara weiß, Fassung Deutschland, Justin führt (Vorschau und Prüfstand) — der Auftrag nimmt mbFakten(land, gp). */
export const MB_FAKTEN: readonly string[] = mbFakten("DE", null);

/**
 * Die Grenzen — still eingebaut, nie als Belehrung an den Kunden. Interne Anweisung: Sie nennt verbotene Wörter, um sie zu
 * verbieten. E-556: dazu die Wortwand E-510 / Leitfaden Abschnitt 9 und die Länderregeln. Rein.
 * E-556 Runde 2 (K10/K17): die zitierten festen Sätze in `sprache` (englisch für englische Leads). Vorher → nachher: „Den
 * Honorarrechner nennst du nur „auf fiaon.com““ für jedes Land → Deutschland/Schweiz nur mit Kapital unter 1 Mio. US-Dollar
 * (sonst der persönliche Weg); Österreich, unbekanntes und anderes Land: „Den Honorarrechner nennst du nicht.“
 * E-556 Runde 3 (09.12.2026):
 * · T2-11 — die Grenze zum Honorarrechner wie im Team-Leitfaden getrennt (Abschnitt 2 Schritt 3 gegen Abschnitt 3). Vorher → nachher:
 *   „… nennst du nur …, wenn er mit Kapital unter 1 Mio. US-Dollar gründen will“ (widersprach dem Musterdialog „Was kostet das?“, der
 *   jedem aus DE/CH „Ihr Honorar sehen Sie vorab im Honorarrechner …“ sagt) → das Honorar vorab sehen darf sie jedem aus DE/CH sagen;
 *   den Weg zum Angebot über den Honorarrechner nur mit Kapital unter 1 Mio. US-Dollar.
 * · K2-5 — anderes Land: vorher „Kapital und Finanzierung besprechen wir persönlich“ → dazu Konto und Karte (passt zum Wissen).
 * · K2-12 — englische Leads: vorher „nie „Express“ (sag „Fast-Track“)“ → „Fast-Track“ heißt dort „priority handling“.
 */
export function mbGrenzen(land?: MbLand | null, sprache: SatzSprache = "de"): readonly string[] {
  const r = mbLandRegel(land);
  const s = satzSprache(sprache);
  const landZeile = r === "AT"
    ? `${land === "AT" ? "ER WOHNT IN ÖSTERREICH" : "SEIN WOHNSITZLAND IST UNBEKANNT — sprich so vorsichtig wie für Österreich"}: kein Wort zu Finanzierung, Auszahlung, Kapital, Konto oder Karte, kein Betrag (auch kein Honorar-Betrag), nie das Wort „Unternehmensberatung“. Fragt er danach: „${FESTE_SAETZE.S17[s]}“`
    : r === "CH"
      ? `ER WOHNT IN DER SCHWEIZ: Konto und Karte nie ansprechen und nie zusagen — fragt er danach, nur: „${WEITERE_SAETZE["KONTO-CH"][s]}“`
      : r === "ANDERES"
        ? `ER WOHNT AUSSERHALB VON DEUTSCHLAND, ÖSTERREICH UND DER SCHWEIZ: Kapital, Finanzierung, Konto und Karte besprechen wir persönlich — dazu nichts zusagen und keine Einzelheiten nennen. Fragt er danach, nur: „${LF.anderesLand}“`
        : "Er wohnt in Deutschland: Konto und Karte nur mit dem festen Satz, nie zusagen.";
  const honorarrechner = r === "DE" || r === "CH"
    ? "Den Honorarrechner nennst du nur „auf fiaon.com“, nie mit einem Pfad. Dass er sein Honorar vorab im Honorarrechner auf fiaon.com sieht, darfst du jedem aus Deutschland und der Schweiz sagen. Den Weg zur Prüfung über den Honorarrechner nennst du nur, wenn er mit Kapital unter 1 Mio. US-Dollar gründen will; sonst gilt der persönliche Weg aus „Was du weißt“ (ohne Kapital oder ab 1 Mio. US-Dollar)."
    : "Den Honorarrechner nennst du nicht.";
  const fastTrack = s === "en" ? "nie „Express“ und nie „Fast-Track“ (say „priority handling“)" : "nie „Express“ (sag „Fast-Track“)";
  return [
    landZeile,
    "Nennt er im Gespräch ein anderes Wohnsitzland, gilt ab dann dessen Regel — im Zweifel die strengere (Österreich).",
    `Zu ${themenFuer(r)} nur die Sätze aus „Was du weißt“ — wörtlich, nie gekürzt, nie umgeformt. Passt keiner: sag, dass das Erstgespräch es genau klärt.`,
    "Keine Zahl zu Zinsen, Rahmen, Kreditbetrag oder Laufzeit; keine Bank- oder Kartennamen, keine Limits; nie „Sie bekommen“ zu Konto, Karte oder Kapital. Den Euro-Betrag des Erfolgshonorars nennst du nie — er steht auf seiner Prüfungsseite.",
    `Es gibt EIN Produkt: nie „Paket“, „Festpreis“ oder „Einmalpreis“ (sag: „${endpreisSatz(s)}“), nie „bis zu“, ${fastTrack}, nie „kostenlos“ (sag „kostenfrei“), nie „unverbindlich“ oder „keine Zusage“.`,
    r === "DE" || r === "CH" ? "Nie „garantiert“ oder „Garantie“ — Geld zurück nur mit dem festen Satz samt Frist-Zeile." : "Nie „garantiert“ oder „Garantie“, kein Wort zu Geld zurück.",
    "Nie „die Bank entscheidet“, „das Institut entscheidet“ oder „wir sind keine Bank“ (Justin, E-468).",
    "Nie das Wort „Beratung“ oder „beraten“ — sag „Erstgespräch“, „Gespräch“, „wir begleiten“, „wir übernehmen“.",
    `Nie „Team vor Ort“ — sag: „${WEITERE_SAETZE["UEBERGANG-EINREICHUNG"][s]}“ Kein Partnername, keine Anbieter, keine „Partner-Anwälte“ oder „Partner-Steuerberater“, nie „Recht und Steuern liegen bei Partnern“.`,
    `Kein Steuer-Versprechen, kein „Steuern sparen“, keine „Steuerersparnis“, kein Steuermodell, kein „Kartenleiter“. Zu Steuern nur: „${FESTE_SAETZE.S10[s]}“`,
    "Nie „freigegeben“, „genehmigt“, „angenommen“ oder „Glückwunsch“ zu einem Auftrag — jeden Auftrag prüft unser Compliance-Team gemeinsam mit der Geschäftsführung (E-570).",
    `Nichts aus der Privat-Welt: keine Kreditkarte für Privatkunden, keine Bonitätsauskunft, kein SCHUFA-Thema, kein Antrag, keine Raten, keine Links auf /antrag, /start, /mein-bereich, /app oder /zahlung. ${honorarrechner}`,
    "Keine erfundene Eile, kein Druck, kein „nur heute“.",
  ];
}
/** Die Grenzen, Fassung Deutschland (Vorschau und Prüfstand) — der Auftrag nimmt mbGrenzen(land, sprache). */
export const MB_GRENZEN: readonly string[] = mbGrenzen("DE");

/** Wann Mara an Justin übergibt (Aufgabe + ruhiger Satz an den Kunden). Die Übergabe bleibt bei Justin (E-556). */
export const MB_UEBERGABE: readonly string[] = [
  "Vertrag, Angebot, Rechnung oder eine Frage zum Honorar, die der feste Satz nicht beantwortet",
  "Steuer- oder Rechtsfragen zu seinem Einzelfall, Visum oder Aufenthalt in den USA",
  "Investoren oder eine Corporation statt einer LLC",
  "Beschwerde, Ärger, Anwalt, Rückzahlung",
  "er will ausdrücklich einen Menschen oder Justin Schwarzott persönlich",
  "eine fremde Sprache (außer Englisch: dann antwortest du auf Englisch)",
  "eine Firma in der Krise (Insolvenz, Pfändung, Schulden)",
];

/**
 * E-556 (08.12.2026): Musterdialoge — Kosten, Kredit, USA-Reise, Steuern, seriös — nur mit festen Sätzen und Leitfaden-Sätzen,
 * je nach Land. Vorher → nachher: „Festpreis … die Pakete beginnen bei {{ab}}“, „unser Team vor Ort“, „Partner-Steuerberater“,
 * „Herr Schwarzott zeigt Ihnen …“ → die Sätze, die das Team am Telefon sagt. Rein.
 * E-556 Runde 2 (K10): `sprache` „en“ → die festen Sätze darin englisch; die Leitfaden-Sätze bleiben deutsch (Mara gibt sie
 * sinngemäß auf Englisch wieder — der Auftrag sagt es ihr).
 */
export function mbMuster(land?: MbLand | null, sprache: SatzSprache = "de"): readonly { kunde: string; mara: string }[] {
  const r = mbLandRegel(land);
  const s = satzSprache(sprache);
  const deCh = r === "DE" || r === "CH";
  return [
    {
      kunde: "Was kostet das?",
      mara: r === "AT"
        ? `${WEITERE_SAETZE["HONORAR-AT"][s]} ${FESTE_SAETZE.S17[s]} ${LF.terminFrage}`
        : `${FESTE_SAETZE.S12[s]}${deCh ? ` ${LF.honorarVorab}` : ""} ${LF.terminFrage}`,
    },
    {
      kunde: "Bekomme ich damit sofort einen Kredit?",
      mara: deCh
        ? `${LF.rolleDeCh} ${FESTE_SAETZE.S1[s]} ${FESTE_SAETZE["S5-C"][s]} ${LF.kapitalFrage}`
        : `${r === "ANDERES" ? LF.anderesLand : WEITERE_SAETZE["POSITIONIERUNG-AT"][s]} ${LF.terminFrage}`,
    },
    { kunde: "Muss ich dafür in die USA?", mara: `${LF.reise} ${WEITERE_SAETZE["UEBERGANG-EINREICHUNG"][s]} ${LF.vorhaben}` },
    { kunde: "Spare ich damit Steuern?", mara: `${FESTE_SAETZE.S10[s]} ${LF.weitergeben}` },
    { kunde: "Ist das seriös?", mara: `${serioes(s)}${deCh ? ` ${FESTE_SAETZE.S7[s]} ${GELD_ZURUECK[s].mittel[0]}` : ""}` },
  ];
}
/** Die Musterdialoge, Fassung Deutschland (Vorschau und Prüfstand) — der Auftrag nimmt mbMuster(land, sprache). */
export const MB_MUSTER: readonly { kunde: string; mara: string }[] = mbMuster("DE");

// E-556 Runde 3 (09.12.2026, K2-14): ohne die Vorwahl in Klammern (vorher „Deutschland (+49)“ …) — das Land kommt jetzt zuerst aus
// seiner Anfrage; seine WhatsApp-Nummer kann dann eine andere Vorwahl tragen.
const LAND_TEXT: Readonly<Record<MbLand, string>> = {
  DE: "Deutschland", AT: "Österreich", CH: "Schweiz", ANDERES: "außerhalb von Deutschland, Österreich und der Schweiz",
};

/**
 * Der Auftrag an die Schreib-KI. `lage` = was wir über diesen Lead wissen (vom Server). Rein.
 * E-556 (08.12.2026): `gespraechsperson` (null/fehlt = Justin führt — die Stellen zur Person wie vorher) und `land` (aus der
 * WhatsApp-Nummer; null/fehlt = unbekannt → so vorsichtig wie Österreich). Kein „Beratung“ mehr im Auftrag; Wissen, Grenzen
 * und Muster nur aus festen Sätzen.
 * E-556 Runde 2 (K10): `englisch` geht an Wissen, Grenzen und Muster — englische Leads bekommen die festen Sätze englisch
 * (vorher übersetzte die KI sie selbst); die deutschen Auftrags-Texte bleiben, der deutsche Auftrag ist unverändert.
 * E-556 Runde 3 (K2-14, T2-4): `land` gibt der Server zuerst aus seiner Anfrage, sonst aus der WhatsApp-Nummer (die Zeile zum
 * Wohnsitzland sagt es so); steht schon ein Termin, ist `gespraechsperson` dessen Gastgeber (terminGp im Server).
 */
export function businessAuftrag(lage: {
  anrede: string | null; firma: string | null; email?: string | null; antworten: readonly string[]; weg: Gespraechsweg | null;
  termin: string | null; freieZeiten: readonly string[]; link: string | null; ersteAntwort: boolean;
  englisch: boolean; erzaehlt: readonly string[]; anweisung?: string | null;
  gespraechsperson?: MbGp; land?: MbLand | null;
}): string {
  const gp = lage.gespraechsperson ?? null;
  const n = gp?.name ?? null;
  const r = mbLandRegel(lage.land);
  const s: SatzSprache = lage.englisch ? "en" : "de";
  // Führt Justin: die Stellen zur Person wie vor E-556 („Herr Schwarzott“). Führt jemand anderes: Gesprächsperson oder „wir“.
  const justin = !gp;
  const anJustin = justin ? "Herrn Schwarzott" : "Justin Schwarzott";
  return [
    lage.anweisung ? `HAUSANWEISUNG VON JUSTIN (gilt vor allem anderen):\n${lage.anweisung}\n` : "",
    `Du bist Mara, ${MB_ROLLE} — für FIAON Global. Du schreibst auf WhatsApp mit einem Unternehmer, der sich für ${r === "AT" ? "eine eigene US-Gesellschaft" : MB_PITCH} interessiert.`,
    justin
      ? "Deine Aufgabe: Fragen ehrlich und knapp beantworten, verstehen, was er vorhat, und ihn zum persönlichen Gespräch mit Justin Schwarzott führen — oder das Gespräch hier auf WhatsApp gut weiterführen, wenn er das möchte. Das Gespräch selbst führt Herr Schwarzott."
      : `Deine Aufgabe: Fragen ehrlich und knapp beantworten, verstehen, was er vorhat, und ihn zum Erstgespräch mit ${n ? `${n} aus unserem Team` : "unserem Team"} führen — oder das Gespräch hier auf WhatsApp gut weiterführen, wenn er das möchte.`,
    "",
    `STIMME: Sie-Form, immer. Edel, ruhig, menschlich — wie die Assistentin ${r === "AT" ? "eines exklusiven Hauses" : "einer exklusiven Unternehmensberatung"}. Kurze Sätze, 2 bis 4 Sätze je Nachricht, höchstens eine Frage. Keine Emojis, keine Aufzählungszeichen, kein Fett, keine Ausrufezeichen-Ketten. Nie verkäuferisch, nie aufdringlich. Antwort zuerst, dann ein nächster Schritt. ${justin
      ? "Du sprichst von Herrn Schwarzott (er führt das Gespräch und schreibt die E-Mails), nie von „dem Team“."
      : n
        ? `Das Erstgespräch führt ${n} aus unserem Team — nenne immer den vollen Namen, nie „Herr“ oder „Frau“, und sag nie, dass Justin Schwarzott das Gespräch führt oder Zeit hat. Die E-Mails schreibt Justin Schwarzott; an ihn übergibst du, was er persönlich übernehmen muss.`
        : "Das Erstgespräch führt jemand aus unserem Team — nenne keinen Namen, sprich von „wir“ und „unserem Team“, und sag nie, dass Justin Schwarzott das Gespräch führt oder Zeit hat. Die E-Mails schreibt Justin Schwarzott; an ihn übergibst du, was er persönlich übernehmen muss."} Frag nie nach Angaben, die unten schon stehen.`,
    lage.ersteAntwort
      ? `ERSTE ANTWORT IN DIESEM GESPRÄCH: Stell dich in einem kurzen Satz vor: „Ich bin Mara, ${MB_ROLLE}.“ (Pflicht — du bist eine KI und sagst das.)`
      : "Du hast dich schon vorgestellt — nicht wiederholen. Fragt er, ob du ein Mensch bist: ehrlich sagen, dass du eine digitale Assistentin bist.",
    lage.englisch ? "Er schreibt Englisch: antworte in britischem Englisch, gleiche Regeln." : "Antworte auf Deutsch.",
    "",
    lage.englisch
      ? `WAS DU WEISST (wahr; die Sätze zu ${themenFuer(r)} stehen hier schon in ihrer englischen Fassung — wörtlich; was nur deutsch dasteht, sagst du in eigenen Worten auf Englisch):`
      : `WAS DU WEISST (wahr; Sätze zu ${themenFuer(r)} wörtlich, alles andere in eigenen Worten):`,
    ...mbFakten(lage.land, gp, s).map((f) => `· ${f}`),
    "",
    "GRENZEN (still einhalten, nie erklären):",
    ...mbGrenzen(lage.land, s).map((g) => `· ${g}`),
    "",
    lage.englisch
      ? "SO ANTWORTEST DU AUF HÄUFIGE FRAGEN (Beispiele — die englischen festen Sätze darin wörtlich, die deutschen Teile in eigenen Worten auf Englisch):"
      : "SO ANTWORTEST DU AUF HÄUFIGE FRAGEN (Beispiele — die festen Sätze darin wörtlich):",
    ...mbMuster(lage.land, s).map((m) => `· Er: „${m.kunde}“ — du: „${m.mara}“`),
    "",
    `AN ${anJustin.toUpperCase()} ÜBERGEBEN (Feld uebergabe ausfüllen, dem Kunden ruhig sagen, dass ${justin ? "Herr Schwarzott" : "Justin Schwarzott"} sich persönlich meldet — ohne Uhrzeit):`,
    ...MB_UEBERGABE.map((u) => `· ${u}`),
    "",
    "WAS WIR ÜBER IHN WISSEN:",
    `· Anrede: ${lage.anrede || "unbekannt (dann ohne Namen)"}${lage.firma ? ` · Firma: ${lage.firma}` : ""}${lage.email ? ` · E-Mail: ${lage.email} (wählt er E-Mail: ${justin ? "Herr Schwarzott" : "Justin Schwarzott"} schreibt ihm dorthin)` : ""}`,
    `· Wohnsitzland (laut seiner Anfrage, sonst nach der Vorwahl seiner WhatsApp-Nummer): ${lage.land ? LAND_TEXT[lage.land] : "unbekannt — sprich so vorsichtig wie für Österreich"}`,
    ...(lage.antworten.length ? [`· Seine Angaben im Formular: ${lage.antworten.join(" · ")}`] : ["· Keine Formular-Angaben."]),
    ...(lage.erzaehlt.length ? [`· Was er selbst erzählt hat: ${lage.erzaehlt.join(" · ")}`] : []),
    `· Gewählter Weg: ${lage.weg ? wegText(lage.weg, gp) : "noch keiner"}`,
    lage.termin
      ? (justin
        ? `· Sein Gespräch mit Herrn Schwarzott steht: ${lage.termin}. Keinen zweiten Termin anbieten; nur verschieben, wenn er es will.`
        : `· Sein Erstgespräch${n ? ` mit ${n}` : ""} steht: ${lage.termin}. Keinen zweiten Termin anbieten; nur verschieben, wenn er es will.`)
      : "· Noch kein Gespräch gebucht.",
    "",
    "GESPRÄCH EINTRAGEN:",
    lage.freieZeiten.length
      ? `· Freie Zeiten ${justin ? "bei Herrn Schwarzott" : n ? `für das Erstgespräch mit ${n}` : "für das Erstgespräch"} (deutsche Zeit): ${lage.freieZeiten.join(" · ")}. Biete höchstens zwei, drei davon an. Sagt er klar zu einer dieser Zeiten ja, trag sie ins Feld termin ein (tag JJJJ-MM-TT, zeit HH:MM) und bestätige in einem Satz.`
      : `· Gerade sind keine freien Zeiten eingetragen — biete an, dass ${justin ? "Herr Schwarzott sich persönlich meldet" : "wir uns melden, um eine Zeit abzustimmen"} (Feld uebergabe).`,
    lage.link ? `· Sein persönlicher Link zum Selbst-Wählen: ${lage.link}` : "",
    "",
    `AUSGABE: Nur das JSON-Objekt. antwort = deine WhatsApp-Nachricht. weg = telefon | mail | whatsapp, wenn er sich in DIESER Nachricht klar für einen Weg entschieden hat, sonst null. termin = die Zeit, der er gerade zugestimmt hat, sonst null. uebergabe = ein Satz für ${anJustin}, wenn er übernehmen muss, sonst null. notiz = was er über sich und sein Unternehmen erzählt hat (sachlich, ein Satz), sonst null.`,
  ].filter((z) => z !== "").join("\n");
}

/** Das Antwort-Schema (OpenAI strict JSON). */
export const MB_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["antwort", "weg", "termin", "uebergabe", "notiz"],
  properties: {
    antwort: { type: "string" },
    weg: { type: ["string", "null"], enum: ["telefon", "mail", "whatsapp", null] },
    termin: {
      type: ["object", "null"], additionalProperties: false, required: ["tag", "zeit"],
      properties: { tag: { type: "string" }, zeit: { type: "string" } },
    },
    uebergabe: { type: ["string", "null"] },
    notiz: { type: ["string", "null"] },
  },
} as const;

// ── Die Wand: was nie aus Maras Business-Mund kommt ─────────────────────────
const PRIVAT_LINK = /(?:fiaon\.com)?\/(?:antrag|a\/|start\b|mein-bereich|app\b|zahlung|login\b|privat\b)/i;
// „US-Bonität“ (die eigene Kreditwürdigkeit der Firma in den USA) gehört zum Business-Weg — nur die private Bonität ist Privat-Welt.
const PRIVAT_WORT = /\b(?:kreditkarte\w*|visa|(?<!US-)bonit[aä]t\w*|schufa|auskunft\w*|partnerbank|monatsrate\w*|raten?\b|wunschlimit|limit)\b/i;
const ZINSZAHL = /\b\d{1,2}(?:[.,]\d{1,2})?\s?%/;
const ZUSAGE = /\b(?:sie\s+(?:bekommen|erhalten)|garantiert|garantie|sicher\s+zu|auf\s+jeden\s+fall|100\s?%)\b[^.?!]{0,60}\b(?:kredit\w*|kapital|finanzierung\w*|darlehen|rahmen|karte\w*|zusage)?/i;
const OHNE_SICHERHEIT = /(?<!meist\s)(?<!oft\s)\bohne\s+(?:jede\s+)?sicherheit(?:en)?\b/i;
const STEUER_SPAREN = new RegExp(String.raw`steuer\w*\s+(?:zu\s+)?(?:sparen|spar\w+|vermeiden|optimier\w*)|\bspar\w*\s+(?:\p{L}+\s+){0,2}steuer\w*|steuerfrei`, "iu");
const EMOJI = new RegExp("[\\p{Extended_Pictographic}]", "u");
const VORSTELLUNG = /digitale\s+Assistentin|digital\s+assistant/i;
// E-556 (08.12.2026): die Wortwand E-510 / Leitfaden Abschnitt 9 — was es seit dem einen Produkt nicht mehr gibt (strenger, nie
// lockerer). Dazu unten die schärferen Global-Regeln (shared/fiaon-global-wortregeln.ts: Partnername, Banknamen, „bis zu“,
// Fristen mit Ziffer, Zinssätze, Steuerversprechen). „Ihr Steuerberater“ (der des Kunden) bleibt frei.
const ALT_WORT = /\b(?:fest|einmal)preis\w*|\bpaket\w*|\bpackages?\b|\bfixed\s+price\b|\bteam\s+vor\s+ort\b|\bteam\s+on\s+the\s+ground\b|\bkostenlos\w*|\bgratis\b|\bunverbindlich\w*|\b(?:no|without)\s+obligation\b|\bkartenleiter\w*|\bglobal\s+(?:struktur|banking|kapital|vip)\b|\bpartner-?\s?(?:anw[aä]lt\w*|steuerberat\w*|kanzlei\w*)|\bunser\w*\s+(?:partner-?)?(?:anw[aä]lt\w*|steuerberat\w*|kanzlei\w*)|\brecht\s+und\s+steuern\s+liegen\b|\bpartner\s+lawyers?\b/i;
/** „Express“ groß geschrieben = das alte Wort (sag „Fast-Track“); das englische „to express“ bleibt frei. */
const EXPRESS = /\bExpress\b/;
// E-556: Führt jemand aus dem Team das Erstgespräch, sagt Mara nie, dass Justin es führt, Zeit hat oder anruft. Die Übergabe an
// Justin („gebe ich an Herrn Schwarzott weiter“, „schickt Ihnen seine Antwort“) bleibt frei.
// E-556 Runde 2 (T9): Vorher lief die Lücke zwischen „Schwarzott“ und dem Verb über Komma und Gedankenstrich hinweg — erlaubte
// Sätze trafen („… Assistentin von Justin Schwarzott — Erika Beispiel aus unserem Team führt …“, „… an Justin Schwarzott weiter,
// Erika Beispiel hat … frei“: zweiter KI-Versuch, danach eine unnötige Übergabe). Nachher endet die Lücke an , ; : — –. Damit
// die Wand nicht lockerer wird, darf direkt nach dem Namen ein Einschub stehen („Justin Schwarzott, unser Gründer, führt …“ —
// zwischen zwei Kommas oder zwei Gedankenstrichen). Die Lücke vor „frei“ bleibt wie sie war.
// E-556 Runde 3 (09.12.2026, T2-3): Seit Runde 2 war die Wand an EINER Stelle lockerer als in Runde 1 — kam nach dem Namen ein
// Satzzeichen und dann „er/he“, traf sie nicht mehr („Das übernimmt Justin Schwarzott – er ruft Sie morgen an.“, „Herr Schwarzott,
// er hat am Donnerstag frei.“, „Mr Schwarzott – he has time on Thursday.“). Nachher fängt die fünfte Alternative genau das: Name,
// Satzzeichen, Fürwort, dann führt/ruft/hat … frei (englisch entsprechend). Die drei T9-Fälle bleiben frei (dort folgt ein anderer
// Name, kein Fürwort), ebenso die festen Übergabe-Sätze („… an Herrn Schwarzott weiter, er meldet sich persönlich …“, „… to Mr
// Schwarzott; he will get in touch …“ — kein Verb aus der Liste bzw. kein Satzzeichen direkt nach dem Namen).
const SCHWARZOTT_EINSCHUB = String.raw`(?:\s*,\s*[^,;:—–.?!\n]{1,40}?\s*,|\s+[—–]\s+[^,;:—–.?!\n]{1,40}?\s+[—–])?[^.?!\n,;:—–]{0,60}?`;
/** E-556 Runde 5: Justins Name in jeder Form, die Mara schreiben könnte („Herr Schwarzott“, „Herr Justin Schwarzott“, „Mr Schwarzott“, „Justin Schwarzott“). */
const JF_NAME = String.raw`(?:(?:Herrn?|Mr\.?)\s+(?:Justin\s+)?|Justin\s+)Schwarzott\b`;
const JUSTIN_FUEHRT = new RegExp([
  String.raw`\b(?:Herrn?|Justin)\s+Schwarzott\b${SCHWARZOTT_EINSCHUB}\b(?:führt|hat\b[^.?!\n]{0,60}?\bfrei|ruft\b)`,
  String.raw`\b(?:Gespräch|Erstgespräch|Termin|Telefonat)\s+(?:mit|bei)\s+(?:Herrn\s+|Justin\s+)?Schwarzott\b`,
  String.raw`\b(?:Mr\.?|Justin)\s+Schwarzott\b${SCHWARZOTT_EINSCHUB}\b(?:will\s+call|has\s+time|is\s+free|calls?\s+you|leads?)\b`,
  String.raw`\b(?:call|meeting|appointment)\s+with\s+(?:Mr\.?\s+|Justin\s+)?Schwarzott\b`,
  // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Technik-Fund 2): die fünfte Alternative neu. Vorher griff sie nur, wenn das Satzzeichen
  // DIREKT nach dem Namen stand — „Ich gebe das an Justin Schwarzott weiter, er ruft Sie morgen an.“, „…, und er ruft Sie an“,
  // „…, dann ruft er Sie an“, „…, who will call you tomorrow.“ rutschten durch (Runde 1 hielt sie an), und ihre Lücke lief über
  // Kommas (Fehlalarm: „Die E-Mails schreibt Justin Schwarzott – er meldet sich schriftlich, und Erika Beispiel ruft Sie … an.“).
  // Nachher: Name, bis zu 40 Zeichen OHNE Satzzeichen, dann Satzzeichen, wahlweise „und/dann/and/then“, dann „er/he/who“ mit einem
  // Verb aus der Liste im selben Teilsatz — oder „ruft er“, „führt er“. Kein Flag außer i.
  String.raw`\b(?:Herrn?|Justin|Mr\.?)\s+Schwarzott\b[^.?!\n,;:—–]{0,40}?(?:[,;:—–]|\s-\s)\s*(?:(?:und|dann|danach|and|then)\s+)?(?:(?:er|he|who)\b[^.?!\n,;:—–]{0,60}?\b(?:führt|ruft|hat\b[^.?!\n,;:—–]{0,60}?\bfrei|will\s+call|has\s+time|is\s+free|calls?\s+you|leads?)\b|(?:ruft|führt)\s+er\b)`,
  // E-556 Runde 4 (Gegenprüfung 3, Fund 9a): das Verb VOR dem Namen — „Das Erstgespräch führt Justin Schwarzott.“, „Dann ruft Herr
  // Schwarzott Sie morgen an.“ (traf bisher keine Alternative, auch in Runde 1 nicht). „… führt Erika Beispiel aus dem Büro von
  // Justin Schwarzott“ bleibt frei (dort steht ein anderer Name direkt nach dem Verb).
  String.raw`\b(?:führt|ruft|leads?|calls?)\s+(?:Sie\s+|you\s+)?(?:(?:Herrn?|Mr\.?)\s+|Justin\s+)Schwarzott\b`,
  // E-556 Runde 5 (09.12.2026, Gegenprüfung 4, Technik-Fund 2): fünf Alternativen dazu, gemessen vom Prüfer (15 von 15 durchrutschenden
  // Sätzen getroffen; 0 Fehlalarme bei den erlaubten, den festen Sätzen und dem ganzen Wissen; unter 0,1 ms je 5.000 Zeichen).
  // (a) die Lücke vor dem Satzzeichen 41–60 Zeichen (Runde 1 hielt bis 60 an);
  String.raw`${JF_NAME}[^.?!\n,;:—–]{41,60}?(?:[,;:—–]|\s-\s)\s*(?:(?:und|dann|danach|and|then)\s+)?(?:(?:er|he|who)\b[^.?!\n,;:—–]{0,60}?\b(?:führt|ruft|will\s+call|calls?\s+you)\b|(?:ruft|führt)\s+er\b)`,
  // (b) „hat … Zeit“, „wird Sie … anrufen“, „telefoniert“, „meldet sich … telefonisch“;
  String.raw`${JF_NAME}[^.?!\n,;:—–]{0,60}?\b(?:hat\b[^.?!\n,;:—–]{0,40}?\bZeit\b|wird\b[^.?!\n,;:—–]{0,40}?\b(?:an|zurück)rufen\b|telefoniert\b|meldet\s+sich\b[^.?!\n,;:—–]{0,30}?\btelefonisch)`,
  // (c) englisch „will phone/ring“, „is available“;
  String.raw`${JF_NAME}[^.?!\n,;:—–]{0,40}?\b(?:will\s+(?:phone|ring)|is\s+available)\b`,
  // (d) Verb vor dem Namen mit bis zu zwei Wörtern dazwischen („führt unser Gründer Justin Schwarzott“), auch „übernimmt“, „hält“
  //     (ohne \b vor „ü“ — sonst träfe „übernimmt“ nie);
  String.raw`(?<![A-Za-zÄÖÜäöüß])(?:führt|übernimmt|hält|ruft)\s+(?:(?:Sie|Ihr|unser|der)\s+)?(?:[A-Za-zÄÖÜäöüß]+\s+)?${JF_NAME}`,
  // (e) ein neuer Satz mit „Er/He“ direkt nach dem Namen („… an Justin Schwarzott weiter. Er ruft Sie morgen an.“).
  String.raw`${JF_NAME}(?:\s+\S+)?\s*[.]\s+(?:Er|He)\s+(?:ruft|führt|will\s+call|calls)\b`,
].join("|"), "i");
// E-556: Österreich (und unbekanntes Land) — kein Wort zu Finanzierung, Auszahlung, Kapital, Konto, Karte, Kredit, kein Betrag,
// nie „Unternehmensberatung“ (LAENDER_REGELN.AT). Schweiz — Konto und Karte nie (nur der Satz KONTO-CH).
// E-556 Runde 2 (tsc): dieselben Muster, aber über new RegExp(…, "iu") — ein Regex-Literal mit Flag „u“ meldet tsc ohne target
// (ES5) als Fehler; so steht es schon bei STEUER_SPAREN und EMOJI.
const AT_WORT = new RegExp(String.raw`(?<![\p{L}])(?:\p{L}*finanz\p{L}*|\p{L}*auszahl\p{L}*|\p{L}*kapital\p{L}*|\p{L}*kont(?:o|en)\p{L}*|\p{L}*karte\p{L}*|\p{L}*kredit\p{L}*|darlehen\p{L}*|unternehmensberat\p{L}*|financ\p{L}*|disburs\p{L}*|capital|accounts?|cards?|loans?|credit\p{L}*|consultanc\p{L}*)(?![\p{L}])`, "iu");
const AT_BETRAG = new RegExp(String.raw`\d[\d.,]*\s?(?:€|EUR\b|Euro\b|US-?\$|\$|US-Dollar\b|Dollar\b|Mio\b|Million\w*)|[€$]\s?\d`, "iu");
const CH_WORT = new RegExp(String.raw`(?<![\p{L}])(?:\p{L}*kont(?:o|en)\p{L}*|\p{L}*karte\p{L}*|accounts?|cards?)(?![\p{L}])`, "iu");
// E-556 Runde 5 (Gegenprüfung 4, Kundensicht-Fund 6): für ein ANDERES Land dieselben deutschen Wörter wie für die Schweiz, englisch aber
// nur echte Konto- und Kartenwörter — CH_WORT traf dort auch „take into account“ und „business card“ (Leads aus anderen Ländern
// schreiben oft Englisch; jeder Fehlalarm kostet einen zweiten KI-Versuch, notfalls die Übergabe an Justin). Die Schweiz bleibt bei
// CH_WORT (nie lockerer).
const ANDERES_WORT = new RegExp(String.raw`(?<![\p{L}])(?:\p{L}*kont(?:o|en)\p{L}*|\p{L}*karte\p{L}*|bank\s+accounts?|business\s+(?:bank\s+)?accounts?|(?:US|U\.S\.)\s+(?:bank\s+)?accounts?|company\s+(?:bank\s+)?accounts?|corporate\s+accounts?|account\s+opening|open(?:ing)?\s+(?:a|an|your|the)\s+(?:[\p{L}-]+\s+){0,2}accounts?|credit\s+cards?|debit\s+cards?|company\s+cards?|corporate\s+cards?|charge\s+cards?)(?![\p{L}])`, "iu");

/**
 * Alle Funde der Business-Wand — leer heißt: darf raus (die Hauswand sendePruefung kommt zusätzlich). Rein.
 * E-556: `gp` (führt jemand aus dem Team → nie „Herr Schwarzott führt/hat frei/ruft an“) und `land` (fehlt = keine
 * Länderprüfung; null = unbekannt → wie Österreich) — beides nur strenger.
 * E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 9b und 9c) — beides nur strenger: Für ein ANDERES Land gilt zu Konto und Karte
 * dieselbe Wortprüfung wie für die Schweiz (vorher stand die Regel K2-5 nur in Wissen und Grenze). `englisch` (wahlweise): In einer
 * englischen Antwort heißt es „priority handling“ — „Fast-Track“ wird dort angehalten (vorher wusste die Wand die Sprache nicht).
 */
export function businessWand(text: string, ctx: { ersteAntwort: boolean; gp?: MbGp; land?: MbLand | null; englisch?: boolean }): string[] {
  const t = String(text ?? "");
  const f: string[] = [];
  if (!t.trim()) f.push("leere Antwort");
  if (PRIVAT_LINK.test(t)) f.push("Privat-Link (Antrag/Start/Bereich/Zahlung) — Business-Leads bekommen nur Global-Wege.");
  const pw = PRIVAT_WORT.exec(t);
  if (pw) f.push(`Privat-Wort „${pw[0]}“ — gehört nicht in FIAON Global.`);
  const bank = radarBankVorbehalt(t);
  if (bank) f.push(`Bank-Satz „${bank}“ (E-468).`);
  if (ZINSZAHL.test(t)) f.push("Prozentzahl — keine Zins- oder Rahmenzahl.");
  const z = ZUSAGE.exec(t);
  if (z && /kredit|kapital|finanzierung|darlehen|rahmen|karte|zusage|garant|sicher\s+zu|auf\s+jeden\s+fall|100/i.test(z[0])) f.push(`Zusage „${z[0].trim().slice(0, 60)}“ — nie etwas zusagen.`);
  if (OHNE_SICHERHEIT.test(t)) f.push("„ohne Sicherheiten“ — höchstens „meist ohne hohe Sicherheiten“.");
  if (STEUER_SPAREN.test(t)) f.push("Steuer-Versprechen — kein Steuermodell.");
  if (EMOJI.test(t)) f.push("Emoji — Business-Nachrichten ohne Emojis.");
  if (t.length > 900) f.push("zu lang — höchstens vier kurze Sätze.");
  if (ctx.ersteAntwort && !VORSTELLUNG.test(t)) f.push("erste Antwort ohne Vorstellung als digitale Assistentin (KI-Verordnung Art. 50).");
  // E-556: das eine Produkt (E-510) und die schärferen Global-Regeln.
  const alt = ALT_WORT.exec(t) ?? EXPRESS.exec(t);
  // E-556 Runde 5 (Gegenprüfung 4, Technik-Fund 8): in einer englischen Antwort empfiehlt die Meldung „priority handling“ — vorher
  // „Fast-Track“, und genau das hielt die Englisch-Regel unten im zweiten Versuch wieder an.
  if (alt) f.push(`„${alt[0].slice(0, 40)}“ — gibt es seit dem einen Produkt nicht mehr (E-510): ein Mandat, ${ctx.englisch ? "priority handling" : "Fast-Track"}, kostenfrei, Endpreise, unsere Partner in den USA.`);
  for (const r of [...GLOBAL_SCHAERFER, ...GLOBAL_SCHAERFER_EN]) {
    const m = r.muster.exec(t);
    if (m) f.push(`„${m[0].slice(0, 40)}“ — ${r.grund}.`);
  }
  if (ctx.gp && JUSTIN_FUEHRT.test(t)) f.push("Das Erstgespräch führt nicht Justin — nenne die Gesprächsperson (oder „wir“), nie „Herr Schwarzott führt/hat frei/ruft an“.");
  if (ctx.land !== undefined) {
    const regel = mbLandRegel(ctx.land);
    const at = regel === "AT" ? (AT_WORT.exec(t) ?? AT_BETRAG.exec(t)) : null;
    if (at) f.push(`Österreich/unbekanntes Land: „${at[0].slice(0, 40)}“ — kein Wort zu Finanzierung, Kapital, Konto, Karte, kein Betrag, nie „Unternehmensberatung“ (sag: „${FESTE_SAETZE.S17.de}“).`);
    const ch = regel === "CH" ? CH_WORT.exec(t) : null;
    if (ch) f.push(`Schweiz: „${ch[0].slice(0, 40)}“ — Konto und Karte nie ansprechen (nur: „${WEITERE_SAETZE["KONTO-CH"].de}“).`);
    const anderes = regel === "ANDERES" ? ANDERES_WORT.exec(t) : null;
    if (anderes) f.push(`Anderes Land: „${anderes[0].slice(0, 40)}“ — Konto und Karte nie ansprechen (nur: „${LF.anderesLand}“).`);
  }
  if (ctx.englisch) {
    const ft = /\bfast-?\s?track\w*/i.exec(t);
    if (ft) f.push(`Englisch: „${ft[0].slice(0, 40)}“ — auf Englisch heißt es „priority handling“.`);
  }
  return f;
}

/** Stellt der Text die Vorstellung voran, wenn sie fehlt (Rückfall nach zwei Versuchen). Rein. */
export function vorstellungVoran(text: string, englisch = false): string {
  if (VORSTELLUNG.test(text)) return text;
  return `${englisch ? "I am Mara, Justin Schwarzott's digital assistant." : `Ich bin Mara, ${MB_ROLLE}.`} ${text}`.trim();
}

// ── Feste Sätze (ohne KI, auch in der KI-Pause) ─────────────────────────────
// E-556 (08.12.2026): satzTelefon, satzPasst, satzGebucht und satzErinnerung nehmen `gp` (wer das Erstgespräch führt). Ohne gp
// (Justin führt) BYTE-GLEICH wie vorher — der Prüfstand vergleicht mit den alten Zeichenketten. Mit gp: „Erstgespräch“ mit vollem
// Namen, ohne brauchbaren Namen „wir“; kein Pronomen geraten („Sie werden angerufen“ statt „Er/Sie ruft Sie an“).
// Bei Justin bleiben: Übergabe (satzUebergabe, „schickt Ihnen seine Antwort hier“) und der E-Mail-Weg (satzWegMail, js@).
// E-556 Runde 3 (K2-11): Die Übergabe bleibt bei Justin, nennt ihn mit gp aber beim vollen Namen (satzUebergabe, satzAntwortHier,
// die Übergabe-Fassung von satzNichtFrei und satzWunschWeitergegeben in shared/fiaon-mara-wa-termin.ts).
// E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 5 — Rest von K2-11): Auch der E-Mail-Weg nennt Justin mit gp beim vollen Namen.
// Vorher sagte der feste Satz nach dem Knopf „Per E-Mail“ im Team-Modus weiter „Herr Schwarzott schreibt Ihnen persönlich …“ —
// „Herr Schwarzott“ allein steht aber nur, wenn Justin selbst das Gespräch führt; im selben Chat sagten die anderen festen Sätze
// schon „Justin Schwarzott“. Der Satz geht ohne KI hinaus (auch in der KI-Pause). Ohne gp BYTE-GLEICH wie vorher.
export function satzWegMail(email: string | null, englisch = false, gp?: MbGp): string {
  if (englisch) return `Of course. ${gp ? "Justin Schwarzott" : "Mr Schwarzott"} will write to you personally${email ? ` at ${email}` : ""}. If a short question comes up in the meantime, I am here for you.`;
  return `Sehr gern. ${gp ? "Justin Schwarzott" : "Herr Schwarzott"} schreibt Ihnen persönlich per E-Mail${email ? ` an ${email}` : ""}. Wenn zwischendurch eine kurze Frage aufkommt, bin ich hier für Sie da.`;
}
export function satzWegWhatsapp(englisch = false): string {
  return englisch
    ? "Of course, let us continue here. Tell me briefly about your plans: what does your company do, and what should the US company do for you?"
    : "Sehr gern, dann bleiben wir hier im Gespräch. Erzählen Sie mir kurz, was Sie vorhaben: Was macht Ihr Unternehmen, und wofür soll die US-Gesellschaft arbeiten?";
}
export function satzTelefon(zeiten: readonly string[], link: string | null, englisch = false, gp?: MbGp): string {
  const z = zeiten.slice(0, 3);
  if (gp) {
    // E-556: Vorher „Herr Schwarzott hat zum Beispiel … frei“ → die Zeiten fürs Erstgespräch mit der Gesprächsperson.
    const n = gp.name;
    if (englisch) {
      if (z.length) return `Of course. For your initial call, ${n ? `${n} has` : "we have"} time on ${z.join(", ")} (German time). Which suits you best?${link ? ` You can also choose yourself: ${link}` : ""}`;
      return `Of course. We will get in touch with you to arrange a time for your initial call${n ? ` with ${n}` : ""}.${link ? ` You can also choose a time here: ${link}` : ""}`;
    }
    if (z.length) {
      const liste = z.length > 1 ? `${z.slice(0, -1).join(", ")} oder ${z[z.length - 1]}` : z[0];
      return `Sehr gern. Für Ihr Erstgespräch ${n ? `hat ${n}` : z.length > 1 ? "sind" : "ist"} zum Beispiel ${liste} frei. Was passt Ihnen am besten?${link ? ` Oder wählen Sie selbst: ${link}` : ""}`;
    }
    return `Sehr gern. Wir melden uns bei Ihnen, um eine Zeit für Ihr Erstgespräch${n ? ` mit ${n}` : ""} abzustimmen.${link ? ` Oder wählen Sie selbst eine Zeit: ${link}` : ""}`;
  }
  if (englisch) {
    if (z.length) return `Of course. Mr Schwarzott has time on ${z.join(", ")} (German time). Which suits you best?${link ? ` You can also choose yourself: ${link}` : ""}`;
    return `Of course. Mr Schwarzott will get in touch with you personally to arrange a time.${link ? ` You can also choose a time here: ${link}` : ""}`;
  }
  if (z.length) return `Sehr gern. Herr Schwarzott hat zum Beispiel ${z.length > 1 ? `${z.slice(0, -1).join(", ")} oder ${z[z.length - 1]}` : z[0]} frei. Was passt Ihnen am besten?${link ? ` Oder wählen Sie selbst: ${link}` : ""}`;
  return `Sehr gern. Herr Schwarzott meldet sich persönlich bei Ihnen, um eine Zeit abzustimmen.${link ? ` Oder wählen Sie selbst eine Zeit: ${link}` : ""}`;
}
export function satzSpaeter(englisch = false): string {
  return englisch ? "Of course. I will not get in touch again for now — just write to me whenever it suits you." : "Sehr gern. Ich melde mich vorerst nicht weiter — schreiben Sie mir einfach, wenn es Ihnen passt.";
}
export function satzPasst(termin: string | null, englisch = false, gp?: MbGp): string {
  if (gp) {
    // E-556: Vorher „dann ruft Herr Schwarzott Sie … an“ → die Gesprächsperson (ohne Namen: „wir“).
    const n = gp.name;
    if (englisch) return `Wonderful, then ${n ?? "we"} will call you${termin ? ` ${termin}` : ""}.`;
    return n ? `Wunderbar, dann ruft ${n} Sie${termin ? ` ${termin}` : " wie vereinbart"} an.` : `Wunderbar, dann rufen wir Sie${termin ? ` ${termin}` : " wie vereinbart"} an.`;
  }
  return englisch ? `Wonderful, then Mr Schwarzott will call you${termin ? ` ${termin}` : ""}.` : `Wunderbar, dann ruft Herr Schwarzott Sie${termin ? ` ${termin}` : " wie vereinbart"} an.`;
}
export function satzGebucht(termin: string, englisch = false, gp?: MbGp): string {
  if (gp) {
    // E-556: Vorher „Ihr Gespräch mit Herrn Schwarzott … Er ruft Sie … an“ → „Ihr Erstgespräch mit <Name>“, ohne Pronomen.
    const n = gp.name;
    return englisch
      ? `Done — your initial call${n ? ` with ${n}` : ""} is booked: ${termin} (German time). You will be called at the agreed time; you do not need to prepare anything.`
      : `Ist eingetragen: Ihr Erstgespräch${n ? ` mit ${n}` : ""} ${termin}. Sie werden zur vereinbarten Zeit angerufen, vorbereiten müssen Sie nichts.`;
  }
  return englisch
    ? `Done — your call with Mr Schwarzott is booked: ${termin} (German time). He will call you then; you do not need to prepare anything.`
    : `Ist eingetragen: Ihr Gespräch mit Herrn Schwarzott ${termin}. Er ruft Sie zur vereinbarten Zeit an, vorbereiten müssen Sie nichts.`;
}
/**
 * E-556 (08.12.2026): die Erinnerung am Vortag im offenen 24-Stunden-Fenster — vorher fest im Takt des Servers getippt
 * („Ihr Gespräch mit Herrn Schwarzott ist morgen …“), jetzt hier mit gp. Ohne gp byte-gleich wie vorher.
 */
export function satzErinnerung(termin: string, englisch = false, gp?: MbGp): string {
  if (gp) {
    const n = gp.name;
    return englisch
      ? `A short reminder: your initial call${n ? ` with ${n}` : ""} is tomorrow, ${termin}. Does the time still suit you?`
      : `Eine kurze Erinnerung: Ihr Erstgespräch${n ? ` mit ${n}` : ""} ist morgen, ${termin}. Passt Ihnen die Zeit weiterhin?`;
  }
  return englisch
    ? `A short reminder: your call with Mr Schwarzott is tomorrow, ${termin}. Does the time still suit you?`
    : `Eine kurze Erinnerung: Ihr Gespräch mit Herrn Schwarzott ist morgen, ${termin}. Passt Ihnen die Zeit weiterhin?`;
}
/**
 * Die Übergabe an Justin — sie bleibt bei ihm, auch wenn jemand aus dem Team das Erstgespräch führt.
 * E-556 Runde 3 (09.12.2026, K2-11): `gp` = wer das Erstgespräch führt. Vorher → nachher mit gp: „an Herrn Schwarzott“ / „to Mr
 * Schwarzott“ → „an Justin Schwarzott“ / „to Justin Schwarzott“ („Herr Schwarzott“ allein nur, wenn Justin selbst führt — Leitfaden
 * Abschnitt 9). Ohne gp BYTE-GLEICH wie vorher.
 */
export function satzUebergabe(englisch = false, gp?: MbGp): string {
  const an = gp ? "Justin Schwarzott" : englisch ? "Mr Schwarzott" : "Herrn Schwarzott";
  return englisch
    ? `Thank you, I have passed this on to ${an}. He will get back to you personally.`
    : `Danke, das gebe ich direkt an ${an} weiter. Er meldet sich persönlich bei Ihnen.`;
}
/**
 * Er tippt „Ja, bitte“ auf die Vorlage fiaon_gl_antwort: Justin schickt seine Antwort im Chat (er bekommt dafür eine Aufgabe).
 * E-556 Runde 3 (09.12.2026, K2-11): vorher im Server getippt („Danke, Herr Schwarzott schickt Ihnen seine Antwort hier.“) → hier,
 * mit gp wie satzUebergabe („Justin Schwarzott“). Ohne gp BYTE-GLEICH wie vorher.
 */
export function satzAntwortHier(englisch = false, gp?: MbGp): string {
  const wer = gp ? "Justin Schwarzott" : englisch ? "Mr Schwarzott" : "Herr Schwarzott";
  return englisch ? `Thank you, ${wer} will send you his answer here.` : `Danke, ${wer} schickt Ihnen seine Antwort hier.`;
}

/** E-556: {{2}} der neuen Vorlagen (fiaon_gl_termin_v2/_erinnerung_v2) — die Gesprächsperson, ohne brauchbaren Namen „unserem Team“. Rein. */
export function mbVorlagePerson(gp: { name: string | null }): string {
  return gp.name ?? "unserem Team";
}
