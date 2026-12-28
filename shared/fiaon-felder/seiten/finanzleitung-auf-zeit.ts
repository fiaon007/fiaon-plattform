import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "finanzleitung-auf-zeit",
  seo: {
    titel: "Finanzleitung auf Zeit für den Mittelstand — FIAON Global",
    beschreibung: "Finanzleitung oder Beirat auf Zeit: jeden Monat ein klarer Blick auf Zahlen, Liquidität und Entscheidungen. Sechs Monate, mit Übergabe an Ihr Büro.",
  },
  held: {
    form: "horizont", bild: "bruecke", film: "bruecke", alt: "Kommandobrücke eines Schiffes in der Dämmerung, Anzeigen leuchten, dahinter das Meer.", lage: "50% 45%",
    h1: "Jemand, der", h1b: "mitrechnet.",
    lead: "Einmal im Monat liegt auf dem Tisch, wie es steht, was kommt und was zu entscheiden ist. Für Unternehmen ohne eigene Finanzleitung.",
    werkzeug: { titel: "Liquiditäts-Cockpit", zeile: "Dreizehn Wochen vorausschauen" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Den Umsatz von gestern zeigt jede Kasse. Den Kontostand in neun Wochen zeigt nur eine Vorschau.", dazu: "An diesem Kontostand hängt, ob Sie eine Chance annehmen können oder absagen müssen." },
    { art: "werkzeug", ton: "tiefe", h2: "Ihr Kontostand, Woche für Woche.", lead: "Stellen Sie ein, was jede Woche hereinkommt und hinausgeht. Dann lassen Sie eine große Rechnung fällig werden und sehen, wann es eng wird.", hinweis: "Das Cockpit rechnet mit gleichbleibenden Wochen. Im Mandat arbeiten wir mit Ihren offenen Posten, Löhnen, Steuerterminen und Verträgen. Ihre Eingaben bleiben auf diesem Gerät.", klartext: "Das Liquiditäts-Cockpit zeigt den Kontostand über dreizehn Wochen. Eingaben sind Kontostand, wöchentliche Einnahmen und Ausgaben, die Verzögerung bis zum ersten Zahlungseingang und eine einmalige große Rechnung. Ergebnis sind der tiefste Punkt, die Woche, in der er eintritt, und die Wirkung von Teilzahlungen und früheren Eingängen." },
    {
      art: "lagen", ton: "papier", form: "zeilen", h2: "Wenn jemand für die Zahlen fehlt.",
      punkte: [
        { titel: "Der Betrieb ist gewachsen, das Büro nicht", text: "Aus acht Leuten wurden dreißig. Die Zahlen kommen weiterhin einmal im Jahr, vom Steuerberater, im Rückblick.", bild: "enge" },
        { titel: "Eine große Entscheidung steht an", text: "Zweiter Standort, neue Linie, Übernahme. Jemand muss rechnen, bevor alle dafür sind.", bild: "rohbau" },
        { titel: "Die Stelle ist unbesetzt", text: "Die kaufmännische Leitung ist gegangen, die Nachfolge kommt im Herbst. Bis dahin muss sich jemand um die Zahlen kümmern.", bild: "platz" },
        { titel: "Sie möchten Widerspruch", text: "Allein zu entscheiden, macht müde. Ein Beirat fragt nach, wo im Haus niemand mehr fragt.", bild: "sessel" },
      ],
    },
    {
      art: "exponat", ton: "tiefe", form: "stapel", h2: "Die Mappe eines Monats.",
      lead: "Fünf Blätter, jeden Monat in derselben Ordnung. Nach zwei Runden finden Sie jede Zahl, ohne zu suchen.",
      vermerk: "Musterblätter mit erfundenem Unternehmen: Großhandel, 32 Mitarbeiter, Monat März.",
      punkte: [
        { titel: "Das Monatsblatt", text: "Vier Kennzahlen gegen den Plan, drei Ampeln, ein Satz dazu. Wer nur eine Seite liest, liest diese.", blatt: { titel: "März auf einer Seite", unter: "Großhandel, Stand 14. April 2027", teile: [{ t: "tabelle", kopf: ["", "März", "Plan"], z: [["Umsatz", "412.000 €", "395.000 €"], ["Rohertrag", "31 %", "33 %"], ["Ergebnis", "14.200 €", "19.000 €"], ["Offene Rechnungen", "288.000 €", "240.000 €"]] }, { t: "ampel", z: [["Liquidität", "gelb"], ["Ertrag", "gelb"], ["Aufträge", "gruen"]] }, { t: "text", s: "Mehr Umsatz, weniger Ergebnis: Zwei Großkunden erhalten Nachlässe, die nicht im Plan standen." }] } },
        { titel: "Die Vorschau", text: "Der Kontostand der nächsten dreizehn Wochen, einmal ohne Änderung und einmal mit unserem Vorschlag.", blatt: { titel: "Woche neun wird eng", unter: "Kontostand bis Mitte Juli", teile: [{ t: "kurve", p: [140, 126, 118, 131, 104, 96, 82, 51, 19, 44, 63, 78, 92], p2: [140, 126, 118, 131, 104, 96, 97, 81, 64, 74, 78, 83, 92], von: "Woche 1", bis: "Woche 13" }, { t: "text", s: "Durchgezogen: ohne Änderung. Gestrichelt: Wareneinkauf in zwei Teilen." }, { t: "tabelle", z: [["Tiefster Stand ohne Änderung", "19.000 €"], ["Tiefster Stand mit Änderung", "64.000 €"]] }] } },
        { titel: "Die offenen Rechnungen", text: "Wer Ihnen Geld schuldet, seit wann und wer dort anruft. Oft das wirksamste Blatt der Mappe.", blatt: { titel: "288.000 € warten draußen", unter: "Nach Alter geordnet", teile: [{ t: "balken", z: [["Noch nicht fällig", 54, "156.000 €"], ["Ein Monat über Ziel", 25, "71.000 €"], ["Zwei Monate", 14, "41.000 €"], ["Länger", 7, "20.000 €"]] }, { t: "zwischen", s: "Wer anruft" }, { t: "tabelle", z: [["Drei größte Kunden", "Geschäftsführung"], ["Alle übrigen", "Innendienst, dienstags"]] }] } },
        { titel: "Die Entscheidungsvorlage", text: "Mehrere Wege, durchgerechnet und mit unserem Vorschlag. Entschieden wird im Termin, und zwar von Ihnen.", blatt: { titel: "Zweiter Lieferwagen: ja, aber wie?", unter: "Vorlage für den 15. April", teile: [{ t: "tabelle", kopf: ["Weg", "Im Monat", "Bindung"], z: [["Neu, finanziert", "890 €", "5 Jahre"], ["Gebraucht, bezahlt", "310 €", "keine"], ["Spedition", "1.150 €", "monatlich"]] }, { t: "zwischen", s: "Vorschlag" }, { t: "text", s: "Bis September Spedition, danach neu rechnen. Der Kontostand in Woche neun lässt keine Anzahlung zu." }] } },
        { titel: "Das Protokoll", text: "Beschluss, Name, Datum. Im nächsten Monat beginnt der Termin mit diesem Blatt.", blatt: { titel: "Was beschlossen wurde", unter: "Termin vom 15. April 2027", teile: [{ t: "haken", z: [["Wareneinkauf in zwei Teilen", true], ["Nachlass Kunde 7 beendet", true], ["Zahlungsziel neu: zwanzig Tage", true], ["Anruf bei drei Schuldnern", false]] }, { t: "tabelle", kopf: ["Aufgabe", "Wer", "Bis"], z: [["Anrufe", "Inhaber", "20. April"], ["Neue Rechnungsvorlage", "Büro", "22. April"], ["Vorlage Hausbank", "FIAON", "27. April"]] }, { t: "stempel", s: "Beschlossen" }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "So sieht ein Monat aus.", lead: "Der Ablauf wiederholt sich, die Fragen nicht. Zwei feste Termine, dazwischen sind wir erreichbar.",
      schritte: [
        { titel: "Zahlen kommen", zeit: "Bis zum zehnten Werktag", text: "Auswertung, Kontostände, offene Rechnungen. Fehlt etwas, holen wir es bei Ihrer Buchhaltung ab." },
        { titel: "Wir rechnen", zeit: "Zwei Tage später", text: "Abgleich mit dem Plan, neue Vorschau über dreizehn Wochen, drei Punkte, die auffallen." },
        { titel: "Erster Termin", zeit: "Mitte des Monats", text: "Neunzig Minuten für die ganze Mappe. Am Ende stehen Beschlüsse mit Namen und Datum." },
        { titel: "Umsetzen", zeit: "Dritte Woche", text: "Gespräch mit einem Lieferanten, Vorlage für die Hausbank, neue Zahlungsziele. Wir bereiten vor, Sie führen." },
        { titel: "Zweiter Termin", zeit: "Vor Monatsende", text: "Kurz und am Telefon: Was wurde erledigt, was hängt, was gehört in die nächste Mappe?" },
      ],
    },
    {
      art: "text", ton: "papier", auge: "Ihre Wahl", h2: "Finanzleitung oder Beirat?",
      absaetze: [
        "Beide Rollen beginnen mit denselben Zahlen. Danach trennen sich die Wege. Die Finanzleitung arbeitet mit: Sie baut die Vorschau, bereitet Gespräche vor und achtet darauf, dass Beschlüsse umgesetzt werden.",
        "Der Beirat hält Abstand. Er liest die Mappe, stellt unbequeme Fragen und sagt, was er an Ihrer Stelle prüfen würde. Er eignet sich für Unternehmen, in denen das Rechnungswesen steht und ein Gegenüber fehlt.",
        "Beides lässt sich verbinden: zuerst die Finanzleitung und nach einem halben Jahr der Beirat, sobald jemand im Haus die Mappe selbst erstellt.",
      ],
      seite: { titel: "Woran Sie die richtige Rolle erkennen", punkte: ["Niemand kann heute den Kontostand in neun Wochen nennen: Finanzleitung", "Die Vorschau gibt es, aber keiner widerspricht ihr: Beirat", "Die Hausbank fragt öfter nach als früher: Finanzleitung", "Mehrere Gesellschafter, verschiedene Meinungen: Beirat"] },
    },
    { art: "bildband", bild: "steg", film: "steg", alt: "Verglaster Übergang zwischen einem Backsteinbau und einem Neubau am Abend.", satz: "Ihr Büro lernt mit und macht danach selbst weiter.", zeile: "Ab dem vierten Monat arbeitet es an der Mappe mit, im sechsten erstellt es sie allein." },
    {
      art: "fakten", ton: "tiefe", auge: "Für die Geschäftsführung", h2: "Was das Gesetz von Ihnen erwartet.",
      punkte: [
        { wert: "Fortlaufend", label: "müssen Geschäftsführer auf Entwicklungen achten, die den Fortbestand des Unternehmens gefährden können, und Gegenmaßnahmen ergreifen. Das gilt auch für die kleine GmbH.", quelle: "§ 1 StaRUG", url: "https://www.gesetze-im-internet.de/starug/__1.html" },
        { wert: "Die Hälfte", label: "des Stammkapitals ist verloren? Dann muss die Geschäftsführung unverzüglich die Gesellschafterversammlung einberufen. Wer nur einmal im Jahr bilanziert, merkt es spät.", quelle: "§ 49 Absatz 3 GmbH-Gesetz", url: "https://www.gesetze-im-internet.de/gmbhg/__49.html" },
        { wert: "Drei Wochen", label: "bleiben nach Eintritt der Zahlungsunfähigkeit höchstens, um den Insolvenzantrag zu stellen. Eine Vorschau zeigt den Engpass, solange noch Zeit zum Handeln ist.", quelle: "§ 15a Insolvenzordnung", url: "https://www.gesetze-im-internet.de/inso/__15a.html" },
      ],
    },
    {
      art: "vergleich", ton: "nacht", h2: "Einstellen, auf Zeit oder wie bisher?", betont: 2,
      kopf: ["", "Eigene Stelle", "Auf Zeit", "Nur Steuerberater"],
      zeilen: [
        ["Beginn", "Nach Monaten der Suche", "Mit dem nächsten Monatsabschluss", "Besteht bereits"],
        ["Blick", "Täglich, nach vorn", "Monatlich, nach vorn", "Meist zurück"],
        ["Bindung", "Arbeitsvertrag", "Sechs Monate", "Laufendes Mandat"],
        ["Kosten", "Gehalt und Nebenkosten", "Fester Betrag im Monat", "Nach Gebührenordnung"],
        ["Lohnt sich", "Ab etwa hundert Mitarbeitern", "Ab etwa zehn Mitarbeitern", "Ab dem ersten Tag"],
      ],
      fuss: "Der Steuerberater bleibt in jedem Fall. Die Finanzleitung ersetzt weder Buchführung noch Steuererklärung.",
    },
    {
      art: "rollen", ton: "tiefe", auge: "Die Arbeitsteilung", h2: "Wer führt, wer rechnet, wer verbucht.", partner: "Ihr Steuerberater",
      aufgaben: [["Laufende Buchführung und Auswertung", "partner"], ["Kontostände und offene Posten bereitstellen", "sie"], ["Monatsblatt und Vorschau erstellen", "fiaon"], ["Abweichungen erklären, Vorschläge rechnen", "fiaon"], ["Entscheiden", "sie"], ["Beschlüsse nachhalten", "fiaon"], ["Gespräche mit Bank und Lieferanten vorbereiten", "fiaon"], ["Gespräche führen und Verträge unterzeichnen", "sie"], ["Jahresabschluss und Steuererklärung", "partner"], ["Büro einarbeiten und Mappe übergeben", "fiaon"]],
    },
    {
      art: "umfang", h2: "Das Mandat endet von selbst.",
      text: "Nach sechs Monaten ist das Mandat abgeschlossen, es sei denn, Sie möchten es ausdrücklich fortsetzen. Was wir in dieser Zeit tun, hängt von der Rolle ab.",
      stufenArt: "wahl", stufen: [{ name: "Als Finanzleitung", text: "Wir erstellen die Mappe, bereiten Ihre Gespräche vor und arbeiten Ihr Büro ein. Dafür gelten die Listen darunter." }, { name: "Als Beirat", text: "Ihr Haus erstellt die Mappe selbst. Wir lesen sie, sprechen zweimal im Monat mit Ihnen und stellen die unbequemen Fragen." }],
      enthalten: ["Monatsmappe mit fünf Blättern", "Vorschau über dreizehn Wochen, jeden Monat neu", "Zwei Termine im Monat", "Entscheidungsvorlagen mit Berechnung", "Vorbereitung auf Gespräche mit Bank und Lieferanten", "Einarbeitung Ihres Büros, mit Vorlagen und Jahreskalender"],
      nicht: ["Buchführung, Lohnabrechnung und Steuererklärung", "Zeichnungsberechtigung und Kontozugriff", "Berufung zum Geschäftsführer", "Unterlagen für eine Finanzierung, dafür die Leistung Bankmappe"],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "Damit es keine Missverständnisse gibt.",
      punkte: [
        { titel: "Sie bleiben am Steuer", text: "Wir rechnen, schlagen vor und erinnern. Jede Entscheidung treffen Sie, jede Zahlung geben Sie frei." },
        { titel: "In der Krise zuerst zum Anwalt", text: "Droht die Zahlungsunfähigkeit, brauchen Sie einen Anwalt für Insolvenzrecht, und zwar am selben Tag. Dafür gelten gesetzliche Fristen, dieses Mandat ist dann nicht das richtige." },
        { titel: "Ohne Zahlen kein Termin", text: "Kommt die Auswertung nicht, verschieben wir das Gespräch. Über Vermutungen zu sprechen, kostet Sie Zeit und Geld." },
      ],
    },
    {
      art: "fragen", ton: "papier", h2: "Was vor dem ersten Monat zu klären ist.",
      fragen: [
        { f: "Ab welcher Größe lohnt sich das?", a: "Meist ab etwa zehn Mitarbeitern oder sobald mehrere große Zahlungen im Monat zusammentreffen. Darunter genügt oft eine Standortbestimmung: ein Bericht mit drei nächsten Schritten, die Sie selbst gehen." },
        { f: "Wie viel Zeit brauche ich dafür?", a: "Zwei Termine, zusammen gut zwei Stunden im Monat. Ihr Büro stellt die Unterlagen zusammen, nach dem dritten Monat dauert das kaum eine Stunde." },
        { f: "Was sagt mein Steuerberater dazu?", a: "In der Regel ist es eine Entlastung. Wir verwenden seine Auswertung, stellen gebündelte Rückfragen und liefern ihm saubere Unterlagen zum Jahresende. Auf Wunsch sitzt er im ersten Termin mit am Tisch." },
        { f: "Sind Sie auch vor Ort?", a: "Der erste Termin findet nach Möglichkeit bei Ihnen statt, denn einen Betrieb versteht man besser, wenn man durch die Halle gegangen ist. Danach genügt meist ein Gespräch am Bildschirm." },
        { f: "Was bleibt, wenn Sie gehen?", a: "Eine Mappe, die Ihr Büro selbst erstellt, die Vorlagen dazu und ein Kalender mit allen Terminen des Jahres. Zwei Monate später fragen wir nach, ob es läuft." },
      ],
    },
  ],
  verwandt: ["standortbestimmung", "strategie-mandat", "firmenfinanzierung"],
  schluss: { h2: "Wie steht Ihr Konto in neun Wochen?", text: "Wenn Sie die Antwort nicht kennen, ist das ein guter Anfang für ein Gespräch. Bringen Sie Ihre letzte Auswertung mit.", bild: "bruecke" },
};
export default s;
