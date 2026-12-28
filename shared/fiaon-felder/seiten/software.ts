import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "software",
  seo: {
    titel: "Software und Agenturen: Kunden in den USA — FIAON Global",
    beschreibung: "Was der Einkauf eines US-Kunden von Softwarehäusern und Agenturen wissen will: Steuerformular, Vertrag, Versicherung, Datenschutz. Mit Selbsttest.",
  },
  held: {
    form: "weit", bild: "rechner", film: "rechner", alt: "Dunkler Gang eines Rechenzentrums mit feinen blauen Lichtern, am Ende eine helle Tür.", lage: "0% 50%", lageHandy: "50% 50%",
    h1: "Der Einkauf", h1b: "hat noch Fragen.",
    lead: "Die Vorführung lief gut, das Team in Austin will starten. Dann kommt eine Datei mit vierzig Zeilen, und die Antworten fehlen.",
    werkzeug: { titel: "Den Fragebogen öffnen", zeile: "Neun Fragen eines US-Einkaufs" },
  },
  abschnitte: [
    {
      art: "werkzeug", ton: "papier", auge: "Der Selbsttest", h2: "Könnten Sie heute antworten?", lead: "Neun Zeilen aus dem Bogen, mit dem Firmen in den USA neue Lieferanten aufnehmen. Antworten Sie so, wie es heute ist.",
      hinweis: "Der Bogen ist nachgestellt. Jede Firma hat ihren eigenen, die Themen ähneln sich.",
      klartext: "Neun Themen: Steuerformular W-9 oder W-8, Konto in US-Dollar, Haftpflicht mit Deckung in den USA, Rahmenvertrag nach dem Recht eines Bundesstaats, Nachweis zur Informationssicherheit, Vereinbarung zur Datenverarbeitung, Erreichbarkeit zu US-Zeiten, Anschrift in den USA und Rechnungen mit Auftragsnummer. Zu jedem Thema steht, was gemeint ist und wer dabei hilft.",
    },
    { art: "satz", ton: "nacht", text: "Ihr Kunde in Amerika will wissen, ob morgen noch jemand abhebt.", dazu: "Eine Gesellschaft im Land, ein Vertrag in seiner Sprache und eine Nummer mit seiner Vorwahl geben ihm die Antwort." },
    {
      art: "fakten", ton: "tiefe", auge: "W-9 und W-8BEN-E", h2: "Welches Steuerformular gilt für Sie?",
      punkte: [
        { wert: "W-9", label: "Damit teilt ein US-Zahlungsempfänger seinem Kunden die amerikanische Steuernummer mit. Üblich, wenn Ihre US-Gesellschaft abrechnet und dort als Kapitalgesellschaft besteuert wird.", quelle: "IRS, Form W-9", url: "https://www.irs.gov/forms-pubs/about-form-w-9" },
        { wert: "W-8BEN-E", label: "Damit weist eine ausländische Gesellschaft ihren Status für die US-Quellensteuer nach. Üblich, wenn Sie aus Europa abrechnen. Gehört eine LLC allein Ihrer Firma, gibt in der Regel Ihre Firma ein Formular W-8 ab, nicht die LLC.", quelle: "IRS, Form W-8BEN-E", url: "https://www.irs.gov/forms-pubs/about-form-w-8-ben-e" },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "zeilen", h2: "Anlässe für ein erstes Gespräch.",
      punkte: [
        { titel: "Der erste große US-Kunde verlangt einen Vertrag.", text: "Mit einer Gesellschaft in den USA, bitte bis Monatsende. Wir sagen Ihnen, was bis dahin machbar ist und was nicht.", bild: "siegel" },
        { titel: "Investoren fragen nach einer Delaware-Gesellschaft.", text: "Bevor Ihre Firma nach Delaware umzieht, gehört die Steuer im Inland auf den Tisch. Danach folgen Präsentation, Modell und Datenraum.", bild: "delaware" },
        { titel: "Der Vertrieb soll in New York sitzen.", text: "Ein Mensch, ein Vertrag, eine Anmeldung im Bundesstaat. Dazu kommen Lohnabrechnung, Versicherungen und Meldungen.", bild: "nacht" },
        { titel: "Einnahmen in Dollar, Gehälter in Euro.", text: "Jeden Monat kostet der Tausch. Ein Teil davon entfällt, wenn Sie Ausgaben in Dollar direkt aus den Dollar-Einnahmen bezahlen.", bild: "muenzen" },
        { titel: "Die Agentur wächst, die Kasse kommt nicht nach.", text: "Dreizehn Wochen vorausschauen, bevor die nächste Einstellung unterzeichnet wird.", bild: "loft" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Aus Europa oder aus den USA abrechnen?", betont: 2,
      kopf: ["", "Ihre Firma rechnet direkt ab", "Ihre US-Gesellschaft rechnet ab"],
      zeilen: [
        ["Steuerformular", "W-8BEN-E", "W-9 oder W-8 der Mutter, je nach Besteuerung"],
        ["Vertragspartner für den Kunden", "Im Ausland", "Im eigenen Land"],
        ["Zahlung", "Auslandsüberweisung", "Inlandszahlung in US-Dollar"],
        ["Aufwand für Sie", "Gering", "Buchführung, Meldungen, Verrechnung mit der Mutter"],
        ["Haftung", "Trifft die europäische Firma", "Beginnt bei der US-Gesellschaft"],
        ["Passt, wenn", "Einzelne Aufträge laufen", "Mehrere Kunden oder ein Rahmenvertrag anstehen"],
      ],
      fuss: "Welches Formular gilt, klärt ein US-Steuerberater. Wo der Gewinn versteuert wird, hängt davon ab, wo gearbeitet und entschieden wird. Das prüft er mit Ihrem Steuerberater.",
    },
    { art: "bildband", bild: "atlantik", film: "atlantik", alt: "Der dunkelblaue Atlantik zwischen Europa und Amerika, vom Rand des Weltraums gesehen.", satz: "Sechs Stunden liegen zwischen Hamburg und Boston.", zeile: "Man kann sie als Hindernis sehen. Oder als Nachtschicht, die Fehler behebt, während der Kunde schläft." },
    {
      art: "exponat", ton: "tiefe", form: "tisch", h2: "Die Mappe für den Einkauf.", lead: "Einmal zusammengestellt, liegt sie bei jedem weiteren US-Kunden bereit.", vermerk: "Muster einer erfundenen Softwarefirma.",
      punkte: [
        { titel: "Das Lieferantenblatt", text: "Alles, was der Einkauf in sein System tippt.", blatt: { titel: "Vendor Sheet", unter: "Kelp Systems Inc., Delaware", teile: [{ t: "tabelle", z: [["Tax form", "W-9, attached"], ["Payment terms", "Net 30"], ["Currency", "USD"], ["Insurance", "Certificate attached"], ["Support hours", "8 am to 6 pm ET"]] }, { t: "stempel", s: "Complete" }] } },
        { titel: "Die Sicherheitsantworten", text: "Dreißig wiederkehrende Fragen, einmal sauber beantwortet.", blatt: { titel: "Datensicherheit", unter: "Auszug aus den Antworten", teile: [{ t: "haken", z: [["Mehrstufige Anmeldung", true], ["Verschlüsselte Sicherungen", true], ["Liste der Unterauftragnehmer", true], ["Prüfbericht durch Dritte", false]] }, { t: "text", s: "Prüfbericht geplant für Herbst. Bis dahin Selbstauskunft mit Belegen." }] } },
        { titel: "Der Vertragsrahmen", text: "Ein Master Services Agreement, vom US-Anwalt geschrieben, von Ihnen verstanden.", blatt: { titel: "Lesehilfe zum MSA", unter: "Fünf Stellen, die Geld kosten können", teile: [{ t: "liste", z: ["Obergrenze der Haftung", "Rechte am Quelltext", "Freistellung gegenüber Dritten", "Kündigung ohne Grund", "Gerichtsstand"] }, { t: "text", s: "Zu jeder Stelle: was üblich ist und wo Sie nachgeben können." }] } },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Vor dem ersten US-Vertrag.",
      fragen: [
        { f: "LLC oder Corporation?", a: "Für den Verkauf an US-Kunden genügt oft eine LLC. Wollen Sie Wagniskapital aufnehmen, erwarten Investoren meist eine Corporation in Delaware. Klären Sie das vor der Gründung, ein Wechsel ist möglich, aber mühsam." },
        { f: "Reicht unsere Datenschutzerklärung nach europäischem Recht?", a: "Dem Einkauf reicht sie nicht. Er möchte zusätzlich eine Vereinbarung zur Datenverarbeitung und Antworten zur Sicherheit. Rechtlich prüft das ein Anwalt, die Unterlagen stellen wir mit Ihnen zusammen." },
        { f: "Brauchen wir einen SOC-2-Bericht?", a: "Große Kunden fragen danach, kleinere geben sich oft mit einer Selbstauskunft zufrieden. Den Bericht erstellt ein zugelassener Prüfer. Wir helfen Ihnen einzuschätzen, ab welchem Kunden er sich lohnt." },
        { f: "Wir sind zu viert. Ist das zu früh?", a: "Mit einem zahlenden Kunden in den USA ist es nicht zu früh. Ohne einen einzigen meist schon. Dann sprechen wir eher über Ihre ersten Kundengespräche als über eine Gesellschaft." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "website-us-nummer", "investorenunterlagen"],
  schluss: { h2: "Liegt der Fragebogen schon in Ihrem Postfach?", text: "Bringen Sie ihn mit. Wir gehen die Zeilen gemeinsam durch, und danach wissen Sie, was fehlt.", bild: "rechner" },
  quellen: [
    { titel: "IRS, About Form W-9", url: "https://www.irs.gov/forms-pubs/about-form-w-9" },
    { titel: "IRS, Form W-9 (Fassung März 2024), Seite 3: LLC mit ausländischem Eigentümer", url: "https://www.irs.gov/pub/irs-pdf/fw9.pdf" },
    { titel: "IRS, About Form W-8BEN-E", url: "https://www.irs.gov/forms-pubs/about-form-w-8-ben-e" },
  ],
};
export default s;
