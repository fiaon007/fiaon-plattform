// ═══════════════════════════════════════════════════════════════════════════
// Academy · Kapitel 4 — Das Gespräch (23.08.2026, Plan §11)
// Leitfäden (aus Onboarding-Agenda, Lead-Strecke, alter Skripte-Seite, verbessert),
// Einwand-Trainer (lokale Daten), Anruf-Simulator (Server, gpt-4.1-mini).
// Wortregeln: shared/fiaon-lead-strecke.ts VERBOTENE_WORTE.
//
// 09.12.2026 (E-472): auf dem Stand der Team-Leitfäden „Verkaufsgespräch“ und „Startgespräch“
// (Fassung 3.1). Startgespräch und Reaktivierung kommen jetzt aus ./leitfaeden.ts (eine Quelle statt
// einer zweiten Fassung hier); Wortregeln ohne „Die Bank entscheidet“ (E-468); im Einwand-Trainer und
// in den Testfragen gilt als richtig, was die Leitfäden sagen — kein Bank-Satz, keine eigene Zusage zu
// Aufschub, Kündigung sofort aufnehmen, die Bonitätsauswertung einzeln zum Einzelpreis.
// ═══════════════════════════════════════════════════════════════════════════
import { type KapitelInhalt, type Block, p, ul, merk, warn, sagen, link, frage } from "./typen";
import { PAKETE } from "@shared/fiaon-pakete";
import { ANTRAG_NEU_PAKETE } from "@shared/fiaon-antrag-neu";
import { AUSKUNFT_PREISE_CENTS, euroText } from "@shared/fiaon-auskunft";
import { SUPPORT } from "@shared/fiaon-wissen";
import { LEITFAEDEN, type Leitfaden } from "./leitfaeden";

const eur = (c: number) => (c / 100).toFixed(2).replace(".", ",") + " €";
const preis = (key: string) => eur(PAKETE.find((x) => x.key === key)?.preisCents ?? 0);
/** Die Bonitätsauswertung ohne laufendes Paket (E-240): der Einzelpreis — Leads haben noch kein Paket. */
const auswertungEinzeln = euroText(AUSKUNFT_PREISE_CENTS.privat.einzeln);
const startLimit = `${ANTRAG_NEU_PAKETE.find((x) => x.key === "start")?.limits[2] ?? 500} €`;
const leitfaden = (...phasen: { titel: string; ziel: string; saetze: string[]; hinweis?: string }[]): Block => ({ art: "leitfaden", phasen });
/** Ein Leitfaden aus ./leitfaeden.ts — Startgespräch und Reaktivierung stehen nur dort (E-472). */
const ausLeitfaden = (key: string): Leitfaden => LEITFAEDEN.find((l) => l.key === key)!;
const stufe = (l: Leitfaden) => ({
  einleitung: `${l.wann} Ziel: ${l.ziel}`,
  bloecke: [
    { art: "kacheln" as const, kacheln: l.kurz.map((k, i) => ({ titel: `${i + 1}`, text: k })) },
    { art: "leitfaden" as const, phasen: l.phasen },
    merk(l.merke),
    link("/agent/academy/leitfaeden", "Alle Leitfäden auf Abruf (Kurzfassung, kopierbar)"),
  ],
});

export const KAPITEL_4: KapitelInhalt = {
  inhalte: {
    haltung: {
      einleitung: "Bevor ein Satz fällt: die Haltung. Am anderen Ende sitzt jemand, der sich überwunden hat, anzurufen oder ein Formular auszufüllen.",
      bloecke: [
        ul(
          "Ruhe schlägt Tempo. Wer langsam und klar spricht, wirkt kompetent. Wer schnell und viel spricht, wirkt wie ein Verkäufer.",
          "Zuhören, dann strukturieren. Erst der Kunde (sein Ziel, seine Angst), dann du (Weg, Schritte, Preis).",
          "Ehrlichkeit ist das Argument. „Keine Garantie – aber jeder Schritt sichtbar“ wird geglaubt. „Garantiert“ nicht.",
          "Zahlen statt Adjektive. Nicht „sehr schnell“, sondern das, was feststeht: „zwölf Raten“, „74 € einmalig“, „drei Monate Kontoauszug“.",
          "Jedes Gespräch endet mit einer Verabredung: Wer tut was bis wann. Und mit einem Klick im Gesprächsblatt.",
          "Scham ist der Gegner. Nie moralisieren („Das hätten Sie früher …“). Nie „Schuldner“.",
        ),
        merk("Der Satz, der jedes Gespräch öffnet: „Erzählen Sie mir kurz, was passiert ist – dann sage ich Ihnen, was wir tun können und was nicht.“"),
        p("Was du vor jedem Anruf tust: Gesprächsblatt öffnen (fünf Sekunden: Phase, letzter Kontakt, offene Punkte). Was du nach jedem Anruf tust: Ergebnis klicken, nächsten Schritt mit Datum. Nichts dazwischen ist optional."),
      ],
    },
    "stufe-a": stufe(LEITFAEDEN[0]),
    "stufe-b": stufe(LEITFAEDEN[1]),
    "stufe-c": stufe(LEITFAEDEN[2]),
    rueckruf: {
      einleitung: "Der Rückruf: Der Kunde hat um einen Anruf gebeten oder war beim letzten Mal nicht erreichbar. Kürzer, konkreter, mit Bezug.",
      bloecke: [
        leitfaden(
          { titel: "1 · Bezug herstellen", ziel: "Er weiß sofort, worum es geht.", saetze: ["„Guten Tag, [Name] von FIAON – wir hatten [Datum] kurz gesprochen, Sie wollten sich den Antrag ansehen.“", "„Sie haben um einen Rückruf gebeten – worum geht es?“"] },
          { titel: "2 · Stand klären", ziel: "Wo hakt es? Ehrlich fragen, nicht drängen.", saetze: ["„Wo sind Sie stehen geblieben – am Antrag, an der Zahlung, an einer Frage?“", "„Was hat Sie zögern lassen?“"], hinweis: "Die häufigsten Gründe: Preis unklar, Misstrauen, keine Zeit, Partner dagegen. Jeder hat eine Antwort (Einwand-Trainer)." },
          { titel: "3 · Den einen Schritt anbieten", ziel: "Nur den nächsten Schritt, nicht den ganzen Weg.", saetze: ["„Ich schicke Ihnen die Zahlungsdaten jetzt als Nachricht – mit QR-Code, das dauert eine Minute.“", "„Wenn Sie lieber erst sprechen: Ich habe morgen 10:30 oder 16:00 – was passt?“"] },
          { titel: "4 · Abschluss", ziel: "Verabredung mit Datum, Ergebnis klicken.", saetze: ["„Dann hören wir voneinander am [Tag]. Wenn vorher etwas hakt: meine Nummer steht in der Nachricht.“"] },
        ),
        p("Rückrufe planst du im Gesprächsblatt (Datum, Uhrzeit, Grund). Das Dashboard zeigt sie dir am Tag in Reihenfolge. Ein Rückruf, der nicht im System steht, findet nicht statt."),
      ],
    },
    // 09.12.2026 (E-472): Vorher stand hier eine zweite Fassung mit sieben Schritten („wir beantragen die Auskunft
    // heute“, „ich bin Ihr Bonitätsmanager“). Jetzt dieselben acht Schritte wie Cockpit-Agenda und Leitfaden.
    startgespraech: {
      einleitung: "Das Startgespräch: Pflicht, 15 Minuten, dieselben acht Schritte wie die Agenda im Cockpit und der Leitfaden „Startgespräch“ (Office › Mehr › Skripte) – hier als gesprochener Leitfaden. Die Agenda selbst steht in Kapitel 3.",
      bloecke: [
        { art: "leitfaden" as const, phasen: ausLeitfaden("ob").phasen },
        merk(ausLeitfaden("ob").merke),
      ],
    },
    // 09.12.2026 (E-472): Vorher „Weg 2 – Aussetzen: … setze ich die Rate einen Monat aus“ (E-042). Die Leitfäden 3.1
    // sagen: keine eigenen Zusagen zu Aufschub, Rabatt oder Raten — was ihn hindert, geht als Aufgabe an die Buchhaltung.
    zahlungserinnerung: {
      einleitung: "Die Reaktivierung: Ein Kunde mit überfälliger Rate – oft einer, der lange gewartet hat und einen schwierigen Start hatte. Ausdrücklich kein Inkasso-Ton: weich, mit Entschuldigung. Zwei gute Ausgänge: Er überweist die Rate (Altbestand: Reaktivierungsbonus 50 % des Zahlungswerts) – oder du nimmst auf, was ihn hindert, und gibst es als Aufgabe an die Buchhaltung. In beiden Fällen trägst du das Startgespräch ein.",
      bloecke: [
        { art: "leitfaden" as const, phasen: ausLeitfaden("r").phasen },
        warn("Nie: „Sonst melden wir Sie bei der SCHUFA“, keine Fristen-Drohung, kein Inkasso-Ton – und keine eigene Zusage zu Aufschub, Rabatt oder Raten. Diese Kunden sind keine Säumigen, die man treibt – sie sind Kunden, die man zurückgewinnt. Ab Tag 30 übernimmt das Back-Office nach Regeln; dein Anruf davor ist die letzte und beste Chance, das zu verhindern."),
        merk(ausLeitfaden("r").merke),
      ],
    },
    wortregeln: {
      einleitung: "Die Wortregeln, wie sie der Prüfstand über jede Vorlage laufen lässt – und wie du sie im Gespräch hältst.",
      bloecke: [
        sagen(
          // 09.12.2026 (E-472): „Die Bank entscheidet“ stand hier als ERLAUBT — seit E-468 und Justins Regel vom 01.12.2026 ist es verboten.
          ["„FIAON begleitet Sie“ / „zeigt Ihnen“ / „sortiert das“ / „bereitet vor“ / „versendet“ / „verfolgt die Frist“", "„Auskunft“, „Übersicht“, „Handlungsplan“, „Einschätzung“", "„Wir bereiten alles so vor, dass Ihr Antrag so stark wie möglich ankommt.“", "„Ihr Wunschlimit ist unser Ziel“ – ein Betrag steht immer mit „Wunschlimit“", "„Das prüfe ich und melde mich bis … Uhr.“", "„Bonitätsmanager/in“, „Ansprechpartner/in“", "„Sie“ – immer"],
          ["beraten / Beratung / Empfehlung / empfehlen", "Garantie / garantiert / sicher / auf jeden Fall / 100 %", "Score verbessern / wir verbessern Ihren …", "Kredit / Sofortkredit / Kreditkarte garantiert / Limit / ohne SCHUFA / schufafrei", "„Die Bank entscheidet“ / „keine Zusage“ / „unverbindlich“ – Sätze, die wie eine Warnung vor dem eigenen Angebot klingen", "nur heute / letzte Chance / läuft ab / verfällt", "„Schuldner“, „Mahnung mit Stimme“, Drohung mit Eintrag"],
        ),
        p("Am Telefon ist die Kreditkarte das Ziel des Kunden – du darfst sie nennen und stark dafür sprechen: „Genau dafür bauen wir die Grundlage.“ Verboten bleibt das Versprechen: nie „Kreditkarte garantiert“, nie ein Limit zusagen, nie „Kredit ohne SCHUFA“. Statt eines Satzes über die Bank sagst du, was FIAON tut: „Wir bereiten alles so vor, dass Ihr Antrag so stark wie möglich bei unserer Partnerbank ankommt.“ In Nachfass-Mails und Textvorlagen sind „Kredit“ und „Kreditkarte“ komplett gesperrt (Prüfstand der Lead-Strecke)."),
        p("Warum so streng: Rechts- und Finanzberatung sind erlaubnispflichtig; Kreditvermittlung ebenso. Ein einziger Satz mit „garantiert“ in einer Nachricht ist ein Beweisstück. Und Druckwörter zerstören das Einzige, was wir verkaufen: Vertrauen."),
        merk("Wenn du nicht weißt, ob ein Wort erlaubt ist: Der Wortwächter (Kapitel 1) benutzt dieselbe Liste wie der Prüfstand für unsere Mails."),
      ],
    },
    einwand: {
      einleitung: "Neunzehn Einwände, wie sie täglich fallen. Zu jedem drei Antworten – eine ist gut, eine geht, eine schadet. Wähle, dann kommt die Bewertung mit Begründung. Der Schritt gilt als abgeschlossen, wenn du alle Einwände bearbeitet hast; dein Ergebnis wird gespeichert.",
      uebung: { art: "einwand", einwaende: [
        { einwand: "„Das kann ich doch alles selbst machen – die Datenkopie ist kostenlos.“", antworten: [
          { text: "„Stimmt, die Datenkopie nach Art. 15 ist kostenlos – das sagen wir auch so. FIAON übernimmt, was danach kommt: jeden Eintrag einordnen, prüfen, ob die Meldung zulässig war, die Schreiben vorbereiten, per Einschreiben versenden und die Fristen halten. Sie sehen jeden Schritt.“", bewertung: "gut", begruendung: "Ehrlich (die Kopie ist kostenlos), dann konkret, was FIAON zusätzlich leistet. Kein Druck." },
          { text: "„Selbst machen klappt fast nie, die SCHUFA antwortet Privatleuten kaum.“", bewertung: "schlecht", begruendung: "Falsch und unfair: Auskunfteien müssen innerhalb eines Monats antworten. Wer den Kunden mit Unwahrheiten hält, verliert ihn beim ersten Ratgeber-Artikel." },
          { text: "„Klar, dann brauchen Sie uns nicht. Viel Erfolg.“", bewertung: "mittel", begruendung: "Nicht falsch, aber eine verschenkte Gelegenheit: Der Kunde wollte wissen, was wir mehr tun – nicht, dass wir ihn gehen lassen." },
        ] },
        { einwand: "„Garantieren Sie mir, dass der Eintrag weg ist?“", antworten: [
          { text: "„Ja – bei uns ist noch keiner stehen geblieben.“", bewertung: "schlecht", begruendung: "Garantie ist verboten, die Aussage ist unwahr und beweisbar. Ein Satz, der das Unternehmen gefährdet." },
          // 09.12.2026 (E-472): Vorher „Nein, das kann niemand garantieren – wer es tut, lügt“ — ein Angst-Satz; jetzt positiv wie im Leitfaden.
          { text: "„Was Sie bei uns fest in der Hand haben, ist unsere Arbeit: Wir prüfen jeden Eintrag — ob die Meldung zulässig war: zwei Mahnungen, Fristen, Hinweis, nicht bestritten. Fehlt etwas, verlangen wir die Löschung, und Sie sehen jede Antwort in Ihrem Kundenbereich.“", bewertung: "gut", begruendung: "Kein Versprechen, dafür der Mechanismus – positiv gesagt, was FIAON tut (Leitfaden: „Wir prüfen jeden Eintrag — was falsch oder abgelaufen ist, gehen wir an.“). Ehrlichkeit ist hier das stärkste Verkaufsargument." },
          { text: "„Wir haben sehr gute Erfahrungswerte.“", bewertung: "mittel", begruendung: "Keine Garantie, aber auch keine Erklärung. Der Kunde bleibt mit seiner Frage allein." },
        ] },
        { einwand: "„Das ist mir zu teuer.“", antworten: [
          { text: "„Ich gebe Ihnen 30 Prozent Rabatt, aber nur, wenn Sie heute abschließen.“", bewertung: "schlecht", begruendung: "Druckwort, erfundener Rabatt, Preise außerhalb des Katalogs. Verboten." },
          // 09.12.2026 (E-472): Vorher „Nur die Auskunft gibt es für 74 € einmalig“ — das ist der Preis MIT Paket; jetzt die Antwort des Leitfadens.
          { text: `„Verstehe ich. Dann starten wir mit FIAON Start: ${preis("start")} im Monat, mit Ihrem Wunschlimit von ${startLimit}. Wenn Sie später mehr möchten, sprechen wir über das nächste Paket.“`, bewertung: "gut", begruendung: "Den Einwand annehmen und den kleineren Einstieg aus dem Katalog zeigen – mit Wunschlimit, ohne Rabatt und ohne Druck (Leitfaden „Verkaufsgespräch“)." },
          { text: "„Teuer ist nur Ihr Eintrag – was kostet Sie eine abgelehnte Wohnung?“", bewertung: "mittel", begruendung: "Der Gedanke stimmt, aber der Ton ist konfrontativ und kann als Druck ankommen. Als Ergänzung nach der guten Antwort brauchbar." },
        ] },
        { einwand: "„Ist das Abzocke? Ich habe schlechte Erfahrungen mit solchen Firmen.“", antworten: [
          { text: "„Nein, wir sind seriös, das sehen Sie an unserer Website.“", bewertung: "mittel", begruendung: "Eine Behauptung beantwortet kein Misstrauen. Besser: überprüfbare Fakten nennen." },
          { text: `„Die Frage ist berechtigt – in dem Feld gibt es viel Betrug. Was Sie prüfen können: ${SUPPORT.firma}, ${SUPPORT.register}; kündbar formlos; kein Kredit, keine Vorkasse für Versprechen. Und jeder Schritt steht in Ihrem Bereich, bevor Sie ihn freigeben.“`, bewertung: "gut", begruendung: "Das Misstrauen ernst nehmen, überprüfbare Fakten, Kontrolle beim Kunden lassen." },
          { text: "„Wenn Sie so denken, sind Sie bei uns falsch.“", bewertung: "schlecht", begruendung: "Beleidigt statt erklärt. Der Kunde hat nur das gesagt, was viele denken." },
        ] },
        { einwand: "„Ich habe keine Zeit, rufen Sie später an.“", antworten: [
          { text: "„Kein Problem – ich rufe irgendwann nochmal an.“", bewertung: "schlecht", begruendung: "„Irgendwann“ ist kein Termin. Der Kunde geht im Pool unter, der nächste Anruf kommt ungelegen." },
          { text: "„Gern – passt Ihnen morgen 10:30 oder 16:00? Ich trage das ein und Sie bekommen eine kurze Bestätigung.“", bewertung: "gut", begruendung: "Zwei konkrete Zeiten, eine Bestätigung, ein Eintrag im System." },
          { text: "„Nur zwei Minuten, das geht schnell …“", bewertung: "mittel", begruendung: "Manchmal klappt es – oft wirkt es wie Drängeln. Respektiere das Nein und vereinbare eine Zeit." },
        ] },
        { einwand: "„Mein Partner ist dagegen, dass ich Geld für sowas ausgebe.“", antworten: [
          { text: "„Das verstehe ich. Soll ich Ihnen den Link zum Demo-Bereich schicken, dann können Sie es gemeinsam ansehen? Und wenn Sie mögen, sprechen wir zu dritt – ich erkläre gern, was wir tun und was nicht.“", bewertung: "gut", begruendung: "Den Partner einbeziehen statt ausmanövrieren. Das Demo-Konto ist dafür gebaut." },
          { text: "„Das ist doch Ihre Entscheidung, nicht seine.“", bewertung: "schlecht", begruendung: "Mischt sich in eine Beziehung ein und erzeugt Widerstand." },
          { text: "„Dann überlegen Sie es sich und melden sich.“", bewertung: "mittel", begruendung: "Respektvoll, aber ohne Hilfe. Ein Angebot (Demo, Gespräch zu dritt) fehlt." },
        ] },
        { einwand: "„Ich brauche eigentlich nur einen Kredit. Vermitteln Sie den?“", antworten: [
          { text: "„Ja, wir haben Partner für Kredite ohne SCHUFA.“", bewertung: "schlecht", begruendung: "Kreditvermittlung und „ohne SCHUFA“ sind verboten – und genau das Geschäft, vor dem wir warnen." },
          { text: "„Nein — bei uns leihen Sie sich kein Geld. Wir arbeiten mit Ihnen an Ihrer Bonität und begleiten Sie auf dem Weg zu Konto und Visa-Karte bei unserer Partnerbank. Wer Ihnen heute einen Kredit trotz Eintrag verspricht, will meist Vorkasse.“", bewertung: "gut", begruendung: "Klare Grenze, ehrliche Warnung, Weg aufgezeigt – ohne Bank-Satz (Leitfaden „Verkaufsgespräch“). Konto und Karte nur bei Kunden in Deutschland." },
          { text: "„Dafür sind wir nicht zuständig.“", bewertung: "mittel", begruendung: "Richtig, aber ohne Erklärung und ohne Warnung – der Kunde landet beim nächsten Vorkasse-Anbieter." },
        ] },
        { einwand: "„Warum ein Abo? Ich will einmal zahlen und fertig.“", antworten: [
          { text: `„Weil ein Eintrag nicht an einem Tag fällt: Die Datenkopie kann einen Monat dauern, ein Gläubiger antwortet nach Wochen, Löschfristen laufen über Monate. Zwölf Raten sind zwölf Monate, in denen jeden Monat etwas passiert – und Sie es sehen. Wer nur die Bonitätsauswertung will, bekommt sie einzeln für ${auswertungEinzeln} einmalig.“`, bewertung: "gut", begruendung: "Der Grund für das Abo ist der Zeitverlauf der Arbeit – und es gibt ehrlich die Einmal-Alternative, zum Einzelpreis (der Kundenpreis gilt erst mit Paket)." },
          { text: "„Das Abo können Sie ja sofort nach der ersten Rate kündigen.“", bewertung: "schlecht", begruendung: "Falsch seit dem 03.09.2026: Der Vertrag läuft über zwölf Monatsraten und ist erst danach monatlich kündbar. Wer das am Telefon zusagt, schließt den Vertrag auf einer falschen Auskunft – und der Kunde hat recht, wenn er sich später beschwert. Richtig: Laufzeit nennen, den Nutzen der zwölf Monate erklären und auf das 14-tägige Widerrufsrecht hinweisen." },
          { text: "„Alle machen das so.“", bewertung: "schlecht", begruendung: "Keine Erklärung, kein Respekt vor der Frage." },
        ] },
        { einwand: "„Ich habe den Eintrag doch längst bezahlt – warum steht er noch da?“", antworten: [
          { text: "„Das ist meistens rechtens: Erledigte Forderungen bleiben drei Jahre taggenau ab Erledigung gespeichert. Seit dem 1. Januar 2025 gibt es aber die 100-Tage-Regel – wer in den ersten 100 Tagen nach der Meldung zahlt, ist nach 18 Monaten raus. Wir prüfen in Ihrer Datenkopie, welches Datum gemeldet wurde und ob es stimmt.“", bewertung: "gut", begruendung: "Die Regel korrekt, die Ausnahme genannt, der nächste Schritt konkret." },
          { text: "„Das ist ein Fehler der SCHUFA, das lassen wir sofort löschen.“", bewertung: "schlecht", begruendung: "Falsch: Bezahlte Einträge bleiben regulär drei Jahre. Ein Versprechen, das scheitert." },
          { text: "„Das müssen wir uns ansehen.“", bewertung: "mittel", begruendung: "Nicht falsch, aber der Kunde lernt nichts. Die Regel gehört in den Satz." },
        ] },
        { einwand: "„Ich habe schon ein Inkasso am Hals – ist es nicht zu spät?“", antworten: [
          { text: "„Nein. Gerade jetzt lohnt sich die Prüfung: Besteht die Forderung, ist sie verjährt, wurden Mahnungen zugestellt, sind die Kosten zulässig? Seit 2021 gelten Obergrenzen für Inkassokosten. Wir schreiben dem Inkasso in Ihrem Namen – per Einschreiben.“", bewertung: "gut", begruendung: "Struktur gegen Panik: vier Prüfpunkte, ein konkretes Angebot." },
          { text: "„Zahlen Sie erst mal, dann sehen wir weiter.“", bewertung: "schlecht", begruendung: "Zahlung kann ein Anerkenntnis sein und die Verjährung neu starten – und überhöhte Kosten wären bezahlt." },
          { text: "„Zu spät ist es nie.“", bewertung: "mittel", begruendung: "Freundlich, aber leer." },
        ] },
        // Der Österreich/KSV-Einwand stand bis 01.09.2026 hier — drei Kapitel,
        // bevor Kapitel 7 den Stoff überhaupt lehrt (Team-Feedback P6). Er wird
        // dort vollständig behandelt und geprüft; hier ersetzt ihn ein
        // Deutschland-Einwand auf dem Stoff DIESES Kapitels.
        { einwand: "„Woher weiß ich, dass Sie seriös sind? Im Internet steht viel.“", antworten: [
          // 09.12.2026 (E-472): die Antwort des Leitfadens „Verkaufsgespräch“ — überprüfbare Fakten statt „Wir versprechen keine …“.
          { text: `„Gut, dass Sie fragen. FIAON ist die ${SUPPORT.firma}, eingetragen in London unter der Nummer ${SUPPORT.register.replace(/^\D+/, "")}. Ihren Vertrag lesen Sie vor der Unterschrift komplett am Bildschirm, jede Rate überweisen Sie selbst, und jeden Schritt sehen Sie in Ihrem Kundenbereich.“`, bewertung: "gut", begruendung: "Die Skepsis wird belohnt statt abgewehrt – mit Fakten, die er selbst prüfen kann: Firma und Registernummer, Vertrag am Bildschirm, jede Rate in seiner Hand (Leitfaden „Verkaufsgespräch“)." },
          { text: "„Wir sind absolut seriös, vertrauen Sie mir.“", bewertung: "schlecht", begruendung: "Eine Behauptung ohne Beleg – genau so klingen die Anbieter, vor denen der Kunde gewarnt wurde." },
          { text: "„Schauen Sie einfach auf unsere Website.“", bewertung: "mittel", begruendung: "Nicht falsch, aber die Prüfpunkte gehören ins Gespräch – der Kunde fragt JETZT." },
        ] },
        { einwand: "„Ich will kündigen, bei Ihnen passiert nichts.“", antworten: [
          { text: "„Sie können nicht kündigen, Sie haben zwölf Raten unterschrieben.“", bewertung: "schlecht", begruendung: "Falsch (kündbar formlos) und feindselig. Kündigung garantiert." },
          // 09.12.2026 (E-472): Leitfaden „Startgespräch“: Die Kündigung wird sofort aufgenommen — vorher schickte die gute Antwort ihn erst durch die Akte.
          { text: "„Das nehme ich gleich auf — Sie bekommen dazu eine schriftliche Bestätigung. Und damit Sie wissen, was schon für Sie passiert ist: Darf ich Ihnen kurz zeigen, was in Ihrer Akte steht? [Schreiben, Fristen, Antworten.]“", bewertung: "gut", begruendung: "Sofort aufnehmen, die schriftliche Bestätigung nennen und in der Akte buchen – ruhig, Geld ist dabei kein Thema. Zeigen, was passiert ist, darfst du danach; überreden nicht (Leitfaden „Startgespräch“)." },
          { text: "„Ich gebe Ihnen zwei Monate gratis.“", bewertung: "mittel", begruendung: "Kein Versprechen, das du geben darfst – und es beantwortet die Enttäuschung nicht." },
        ] },
        { einwand: "„Ich habe gerade meinen Job verloren, ich kann mir nichts leisten.“", antworten: [
          { text: "„Dann sollten Sie erst mal wieder Arbeit finden.“", bewertung: "schlecht", begruendung: "Moralisiert und lässt jemanden allein, der gerade einen der drei häufigsten Überschuldungsauslöser erlebt." },
          { text: `„Das ist eine der häufigsten Situationen, die wir sehen – Sie sind damit nicht allein. Ohne Druck: Die kostenlose Datenkopie können Sie jederzeit selbst anfordern, unser Werkzeug schreibt den Brief. Wenn Sie später Begleitung wollen, ist Start mit ${preis("start")} im Monat der Einstieg. Was wäre Ihnen jetzt am wichtigsten?“`, bewertung: "gut", begruendung: "Einordnung ohne Mitleid, ein kostenloser Weg, ein passender Rahmen, kein Verkaufsdruck." },
          { text: "„Wir haben Ratenzahlung.“", bewertung: "mittel", begruendung: "Geht am Thema vorbei – er hat kein Zahlungs-, sondern ein Lebensproblem." },
        ] },
        { einwand: "„Was ist mein Score jetzt? Sagen Sie mir die Zahl.“", antworten: [
          { text: "„Den genauen Wert sehen wir erst in Ihrer Auskunft – ich rate keine Zahl. Wichtig: Der Basisscore ist nicht das, was eine Bank sieht; Vertragspartner fragen Branchenscores ab. Wir erklären Ihnen beides, wenn die Auskunft da ist.“", bewertung: "gut", begruendung: "Keine erfundene Zahl, dafür die wichtige Unterscheidung Basisscore/Branchenscore." },
          { text: "„Bestimmt so um die 80 Prozent.“", bewertung: "schlecht", begruendung: "Geraten – und jede falsche Zahl wird gegen dich verwendet." },
          { text: "„Das darf ich nicht sagen.“", bewertung: "mittel", begruendung: "Klingt nach Geheimnis. Besser: erklären, warum du es noch nicht weißt." },
        ] },
        { einwand: "„Warum muss ich den Kontoauszug hochladen? Das ist privat.“", antworten: [
          { text: "„Ohne Kontoauszug geht gar nichts.“", bewertung: "mittel", begruendung: "Stimmt für die Finanzanalyse, erklärt aber nichts und klingt nach Zwang." },
          { text: "„Verstehe ich gut. Eine Bank schaut genau darauf: Ihre Einnahmen, Ihre festen Ausgaben, Ihre Raten. Aus Ihren Auszügen entsteht Ihre Bonitätsauswertung — so sehen Sie Ihre Bonität mit den Augen einer Bank, bevor Sie Ihren Kartenantrag stellen. Hochladen nur in Ihrem geschützten Kundenbereich; die Unterlagen liegen verschlüsselt auf Servern in der EU, und nur die Menschen, die an Ihrer Akte arbeiten, sehen sie.“", bewertung: "gut", begruendung: "Zweck, Schutz, Kontrolle – mit den Sätzen des Leitfadens „Startgespräch“: Die Auszüge sind der Stoff seiner Bonitätsauswertung." },
          { text: "„Das machen alle Kunden so.“", bewertung: "schlecht", begruendung: "Sozialer Druck statt Erklärung." },
        ] },
        { einwand: "„Ich habe doch schon bezahlt – wozu brauche ich jetzt noch einen Termin?“", kontext: "Stufe A: Der Kunde hat „Ich habe überwiesen“ geklickt; die Zahlung ist noch nicht zugeordnet.", antworten: [
          { text: "„Das Startgespräch ist Pflicht, ohne geht es nicht weiter.“", bewertung: "mittel", begruendung: "Stimmt, klingt aber nach Hürde. Besser den Nutzen nennen: Start, Fahrplan, Unterlagen – und den Termin sofort anbieten." },
          { text: "„Weil wir in diesem Gespräch alles für Ihren Start klären: Wir gehen Ihren Fahrplan durch, klären, welche Unterlagen fehlen, und Sie wissen danach genau, was als Nächstes passiert. Fünfzehn Minuten – ich hätte morgen 10:30 oder 15:00.“", bewertung: "gut", begruendung: "Nutzen statt Pflicht, konkrete Dauer, zwei Zeiten aus der eigenen Availability – und der Termin wird sofort eingetragen." },
          { text: "„Dann brauchen Sie keinen Termin, ich schalte Sie einfach frei.“", bewertung: "schlecht", begruendung: "Ohne Startgespräch keine Freischaltung – und ohne Startgespräch beginnt der häufigste Streitfall („Ich dachte, das war einmalig“)." },
        ] },
        { einwand: "„Schicken Sie mir erst mal die Rechnung, ich überlege dann.“", kontext: "Stufe B: Antrag fertig, erste Rate offen.", antworten: [
          // 09.12.2026 (E-472): Vorher kam das Startgespräch VOR dem Geld („aktiviere ich direkt im Gespräch“) — im Leitfaden steht es nach der ersten Rate.
          { text: "„Mache ich gleich — der Link zu Ihrer Zahlungsseite kommt aufs Handy, mit Betrag, Verwendungszweck und QR-Code. Damit Sie nicht suchen müssen: Darf ich Ihnen in zwei Sätzen sagen, worauf es ankommt? … Und wann darf ich Sie kurz anrufen — heute Abend oder morgen Vormittag?“", bewertung: "gut", begruendung: "Die Zahlungsseite geht sofort raus, er hört den Weg in zwei Sätzen, und es steht ein Rückruf mit Zeit – kein „melden Sie sich“ (Leitfaden „Verkaufsgespräch“)." },
          { text: "„Okay, ich schicke die Rechnung. Melden Sie sich, wenn Sie so weit sind.“", bewertung: "mittel", begruendung: "Kein Zeitpunkt, kein Rückruf – Stufe B bleibt Stufe B. Die meisten melden sich nicht." },
          { text: "„Überlegen können Sie später – erst die Zahlung, sonst geht gar nichts.“", bewertung: "schlecht", begruendung: "Druck statt Verabredung. Der Kunde fühlt sich abgefertigt, nicht willkommen." },
        ] },
        { einwand: "„Bei Ihnen hat sich monatelang niemand gemeldet – und jetzt rufen Sie wegen Geld an?“", kontext: "Reaktivierung: überfällige Rate, Kunde mit schwierigem Start.", antworten: [
          { text: "„Sie haben völlig recht, und dafür entschuldige ich mich zuerst – Sie haben lange gewartet, das war nicht in Ordnung. Deshalb rufe ich an: Ich kümmere mich ab jetzt um Ihre Akte. Bevor wir über die Rate sprechen: Lassen Sie uns Ihre Akte durchgehen – und wenn es mit der Rate gerade nicht passt, nehme ich das auf, und wir melden uns dazu bei Ihnen. Ihr Startgespräch tragen wir gleich ein.“", bewertung: "gut", begruendung: "Entschuldigung zuerst, Verantwortung übernehmen, kein Inkasso-Ton – und keine eigene Zusage zu Aufschub: Was ihn hindert, geht als Aufgabe an die Buchhaltung. Genau der Reaktivierungs-Leitfaden." },
          { text: "„Dafür kann ich nichts, ich bin neu. Aber die Rate ist trotzdem offen.“", bewertung: "schlecht", begruendung: "Verantwortung abgeschoben und sofort aufs Geld – der Kunde legt auf und kündigt. FIAON entschuldigt sich als Ganzes, nicht als Person." },
          { text: "„Das tut mir leid. Wollen Sie die Rate jetzt überweisen?“", bewertung: "mittel", begruendung: "Die Entschuldigung ist da, aber zu dünn – und der Sprung zum Geld kommt zu früh. Erst zuhören und aufräumen, dann die Rate." },
        ] },
        { einwand: "„Können Sie mir versprechen, dass ich in drei Monaten eine Kreditkarte habe?“", antworten: [
          { text: "„Ja, drei Monate sind realistisch.“", bewertung: "schlecht", begruendung: "Ein Zeitversprechen für einen Schritt, den die Partnerbank macht. Verboten." },
          // 09.12.2026 (E-472): Vorher „Nein, das entscheidet die Bank …“ als gute Antwort — jetzt der Weg aus dem Leitfaden, ohne Bank-Satz.
          { text: "„Was Sie bei uns fest in der Hand haben, ist unsere Arbeit: Nach Ihrer ersten Rate entsteht aus Ihren Unterlagen Ihre Bonitätsauswertung, und danach bekommen Sie direkt den fertigen Link unserer Partnerbank für Ihren Kartenantrag. Wir bereiten alles so vor, dass Ihr Antrag so stark wie möglich ankommt — und bleiben mit Ihnen dran.“", bewertung: "gut", begruendung: "Kein Zeitversprechen und kein Bank-Satz – dafür der Weg, den FIAON wirklich geht (Leitfaden „Verkaufsgespräch“). Nur für Kunden in Deutschland." },
          { text: "„Das hängt von vielen Faktoren ab.“", bewertung: "mittel", begruendung: "Wahr, aber leer – ohne das Werkzeug, das die Faktoren zeigt." },
        ] },
      ] },
    },
    simulator: {
      einleitung: "Ein KI-Kunde spielt einen realen Fall – darunter Stufe A (Zahlung gemeldet, noch nicht zugeordnet) und Stufe B (Antrag fertig, erste Rate offen) – am Telefon, in kurzen Sätzen. Du schreibst, was du sagen würdest. Wenn das Gespräch am Ende ist, klickst du „Gespräch beenden“ und bekommst eine Bewertung (Note 1–5, Stärken, Schwächen, Wortregel-Verstöße). Der Schritt gilt als abgeschlossen, sobald ein Gespräch bewertet wurde – Note 3 oder besser. Du kannst jedes Szenario beliebig oft spielen.",
      uebung: { art: "simulator" },
    },
  },
  test: [
    frage("Stufe A, der Kunde hat „Ich habe überwiesen“ geklickt. Richtige Reihenfolge im Anruf?", ["Zahlung prüfen → Termin → Willkommen", "Person sicher → Aufnahme-Satz → Danke und zuordnen (wann, welche Bank, welcher Verwendungszweck) → Startgespräch sofort eintragen", "Termin → Preis → Zahlung", "Nur die Zahlung bestätigen"], 1, "Person sicher, Aufnahme, Danke und zuordnen, Startgespräch – so steht es im Leitfaden „Verkaufsgespräch“."),
    frage("Womit endet jedes Gespräch?", ["Mit einem Gruß", "Mit einer Verabredung (wer tut was bis wann) und einem Klick im Gesprächsblatt", "Mit der Preisliste", "Mit einem Rabatt"], 1, "Eine Verabredung, kein Gruß – und das Ergebnis im System."),
    frage("Der Kunde fragt nach einer Garantie. Richtig ist:", ["„Ja, zu 100 Prozent.“", "Klar nein, dann den Prüfmechanismus erklären (§ 37a BDSG, Löschung bei fehlenden Voraussetzungen)", "„Wir haben gute Erfahrungswerte.“", "Thema wechseln"], 1, "Ehrlichkeit ist das Argument."),
    frage("„Rufen Sie später an.“ – Beste Reaktion?", ["„Irgendwann nochmal.“", "Zwei konkrete Zeiten anbieten, eintragen, Bestätigung", "Weiterreden", "Auflegen"], 1, "Ein Rückruf ohne Termin findet nicht statt."),
    frage("Ein Kunde mit überfälliger Rate hatte einen schwierigen Start. Womit beginnt dein Anruf?", ["Mit der offenen Rate", "Mit Vorstellung und einer ehrlichen Entschuldigung für die lange Wartezeit – erst dann die Rate: überweisen, oder du nimmst auf, was ihn hindert (Aufgabe an die Buchhaltung) – und immer das Startgespräch", "Mit einer Frist", "Mit der SCHUFA"], 1, "Reaktivierung ist Rückgewinnung, kein Inkasso – und keine eigene Zusage zu Aufschub."),
    frage("Was sagst du am Tag 14 NICHT?", ["„Die Rate ist offen – ist etwas dazwischengekommen?“", "„Sonst melden wir Sie bei der SCHUFA.“", "„Bis Tag 30 bleibt alles offen.“", "„Wann können Sie überweisen – passt der 28.?“"], 1, "Keine Drohung mit Eintrag – weder gewollt noch ohne Weiteres erlaubt."),
    frage("Der Kunde will den Score als Zahl hören, die Auskunft liegt noch nicht vor.", ["Eine Zahl schätzen", "Keine Zahl raten; Basisscore und Branchenscores unterscheiden; auf die Auskunft verweisen", "„Das darf ich nicht sagen.“", "Ihn an die SCHUFA verweisen"], 1, "Nie raten; die Unterscheidung gehört in den Satz."),
    frage("Welche Anrede gilt im Gespräch mit Kunden?", ["Du", "Sie", "Vorname ohne Anrede", "Je nach Stimmung"], 1, "Kunden werden gesiezt."),
    frage("Ein Kunde fragt nach einem Kredit ohne SCHUFA.", ["Partner nennen", "Klare Grenze: Bei FIAON leiht er sich kein Geld; vor Vorkasse-Angeboten warnen; der Weg: Bonitätsauswertung, jeder Eintrag erklärt, danach der Link unserer Partnerbank", "„Nicht zuständig.“", "Ultra verkaufen"], 1, "Kreditvermittlung und „ohne SCHUFA“ sind verboten – und ein Satz über die Bank gehört nicht in den Verkauf."),
  ],
};
