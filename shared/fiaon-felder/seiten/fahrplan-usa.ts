import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "fahrplan-usa",
  seo: {
    titel: "Markteintritt USA: Fahrplan für zwölf Monate — FIAON Global",
    beschreibung: "Markteintritt USA als schriftlicher Fahrplan: Kunden, Zoll, Versicherung, Vertrieb, Kosten und Zuständige für die ersten zwölf Monate, Monat für Monat.",
  },
  held: {
    form: "horizont", bild: "hafen", film: "hafen", alt: "Containerhafen im Morgendunst von oben, Kräne und Containerreihen am Kai.", lage: "50% 60%",
    h1: "Zwölf Monate", h1b: "bis Amerika.",
    lead: "Ein schriftlicher Plan für Ihren Start in den USA: wer Ihre Kunden sind, was an der Grenze anfällt, welche Versicherung Sie brauchen und was das erste Jahr kostet.",
    werkzeug: { titel: "Zeitachse ansehen", zeile: "Nach Ihrer Art von Geschäft" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "nacht", form: "streifen", auge: "Die Ausgangslage", h2: "Das klären wir vor dem ersten Container.", lead: "An vier Fragen kann auch ein sehr gutes Produkt hängen bleiben. Der Fahrplan beantwortet sie der Reihe nach.",
      punkte: [
        { titel: "Wer zahlt dafür?", text: "Die USA sind fünfzig Märkte. Wir grenzen Region, Branche und Betriebsgröße so weit ein, dass eine Liste mit Namen daraus wird.", bild: "autobahn" },
        { titel: "Was bleibt übrig?", text: "Zoll, Fracht, Händleraufschlag, Versicherung, Rücksendungen. Aus dem Verkaufspreis im Regal rechnen wir zurück auf Ihre Marge.", bild: "muenzen" },
        { titel: "Wer haftet?", text: "Produkthaftung folgt in den USA eigenen Regeln. Bevor Ware verschifft wird, steht fest, welche Gesellschaft verkauft und welche Police sie schützt.", bild: "eingang" },
        { titel: "Wer ist vor Ort?", text: "Lager, Service, Vertrieb, ein Ansprechpartner in der richtigen Zeitzone. Der Plan nennt für jede Aufgabe eine Person oder einen Partner.", bild: "miami" },
      ],
    },
    {
      art: "fakten", ton: "papier", h2: "Womit Sie in den USA rechnen sollten.",
      punkte: [
        { wert: "800 US-$", label: "Unterhalb dieser Grenze blieben Sendungen früher zollfrei. Die Ausnahme ist seit 2025 für die meisten Einfuhren ausgesetzt, seit Juni 2026 auf unbestimmte Zeit.", quelle: "Federal Register, 24.06.2026", url: "https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other" },
        { wert: "100.000 US-$", label: "steuerpflichtiger Umsatz mit Kunden in Florida im Vorjahr: Darüber führen auch Anbieter ohne Sitz im Staat dort Verkaufssteuer ab. Andere Bundesstaaten haben eigene Schwellen.", quelle: "Florida Department of Revenue", url: "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx" },
        { wert: "2.400", label: "Unternehmen hat die Deutsche Industrie- und Handelskammer für 2026 befragt. Von denen mit US-Geschäft kürzt oder vertagt die Hälfte dort Investitionen.", quelle: "DIHK, Going International 2026", url: "https://www.dihk.de/resource/blob/172214/3ca837426223e746bef65829de46f22c/going-international-2026-sonderauswertung-us-geschaeft-data.pdf" },
      ],
    },
    { art: "satz", ton: "nacht", text: "Verzögerungen entstehen, weil eine Aufgabe auf eine andere wartet und niemand es aufgeschrieben hat. Ohne Steuernummer kein Konto. Ohne Konto kein Zahlungsdienst. Ohne Zolltarifnummer kein Zollsatz.", dazu: "Der Fahrplan bringt alle Aufgaben in eine Reihenfolge, die jeder im Betrieb versteht." },
    { art: "werkzeug", ton: "tiefe", h2: "Was wartet worauf?", lead: "Wählen Sie Ihre Art von Geschäft und den Monat, in dem es losgehen soll. Die Achse zeigt, welche Aufgabe den Termin bestimmt und wo Luft ist.", hinweis: "Die Dauer jeder Aufgabe ist eine Annahme. Im Fahrplan ersetzen wir sie durch die Auskünfte der beteiligten Stellen.", klartext: "Die Zeitachse ordnet die Aufgaben eines Markteintritts nach ihren Abhängigkeiten. Beim Online-Handel bestimmen Gesellschaft, Steuernummer, Konto und Shop den Termin, bei Maschinen die Abnahme nach US-Normen, bei Dienstleistungen die Suche nach den ersten Auftraggebern, bei Software zwei Wege zugleich: die Pilotkunden sowie Gesellschaft, Konto und Zahlungsabwicklung." },
    {
      art: "exponat", ton: "papier", form: "tisch", auge: "Der Fahrplan", h2: "Damit arbeitet Ihr Team.",
      lead: "Fünf Blätter, geschrieben für die Leute, die den Plan umsetzen.",
      vermerk: "Musterblätter mit erfundenen Angaben. Alle Beträge sind Beispiele.",
      punkte: [
        { titel: "Zwölf Monate auf einer Seite", text: "Jede Aufgabe mit Beginn und Dauer. Darunter steht, welche den Termin bestimmt.", blatt: { titel: "Der Fahrplan im Überblick", unter: "Hersteller für Labortechnik, Start in North Carolina", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Gesellschaft, Konto", 1, 1], ["Zolltarif, Zollsatz", 1, 1], ["Abnahme nach Norm", 1, 3], ["Vertriebspartner", 2, 2], ["Lager, Ersatzteile", 3, 1], ["Erste Auslieferung", 4, 1]] }, { t: "zwischen", s: "Bestimmt den Termin" }, { t: "text", s: "Die Abnahme nach US-Norm. Dauert sie länger, verschiebt sich die erste Auslieferung um dieselbe Zeit." }] } },
        { titel: "Vom Regal zurück zur Marge", text: "Eine Kalkulation je Produkt, mit allem, was dazwischen liegt.", blatt: { titel: "Was von 1.900 US-$ bleibt", unter: "Tischgerät, Verkauf über Fachhändler", teile: [{ t: "tabelle", kopf: ["Posten", "US-$"], z: [["Listenpreis im Handel", "1.900"], ["Aufschlag des Händlers", "−570"], ["Zoll und Einfuhr", "−128"], ["Fracht und Lager", "−94"], ["Haftpflicht, anteilig", "−31"], ["Service und Rückläufer", "−57"], ["Erlös vor Herstellung", "1.020"]] }, { t: "text", s: "Unter 1.650 US-$ im Regal trägt sich das Gerät über den Fachhandel nicht mehr." }] } },
        { titel: "Der Weg zum Kunden", text: "Fachhändler, eigener Vertrieb oder Marktplatz, in Zahlen verglichen.", blatt: { titel: "Ab wann sich ein Weg trägt", unter: "Balken: Beitrag im ersten Jahr, als Index", teile: [{ t: "balken", z: [["Fachhändler", 74, "Monat 7"], ["Eigener Vertrieb", 41, "Monat 11"], ["Marktplatz", 58, "Monat 5"]] }, { t: "zwischen", s: "Vorschlag für den Beginn" }, { t: "text", s: "Zwei Fachhändler im Südosten, dazu der Marktplatz nur für Verbrauchsmaterial. Eigener Vertrieb ab dem zweiten Jahr." }, { t: "liste", z: ["Gebietsschutz höchstens für zwölf Monate", "Mindestabnahme je Quartal vereinbaren"] }] } },
        { titel: "Das Budget des ersten Jahres", text: "Was wann vom Konto geht, samt Reserve.", blatt: { titel: "Kosten im ersten Jahr", unter: "Ausgaben und Einnahmen, Monat für Monat zusammengezählt", teile: [{ t: "kurve", p: [8, 19, 34, 47, 55, 61, 66, 70, 73, 76, 78, 80], p2: [0, 0, 0, 0, 0, 3, 11, 22, 36, 52, 69, 88], von: "Monat eins", bis: "Monat zwölf" }, { t: "text", s: "Durchgezogen: Ausgaben. Gestrichelt: Einnahmen. Im zwölften Monat treffen sich die Linien." }, { t: "zahl", w: "148.000 US-$", l: "Bedarf bis zum Schnittpunkt, mit Reserve" }] } },
        { titel: "Wer was erledigt", text: "Was fertig ist, was aussteht und wer es übernimmt.", blatt: { titel: "Zuständig", unter: "Die nächsten sechzig Tage", teile: [{ t: "haken", z: [["Zolltarifnummern bestimmt", true], ["Gesellschaft angemeldet", true], ["Prüfstelle beauftragt", false], ["Angebote für die Haftpflicht liegen vor", false], ["Zehn Händler angesprochen", false]] }, { t: "tabelle", kopf: ["Offen", "Wer"], z: [["Handbuch auf Englisch", "Technik"], ["Ersatzteilliste", "Service"], ["Garantietext", "US-Anwalt"]] }, { t: "stempel", s: "Freigegeben" }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "Wie wir den Plan aufstellen.", lead: "Nach sechs Wochen ist er fertig.",
      schritte: [
        { titel: "Aufnahme", zeit: "Woche eins", text: "Sie geben uns Produktliste, Kalkulation und die Zahlen von zwei Jahren. Wir ergänzen, was in einer europäischen Kalkulation fehlt, etwa Zoll und Verkaufssteuer." },
        { titel: "Markt eingrenzen", zeit: "Woche zwei", text: "Region, Branche, Wettbewerber, übliche Verkaufspreise. Am Ende steht eine Liste mit dreißig möglichen Kunden oder Händlern." },
        { titel: "Grenze und Haftung", zeit: "Woche drei", text: "Ein Zollagent bestimmt die Zolltarifnummern, wir klären Normen und Versicherungsbedarf. Jede Auskunft wird schriftlich abgelegt." },
        { titel: "Rechnen", zeit: "Woche vier", text: "Kalkulation je Produkt, Budget für zwölf Monate, eine vorsichtige und eine mittlere Annahme." },
        { titel: "Ordnen", zeit: "Woche fünf", text: "Welche Aufgabe kommt zuerst, worauf wartet die nächste, wer ist zuständig? Was im ersten Jahr nicht nötig ist, streichen wir." },
        { titel: "Übergeben", zeit: "Woche sechs", text: "Wir gehen den Fahrplan mit allen durch, die ihn umsetzen. Danach gehört er Ihnen." },
      ],
    },
    { art: "bildband", bild: "atlantik", film: "atlantik", alt: "Der Atlantik aus großer Höhe, am Horizont die gekrümmte Linie der Atmosphäre.", satz: "Beginnen Sie in einem Bundesstaat.", zeile: "Wählen Sie dazu eine Kundengruppe und einen Vertriebsweg. Was dort funktioniert, übertragen Sie auf den nächsten Staat." },
    {
      art: "vergleich", ton: "papier", h2: "Direkt, mit eigener Firma oder über Partner?", betont: 2,
      kopf: ["", "Direkt aus Europa", "Eigene US-Gesellschaft", "Über einen Vertriebspartner"],
      zeilen: [
        ["Geeignet für", "Erste Tests und Einzelstücke", "Dauerhaften Verkauf an Firmenkunden", "Erklärungsbedürftige Ware mit Service"],
        ["Vertragspartner des Kunden", "Ihr Unternehmen in Europa", "Ihre US-Gesellschaft", "Der Partner"],
        ["Haftung", "Reicht bis ins Stammhaus", "Liegt zuerst bei der US-Gesellschaft", "Je nach Vertrag geteilt"],
        ["Einfuhr", "Oft beim Empfänger, sorgt für Rückfragen", "In Ihrer Hand", "Beim Partner"],
        ["Kundendaten und Verkaufspreise", "Bei Ihnen", "Bei Ihnen", "Beim Partner"],
        ["Aufwand im ersten Jahr", "Gering", "Mittel", "Mittel, dafür Marge abgeben"],
      ],
    },
    {
      art: "rollen", ton: "tiefe", h2: "Wir führen die Beteiligten zusammen.", partner: "Zollagent, US-Anwalt, Versicherungsmakler",
      aufgaben: [["Produktliste und Zahlen von zwei Jahren bereitstellen", "sie"], ["Markt eingrenzen und mögliche Kunden auflisten", "fiaon"], ["Zielregion und Kundengruppe auswählen", "sie"], ["Zolltarifnummern bestimmen und Zollsätze bestätigen", "partner", "Zollagent"], ["Vom Verkaufspreis auf Ihre Marge zurückrechnen", "fiaon"], ["Haftungsfragen und Verträge prüfen", "partner", "US-Anwalt"], ["Versicherungsbedarf beschreiben und Angebote einholen", "fiaon"], ["Policen vermitteln", "partner", "Versicherungsmakler"], ["Budget und Zeitachse aufstellen", "fiaon"], ["Fahrplan im Haus vorstellen", "fiaon"], ["Budget freigeben und Beginn festlegen", "sie"]],
    },
    {
      art: "umfang", h2: "Der fertige Plan gehört Ihnen.",
      text: "Gründen Sie danach mit uns Ihre US-Gesellschaft, übernehmen wir alle Angaben aus dem Fahrplan. Sie erzählen nichts zweimal.",
      enthalten: ["Zeitachse mit allen Aufgaben, ihrer Reihenfolge und den Zuständigen", "Kalkulation für drei Produkte", "Budget für zwölf Monate in zwei Annahmen", "Liste mit dreißig möglichen Kunden oder Händlern", "Besprechung mit Ihrem Team"],
      nicht: ["Zollgebühren und verbindliche Auskünfte der Behörden", "Verträge und Rechtsfragen, dafür ein US-Anwalt", "Prüfungen und Abnahmen durch Normstellen", "Umsetzung der Aufgaben"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Was der Plan offenlässt.",
      punkte: [
        { titel: "Zollsätze ändern sich", text: "Der Fahrplan nennt den Satz am Tag der Auskunft und das Datum dazu. Vor jeder größeren Lieferung wird er neu abgefragt." },
        { titel: "Umsatz bleibt eine Annahme", text: "Wir rechnen vorsichtig und zeigen, bei welcher Menge sich der Schritt trägt. Den Verkauf übernimmt Ihr Team." },
        { titel: "Zulassungen erteilen andere", text: "Lebensmittel, Medizinprodukte, Elektrogeräte: Hier geben Behörden und Prüfstellen den Takt vor. Wir planen ihre Zeit ein." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen zum Fahrplan.",
      fragen: [
        { f: "Brauchen wir für den Start eine US-Gesellschaft?", a: "Für einen Test mit wenigen Lieferungen meist nicht. Sobald regelmäßig Aufträge von Firmenkunden kommen, ein Lager entsteht oder Mitarbeiter dazukommen, spricht viel dafür. Der Fahrplan nennt den Monat, in dem sie gebraucht wird." },
        { f: "Lohnt sich das trotz der Zölle?", a: "Das zeigt die Kalkulation je Produkt. Bei manchen Waren verschwindet die Marge, bei anderen lässt sich der Zoll im Verkaufspreis unterbringen, weil kaum jemand das Produkt vor Ort herstellt. Beides ist ein brauchbares Ergebnis." },
        { f: "Wir sind ein Betrieb mit zwölf Leuten. Ist das zu klein?", a: "Nein. Kleine Betriebe brauchen den Plan eher, weil dieselbe Person Vertrieb, Versand und Buchhaltung macht. Wir achten darauf, dass nie drei Aufgaben zugleich an ihr hängen." },
        { f: "Welche Unterlagen geben wir Ihnen?", a: "Eine Produktliste mit Kalkulation, die letzten beiden Jahresabschlüsse und, falls vorhanden, bisherige Anfragen aus den USA. Gerade diese Anfragen sagen viel darüber, wo Sie beginnen sollten." },
        { f: "Begleiten Sie auch die Umsetzung?", a: "Auf Wunsch, im Rahmen eines Strategie-Mandats. Sie können den Fahrplan ebenso mit dem eigenen Team umsetzen. Genau dafür ist er geschrieben." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "mitarbeiter-usa", "us-marke"],
  schluss: { h2: "Welcher Staat wäre Ihr erster?", text: "Bringen Sie ein Produkt und seinen heutigen Verkaufspreis mit. Nach dreißig Minuten wissen Sie, ob ein Fahrplan der richtige Anfang ist.", bild: "florida" },
  quellen: [
    { titel: "Federal Register, Aussetzung der Freigrenze für Kleinsendungen, 24.06.2026", url: "https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other" },
    { titel: "Florida Department of Revenue, Sales and Use Tax, abgerufen 23.12.2026", url: "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx" },
    { titel: "DIHK, Going International 2026, Sonderauswertung US-Geschäft", url: "https://www.dihk.de/resource/blob/172214/3ca837426223e746bef65829de46f22c/going-international-2026-sonderauswertung-us-geschaeft-data.pdf" },
  ],
};
export default s;
