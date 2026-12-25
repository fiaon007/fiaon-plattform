import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "industrie",
  seo: {
    titel: "Maschinenbau und Industrie in den USA — FIAON Global",
    beschreibung: "Wann sich eine eigene US-Gesellschaft für Maschinenbauer trägt: Service, Ersatzteile, Haftung und Personal vor Ort, mit Rechner zum Wendepunkt.",
  },
  held: {
    form: "horizont", bild: "zahnrad", film: "zahnrad", alt: "Großes geschliffenes Zahnrad in einer dunklen Halle, an den Zähnen läuft ein kaltes Licht entlang.", lage: "70% 50%",
    h1: "Ihre Maschine", h1b: "steht in Ohio.",
    lead: "Und heute Nacht steht sie still: Wer ist morgen früh dort? Ab einer bestimmten Zahl von Anlagen trägt sich die Antwort selbst.",
    werkzeug: { titel: "Wendepunkt berechnen", zeile: "Entsenden oder vor Ort sein" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Verkauft wird die erste Maschine vom Vertrieb. Die zweite verkauft der Service.", dazu: "Amerikanische Kunden fragen nach Ersatzteilen, Rufbereitschaft und einem Vertragspartner im eigenen Land. Oft schon vor der Vorführung." },
    {
      art: "lagen", ton: "papier", auge: "Mehr als eine Adresse", form: "paar", h2: "Was ein eigener Standort verändert.",
      punkte: [
        { titel: "Der Vertrag", text: "Ihr Kunde schließt mit einer amerikanischen Gesellschaft ab, in US-Dollar, nach dem Recht eines Bundesstaats. Viele Einkaufsabteilungen kennen nur diesen Weg." },
        { titel: "Die Haftung", text: "Eine eigene Gesellschaft kann Risiken aus dem US-Geschäft vom Stammhaus trennen. Wie weit das reicht, klärt ein US-Anwalt." },
        { titel: "Die Ersatzteile", text: "Ein Lager im Land macht aus fünf Tagen einen. Dafür liegt Geld im Regal, das geplant sein will." },
        { titel: "Das Personal", text: "Ein Techniker aus Ohio braucht kein Visum. Er braucht einen Arbeitgeber mit Anmeldung, Lohnabrechnung und Versicherung." },
      ],
    },
    {
      art: "werkzeug", ton: "tiefe", h2: "Ab wann lohnt sich ein eigener Standort?", lead: "Zwei Linien: Die eine steigt mit jedem Einsatz, den Sie aus Europa schicken, die andere beginnt hoch und bleibt flach. Wo sie sich treffen, ändert sich Ihre Rechnung.",
      hinweis: "Modellrechnung mit Ihren Annahmen. Ein Einsatz durch Ihre Leute im Land ist mit 1.400 € angesetzt. Stillstand beim Kunden, Zölle und Steuern sind nicht enthalten.",
      klartext: "Aus der Zahl der Maschinen in den USA, den Einsätzen je Maschine, den Kosten je Entsendung und den Jahreskosten eines eigenen Standorts entsteht der Wendepunkt: die Zahl der Maschinen, ab der eigene Leute im Land weniger kosten als die Entsendung aus Europa.",
    },
    {
      art: "exponat", ton: "papier", form: "stapel", bild: "halle", h2: "Die Vorlage für Ihre Geschäftsführung.", lead: "Vier Blätter, mit denen sich über einen US-Standort beschließen lässt.", vermerk: "Muster aus einem erfundenen Unternehmen.",
      punkte: [
        { titel: "Der Bestand", text: "Wo stehen Ihre Maschinen, wie alt sind sie, was kostet ihr Service heute?", blatt: { titel: "Maschinen in den USA", unter: "Verpackungsanlagen, Stand November", teile: [{ t: "balken", z: [["Ohio", 100, "9"], ["Texas", 67, "6"], ["Georgia", 44, "4"], ["Übrige", 56, "5"]] }, { t: "tabelle", z: [["Einsätze im Jahr", "58"], ["Kosten je Einsatz", "7.900 €"], ["Zusammen", "458.200 €"]] }] } },
        { titel: "Die drei Wege", text: "Weiter entsenden, ein Servicepartner oder eine eigene Gesellschaft. Jeder Weg mit Kosten und Folgen.", blatt: { titel: "Drei Wege im Vergleich", unter: "Kosten im dritten Jahr", teile: [{ t: "tabelle", kopf: ["Weg", "Im Jahr"], z: [["Entsenden", "510.000 €"], ["Servicepartner", "430.000 €"], ["Eigene Gesellschaft", "395.000 €"]] }, { t: "text", s: "Der Servicepartner braucht weniger Vorlauf, kennt aber bald Ihre Kunden." }] } },
        { titel: "Der Aufbau", text: "Reihenfolge für das erste Jahr, mit allem, was aufeinander wartet.", blatt: { titel: "Erstes Jahr", unter: "Vier Quartale", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Gesellschaft", 1, 1], ["Versicherung", 1, 1], ["Erster Techniker", 2, 2], ["Teilelager", 2, 1], ["Zweiter Techniker", 4, 1]] }, { t: "text", s: "Ohne Versicherung kein erster Einsatz." }] } },
        { titel: "Die Risiken", text: "Was schiefgehen kann, wie wahrscheinlich es ist und wer sich darum kümmert.", blatt: { titel: "Offene Punkte", unter: "Vor dem Beschluss", teile: [{ t: "ampel", z: [["Produkthaftung USA in der Police", "rot"], ["Zoll auf Ersatzteile", "gelb"], ["Techniker gefunden", "gelb"], ["Zustimmung der Hausbank", "gruen"]] }, { t: "stempel", s: "Zur Vorlage" }] } },
      ],
    },
    {
      art: "beispiel", ton: "tiefe", h2: "Vierundzwanzig Anlagen, achtundfünfzig Flüge.", lead: "Das Unternehmen von den Musterblättern hat jahrelang Techniker aus Schwaben geschickt. Dann hat es nachgerechnet.",
      zahlen: [{ wert: "458.200 €", label: "kosten achtundfünfzig Einsätze aus Europa im Jahr" }, { wert: "381.200 €", label: "kostet dieselbe Arbeit mit zwei Technikern im Land" }, { wert: "20", label: "Maschinen, ab hier kostet der eigene Standort weniger" }],
      text: ["Den Ausschlag gab am Ende ein Kunde in Texas. Er wollte die dritte Anlage nur nehmen, wenn jemand am selben Tag kommen kann."],
      vermerk: "Rechenbeispiel mit erfundener Firma: Standort 300.000 € im Jahr, 1.400 € je Einsatz vor Ort, 7.900 € je Entsendung, rund 2,4 Einsätze je Maschine.",
    },
    { art: "bildband", bild: "halle", film: "halle", alt: "Helle, fast leere Maschinenhalle mit einer einzelnen Fräsmaschine.", satz: "Eine Maschine verkauft man einmal. Verfügbar sein muss sie jeden Tag.", zeile: "Danach richtet sich, was Sie drüben brauchen. Und was noch nicht." },
    {
      art: "weg", ton: "papier", form: "leiter", h2: "Vom Bestand zum Beschluss.",
      schritte: [
        { titel: "Zählen", zeit: "Woche eins", text: "Alle Maschinen, alle Einsätze, alle Reisekosten der letzten zwei Jahre. Das liegt meist in drei verschiedenen Listen." },
        { titel: "Fragen", zeit: "Woche zwei und drei", text: "Gespräche mit fünf Ihrer US-Kunden: Was fehlt ihnen, was würden sie mit einem Standort anders machen?" },
        { titel: "Rechnen", zeit: "Woche vier", text: "Drei Wege, drei Jahre, mit Stellen, Lager, Versicherung und Zoll auf Teile." },
        { titel: "Vorlegen", zeit: "Woche fünf und sechs", text: "Eine Unterlage für Geschäftsführung, Beirat und Hausbank. Mit einem Vorschlag, nicht mit fünf." },
        { titel: "Aufbauen", zeit: "Nach dem Beschluss", text: "Gesellschaft, Konto, Versicherung, erste Einstellung. In dieser Reihenfolge." },
      ],
    },
    {
      art: "rollen", ton: "nacht", h2: "Wer am Aufbau beteiligt ist.", partner: "US-Anwalt, CPA, Versicherungsmakler",
      aufgaben: [["Listen über Maschinen und Einsätze liefern", "sie"], ["Bestand auswerten und Kunden befragen", "fiaon"], ["Drei Wege rechnen und vorlegen", "fiaon"], ["Über den Standort beschließen", "sie"], ["Lieferbedingungen für die USA prüfen", "partner"], ["Police für Produkthaftung anpassen", "partner"], ["Gesellschaft anmelden und einrichten", "fiaon"], ["Lohnsteuern und Meldungen übernehmen", "partner"], ["Techniker auswählen", "sie"], ["Finanzierung für Lager und Aufbau vorbereiten", "fiaon"]],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Aus der Konstruktion gefragt.",
      fragen: [
        { f: "Dürfen unsere Monteure überhaupt zum Service einreisen?", a: "Für Arbeiten nach einem Kaufvertrag gibt es Regeln, die mehr erlauben als andere Einreisen, aber mit Bedingungen. Das prüft vor der Reise ein Einwanderungsanwalt, nicht der Techniker am Schalter." },
        { f: "Reicht ein Handelsvertreter?", a: "Für den Verkauf manchmal, für den Service nicht. In der Rechnung stellen wir ihn als eigenen Weg daneben, mit seiner Provision und dem, was er nicht leisten kann." },
        { f: "Müssen wir gleich produzieren?", a: "Nein. Die übliche Reihenfolge ist Service, Teilelager, Endmontage, Fertigung. Jede Stufe steht für sich, und auf jeder können Sie bleiben." },
        { f: "Wie finanzieren wir den Aufbau?", a: "Aus dem laufenden Geschäft, über die Hausbank oder über die US-Gesellschaft. Welche Mischung trägt, hängt von Ihren Zahlen ab und steht in der Vorlage." },
      ],
    },
  ],
  verwandt: ["fahrplan-usa", "mitarbeiter-usa", "firmenfinanzierung"],
  schluss: { h2: "Wie viele Ihrer Maschinen stehen drüben?", text: "Nennen Sie uns die Zahl und die Flüge vom letzten Jahr. Daraus wird im Gespräch eine erste Rechnung.", bild: "zahnrad" },
};
export default s;
