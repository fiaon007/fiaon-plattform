import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "handel",
  seo: {
    titel: "Handel und E-Commerce: Verkauf in die USA — FIAON Global",
    beschreibung: "Was von einem Verkauf in den USA übrig bleibt: Zoll, Versand, Gebühren, Rücksendungen, Währung. Mit Rechner und den Schritten zur eigenen Gesellschaft.",
  },
  held: {
    form: "mitte", bild: "lager", film: "lager", alt: "Endloser Gang eines Hochregallagers, in der Mitte steht ein einzelner Karton im Licht.", lage: "50% 60%",
    h1: "Was bleibt", h1b: "vom Karton?",
    lead: "Der Verkauf nach Amerika sieht auf dem Bildschirm gut aus, dann kommen Zoll, Versand, Gebühren und Rücksendungen. Rechnen Sie nach, bevor Sie auszeichnen.",
    werkzeug: { titel: "Karton aufschneiden", zeile: "Schicht für Schicht in US-Dollar" },
  },
  abschnitte: [
    {
      art: "werkzeug", ton: "nacht", h2: "Ein Karton im Querschnitt.", lead: "Tragen Sie ein Produkt ein: Der Karton füllt sich mit dem, was abgeht. Oben bleibt, was Ihnen gehört.",
      hinweis: "Vereinfachte Rechnung ohne Umsatzsteuer der Bundesstaaten und ohne Werbung. Beim Einzelversand ist der Zoll hier vom Verkaufswert gerechnet, bei der Palette vom Wert der Übergabe an Ihre US-Gesellschaft. Den Zollwert Ihrer Ware bestimmt ein Zollagent.",
      klartext: "Aus Verkaufswert, Wareneinsatz, Versand, Zollsatz, Gebühren und Rücksendungen ergibt sich, was je Karton übrig bleibt. Zwei Wege lassen sich vergleichen: jeden Verkauf einzeln aus Europa versenden oder Ware auf Paletten an die eigene Gesellschaft in den USA liefern und von dort ausliefern.",
    },
    {
      art: "fakten", ton: "papier", h2: "Auch kleine Sendungen werden jetzt verzollt.",
      punkte: [
        { wert: "800 US-$", label: "Unter diesem Warenwert kamen Sendungen lange zollfrei ins Land. Diese Befreiung ruht, seit Juni 2026 ohne Enddatum.", quelle: "Federal Register, 24.06.2026", url: "https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other" },
        { wert: "HTS", label: "So heißt das amerikanische Zolltarifverzeichnis. Dort steht der Grundzollsatz für Ihre Ware. Zusatzzölle können hinzukommen und ändern sich.", quelle: "U.S. International Trade Commission", url: "https://hts.usitc.gov/" },
      ],
    },
    { art: "satz", ton: "nacht", text: "Wer einzeln aus Europa verschickt, verzollt den Verkauf. Wer Paletten liefert, verzollt die Ware.", dazu: "Der Unterschied steckt in jedem einzelnen Karton. Bei Kleidung, Kosmetik oder Zubehör entscheidet er oft, ob sich der Verkauf in die USA lohnt." },
    {
      art: "lagen", ton: "tiefe", auge: "Vier Phasen", form: "streifen", h2: "Von der ersten Sendung zur eigenen Marke.",
      punkte: [
        { titel: "Erste Verkäufe", text: "Sie versenden einzeln, sammeln Erfahrungen und prüfen, welche Artikel zurückkommen. Eine Gesellschaft brauchen Sie dafür noch nicht.", bild: "pakete" },
        { titel: "Eigene US-Gesellschaft", text: "Sie wird Importeurin, hält das Geschäftskonto in US-Dollar und ist Vertragspartnerin von Marktplatz und Lager.", bild: "schalter" },
        { titel: "Ware im Land", text: "Ein Dienstleister lagert und versendet. Ihre Kunden haben die Ware nach wenigen Tagen, und Rücksendungen gehen an eine amerikanische Adresse.", bild: "rampe" },
        { titel: "Marke und Regal", text: "Der Name ist in den USA geschützt, der Händler vor Ort fragt nach Mengen. Jetzt geht es um Kapital für die nächste Saison.", bild: "regal" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Zwei Wege über den Atlantik.", betont: 2, lead: "Keiner ist immer besser. Es kommt auf Menge, Marge und Rücksendungen an.",
      kopf: ["", "Einzeln aus Europa", "Palette an die US-Gesellschaft"],
      zeilen: [
        ["Zollwert", "Was der Kunde zahlt", "Was die US-Gesellschaft an Ihre Firma zahlt"],
        ["Lieferzeit", "Eine bis zwei Wochen", "Wenige Tage"],
        ["Rücksendung", "Zurück über den Atlantik", "An das Lager in den USA"],
        ["Gebundenes Geld", "Wenig", "Ware für zwei bis drei Monate"],
        ["Umsatzsteuer der Bundesstaaten", "Kann ab bestimmten Umsätzen anfallen", "In der Regel ab dem ersten Lagerstandort"],
        ["Passt, wenn", "Sie den Markt erproben", "Sie jede Woche dorthin verkaufen"],
      ],
      fuss: "Ihre US-Gesellschaft muss für die Ware so viel zahlen, wie ein fremder Käufer zahlen würde. Das prüfen Ihr Steuerberater und ein US-Steuerberater.",
    },
    { art: "bildband", bild: "hafen", film: "hafen", alt: "Containerhafen im Morgennebel, ein Schiff läuft ein.", satz: "Drei Wochen auf See, drei Monate im Lager.", zeile: "Handel ist gebundenes Geld. Darum planen wir Ware und Finanzierung zusammen." },
    {
      art: "beispiel", ton: "nacht", h2: "Was der Versandweg ausmacht.", lead: "Eine Ledertasche für 180 US-Dollar, Wareneinsatz 48 Euro, Zollsatz fünfzehn Prozent, zwölf Prozent Rücksendungen.",
      zahlen: [{ wert: "35 US-$", label: "bleiben je Verkauf beim Einzelversand aus Europa" }, { wert: "67 US-$", label: "bleiben bei Lieferung auf Paletten" }, { wert: "38.000 US-$", label: "Unterschied im Jahr bei hundert Taschen im Monat, gerundet" }],
      text: ["Von diesem Unterschied gehen noch die Kosten der Gesellschaft, der Buchführung und der Versicherung ab. Bei zehn Taschen im Monat lohnt es sich nicht. Bei hundert ist es ein Gespräch wert."],
      vermerk: "Rechenbeispiel mit erfundenem Artikel, gerechnet mit den Annahmen des Rechners oben.",
    },
    {
      art: "rollen", ton: "tiefe", h2: "Ihr Geschäft bleibt der Verkauf.", partner: "Zollagent, US\u2011Steuerberater",
      aufgaben: [["Artikel für den Start auswählen", "sie"], ["Kalkulation je Artikel aufstellen", "fiaon"], ["Zolltarifnummer und Zollwert bestimmen", "partner", "Zollagent"], ["US-Gesellschaft anmelden und einrichten", "fiaon"], ["Umsatzsteuer der Bundesstaaten klären", "partner", "US-Steuerberater"], ["Lager und Rücksendeadresse vergleichen", "fiaon"], ["Marktplatz und Shop pflegen", "sie"], ["Finanzierung der Ware vorbereiten", "fiaon"]],
    },
    {
      art: "fragen", ton: "nacht", h2: "Bevor der erste Karton abgeht.",
      fragen: [
        { f: "Brauche ich für den Marktplatz eine US-Gesellschaft?", a: "Zum Start häufig nicht. Sie wird sinnvoll, sobald Ware in den USA lagert, amerikanische Händler einen Vertragspartner im Land verlangen oder Sie dort finanzieren möchten." },
        { f: "Wer zahlt den Zoll, mein Kunde oder ich?", a: "Beides ist möglich. Muss der Kunde an der Haustür nachzahlen, kommen Sendungen eher zurück. Rechnen Sie den Zoll darum in den Endbetrag ein. Der Rechner oben zeigt, was das für Ihre Marge heißt." },
        { f: "Was ist mit Produkthaftung?", a: "Klären Sie das vor dem ersten Verkauf: Schließt Ihre Police die USA ein? Das prüft Ihr Versicherungsmakler. Die Rechtslage beurteilt ein US-Anwalt." },
        { f: "Kann die US-Gesellschaft die Ware finanzieren?", a: "Sie kann Anträge auf Firmenkarten und Finanzierung stellen, sobald sie eingerichtet ist. Wie sich das vorbereiten lässt, steht auf unserer Seite zur US-Finanzierung." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "firmenkarten-kapital", "us-marke"],
  schluss: { h2: "Welcher Artikel soll zuerst hinüber?", text: "Nennen Sie uns Verkaufswert, Wareneinsatz und Gewicht. Im Gespräch rechnen wir den Artikel gemeinsam durch.", bild: "lager" },
  quellen: [
    { titel: "Federal Register, Freigrenze für Kleinsendungen, 24.06.2026", url: "https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other" },
    { titel: "U.S. International Trade Commission, amerikanisches Zolltarifverzeichnis HTS", url: "https://hts.usitc.gov/" },
  ],
};
export default s;
