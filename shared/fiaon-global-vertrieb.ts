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
import { landAusTelefon } from "./fiaon-global-lead";
import { gespraechspersonFuerText } from "./fiaon-global-lead-texte";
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
/** Für welche Länder ein Schritt gilt (LAENDER_REGELN: Konten und Karten nur Deutschland, Finanzierung Deutschland und Schweiz). */
const SCHRITT_MARKE: Readonly<Record<number, string>> = { 3: " [nur DE]", 4: " [nur DE]", 5: " [DE/CH]", 6: " [DE/CH]" };

/**
 * E-556: Die Klappe „Angebot gemeinsam öffnen“ im Cockpit (Team-Leitfaden Abschnitt 3 „Angebot im Gespräch öffnen“).
 * Ersetzt „Abschluss am Telefon“ (Paket-Auswahl und Bestellformular). Steht auch im Leitfaden-Block „Angebot und Abschluss“.
 */
export const GLOBAL_ANGEBOT_OEFFNEN: LeitfadenSatz[] = [
  intern("Nur Deutschland und Schweiz, mit Kapital, unter 1 Mio. US-$ — am besten im Erstgespräch. Österreich, andere Länder, ab 1 Mio., bestehende LLC oder ohne Kapital: persönlicher Weg (Justin legt das Angebot an)."),
  k(`„Ihr persönliches Angebot fordern Sie auf fiaon.com im Honorarrechner an. ${weitererSatz("SCHLUSS")}“`),
  k("„Danach öffnet sich Ihr persönliches Angebot; Ihren Auftrag erteilen Sie online. Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande. Vorher zahlen Sie nichts.“"),
  // E-556 Runde 2 (T10): der Pfad aus globalStartPfad() (vorher verkaufPfad()) — gleich: fiaon.com/business/start.
  k(`„Haben Sie gerade einen Computer vor sich? Dann öffnen Sie bitte fiaon.com${globalStartPfad(undefined, "de")} — ich bleibe am Telefon.“`),
  intern(`So führst du ihn: Schwerpunkte › Regler Kapitalrahmen › Honorarübersicht › „${handlung("angebot")}“. Das Angebot öffnet sich, der Link kommt zusätzlich per Mail.`),
  k(`„${ANGEBOT_BEREIT}“`),
  k(`„Danach prüft ${GRUENDER} Ihren Auftrag persönlich und antwortet Ihnen innerhalb von sieben Tagen per E-Mail. Mit seiner Auftragsbestätigung kommt Ihr Vertrag zustande. Vorher zahlen Sie nichts.“`),
  intern("Unterschreibt er im Gespräch, fällt Anruf 1 weg — Justin bekommt die Unterschrift automatisch per Mail. Hat er keinen Computer vor sich oder will er überlegen: den Satz bei „Ich muss es mir noch überlegen“ sagen und Anruf 1 für den nächsten Tag festmachen."),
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
      intern("Vorwahl +43 (Österreich) oder +41 (Schweiz)? Dann gelten die Länderregeln unten bei „Was du nie sagst“. Steht schon ein Termin? Dann nicht anrufen."),
      intern("Plattform-Telefon: Gleich nach deinem Namen sagst du den Satz, der über dem grünen Knopf unter „Zu Beginn sagen“ steht. Antwort abwarten. Sagt er Nein: sofort „Ohne Aufzeichnung fortsetzen“ drücken und normal weitersprechen. Eine Aufnahme ohne Hinweis ist heimlich und strafbar (§ 201 StGB) — für dich selbst."),
    ]},
    // E-556 Runde 2 (Fund K5), vorher → nachher: Vorher kannte der Block nur den Lead („Sie hatten sich … gemeldet“) — eine
    // kalt angerufene Firma hätte einen falschen Satz gehört (der alte „Öffner“ fiel in Runde 1 weg). Nachher zwei Einstiege:
    // Lead wie im Team-Leitfaden; Kaltakquise nur mit festen Sätzen (POSITIONIERUNG bzw. [AT] POSITIONIERUNG-AT) und der Frage
    // aus dem Team-Leitfaden. Kein Satz beginnt mit „NIE zusagen“ oder „Steuer und Recht“ (der Akte-Kasten zählt sie).
    { t: "Erstanruf: Begrüßung und Bestätigung", s: [
      k("„Guten Tag Herr [Nachname], hier ist [Ihr Name] von FIAON Global.“"),
      intern("Plattform-Telefon: jetzt der Satz unter „Zu Beginn sagen“ — dann die Antwort abwarten."),
      intern("Hat er sich selbst gemeldet (Business-Lead — die Karte zeigt oben seine Stand-Leiste):"),
      k("„Sie hatten sich [gestern Abend] bei uns gemeldet, wegen Ihrer eigenen US-Gesellschaft. Passt es gerade für drei Minuten?“"),
      intern("Was in der Karte steht, fragst du nicht neu — du bestätigst es nur:"),
      k("„Sie möchten [so bald wie möglich] starten — stimmt das noch?“"),
      intern("Kaltakquise — er hat sich NICHT gemeldet: nie „Sie hatten sich gemeldet“, kein Vorhaben und kein Interesse unterstellen. Nach der Begrüßung nur:"),
      k(`[DE/CH] „${weitererSatz("POSITIONIERUNG")} Passt es gerade für drei Minuten?“`),
      k(`[AT] „${weitererSatz("POSITIONIERUNG-AT")} Passt es gerade für drei Minuten?“`),
      intern("Land noch unklar: die Fassung für Österreich — und gleich nach dem Wohnsitz fragen."),
      intern("Steht das Land nicht in der Karte:"),
      k("„In welchem Land haben Sie Ihren Wohnsitz?“"),
    ]},
    { t: "Erstanruf: Nutzen und Termin", s: [
      k(`[DE/CH] „Im Erstgespräch zeigt Ihnen ${GP} aus dem Büro von ${GRUENDER} in dreißig Minuten den Weg zu Ihrer US-Gesellschaft und was er kostet. ${ZWEI_ZEITEN}“`),
      k(`[AT] „Im Erstgespräch zeigt Ihnen ${GP} aus dem Büro von ${GRUENDER} in dreißig Minuten, wie wir Ihre US-Gesellschaft gründen. ${ZWEI_ZEITEN}“`),
      intern("Immer zwei Zeiten zwischen 9 und 12 Uhr, die früheste zuerst, binnen 24 Stunden — nachmittags nur, wenn er es selbst will. Gebucht wird mit „Termin bei Justin eintragen“: Der Knopf heißt noch so, bucht aber in die freien Zeiten der Gesprächsperson."),
      k("„Entscheiden Sie das allein, oder ist noch jemand dabei? Dann laden wir ihn gern zum Erstgespräch mit ein.“"),
      intern("Nach dem Termin, damit er gut vorbereitet kommt (nur Deutschland und Schweiz):"),
      k(`[DE/CH] „${HONORAR_VORAB}“`),
    ]},
    { t: "Erstanruf: Festmachen", s: [
      k("„An welche E-Mail-Adresse darf ich Ihnen die Bestätigung schicken?“"),
      k("„Wir rufen Sie zur vereinbarten Zeit von der Nummer [Nummer] an. Speichern Sie die gern unter ‚FIAON Global‘, dann erkennen Sie uns.“"),
      k("„Falls etwas dazwischenkommt: In der Bestätigungsmail verschieben Sie mit einem Klick.“"),
      intern(`WhatsApp nur mit diesem Satz, wörtlich vorgelesen — erst danach setzt du das Häkchen in der Karte: ${GLOBAL_WA_TELEFON_SATZ.de}`),
      intern("Fragt er im Erstanruf nach Kosten, Honorar oder Bank:"),
      k(`„Das bespricht ${GP} im Erstgespräch genau mit Ihnen. Dafür nehmen wir uns Zeit.“`),
      intern("Österreich: nur den Termin vereinbaren — nichts zu Kapital, Konto oder Karte. Fragt er nach:"),
      k(`[AT] „${satz("S17")}“`),
    ]},
    { t: "Erstgespräch: den Weg zeigen", s: [
      intern("Für die Gesprächsperson, rund 30 Minuten: zuhören (Vorhaben, Firma, Kapital, Zeitplan), den Weg zeigen, das Honorar erklären, bei Deutschland und Schweiz das Angebot gemeinsam öffnen. „Was wir tun“ immer ganz sagen, nie kürzen."),
      k(`„${beleg("rolle")}“`),
      ...sechsSchritte("de", "DE").schritte.map((x) => k(`Schritt ${x.nr} · ${x.titel}${SCHRITT_MARKE[x.nr] ?? ""} — „${x.satz} ${x.bedingung}“`)),
      intern("Schweiz: ohne Schritt 3 und 4 — statt dessen:"),
      k(`[CH] „${weitererSatz("KONTO-CH")}“`),
      intern("Österreich: statt der sechs Schritte nur:"),
      k(`[AT] „${weitererSatz("POSITIONIERUNG-AT")}“`),
      intern("Das Honorar (Deutschland und Schweiz) — den Euro-Betrag des Erfolgshonorars nennst du nur aus dem Angebot des Kunden:"),
      k(`[DE/CH] „${satz("S12")}“`),
      k(`[DE/CH] „${FAST_TRACK_SATZ}“`),
      k(`[DE/CH] „${ZAHLUNG_SATZ}“`),
      k(`[AT] „${weitererSatz("HONORAR-AT")}“`),
    ]},
    { t: "Angebot und Abschluss", s: [
      intern("In der Karte stehen diese Sätze auch hinter dem Knopf „Angebot gemeinsam öffnen“. Den Link zum Honorarrechner holst du mit „Honorarrechner-Link kopieren“."),
      ...GLOBAL_ANGEBOT_OEFFNEN,
      intern("Die Sonderwege:"),
      k(`[DE/CH, ab 1 Mio. US-$] „${weitererSatz("MIAMI")} Senden Sie uns Ihre Anfrage; ${GRUENDER} stimmt den Termin mit Ihnen ab.“`),
      k(`[bestehende US-LLC] „Wir gründen nicht neu. ${weitererSatz("UNTERLAGEN-ZUERST")}“`),
      k("[DE/CH, ohne Kapital] „Sie wünschen die Gesellschaft mit aktiver Betreuung, ohne Finanzierung. Senden Sie uns Ihre Anfrage; Ihr Angebot dazu erhalten Sie persönlich.“"),
      k("[anderes Land] „Für Ihren Wohnsitz besprechen wir Ihr Vorhaben persönlich. Senden Sie uns Ihre Anfrage; wir melden uns bei Ihnen.“"),
      intern("Unterschrift heißt „eingereicht“ — noch kein Vertrag, keine Rechnung. NUR Justin nimmt an oder lehnt ab, binnen 7 Tagen; erst mit seiner Auftragsbestätigung kommt der Vertrag zustande. Bei einem Selbst-Angebot nie „freigegeben“ sagen — und nie „angenommen“ oder „Glückwunsch“ vor Justins Annahme."),
    ]},
    { t: "Einwände", s: [
      k("„Schicken Sie mir erst mal Infos.“ — „Gern. Am besten klären wir das im Erstgespräch genau für Ihren Fall. Darf ich Ihnen dafür am [Tag] um [Uhrzeit] Uhr einen Termin eintragen? Die Bestätigung kommt dann per E-Mail.“"),
      intern("Bleibt er bei „nur schriftlich“: Wunsch in die Notiz, Ergebnis-Knopf drücken, dann „Info-Mail senden“."),
      k("„Ich habe gerade keine Zeit.“ — „Verstehe. Wann darf ich Sie zurückrufen – heute Nachmittag oder morgen Vormittag?“"),
      k(`„Was kostet das?“ (im Erstanruf) — „Das bespricht ${GP} im Erstgespräch genau mit Ihnen. Dafür nehmen wir uns Zeit.“`),
      k(`„Was kostet das?“ (im Erstgespräch) [DE/CH] — „${weitererSatz("HONORAR-SCHLUSS")} ${beleg("honorarVorab")}“`),
      intern("Ganz erklärst du das Honorar mit dem Satz S12 (oben bei „Erstgespräch: den Weg zeigen“)."),
      k(`„Was kostet das?“ [AT] — „${weitererSatz("HONORAR-AT")}“`),
      k(`„Das ist mir zu teuer.“ [DE/CH] — „${weitererSatz("HONORAR-SCHLUSS")}“`),
      intern("Danach den Geld-zurück-Satz mit der Frist-Zeile (bei „Und wenn die Finanzierung nicht kommt?“)."),
      k("„Ich muss es mir noch überlegen.“ — „Gern. Ihr Angebot gilt bis [Datum aus dem Angebot]. Vorher zahlen Sie nichts. Darf ich mich am [Tag] noch einmal bei Ihnen melden?“"),
      k("„Muss ich dafür in die USA reisen?“ — „Für die Gründung müssen Sie nicht in die USA reisen. Sie wählen Bundesstaat und Namen und unterzeichnen von zu Hause aus — online, und einzelne US-Formulare von Hand per Scan.“"),
      k(`„Ist das seriös?“ — „${weitererSatz("LEITSATZ")} Ihr Vertragspartner ist die ${FIRMA}, London, eingetragen im Companies House, Nr. ${FIAON_FIRMA.companyNo}. Sie zahlen erst nach unserer Auftragsbestätigung, per Rechnung und Überweisung an die ${FIRMA}. ${ersterSatz(beleg("eigentum"))}“`),
      intern("Bei Deutschland und Schweiz danach den Geld-zurück-Satz mit der Frist-Zeile."),
      k(`„Und wenn die Finanzierung nicht kommt?“ [DE/CH] — „${satz("S7")} ${GELD_ZURUECK.de.mittel[0]}“`),
      intern("Die Frist-Zeile gilt nur für Verträge ab 16.11. (Fassung E-512). Hat der Kunde einen älteren Vertrag: nur den ersten Teil (S7) sagen, dann Justin fragen."),
      k(`„Wie läuft das mit der Bank?“ [DE/CH] — „${S2_KURZ} ${satz("S5-C")}“`),
      k(`„Bekomme ich dann sicher ein US-Konto und eine Karte?“ [nur DE] — „${satz("S2")}“`),
      k(`„Bekomme ich ein US-Konto und eine Karte?“ [CH] — „${weitererSatz("KONTO-CH")}“`),
      k(`„Spare ich damit Steuern?“ — „${satz("S10")}“`),
      intern("Weitere Steuer- oder Rechtsfragen notierst du und gibst sie an Justin."),
      k(`„Passt das zu mir?“ — „${beleg("fuerWenNicht")}“`),
      k(`„Ich wohne in Österreich. Geht das?“ — „${weitererSatz("POSITIONIERUNG-AT")}“`),
    ]},
    { t: "Was du nie sagst", s: [
      intern(`NIE zusagen oder andeuten: eine Karte, ein Konto, einen Rahmen oder Dollarbetrag, einen Zinssatz, eine Frist, eine Steuerersparnis, ein Darlehen. Keine Banknamen, keine Kartennamen, keine Limits, keine Zinsen oder Prozente als Zahl. Besser: „${S2_KURZ}“`),
      intern(`Steuer und Recht beantwortest du NICHT — auch nicht „nur kurz“. Zu Steuern nur: „${satz("S10")}“ Jede weitere Frage zu Steuer, Recht, Visum oder Aufenthalt notierst du und gibst sie an Justin.`),
      intern("„bis zu …“ → den genauen Betrag aus dem Angebot."),
      intern(`„Festpreis“, „Einmalpreis“, „Pakete“ → „Alle Beträge sind Endpreise.“ Die alten Global-Pakete gibt es nicht mehr — es gibt ein Produkt: „${weitererSatz("PRODUKTNAME")}“.`),
      intern("„garantiert“, „Garantie“, „Geld-zurück-Garantie“ → der Geld-zurück-Satz mit der Frist-Zeile (nur Deutschland und Schweiz)."),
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
      intern(`Österreich: nie „Finanzierung“, „Auszahlung“, Konto, Karte, Beträge, nie „Unternehmensberatung“ → nur „${weitererSatz("POSITIONIERUNG-AT")}“, „${satz("S17")}“ und „${weitererSatz("HONORAR-AT")}“`),
      intern(`Schweiz: Konto oder Karte nie zusagen → „${weitererSatz("KONTO-CH")}“`),
      intern("Land unbekannt: so vorsichtig wie bei Österreich."),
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
  if (t.land === "DE" || t.land === "AT" || t.land === "CH") return t.land;
  if (t.land || (t.e164 && t.ausland)) return "ANDERES";
  const mail = String(email ?? "").trim().toLowerCase().replace(/\.+$/, "");
  const at = mail.lastIndexOf("@");
  const endung = at > 0 ? (mail.slice(at + 1).split(".").pop() ?? "") : "";
  return endung === "de" ? "DE" : endung === "at" ? "AT" : endung === "ch" ? "CH" : null;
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
  ANDERES: "Fassung anderes Land (persönlicher Weg, ohne Honorarrechner)",
  vorsichtig: "vorsichtig: Land unklar, ohne Beträge",
};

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
    const vier = vierSchritte("de", regelLand);
    if (!vorsichtig) {
      const zusatz = vier.zusatz && !positionierung.includes(vier.zusatz) ? `\n${vier.zusatz}` : "";
      absaetze.push(`So arbeiten wir:\n${vier.schritte.map((x, i) => `${i + 1}. ${x.titel}: ${x.text}`).join("\n")}${zusatz}`);
    }
    absaetze.push(!vorsichtig && regel.honorar === "S12" ? `${satz("S12")} ${ZAHLUNG_SATZ}` : weitererSatz("HONORAR-AT"));
    if (dach && regel.geldZurueck) absaetze.push(`${satz("S7")}\n${GELD_ZURUECK.de.mittel[0]}`);
    if (dach) absaetze.push(`${ANGEBOT_WEG_MAIL}\n${honorarrechnerUrl()}`);
    absaetze.push(`Wenn Sie lieber erst Fragen klären: Antworten Sie auf diese E-Mail oder vereinbaren Sie ein Gespräch:\n${GLOBAL_GESPRAECH_URL}`);
    const wissen: string[] = [beleg("eigentum")];
    if (!vorsichtig) wissen.push(KREDIT_SATZ);
    if (!vorsichtig && regel.kontoKarteImFliesstext === "S2") wissen.push(satz("S2"));
    if (!vorsichtig && regel.kontoKarteImFliesstext === "KONTO-CH") wissen.push(weitererSatz("KONTO-CH"));
    // Nennen die Schritte Kreditkarten (Platz 2), gehört der Haftungssatz dazu.
    if (!vorsichtig && vier.schritte.some((x) => x.nr === 2)) wissen.push(satz("S11"));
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
const VB_LAND_ZEILE = "Land laut Anfrage/Vorwahl/Mail-Endung";
const VB_LAND_WORT: Readonly<Record<SatzLand, string>> = {
  DE: "Deutschland", CH: "Schweiz", AT: "Österreich", ANDERES: "ein anderes Land (außerhalb von Deutschland, Österreich und der Schweiz)",
};
/**
 * E-556 Runde 2 (Funde T4/K21 und K5): die Zeile, die die Route der KI-Vorbereitung zur Firma mitgibt — ob sie sich selbst gemeldet
 * hat (Business-Lead) oder Kaltakquise ist, und das Land (Lead: zuerst das Land seiner Anfrage, sonst Vorwahl und Mail-Endung;
 * null = „unbekannt“). Dieselben Wörter wie in globalVorbereitungSystem(). Rein.
 */
export function vorbereitungKarteZeile(k: { lead: boolean; land: SatzLand | null }): string {
  return `· Kontakt: ${k.lead ? "Business-Lead (hat sich selbst bei uns gemeldet)" : "Kaltakquise (hat sich NICHT bei uns gemeldet)"} · ${VB_LAND_ZEILE}: ${k.land ? VB_LAND_WORT[k.land] : "unbekannt"}`;
}

export function globalVorbereitungSystem(): string {
  const schritte = sechsSchritte("de", "DE").schritte.map((x) => `${x.nr}. ${x.titel}${SCHRITT_MARKE[x.nr] ?? ""}: ${x.satz}`).join("\n");
  return `Du bereitest einen FIAON-Vertriebsmitarbeiter auf einen B2B-ANRUF vor — den Erstanruf bei einem Business-Lead (er hat sich selbst gemeldet) oder einen Anruf in der Kaltakquise (er hat sich NICHT gemeldet). Was davon, steht in der Nachricht unter „Kontakt“.
DAS PRODUKT (seit 13.11.2026 genau EIN Produkt): „${weitererSatz("PRODUKTNAME")}“. ${weitererSatz("POSITIONIERUNG")}
Was FIAON tut, in sechs Schritten ([nur DE] = nur Wohnsitz Deutschland, [DE/CH] = Deutschland und Schweiz):
${schritte}
Honorar — NUR Hintergrundwissen, nie Teil von Einstieg oder Einwand-Tipp (das Honorar erklärt die Gesprächsperson im Erstgespräch): ${satz("S12")} ${FAST_TRACK_SATZ}
DIE WEICHE — welcher Weg zum Angebot passt:
- honorarrechner: Wohnsitz Deutschland oder Schweiz, will Kapital, Kapitalrahmen unter 1 Mio. US-$ — Angebot im Honorarrechner auf fiaon.com, am besten gemeinsam im Erstgespräch.
- persoenlich: Wohnsitz Österreich oder ein anderes Land — persönliches Angebot von ${GRUENDER}.
- miami: will ab 1 Mio. US-$ — persönlich mit ${GRUENDER} in Miami.
- ohne_kapital: will die Gesellschaft ohne Kapital — das Angebot kommt persönlich.
- bestand: hat schon eine US-LLC — erst die Unterlagen prüfen, den Preis legt ${GRUENDER} fest.
LÄNDER (das Land steht in der Nachricht unter „${VB_LAND_ZEILE}“ — bei einem Lead zuerst aus seiner Anfrage):
- Österreich (Vorwahl +43, Mail auf .at): nie Finanzierung, Auszahlung, Konto, Karte, Beträge, nie „Unternehmensberatung“. Erlaubt sind nur „${weitererSatz("POSITIONIERUNG-AT")}“ und „${weitererSatz("HONORAR-AT")}“
- Schweiz (Vorwahl +41, Mail auf .ch): Konto und Karte nie zusagen, nur „${weitererSatz("KONTO-CH")}“
- Land unbekannt: so vorsichtig wie Österreich.
ZIEL DES ANRUFS: ein fester Termin fürs Erstgespräch (rund dreißig Minuten, am Telefon, kostenfrei) bei der Gesprächsperson — zwei Zeiten zwischen 9 und 12 Uhr anbieten, binnen 24 Stunden. Über Preise, Bank und Kapital spricht erst die Gesprächsperson im Erstgespräch. Den Kapitalrahmen aus der Anfrage liest der Mitarbeiter nur, er fragt nicht danach.
KALTAKQUISE (Kontakt: Kaltakquise): Die Firma hat sich NICHT gemeldet. Der Mitarbeiter sagt zuerst den festen Einstieg aus dem Leitfaden (was FIAON Global tut, und ob es gerade für drei Minuten passt). Dein Einstieg ist der Satz danach: ein möglicher Anlass aus der Website, als Frage. Nie „Sie hatten sich gemeldet“, nie eine Anfrage, ein Vorhaben oder ein Interesse unterstellen, das nirgends steht.
STRENG: Keine Fakten über die Firma ERFINDEN. Was du nur aus Branche/Ort ableitest, kennzeichne als Vermutung („vermutlich", „typisch für…"). Ist weder ein Bezug zu den USA noch ein Vorhaben erkennbar, für das eine US-Gesellschaft passt, sag das ehrlich — nicht jede Firma braucht eine US-Gesellschaft.
NIEMALS (auch nicht im Einstieg oder im Einwand-Tipp): eine Karte, ein Konto, einen Rahmen oder Dollarbetrag, einen Zinssatz, eine Frist, eine Steuerersparnis oder ein Darlehen zusagen oder andeuten; Banknamen, Kartennamen, Limits, Zinsen oder Prozente als Zahl; Preise oder Beträge; „bis zu“, „Festpreis“, „Einmalpreis“, „Pakete“, „Global Struktur“, „Global Banking“, „Global Kapital“, „Global VIP“, „garantiert“, „Garantie“; jeden Satz, dass eine Bank oder ein Institut entscheidet; „keine Zusage“, „unverbindlich“; „Beratung“, „beraten“, „Beratungsgespräch“ (sag „Erstgespräch“); „kostenlos“ (sag „kostenfrei“); „Express“ (sag „Fast-Track“); „Team vor Ort“ (sag „${weitererSatz("UEBERGANG-EINREICHUNG")}“); „Kartenleiter“; „Kein Abo, keine Abbuchung“; Partner-Steuerberater oder Partner-Anwälte; den Namen eines Partners; „Herr Schwarzott“ (immer „${GRUENDER}“). Zu Steuern nur: „${satz("S10")}“ — jede weitere Steuer- oder Rechtsfrage gibt der Mitarbeiter an ${GRUENDER}.
Antworte NUR als JSON:
{"kurzlage":"2-3 Sätze, was diese Firma macht (aus der Website; ohne Website: was Branche/Ort vermuten lassen)","schmerzpunkte":["3 wahrscheinliche Gründe, warum GENAU diese Firma eine US-Gesellschaft brauchen könnte (Kunden, Lieferanten oder Projekte in den USA, Zahlungsverkehr in Dollar, Kapitalbedarf für Investitionen, ein zweites Standbein) — oder ehrlich: keiner erkennbar"],"einstieg":"EIN gesprochener Satz für den Anruf nach der Begrüßung, auf diese Firma zugeschnitten, Sie-Form: beim Business-Lead knüpft er an sein Vorhaben aus Anfrage oder Notiz an; bei Kaltakquise ein möglicher Anlass aus der Website als Frage, nie ‚Sie hatten sich gemeldet‘ und kein erfundenes Vorhaben; er führt zum Termin fürs Erstgespräch — ohne Preis, ohne Zusage, ohne Kapital-, Bank- oder Institut-Satz","fragen":["3 kluge Fragen, die das Vorhaben und den US-Bezug klären und Kompetenz zeigen — keine Frage nach dem Kapitalrahmen"],"einwand_tipp":"der wahrscheinlichste Einwand dieser Firma + die beste ehrliche Antwort in einem Satz — ohne Preis, ohne Zusage, ohne Bank- oder Institut-Satz","weg":"honorarrechner|persoenlich|miami|ohne_kapital|bestand mit 1 Satz Begründung — oder: noch offen, weil …"}`;
}

// ── DIE ZEILE FÜR DEN OFFICE-COPILOT (E-556 Runde 2, Funde T6/K11) ──────────
// Kein Kundentext — sie steht in der Anweisung des Copilots (server/routes/fiaon-assistent.ts, „FÜR UNTERNEHMEN …“) und darf
// verbotene Wörter in „…“ NENNEN, um sie zu verbieten. Vorher → nachher: vorher „EINMALPREISE, kein Abo, keine Raten … —
// <die vier Paketpreise aus globalPreisZeile()>“ und „Steuer- und Rechtsfragen gehören zu Steuerberatern und Anwälten auf eigenes
// Mandat“ — das Office widersprach sich (Cockpit und Leitfaden: ein Produkt). Nachher das eine Produkt mit den festen Sätzen:
// Name, Honorar S12 (Österreich HONORAR-AT), zu Konto, Karte und Finanzierung der erste Satz von S2, zu Steuern S10, Einzelfragen
// zu Steuer und Recht an Justin, keine Partner-Fachleute (bis Justin bestätigt, welche Partner unter Vertrag sind).
export function globalCopilotZeile(): string {
  return `FÜR UNTERNEHMEN gibt es FIAON Global — seit dem 13.11.2026 genau EIN Produkt: „${weitererSatz("PRODUKTNAME")}“. `
    + "Global-Aufträge laufen nicht wie die Abos der Privatkunden: keine Monatsraten, keine Lastschrift, keine Mahnstufen. "
    + `Honorar (Deutschland und Schweiz), nur so: „${satz("S12")}“ Österreich, ohne Betrag: „${weitererSatz("HONORAR-AT")}“ `
    + `Ein Kunde aus Deutschland oder der Schweiz mit Kapital unter 1 Mio. US-$ fordert sein Angebot im Honorarrechner an (fiaon.com${globalStartPfad(undefined, "de")}); sonst legt ${GRUENDER} es persönlich an. `
    + `Zu Konto, Karte und Finanzierung nur: „${S2_KURZ}“ — „die Entscheidung trifft die Bank“, „Das Institut entscheidet“ sagst du bei FIAON Global nie. `
    + `Zu Steuern nur: „${satz("S10")}“ Einzelfragen zu Steuer und Recht nimmst du auf und gibst sie an ${GRUENDER}; „Partner-Steuerberater“ oder „Partner-Anwälte“ nennst du nicht. `
    + "Was es früher gab („Pakete“ bis 12.11.2026, Business-Abos), wird nicht mehr verkauft; Bestandskunden laufen nach ihrem Vertrag weiter. "
    + "Bei FIAON Global nie eine Karte, ein Konto, einen Rahmen, einen Zinssatz, eine Frist oder eine Bank zusagen; nie „Festpreis“, „Einmalpreis“, „Team vor Ort“ oder „bis zu“. "
    + "Einzelheiten: wissen_nachschlagen „FIAON Global“.";
}
