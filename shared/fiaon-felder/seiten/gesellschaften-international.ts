import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "gesellschaften-international",
  seo: {
    titel: "Firma im Ausland: UK, Estland, Schweiz — FIAON Global",
    beschreibung: "Ltd, OÜ, Schweizer GmbH oder eine Gesellschaft in den Emiraten: Einlage, Anwesenheit und Fristen im Vergleich, Gründung mit Partnern vor Ort.",
  },
  held: {
    form: "geteilt", bild: "london", alt: "Die Hochhäuser der Londoner City im Abendlicht über den Dächern der Altstadt.",
    bilder: [{ bild: "london", name: "Großbritannien", zeile: "Limited" }, { bild: "tallinn", name: "Estland", zeile: "OÜ" }, { bild: "zuerich", name: "Schweiz", zeile: "GmbH" }, { bild: "dubai", name: "Emirate", zeile: "Free Zone oder Mainland" }],
    h1: "Das Land folgt", h1b: "dem Geschäft.",
    lead: "Nicht jedes Vorhaben gehört in die USA. Wir klären mit Ihnen, welcher Standort passt, und führen die Gründung mit Partnern vor Ort durch.",
    werkzeug: { titel: "Länder vergleichen", zeile: "Ziel, Kapital, Anwesenheit, Fristen" },
  },
  abschnitte: [
    {
      art: "vergleich", ton: "papier", h2: "Vier Rechtsformen nebeneinander.", lead: "Eine Gesellschaft lässt sich in jedem dieser Länder gründen. Die Unterschiede zeigen sich beim Kapital, bei der Vertretung und bei den Pflichten in jedem Jahr danach.",
      kopf: ["", "Großbritannien", "Estland", "Schweiz", "Emirate"],
      zeilen: [
        ["Rechtsform", "Private Limited Company", "Osaühing (OÜ)", "GmbH", "Gesellschaft in einer Sonderzone (Free Zone) oder außerhalb davon (Mainland)"],
        ["Stammkapital", "ein Geschäftsanteil genügt", "0,01 € je Gesellschafter", "20.000 CHF, voll einbezahlt", "je nach Zone und Tätigkeit"],
        ["Vertretung", "Director darf im Ausland leben", "Geschäftsführung aus dem Ausland, in der Regel mit Kontaktperson in Estland", "eine vertretungsberechtigte Person mit Wohnsitz in der Schweiz", "Manager je nach Lizenz"],
        ["Anschrift", "eingetragene Adresse im Land", "eingetragene Adresse, vor Ort oder über die Kontaktperson", "Sitz in einer Schweizer Gemeinde", "Büro oder Arbeitsplatz je nach Lizenz"],
        ["Jedes Jahr", "Jahresabschluss und Confirmation Statement, die Bestätigung der Firmendaten", "Jahresbericht an das Register", "Jahresrechnung und Steuererklärung", "Lizenz und Steuererklärung"],
      ],
      fuss: "Stand Dezember 2026, nach Angaben des britischen Registers Companies House, des estnischen e-Residency-Programms, des Schweizer KMU-Portals und des Regierungsportals der Emirate.",
    },
    { art: "werkzeug", ton: "tiefe", h2: "Welcher Standort kommt infrage?", lead: "Wählen Sie Ihr Ziel und haken Sie an, was möglich ist. Die Länder ordnen sich nach vier Kriterien neu.", hinweis: "Ihr Ziel zählt dreifach. Kapital, Anwesenheit vor Ort und Fristen zählen je einmal. Bei Gleichstand steht das Land vorn, das mehr Kriterien erfüllt. Steuerliche Folgen sind nicht enthalten: Sie hängen davon ab, von wo aus die Gesellschaft geführt wird.", klartext: "Der Ländervergleich ordnet fünf Standorte nach Ziel, Kapital, Anwesenheit und jährlichem Aufwand, das Ziel zählt dreifach: USA mit LLC, Großbritannien mit Limited, Estland mit OÜ, Schweiz mit GmbH und 20.000 CHF Stammkapital, Emirate mit Free-Zone- oder Mainland-Gesellschaft. Zu jedem Land nennt er Kapital, Vertretung, Jahrespflichten und den ersten Schritt." },
    {
      art: "text", ton: "nacht", auge: "Die Steuerfrage", h2: "Der Briefkasten genügt nicht.",
      absaetze: [
        "Eine Gesellschaft kann in Tallinn eingetragen und trotzdem in Deutschland steuerpflichtig sein. Das Körperschaftsteuergesetz fragt neben dem Sitz nach dem Ort der Geschäftsleitung, also danach, wo die laufenden Entscheidungen fallen.",
        "Wer in München wohnt und dort allein über die Firma bestimmt, führt sie in der Regel von München aus. Deshalb steht am Anfang die Frage, wer die Gesellschaft leitet, von wo aus und mit welchen Mitteln vor Ort.",
        "Die Antwort gibt Ihr Steuerberater gemeinsam mit einem Kollegen im Zielland. Wir bereiten den Sachverhalt auf und richten die Gründung danach aus.",
      ],
      seite: { titel: "Vor der Gründung geklärt", punkte: ["Wer entscheidet im Tagesgeschäft?", "Wo wohnt diese Person?", "Welche Räume, Mitarbeiter und Verträge gibt es im Land?", "Wo sitzt die Kundschaft, wo lagert die Ware?", "Welche Meldungen verlangt das Wohnsitzland?"] },
    },
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "saeule", auge: "Ihre Unterlagen", h2: "Vom Vergleich zur eingetragenen Firma.",
      lead: "Fünf Dokumente begleiten das Mandat. Das erste erhalten Sie, bevor die Entscheidung für ein Land fällt.",
      vermerk: "Musterblätter mit erfundener Firma. Amtliche Gebühren mit Stand Dezember 2026.",
      punkte: [
        { titel: "Standortvergleich", text: "Zwei oder drei Länder, gemessen an Ihren Anforderungen. Mit Begründung, weshalb ein Land ausscheidet.", blatt: { titel: "Standortvergleich", unter: "Lumenwerk, Lernsoftware für Betriebe in der EU", teile: [{ t: "tabelle", kopf: ["Kriterium", "Estland", "Schweiz"], z: [["Kundschaft in der EU", "ja", "teilweise"], ["Stammkapital gebunden", "nein", "20.000 CHF"], ["Vertretung im Land", "Kontaktperson", "Person mit Wohnsitz"], ["Verwaltung im Jahr", "gering", "mittel"]] }, { t: "zwischen", s: "Ergebnis" }, { t: "text", s: "Estland erfüllt alle vier Anforderungen. Die Schweiz bleibt sinnvoll, sobald dort Mitarbeiter arbeiten." }] } },
        { titel: "Sachverhalt für die Steuer", text: "Zwei Seiten, die Ihr Steuerberater und sein Kollege im Ausland gemeinsam lesen können.", blatt: { titel: "Leitung und Substanz", unter: "Grundlage für die steuerliche Prüfung", teile: [{ t: "liste", z: ["Geschäftsführung: eine Person, Wohnsitz Hamburg", "Entscheidungen: Produkt und Verträge in Hamburg", "Vor Ort: Kontaktperson, keine Mitarbeiter"] }, { t: "ampel", z: [["Ort der Geschäftsleitung", "rot"], ["Betriebsstätte Deutschland", "gelb"], ["Umsatzsteuer in der EU", "gelb"]] }, { t: "text", s: "Offene Punkte gehen vor der Eintragung an die Steuerberater beider Länder." }] } },
        { titel: "Gründungsunterlagen", text: "Satzung, Anteile, Vertretung. Entworfen vom Partner im Land, erklärt auf Deutsch.", blatt: { titel: "Unterlagen zur Eintragung", unter: "Osaühing, Handelsregister Tallinn", teile: [{ t: "haken", z: [["Name geprüft und reserviert", true], ["Satzung in zwei Sprachen", true], ["Digitale Karte des Gesellschafters", true], ["Kontaktperson benannt", true], ["Tätigkeit nach EMTAK gewählt", true]] }, { t: "tabelle", z: [["Staatsgebühr der Eintragung", "265 €"], ["Eingereicht", "elektronisch"]] }] } },
        { titel: "Registerauszug", text: "Der Nachweis, dass es die Gesellschaft gibt und wer sie vertritt.", blatt: { titel: "Auszug aus dem Register", unter: "Beglaubigte Übersetzung liegt bei", teile: [{ t: "tabelle", z: [["Firma", "Lumenwerk OÜ"], ["Sitz", "Tallinn"], ["Vorstand", "eine Person, einzeln"], ["Geschäftsjahr", "Kalenderjahr"]] }, { t: "stempel", s: "Eingetragen" }] } },
        { titel: "Kalender der Gesellschaft", text: "Berichte, Gebühren und Erklärungen im Land und zu Hause, nach Termin geordnet.", blatt: { titel: "Pflichten im ersten Jahr", unter: "Land und Wohnsitz zusammen", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Meldung im Wohnsitzland", 1, 2], ["Jahresbericht Estland", 1, 2], ["Umsatzsteuer", 1, 4], ["Kontaktperson verlängern", 4, 1]] }, { t: "text", s: "Der Jahresbericht ist auch fällig, wenn die Gesellschaft noch nicht tätig war." }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "So entsteht die Gesellschaft.",
      schritte: [
        { titel: "Zweck und Land", text: "Wir gehen Ihr Vorhaben durch: Kundschaft, Ware, Personal, Kapital. Übrig bleiben zwei oder drei Länder, manchmal auch keines." },
        { titel: "Steuerliche Prüfung", text: "Ihr Steuerberater und ein Kollege im Zielland beurteilen Leitung, Betriebsstätte und Meldungen. Erst danach geht es weiter." },
        { titel: "Unterlagen", text: "Ausweis, Adressnachweis und Geschäftsplan von Ihnen. Satzung, Anteile und Vertretung vom Partner im Land." },
        { titel: "Eintragung", text: "Identitätsprüfung, Notar oder digitale Unterschrift, je nach Register. Danach liegt der Auszug vor." },
        { titel: "Betrieb", text: "Unterlagen für das Konto vorbereiten, Steuernummern beantragen lassen, Fristen eintragen. Wir bleiben Ihr Ansprechpartner für alle Länder." },
      ],
    },
    { art: "bildband", bild: "pass", film: "pass", alt: "Passstraße in den Alpen, die Sonne liegt nur noch auf den Gipfeln.", satz: "In der Schweiz braucht Ihre Firma jemanden vor Ort.", zeile: "Mindestens eine vertretungsberechtigte Person muss dort wohnen. Deshalb beginnt die Gründung mit der Frage, wer diese Aufgabe übernimmt." },
    {
      art: "fakten", ton: "tiefe", h2: "Was Register und Finanzämter verlangen.",
      punkte: [
        { wert: "100 £", label: "verlangt das britische Register Companies House für die elektronische Eintragung einer Limited", quelle: "GOV.UK, Companies House fees, Stand September 2026", url: "https://www.gov.uk/government/publications/companies-house-fees/companies-house-fees" },
        { wert: "30. Juni", label: "ist in Estland der letzte Tag für den Jahresbericht, wenn das Geschäftsjahr dem Kalenderjahr entspricht", quelle: "Zentrum für Register, Estland", url: "https://www.rik.ee/en/e-business-register/annual-report" },
        { wert: "20.000", label: "Franken Stammkapital muss eine Schweizer GmbH bei der Gründung voll einzahlen", quelle: "KMU-Portal des Bundes, Schweiz", url: "https://www.kmu.admin.ch/de/rechtsform-gesellschaft-mit-beschraenkter-haftung-gmbh" },
        { wert: "9 %", label: "Körperschaftsteuer erheben die Emirate auf Gewinne über 375.000 Dirham", quelle: "Regierungsportal u.ae, Stand Oktober 2026", url: "https://u.ae/en/information-and-services/finance-and-investment/taxation/corporate-tax" },
      ],
    },
    {
      art: "rollen", ton: "nacht", h2: "Ihr Ansprechpartner und die Partner im Land.", partner: "Partner mit Zulassung im Land",
      aufgaben: [["Vorhaben, Kundschaft und Kapital beschreiben", "sie"], ["Länder vergleichen und Ausschlüsse begründen", "fiaon"], ["Sachverhalt für die Steuerberater aufbereiten", "fiaon"], ["Steuerliche Folgen beurteilen", "partner", "Steuerberater"], ["Land festlegen", "sie"], ["Satzung und Gründungsdokumente entwerfen", "partner"], ["Unterlagen einsammeln, prüfen und übersetzen lassen", "fiaon"], ["Identität nachweisen, Kapital einzahlen", "sie"], ["Eintragung einreichen", "partner"], ["Kontounterlagen vorbereiten", "fiaon"], ["Fristenkalender für alle Länder führen", "fiaon"]],
    },
    {
      art: "umfang", h2: "Was je Land dazugehört.",
      text: "Der Standortvergleich gehört zum Mandat. Welche Kosten im Land hinzukommen, steht im Angebot, bevor etwas eingereicht wird.",
      stufenArt: "wahl", stufen: [{ name: "Großbritannien oder Estland", text: "Vergleich, Unterlagen, Eintragung mit dem Partner, Fristenkalender." }, { name: "Schweiz", text: "Zusätzlich Abstimmung mit Notar und Handelsregister sowie die Suche nach einer Vertretung mit Wohnsitz im Land." }, { name: "Emirate", text: "Der Umfang hängt von Zone, Lizenz und Zahl der Aufenthaltsbewilligungen ab." }],
      enthalten: ["Standortvergleich mit Begründung", "Sachverhalt für die Steuerberater", "Koordination der Partner im Land", "Vorbereitete Unterlagen für das Konto", "Fristenkalender für das erste Jahr"],
      nicht: ["Staatsgebühren, Notar und Übersetzungen", "Stammkapital", "Honorar der Steuerberater", "Kontaktperson, Adresse und Vertretung im Land"],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen zur Gründung im Ausland.",
      fragen: [
        { f: "Warum nicht gleich eine US-LLC?", a: "Für Kundschaft in den USA, Zahlungen in Dollar oder ein Vorhaben mit amerikanischem Kapital ist sie oft der passende Weg. Verkaufen Sie vor allem in der EU oder brauchen Sie Mitarbeiter in Zürich, spricht mehr für einen Standort dort. Der Vergleich oben führt die USA deshalb mit auf." },
        { f: "Was ist e-Residency?", a: "Eine digitale Identität des estnischen Staats. Sie erlaubt es, eine Firma aus dem Ausland elektronisch zu gründen und zu führen. Ein Aufenthaltsrecht oder ein steuerlicher Wohnsitz entsteht dadurch nicht. Die Karte holen Sie persönlich an einer Ausgabestelle ab." },
        { f: "Muss ich als Director einer Limited in Großbritannien leben?", a: "Nein. Die Gesellschaft braucht aber eine eingetragene Anschrift im Land, und jeder Director muss seine Identität bei Companies House bestätigen lassen." },
        { f: "Kann FIAON die Vertretung in der Schweiz übernehmen?", a: "Nein. Wir helfen bei der Suche nach einer geeigneten Person oder einem Treuhänder. Wer diese Aufgabe übernimmt, trägt Verantwortung als Organ und wird im Handelsregister eingetragen." },
        { f: "Welche Meldungen kommen zu Hause hinzu?", a: "In Deutschland ist die Beteiligung an einer ausländischen Gesellschaft dem Finanzamt anzuzeigen, in der Regel mit der Steuererklärung. In der Schweiz gehört sie ins Wertschriftenverzeichnis. Einzelheiten klärt Ihr Steuerberater." },
        { f: "Betreuen Sie auch Gesellschaften in mehreren Ländern?", a: "Ja. Der Fristenkalender nimmt jede weitere Firma auf, und Sie behalten einen Ansprechpartner. Die Jahresbetreuung bieten wir je Land an." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "nachfolge", "markteintritt-deutschland-schweiz"],
  schluss: { h2: "Erst der Zweck, dann das Land.", text: "Schildern Sie uns, wo Ihre Kundschaft sitzt und wer die Firma führen soll. Wir nennen Ihnen die Länder, die wir weiter prüfen würden.", bild: "atlantik" },
  quellen: [
    { titel: "GOV.UK, Directors einer Limited", url: "https://www.gov.uk/limited-company-formation/appoint-directors-and-company-secretaries" },
    { titel: "GOV.UK, Identitätsprüfung für Companies House", url: "https://www.gov.uk/guidance/verifying-your-identity-for-companies-house" },
    { titel: "GOV.UK, Jahresabschluss einer Limited", url: "https://www.gov.uk/prepare-file-annual-accounts-for-limited-company" },
    { titel: "e-Residency, Kosten und Gebühren", url: "https://learn.e-resident.gov.ee/hc/en-gb/articles/360000625118-Costs-fees" },
    { titel: "§ 1 KStG, Geschäftsleitung oder Sitz im Inland", url: "https://www.gesetze-im-internet.de/kstg_1977/__1.html" },
    { titel: "§ 10 AO, Geschäftsleitung", url: "https://www.gesetze-im-internet.de/ao_1977/__10.html" },
  ],
};
export default s;
