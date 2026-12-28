import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "mitarbeiter-usa",
  seo: {
    titel: "Mitarbeiter in den USA einstellen: Kosten — FIAON Global",
    beschreibung: "Mitarbeiter in den USA einstellen: Arbeitgeberkosten berechnen, Weg wählen, Fristen einhalten. Wir ordnen die erste Einstellung über zugelassene Dienste.",
  },
  held: {
    form: "spalte", bild: "loft", film: "loft", alt: "Backsteinbüro mit hohen Fenstern, dahinter die Skyline einer amerikanischen Stadt.", lage: "40% 50%",
    h1: "Der erste Kollege", h1b: "in Amerika.",
    lead: "Wer in den USA einstellt, meldet sich bei Bund und Bundesstaat an, hält ab dem ersten Arbeitstag Fristen ein und braucht je nach Staat eine Unfallversicherung. Wir ordnen alles, bevor die Zusage hinausgeht.",
    werkzeug: { titel: "Kosten berechnen", zeile: "Gehalt, Abgaben, Versicherung" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "nacht", form: "zeilen", auge: "Vier Möglichkeiten", h2: "Wen stellen Sie zuerst ein?",
      punkte: [
        { titel: "Eine Person im Vertrieb.", text: "Sie kennt die Branche, wohnt in der Zielregion und arbeitet von zu Hause. Ein Büro kommt später.", bild: "zuhause" },
        { titel: "Jemanden für den Service.", text: "Ihre Maschinen stehen in drei Staaten. Ein Techniker vor Ort erspart Ihnen Flüge, und Ihre Kunden warten kürzer.", bild: "koffer" },
        { titel: "Die Leitung des Standorts.", text: "Sie verhandelt mit Vermietern, Lieferanten und Banken. Suchen Sie jemanden, der schon einmal einen Standort aufgebaut hat.", bild: "platz" },
        { titel: "Einen Kollegen aus dem Stammhaus.", text: "Er bringt Wissen mit, braucht aber ein Visum. Den Antrag stellt ein Einwanderungsanwalt, wir planen die Bearbeitungszeit ein.", bild: "flugsteig" },
      ],
    },
    {
      art: "text", ton: "tiefe", auge: "Arbeiten in den USA", h2: "Vieles ist freier. Manches ist strenger.",
      absaetze: [
        "In den meisten Bundesstaaten kann ein Arbeitsverhältnis von beiden Seiten ohne lange Frist beendet werden. Bezahlten Urlaub und Lohnfortzahlung bei Krankheit schreibt das Bundesrecht nicht vor. Wer gute Leute gewinnen will, sagt beides im Angebotsschreiben zu.",
        "Strenger ist die Dokumentation. Die Arbeitsberechtigung wird mit einem eigenen Formular geprüft, jede Einstellung dem Bundesstaat gemeldet, jede Überstunde nach festen Regeln vergütet. Fehler zeigen sich oft erst, wenn jemand das Unternehmen verlässt.",
      ],
      seite: { titel: "Was ein gutes Stellenangebot enthält", punkte: ["Jahresgehalt und Auszahlung alle zwei Wochen", "Beitrag zur Krankenversicherung", "Bezahlte Urlaubstage", "Altersvorsorge mit Arbeitgeberanteil", "Ort der Arbeit, auch bei Tätigkeit von zu Hause"] },
    },
    {
      art: "fakten", ton: "papier", h2: "Woran kein Arbeitgeber vorbeikommt.",
      punkte: [
        { wert: "7,65 %", label: "vom Lohn zahlt der Arbeitgeber für die Rente (Social Security) und die Krankenversicherung im Alter (Medicare). Für den Teil über 192.300 US-$ im Jahr sind es 2027 nur noch 1,45 %.", quelle: "Social Security Administration", url: "https://www.ssa.gov/oact/cola/cbb.html" },
        { wert: "7.000 US-$", label: "je Person und Jahr sind die Grundlage der Arbeitslosenversicherung des Bundes. Nach Anrechnung der Abgabe an den Bundesstaat bleiben in der Regel 0,6 %.", quelle: "Internal Revenue Service, Topic 759", url: "https://www.irs.gov/taxtopics/tc759" },
        { wert: "Drei", label: "Geschäftstage nach dem ersten Arbeitstag muss die Arbeitsberechtigung spätestens geprüft sein, mit Teil zwei des Formulars I-9.", quelle: "U.S. Citizenship and Immigration Services", url: "https://www.uscis.gov/i-9-central/completing-form-i-9/completing-section-2-employer-review-and-attestation" },
        { wert: "Zwanzig", label: "Tage lässt das Bundesrecht höchstens für die Meldung einer Einstellung. Einige Staaten verlangen sie früher.", quelle: "Administration for Children and Families", url: "https://acf.gov/css/employers/employer-responsibilities/new-hire-reporting" },
      ],
    },
    { art: "werkzeug", ton: "nacht", h2: "Was eine Stelle wirklich kostet.", lead: "Zum Gehalt kommen Abgaben, Versicherungen und Altersvorsorge. Bewegen Sie die Regler; gerechnet wird mit den gesetzlichen Sätzen für 2027.", hinweis: "Sozialabgaben nach Social Security Administration und Internal Revenue Service, Florida nach Department of Revenue. Alles Übrige sind Annahmen, die Sie selbst einstellen.", klartext: "Arbeitgeber zahlen 2027 in den USA 6,2 % für Social Security auf die ersten 192.300 US-Dollar Jahreslohn und 1,45 % für Medicare auf den ganzen Lohn. Dazu kommen die Arbeitslosenversicherung des Bundes auf die ersten 7.000 US-Dollar, die des Bundesstaats, die Versicherung gegen Arbeitsunfälle und, je nach Zusage, Krankenversicherung und Altersvorsorge." },
    {
      art: "vergleich", ton: "papier", h2: "Drei Wege zur ersten Einstellung.", betont: 1,
      kopf: ["", "Personaldienst als Arbeitgeber", "Eigene US-Gesellschaft", "Freie Mitarbeit"],
      zeilen: [
        ["Wer ist Arbeitgeber?", "Der Dienst, Sie weisen an", "Ihre Gesellschaft", "Niemand, es ist ein Auftrag"],
        ["Geeignet für", "Eine oder zwei Stellen, Test im Markt", "Mehrere Stellen, eigenes Büro", "Abgegrenzte Projekte"],
        ["US-Gesellschaft nötig", "nein", "ja, mit Steuernummer", "nein"],
        ["Anmeldungen", "Beim Dienst", "Bund und Bundesstaat", "Keine als Arbeitgeber"],
        ["Laufende Kosten", "Aufschlag je Monat", "Lohnabrechnung und Versicherung", "Nur das Honorar"],
        ["Worauf wir achten", "Zulassung des Dienstes im Bundesstaat", "Alle Fristen ab dem ersten Tag", "Scheinselbständigkeit: Wer wie ein Angestellter arbeitet, ist oft einer"],
      ],
    },
    {
      art: "exponat", ton: "nacht", form: "stapel", bild: "mappe", h2: "Die Personalmappe, bevor jemand anfängt.",
      lead: "Vier Unterlagen, die vor dem ersten Arbeitstag fertig sind. Wir stellen sie mit dem Personaldienst zusammen.",
      vermerk: "Muster mit erfundener Person und erfundenen Beträgen.",
      punkte: [
        { titel: "Das Stellenprofil für den US-Markt", text: "Ein deutscher Stellentitel sagt drüben wenig. Wir beschreiben Aufgabe, Gehaltsspanne und Ort so, wie sie dort gelesen werden.", blatt: { titel: "Regional Sales Manager", unter: "Standort Miami, Reisen im Südosten", teile: [{ t: "tabelle", z: [["Grundgehalt", "92.000 US-$"], ["Zielbonus", "18.000 US-$"], ["Berichtet an", "Vertrieb, Stuttgart"], ["Beginn", "4. Januar"]] }, { t: "zwischen", s: "Aufgaben im ersten Halbjahr" }, { t: "liste", z: ["Zwölf Fachhändler besuchen", "Zwei Rahmenverträge vorbereiten", "Messestand in Chicago betreuen"] }, { t: "text", s: "Vergleichbare Stellen im Raum Miami liegen zwischen 84.000 und 101.000 US-$." }] } },
        { titel: "Das Angebotsschreiben", text: "Der „offer letter“ ist kürzer als ein deutscher Arbeitsvertrag, umso genauer muss jeder Satz sitzen. Wir stellen die Eckpunkte zusammen, ein US-Anwalt gibt den Wortlaut frei.", blatt: { titel: "Angebotsschreiben, Eckpunkte", unter: "Zur Freigabe durch den US-Anwalt", teile: [{ t: "haken", z: [["Gehalt und Auszahlungstage", true], ["Beendigung nach dem Recht von Florida", true], ["Krankenversicherung ab dem ersten Monat", true], ["Vertraulichkeit und Erfindungen", true], ["Wettbewerbsklausel", false]] }, { t: "text", s: "Offen: Wettbewerbsklauseln gelten je Bundesstaat unterschiedlich. Den Wortlaut gibt der Anwalt frei." }] } },
        { titel: "Die ersten dreißig Tage", text: "Auszug aus Ihrem Fristenkalender für drei Monate: was am ersten Tag, in der ersten Woche und bis Monatsende erledigt sein muss.", blatt: { titel: "Vom ersten Arbeitstag an", unter: "Fristen des Bundes und Lohnlauf", teile: [{ t: "plan", spalten: ["Tag 1", "Tag 4", "W. 2", "W. 3", "W. 4"], z: [["Formular I-9, Teil eins", 1, 1], ["Formular I-9, Teil zwei", 1, 2], ["Formular W-4 (Steuer)", 1, 1], ["Meldung an den Staat", 1, 4], ["Lohn alle zwei Wochen", 3, 3]] }, { t: "text", s: "Der Arbeitgeber oder ein Beauftragter prüft die Ausweise und bewahrt das Formular auf. Eingereicht wird es nur auf Verlangen." }] } },
        { titel: "Die Kosten im Jahresverlauf", text: "Die Arbeitslosenversicherung fällt nur auf die ersten 7.000 US-$ im Kalenderjahr an, hier also im Januar. Bei hohen Gehältern endet im Lauf des Jahres auch der Beitrag zu Social Security.", blatt: { titel: "Arbeitgeberkosten je Monat", unter: "Gehalt 92.000 US-$, Florida, ohne Bonus", teile: [{ t: "balken", z: [["Januar", 100, "9.123"], ["Februar bis Dezember", 97, "je 8.892"]] }, { t: "tabelle", kopf: ["Posten", "US-$ im Jahr"], z: [["Gehalt", "92.000"], ["Social Security, Medicare", "7.038"], ["Arbeitslosenversicherung", "231"], ["Krankenversicherung", "7.200"], ["Unfallversicherung", "460"], ["Summe", "106.929"]] }] } },
      ],
    },
    {
      art: "weg", ton: "papier", form: "linie", h2: "Vom Entschluss zum ersten Arbeitstag.",
      schritte: [
        { titel: "Stelle klären", zeit: "Woche eins", text: "Sie nennen Aufgabe, Bundesstaat und Gehaltsrahmen, wir schreiben daraus das Stellenprofil. Vom Bundesstaat hängen Abgaben und Versicherung ab." },
        { titel: "Weg festlegen", zeit: "Woche zwei", text: "Personaldienst oder eigene Gesellschaft. Wir holen Angebote zugelassener Dienste ein und stellen sie nebeneinander." },
        { titel: "Anmelden und auswählen", zeit: "Woche drei bis fünf", text: "Lohnkonto beim Bundesstaat, Unfallversicherung, Abrechnung; mit einem Personaldienst entfällt davon das meiste. In denselben Wochen führen Sie die Bewerbungsgespräche und wählen die Person aus." },
        { titel: "Angebot versenden", zeit: "Woche sechs", text: "Ein US-Anwalt gibt das Schreiben frei. Sie unterzeichnen, die Bewerberin oder der Bewerber sagt zu." },
        { titel: "Erster Tag", zeit: "Danach", text: "Formulare, Zugänge, Ansprechpartner. Nach dem ersten Lohnlauf prüfen wir die Abrechnung einmal mit Ihnen." },
      ],
    },
    { art: "bildband", bild: "stadt", film: "stadt", alt: "Straßenschlucht zwischen Glasfassaden, am Ende das Meer.", satz: "Wenn US-Kunden anrufen, ist bei Ihnen Feierabend.", zeile: "Zwölf Uhr in Miami ist achtzehn Uhr in Frankfurt. Eine Person in den USA ist den ganzen Arbeitstag für Ihre Kunden erreichbar." },
    {
      art: "rollen", ton: "tiefe", h2: "Die Person wählen Sie aus.", lead: "Lohnabrechnung, Arbeitsrecht und Versicherung liegen bei Anbietern mit Zulassung im jeweiligen Bundesstaat.", partner: "Personaldienst, US-Anwalt",
      aufgaben: [["Stelle, Gehaltsrahmen und Bundesstaat nennen", "sie"], ["Stellenprofil für den US-Markt schreiben", "fiaon"], ["Angebote der Personaldienste vergleichen", "fiaon"], ["Arbeitgeberkosten für das erste Jahr rechnen", "fiaon"], ["Beim Bundesstaat als Arbeitgeber anmelden", "partner", "Personaldienst"], ["Unfall- und Krankenversicherung einrichten", "partner", "Personaldienst"], ["Bewerbungsgespräche führen und Person auswählen", "sie"], ["Eckpunkte des Angebotsschreibens zusammenstellen", "fiaon"], ["Angebotsschreiben prüfen", "partner", "US-Anwalt"], ["Lohn berechnen und Abgaben abführen", "partner", "Personaldienst"], ["Fristenkalender führen, die ersten drei Monate", "fiaon"], ["Arbeit anweisen und Ziele setzen", "sie"]],
    },
    {
      art: "umfang", h2: "Unsere Arbeit für eine Einstellung.",
      text: "Weitere Stellen im selben Bundesstaat verursachen weniger Arbeit. Das berücksichtigen wir in unserem Angebot an Sie.",
      enthalten: ["Stellenprofil auf Englisch", "Kostenrechnung für das erste Jahr", "Vergleich zugelassener Personaldienste", "Eckpunkte des Angebotsschreibens, zur Freigabe durch den US-Anwalt", "Fristenkalender für drei Monate", "Durchsicht der ersten Lohnabrechnung"],
      nicht: ["Gehalt, Abgaben und Versicherungen", "Gebühren des Personaldienstes", "Honorar des US-Anwalts", "Suche nach Bewerbern, dafür eine Personalvermittlung", "Visum für entsandte Mitarbeiter"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Klare Grenzen.",
      punkte: [
        { titel: "Wir sind kein Personaldienst", text: "Arbeitgeber ist der zugelassene Dienst oder Ihre Gesellschaft. Wir koordinieren und achten auf die Reihenfolge." },
        { titel: "Arbeitsrecht bleibt beim Anwalt", text: "Kündigung, Diskriminierungsschutz, Überstunden: Dafür hat jeder Bundesstaat eigenes Recht. Ihre Fragen beantwortet ein US-Anwalt." },
        { titel: "Keine Umwege um Abgaben", text: "Wer wie ein Angestellter arbeitet, wird als Angestellter geführt. Anders lautende Wünsche setzen wir nicht um." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen vor der ersten Einstellung.",
      fragen: [
        { f: "Können wir ohne US-Gesellschaft einstellen?", a: "Ja, über einen Personaldienst, der als Arbeitgeber auftritt. Er meldet an, rechnet ab und führt die Abgaben ab. Für ein oder zwei Stellen ist das oft der ruhigere Weg." },
        { f: "Müssen wir eine Krankenversicherung zahlen?", a: "Kleine Arbeitgeber sind nach Bundesrecht nicht dazu verpflichtet. In vielen Berufen wird sie erwartet, und ohne sie finden Sie schwerer jemanden. Rechnen Sie den Beitrag von Beginn an ein." },
        { f: "Was gilt, wenn die Person in einem anderen Staat wohnt?", a: "Entscheidend ist in der Regel, wo gearbeitet wird. Eine Person im Homeoffice in Texas löst Anmeldungen in Texas aus, auch wenn Ihre Gesellschaft in Florida sitzt." },
        { f: "Können wir jemanden aus Europa entsenden?", a: "Möglich, mit passendem Visum. Das klärt ein US-Einwanderungsanwalt. Planen Sie dafür deutlich mehr Zeit ein als für eine Einstellung vor Ort." },
        { f: "Wie endet ein Arbeitsverhältnis?", a: "Häufig ohne gesetzliche Frist, aber nie ohne Regeln. Der letzte Lohn ist in manchen Staaten am selben Tag fällig. Sprechen Sie vor jeder Kündigung mit einem US-Anwalt." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "fahrplan-usa", "us-pflichten"],
  schluss: { h2: "Welche Stelle möchten Sie besetzen?", text: "Nennen Sie uns Aufgabe und Bundesstaat. Im Gespräch rechnen wir die Kosten durch und vergleichen die drei Wege.", bild: "miami" },
  quellen: [
    { titel: "Social Security Administration, Contribution and Benefit Base 2027", url: "https://www.ssa.gov/oact/cola/cbb.html" },
    { titel: "Internal Revenue Service, Topic 759, Form 940", url: "https://www.irs.gov/taxtopics/tc759" },
    { titel: "Florida Department of Revenue, Reemployment Tax", url: "https://floridarevenue.com/taxes/taxesfees/Pages/rt_rate.aspx" },
    { titel: "Florida Division of Workers’ Compensation, Coverage Requirements", url: "https://www.myfloridacfo.com/division/wc/employer/coverage-requirements" },
    { titel: "USCIS, Formular I-9, Teil zwei", url: "https://www.uscis.gov/i-9-central/completing-form-i-9/completing-section-2-employer-review-and-attestation" },
    { titel: "Administration for Children and Families, New Hire Reporting; übrige Quellen abgerufen 23.12.2026", url: "https://acf.gov/css/employers/employer-responsibilities/new-hire-reporting" },
    { titel: "U.S. Department of Labor, Vacation Leave; abgerufen 28.12.2026", url: "https://www.dol.gov/general/topic/workhours/vacation_leave" },
  ],
};
export default s;
