import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "investorenunterlagen",
  seo: {
    titel: "Unterlagen für Investoren: Deck und Modell — FIAON Global",
    beschreibung: "Unterlagen für Investoren aus einem Guss: Präsentation, Zahlenmodell und Datenraum. Dazu die Rückfragen, die nach der dritten Folie kommen, mit Antworten.",
  },
  held: {
    form: "weit", bild: "saal", film: "saal", alt: "Leerer Sitzungssaal mit langem Tisch und hellem Bildschirm, dahinter die Stadt in der Dämmerung.", lage: "84% 55%", lageHandy: "50% 55%",
    h1: "Unterlagen, die", h1b: "Rückfragen aushalten.",
    lead: "Präsentation, Zahlenmodell und Datenraum, die dieselbe Geschichte erzählen. Wir schreiben und rechnen sie mit Ihnen, bis jede Zahl eine Quelle hat und jede Folie eine Frage beantwortet.",
    werkzeug: { titel: "Folien ansehen", zeile: "Acht Folien, vorher und nachher" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "tiefe", auge: "Anlässe", form: "zeilen", h2: "Wann Sie diese Unterlagen brauchen.",
      punkte: [
        { titel: "Die erste Finanzierungsrunde", text: "Es gibt ein Produkt, erste Kunden und einen Plan im Kopf. Jetzt muss er aufs Papier, und zwar so, dass ihn ein Fremder versteht.", bild: "loft" },
        { titel: "Ein stiller Gesellschafter", text: "Ein Geschäftsfreund möchte sich beteiligen. Gerade unter Bekannten schützt eine saubere Rechnung beide Seiten.", bild: "zuzweit" },
        { titel: "Wachstum mit neuen Gesellschaftern", text: "Der Betrieb verdient Geld und könnte doppelt so groß sein. Investoren fragen dann anders als eine Hausbank.", bild: "rohbau" },
        { titel: "Ein Partner aus den USA", text: "Dort erwartet man eine andere Reihenfolge und andere Begriffe. Dafür schreiben wir die Unterlagen gleich auf Englisch.", bild: "stadt" },
      ],
    },
    {
      art: "text", ton: "nacht", auge: "So lesen Investoren", h2: "Dieselben Zahlen in allen Dokumenten.",
      absaetze: [
        "Zuerst kommt die Präsentation. Sie muss auch dann verständlich sein, wenn jemand sie zwischen zwei Terminen auf dem Handy liest. Wer neugierig wird, öffnet das Zahlenmodell. Wer ernsthaft prüft, verlangt den Datenraum: den Ordner mit allen Verträgen, Abschlüssen und Nachweisen.",
        "An jeder dieser Stellen kann Vertrauen verloren gehen. Steht auf Folie sieben ein anderer Umsatz als im Modell, endet das Gespräch oft ohne Begründung. Deshalb entstehen die drei Dokumente bei uns gemeinsam, aus einer einzigen Rechnung.",
      ],
      seite: { titel: "Was Sie danach besitzen", punkte: ["Eine Präsentation zum Vortragen und eine zum Verschicken", "Ein Zahlenmodell, in dem Sie jede Annahme selbst ändern", "Einen geordneten Datenraum mit Verzeichnis", "Eine Beteiligungsliste vor und nach der Runde", "Dreißig Rückfragen mit vorbereiteten Antworten"] },
    },
    { art: "werkzeug", ton: "tiefe", h2: "Acht Folien. Zu jeder eine Frage.", lead: "Blättern Sie durch acht Folien aus der Präsentation einer erfundenen Firma. Schalten Sie um zwischen der ersten Fassung und der überarbeiteten, und lesen Sie, was ein Investor an dieser Stelle fragt.", hinweis: "Fahrwerk Software ist erfunden, ebenso alle Zahlen. Die Folien zeigen, wie wir arbeiten, und sind keine Aufforderung zu einer Beteiligung.", klartext: "Acht Folien aus einer Investorenpräsentation: Problem, Lösung, Markt, Geschäftsmodell, bisherige Entwicklung, Team, Zahlen und Bedarf. Zu jeder Folie gehört eine typische Rückfrage, etwa wer heute schon für die Lösung zahlt, wie die Marktgröße berechnet ist oder wie lange das Geld reicht." },
    {
      art: "exponat", ton: "papier", auge: "Modell und Datenraum", form: "tisch", h2: "Hinter der Präsentation.",
      lead: "Die Folien öffnen die Tür. Diese Blätter liegen dahinter und beantworten, was im zweiten Gespräch gefragt wird.",
      vermerk: "Musterblätter mit erfundenen Angaben zu einer erfundenen Firma.",
      punkte: [
        { titel: "Zahlenmodell", text: "Oben das Ergebnis, darunter die Annahmen. Jede nennt ihre Herkunft.", blatt: { titel: "Drei Jahre, zwölf Annahmen", unter: "Fahrwerk Software, Auszug", teile: [{ t: "kurve", p: [32, 39, 46, 52, 59, 65, 71, 77, 83, 89, 95, 101], p2: [74, 82, 88, 93, 100, 106, 108, 109, 110, 111, 112, 113], von: "1. Quartal 2027", bis: "4. Quartal 2029" }, { t: "text", s: "Durchgezogen: Einnahmen im Monat. Gestrichelt: Ausgaben im Monat, beides in Tausend Euro." }, { t: "tabelle", kopf: ["Annahme", "Wert", "Herkunft"], z: [["Neue Kunden im Monat", "6", "Letzte neun Monate"], ["Beitrag je Kunde", "410 €", "Rechnungen"], ["Abgang im Jahr", "7 %", "Kundenliste"]] }] } },
        { titel: "Beteiligungsliste", text: "Wer heute was hält und wie die Anteile nach der Runde aussehen.", blatt: { titel: "Anteile vor und nach der Runde", unter: "Annahme: 750.000 € bei 3 Mio. € Wert vor der Runde", teile: [{ t: "tabelle", kopf: ["", "Vorher", "Nachher"], z: [["Gründerin A", "50 %", "40 %"], ["Gründer B", "40 %", "32 %"], ["Mitarbeiter", "10 %", "8 %"], ["Neue Gesellschafter", "keine", "20 %"], ["Summe", "100 %", "100 %"]] }, { t: "zwischen", s: "Rechenweg" }, { t: "text", s: "750.000 € geteilt durch 3.750.000 € ergibt ein Fünftel. Alle übrigen Anteile sinken auf vier Fünftel ihrer bisherigen Höhe, aus 50 % werden 40 %." }] } },
        { titel: "Verzeichnis des Datenraums", text: "Sieben Ordner, je mit Stand und Lücke. Leere Ordner bleiben sichtbar.", blatt: { titel: "Was im Datenraum liegt", unter: "Stand der Unterlagen", teile: [{ t: "ampel", z: [["Gesellschaft und Register", "gruen"], ["Abschlüsse und Auswertungen", "gruen"], ["Kundenverträge", "gelb"], ["Arbeitsverträge", "gruen"], ["Rechte an der Software", "rot"], ["Datenschutz", "gelb"], ["Laufende Streitigkeiten", "gruen"]] }, { t: "text", s: "Offen: Zwei freie Entwickler haben ihre Rechte noch nicht schriftlich übertragen. Ihr Anwalt bereitet die Erklärung vor." }] } },
        { titel: "Verwendung der Mittel", text: "Wofür das Geld gedacht ist und welche drei Ziele damit erreicht werden sollen.", blatt: { titel: "Achtzehn Monate, drei Ziele", unter: "750.000 € bei 41.700 € Bedarf im Monat", teile: [{ t: "balken", z: [["Entwicklung", 46, "345.000 €"], ["Vertrieb", 32, "240.000 €"], ["Betrieb", 14, "105.000 €"], ["Reserve", 8, "60.000 €"]] }, { t: "plan", spalten: ["1. Hj.", "2. Hj.", "3. Hj."], z: [["Werkstatt-App", 1, 1], ["Zweites Land", 2, 2], ["160 Kunden", 1, 3]] }] } },
        { titel: "Rückfragen", text: "Dreißig Fragen, nach Schärfe geordnet. Die unbequemen zuerst.", blatt: { titel: "Antworten, die sitzen", unter: "Auszug: drei von dreißig", teile: [{ t: "zwischen", s: "Warum baut das kein Großer nach?" }, { t: "text", s: "Zwei haben es versucht. Beide verlangen den Tausch der Kasse, unser Produkt nicht. Beleg: Folie 2." }, { t: "zwischen", s: "Was geschieht, wenn Gründer B geht?" }, { t: "text", s: "Vier Jahre Bindung der Anteile, zwei sind vorbei. Regelung: Gesellschaftsvertrag, § 9." }, { t: "zwischen", s: "Warum kamen im August nur zwei neue Kunden?" }, { t: "text", s: "Betriebsferien der Werkstätten. Im September waren es neun." }] } },
      ],
    },
    { art: "satz", ton: "nacht", text: "Eine Präsentation allein bringt kein Kapital. Aber sie kann ein Gespräch beenden: mit einer Marktgröße ohne Rechnung, einem Plan ohne Annahmen, einem Bedarf ohne Ziel.", dazu: "Wir lesen Ihre Unterlagen so, wie jemand sie liest, der eigenes Geld einsetzt." },
    {
      art: "weg", ton: "tiefe", form: "klebend", h2: "Vom ersten Gespräch bis zur Probe.", lead: "Vier Abschnitte über etwa sechs Wochen. Am Anfang und bei der Probe sind Sie gefragt, die Arbeit dazwischen liegt bei uns.",
      schritte: [
        { titel: "Zuhören und zerlegen", zeit: "Woche eins", text: "Sie erzählen, wir schreiben mit. Danach steht fest, welche drei Aussagen tragen und welche Belege dafür noch fehlen.", bild: "zettel" },
        { titel: "Rechnen", zeit: "Woche zwei und drei", text: "Zuerst das Modell, dann die Folien. Jede Annahme bekommt eine Herkunft: Ihre Rechnungen, eine Umfrage, eine benannte Schätzung.", bild: "leitungen" },
        { titel: "Schreiben und gestalten", zeit: "Woche vier und fünf", text: "Zwölf Folien, ein Gedanke je Folie. Dazu die Fassung zum Verschicken, die ohne Vortrag verständlich ist.", bild: "druck" },
        { titel: "Die Probe", zeit: "Woche sechs", text: "Sie tragen vor, wir fragen nach. Was ins Stocken gerät, ändern wir vor Ihrem ersten Termin.", bild: "sessel" },
      ],
    },
    {
      art: "beispiel", ton: "papier", h2: "Aus „der Markt ist riesig“ wird eine Rechnung.", lead: "Die erste Fassung nannte einen Weltmarkt in Milliarden. Die zweite zählt Betriebe, die man anrufen kann, und kommt damit weiter.",
      zahlen: [{ wert: "38.000", label: "freie Kfz-Werkstätten im Zielgebiet, laut Annahme im Modell" }, { wert: "9.500", label: "davon mit drei bis zwölf Hebebühnen, für die das Produkt gebaut ist" }, { wert: "46,7 Mio. €", label: "Umsatz im Jahr, wenn alle 9.500 Betriebe 410 € im Monat zahlten" }],
      text: ["Erreichbar in drei Jahren sind nach Plan rund 250 Betriebe, weniger als drei von hundert. Diese Zahl steht auf der Folie, die 46,7 Millionen stehen im Zahlenmodell."],
      vermerk: "Rechenbeispiel mit erfundener Firma und erfundenen Marktzahlen: 9.500 mal 410 € mal zwölf Monate.",
    },
    {
      art: "vergleich", ton: "tiefe", h2: "Eine Bank liest anders als ein Investor.", lead: "Ein Unternehmen kann beide brauchen, aber nicht mit denselben Unterlagen.",
      kopf: ["", "Bankmappe", "Unterlagen für Investoren"], betont: 2,
      zeilen: [
        ["Die Kernfrage", "Kommt das Geld zurück?", "Was kann daraus werden?"],
        ["Blick in die Zeit", "Zwei Jahre zurück, drei voraus", "Zwölf Monate zurück, drei Jahre voraus"],
        ["Wichtigste Zahl", "Deckung der Raten", "Wachstum je eingesetztem Euro"],
        ["Risiken", "Abgesichert", "Benannt, mit Gegenplan"],
        ["Was Sie abgeben", "Sicherheiten", "Anteile und Mitsprache"],
        ["Form", "Geschäftsplan mit Anlagen", "Präsentation, Modell, Datenraum"],
      ],
    },
    { art: "bildband", bild: "tisch", film: "tisch", lage: "68% 50%", alt: "Ein Blatt Papier und ein Stift auf einem dunklen Tisch, sonst ist niemand da.", satz: "Ihre Präsentation wird auch ohne Sie gelesen.", zeile: "Darum gibt es zwei Fassungen: eine zum Vortragen, eine zum Verschicken." },
    {
      art: "rollen", ton: "tiefe", h2: "Wir schreiben, Ihr Anwalt verhandelt.", partner: "Ihr Anwalt",
      aufgaben: [["Geschäft, Ziel und bisherige Zahlen offenlegen", "sie"], ["Aussagen und Belege ordnen", "fiaon"], ["Zahlenmodell mit Annahmen bauen", "fiaon"], ["Präsentation in zwei Fassungen schreiben", "fiaon"], ["Datenraum gliedern und Lücken benennen", "fiaon"], ["Beteiligungsliste vor und nach der Runde rechnen", "fiaon"], ["Rückfragen vorbereiten und Vortrag proben", "fiaon"], ["Beteiligungsvertrag entwerfen und verhandeln", "partner"], ["Rechte und Gesellschaftsvertrag prüfen", "partner"], ["Investoren ansprechen und auswählen", "sie"]],
    },
    {
      art: "umfang", h2: "Was wir für Sie ausarbeiten.",
      text: "Sie beauftragen die Arbeit an den Unterlagen. Wir erhalten keinen Anteil an der Runde und keine Beteiligung an Ihrem Unternehmen, deshalb können wir auch für eine kleinere Runde sprechen.",
      enthalten: ["Präsentation zum Vortragen und zum Verschicken", "Zahlenmodell über drei Jahre, für Sie bearbeitbar", "Gliederung und Verzeichnis des Datenraums", "Beteiligungsliste vor und nach der Runde", "Dreißig Rückfragen mit Antworten", "Eine Probe des Vortrags"],
      nicht: ["Suche nach Investoren und Ansprache", "Verträge und rechtliche Prüfung, dafür Ihr Anwalt", "Festlegung des Unternehmenswerts", "Wertpapierprospekt oder öffentliche Angebote"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Was wir bewusst nicht tun.",
      punkte: [
        { titel: "Wir bringen keine Investoren", text: "Beteiligungen vermitteln wir nicht und nehmen dafür auch kein Geld an. Wen Sie ansprechen, wählen Sie selbst; wir sorgen dafür, dass Sie vorbereitet sind." },
        { titel: "Wir schönen keine Zahl", text: "Eine Annahme bleibt eine Annahme und steht als solche im Modell. Wer später nachrechnet, soll zum selben Ergebnis kommen." },
        { titel: "Wir schreiben nichts für Sparer", text: "Unsere Unterlagen richten sich an Geschäftspartner und Investoren, die selbst prüfen. Öffentliche Angebote an Privatleute brauchen einen anderen Rahmen und einen Anwalt." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen zu den Unterlagen.",
      fragen: [
        { f: "Wir haben schon eine Präsentation. Überarbeiten Sie auch?", a: "Ja. Wir beginnen mit dem Zahlenmodell, weil sich dort zeigt, welche Folie nicht hält. Rechnen Sie damit, dass von der alten Fassung die Idee bleibt und wenig vom Text." },
        { f: "In welcher Sprache entstehen die Unterlagen?", a: "Deutsch oder Englisch, je nachdem, wer lesen soll. Eine zweite Sprachfassung der Präsentation vereinbaren wir im Angebot." },
        { f: "Wie viele Folien brauchen wir?", a: "Zwölf für den Vortrag sind ein guter Rahmen. Alles Weitere gehört in den Anhang oder in den Datenraum. Eine Folie, zu der niemand eine Frage hat, streichen wir." },
        { f: "Welche Zahlen müssen wir mitbringen?", a: "Rechnungen der letzten zwölf Monate, die laufenden Kosten, die Kundenliste und den Gesellschaftsvertrag. Fehlt etwas, tragen wir es als offene Annahme ein und sagen, wie man sie belegt." },
        { f: "Unterzeichnen Sie eine Verschwiegenheitserklärung?", a: "Ja, vor dem ersten Dokument. Nach Abschluss erhalten Sie alle Dateien in bearbeitbarer Form, und wir löschen unsere Arbeitskopien auf Wunsch." },
      ],
    },
  ],
  verwandt: ["firmenfinanzierung", "firmenkauf", "strategie-mandat"],
  schluss: { h2: "Zeigen Sie uns Ihre erste Fassung.", text: "Auch eine halbe Seite genügt. Im Gespräch sagen wir Ihnen, welche Frage zuerst kommen würde und was die Antwort braucht.", bild: "saal" },
};
export default s;
