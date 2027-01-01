import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "businessplan-e2-visum",
  geaendert: "2027-01-01", // E-700: Titel, Hauptzeile und Einleitung
  seo: {
    // E-700 (01.01.2027): Gesucht wird „e2 visum businessplan“ und „businessplan e2 visum“, ohne Bindestriche (Search Console, Dezember 2026).
    // Titel und Hauptzeile tragen diese Schreibweise (wie die Ratgeber zum E2 Visum), der Fließtext bleibt bei „E-2-Visum“.
    titel: "E2 Visum Businessplan erstellen lassen — FIAON Global",
    beschreibung: "Businessplan für das E-2-Visum: Fünf-Jahres-Zahlen, Investitionsnachweis und Personalplan auf Englisch, abgestimmt mit Ihrem US-Einwanderungsanwalt.",
  },
  held: {
    form: "akte", bild: "flugsteig", film: "flugsteig", alt: "Leerer Flugsteig am Morgen, ein einzelner Koffer vor der Glasfront, draußen steht ein Flugzeug.", lage: "40% 60%",
    h1: "Businessplan", h1b: "für Ihr E2 Visum.",
    lead: "Wer als Unternehmer mit einem E-2-Visum in die USA zieht, muss zeigen, dass sich sein Betrieb trägt. Wir schreiben Ihren Businessplan und rechnen die Zahlen, Ihr US-Einwanderungsanwalt stellt den Antrag.",
    werkzeug: { titel: "Stand Ihrer Unterlagen", zeile: "Was da ist, was fehlt, wer es liefert" },
  },
  abschnitte: [
    { art: "satz", ton: "tiefe", text: "Im Konsulat liest Ihren Plan jemand, der weder Sie noch Ihre Branche kennt und an diesem Tag noch viele Akten vor sich hat. Gesucht werden drei Antworten: Steckt das Geld schon im Betrieb? Trägt er sich? Schafft er Arbeit?", dazu: "Danach richten wir den Aufbau aus. Jede der drei Antworten steht vorn, der Beleg dahinter." },
    {
      art: "lagen", ton: "nacht", form: "streifen", auge: "Nach Art des Betriebs", h2: "Was der Plan zeigen muss.", lead: "Das Visum ist an keine Branche gebunden. Entscheidend ist, dass Sie den Betrieb aufbauen und leiten.",
      punkte: [
        { titel: "Gastronomie und Handel", text: "Hohe Anfangskosten, sichtbare Investition, Personal ab der Eröffnung. Der Mietvertrag ist das wichtigste Dokument.", bild: "gastraum" },
        { titel: "Handwerk und Produktion", text: "Maschinen belegen die Investition. Am genauesten muss der Plan erklären, wie Sie vor Ort Fachkräfte finden.", bild: "halle" },
        { titel: "Agentur und Dienstleistung", text: "Wenig Geräte, viel Können. Hier zählt, was außer Laptop und Büro gebunden ist, etwa Personal und Verträge.", bild: "loft" },
        { titel: "Übernahme eines Betriebs", text: "Umsatz und Personal sind schon da. Der Plan zeigt, was Sie besser machen, und stützt sich auf echte Abschlüsse.", bild: "schluessel" },
      ],
    },
    {
      art: "fakten", ton: "tiefe", h2: "Woran der Antrag gemessen wird.",
      punkte: [
        { wert: "Fünf Jahre", label: "In diesem Zeitraum soll der Betrieb mehr abwerfen als den bloßen Lebensunterhalt der Familie. Deshalb rechnet der Plan über fünf Jahre.", quelle: "8 CFR 214.2(e), eCFR", url: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/subpart-A/section-214.2" },
        { wert: "50 %", label: "der Anteile hält der Antragsteller mindestens, oder er führt den Betrieb nachweislich in leitender Stellung.", quelle: "USCIS, E-2 Treaty Investors", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/e-2-treaty-investors" },
        { wert: "Ohne Zahl", label: "„Substanziell“ muss der Einsatz sein, eine Mindestsumme nennt die Vorschrift nicht. Gemessen wird am Bedarf des Betriebs, und das Geld muss gebunden sein.", quelle: "8 CFR 214.2(e), eCFR", url: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/subpart-A/section-214.2" },
        { wert: "1956", label: "trat der Vertrag mit Deutschland in Kraft, auf dem das E-2-Visum beruht. Der Vertrag mit der Schweiz gilt seit 1855.", quelle: "U.S. Department of State, Treaty Countries", url: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/fees/treaty.html" },
      ],
    },
    { art: "werkzeug", ton: "nacht", h2: "Welche Unterlagen haben Sie schon?", lead: "Haken Sie ab, was vorliegt. Der Stand zeigt, welche Kapitel Ihres Plans vollständig belegt sind und worauf die übrigen warten.", hinweis: "Die Liste zeigt einen üblichen Umfang. Welche Unterlagen das Konsulat in Ihrem Fall sehen will, klärt Ihr Einwanderungsanwalt.", klartext: "Zehn Unterlagen führen zu sieben Kapiteln: Unternehmen, Inhaber, Investition, Herkunft der Mittel, Markt und Standort, fünf Jahre in Zahlen und Personal. Vom Klienten kommen Reisepass, Lebenslauf und Zeugnisse, die Herkunft der Mittel, Rechnungen und Zahlungsbelege sowie der Mietvertrag. Vom Anwalt kommen seine Einschätzung und die Vorgaben des Konsulats, von FIAON die Unterlagen der US-Gesellschaft, die Daten zum Standort und der Kostenplan." },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Ein Plan, den man prüfen kann.",
      lead: "Auf Englisch, mit Anlagenverzeichnis, jede Zahl auf ein Dokument zurückgeführt.",
      vermerk: "Musterseiten für einen erfundenen Betrieb, hier auf Deutsch gezeigt. Namen und Beträge sind frei gewählt.",
      punkte: [
        { titel: "Die Investition", text: "Was bezahlt oder vertraglich gebunden ist und was noch auf dem Konto liegt.", blatt: { titel: "Investment Summary", unter: "Kaffeerösterei mit Ausschank, Tampa, Florida", teile: [{ t: "zahl", w: "186.000 US-$", l: "Gesamtbedarf bis zur Eröffnung" }, { t: "balken", z: [["Röster, Theke", 100, "74.000"], ["Umbau", 82, "48.000"], ["Miete, Kaution", 100, "21.000"], ["Ware", 40, "15.000"], ["Reserve", 0, "28.000"]] }, { t: "text", s: "Balken: bereits bezahlt oder vertraglich gebunden. Zusammen 140.360 US-$, das sind 75 % des Bedarfs." }] } },
        { titel: "Fünf Jahre in Zahlen", text: "Umsatz, Ergebnis und Unternehmerlohn, vorsichtig gerechnet und begründet.", blatt: { titel: "Five-Year Projection", unter: "Umsatz und Ergebnis vor Steuern", teile: [{ t: "kurve", p: [238, 371, 464, 548, 612], p2: [-22, 31, 68, 97, 121], von: "Jahr eins", bis: "Jahr fünf" }, { t: "tabelle", kopf: ["", "Jahr 1", "Jahr 3", "Jahr 5"], z: [["Umsatz", "238", "464", "612"], ["Personal", "96", "168", "214"], ["Ergebnis", "−22", "68", "121"]] }, { t: "text", s: "Durchgezogen: Umsatz. Gestrichelt: Ergebnis. In tausend US-$. Der Lohn des Inhabers steckt im Personal. Ab dem zweiten Jahr bleibt darüber hinaus Gewinn." }] } },
        { titel: "Der Personalplan", text: "Welche Stelle in welchem Jahr entsteht und was der Inhaber selbst übernimmt.", blatt: { titel: "Hiring Plan", unter: "Angestellte ohne den Inhaber", teile: [{ t: "plan", spalten: ["J1", "J2", "J3", "J4", "J5"], z: [["Barista, zwei Stellen", 1, 5], ["Röstmeister", 2, 4], ["Vertrieb Gastronomie", 3, 3], ["Schichtleitung", 4, 2]] }, { t: "zwischen", s: "Rolle des Inhabers" }, { t: "text", s: "Leitung, Einkauf und Qualität. Ab dem zweiten Jahr steht er nicht mehr selbst hinter der Theke." }] } },
        { titel: "Der Markt am Standort", text: "Ein Umkreis, den man zu Fuß prüfen kann, statt Zahlen über ganz Amerika.", blatt: { titel: "Market and Location", unter: "Umkreis von zwei Meilen", teile: [{ t: "tabelle", z: [["Haushalte", "9.400"], ["Büros mit über 20 Personen", "61"], ["Cafés mit eigener Röstung", "2"], ["Laufkundschaft werktags", "3.100"]] }, { t: "zwischen", s: "Schlussfolgerung" }, { t: "text", s: "Zwei Cafés im Umkreis rösten selbst, keines beliefert andere Betriebe. Diese Lücke füllt die Rösterei ab dem dritten Jahr." }] } },
        { titel: "Das Anlagenverzeichnis", text: "Die Brücke zum Antrag: Im Plan steht der Buchstabe, in der Anlage liegt der Beleg.", blatt: { titel: "List of Exhibits", unter: "Zuordnung zu den Aussagen im Plan", teile: [{ t: "haken", z: [["A Gesellschaftsunterlagen", true], ["B Herkunft der Mittel", true], ["C Rechnungen und Zahlungsbelege", true], ["D Mietvertrag", true], ["E Lebenslauf und Zeugnisse", true], ["F Arbeitsverträge", false]] }, { t: "text", s: "F folgt nach der ersten Einstellung." }, { t: "stempel", s: "An den Anwalt" }] } },
      ],
    },
    {
      art: "text", ton: "nacht", auge: "Bevor wir schreiben", h2: "Vier Schwächen, die wir zuerst suchen.",
      absaetze: [
        "Schwache Pläne erkennt man an vier Stellen. Erstens: Das Geld liegt noch auf dem Konto, statt in Miete, Umbau und Geräten zu stecken. Zweitens: Die Zahlen steigen Jahr für Jahr um denselben Satz, und niemand sagt, woher die Kunden kommen.",
        "Drittens: Der Inhaber macht laut Plan alles selbst. Dann sieht der Betrieb nach einem Arbeitsplatz aus und nicht nach einem Unternehmen. Viertens: Der Lebenslauf passt nicht zur Branche, und niemand erklärt, wer die fehlende Erfahrung mitbringt.",
        "Diese vier Punkte prüfen wir, bevor das erste Kapitel entsteht. Lässt sich einer nicht lösen, sagen wir es Ihnen, solange ein anderer Weg noch offen ist.",
      ],
      seite: { titel: "Unsere ersten vier Fragen", punkte: ["Welche Rechnungen sind schon bezahlt?", "Woher kommen Ihre Kunden im ersten Jahr?", "Wer ist in zwölf Monaten angestellt?", "Was haben Sie in dieser Branche schon gemacht?"] },
    },
    {
      art: "weg", ton: "papier", form: "leiter", h2: "Vom Ja des Anwalts bis zum Termin.",
      schritte: [
        { titel: "Eignung klären", zeit: "Vorab", text: "Ein US-Einwanderungsanwalt prüft, ob das E-2-Visum zu Ihnen passt. Wir beginnen erst nach seinem Ja." },
        { titel: "Gesellschaft und Konto", zeit: "Monat eins", text: "Ihre US-Gesellschaft entsteht, das Konto folgt. Von dort werden alle Investitionen bezahlt, damit jede Zahlung belegbar ist." },
        { titel: "Investition ordnen", zeit: "Monat zwei", text: "Mietvertrag, Geräte, Umbau. Wir führen die Liste, Sie zahlen, die Belege wandern in die Anlagen." },
        { titel: "Zahlen und Text", zeit: "Monat drei", text: "Markt, Fünf-Jahres-Rechnung, Personal. Sie lesen jede Fassung, denn im Gespräch beantworten Sie die Fragen selbst." },
        { titel: "Abgleich mit dem Anwalt", zeit: "Monat drei", text: "Er vergleicht den Plan mit seinem Antrag. Widersprüche zwischen beiden Dokumenten räumen wir aus." },
        { titel: "Vorbereitung auf das Gespräch", zeit: "Vor dem Termin", text: "Wir gehen die Zahlen mit Ihnen durch, bis Sie sie ohne Blatt erklären können. Auf das Verfahren bereitet Sie der Anwalt vor." },
      ],
    },
    { art: "bildband", bild: "florida", film: "florida", alt: "Hochhäuser am ruhigen Wasser in Florida nach Sonnenuntergang, links Palmen.", satz: "Drüben kennt man Sie noch nicht.", zeile: "Darum beschreibt der Plan beides: das Unternehmen und die Person, die es führt." },
    {
      art: "rollen", ton: "tiefe", h2: "Der Plan von uns, der Antrag vom Anwalt.", lead: "Der Anwalt arbeitet mit eigener Zulassung und eigener Rechnung. Er vertritt Sie, nicht uns.", partner: "US-Einwanderungsanwalt",
      aufgaben: [["Eignung für das Visum prüfen", "partner"], ["Pass, Lebenslauf und Zeugnisse bereitstellen", "sie"], ["Herkunft der Mittel belegen", "sie"], ["US-Gesellschaft gründen, als eigener Auftrag", "fiaon"], ["Liste der Investitionen mit Belegen führen", "fiaon"], ["Markt und Standort auswerten", "fiaon"], ["Fünf-Jahres-Zahlen rechnen und begründen", "fiaon"], ["Geschäftsplan auf Englisch schreiben", "fiaon"], ["Antrag ausfüllen und einreichen", "partner"], ["Auf das Konsulat vorbereiten", "partner"], ["Zahlen im Gespräch erklären", "sie"]],
    },
    {
      art: "umfang", h2: "Was zum Geschäftsplan gehört.",
      text: "Rückfragen des Anwalts zum Plan beantworten wir auch nach der Abgabe. Den genauen Umfang nennt Ihr Angebot, bevor Sie zusagen.",
      enthalten: ["Geschäftsplan auf Englisch", "Umsatz, Kosten und Ergebnis für fünf Jahre", "Personalplan mit Stellenbeschreibungen", "Verzeichnis der Anlagen", "Zwei Überarbeitungen nach der Rückmeldung Ihres Anwalts", "Durchgang der Zahlen vor Ihrem Termin"],
      nicht: ["Honorar des US-Einwanderungsanwalts", "Visumgebühren des Konsulats", "Gründung der US-Gesellschaft", "Beglaubigte Übersetzungen"],
    },
    {
      art: "grenzen", ton: "nacht", auge: "Unsere Grundsätze", h2: "Was wir Ihnen vorher sagen.",
      punkte: [
        { titel: "Plan und Antrag sind zweierlei", text: "Wir schreiben den Geschäftsplan. Antrag, Verfahren und Vertretung gegenüber dem Konsulat liegen bei Ihrem Einwanderungsanwalt." },
        { titel: "Nur mit Anwalt", text: "Ohne zugelassenen US-Einwanderungsanwalt nehmen wir den Auftrag nicht an. Plan und Antrag müssen zusammenpassen." },
        { titel: "Nur echte Zahlen", text: "Wir schreiben nichts, was Sie nicht belegen können. Eine Lücke wird benannt und geschlossen, nicht überdeckt." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen vor dem Umzug.",
      fragen: [
        { f: "Wie viel Geld muss ich investieren?", a: "Die Vorschrift nennt keine Summe. Der Einsatz muss im Verhältnis zum Betrieb stehen und tatsächlich gebunden sein. Eine Werkstatt braucht mehr als eine Agentur. Was in Ihrem Fall genügt, beurteilt Ihr Anwalt." },
        { f: "Darf ein Teil finanziert sein?", a: "Das hängt davon ab, wofür Sie haften. Ein Darlehen, für das nur der Betrieb einsteht, zählt in der Regel nicht als Ihre Investition. Sprechen Sie darüber mit dem Anwalt, bevor Sie etwas aufnehmen." },
        { f: "Können Partner und Kinder mitkommen?", a: "Ehepartner und unverheiratete Kinder unter 21 Jahren können mitkommen, auch mit einer anderen Staatsangehörigkeit. Den Antrag stellt derselbe Anwalt. Im Plan berücksichtigen wir den Lebensunterhalt der ganzen Familie." },
        { f: "Ich habe schon einen Plan auf Deutsch. Genügt eine Übersetzung?", a: "Meist nicht. Ein Plan für die Hausbank beantwortet andere Fragen. Zahlen und Marktkenntnis übernehmen wir gern, Aufbau und Belege entstehen neu." },
        { f: "Was, wenn sich nach der Einreise alles anders entwickelt?", a: "Dann schreiben wir den Plan in einem eigenen Auftrag fort. Bei einer Verlängerung zählt, was der Betrieb erreicht hat. Heben Sie Abschlüsse, Lohnlisten und Rechnungen von Beginn an geordnet auf." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "firmenkauf", "mitarbeiter-usa"],
  schluss: { h2: "Was möchten Sie drüben aufbauen?", text: "Schildern Sie uns Betrieb, Ort und Budget. Ist noch kein Anwalt beteiligt, sprechen wir zuerst darüber.", bild: "flagge" },
  quellen: [
    { titel: "Code of Federal Regulations, 8 CFR 214.2(e), Treaty Investors", url: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/subpart-A/section-214.2" },
    { titel: "U.S. Citizenship and Immigration Services, E-2 Treaty Investors", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/e-2-treaty-investors" },
    { titel: "U.S. Department of State, Treaty Countries; alle abgerufen 23.12.2026", url: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/fees/treaty.html" },
  ],
};
export default s;
