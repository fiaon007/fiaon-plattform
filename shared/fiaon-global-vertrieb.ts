// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL AM TELEFON — WAS DER VERTRIEB SAGT UND SCHREIBT (17.09.2026, E-188 · neu gefasst E-556, 08.12.2026)
//
// ── WARUM DIESE DATEI ──────────────────────────────────────────────────────
// Die Texte des Firmen-Cockpits (/agent/firmen) stehen HIER, an einer Stelle — nicht verteilt auf eine Client-Datei und
// zwei Server-Routen:
//   · der Leitfaden (Klappe „Der Leitfaden fürs Firmengespräch“) und die Klappe „Angebot gemeinsam öffnen“ (Oberfläche),
//   · die Info-Mail (Server, Route /agent/firmen/:id/mail, Versand wie bisher),
//   · die Anweisung für die KI-Vorbereitung (Server).
// Feste Sätze kommen per Import aus shared/fiaon-global-saetze.ts, Beträge aus SAETZE_BETRAEGE — nichts davon ist getippt.
// Was es dort nicht gibt, steht wörtlich im Team-Leitfaden vom 08.12.2026 (Fassung 2, mit den Prüfwerkzeugen geprüft).
// scripts/pruef-pakete.ts (Abschnitt 4) schickt jeden Kundensatz und jede Info-Mail-Fassung durch die Wände.
//
// ── E-556 (08.12.2026): VORHER → NACHHER ───────────────────────────────────
// Vorher: vier Pakete mit Preisliste aus dem Katalog, „Einmalpreis/Festpreis“, „Team vor Ort in den USA“, „Global VIP“,
// Partner-Steuerberater auf Ihr Mandat, das Kapital für Europa samt Institut-Satz, Justin führt das Gespräch.
// Nachher: EIN Produkt (E-509/E-510). Ablauf und Sätze wie im Team-Leitfaden: Erstanruf → Termin; das Erstgespräch führt die
// Gesprächsperson (Chefbüro „Gespräche führt“); das Angebot entsteht im Honorarrechner (Deutschland und Schweiz mit Kapital,
// am besten gemeinsam im Gespräch) oder persönlich bei Justin. Länder nach LAENDER_REGELN: Österreich ohne Finanzierung,
// Konto, Karte und Beträge; Schweiz ohne Konto-/Karten-Zusage; ein unbekanntes Land so vorsichtig wie Österreich.
//
// ── E-556 RUNDE 2 (08.12.2026 abends, nach der Gegenprüfung): VORHER → NACHHER ──
//   · Kaltakquise (K5): Die Klappe kannte nur „Sie hatten sich gemeldet …“ → dazu der Einstieg für eine Firma, die sich NICHT
//     gemeldet hat (POSITIONIERUNG bzw. [AT] POSITIONIERUNG-AT + „Passt es gerade für drei Minuten?“); die KI-Anweisung weiß,
//     ob Lead oder Kaltakquise, und erfindet kein Vorhaben.
//   · Info-Mail (K16, K20): Österreich/unbekannt ohne „So arbeiten wir: 1.“ (ein Punkt, doppelt zu POSITIONIERUNG-AT); ein anderes
//     Land mit S10 statt des DACH-Steuersatzes; ein Lead nach „macht den Antrag“ (Deutschland, Schweiz) bekommt den Weg zum Angebot.
//   · Honorarrechner (T10): Pfad aus fiaon-global-wege.ts (globalStartPfad) statt aus fiaon-global-verkauf.ts — vorher hing das
//     Firmen-Cockpit (und die Global-Akte) am ganzen Vertragsmotor.
//   · globalPreisZeile (die vier Paketpreise, nur noch für den Copilot) ist gelöscht → globalCopilotZeile (T6/K11).
//
// ── E-556 RUNDE 3 (09.12.2026, nach der zweiten Gegenprüfung): VORHER → NACHHER ──
//   · Österreich wird nicht kalt angerufen und nicht kalt angeschrieben (K2-1): der Einstieg „[AT] … Passt es gerade für drei
//     Minuten?“ ist eine Anweisung geworden; die Info-Mail-Route sperrt die Kaltakquise-Mail nach Österreich (infoMailAtKalt),
//     die KI-Vorbereitung bekommt denselben Hinweis.
//   · EIN Kaltakquise-Einstieg für Deutschland und die Schweiz (K2-2): vorher POSITIONIERUNG (mit „Unternehmensberatung“ und
//     Finanzierung im ersten Satz) → der erste Satz von POSITIONIERUNG-AT und die Frage aus dem Team-Leitfaden.
//   · Info-Mail an ein anderes Land (K2-5): vorher mit „Konten — Karten“, Finanzierung, S2 und S11 → Konto und Karte wie die
//     Schweiz (KONTO-CH), Finanzierung nur im Gespräch; das Honorar (S12) bleibt.
//   · Lead nach „macht den Antrag“ (K2-8): der Weg zum Angebot im Honorarrechner nur, wenn seine Antworten Kapital zeigen und
//     weder ein Rahmen ab 1 Mio. US-$ noch eine bestehende US-Gesellschaft dagegen spricht (leadAngebotImHonorarrechner).
//   · Unter dem Knopf „Info-Mail senden“ steht die Fassung dieser Karte (K2-16, infoMailHinweis); die Copilot-Zeile kennt die
//     Länderregel für Konto, Karte und Finanzierung (K2-17).
//
// ── E-576 (17.12.2026, Justin 16.12.: „Österreich FMA Regel löschen und behandeln wie jeden Klienten“): VORHER → NACHHER ──
//   · Team-Texte (Leitfaden, Klappe „Angebot gemeinsam öffnen“, KI-Vorbereitung, Copilot-Zeile): Vorher hatte Österreich eigene
//     Sätze ([AT] POSITIONIERUNG-AT, S17, HONORAR-AT) und Verbote (nie Finanzierung, Konto, Karte, Beträge). Nachher hört ein
//     Klient aus Österreich dieselben Sätze wie in Deutschland; die Marken heißen [DE/AT] (vorher [nur DE]) und [DE/AT/CH]
//     (vorher [DE/CH]). Die Schweiz behält ihre Regel (Konto und Karte nie zusagen, KONTO-CH).
//   · Der Weg zum Angebot: Deutschland, Österreich und Schweiz mit Kapital unter 1 Mio. US-$ → das persönliche Angebot
//     („Persönliches Angebot erstellen“, E-578). Der Honorarrechner ist Zweitweg und gilt weiter nur für Deutschland und die
//     Schweiz (aus Österreich nimmt er nur eine Anfrage an). Andere Länder, ab 1 Mio., bestehende LLC, ohne Kapital: Justin.
//   · „Land unbekannt“: vorher „so vorsichtig wie Österreich“ → nachher zuerst nach dem Wohnsitz fragen.
//   · BLEIBT: keine Kaltakquise nach Österreich (Justin 29.10.2026, E-458) — Einstieg, Sperre der Info-Mail, Hinweise.
//   · BLEIBT (Auftrag 17.12.2026): der Inhalt der Info-Mail (vorsichtige Fassung für Österreich und ein unbekanntes Land) und die
//     Länder-Erkennung („Österreich gewinnt immer“). Mara (Radar) liest die Leitfaden-Sätze weiter nach der alten Regel
//     (server/lib/fiaon-radar-faden.ts, LEITFADEN_MARKEN).
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_PFLICHTHINWEIS } from "./fiaon-global";
// E-556 Runde 2 (T10): globalStartPfad statt verkaufPfad (fiaon-global-verkauf.ts zieht den Vertragsmotor nach) — dieselben Pfade
// /business/start und /en/business/start.
import { GLOBAL_GESPRAECH_URL, globalStartPfad } from "./fiaon-global-wege";
import {
  SAETZE_BETRAEGE, GELD_ZURUECK, LAENDER_REGELN, satz, weitererSatz, beleg, handlung, sechsSchritte, vierSchritte,
  type SatzLand,
} from "./fiaon-global-saetze";
import { FIAON_FIRMA } from "./fiaon-firma";
// E-556 Runde 3: dazu mailDomainAus (landWieLeadLage) und der Typ der Formular-Antworten (leadAngebotImHonorarrechner).
import { landAusTelefon, mailDomainAus, type LeadAntwort } from "./fiaon-global-lead";
// E-556 Runde 3: dazu leadLand (landWieLeadLage) und willKapital (leadAngebotImHonorarrechner) — dieselben Regeln wie W und N.
import { gespraechspersonFuerText, leadLand, landKuerzel, willKapital } from "./fiaon-global-lead-texte";
import { GLOBAL_WA_TELEFON_SATZ } from "./fiaon-whatsapp-erlaubnis";

// E-556 Runde 2 (T6/K11), vorher → nachher: Hier stand globalPreisZeile() — die vier Paketpreise (Global Struktur 2.499 € …),
// zuletzt nur noch für die Copilot-Anweisung. Gelöscht; der Copilot liest jetzt globalCopilotZeile() (unten).

/**
 * E-556: Der Honorarrechner als volle Adresse (Mail, Zwischenablage, Cockpit). Runde 2 (T10): Pfad aus globalStartPfad()
 * (fiaon-global-wege.ts, ohne Paket) — vorher verkaufPfad() aus fiaon-global-verkauf.ts. Ergebnis gleich:
 * https://fiaon.com/business/start bzw. https://fiaon.com/en/business/start.
 */
export function honorarrechnerUrl(sprache: "de" | "en" = "de"): string {
  return `https://fiaon.com${globalStartPfad(undefined, sprache === "en" ? "en" : "de")}`;
}

// ── DER LEITFADEN ───────────────────────────────────────────────────────────
export interface LeitfadenSatz {
  text: string;
  /**
   * true = ein Satz, den der Mitarbeiter dem KUNDEN sagt (Sie-Form, passiert die Wortwand). false = eine Anweisung an den
   * Mitarbeiter (Du-Form; darf die verbotenen Wörter NENNEN, um sie zu verbieten).
   */
  kunde: boolean;
}
export interface LeitfadenBlock { t: string; s: LeitfadenSatz[] }

const k = (text: string): LeitfadenSatz => ({ text, kunde: true });
const intern = (text: string): LeitfadenSatz => ({ text, kunde: false });

// E-556: Office-Texte nennen keinen Namen — wer das Erstgespräch führt, steht zur Laufzeit im Chefbüro („Gespräche führt“).
const GP = "[Gesprächsperson]";
const GRUENDER = "Justin Schwarzott";
const FIRMA = FIAON_FIRMA.name;
/** Der erste Satz eines festen Wortlauts (bis zum ersten Punkt mit Leerzeichen danach). */
const ersterSatz = (t: string): string => { const i = t.indexOf(". "); return i < 0 ? t : t.slice(0, i + 1); };
/** „Wir bereiten jeden Antrag bei Instituten vollständig vor; Sie stellen ihn selbst.“ — der erste Satz von S2. */
const S2_KURZ = ersterSatz(satz("S2"));
/** WEITERE_SAETZE.ZAHLUNG ohne „Kein Abo, keine Abbuchung.“ — den zweiten Satz sagt der Team-Leitfaden nicht (Bauplan Regel 1). */
const ZAHLUNG_SATZ = `Sie zahlen per Rechnung und Überweisung an die ${FIRMA}.`;
/** Satz 2 von S8, wörtlich im Team-Leitfaden („Den Weg zeigen“) — ohne den Partner-Satz, mit dem S8 endet. */
const KREDIT_SATZ = "Wir gründen Ihre Gesellschaft und bereiten Ihre Anträge vor; Kredite vergeben und vermitteln wir nicht.";
const FAST_TRACK_SATZ = `Fast-Track auf Wunsch: ${SAETZE_BETRAEGE.de.fastTrack} für Vorrang in allen Schritten. Sie wählen ihn in Ihrem Angebot.`;
const HONORAR_VORAB = "Ihr Honorar sehen Sie vorab im Honorarrechner auf fiaon.com, bevor Sie sich festlegen.";
const ZWEI_ZEITEN = "Am [Tag] um [Uhrzeit] Uhr oder am [Tag] um [Uhrzeit] Uhr ist ein Termin frei. Was passt Ihnen besser?";
const ANGEBOT_BEREIT = "Ihr Angebot liegt für Sie bereit. Bitte wählen Sie Ihren Rahmen und unterzeichnen Sie.";
/**
 * Der erste Satz des Sonderwegs „anderes Land“ aus dem Team-Leitfaden (Abschnitt 3). E-556 Runde 3 (Fund K2-5): als EIN Wortlaut
 * für die Leitfaden-Klappe und die Info-Mail an ein anderes Land (dort steht er statt der Schritte zu Konten und Finanzierung).
 */
const ANDERES_LAND_SATZ = "Für Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich.";
/**
 * Für welche Länder ein Schritt gilt: Konten und Karten (3, 4) Deutschland und Österreich, Finanzierung (5, 6) Deutschland,
 * Österreich und Schweiz. E-576 (17.12.2026), vorher → nachher: [nur DE] → [DE/AT], [DE/CH] → [DE/AT/CH] — Österreich wie
 * Deutschland. Die Schweiz bleibt ohne Schritt 3 und 4 (dort KONTO-CH).
 */
const SCHRITT_MARKE: Readonly<Record<number, string>> = { 3: " [DE/AT]", 4: " [DE/AT]", 5: " [DE/AT/CH]", 6: " [DE/AT/CH]" };

/**
 * E-556: Die Klappe „Angebot gemeinsam öffnen“ im Cockpit (Team-Leitfaden Abschnitt 3 „Angebot im Gespräch öffnen“).
 * Ersetzt „Abschluss am Telefon“ (Paket-Auswahl und Bestellformular). Steht auch im Leitfaden-Block „Angebot und Abschluss“.
 * E-576 (17.12.2026), vorher → nachher: „Nur Deutschland und Schweiz … Österreich, andere Länder …: persönlicher Weg (Justin legt
 * das Angebot an)“ → Deutschland, Österreich und Schweiz bekommen das persönliche Angebot (Knopf E-578); der Honorarrechner ist der
 * Zweitweg für Deutschland und die Schweiz (aus Österreich nimmt er nur eine Anfrage an). Die Kundensätze bleiben Zeichen für Zeichen.
 */
export const GLOBAL_ANGEBOT_OEFFNEN: LeitfadenSatz[] = [
  intern("Deutschland, Österreich und Schweiz, mit Kapital, unter 1 Mio. US-$ — am besten im Erstgespräch: das persönliche Angebot. Es entsteht mit „Persönliches Angebot erstellen“ an der Karte (das dürfen die zuständige Person für FIAON Global und die Leitung); dort kommen auch der Link und fertige Sätze für WhatsApp und Mail. Andere Länder, ab 1 Mio., bestehende LLC oder ohne Kapital: persönlicher Weg (Justin legt das Angebot an)."),
  // E-584 (17.12.2026, Justin): Beim persönlichen Angebot sieht der Kunde „Prüfung starten“ — nie „zahlungspflichtig“ vor der Entscheidung.
  intern("Beim persönlichen Angebot klickt der Kunde auf seiner Seite „Prüfung starten“ — das kostet ihn nichts und bindet ihn nicht. Justin und die Gesprächsperson bekommen die Mail mit der Einschätzung; nach Justins Freigabe unterschreibt der Kunde auf derselben Seite, und der Vertrag steht. Danach kommt im Office der Auftrag „Ergebnis melden“."),
  intern("Zweitweg, nur Deutschland und Schweiz: der Honorarrechner — aus Österreich nimmt er nur eine Anfrage an. Die Sätze dafür:"),
  k(`„Ihr persönliches Angebot fordern Sie auf fiaon.com im Honorarrechner an. ${weitererSatz("SCHLUSS")}“`),
  k("„Danach öffnet sich Ihr persönliches Angebot; Ihren Auftrag erteilen Sie online. Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande. Vorher zahlen Sie nichts.“"),
  // E-556 Runde 2 (T10): der Pfad aus globalStartPfad() (vorher verkaufPfad()) — gleich: fiaon.com/business/start.
  k(`„Haben Sie gerade einen Computer vor sich? Dann öffnen Sie bitte fiaon.com${globalStartPfad(undefined, "de")} — ich bleibe am Telefon.“`),
  intern(`So führst du ihn: Schwerpunkte › Regler Kapitalrahmen › Honorarübersicht › „${handlung("angebot")}“. Das Angebot öffnet sich, der Link kommt zusätzlich per Mail.`),
  k(`„${ANGEBOT_BEREIT}“`),
  // E-570 (14.12.2026, Justin): geprüft wird von Compliance-Team und Geschäftsführung; das Ergebnis meldet die Gesprächsperson.
  k("„Danach prüft unser Compliance-Team Ihren Auftrag gemeinsam mit unserer Geschäftsführung und antwortet Ihnen innerhalb von sieben Tagen per E-Mail. Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande. Vorher zahlen Sie nichts.“"),
  intern("Unterschreibt er im Gespräch, fällt Anruf 1 weg — Justin und die Gesprächsperson bekommen die Unterschrift mit Einschätzung (Vorgespräch aus der Karte + KI) automatisch per Mail; nach Justins Entscheidung kommt im Office der Auftrag „Ergebnis melden“. Hat er keinen Computer vor sich oder will er überlegen: den Satz bei „Ich muss es mir noch überlegen“ sagen und Anruf 1 für den nächsten Tag festmachen."),
  intern("Der Honorarrechner gründet nur in Delaware. Will der Kunde Florida oder Wyoming:"),
  k("„Ihr Angebot aus dem Honorarrechner gilt für Delaware. Florida oder Wyoming wählen Sie im Gespräch mit uns.“"),
];

/**
 * Die Klappe „Der Leitfaden fürs Firmengespräch“ — Erstanruf, Erstgespräch, Angebot, Einwände (E-556, Team-Leitfaden 08.12.2026).
 * Vorher (E-188): Öffner, vier Einstiege, Paketpreise, „Team vor Ort“, Abschluss mit Auftragslink je Paket.
 * Achtung: global-logik.ts (Kasten „Was ich dem Kunden NICHT zusage“) sucht je genau EINE Anweisung, die mit „NIE zusagen“ bzw.
 * „Steuer und Recht“ beginnt, und je EINEN Kundensatz mit „„Bekomme ich dann sicher“ bzw. „„Spare ich damit Steuern“.
 */
export function globalLeitfaden(): LeitfadenBlock[] {
  return [
    { t: "Vor jedem Anruf", s: [
      intern("Dein Ziel im Erstanruf: ein fester Termin fürs Erstgespräch — mehr nicht. Über Preise, Bank und Kapital spricht die Gesprächsperson im Erstgespräch."),
      intern("Karte lesen (30 Sekunden): was schon war, wann und wo er sich gemeldet hat, was er im Formular angekreuzt hat (Start, Kapitalrahmen). Den Kapitalrahmen nur lesen, nie vorlesen."),
      // E-576 (17.12.2026), vorher → nachher: „Vorwahl +43 (Österreich) oder +41 (Schweiz)? Dann gelten die Länderregeln …“ →
      // nur die Schweiz hat noch eine Länderregel; Österreich wie Deutschland, aber weiter ohne Kaltakquise (E-458).
      intern("Vorwahl +41 (Schweiz)? Dann gilt die Länderregel unten bei „Was du nie sagst“. Vorwahl +43 (Österreich): dieselben Sätze wie für Deutschland — aber keine Kaltakquise. Steht schon ein Termin? Dann nicht anrufen."),
      intern("Plattform-Telefon: Gleich nach deinem Namen sagst du den Satz, der über dem grünen Knopf unter „Zu Beginn sagen“ steht. Antwort abwarten. Sagt er Nein: sofort „Ohne Aufzeichnung fortsetzen“ drücken und normal weitersprechen. Eine Aufnahme ohne Hinweis ist heimlich und strafbar (§ 201 StGB) — für dich selbst."),
    ]},
    // E-556 Runde 2 (Fund K5), vorher → nachher: Vorher kannte der Block nur den Lead („Sie hatten sich … gemeldet“) — eine
    // kalt angerufene Firma hätte einen falschen Satz gehört (der alte „Öffner“ fiel in Runde 1 weg). Nachher zwei Einstiege:
    // Lead wie im Team-Leitfaden; Kaltakquise nur mit festen Sätzen (POSITIONIERUNG bzw. [AT] POSITIONIERUNG-AT) und der Frage
    // aus dem Team-Leitfaden. Kein Satz beginnt mit „NIE zusagen“ oder „Steuer und Recht“ (der Akte-Kasten zählt sie).
    // E-556 Runde 3 (09.12.2026, Funde K2-1 und K2-2), vorher → nachher: Vorher zwei Kaltakquise-Einstiege — [DE/CH] mit
    // POSITIONIERUNG („Unternehmensberatung“ und Finanzierung im ersten Satz am Telefon; der Leitfaden-Prüfer des Teams schlug an)
    // und [AT] mit POSITIONIERUNG-AT (ein Einstieg für einen Anruf, den es nicht geben soll: Österreich wird nicht kalt angerufen,
    // Justin 29.10.2026, E-458). Nachher EIN Einstieg für Deutschland und die Schweiz, nur aus festen Sätzen (der erste Satz von
    // POSITIONIERUNG-AT und die Frage aus dem Team-Leitfaden — ohne „Unternehmensberatung“, ohne Finanzierung); für Österreich
    // eine Anweisung statt eines Satzes; „Land noch unklar“ heißt: zuerst nach dem Wohnsitz fragen (vorher: die Fassung Österreich).
    { t: "Erstanruf: Begrüßung und Bestätigung", s: [
      k("„Guten Tag Herr [Nachname], hier ist [Ihr Name] von FIAON Global.“"),
      intern("Plattform-Telefon: jetzt der Satz unter „Zu Beginn sagen“ — dann die Antwort abwarten."),
      intern("Hat er sich selbst gemeldet (Business-Lead — die Karte zeigt oben seine Stand-Leiste):"),
      k("„Sie hatten sich [gestern Abend] bei uns gemeldet, wegen Ihrer eigenen US-Gesellschaft. Passt es gerade für drei Minuten?“"),
      intern("Was in der Karte steht, fragst du nicht neu — du bestätigst es nur:"),
      k("„Sie möchten [so bald wie möglich] starten — stimmt das noch?“"),
      intern("Kaltakquise (nur Deutschland und Schweiz) — er hat sich NICHT gemeldet: nie „Sie hatten sich gemeldet“, kein Vorhaben und kein Interesse unterstellen. Nach der Begrüßung nur:"),
      k(`„${ersterSatz(weitererSatz("POSITIONIERUNG-AT"))} Passt es gerade für drei Minuten?“`),
      intern("Österreich: keine Kaltakquise — eine Firma aus Österreich rufst du nur an, wenn sie sich selbst gemeldet hat (Business-Lead)."),
      intern("Land noch unklar: zuerst nach dem Wohnsitz fragen."),
      intern("Steht das Land nicht in der Karte:"),
      k("„In welchem Land haben Sie Ihren Wohnsitz?“"),
    ]},
    // E-576 (17.12.2026), vorher → nachher: zwei Fassungen ([DE/CH] „… den Weg … und was er kostet“, [AT] „… wie wir Ihre
    // US-Gesellschaft gründen“) → EINE für Deutschland, Österreich und die Schweiz. Der Honorar-Hinweis nach dem Termin bleibt
    // [DE/CH]: Er schickt in den Honorarrechner, und der nimmt aus Österreich nur eine Anfrage an.
    { t: "Erstanruf: Nutzen und Termin", s: [
      k(`[DE/AT/CH] „Im Erstgespräch zeigt Ihnen ${GP} aus dem Büro von ${GRUENDER} in dreißig Minuten den Weg zu Ihrer US-Gesellschaft und was er kostet. ${ZWEI_ZEITEN}“`),
      intern("Immer zwei Zeiten zwischen 9 und 12 Uhr, die früheste zuerst, binnen 24 Stunden — nachmittags nur, wenn er es selbst will. Gebucht wird mit „Termin bei Justin eintragen“: Der Knopf heißt noch so, bucht aber in die freien Zeiten der Gesprächsperson."),
      k("„Entscheiden Sie das allein, oder ist noch jemand dabei? Dann laden wir ihn gern zum Erstgespräch mit ein.“"),
      intern("Nach dem Termin, damit er gut vorbereitet kommt (nur Deutschland und Schweiz — der Honorarrechner nimmt aus Österreich nur eine Anfrage an):"),
      k(`[DE/CH] „${HONORAR_VORAB}“`),
    ]},
    { t: "Erstanruf: Festmachen", s: [
      k("„An welche E-Mail-Adresse darf ich Ihnen die Bestätigung schicken?“"),
      k("„Wir rufen Sie zur vereinbarten Zeit von der Nummer [Nummer] an. Speichern Sie die gern unter ‚FIAON Global‘, dann erkennen Sie uns.“"),
      k("„Falls etwas dazwischenkommt: In der Bestätigungsmail verschieben Sie mit einem Klick.“"),
      intern(`WhatsApp nur mit diesem Satz, wörtlich vorgelesen — erst danach setzt du das Häkchen in der Karte: ${GLOBAL_WA_TELEFON_SATZ.de}`),
      intern("Fragt er im Erstanruf nach Kosten, Honorar oder Bank:"),
      k(`„Das bespricht ${GP} im Erstgespräch genau mit Ihnen. Dafür nehmen wir uns Zeit.“`),
      // E-576 (17.12.2026), vorher → nachher: „Österreich: nur den Termin vereinbaren — nichts zu Kapital, Konto oder Karte. Fragt er
      // nach: [AT] „Ihr weiteres Vorhaben besprechen wir persönlich.“ (S17)“ → entfällt; Österreich hört den Satz darüber.
    ]},
    // E-576 (17.12.2026), vorher → nachher: „Österreich: statt der sechs Schritte nur [AT] POSITIONIERUNG-AT“ und das Honorar
    // [AT] HONORAR-AT ohne Betrag → entfällt; Österreich hört die sechs Schritte und das Honorar wie Deutschland ([DE/AT], [DE/AT/CH]).
    { t: "Erstgespräch: den Weg zeigen", s: [
      intern("Für die Gesprächsperson, rund 30 Minuten: zuhören (Vorhaben, Firma, Kapital, Zeitplan), den Weg zeigen, das Honorar erklären, bei Deutschland, Österreich und Schweiz das Angebot gemeinsam öffnen. „Was wir tun“ immer ganz sagen, nie kürzen."),
      k(`„${beleg("rolle")}“`),
      ...sechsSchritte("de", "DE").schritte.map((x) => k(`Schritt ${x.nr} · ${x.titel}${SCHRITT_MARKE[x.nr] ?? ""} — „${x.satz} ${x.bedingung}“`)),
      intern("Schweiz: ohne Schritt 3 und 4 — statt dessen:"),
      k(`[CH] „${weitererSatz("KONTO-CH")}“`),
      intern("Das Honorar (Deutschland, Österreich und Schweiz) — den Euro-Betrag des Erfolgshonorars nennst du nur aus dem Angebot des Kunden:"),
      k(`[DE/AT/CH] „${satz("S12")}“`),
      k(`[DE/AT/CH] „${FAST_TRACK_SATZ}“`),
      k(`[DE/AT/CH] „${ZAHLUNG_SATZ}“`),
    ]},
    { t: "Angebot und Abschluss", s: [
      intern("In der Karte stehen diese Sätze auch hinter dem Knopf „Angebot gemeinsam öffnen“. Den Link zum Honorarrechner holst du mit „Honorarrechner-Link kopieren“."),
      ...GLOBAL_ANGEBOT_OEFFNEN,
      intern("Die Sonderwege:"),
      // E-576 (17.12.2026): [DE/CH, …] → [DE/AT/CH, …] — die Sonderwege gelten für Österreich wie für Deutschland.
      k(`[DE/AT/CH, ab 1 Mio. US-$] „${weitererSatz("MIAMI")} Senden Sie uns Ihre Anfrage; ${GRUENDER} stimmt den Termin mit Ihnen ab.“`),
      k(`[bestehende US-LLC] „Wir gründen nicht neu. ${weitererSatz("UNTERLAGEN-ZUERST")}“`),
      k("[DE/AT/CH, ohne Kapital] „Sie wünschen die Gesellschaft mit aktiver Betreuung, ohne Finanzierung. Senden Sie uns Ihre Anfrage; Ihr Angebot dazu erhalten Sie persönlich.“"),
      k(`[anderes Land] „${ANDERES_LAND_SATZ} Senden Sie uns Ihre Anfrage; wir melden uns bei Ihnen.“`),
      // E-576 (17.12.2026), vorher → nachher: „Unterschrift heißt „eingereicht“ …“ → „Beim Honorarrechner heißt die Unterschrift
      // „eingereicht“ …“. Seit dem persönlichen Angebot (E-578) gibt es zwei Wege; dieser Satz beschreibt sicher nur den Honorarrechner.
      intern("Beim Honorarrechner heißt die Unterschrift „eingereicht“ — noch kein Vertrag, keine Rechnung. NUR Justin nimmt an oder lehnt ab, binnen 7 Tagen; erst mit seiner Auftragsbestätigung kommt der Vertrag zustande. Bei einem Selbst-Angebot nie „freigegeben“ sagen — und nie „angenommen“ oder „Glückwunsch“ vor Justins Annahme."),
    ]},
    { t: "Einwände", s: [
      k("„Schicken Sie mir erst mal Infos.“ — „Gern. Am besten klären wir das im Erstgespräch genau für Ihren Fall. Darf ich Ihnen dafür am [Tag] um [Uhrzeit] Uhr einen Termin eintragen? Die Bestätigung kommt dann per E-Mail.“"),
      intern("Bleibt er bei „nur schriftlich“: Wunsch in die Notiz, Ergebnis-Knopf drücken, dann „Info-Mail senden“."),
      k("„Ich habe gerade keine Zeit.“ — „Verstehe. Wann darf ich Sie zurückrufen – heute Nachmittag oder morgen Vormittag?“"),
      k(`„Was kostet das?“ (im Erstanruf) — „Das bespricht ${GP} im Erstgespräch genau mit Ihnen. Dafür nehmen wir uns Zeit.“`),
      // E-576 (17.12.2026), vorher → nachher: [DE/CH] → [DE/AT/CH]; „„Was kostet das?“ [AT] — HONORAR-AT“ (ohne Betrag) entfällt.
      k(`„Was kostet das?“ (im Erstgespräch) [DE/AT/CH] — „${weitererSatz("HONORAR-SCHLUSS")} ${beleg("honorarVorab")}“`),
      intern("Ganz erklärst du das Honorar mit dem Satz S12 (oben bei „Erstgespräch: den Weg zeigen“)."),
      k(`„Das ist mir zu teuer.“ [DE/AT/CH] — „${weitererSatz("HONORAR-SCHLUSS")}“`),
      intern("Danach den Geld-zurück-Satz mit der Frist-Zeile (bei „Und wenn die Finanzierung nicht kommt?“)."),
      k("„Ich muss es mir noch überlegen.“ — „Gern. Ihr Angebot gilt bis [Datum aus dem Angebot]. Vorher zahlen Sie nichts. Darf ich mich am [Tag] noch einmal bei Ihnen melden?“"),
      k("„Muss ich dafür in die USA reisen?“ — „Für die Gründung müssen Sie nicht in die USA reisen. Sie wählen Bundesstaat und Namen und unterzeichnen von zu Hause aus — online, und einzelne US-Formulare von Hand per Scan.“"),
      k(`„Ist das seriös?“ — „${weitererSatz("LEITSATZ")} Ihr Vertragspartner ist die ${FIRMA}, London, eingetragen im Companies House, Nr. ${FIAON_FIRMA.companyNo}. Sie zahlen erst nach unserer Auftragsbestätigung, per Rechnung und Überweisung an die ${FIRMA}. ${ersterSatz(beleg("eigentum"))}“`),
      intern("Bei Deutschland, Österreich und Schweiz danach den Geld-zurück-Satz mit der Frist-Zeile."),
      k(`„Und wenn die Finanzierung nicht kommt?“ [DE/AT/CH] — „${satz("S7")} ${GELD_ZURUECK.de.mittel[0]}“`),
      intern("Die Frist-Zeile gilt nur für Verträge ab 16.11. (Fassung E-512). Hat der Kunde einen älteren Vertrag: nur den ersten Teil (S7) sagen, dann Justin fragen."),
      k(`„Wie läuft das mit der Bank?“ [DE/AT/CH] — „${S2_KURZ} ${satz("S5-C")}“`),
      // E-576 (17.12.2026): [nur DE] → [DE/AT] — Konto und Karte wie in Deutschland (S2); die Schweiz bleibt bei KONTO-CH.
      k(`„Bekomme ich dann sicher ein US-Konto und eine Karte?“ [DE/AT] — „${satz("S2")}“`),
      k(`„Bekomme ich ein US-Konto und eine Karte?“ [CH] — „${weitererSatz("KONTO-CH")}“`),
      k(`„Spare ich damit Steuern?“ — „${satz("S10")}“`),
      intern("Weitere Steuer- oder Rechtsfragen notierst du und gibst sie an Justin."),
      k(`„Passt das zu mir?“ — „${beleg("fuerWenNicht")}“`),
      // E-576 (17.12.2026), vorher → nachher: die Antwort war POSITIONIERUNG-AT („… Ihr weiteres Vorhaben besprechen wir persönlich.“)
      // → ein klares Ja: Österreich gehört dazu wie Deutschland und die Schweiz.
      k("„Ich wohne in Österreich. Geht das?“ — „Ja, sehr gern. Wir begleiten Unternehmer aus Deutschland, Österreich und der Schweiz.“"),
    ]},
    { t: "Was du nie sagst", s: [
      intern(`NIE zusagen oder andeuten: eine Karte, ein Konto, einen Rahmen oder Dollarbetrag, einen Zinssatz, eine Frist, eine Steuerersparnis, ein Darlehen. Keine Banknamen, keine Kartennamen, keine Limits, keine Zinsen oder Prozente als Zahl. Besser: „${S2_KURZ}“`),
      intern(`Steuer und Recht beantwortest du NICHT — auch nicht „nur kurz“. Zu Steuern nur: „${satz("S10")}“ Jede weitere Frage zu Steuer, Recht, Visum oder Aufenthalt notierst du und gibst sie an Justin.`),
      intern("„bis zu …“ → den genauen Betrag aus dem Angebot."),
      intern(`„Festpreis“, „Einmalpreis“, „Pakete“ → „Alle Beträge sind Endpreise.“ Die alten Global-Pakete gibt es nicht mehr — es gibt ein Produkt: „${weitererSatz("PRODUKTNAME")}“.`),
      intern("„garantiert“, „Garantie“, „Geld-zurück-Garantie“ → der Geld-zurück-Satz mit der Frist-Zeile (Deutschland, Österreich und Schweiz)."),
      intern(`„Die Bank entscheidet“, „Das Institut entscheidet“ — auch „entscheidet allein das Institut“ → „${satz("S5-C")}“`),
      intern(`„keine Zusage“, „unverbindlich“ → „${beleg("honorarVorab")}“`),
      intern(`„Beratung“, „beraten“, „Beratungsgespräch“ → „Erstgespräch“, „Gespräch“ oder „${beleg("rolle")}“`),
      intern("„kostenlos“ → „kostenfrei“. „Express“ → „Fast-Track“."),
      intern(`„Team vor Ort“, Partnername, Einkaufspreise, Provisionen → „${weitererSatz("UEBERGANG-EINREICHUNG")}“`),
      intern(`„Partner-Steuerberater“, „Partner-Anwälte“, „Recht und Steuern liegen bei Partnern …“ → noch nicht: Erst bestätigt Justin, welche Partner unter Vertrag sind. Bis dahin: „${satz("S10")}“`),
      intern(`„Kartenleiter“, „Steuerersparnis“, „Mantelgesellschaft“ → „${satz("S10")}“`),
      intern(`„Kein Abo, keine Abbuchung“ → „${ZAHLUNG_SATZ}“`),
      intern(`„Sie sind angenommen“ oder „herzlichen Glückwunsch“ vor Justins Annahme, „genehmigt“, „bewilligt“, „freigegeben“ bei einem Selbst-Angebot → „${ANGEBOT_BEREIT}“`),
      intern(`„Herr Schwarzott“ allein → „${GRUENDER}“ oder „unser Gründer ${GRUENDER}“.`),
      // E-576 (17.12.2026), vorher → nachher: „Österreich: nie „Finanzierung“, „Auszahlung“, Konto, Karte, Beträge, nie
      // „Unternehmensberatung“ → nur POSITIONIERUNG-AT, S17 und HONORAR-AT“ → Österreich wie Deutschland (wie im Rundgang „Was du
      // NIE versprichst“); „Land unbekannt: so vorsichtig wie bei Österreich.“ → zuerst nach dem Wohnsitz fragen.
      intern("Österreich: wie Deutschland — dieselben Sätze, dasselbe Angebot."),
      intern(`Schweiz: Konto oder Karte nie zusagen → „${weitererSatz("KONTO-CH")}“`),
      intern("Land unbekannt: zuerst nach dem Wohnsitz fragen — bis dahin nichts zu Konto, Karte und Beträgen."),
      intern(`Visum oder Aufenthalt (versprechen oder ausschließen) → „Die Frage nehme ich gern auf und gebe sie an ${GRUENDER} weiter.“`),
    ]},
  ];
}

// ── DIE INFO-MAIL ───────────────────────────────────────────────────────────
// Reiner Text, Sie-Form, passiert die Wände. Versendet wird sie von der Route /agent/firmen/:id/mail (E-476 Scheibe 4: Absender
// „FIAON Global“, höchstens eine je Firma je sieben Tage, Frequenzbremse). Hier steht nur, WAS drinsteht.
// E-476: „danke für das Gespräch eben“ nur nach einem ERREICHTEN Anruf; nach „nicht erreicht“ die eigene Fassung; ohne Anruf neutral.
// E-556 (08.12.2026), vorher → nachher: vorher Pakete mit Einmalpreis, „Team vor Ort“, Partner-Rollen, Kapital für Europa und die
// Geld-zurück-Zusage der Pakete; der Lead las „Die Pakete und den Festpreis … bespricht Justin Schwarzott“. Nachher: das eine
// Produkt, Länder nach LAENDER_REGELN, die Gesprächsperson beim Namen, der Honorarrechner als Weg (Deutschland und Schweiz).
export type InfoMailArt = "erreicht" | "nicht_erreicht" | "neutral";
/** Die Fragen-Seite (alle Antworten an einem Ort) — die Lead-Fassung verweist mit EINEM Satz darauf. */
export const GLOBAL_FRAGEN_URL = "https://fiaon.com/business/fragen";

/**
 * Wer das Erstgespräch führt — für „Ihr Erstgespräch führt …“ (E-556). `lage` aus gespraechsLageLesen() (Server):
 * Justin → „unser Gründer Justin Schwarzott“, sonst „<Name> aus unserem Team“, ohne brauchbaren Namen „ein Mitglied unseres Teams“.
 */
export function infoMailGespraechMit(lage: { justin: boolean; name: string | null }): string {
  if (lage?.justin) return `unser Gründer ${GRUENDER}`;
  const name = gespraechspersonFuerText(lage?.name);
  if (!name) return "ein Mitglied unseres Teams";
  return name === GRUENDER ? `unser Gründer ${GRUENDER}` : `${name} aus unserem Team`;
}

/**
 * Das Land für die Info-Mail (E-556): zuerst die Vorwahl (landAusTelefon), sonst die Mail-Endung .de/.at/.ch.
 * Eine Nummer außerhalb von Deutschland, Österreich und der Schweiz → „ANDERES“. Nichts erkennbar → null (vorsichtig wie Österreich).
 */
export function infoMailLand(telefon: unknown, email: unknown): SatzLand | null {
  const t = landAusTelefon(telefon);
  const mail = String(email ?? "").trim().toLowerCase().replace(/\.+$/, "");
  const at = mail.lastIndexOf("@");
  const endung = at > 0 ? (mail.slice(at + 1).split(".").pop() ?? "") : "";
  const ausMail: SatzLand | null = endung === "de" ? "DE" : endung === "at" ? "AT" : endung === "ch" ? "CH" : null;
  // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 2 — FMA/E-488): Österreich gewinnt immer. Vorher schlug eine deutsche Nummer
  // die Mail-Endung .at; nachher gilt Österreich, sobald Vorwahl ODER Mail-Endung dorthin zeigen. Sonst wie bisher.
  if (t.land === "AT" || ausMail === "AT") return "AT";
  if (t.land === "DE" || t.land === "CH") return t.land;
  if (t.land || (t.e164 && t.ausland)) return "ANDERES";
  return ausMail;
}

/**
 * E-556 Runde 4 (Gegenprüfung 3, Fund 2): das Land einer KARTE für Info-Mail, Sperre und Hinweise — bei einem Lead zuerst das Land
 * seiner Anfrage, sonst Vorwahl und Mail-Endung der Karte (infoMailLand); und Österreich gewinnt immer (sagt es die Anfrage ODER
 * die Karte, gilt Österreich). EINE Regel für Route und Cockpit. Rein.
 */
export function infoMailKartenLand(anfrageLand: SatzLand | null | undefined, telefon: unknown, email: unknown): SatzLand | null {
  const karte = infoMailLand(telefon, email);
  return anfrageLand === "AT" || karte === "AT" ? "AT" : (anfrageLand ?? karte);
}

/**
 * E-556 Runde 3 (09.12.2026, Funde T2-8 und K2-16): das Land einer ANFRAGE genau wie die Lead-Lage (leadLageLesen in
 * server/lib/fiaon-global-lead-post.ts) — die Spalte der Anfrage mit zwei Buchstaben, sonst die Vorwahl, sonst die Mail-Endung
 * .at/.ch/.de; über leadLand zu DE, AT, CH, ANDERES oder null (nichts erkennbar = unbekannt, so vorsichtig wie Österreich). Dieselbe
 * Reihenfolge wie W und N — für die Terminbestätigung, die Mail am Vortag und die Karte im Cockpit. Anders als infoMailLand
 * (die Karte einer Firma ohne Anfrage) zählt eine Nummer mit unbekannter Auslandsvorwahl hier nicht als „ANDERES“: Dann
 * entscheidet die Mail-Endung, wie in der Lead-Lage. Rein.
 */
export function landWieLeadLage(a: { land?: unknown; telefon?: unknown; email?: unknown } | null | undefined): SatzLand | null {
  return leadLand(landRohWieLeadLage(a));
}

/**
 * E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 2 — FMA/E-488): das Länderkürzel einer Anfrage, roh (zwei Buchstaben, z. B. „DE“,
 * „AT“, „US“) oder null — EINE Reihenfolge für die Lead-Lage (leadLageLesen, auch ihre Feiertage) und für landWieLeadLage: die Spalte
 * der Anfrage (Kürzel oder ausgeschrieben, landKuerzel) → die Vorwahl → die Mail-Endung .at/.ch/.de.
 * ÖSTERREICH GEWINNT IMMER: Sagt EINE der drei Quellen Österreich, gilt Österreich („im Zweifel die strengere Regel“, Bauplan
 * Regel 3). Vorher → nachher: Vorher gewann die Spalte — ein „DE“ dort hob die Österreich-Fassung auf, auch wenn Nummer UND
 * Mail-Adresse nach Österreich zeigten (Terminbestätigung mit „Weg zum Kapital“, Info-Mail mit Beträgen). Rein.
 */
export function landRohWieLeadLage(a: { land?: unknown; telefon?: unknown; email?: unknown } | null | undefined): string | null {
  const spalte = landKuerzel(a?.land);
  const vorwahl = landAusTelefon(a?.telefon).land;
  const domain = mailDomainAus(String(a?.email ?? "").trim().toLowerCase()) ?? "";
  const endung = /\.at$/.test(domain) ? "AT" : /\.ch$/.test(domain) ? "CH" : /\.de$/.test(domain) ? "DE" : null;
  if (spalte === "AT" || vorwahl === "AT" || endung === "AT") return "AT";
  return spalte || vorwahl || endung;
}

/**
 * E-556 Runde 2 (Fund K6): welche Fassung der Info-Mail hinausgeht — das Land, sonst „vorsichtig“ (Land unklar: wie Österreich,
 * ohne Beträge). Die Route gibt sie in der Antwort mit, das Cockpit nennt sie in der Erfolgsmeldung (INFO_MAIL_FASSUNG_WORT).
 */
export type InfoMailFassung = SatzLand | "vorsichtig";
export function infoMailFassung(land: SatzLand | null | undefined): InfoMailFassung {
  return land === "DE" || land === "CH" || land === "AT" || land === "ANDERES" ? land : "vorsichtig";
}
/** Wie das Cockpit die Fassung nennt („… als Fassung Schweiz“). Kein Kundentext. */
export const INFO_MAIL_FASSUNG_WORT: Readonly<Record<InfoMailFassung, string>> = {
  DE: "Fassung Deutschland",
  CH: "Fassung Schweiz (ohne Konto- und Kartensatz)",
  AT: "Fassung Österreich (ohne Beträge, ohne Honorarrechner)",
  // E-556 Runde 3 (Fund K2-5): vorher „(persönlicher Weg, ohne Honorarrechner)“ → dazu: Konto und Karte fehlen wie in der Schweiz.
  ANDERES: "Fassung anderes Land (persönlicher Weg: ohne Konto- und Kartensatz, ohne Honorarrechner)",
  vorsichtig: "vorsichtig: Land unklar, ohne Beträge",
};

// ── E-556 Runde 3 (09.12.2026, Funde K2-1 und K2-16): KEINE KALTAKQUISE-MAIL NACH ÖSTERREICH, DIE FASSUNG VOR DEM SENDEN ──
// Vorher → nachher: Eine Firma aus Österreich ohne Anfrage bekam nach „nicht erreicht“ oder ganz ohne Anruf die Kaltakquise-
// Fassung — eine kalte Werbe-Mail nach Österreich, die Justin ausgeschlossen hat (29.10.2026, E-458; der Radar schreibt aus
// demselben Grund nur Deutschland und die Schweiz an, RADAR_LAENDER_AKTIV). Nachher sperrt die Route sie (409), und das Cockpit
// sagt es schon vor dem Klick. EINE Regel für beide Seiten: infoMailAtKalt. Kein Kundentext.
/** Der Satz der Route (409), wenn die Info-Mail eine Kaltakquise-Mail nach Österreich wäre. */
export const INFO_MAIL_AT_KALT = "Nach Österreich geht keine Kaltakquise-Mail — nur nach einem Gespräch mit Interesse oder an einen Lead, der sich selbst gemeldet hat.";
/** Dasselbe kurz — die Zeile unter dem Knopf „Info-Mail senden“ (der Knopf ist dann aus). */
export const INFO_MAIL_AT_KALT_KURZ = "Nach Österreich geht keine Kaltakquise-Mail.";
/**
 * Was Route und Cockpit dafür über die Karte wissen: das Land (bei einem Lead zuerst aus seiner Anfrage, sonst Vorwahl und
 * Mail-Endung; Österreich gewinnt immer — infoMailKartenLand), ob sie ein Business-Lead ist, und ob der letzte Anruf mit SEINEM JA
 * endete (infoMailNachJa — vor Runde 4: mit irgendeinem „Erreicht — …“).
 */
export interface InfoMailKarte { land: SatzLand | null; lead: boolean; erreicht: boolean }
/**
 * E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 3): Endete der Anruf mit seinem Ja? „Erreicht — Interesse“, „Erreicht — Termin
 * vereinbart“ oder „Erreicht — macht den Antrag“. Vorher → nachher: Vorher öffnete JEDES „Erreicht — …“ die Mail nach Österreich,
 * auch „Erreicht — kein Interesse“ — eine Firma, die am Telefon Nein gesagt hat, hätte „danke für das Gespräch eben. Wie besprochen …“
 * bekommen. Der Grund der Ausnahme ist sein Ja; ein Nein ist keines. EINE Regel für Route und Cockpit. Rein.
 */
export function infoMailNachJa(ergebnis: unknown): boolean {
  return /^erreicht_(interesse|termin|antrag)$/.test(String(ergebnis ?? ""));
}
/** Wäre die Info-Mail an diese Karte eine Kaltakquise-Mail nach Österreich? Österreich, kein Lead, kein Gespräch mit seinem Ja. Rein. */
export function infoMailAtKalt(k: InfoMailKarte): boolean {
  return k.land === "AT" && !k.lead && !k.erreicht;
}
/**
 * E-556 Runde 4 (Gegenprüfung 3, Fund 4): der Hinweis AUF der Karte einer Firma aus Österreich ohne Anfrage — über der Nummer, auch
 * ohne hinterlegte E-Mail. Vorher stand „Österreich: keine Kaltakquise“ nur in der Leitfaden-Klappe (zu, wenn die Seite aufgeht) und
 * im Rundgang; auf der Karte stand die große Nummer zum Antippen ohne ein Wort dazu. Kein Kundentext.
 */
export const KALTAKQUISE_AT_KARTE = "Österreich: keine Kaltakquise — nur anrufen, wenn die Firma sich selbst gemeldet hat.";
/** Zeigt die Karte den Hinweis? Österreich und kein Business-Lead. Rein. */
export function kaltakquiseAtHinweis(k: { land: SatzLand | null; lead: boolean }): boolean {
  return k.land === "AT" && !k.lead;
}
/**
 * E-556 Runde 5 (09.12.2026, Gegenprüfung 4, Technik-Funde 3 und 5): die Österreich-Sperre der Info-Mail als EINE reine Funktion —
 * Route und Cockpit rufen sie mit denselben Eingaben. „Lead“ = eine offene Anfrage zur Karte (Route: infoMailUrteil über
 * anfrageZurFirma, Cockpit: die Stand-Leiste — dieselbe Abfrage) ODER die Karte ist selbst als Global-Lead markiert (Quelle „global“
 * oder global_am). „Erreicht“ = sein Ja (infoMailNachJa). Vorher → nachher: Vorher fragte die Route istBusinessLead mit
 * `.catch(() => false)` in einem eigenen Schritt — eine Prüfung sah nur den Quelltext; jetzt ohne Datenbank-Abzweig, mit Fällen geprüft.
 */
export function infoMailAtSperre(k: { land: SatzLand | null; anfrageLead: boolean; selbstGemeldet: boolean; ergebnis: unknown }): boolean {
  return infoMailAtKalt({ land: k.land, lead: k.anfrageLead || k.selbstGemeldet, erreicht: infoMailNachJa(k.ergebnis) });
}
/** Ist die Karte selbst als Global-Lead markiert (Quelle „global“ oder global_am)? Rein. */
export function karteSelbstGemeldet(f: { quelle?: unknown; global_am?: unknown } | null | undefined): boolean {
  return String(f?.quelle ?? "") === "global" || !!f?.global_am;
}
/**
 * E-556 Runde 5 (Gegenprüfung 4, Kundensicht-Fund 9): Woran die Karte Österreich erkennt — für den Hinweis über der Nummer
 * („Erkannt an der Vorwahl.“). „Vorwahl“, „Mail-Endung“ oder null (nicht Österreich). Dieselbe Mail-Endung wie infoMailLand. Rein.
 */
export function atQuelleDerKarte(telefon: unknown, email: unknown): "Vorwahl" | "Mail-Endung" | null {
  if (landAusTelefon(telefon).land === "AT") return "Vorwahl";
  const mail = String(email ?? "").trim().toLowerCase().replace(/\.+$/, "");
  const at = mail.lastIndexOf("@");
  const endung = at > 0 ? (mail.slice(at + 1).split(".").pop() ?? "") : "";
  return endung === "at" ? "Mail-Endung" : null;
}
/**
 * Fund K2-16: die kleine Zeile unter dem Knopf „Info-Mail senden“ — welche Fassung für diese Karte gilt, BEVOR die Mail draußen
 * ist (vorher nannte erst die Meldung nach dem Senden die Fassung; die nächste Mail darf aber erst nach sieben Tagen gehen).
 * Dieselbe Reihenfolge wie die Route: Land der Anfrage → Vorwahl → Mail-Endung (das Cockpit reicht kartenLand herein).
 * `gesperrt` = der Knopf ist aus (Kaltakquise nach Österreich). Rein.
 */
export function infoMailHinweis(k: InfoMailKarte): { text: string; gesperrt: boolean } {
  if (infoMailAtKalt(k)) return { text: INFO_MAIL_AT_KALT_KURZ, gesperrt: true };
  const fassung = infoMailFassung(k.land);
  return {
    text: fassung === "vorsichtig"
      // E-556 Runde 4 (Gegenprüfung 3, Fund 6): vorher „… Land unklar — erst nach dem Wohnsitz fragen.“ — die Karte hat aber kein
      // Feld, um die Antwort einzutragen; die Mail bleibt die vorsichtige Fassung. Der Satz verspricht jetzt nichts mehr.
      ? "Für diese Karte gilt die vorsichtige Fassung ohne Beträge (Land unklar)."
      : `Für diese Karte gilt die ${INFO_MAIL_FASSUNG_WORT[fassung]}.`,
    gesperrt: false,
  };
}

// ── E-556 Runde 3 (Fund K2-8): PASST FÜR DIESEN LEAD DER WEG „ANGEBOT IM HONORARRECHNER“? ───────────────────────────────────
// Vorher → nachher: Nach „macht den Antrag“ bekam JEDER Lead aus Deutschland oder der Schweiz den Weg zum Angebot im Honorarrechner —
// auch wer laut Formular ohne Kapital gründen will. Nachher gilt die Weiche aus dem Team-Leitfaden (Abschnitt 3): nur MIT Kapital
// (willKapital: Vorhaben 1 oder 3 oder ein gewählter Rahmen — dieselbe Regel wie W), nicht bei einem Rahmen ab 1 Mio. US-$ (Miami)
// und nicht bei einer bestehenden US-Gesellschaft (erst die Unterlagen). Sonst bleibt „Ihr Honorar sehen Sie vorab …“, und den Weg
// legt die Gesprächsperson im Erstgespräch fest. Website-Anfragen haben keine Formular-Antworten: Dort bleibt es beim Hinweis.
/** Ab diesem Rahmen gilt der persönliche Weg (Miami) — der Honorarrechner reicht nur bis darunter. */
const RAHMEN_PERSOENLICH_AB_USD = 1_000_000;
/** Die Beträge in einem Antworttext als Zahlen („250.000 $ – 1.000.000 $“ → 250000, 1000000 · „ab 1 Mio. $“ → 1000000). Rein. */
function betraegeAus(text: string): number[] {
  const aus: number[] = [];
  const re = /(\d{1,3}(?:[.,' ]\d{3})+|\d+(?:[.,]\d+)?)\s*(mio\b|million|m\b)?/gi;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const gruppiert = /^\d{1,3}(?:[.,' ]\d{3})+$/.test(m[1]);
    const zahl = Number(gruppiert ? m[1].replace(/[.,' ]/g, "") : m[1].replace(",", "."));
    if (Number.isFinite(zahl)) aus.push(m[2] ? zahl * 1_000_000 : zahl);
  }
  return aus;
}
/** Eine bestehende US-Gesellschaft — in einer Antwort („Ich habe bereits eine US-Gesellschaft“) oder als Ja auf die Frage danach. */
const BESTEHENDE_US_GESELLSCHAFT = /\b(?:schon|bereits|bestehend\w*|already|existing)\b[^.?!]{0,40}\b(?:US-Gesellschaft|US-Firma|US-LLC|LLC|US company)\b/i;
export function leadAngebotImHonorarrechner(antworten: readonly LeadAntwort[] | null | undefined): boolean {
  const a: readonly LeadAntwort[] = Array.isArray(antworten) ? antworten : [];
  if (!willKapital(a)) return false;
  for (const x of a) {
    const frage = String(x?.frage ?? ""), antwort = String(x?.antwort ?? "");
    // Der Rahmen: Ist schon der KLEINSTE genannte Betrag 1 Mio. US-$ oder mehr („ab 1 Mio.“, „über 1.000.000 $“), gilt Miami.
    if (/^kapitalrahmen/i.test(String(x?.code || x?.schluessel || "")) || /kapitalrahmen/i.test(frage)) {
      const betraege = betraegeAus(antwort);
      if (betraege.length && Math.min(...betraege) >= RAHMEN_PERSOENLICH_AB_USD) return false;
    }
    if (BESTEHENDE_US_GESELLSCHAFT.test(antwort) || (BESTEHENDE_US_GESELLSCHAFT.test(frage) && /^\s*(?:ja|yes)\b/i.test(antwort))) return false;
  }
  return true;
}

const liste = (kopf: string, punkte: readonly string[]): string => `${kopf}\n${punkte.map((p) => `- ${p}`).join("\n")}`;
/**
 * Der Weg zum Angebot (Deutschland, Schweiz) — derselbe Wortlaut wie in GLOBAL_ANGEBOT_OEFFNEN und im Team-Leitfaden, mit
 * Doppelpunkt vor dem Link. In der Kaltakquise-Fassung und (Runde 2, Fund K20) beim Lead nach „macht den Antrag“.
 */
const ANGEBOT_WEG_MAIL = `Ihr persönliches Angebot fordern Sie auf fiaon.com im Honorarrechner an. ${weitererSatz("SCHLUSS").replace(/\.$/, ":")}`;

export function globalInfoMail(opts: {
  ansprechpartner?: string | null; firma: string; agentName: string;
  art?: InfoMailArt;
  /** Wohnsitzland (infoMailLand) — null oder fehlt = unbekannt: die vorsichtige Fassung wie für Österreich. */
  land?: SatzLand | null;
  /**
   * Ein Business-Lead vor dem Erstgespräch: ohne Preisliste, mit seinem persönlichen Terminlink und der Gesprächsperson.
   * E-556 Runde 2 (Fund K20): `angebot` = sein letzter Anruf war „Erreicht — macht den Antrag“ — dann (nur Deutschland und
   * Schweiz) statt „Ihr Honorar sehen Sie vorab …“ der Weg zum Angebot im Honorarrechner. Fehlt es, bleibt alles wie vorher.
   * Runde 3 (Fund K2-8): Die Route setzt es nur noch, wenn dazu seine Formular-Antworten passen (leadAngebotImHonorarrechner).
   */
  lead?: { link: string; gespraechMit: string; angebot?: boolean } | null;
}): { betreff: string; text: string } {
  const art = opts.art ?? "erreicht";
  const land: SatzLand | null = opts.land === "DE" || opts.land === "CH" || opts.land === "AT" || opts.land === "ANDERES" ? opts.land : null;
  // Österreich und ein unbekanntes Land: die vorsichtige Fassung (nur POSITIONIERUNG-AT, Schritt 1, HONORAR-AT).
  const vorsichtig = land === null || land === "AT";
  const regelLand: SatzLand = land === null ? "AT" : land;
  const regel = LAENDER_REGELN[regelLand];
  // Der Honorarrechner (Selbstabschluss) gilt nur für Deutschland und die Schweiz.
  const dach = land === "DE" || land === "CH";
  const anrede = opts.ansprechpartner ? `Guten Tag ${String(opts.ansprechpartner).trim()},` : "Guten Tag,";
  const einstieg = art === "erreicht"
    ? "danke für das Gespräch eben. Wie besprochen in aller Kürze, worum es bei FIAON Global geht:"
    : art === "nicht_erreicht"
      ? "ich habe heute versucht, Sie zu erreichen — hier in Kürze, worum es bei FIAON Global geht:"
      : "hier in Kürze, worum es bei FIAON Global geht:";
  const positionierung = weitererSatz(vorsichtig ? "POSITIONIERUNG-AT" : "POSITIONIERUNG");
  const absaetze: string[] = [anrede, einstieg, positionierung];

  if (opts.lead) {
    // Lead-Fassung: Das Gespräch kommt zuerst — keine Preisliste, kein Geld-zurück (beides bespricht die Gesprächsperson).
    const gespraechMit = String(opts.lead.gespraechMit ?? "").trim() || "ein Mitglied unseres Teams";
    absaetze.push(
      `Ihr Erstgespräch führt ${gespraechMit}: kostenfrei, etwa dreißig Minuten, am Telefon. Danach wissen Sie, ob eine US-Gesellschaft zu Ihrem Vorhaben passt${vorsichtig ? " und wie wir sie gründen." : ", wie der Ablauf ist und was es kostet."}`,
      `Ihren Termin wählen Sie hier, Ihre Angaben sind schon eingetragen:\n${opts.lead.link}`,
      // Ohne „einfach“: Die Global-Wortwand sperrt das Wort (14-66, „sagen, wer was tut“) — Bauplan-Wortlaut darum gekürzt.
      "Oder antworten Sie auf diese E-Mail.",
    );
    // E-556 Runde 2 (Fund K20): nach „macht den Antrag“ will er selbst beauftragen — dann der Weg zum Angebot statt nur des
    // Hinweises aufs Honorar (beides nur Deutschland und Schweiz; Österreich und andere Länder: der persönliche Weg).
    if (dach) absaetze.push(`${opts.lead.angebot ? ANGEBOT_WEG_MAIL : HONORAR_VORAB.replace(/\.$/, ":")}\n${honorarrechnerUrl()}`);
    absaetze.push(liste("Was Sie wissen sollten:", [beleg("eigentum"), satz("S10"), `Was Sie zu Steuern und Meldepflichten wissen sollten, steht hier: ${GLOBAL_FRAGEN_URL}`]));
  } else {
    // Kaltakquise-Fassung: die Kurzfassung in vier Schritten für dieses Land, das Honorar nach LAENDER_REGELN, der Weg.
    // E-556 Runde 2 (Fund K16a), vorher → nachher: Österreich und ein unbekanntes Land bekamen „So arbeiten wir:“ mit nur einem
    // Punkt („1. Gründung und Unterlagen …“) — direkt nach POSITIONIERUNG-AT, die dasselbe sagt. Nachher entfällt die Liste dort.
    // E-556 Runde 3 (Fund K2-5), vorher → nachher: Ein anderes Land (außerhalb von Deutschland, Österreich und der Schweiz) las
    // „2. Konten — Karten auf Wunsch …“, „3. Finanzierung …“, dazu S2 und S11 — W/N, das Wissen und der Team-Leitfaden ([nur DE] =
    // Konto oder Karte nur Deutschland) sagen dort aber nichts zu Konto und Karte. Nachher EINE Regel wie in W und N: Konto und Karte
    // wie die Schweiz (nur KONTO-CH), Finanzierung nur im Gespräch (LAENDER_REGELN.ANDERES.finanzierung) — also nur Platz 1 der
    // Kurzfassung und danach der Leitfaden-Satz für ein anderes Land. Das Honorar (S12) bleibt, der Honorarrechner-Weg fehlt wie bisher.
    const anderes = land === "ANDERES";
    const vier = vierSchritte("de", regelLand);
    const schritte = vier.schritte.filter((x) => !anderes || x.nr === 1);
    const nachSchritten = anderes ? ANDERES_LAND_SATZ : vier.zusatz;
    const kontoKarte = anderes ? "KONTO-CH" : regel.kontoKarteImFliesstext;
    if (!vorsichtig) {
      const zusatz = nachSchritten && !positionierung.includes(nachSchritten) ? `\n${nachSchritten}` : "";
      // Ein einziger Schritt ist ein Satz, keine Liste mit nur „1.“.
      const zeilen = schritte.length === 1 ? schritte.map((x) => `${x.titel}: ${x.text}`) : schritte.map((x, i) => `${i + 1}. ${x.titel}: ${x.text}`);
      absaetze.push(`So arbeiten wir:\n${zeilen.join("\n")}${zusatz}`);
    }
    absaetze.push(!vorsichtig && regel.honorar === "S12" ? `${satz("S12")} ${ZAHLUNG_SATZ}` : weitererSatz("HONORAR-AT"));
    if (dach && regel.geldZurueck) absaetze.push(`${satz("S7")}\n${GELD_ZURUECK.de.mittel[0]}`);
    if (dach) absaetze.push(`${ANGEBOT_WEG_MAIL}\n${honorarrechnerUrl()}`);
    absaetze.push(`Wenn Sie lieber erst Fragen klären: Antworten Sie auf diese E-Mail oder vereinbaren Sie ein Gespräch:\n${GLOBAL_GESPRAECH_URL}`);
    const wissen: string[] = [beleg("eigentum")];
    if (!vorsichtig) wissen.push(KREDIT_SATZ);
    if (!vorsichtig && kontoKarte === "S2") wissen.push(satz("S2"));
    if (!vorsichtig && kontoKarte === "KONTO-CH") wissen.push(weitererSatz("KONTO-CH"));
    // Nennen die Schritte Kreditkarten (Platz 2), gehört der Haftungssatz dazu.
    if (!vorsichtig && schritte.some((x) => x.nr === 2)) wissen.push(satz("S11"));
    // E-556 Runde 2 (Fund K16b), vorher → nachher: Auch ein anderes Land las den DACH-Satz („… die aus Deutschland, Österreich
    // oder der Schweiz geführt wird, bleibt dort steuerpflichtig …“). Nachher bekommt es S10 („Ihre Steuerpflicht im
    // Wohnsitzland bleibt bestehen.“); die US-Meldepflichten (Pflichthinweis 2) gelten für alle.
    wissen.push(land === "ANDERES" ? satz("S10") : GLOBAL_PFLICHTHINWEIS.de[0], GLOBAL_PFLICHTHINWEIS.de[1]);
    // Ein Satz, der schon oben steht (Schweiz: KONTO-CH nach den Schritten), steht nicht zweimal.
    const bisher = absaetze.join("\n");
    absaetze.push(liste("Was Sie wissen sollten:", wissen.filter((w) => !bisher.includes(w))));
  }

  const text = `${absaetze.join("\n\n")}

Freundliche Grüße
${opts.agentName}
FIAON Global · ${weitererSatz("PRODUKTNAME")}
fiaon.com`;
  const betreff = art === "erreicht"
    ? `FIAON Global — die Unterlagen zu unserem Gespräch (${opts.firma})`
    : `FIAON Global — in Kürze, worum es geht (${opts.firma})`;
  return { betreff, text };
}

// ── DIE ANWEISUNG FÜR DIE KI-VORBEREITUNG ───────────────────────────────────
// Kein Kundentext — sie geht an das Modell. Sie NENNT die verbotenen Aussagen, um sie zu verbieten.
// E-556 (08.12.2026), vorher → nachher: vorher vier Pakete zum Einmalpreis, „Team vor Ort“, Ziel „Info-Mail oder Direktauftrag“,
// JSON-Feld „paket“. Nachher: das eine Produkt, die Weiche aus dem Team-Leitfaden, Länderregeln, Ziel „fester Termin fürs
// Erstgespräch“, JSON-Feld „weg“.
// E-556 Runde 2 (Funde K5, T4/K21), vorher → nachher: Vorher „meist den Erstanruf bei einem Unternehmer, der sich … interessiert“,
// der Einstieg „knüpft an ihr Vorhaben an“ — bei der Kaltakquise erfand die KI so ein Interesse; Land, Vorwahl und Mail-Endung
// bekam sie nicht. Nachher sagt die Route ihr in EINER Zeile (vorbereitungKarteZeile), ob Lead oder Kaltakquise und welches Land;
// die Anweisung nennt dieselben Wörter.
// E-556 Runde 3 (Fund K2-1), vorher → nachher: Für eine Firma aus Österreich OHNE Anfrage schrieb die KI einen Einstieg für einen
// Anruf, den es nicht geben soll. Nachher tragen Zeile und Anweisung den Hinweis „Österreich: keine Kaltakquise …“ (VB_AT_KALT).
const VB_LAND_ZEILE = "Land laut Anfrage/Vorwahl/Mail-Endung";
const VB_LAND_WORT: Readonly<Record<SatzLand, string>> = {
  DE: "Deutschland", CH: "Schweiz", AT: "Österreich", ANDERES: "ein anderes Land (außerhalb von Deutschland, Österreich und der Schweiz)",
};
/** E-556 Runde 3 (Fund K2-1): der Hinweis für eine Firma aus Österreich OHNE Anfrage — Zeile der Route und Anweisung nennen ihn wortgleich. */
// E-556 Runde 5: exportiert — die Route erkennt daran eine gespeicherte Vorbereitung, die den Hinweis schon trägt.
export const VB_AT_KALT = "Österreich: keine Kaltakquise — eine Firma aus Österreich rufen wir nur an, wenn sie sich selbst gemeldet hat (Business-Lead).";
/**
 * E-556 Runde 2 (Funde T4/K21 und K5): die Zeile, die die Route der KI-Vorbereitung zur Firma mitgibt — ob sie sich selbst gemeldet
 * hat (Business-Lead) oder Kaltakquise ist, und das Land (Lead: zuerst das Land seiner Anfrage, sonst Vorwahl und Mail-Endung;
 * null = „unbekannt“). Dieselben Wörter wie in globalVorbereitungSystem(). Rein.
 */
export function vorbereitungKarteZeile(k: { lead: boolean; land: SatzLand | null }): string {
  const zeile = `· Kontakt: ${k.lead ? "Business-Lead (hat sich selbst bei uns gemeldet)" : "Kaltakquise (hat sich NICHT bei uns gemeldet)"} · ${VB_LAND_ZEILE}: ${k.land ? VB_LAND_WORT[k.land] : "unbekannt"}`;
  // E-556 Runde 3 (Fund K2-1): Österreich ohne Anfrage — derselbe Hinweis wie in der Leitfaden-Klappe; die Anweisung
  // (globalVorbereitungSystem) sagt dem Modell, was es dann schreibt. Jede andere Zeile bleibt Zeichen für Zeichen wie in Runde 2.
  return !k.lead && k.land === "AT" ? `${zeile} · ${VB_AT_KALT}` : zeile;
}

// E-576 (17.12.2026), vorher → nachher: Marken [nur DE]/[DE/CH] → [DE/AT]/[DE/AT/CH]; die Weiche „honorarrechner“ (Deutschland und
// Schweiz) und „persoenlich“ (Österreich oder ein anderes Land) → „angebot“ (Deutschland, Österreich, Schweiz: das persönliche Angebot
// aus dem Raum Firmen, E-578; Zweitweg Honorarrechner nur Deutschland und Schweiz) und „persoenlich“ (ein anderes Land); Österreich
// ohne Verbote, „Land unbekannt“ nicht mehr „wie Österreich“. Der Hinweis „keine Kaltakquise nach Österreich“ (VB_AT_KALT) bleibt.
export function globalVorbereitungSystem(): string {
  const schritte = sechsSchritte("de", "DE").schritte.map((x) => `${x.nr}. ${x.titel}${SCHRITT_MARKE[x.nr] ?? ""}: ${x.satz}`).join("\n");
  return `Du bereitest einen FIAON-Vertriebsmitarbeiter auf einen B2B-ANRUF vor — den Erstanruf bei einem Business-Lead (er hat sich selbst gemeldet) oder einen Anruf in der Kaltakquise (er hat sich NICHT gemeldet). Was davon, steht in der Nachricht unter „Kontakt“.
DAS PRODUKT (seit 13.11.2026 genau EIN Produkt): „${weitererSatz("PRODUKTNAME")}“. ${weitererSatz("POSITIONIERUNG")}
Was FIAON tut, in sechs Schritten ([DE/AT] = Wohnsitz Deutschland oder Österreich, [DE/AT/CH] = Deutschland, Österreich und Schweiz):
${schritte}
Honorar — NUR Hintergrundwissen, nie Teil von Einstieg oder Einwand-Tipp (das Honorar erklärt die Gesprächsperson im Erstgespräch): ${satz("S12")} ${FAST_TRACK_SATZ}
DIE WEICHE — welcher Weg zum Angebot passt:
- angebot: Wohnsitz Deutschland, Österreich oder Schweiz, will Kapital, Kapitalrahmen unter 1 Mio. US-$ — das persönliche Angebot („Persönliches Angebot erstellen“ im Raum Firmen), am besten gemeinsam im Erstgespräch; Zweitweg nur für Deutschland und die Schweiz: der Honorarrechner auf fiaon.com.
- persoenlich: Wohnsitz in einem anderen Land — persönliches Angebot von ${GRUENDER}.
- miami: will ab 1 Mio. US-$ — persönlich mit ${GRUENDER} in Miami.
- ohne_kapital: will die Gesellschaft ohne Kapital — das Angebot kommt persönlich.
- bestand: hat schon eine US-LLC — erst die Unterlagen prüfen, den Preis legt ${GRUENDER} fest.
LÄNDER (das Land steht in der Nachricht unter „${VB_LAND_ZEILE}“ — bei einem Lead zuerst aus seiner Anfrage):
- Österreich (Vorwahl +43, Mail auf .at): wie Deutschland — dieselben Sätze, dasselbe Angebot. Nur keine Kaltakquise (siehe unten).
- Schweiz (Vorwahl +41, Mail auf .ch): Konto und Karte nie zusagen, nur „${weitererSatz("KONTO-CH")}“
- Land unbekannt: zuerst nach dem Wohnsitz fragen — bis dahin nichts zu Konto, Karte und Beträgen.
ZIEL DES ANRUFS: ein fester Termin fürs Erstgespräch (rund dreißig Minuten, am Telefon, kostenfrei) bei der Gesprächsperson — zwei Zeiten zwischen 9 und 12 Uhr anbieten, binnen 24 Stunden. Über Preise, Bank und Kapital spricht erst die Gesprächsperson im Erstgespräch. Den Kapitalrahmen aus der Anfrage liest der Mitarbeiter nur, er fragt nicht danach.
KALTAKQUISE (Kontakt: Kaltakquise): Die Firma hat sich NICHT gemeldet. Der Mitarbeiter sagt zuerst den festen Einstieg aus dem Leitfaden (was FIAON Global tut, und ob es gerade für drei Minuten passt). Dein Einstieg ist der Satz danach: ein möglicher Anlass aus der Website, als Frage. Nie „Sie hatten sich gemeldet“, nie eine Anfrage, ein Vorhaben oder ein Interesse unterstellen, das nirgends steht.
ÖSTERREICH OHNE ANFRAGE (Kontakt: Kaltakquise und Land: Österreich): ${VB_AT_KALT} Dann gibt es keinen Anruf: Schreib in „einstieg“ nur diesen Hinweis (keinen Satz für das Telefon) und in „weg“ nur „noch offen, weil keine Kaltakquise nach Österreich“.
STRENG: Keine Fakten über die Firma ERFINDEN. Was du nur aus Branche/Ort ableitest, kennzeichne als Vermutung („vermutlich", „typisch für…"). Ist weder ein Bezug zu den USA noch ein Vorhaben erkennbar, für das eine US-Gesellschaft passt, sag das ehrlich — nicht jede Firma braucht eine US-Gesellschaft.
NIEMALS (auch nicht im Einstieg oder im Einwand-Tipp): eine Karte, ein Konto, einen Rahmen oder Dollarbetrag, einen Zinssatz, eine Frist, eine Steuerersparnis oder ein Darlehen zusagen oder andeuten; Banknamen, Kartennamen, Limits, Zinsen oder Prozente als Zahl; Preise oder Beträge; „bis zu“, „Festpreis“, „Einmalpreis“, „Pakete“, „Global Struktur“, „Global Banking“, „Global Kapital“, „Global VIP“, „garantiert“, „Garantie“; jeden Satz, dass eine Bank oder ein Institut entscheidet; „keine Zusage“, „unverbindlich“; „Beratung“, „beraten“, „Beratungsgespräch“ (sag „Erstgespräch“); „kostenlos“ (sag „kostenfrei“); „Express“ (sag „Fast-Track“); „Team vor Ort“ (sag „${weitererSatz("UEBERGANG-EINREICHUNG")}“); „Kartenleiter“; „Kein Abo, keine Abbuchung“; Partner-Steuerberater oder Partner-Anwälte; den Namen eines Partners; „Herr Schwarzott“ (immer „${GRUENDER}“). Zu Steuern nur: „${satz("S10")}“ — jede weitere Steuer- oder Rechtsfrage gibt der Mitarbeiter an ${GRUENDER}.
Antworte NUR als JSON:
{"kurzlage":"2-3 Sätze, was diese Firma macht (aus der Website; ohne Website: was Branche/Ort vermuten lassen)","schmerzpunkte":["3 wahrscheinliche Gründe, warum GENAU diese Firma eine US-Gesellschaft brauchen könnte (Kunden, Lieferanten oder Projekte in den USA, Zahlungsverkehr in Dollar, Kapitalbedarf für Investitionen, ein zweites Standbein) — oder ehrlich: keiner erkennbar"],"einstieg":"EIN gesprochener Satz für den Anruf nach der Begrüßung, auf diese Firma zugeschnitten, Sie-Form: beim Business-Lead knüpft er an sein Vorhaben aus Anfrage oder Notiz an; bei Kaltakquise ein möglicher Anlass aus der Website als Frage, nie ‚Sie hatten sich gemeldet‘ und kein erfundenes Vorhaben; er führt zum Termin fürs Erstgespräch — ohne Preis, ohne Zusage, ohne Kapital-, Bank- oder Institut-Satz","fragen":["3 kluge Fragen, die das Vorhaben und den US-Bezug klären und Kompetenz zeigen — keine Frage nach dem Kapitalrahmen"],"einwand_tipp":"der wahrscheinlichste Einwand dieser Firma + die beste ehrliche Antwort in einem Satz — ohne Preis, ohne Zusage, ohne Bank- oder Institut-Satz","weg":"angebot|persoenlich|miami|ohne_kapital|bestand mit 1 Satz Begründung — oder: noch offen, weil …"}`;
}

// ── DIE ZEILE FÜR DEN OFFICE-COPILOT (E-556 Runde 2, Funde T6/K11) ──────────
// Kein Kundentext — sie steht in der Anweisung des Copilots (server/routes/fiaon-assistent.ts, „FÜR UNTERNEHMEN …“) und darf
// verbotene Wörter in „…“ NENNEN, um sie zu verbieten. Vorher → nachher: vorher „EINMALPREISE, kein Abo, keine Raten … —
// <die vier Paketpreise aus globalPreisZeile()>“ und „Steuer- und Rechtsfragen gehören zu Steuerberatern und Anwälten auf eigenes
// Mandat“ — das Office widersprach sich (Cockpit und Leitfaden: ein Produkt). Nachher das eine Produkt mit den festen Sätzen:
// Name, Honorar S12 (Österreich HONORAR-AT), zu Konto, Karte und Finanzierung der erste Satz von S2, zu Steuern S10, Einzelfragen
// zu Steuer und Recht an Justin, keine Partner-Fachleute (bis Justin bestätigt, welche Partner unter Vertrag sind).
// E-556 Runde 3 (Fund K2-17), vorher → nachher: „Zu Konto, Karte und Finanzierung nur: <S2, erster Satz>“ galt für jedes Land —
// entwarf der Copilot einen Text für einen Kunden aus Österreich, stand der Satz drin. Nachher mit der Länderregel (Bauplan Regel 3):
// Österreich kein Wort dazu, nur POSITIONIERUNG-AT; Schweiz zu Konto und Karte nur KONTO-CH (beide per Import).
// E-576 (17.12.2026), vorher → nachher: „Honorar (Deutschland und Schweiz) … Österreich, ohne Betrag: HONORAR-AT“, „Österreich: kein
// Wort zu Konto, Karte, Finanzierung oder Beträgen — nur POSITIONIERUNG-AT“, „Land unbekannt: wie Österreich“ und der Weg „Deutschland
// oder Schweiz … im Honorarrechner“ → Österreich wie Deutschland (nur ohne Kaltakquise), der Weg über das persönliche Angebot (E-578)
// mit dem Honorarrechner als Zweitweg für Deutschland und die Schweiz, „Land unbekannt“: zuerst nach dem Wohnsitz fragen.
export function globalCopilotZeile(): string {
  return `FÜR UNTERNEHMEN gibt es FIAON Global — seit dem 13.11.2026 genau EIN Produkt: „${weitererSatz("PRODUKTNAME")}“. `
    + "Global-Aufträge laufen nicht wie die Abos der Privatkunden: keine Monatsraten, keine Lastschrift, keine Mahnstufen. "
    + `Honorar (Deutschland, Österreich und Schweiz), nur so: „${satz("S12")}“ `
    + `Ein Kunde aus Deutschland, Österreich oder der Schweiz mit Kapital unter 1 Mio. US-$ bekommt sein persönliches Angebot über „Persönliches Angebot erstellen“ im Raum Firmen; Zweitweg nur für Deutschland und die Schweiz: der Honorarrechner (fiaon.com${globalStartPfad(undefined, "de")}). Sonst legt ${GRUENDER} das Angebot persönlich an. `
    + `Zu Konto, Karte und Finanzierung nur: „${S2_KURZ}“ — „die Entscheidung trifft die Bank“, „Das Institut entscheidet“ sagst du bei FIAON Global nie. `
    + `Österreich: wie Deutschland — nur keine Kaltakquise (kein kalter Anruf, keine kalte Mail). Schweiz: Konto und Karte nur „${weitererSatz("KONTO-CH")}“ `
    // E-556 Runde 4 (Gegenprüfung 3, Fund 10): vorher sagte die Zeile nichts zu „Land unbekannt“ und „anderes Land“ — der Copilot nahm
    // dann den allgemeinen Satz und das Honorar mit Beträgen. Nachher wie Klappe, KI-Vorbereitung, Wissen und Mara (Bauplan Regel 3, K2-5).
    + `Land unbekannt: zuerst nach dem Wohnsitz fragen — bis dahin nichts zu Konto, Karte und Beträgen. Anderes Land: zu Konto, Karte und Finanzierung nur „${ANDERES_LAND_SATZ}“ `
    + `Zu Steuern nur: „${satz("S10")}“ Einzelfragen zu Steuer und Recht nimmst du auf und gibst sie an ${GRUENDER}; „Partner-Steuerberater“ oder „Partner-Anwälte“ nennst du nicht. `
    + "Was es früher gab („Pakete“ bis 12.11.2026, Business-Abos), wird nicht mehr verkauft; Bestandskunden laufen nach ihrem Vertrag weiter. "
    + "Bei FIAON Global nie eine Karte, ein Konto, einen Rahmen, einen Zinssatz, eine Frist oder eine Bank zusagen; nie „Festpreis“, „Einmalpreis“, „Team vor Ort“ oder „bis zu“. "
    + "Einzelheiten: wissen_nachschlagen „FIAON Global“.";
}
