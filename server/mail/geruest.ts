// ═══════════════════════════════════════════════════════════════════════════
// DAS EINE MAIL-GERÜST (28.08.2026, v2)
//
// Justin: „ALLE Templates, für JEDES Event — perfekt abgestimmt, es muss eine
// Harmonie und BRUTAL hochwertige und konvertierende Emails werden." Und zur
// Karte: „nicht als Versprechen, sondern als Ziel."
//
// ── WARUM DIE VORLAGEN AUS DEM QUELLTEXT KOMMEN ───────────────────────────
// Vorher wurde jede Vorlage in der Brevo-Oberfläche von Hand gebaut. Bei 41
// Vorlagen heißt das 41 Gelegenheiten, eine andere Schriftgröße oder einen
// anderen Blauton zu erwischen — und keine Möglichkeit zu sehen, WAS sich
// wann geändert hat. Jetzt entsteht jede Vorlage aus DIESEM Gerüst plus einem
// kurzen Textteil (server/mail/vorlagen/). Eine Änderung hier wirkt auf alle.
//
// ── DIE REGELN FÜR E-MAIL-HTML (nicht verhandelbar) ───────────────────────
// · Tabellen-Layout. Kein Flexbox, kein Grid — Outlook kennt beides nicht.
// · Alles inline gesetzt. Gmail entfernt <style>-Blöcke im Kopf.
// · Höchstens 600 px breit; darunter fließend für das Telefon.
// · Web-sichere Schrift mit echtem Rückfall — Inter lädt in Mail nicht zuverlässig.
// · Preheader gesetzt, sonst zeigt das Postfach „Bilder werden nicht …".
// · Eine Handlung je Mail. Zwei Knöpfe heißen: keiner wird gedrückt.
// · Jede Mail hat einen TEXT-Teil — eine Mail ohne ihn bewertet jeder
//   Spamfilter schlechter, und wer HTML abschaltet, sähe nichts.
//
// ── DER KARTEN-ZIEL-BLOCK ─────────────────────────────────────────────────
// Kunden kommen mit der Haltung „Ahhh, Kreditkarte!". Der Block hält dieses
// Ziel sichtbar — als ZIEL, nie als Zusage. Der eine erlaubte Satz dazu ist
// KARTE_SATZ unten; kein Vorlagentext formuliert ihn selbst um. So kann kein
// einzelner Baustein aus Versehen ein Versprechen daraus machen.
// ═══════════════════════════════════════════════════════════════════════════

// Kopf-Wortmarke als PNG (E-286): Mailprogramme zeigen kein SVG; ohne Bilder steht der Alt-Text da.
import { markeMailImg } from "@shared/fiaon-marke";

/** Wer im Postfach als Absender steht. Alle senden über welcome@fiaon.com. */
// E-476 Scheibe 4 (05.11.2026, Entscheidung 2A): „global“ — die Mails rund um das Gespräch mit einem Business-Lead stehen als
// „FIAON Global“ im Postfach (nicht „FIAON Welcome“); Antworten gehen an Justin (ANTWORT_AN_JE_EVENT im Motor).
export type AbsenderRolle = "welcome" | "accounting" | "legal" | "team" | "global";

export const ABSENDER: Record<AbsenderRolle, { name: string; email: string }> = {
  welcome: { name: "FIAON Welcome", email: "welcome@fiaon.com" },
  accounting: { name: "FIAON Accounting", email: "welcome@fiaon.com" },
  legal: { name: "FIAON Legal", email: "welcome@fiaon.com" },
  team: { name: "FIAON Team", email: "welcome@fiaon.com" },
  global: { name: "FIAON Global", email: "welcome@fiaon.com" },
};

/** Der EINE erlaubte Karten-Satz. Compliance: Ziel, nie Zusage. */
export const KARTE_SATZ =
  "Ihr Ziel bleibt die eigene Karte: Wir bereiten Ihre Bonität Schritt für Schritt vor — "
  + "die Entscheidung über eine Karte trifft am Ende immer die Bank.";

export interface MailBaustein {
  /** Betreffzeile. Darf {{params.x}} enthalten. */
  betreff: string;
  /** Die Zeile neben dem Betreff im Postfach (35–90 Zeichen). */
  preheader: string;
  /** Überschrift im Textkörper. */
  titel: string;
  /** Absätze. Jeder wird als eigener <p> gesetzt. Einfaches <b> ist erlaubt. */
  absaetze: string[];
  /**
   * Fertiges HTML direkt hinter den Absätzen — Maras Signaturkarte (E-340, 12.10.2026): Postmeister-Antworten und
   * Mara-Aktion aus welcome@/support@ tragen statt der Textunterschrift die Karte aus server/lib/fiaon-signatur.ts.
   * Nur HTML; die Textfassung baut der Aufrufer (dort bleibt die Unterschrift als Text). Ohne Angabe bleibt jede
   * Mail Byte für Byte, wie sie war — Rechnungen, Mahnungen und Systemmails tragen keine Karte.
   */
  signatur?: string;
  /**
   * E-487 (09.11.2026): die Unterschrift zur Karte im TEXT-Teil (`signatur` ist nur HTML) — z. B. „Mara Lindner · Digitale
   * Assistentin · FIAON Welcome-Team“. Steht im Text-Teil direkt hinter den Absätzen. Ohne Angabe bleibt jede Mail Byte für
   * Byte, wie sie war.
   */
  signaturText?: string;
  /**
   * E-599 (18.12.2026): die Unterschrift (`signatur`) am Ende — nach Eckdaten, Knopf und Fußnote statt direkt hinter den Absätzen
   * (die Prüf-Mail an einen Lead: Gruß und Unterschrift schließen den Brief). Ohne Angabe bleibt jede Mail Byte für Byte, wie sie war.
   */
  signaturUnten?: boolean;
  /** Der eine Knopf. Fehlt er, ist es eine reine Mitteilung. */
  knopf?: { text: string; url: string };
  /** Zweiter, leiserer Knopf unter dem ersten. */
  knopf2?: { text: string; url: string };
  /**
   * E-655 (28.12.2026, Justin: „Button weiter oben“): der Knopf steht schon hinter dem n-ten Absatz statt am Ende, über die ganze
   * Breite, mit `knopfZeile` als kleiner Zeile darunter. Ohne Angabe bleibt jede Mail Byte für Byte, wie sie war (HTML und Text).
   */
  knopfNach?: number;
  knopfZeile?: string;
  /** E-655: kurze Punkte mit Haarlinien direkt unter dem hohen Knopf (nur zusammen mit `knopfNach`). */
  punkte?: { titel: string; text: string }[];
  /**
   * Eine kleine Zeile unter den Knöpfen: „In Ihren Kalender: Apple / Outlook ·
   * Google Kalender" (29.09.2026, E-263). Keine dritte große Handlung — nur zwei
   * Textverweise. `ics` = die .ics-Datei, `google` = Googles „Termin speichern".
   * Der Motor lässt einen Verweis weg, dessen Platzhalter leer bleibt (ohne ihn
   * als Lücke zu zählen), und die ganze Zeile, wenn beide fehlen. `du` duzt den
   * Satz (Mails an das Team). Ohne Angabe bleibt jede Mail Byte für Byte, wie sie war.
   * `entfernen` (Absage, Gegenprüfung 29.09.2026): „Stand der Termin in Ihrem Kalender?
   * Aus Ihrem Kalender entfernen (Apple / Outlook) · Bei Google bitte von Hand löschen."
   * — `ics` zeigt dann auf dieselbe Kundendatei, die für einen abgesagten Termin
   * METHOD:CANCEL liefert.
   */
  kalender?: { ics?: string; google?: string; du?: boolean; entfernen?: boolean };
  /** Optionales Bild über dem Knopf — bei Zahlungsmails der GiroCode (02.09.2026). */
  bild?: { url: string; alt: string; breite?: number; unterschrift?: string };
  /**
   * Optionaler Kasten mit Eckdaten (Beträge, Referenzen, Termine). E-476 Scheibe 4 (Gutachten 0, Mangel 19): Eine Zeile, deren
   * Wert nur EIN Platzhalter ist, entfällt, wenn er leer bleibt (Motor) — sie zählt als Lücke, außer sie ist `wahlweise`
   * (z. B. „Paketwunsch“, den ein Meta-Lead nie hat). Vorher stand dann „Paketwunsch: noch offen“ oder ein leerer Wert da.
   */
  daten?: { label: string; wert: string; wahlweise?: boolean }[];
  /** Kleiner Zusatz unter dem Knopf — Hinweis, Frist, Rückversicherung. */
  fussnote?: string;
  /**
   * Abschnitte UNTER der Fußnote, je mit Überschrift (25.09.2026, E-240). Für
   * Pflichttexte in Textform, die den Handlungsaufruf nicht verdrängen dürfen:
   * Vertragsbestätigung und Widerrufsbelehrung der Bonitätsauskunft (§ 312f
   * Abs. 2, § 356 Abs. 3 BGB) stehen nach Zahlungsdaten, QR-Code und Knopf.
   * Ohne Angabe bleibt jede Mail Byte für Byte, wie sie war (HTML und Text).
   * Ein Zeilenumbruch im Absatz wird zu <br />, einfaches <b> ist erlaubt.
   */
  anhang?: { titel: string; absaetze: string[] }[];
  /** Großes Kartenbild direkt unter dem Kopf — für die Ankunftsmomente. */
  heroKarte?: boolean;
  /**
   * E-680 (31.12.2026, Justin: „viel visuell schöner“): die Glückwunsch-Fassung der Annahme-Mail von FIAON Global. Großes Bild unter dem Kopf,
   * Titel mittig, darunter die Karte mit der angenommenen Finanzierungsanfrage; die `punkte` werden zu Schritten mit Nummer, `mensch` stellt vor, wer anruft.
   * Alle Texte sind HTML und kommen schon entschärft herein. Ohne Angabe bleibt jede Mail Byte für Byte, wie sie war (HTML und Text).
   */
  feier?: {
    bild: string; bildAlt: string; auge: string;
    karte: { label: string; wert: string; unter: string };
    schritteTitel: string;
    mensch?: { kuerzel: string; titel: string; text: string };
  };
  /** Der Karten-Ziel-Block vor der Fußzeile (Bild + KARTE_SATZ). */
  karteZiel?: boolean;
  /**
   * Raten-Fortschritt „Rate {nr} von {von}" als Segmentleiste. nr darf ein
   * {{params.x}}-Platzhalter sein — der Motor füllt erst und rendert dann.
   */
  ratenLeiste?: { nr: string; von: number };
  /** Abmelde-Fuß (nur Lead-Strecke): URL oder Platzhalter des Abmeldelinks. */
  abmeldeUrl?: string;
  /** Kleine Marke über dem Titel, z. B. „Erinnerung {{params.reminder_number}}". */
  marke?: string;
  /** Persönliche Nachricht eines Mitarbeiters — die „automatisch erstellt"-Zeile entfällt. */
  persoenlich?: boolean;
  /**
   * 18.09.2026: Die Mail duzt (Lead-Strecke). Dann duzen auch der Fuß („Fragen?
   * Antworte …"), die Abmeldezeile und die Automatik-Zeile — vorher stand unter
   * einem Du-Text ein Sie-Fuß.
   */
  du?: boolean;
  /**
   * Der Satz rechts im Kopf. Vorgabe: „Bonität ist machbar." — die Stimme der
   * Privatkundenlinie. FIAON Global (E-188, 17.09.2026) spricht Unternehmen an
   * und setzt hier seinen eigenen Satz; ohne Angabe bleibt jede Mail, wie sie ist.
   */
  kopfSatz?: string;
  /**
   * Der Pflichtsatz im Fuß. Vorgabe: „FIAON ist keine Rechtsberatung und
   * verspricht keine Löschung berechtigter Einträge." — für eine Mail über eine
   * US-Gesellschaft der falsche Hinweis. FIAON Global setzt den Satz aus
   * shared/fiaon-global.ts (GLOBAL_ROLLEN).
   */
  rechtsSatz?: string;
  /**
   * Die Sprache des RAHMENS (E-188, 17.09.2026): Der Auftrag für FIAON Global
   * existiert auch unter /en/business/start, und die Sprache steht in der Akte
   * (vertrag_sprache). Eine englische Mail mit deutschem Fuß („Fragen? Antworten
   * Sie einfach …") liest sich wie ein Versehen. "en" stellt die festen Sätze
   * des Gerüsts um — Hilfszeile, Pflichtlinks, Automatik-Zeile, Abmeldung und
   * das lang-Attribut. Ohne Angabe bleibt jede Mail Byte für Byte, wie sie war;
   * das belegt scripts/pruef-global-querschnitt.ts gegen die Fassung vor dem Umbau.
   */
  sprache?: "de" | "en";
  /**
   * Die Welt der Mail (19.09.2026, E-192): "business" = FIAON Global. Der Fuß verweist dann auf
   * fiaon.com/business und öffnet Impressum und Datenschutz im Business-Rahmen (?bereich=business) —
   * ein Geschäftskunde landet nicht auf der Startseite der Privatkunden. Ohne Angabe bleibt jede Mail, wie sie war.
   */
  bereich?: "business";
  /**
   * E-476 Nachbesserung (Gutachten Lead-Sicht, Mangel 17): eigener Satz statt „Diese Nachricht wurde automatisch zu Ihrem Vorgang
   * erstellt.“ — ein Business-Lead hat keinen „Vorgang“. Ohne Angabe bleibt jede Mail, wie sie war.
   */
  automatischSatz?: string;
  /** E-476 Nachbesserung (Mangel 17): der Fuß verweist auf fiaon.com statt fiaon.com/business (dort steht seit E-461 FIAON Global). */
  fussStartseite?: boolean;
  /** E-689: eigener Satz statt „Fragen? Antworten Sie einfach …“ (interne Mail an Justin). Ohne Angabe bleibt jede Mail Byte für Byte, wie sie war. */
  fragenSatz?: string;
  /** E-689: Die Eckzellen der Eckdaten-Tabelle sind mit gerundet, sonst deckt ihr weißer Grund den Rahmen in den vier Ecken ab. Nur auf Wunsch, sonst Byte für Byte wie bisher. */
  datenRund?: boolean;
}

const KOPF_SATZ = "Bonität ist machbar.";
const RECHTS_SATZ = "FIAON ist keine Rechtsberatung und verspricht keine Löschung berechtigter Einträge.";

/** Die festen Sätze des Rahmens — je Sprache. Deutsch ist wörtlich der Bestand vom 28.08.2026. */
const RAHMEN = {
  de: {
    lang: "de",
    fragen: "Fragen? Antworten Sie einfach auf diese E-Mail — sie kommt bei uns an und geht, wo nötig, direkt an Ihren Ansprechpartner.",
    impressum: "Impressum", datenschutz: "Datenschutz",
    automatisch: "Diese Nachricht wurde automatisch zu Ihrem Vorgang erstellt.",
    abmeldenFrage: "Sie möchten diese Hinweise nicht mehr?", abmeldenLink: "Hier abmelden", abmeldenSchluss: "ein Klick genügt.",
    abmeldenText: "Abmelden",
    textFuss: "FIAON LTD · fiaon.com · Impressum: fiaon.com/impressum · Datenschutz: fiaon.com/datenschutz",
  },
  en: {
    lang: "en",
    fragen: "Questions? Simply reply to this email — it reaches your contact at FIAON.",
    impressum: "Legal notice", datenschutz: "Privacy",
    automatisch: "This message was created automatically for your order.",
    abmeldenFrage: "No longer wish to receive these notes?", abmeldenLink: "Unsubscribe here", abmeldenSchluss: "one click is enough.",
    abmeldenText: "Unsubscribe",
    textFuss: "FIAON LTD · fiaon.com · Legal notice: fiaon.com/impressum · Privacy: fiaon.com/datenschutz",
  },
} as const;

const NAVY = "#0f2044";
const NAVY_TIEF = "#0a1730";
const BLAU = "#1d4ed8";
const BLAU_HELL = "#3b82f6";
const TEXT = "#1f2937";
const LEISE = "#6b7280";
const LINIE = "#e5e7eb";
const HIMMEL = "#eef4fd";
const SCHRIFT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const BASIS_URL = "https://fiaon.com";
const BANNER_BILD = `${BASIS_URL}/mail/fiaon-karte-banner.jpg`;

/**
 * Die Worte der Kalender-Zeile (E-263) je Sprache und Anrede — für HTML und
 * Text-Teil aus EINER Stelle. null, wenn die Vorlage keine trägt.
 */
function kalenderWorte(b: MailBaustein): { satz: string; verweise: { text: string; textLang: string; url: string }[]; nachsatz?: string } | null {
  const k = b.kalender;
  if (!k || (!k.ics && !k.google)) return null;
  const en = b.sprache === "en";
  const du = k.du || b.du;
  if (k.entfernen) {
    if (!k.ics) return null;
    const t = en ? "Remove from your calendar (Apple / Outlook)" : du ? "Aus deinem Kalender entfernen (Apple / Outlook)" : "Aus Ihrem Kalender entfernen (Apple / Outlook)";
    return {
      satz: en ? "Was the appointment in your calendar?" : du ? "Stand der Termin in deinem Kalender?" : "Stand der Termin in Ihrem Kalender?",
      verweise: [{ text: t, textLang: t, url: k.ics }],
      nachsatz: en ? "In Google Calendar, please delete it by hand." : "Bei Google bitte von Hand löschen.",
    };
  }
  const satz = en ? "Add to your calendar:" : du ? "In deinen Kalender:" : "In Ihren Kalender:";
  const verweise: { text: string; textLang: string; url: string }[] = [];
  if (k.ics) verweise.push({ text: "Apple / Outlook", textLang: en ? "Add to Apple / Outlook" : du ? "In deinen Kalender (Apple / Outlook)" : "In Ihren Kalender (Apple / Outlook)", url: k.ics });
  if (k.google) verweise.push({ text: en ? "Google Calendar" : "Google Kalender", textLang: en ? "Add to Google Calendar" : "In Google Kalender", url: k.google });
  return { satz, verweise };
}

/**
 * Ein Absatz im Hausstil — Textfarbe doppelt gesetzt (inline + <font>) gegen Gmails Dunkelmodus. `rand` ist der
 * CSS-Außenabstand; die Vorgabe ist der Absatz jeder Vorlage. Auch für Absätze um Maras Karte (E-340).
 */
export function absatzHtml(a: string, rand = "0 0 16px"): string {
  return `<p class="fiaon-text" style="margin:${rand};font:400 16px/1.65 ${SCHRIFT};color:${TEXT} !important;"><font color="${TEXT}" style="color:${TEXT} !important;">${String(a).replace(/\n/g, "<br />")}</font></p>`;
}

/** E-680: Text in Textfarbe mit derselben doppelten Absicherung gegen Gmails Dunkelmodus wie absatzHtml. */
const farbig = (t: string, farbe: string) => `<font color="${farbe}" style="color:${farbe} !important;">${t}</font>`;
/** E-680: Grundfarbe dieser Karte (darüber liegt der Verlauf). `!important` in den Zellen: Im Dunkelmodus färbt der Kopf sonst jede Zelle weiß. */
const ZIEL = "#1d4ed8";
/** E-680: Zeile über dem Titel, Titel und die blaue Karte. Nur Tabellen und inline-Stile (Outlook, Gmail, Apple Mail). */
function feierOben(b: MailBaustein): string {
  const f = b.feier!;
  return `<p style="margin:0 0 10px;font:600 13px/1.4 ${SCHRIFT};letter-spacing:.02em;color:${BLAU};text-align:center;">${f.auge}</p>
            <h1 style="margin:0 0 24px;font:300 32px/1.22 ${SCHRIFT};color:${NAVY};letter-spacing:-.02em;text-align:center;">${b.titel}</h1>
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 28px;"><tr><td align="center" bgcolor="${ZIEL}" style="padding:30px 18px 28px;background-color:${ZIEL} !important;background-image:linear-gradient(135deg,#3b82f6,#1d4ed8 52%,#12307f);border-radius:22px;box-shadow:0 14px 30px rgba(29,78,216,.24);">
              <p style="margin:0 0 10px;font:400 15px/1.4 ${SCHRIFT};color:#dbeafe !important;">${farbig(f.karte.label, "#dbeafe")}</p>
              <p style="margin:0 0 10px;font:300 46px/1.05 ${SCHRIFT};letter-spacing:-.03em;color:#ffffff !important;">${farbig(f.karte.wert, "#ffffff")}</p>
              <p style="margin:0;font:400 14px/1.5 ${SCHRIFT};color:#dbeafe !important;">${farbig(f.karte.unter, "#dbeafe")}</p>
            </td></tr></table>`;
}
/** E-680: unter dem Bezahlknopf — wer anruft, dann die Schritte mit Nummer und Linie. */
function feierUnten(b: MailBaustein): string {
  const f = b.feier!; const m = f.mensch; const n = b.punkte?.length ?? 0;
  return `${m ? `
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 34px;"><tr><td bgcolor="#f6f9ff" style="padding:20px;background-color:#f6f9ff !important;border:1px solid #dfe9fa;border-radius:20px;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr>
                <td width="56" valign="top" style="width:56px;background-color:#f6f9ff !important;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="48" height="48" align="center" valign="middle" bgcolor="${BLAU}" style="width:48px;height:48px;background-color:${BLAU} !important;border-radius:24px;font:400 17px/48px ${SCHRIFT};color:#ffffff !important;">${farbig(m.kuerzel, "#ffffff")}</td></tr></table></td>
                <td valign="top" style="padding-left:14px;background-color:#f6f9ff !important;">
                  <p class="fiaon-text" style="margin:0 0 4px;font:600 17px/1.35 ${SCHRIFT};color:${TEXT} !important;">${farbig(m.titel, TEXT)}</p>
                  <p style="margin:0;font:400 15px/1.55 ${SCHRIFT};color:${LEISE};">${m.text}</p>
                </td>
              </tr></table>
            </td></tr></table>` : ""}${n ? `
            <h2 style="margin:0 0 18px;font:300 24px/1.3 ${SCHRIFT};letter-spacing:-.01em;color:${NAVY};">${f.schritteTitel}</h2>
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 26px;">
              ${b.punkte!.map((x, i) => `<tr>
                <td width="38" valign="top" style="width:38px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="36" height="36" align="center" valign="middle" bgcolor="${i ? HIMMEL : BLAU}" style="width:36px;height:36px;background-color:${i ? HIMMEL : BLAU} !important;border-radius:18px;font:600 15px/36px ${SCHRIFT};color:${i ? BLAU : "#ffffff"} !important;">${farbig(String(i + 1), i ? BLAU : "#ffffff")}</td></tr></table></td>
                <td valign="top" style="padding:6px 0 ${i < n - 1 ? 22 : 4}px 14px;">
                  <p class="fiaon-text" style="margin:0 0 4px;font:600 17px/1.35 ${SCHRIFT};color:${TEXT} !important;">${farbig(x.titel, TEXT)}</p>
                  <p style="margin:0;font:400 15px/1.55 ${SCHRIFT};color:${LEISE};">${x.text}</p>
                </td>
              </tr>`).join("\n              ")}
            </table>` : ""}`;
}

/** Baut das vollständige HTML einer Vorlage (Platzhalter bleiben drin). */
export function mailHtml(b: MailBaustein): string {
  const r = RAHMEN[b.sprache === "en" ? "en" : "de"];
  // 04.09.2026: Ein Zeilenumbruch im Absatz wird zum <br>. Bis dahin wurde
  // „Freundliche Grüße\nIhr FIAON Welcome-Team\nwelcome@fiaon.com" zu EINER
  // Zeile geplättet — gemessen an einem echten Entwurf. Das <font>-Attribut
  // ist die Gegenmaßnahme für Gmails Dunkelmodus, der inline-CSS-Farben
  // teilweise invertiert und dann hellen Text auf hellem Grund zeigt; ein
  // <font color> respektiert er verlässlicher. Beides zusammen: doppelt hält.
  const absatzListe = b.absaetze.map((a) => absatzHtml(a));

  const marke = b.marke
    ? `<div style="display:inline-block;margin:0 0 14px;padding:6px 14px;border-radius:999px;background:${HIMMEL};font:600 12px/1 ${SCHRIFT};letter-spacing:.06em;text-transform:uppercase;color:${BLAU};">${b.marke}</div>` : "";

  const ecke = (i: number, seite: "left" | "right") => !b.datenRund ? ""
    : `${i === 0 ? `border-top-${seite}-radius:11px;` : ""}${i === b.daten!.length - 1 ? `border-bottom-${seite}-radius:11px;` : ""}`;
  const daten = b.daten?.length
    ? `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:8px 0 24px;background:#fafbfe;border:1px solid ${LINIE};border-radius:12px;">
              ${b.daten.map((d, i) => `<tr>
                <td style="padding:13px 18px;font:400 13px/1.4 ${SCHRIFT};color:${LEISE};${i ? `border-top:1px solid ${LINIE};` : ""}${ecke(i, "left")}">${d.label}</td>
                <td style="padding:13px 18px;font:600 15px/1.4 ${SCHRIFT};color:${TEXT};text-align:right;${i ? `border-top:1px solid ${LINIE};` : ""}${ecke(i, "right")}">${d.wert}</td>
              </tr>`).join("\n              ")}
            </table>` : "";

  const bild = b.bild
    ? `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:4px 0 18px;">
              <tr><td align="center" style="padding:14px 10px 6px;background:#ffffff;border:1px solid ${LINIE};border-radius:12px;">
                <img src="${b.bild.url}" width="${b.bild.breite ?? 180}" height="${b.bild.breite ?? 180}" alt="${b.bild.alt}" style="display:block;width:${b.bild.breite ?? 180}px;height:${b.bild.breite ?? 180}px;margin:0 auto;" />
                ${b.bild.unterschrift ? `<p style="margin:10px 0 6px;font:400 12px/1.5 ${SCHRIFT};color:${LEISE};">${b.bild.unterschrift}</p>` : ""}
              </td></tr>
            </table>` : "";

  const knopf = b.knopf
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:12px 0 8px;">
              <tr><td style="border-radius:12px;background:${BLAU};background-image:linear-gradient(180deg,${BLAU_HELL},${BLAU});box-shadow:0 4px 14px rgba(29,78,216,.28);">
                <a href="${b.knopf.url}" style="display:inline-block;padding:16px 36px;font:600 16px/1 ${SCHRIFT};color:#ffffff;text-decoration:none;border-radius:12px;">${b.knopf.text}&nbsp;&nbsp;&rarr;</a>
              </td></tr>
            </table>` : "";

  // E-655: der hohe Knopf — nur mit `knopfNach`; sonst laufen die Absätze durch und der Knopf steht an seinem alten Platz.
  const oben = b.knopf && b.knopfNach ? `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:6px 0 ${b.knopfZeile ? 10 : 26}px;">
              <tr><td align="center" style="border-radius:14px;background:${BLAU};background-image:linear-gradient(180deg,${BLAU_HELL},${BLAU});box-shadow:0 6px 18px rgba(29,78,216,.26);">
                <a href="${b.knopf.url}" style="display:block;padding:19px 18px;font:600 17px/1.2 ${SCHRIFT};color:#ffffff;text-decoration:none;border-radius:14px;">${b.knopf.text}&nbsp;&nbsp;&rarr;</a>
              </td></tr>
            </table>${b.knopfZeile ? `
            <p style="margin:0 0 28px;font:400 14px/1.5 ${SCHRIFT};color:${LEISE};text-align:center;">${b.knopfZeile}</p>` : ""}${b.feier ? feierUnten(b) : b.punkte?.length ? `
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 22px;border-bottom:1px solid ${LINIE};">
              ${b.punkte.map((x) => `<tr><td style="padding:15px 0;border-top:1px solid ${LINIE};">
                <p class="fiaon-text" style="margin:0 0 3px;font:600 17px/1.35 ${SCHRIFT};color:${TEXT} !important;"><font color="${TEXT}" style="color:${TEXT} !important;">${x.titel}</font></p>
                <p style="margin:0;font:400 15px/1.5 ${SCHRIFT};color:${LEISE};">${x.text}</p>
              </td></tr>`).join("\n              ")}
            </table>` : ""}` : "";
  const absaetze = (oben ? [...absatzListe.slice(0, b.knopfNach), oben, ...absatzListe.slice(b.knopfNach)] : absatzListe).join("\n            ");

  const knopf2 = b.knopf2
    ? `<p style="margin:4px 0 10px;font:400 14px/1.5 ${SCHRIFT};"><a href="${b.knopf2.url}" style="color:${BLAU};text-decoration:underline;font-weight:600;">${b.knopf2.text} &rarr;</a></p>` : "";

  const fussnote = b.fussnote
    ? `<p style="margin:14px 0 0;font:400 13px/1.6 ${SCHRIFT};color:${LEISE};">${b.fussnote}</p>` : "";

  // E-263: die Kalender-Zeile. Steht direkt hinter knopf2 in derselben Zeile — ohne `kalender` kein Byte anders.
  const kal = kalenderWorte(b);
  const kalender = kal
    ? `<p style="margin:6px 0 10px;font:400 13px/1.6 ${SCHRIFT};color:${LEISE};">${kal.satz} ${kal.verweise.map((v) => `<a href="${v.url}" style="color:${BLAU};font-weight:600;text-decoration:underline;">${v.text}</a>`).join(" · ")}${kal.nachsatz ? ` · ${kal.nachsatz}` : ""}</p>` : "";

  // 25.09.2026 (E-240): Pflichttexte nach dem Knopf — kleiner gesetzt, aber in
  // Textfarbe (lesbar, auch im Dunkelmodus: dieselbe <font>-Absicherung wie oben).
  // Steht direkt hinter der Fußnote in derselben Zeile: ohne Anhang ändert sich kein Byte.
  const anhang = b.anhang?.length
    ? b.anhang.map((a) => `
            <div style="margin:26px 0 0;padding:20px 0 0;border-top:1px solid ${LINIE};">
              <h2 style="margin:0 0 12px;font:700 16px/1.35 ${SCHRIFT};color:${NAVY};">${a.titel}</h2>
              ${a.absaetze.map((x) => `<p class="fiaon-text" style="margin:0 0 10px;font:400 13px/1.6 ${SCHRIFT};color:${TEXT} !important;"><font color="${TEXT}" style="color:${TEXT} !important;">${String(x).replace(/\n/g, "<br />")}</font></p>`).join("\n              ")}
            </div>`).join("") : "";

  const hero = b.heroKarte
    ? `<tr><td style="background:${NAVY_TIEF};"><img src="${BANNER_BILD}" width="600" alt="Die FIAON Karte" style="display:block;width:100%;max-width:600px;height:auto;" /></td></tr>` : "";

  const leiste = b.ratenLeiste
    ? `%%RATENLEISTE:${b.ratenLeiste.nr}:${b.ratenLeiste.von}%%` : "";

  const ziel = b.karteZiel
    ? `<tr><td style="padding:0 34px 30px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:${NAVY_TIEF};border-radius:14px;overflow:hidden;">
            <tr>
              <td width="150" style="padding:0;vertical-align:middle;"><img src="${BANNER_BILD}" width="150" alt="" style="display:block;width:150px;height:auto;" /></td>
              <td style="padding:16px 20px 16px 6px;vertical-align:middle;">
                <div style="font:700 11px/1 ${SCHRIFT};letter-spacing:.12em;text-transform:uppercase;color:#93c5fd;margin-bottom:7px;">Ihr Ziel</div>
                <div style="font:400 13px/1.55 ${SCHRIFT};color:#dbe7fb;">${KARTE_SATZ}</div>
              </td>
            </tr>
          </table>
        </td></tr>` : "";

  // Die Zeile steht nur mit Ziel da: Der Motor nimmt `abmeldeUrl` weg, wenn der
  // Platzhalter leer bliebe (18.09.2026 — vorher „Hier abmelden" mit href="").
  const abmelden = b.abmeldeUrl
    ? `<p style="margin:10px 0 0;font:400 12px/1.6 ${SCHRIFT};color:#9ca3af;">${b.du ? "Du möchtest diese Hinweise nicht mehr?" : r.abmeldenFrage} <a href="${b.abmeldeUrl}" style="color:#9ca3af;">${r.abmeldenLink}</a> — ${r.abmeldenSchluss}</p>` : "";

  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="${r.lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<meta name="color-scheme" content="light only" />
<meta name="supported-color-schemes" content="light only" />
<style>
  :root{color-scheme:light only;supported-color-schemes:light only}
  /* Gmail, Apple Mail und Outlook im Dunkelmodus: Text bleibt dunkel, Grund bleibt hell. */
  @media only screen and (max-width: 640px) { .fiaon-rahmen { width:100% !important; } .fiaon-aussen { padding-left:4px !important; padding-right:4px !important; } .fiaon-rand { padding-left:18px !important; padding-right:18px !important; } }
  @media (prefers-color-scheme: dark) {
    .fiaon-karte, .fiaon-karte td { background-color:#ffffff !important; }
    .fiaon-karte td.fiaon-kopf { background-color:${NAVY} !important; }
    .fiaon-karte .fiaon-kopf td { background-color:transparent !important; }
    .fiaon-text, .fiaon-text font { color:#1f2937 !important; }
  }
  [data-ogsc] .fiaon-text, [data-ogsc] .fiaon-text font { color:#1f2937 !important; }
  [data-ogsb] .fiaon-karte { background-color:#ffffff !important; }
</style>
<title>${b.titel.replace(/<br \/>/g, " ")}</title>
</head>
<body style="margin:0;padding:0;background:#f0f4fa;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#f0f4fa;">${b.preheader}&#8203;&#847;&#847;&#847;&#847;&#847;&#847;&#847;&#847;&#847;&#847;&#847;&#847;&#847;&#847;&#847;</div>
  <!-- 04.09.2026: KEIN background-image mehr. Gmails Dunkelmodus behandelt
       einen Verlauf als Bild und invertiert ihn nicht — den Text darüber aber
       schon. Ergebnis: heller Text auf hellem Grund. Eine reine Farbe
       invertiert Gmail zusammen mit dem Text, beides bleibt lesbar. -->
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" bgcolor="#f0f4fa" style="background-color:#f0f4fa;">
    <tr><td class="fiaon-aussen" align="center" style="padding:30px 12px 44px;">

      <table role="presentation" class="fiaon-karte fiaon-rahmen" cellpadding="0" cellspacing="0" width="600" bgcolor="#ffffff" style="width:600px;max-width:100%;background-color:#ffffff;border-radius:18px;overflow:hidden;box-shadow:0 6px 28px rgba(15,32,68,.10);">

        <tr><td class="fiaon-kopf fiaon-rand" style="background:${NAVY};background-image:linear-gradient(135deg,#12264f,${NAVY_TIEF});padding:26px 34px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr>
            <td style="line-height:0;">${markeMailImg(b.bereich === "business" ? "global-weiss" : "weiss", 21)}</td>
            <td align="right" style="font:400 12px/1 ${SCHRIFT};color:#93c5fd;">${b.kopfSatz ?? KOPF_SATZ}</td>
          </tr></table>
        </td></tr>
        ${hero}${b.feier ? `<tr><td style="line-height:0;font-size:0;background:#ffffff;"><img src="${b.feier.bild}" width="600" alt="${b.feier.bildAlt}" style="display:block;width:100%;max-width:600px;height:auto;border:0;font:600 18px/1.4 ${SCHRIFT};color:${NAVY};text-align:center;" /></td></tr>` : ""}

        <tr><td class="fiaon-rand" style="padding:${b.feier ? "6px 34px 26px" : "34px 34px 26px"};">
            ${b.feier ? feierOben(b) : `${marke}
            <h1 style="margin:0 0 18px;font:700 25px/1.3 ${SCHRIFT};color:${NAVY};letter-spacing:-.01em;">${b.titel}</h1>`}
            ${absaetze}${b.signatur && !b.signaturUnten ? `\n            ${b.signatur}` : ""}
            ${leiste}
            ${daten}
            ${bild}
            ${oben ? "" : knopf}
            ${knopf2}${kalender}
            ${fussnote}${anhang}${b.signatur && b.signaturUnten ? `\n            ${b.signatur}` : ""}
        </td></tr>
        ${ziel}

        <tr><td class="fiaon-rand" style="padding:0 34px;"><div style="height:1px;background:${LINIE};"></div></td></tr>

        <tr><td class="fiaon-rand" style="padding:22px 34px 30px;">
          <p style="margin:0 0 10px;font:400 13px/1.6 ${SCHRIFT};color:${LEISE};">
            ${b.fragenSatz ?? (b.du ? "Fragen? Antworte einfach auf diese E-Mail — sie landet direkt bei uns." : r.fragen)}
          </p>
          <p style="margin:0;font:400 12px/1.6 ${SCHRIFT};color:#9ca3af;">
            FIAON LTD · <a href="${b.bereich === "business" && !b.fussStartseite ? `${BASIS_URL}/business` : BASIS_URL}" style="color:#9ca3af;">${b.bereich === "business" && !b.fussStartseite ? "fiaon.com/business" : "fiaon.com"}</a> ·
            <a href="${BASIS_URL}/impressum${b.bereich === "business" ? "?bereich=business" : ""}" style="color:#9ca3af;">${r.impressum}</a> ·
            <a href="${BASIS_URL}/datenschutz${b.bereich === "business" ? "?bereich=business" : ""}" style="color:#9ca3af;">${r.datenschutz}</a><br />
            ${b.rechtsSatz ?? RECHTS_SATZ}
          </p>
          ${abmelden}
        </td></tr>

      </table>

      ${b.persoenlich ? "" : `<p style="margin:18px 0 0;font:400 11px/1.5 ${SCHRIFT};color:#9aa7bd;">${b.du ? "Diese Nachricht wurde automatisch erstellt." : b.automatischSatz ?? r.automatisch}</p>`}
    </td></tr>
  </table>
</body>
</html>`;
}

/**
 * Die Raten-Leiste: „Rate X von 12" als Segmente.
 *
 * Sie steht als %%RATENLEISTE:nr:von%%-Marke im Roh-HTML, weil `nr` meist ein
 * Platzhalter ist ({{params.rate_nr}}): Erst füllt der Motor die Platzhalter,
 * DANN ersetzt `ratenLeisteEinsetzen` die Marke — mit der echten Zahl.
 */
export function ratenLeisteEinsetzen(html: string): string {
  return html.replace(/%%RATENLEISTE:([^:]*):(\d+)%%/g, (_, nrRoh: string, vonRoh: string) => {
    const von = Number(vonRoh) || 12;
    const nr = Math.max(0, Math.min(von, Number(String(nrRoh).replace(/[^0-9]/g, "")) || 0));
    const zellen = Array.from({ length: von }, (_, i) =>
      `<td style="height:10px;border-radius:4px;background:${i < nr ? BLAU_HELL : "#dbe4f0"};"></td>${i < von - 1 ? `<td style="width:5px;"></td>` : ""}`).join("");
    return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:2px 0 6px;"><tr>${zellen}</tr></table>
    <p style="margin:0 0 20px;font:600 13px/1 ${SCHRIFT};color:${LEISE};">Rate ${nr || "?"} von ${von} — jede gezahlte Rate baut Ihre Historie weiter auf.</p>`;
  });
}

/**
 * Der Text-Teil derselben Mail — für Spamfilter und Nur-Text-Leser.
 * Bewusst schlicht: Titel, Absätze, Daten, der Link des Knopfs.
 *
 * `titelFuellen` (18.09.2026): Der Titel steht hier in Großbuchstaben. Vorher
 * wurde er VOR dem Füllen großgeschrieben — aus „{{params.monat_text}}" wurde
 * „{{PARAMS.MONAT_TEXT}}", der Motor fand dazu keinen Wert, und im Text-Teil
 * des Monatsberichts fehlte der Monat. Der Motor reicht seine Füllfunktion
 * herein; ohne sie bleibt es beim Rohtext (Freitext hat keine Platzhalter).
 */
export function mailText(b: MailBaustein, titelFuellen: (s: string) => string = (s) => s): string {
  const r = RAHMEN[b.sprache === "en" ? "en" : "de"];
  const ohneTags = (s: string) => s.replace(/<[^>]+>/g, "");
  const knopfText = b.knopf ? `${b.knopf.text}: ${b.knopf.url}` : "";
  const hoch = b.knopf && b.knopfNach ? b.knopfNach : 0;
  return [
    `FIAON — ${b.kopfSatz ?? KOPF_SATZ}`,
    "",
    titelFuellen(b.titel).replace(/<br \/>/g, " ").toUpperCase(),
    "",
    ...(b.feier ? [`${b.feier.karte.label}: ${ohneTags(b.feier.karte.wert)} (${ohneTags(b.feier.karte.unter)})`, ""] : []),
    ...(hoch ? [...b.absaetze.slice(0, hoch).map(ohneTags), "", knopfText, ...(b.knopfZeile ? [ohneTags(b.knopfZeile)] : []), "", ...(b.feier?.mensch ? [`${ohneTags(b.feier.mensch.titel)}. ${ohneTags(b.feier.mensch.text)}`, ""] : []), ...(b.punkte ?? []).map((x, i) => `${b.feier ? `${i + 1}. ` : ""}${x.titel}${b.feier ? ":" : ""} ${ohneTags(x.text)}`), "", ...b.absaetze.slice(hoch).map(ohneTags)] : b.absaetze.map(ohneTags)),
    // E-487: die Unterschrift zur Karte (nur wenn die Vorlage sie trägt — sonst kein Byte anders).
    ...(b.signaturText ? [b.signaturText] : []),
    ...(b.daten?.length ? ["", ...b.daten.map((d) => `${d.label}: ${ohneTags(d.wert)}`)] : []),
    ...(b.knopf && !hoch ? ["", knopfText] : []),
    ...(b.knopf2 ? [`${b.knopf2.text}: ${b.knopf2.url}`] : []),
    // E-263: die Kalender-Verweise, je einer mit Adresse.
    ...(kalenderWorte(b)?.verweise.map((v) => `${v.textLang}: ${v.url}`) ?? []),
    ...(kalenderWorte(b)?.nachsatz ? [String(kalenderWorte(b)?.nachsatz)] : []),
    ...(b.fussnote ? ["", ohneTags(b.fussnote)] : []),
    // E-240 (25.09.2026): die Pflichtabschnitte auch im Text-Teil — Überschrift groß, Absätze ohne Tags.
    ...(b.anhang?.length ? b.anhang.flatMap((a) => ["", a.titel.toUpperCase(), ...a.absaetze.map((x) => ohneTags(x))]) : []),
    ...(b.karteZiel ? ["", KARTE_SATZ] : []),
    "",
    "—",
    b.bereich === "business" && !b.fussStartseite ? r.textFuss.replace("fiaon.com ·", "fiaon.com/business ·") : r.textFuss,
    b.rechtsSatz ?? RECHTS_SATZ,
    ...(b.abmeldeUrl ? [`${r.abmeldenText}: ${b.abmeldeUrl}`] : []),
  ].join("\n").replace(/%%RATENLEISTE:[^%]*%%/g, "");
}
