import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "so-arbeiten-wir",
  seo: {
    titel: "So arbeiten wir: Mandat, Frist, Honorar — FIAON Global",
    beschreibung: "So arbeitet FIAON Global: fünf Stationen vom Erstgespräch bis zur Übergabe, ein fester Ansprechpartner und ein Honorar, das vor Beginn im Vertrag steht.",
  },
  held: {
    form: "mitte", bild: "treppe", film: "treppe", alt: "Blick von unten in eine geschwungene Steintreppe, die sich zu einem runden Oberlicht dreht.", lage: "50% 50%",
    h1: "Fünf Stationen,", h1b: "eine Hand.",
    lead: "Jedes Mandat folgt bei uns demselben Ablauf. Sie wissen vor jeder Station, was geschieht, wer am Zug ist und was am Ende auf Ihrem Tisch liegt.",
    werkzeug: { titel: "Ein Mandat durchspielen", zeile: "Fünf Stationen für Ihr Vorhaben" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Am Anfang steht eine Frage: Was soll in einem Jahr anders sein als heute?", dazu: "Aus der Antwort ergibt sich der Auftrag. Manchmal ergibt sich auch, dass es keinen braucht. Dann sagen wir das." },
    {
      art: "werkzeug", ton: "papier", h2: "So sieht Ihr Mandat aus.", lead: "Wählen Sie, worum es geht. Die Linie zeigt, wer an welcher Station arbeitet und was Sie danach in der Hand halten.",
      hinweis: "Die Zeiten sind Richtwerte aus unseren Leistungsseiten. Verbindlich ist, was in Ihrem Vertrag steht.",
      klartext: "Vier Arten von Mandaten: eine Gesellschaft gründen, eine Unterlage erstellen, eine Prüfung mit Bericht, eine laufende Begleitung. Jede durchläuft fünf Stationen: Gespräch, Angebot, Vertrag, Arbeit, Übergabe. Zu jeder Station gehören eine Aufgabe von FIAON, eine Aufgabe von Ihnen und ein Ergebnis.",
    },
    {
      art: "weg", ton: "nacht", form: "klebend", bild: "sessel", h2: "Von der Frage zur Übergabe.",
      schritte: [
        { titel: "Das Gespräch", zeit: "Dreißig Minuten", text: "Sie schildern die Lage, wir fragen nach. Am Ende steht eine Einschätzung: angehen, verschieben oder lassen.", bild: "sessel" },
        { titel: "Das Angebot", zeit: "Danach schriftlich", text: "Auftrag, Ergebnis, Zeitraum und Honorar auf einer Seite. Dazu eine Liste dessen, was nicht enthalten ist.", bild: "tisch" },
        { titel: "Der Vertrag", zeit: "Wenn Sie zusagen", text: "Sie lesen ihn vollständig online und unterzeichnen dort. Vertragspartner ist die FIAON LTD in London.", bild: "mappe" },
        { titel: "Die Arbeit", zeit: "Nach Plan", text: "Ein Mensch führt Ihr Mandat und ruft an, bevor Sie es tun. Den Stand sehen Sie in Ihrem Kundenbereich.", bild: "etage" },
        { titel: "Die Übergabe", zeit: "Zum Schluss", text: "Alle Unterlagen als Dateien, geordnet und erklärt. Sie können ohne uns weiterarbeiten. Das ist Absicht.", bild: "archiv" },
      ],
    },
    {
      art: "exponat", ton: "tiefe", form: "tisch", auge: "Schwarz auf weiß", h2: "Drei Blätter, die jedes Mandat hat.", vermerk: "Muster aus einem erfundenen Mandat.",
      punkte: [
        { titel: "Der Auftrag", text: "Eine Seite, in einer Sprache, die auch Ihr Buchhalter versteht.", blatt: { titel: "Auftrag", unter: "Werkzeughandel, 14 Mitarbeiter", teile: [{ t: "zwischen", s: "Sie erhalten" }, { t: "liste", z: ["Bericht über acht Bereiche", "Übersicht mit Ampel", "Drei nächste Schritte"] }, { t: "zwischen", s: "Nicht enthalten" }, { t: "liste", z: ["Steuerliche Fragen", "Umsetzung der Schritte"] }, { t: "tabelle", z: [["Beginn", "11. Januar"], ["Übergabe", "8. Februar"]] }, { t: "stempel", s: "Vereinbart" }] } },
        { titel: "Der Stand", text: "Was ist erledigt, was läuft, was hängt an wem.", blatt: { titel: "Stand am 25. Januar", unter: "Woche zwei von vier", teile: [{ t: "haken", z: [["Auftaktgespräch", true], ["Zahlen der letzten drei Jahre", true], ["Mietvertrag Halle zwei", false], ["Gespräch mit der Werkstattleitung", false]] }, { t: "zwischen", s: "Am Zug" }, { t: "tabelle", z: [["Mietvertrag senden", "Sie"], ["Termin Werkstatt", "FIAON"]] }, { t: "text", s: "Fehlt der Mietvertrag am Freitag noch, rufen wir Sie an." }] } },
        { titel: "Die Übergabe", text: "Was fertig ist, wo es liegt und was danach ansteht.", blatt: { titel: "Übergabe", unter: "8. Februar", teile: [{ t: "tabelle", kopf: ["Datei", "Seiten"], z: [["Bericht", "31"], ["Übersicht", "1"], ["Rechenmodell", "6"]] }, { t: "zwischen", s: "Danach" }, { t: "liste", z: ["Zehn Aufträge nachrechnen, bis Ende März", "Fristen der Mietverträge eintragen", "Gespräch zur Nachfolge, im Sommer"] }, { t: "stempel", s: "Übergeben" }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "paar", auge: "Unsere Grundsätze", h2: "Woran Sie uns messen können.",
      punkte: [
        { titel: "Eine Person führt.", text: "Sie erklären Ihre Lage einmal. Wer Ihr Mandat übernimmt, bleibt bis zur Übergabe." },
        { titel: "Das Honorar steht vorher fest.", text: "Es steht im Angebot, bevor Sie zusagen. Kommt Arbeit hinzu, fragen wir vorher schriftlich." },
        { titel: "Schlechte Nachrichten zuerst.", text: "Hängt etwas, erfahren Sie es am selben Tag. Mit dem Grund und mit einem Vorschlag." },
        { titel: "Recht und Steuern bei zugelassenen Partnern.", text: "Diese Fragen beantworten Partner mit eigener Zulassung, in einem eigenen Auftrag mit Ihnen. Wir bringen die Unterlagen mit." },
      ],
    },
    {
      art: "rollen", ton: "papier", auge: "Die Arbeitsteilung", h2: "Wer was in der Hand hat.", partner: "Anwälte, Steuerberater, US-Steuerberater",
      aufgaben: [["Das Ziel festlegen", "sie"], ["Auftrag und Ergebnis schriftlich fassen", "fiaon"], ["Unterlagen bereitstellen", "sie"], ["Fristen führen und daran erinnern", "fiaon"], ["Berichte, Pläne und Anträge ausarbeiten", "fiaon"], ["Rechtliche Fragen beantworten", "partner"], ["Steuerliche Folgen einordnen", "partner"], ["Entscheiden und unterzeichnen", "sie"], ["Dateien übergeben und erklären", "fiaon"]],
    },
    { art: "bildband", bild: "lift", alt: "Hochhäuser einer amerikanischen Innenstadt im Morgenlicht, dazwischen schmale Schatten.", satz: "Gute Arbeit erkennt man daran, dass sie ohne den weiterläuft, der sie gemacht hat.", zeile: "Darum gehört Ihnen am Ende jede Datei." },
    {
      art: "fragen", ton: "tiefe", h2: "Zum Ablauf.",
      fragen: [
        { f: "Wann zahle ich?", a: "Mit Vertragsschluss, sofern Ihr Angebot nichts anderes nennt. Bei laufenden Mandaten monatlich, bei Gründung und Finanzierung in den Teilen, die Ihr Angebot nennt." },
        { f: "Kann ich mitten im Mandat etwas ändern?", a: "Ja. Wir schreiben auf, was sich ändert, was es kostet und ob sich der Termin verschiebt. Erst nach Ihrer Zusage arbeiten wir danach." },
        { f: "Wo liegen meine Unterlagen?", a: "In Ihrem Kundenbereich. Dort sehen Sie den Stand, laden Dateien hoch und finden später alles wieder, was wir übergeben haben." },
        { f: "Was, wenn ich eine Frage habe, die nicht zum Auftrag gehört?", a: "Fragen Sie. Ist sie in fünf Minuten beantwortet, beantworten wir sie. Ist es mehr, sagen wir Ihnen, wer dafür der Richtige ist." },
      ],
    },
  ],
  verwandt: ["erstgespraech", "standortbestimmung", "us-firmengruendung"],
  schluss: { h2: "Was soll in einem Jahr anders sein?", text: "Mit dieser Frage beginnen wir. Dreißig Minuten reichen für eine erste Antwort.", bild: "treppe" },
};
export default s;
