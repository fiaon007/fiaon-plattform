import type { FeldSeite } from "../typen";
import { hon } from "../honorare";

const s: FeldSeite = {
  slug: "mitarbeiter-usa",
  seo: {
    titel: "Mitarbeiter in den USA einstellen: Kosten — FIAON Global",
    beschreibung: "Mitarbeiter in den USA einstellen: Arbeitgeberkosten berechnen, Weg wählen, Fristen einhalten. Wir ordnen die erste Einstellung über zugelassene Dienste.",
  },
  held: {
    form: "spalte", bild: "loft", film: "loft", alt: "Backsteinbüro mit hohen Fenstern, dahinter die Skyline einer amerikanischen Stadt.", lage: "40% 50%",
    h1: "Der erste Kollege", h1b: "in Amerika.",
    lead: "Eine Einstellung in den USA verlangt Anmeldungen in zwei Ebenen, Fristen ab dem ersten Arbeitstag und eine Versicherung je Bundesstaat. Wir ordnen alles, bevor die Zusage hinausgeht.",
    werkzeug: { titel: "Kosten berechnen", zeile: "Gehalt, Abgaben, Versicherung" },
  },
  abschnitte: [
    { art: "werkzeug", ton: "nacht", h2: "Was eine Stelle wirklich kostet.", lead: "Das Gehalt ist der größte Teil, nicht der ganze. Bewegen Sie die Regler; die gesetzlichen Abgaben rechnen mit den Werten für 2027.", hinweis: "Sozialabgaben nach Social Security Administration und Internal Revenue Service, Florida nach Department of Revenue. Alles Übrige sind Annahmen, die Sie selbst einstellen.", klartext: "Arbeitgeber zahlen 2027 in den USA 6,2 % für Social Security auf Löhne zur Grenze von 192.300 US-Dollar und 1,45 % für Medicare auf den ganzen Lohn. Dazu kommen die Arbeitslosenversicherung des Bundes auf die ersten 7.000 US-Dollar, die des Bundesstaats, die Versicherung gegen Arbeitsunfälle und, je nach Zusage, Krankenversicherung und Altersvorsorge." },
    {
      art: "text", ton: "tiefe", h2: "Vieles ist freier. Manches ist strenger.",
      absaetze: [
        "In den meisten Bundesstaaten kann ein Arbeitsverhältnis von beiden Seiten ohne lange Frist beendet werden. Bezahlter Urlaub und Lohnfortzahlung stehen selten im Gesetz, sie stehen im Angebot. Wer gute Leute gewinnen will, regelt sie dort.",
        "Strenger ist die Dokumentation. Die Arbeitsberechtigung wird mit einem eigenen Formular geprüft, jede Einstellung dem Bundesstaat gemeldet, jede Überstunde nach festen Regeln vergütet. Fehler zeigen sich oft erst, wenn jemand das Unternehmen verlässt.",
      ],
      seite: { titel: "Steht im guten Angebot", punkte: ["Jahresgehalt und Auszahlung alle zwei Wochen", "Beitrag zur Krankenversicherung", "Bezahlte Urlaubstage", "Altersvorsorge mit Arbeitgeberanteil", "Ort der Arbeit, auch bei Tätigkeit von zu Hause"] },
    },
    {
      art: "vergleich", ton: "papier", h2: "Drei Wege zur ersten Einstellung.", betont: 1,
      kopf: ["", "Personaldienst als Arbeitgeber", "Eigene US-Gesellschaft", "Freie Mitarbeit"],
      zeilen: [
        ["Wer ist Arbeitgeber?", "Der Dienst, Sie weisen an", "Ihre Gesellschaft", "Niemand, es ist ein Auftrag"],
        ["Passt zu", "Einer oder zwei Stellen, Test im Markt", "Mehreren Stellen, eigenem Büro", "Abgegrenzten Projekten"],
        ["US-Gesellschaft nötig", "nein", "ja, mit Steuernummer", "nein"],
        ["Anmeldungen", "Beim Dienst", "Bund und Bundesstaat", "Keine als Arbeitgeber"],
        ["Laufende Kosten", "Aufschlag je Monat", "Lohnabrechnung und Versicherung", "Nur das Honorar"],
        ["Worauf wir achten", "Zulassung des Dienstes im Bundesstaat", "Alle Fristen ab dem ersten Tag", "Scheinselbständigkeit: Wer wie ein Angestellter arbeitet, ist oft einer"],
      ],
    },
    {
      art: "exponat", ton: "nacht", form: "stapel", bild: "loft", h2: "Die Personalmappe, bevor jemand anfängt.",
      lead: "Vier Unterlagen, die am ersten Arbeitstag fertig sein müssen. Wir stellen sie mit dem Personaldienst zusammen.",
      vermerk: "Muster mit erfundener Person und erfundenen Beträgen.",
      punkte: [
        { titel: "Das Stellenprofil für den US-Markt", text: "Ein deutscher Stellentitel sagt drüben wenig. Wir beschreiben Aufgabe, Gehaltsspanne und Ort so, wie sie dort gelesen werden.", blatt: { titel: "Regional Sales Manager", unter: "Standort Atlanta, Reisen im Südosten", teile: [{ t: "tabelle", z: [["Grundgehalt", "92.000 US-$"], ["Zielbonus", "18.000 US-$"], ["Berichtet an", "Vertrieb, Stuttgart"], ["Beginn", "1. April"]] }, { t: "zwischen", s: "Aufgaben im ersten Halbjahr" }, { t: "liste", z: ["Zwölf Fachhändler besuchen", "Zwei Rahmenverträge vorbereiten", "Messestand in Chicago betreuen"] }, { t: "text", s: "Vergleichbare Stellen im Raum Atlanta liegen zwischen 84.000 und 101.000 US-$." }] } },
        { titel: "Das Angebotsschreiben", text: "Der „offer letter“ ist kürzer als ein deutscher Arbeitsvertrag. Umso genauer muss jeder Satz sitzen.", blatt: { titel: "Angebotsschreiben, Eckpunkte", unter: "Zur Freigabe durch den US-Anwalt", teile: [{ t: "haken", z: [["Gehalt und Auszahlungstage", true], ["Beendigung nach dem Recht von Georgia", true], ["Krankenversicherung ab dem ersten Monat", true], ["Vertraulichkeit und Erfindungen", true], ["Wettbewerbsklausel", false]] }, { t: "text", s: "Offen: Wettbewerbsklauseln gelten je Bundesstaat unterschiedlich. Der Anwalt entscheidet über den Wortlaut." }] } },
        { titel: "Der Kalender der ersten dreißig Tage", text: "Was am ersten Tag, was in der ersten Woche und was bis Monatsende erledigt sein muss.", blatt: { titel: "Vom ersten Arbeitstag an", unter: "Fristen des Bundes", teile: [{ t: "plan", spalten: ["Tag 1", "Tag 4", "W. 2", "W. 3"], z: [["Formular I-9, Teil eins", 1, 1], ["Formular I-9, Teil zwei", 1, 2], ["Formular W-4", 1, 1], ["Meldung an den Staat", 1, 4], ["Erste Lohnabrechnung", 3, 1]] }, { t: "text", s: "Der Arbeitgeber prüft die Ausweise selbst und bewahrt das Formular auf. Eingereicht wird es nur auf Verlangen." }] } },
        { titel: "Die Kosten im Jahresverlauf", text: "Die Arbeitslosenversicherung fällt nur auf die ersten Dollar an, also im Januar. Bei hohen Gehältern endet später im Jahr auch Social Security.", blatt: { titel: "Arbeitgeberkosten je Monat", unter: "Gehalt 92.000 US-$, Florida, ohne Bonus", teile: [{ t: "kurve", p: [91, 89, 89, 89, 89, 89, 89, 89, 89, 89, 89, 89], von: "Januar", bis: "Dezember" }, { t: "tabelle", kopf: ["Posten", "US-$ im Jahr"], z: [["Gehalt", "92.000"], ["Social Security, Medicare", "7.038"], ["Arbeitslosenversicherung", "231"], ["Krankenversicherung", "7.200"], ["Unfallversicherung", "460"], ["Summe", "106.929"]] }] } },
      ],
    },
    {
      art: "fakten", ton: "tiefe", h2: "Vier Zahlen, an denen niemand vorbeikommt.",
      punkte: [
        { wert: "7,65 %", label: "vom Lohn zahlt der Arbeitgeber für Social Security und Medicare. Der größere Teil endet 2027 bei 192.300 US-$ Jahreslohn.", quelle: "Social Security Administration", url: "https://www.ssa.gov/oact/cola/cbb.html" },
        { wert: "7.000 $", label: "je Person und Jahr sind die Grundlage der Arbeitslosenversicherung des Bundes. Nach Anrechnung der Staatsabgabe bleiben in der Regel 0,6 %.", quelle: "Internal Revenue Service, Topic 759", url: "https://www.irs.gov/taxtopics/tc759" },
        { wert: "Drei", label: "Geschäftstage nach dem ersten Arbeitstag muss Teil zwei des Formulars I-9 ausgefüllt sein.", quelle: "U.S. Citizenship and Immigration Services", url: "https://www.uscis.gov/i-9-central/completing-form-i-9/completing-section-2-employer-review-and-attestation" },
        { wert: "Zwanzig", label: "Tage lässt das Bundesrecht höchstens für die Meldung einer Einstellung. Einige Staaten verlangen sie früher.", quelle: "Administration for Children and Families", url: "https://acf.gov/css/employers/employer-responsibilities/new-hire-reporting" },
      ],
    },
    {
      art: "weg", ton: "papier", form: "linie", h2: "Vom Entschluss zum ersten Arbeitstag.",
      schritte: [
        { titel: "Stelle klären", zeit: "Woche eins", text: "Aufgabe, Bundesstaat, Gehaltsrahmen. Der Bundesstaat bestimmt Abgaben und Versicherung, deshalb steht er am Anfang." },
        { titel: "Weg festlegen", zeit: "Woche zwei", text: "Personaldienst oder eigene Gesellschaft. Wir holen Angebote zugelassener Dienste ein und stellen sie nebeneinander." },
        { titel: "Anmelden", zeit: "Woche drei bis fünf", text: "Lohnkonto beim Bundesstaat, Unfallversicherung, Abrechnung. Beim Personaldienst entfällt dieser Schritt weitgehend." },
        { titel: "Angebot versenden", zeit: "Woche sechs", text: "Ein US-Anwalt gibt das Schreiben frei. Sie unterzeichnen, die Bewerberin oder der Bewerber sagt zu." },
        { titel: "Erster Tag", zeit: "Danach", text: "Formulare, Zugänge, Ansprechpartner. Nach dem ersten Lohnlauf prüfen wir die Abrechnung einmal mit Ihnen." },
      ],
    },
    { art: "bildband", bild: "stadt", film: "stadt", alt: "Straßenschlucht zwischen Glasfassaden, am Ende das Meer.", satz: "Wer drüben jemanden hat, wird drüben zurückgerufen.", zeile: "Eine Person in der richtigen Zeitzone verändert mehr als jede Anzeige." },
    {
      art: "lagen", ton: "nacht", form: "zeilen", h2: "Womit die erste Stelle beginnt.",
      punkte: [
        { titel: "Eine Person im Vertrieb.", text: "Sie kennt die Branche, wohnt in der Zielregion und arbeitet von zu Hause. Ein Büro kommt später.", bild: "stadt" },
        { titel: "Jemanden für den Service.", text: "Ihre Maschinen stehen in drei Staaten. Ein Techniker vor Ort spart jeden Flug und hält die Kunden.", bild: "halle" },
        { titel: "Die Leitung des Standorts.", text: "Sie verhandelt mit Vermietern, Lieferanten und Banken. Hier zählt Erfahrung mehr als das Gehalt.", bild: "saal" },
        { titel: "Einen Kollegen aus dem Stammhaus.", text: "Er bringt Wissen mit, braucht aber ein Visum. Den Antrag stellt ein Einwanderungsanwalt, wir planen seine Zeit ein.", bild: "flugsteig" },
      ],
    },
    {
      art: "rollen", ton: "papier", h2: "Eingestellt wird von Ihnen.", lead: "Lohnabrechnung, Arbeitsrecht und Versicherung liegen bei Anbietern mit Zulassung im jeweiligen Bundesstaat.", partner: "Personaldienst, US-Anwalt",
      aufgaben: [["Stelle, Gehaltsrahmen und Bundesstaat nennen", "sie"], ["Bewerbungsgespräche führen und auswählen", "sie"], ["Stellenprofil für den US-Markt schreiben", "fiaon"], ["Angebote der Personaldienste vergleichen", "fiaon"], ["Arbeitgeberkosten für das erste Jahr rechnen", "fiaon"], ["Angebotsschreiben prüfen", "partner"], ["Beim Bundesstaat als Arbeitgeber anmelden", "partner"], ["Unfall- und Krankenversicherung einrichten", "partner"], ["Lohn berechnen und Abgaben abführen", "partner"], ["Fristenkalender führen, die ersten drei Monate", "fiaon"], ["Arbeit anweisen und Ziele setzen", "sie"]],
    },
    {
      art: "honorar", h2: "Die Koordination je Einstellung.", betrag: hon("mitarbeiterUsa"), einheit: "einmalig, für eine Stelle in einem Bundesstaat",
      satz: "Weitere Stellen im selben Bundesstaat verursachen weniger Arbeit. Das berücksichtigen wir im Angebot.",
      enthalten: ["Stellenprofil auf Englisch", "Kostenrechnung für das erste Jahr", "Vergleich zugelassener Personaldienste", "Fristenkalender für drei Monate", "Durchsicht der ersten Lohnabrechnung"],
      nicht: ["Gehalt, Abgaben und Versicherungen", "Gebühren des Personaldienstes", "Honorar des US-Anwalts", "Suche nach Bewerbern", "Visum für entsandte Mitarbeiter"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Klare Grenzen.",
      punkte: [
        { titel: "Wir sind kein Personaldienst", text: "Arbeitgeber ist der zugelassene Dienst oder Ihre Gesellschaft. Wir koordinieren und achten auf die Reihenfolge." },
        { titel: "Arbeitsrecht bleibt beim Anwalt", text: "Kündigung, Diskriminierungsschutz, Überstunden: Dazu gibt es je Bundesstaat eigenes Recht, und eine falsche Zeile kann teuer werden." },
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
        { f: "Wie endet ein Arbeitsverhältnis?", a: "Häufig ohne gesetzliche Frist, aber nie ohne Regeln. Der letzte Lohn ist in manchen Staaten am selben Tag fällig. Vor jeder Kündigung spricht Ihr Anwalt mit." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "fahrplan-usa", "us-pflichten"],
  schluss: { h2: "Welche Stelle möchten Sie besetzen?", text: "Nennen Sie uns Aufgabe und Bundesstaat. Im Gespräch rechnen wir die Kosten durch und wählen den Weg.", bild: "miami" },
  quellen: [
    { titel: "Social Security Administration, Contribution and Benefit Base 2027", url: "https://www.ssa.gov/oact/cola/cbb.html" },
    { titel: "Internal Revenue Service, Topic 759, Form 940", url: "https://www.irs.gov/taxtopics/tc759" },
    { titel: "Florida Department of Revenue, Reemployment Tax", url: "https://floridarevenue.com/taxes/taxesfees/Pages/rt_rate.aspx" },
    { titel: "Florida Division of Workers’ Compensation, Coverage Requirements", url: "https://www.myfloridacfo.com/division/wc/employer/coverage-requirements" },
    { titel: "USCIS, Formular I-9, Teil zwei", url: "https://www.uscis.gov/i-9-central/completing-form-i-9/completing-section-2-employer-review-and-attestation" },
    { titel: "Administration for Children and Families, New Hire Reporting; alle abgerufen 23.12.2026", url: "https://acf.gov/css/employers/employer-responsibilities/new-hire-reporting" },
  ],
};
export default s;
