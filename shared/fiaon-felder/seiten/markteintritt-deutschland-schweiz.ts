import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "markteintritt-deutschland-schweiz",
  seo: {
    titel: "Markteintritt Deutschland und Schweiz — FIAON Global",
    beschreibung: "Markteintritt in Deutschland und der Schweiz für Unternehmen aus den USA und Großbritannien: Rechtsform, Register, Steuernummer, Personal und Vertrieb.",
  },
  held: {
    form: "weit", bild: "frankfurt", film: "frankfurt", alt: "Leere Büroetage in der blauen Stunde, hinter der Glasfront die Hochhäuser von Frankfurt am Main.", lage: "50% 50%", lageHandy: "70% 50%",
    h1: "Ihr Unternehmen,", h1b: "hier zu Hause.",
    lead: "Für Unternehmen aus den USA und Großbritannien, die in Deutschland oder der Schweiz verkaufen, einstellen und Rechnungen schreiben möchten. Wir ordnen den Weg vom Notartermin zum ersten Auftrag.",
    werkzeug: { titel: "Rechtsform vergleichen", zeile: "Nach Vorhaben, Land und Team" },
  },
  abschnitte: [
    {
      art: "text", ton: "papier", h2: "Hier läuft manches in anderer Reihenfolge.",
      absaetze: [
        "In Delaware steht eine Gesellschaft nach wenigen Tagen, und das Konto folgt. In Deutschland beginnt der Weg beim Notar, führt über ein Konto mit eingezahltem Kapital zum Handelsregister und von dort zum Finanzamt. Wer den Ablauf kennt, verliert keinen Monat.",
        "Dazu kommen Erwartungen, die niemand ausspricht. Firmenkunden sehen sich Umsatzsteuer-ID, Impressum und Anschrift an, bevor sie einen neuen Lieferanten anlegen. Manches davon ist Pflicht, manches Gewohnheit. Bewerber lesen den Arbeitsvertrag Satz für Satz.",
        "Wir übersetzen in beide Richtungen: Ihrem Team in Austin oder Manchester erklären wir, warum ein Schritt nötig ist, und den Stellen hier, wer Sie sind.",
      ],
      seite: { titel: "Was Geschäftspartner hier zuerst prüfen", punkte: ["Eintrag im Handelsregister", "Impressum und Datenschutzhinweis", "Umsatzsteuer-ID auf der Rechnung", "Ansprechpartner mit deutscher Telefonnummer", "Vertrag und Unterlagen auf Deutsch"] },
    },
    {
      art: "lagen", ton: "nacht", form: "paar", h2: "Für wen sich der Markteintritt lohnt.",
      punkte: [
        { titel: "Sie haben bereits Kunden hier.", text: "Aufträge kommen über das Internet oder von einer Messe. Jetzt verlangt der erste Konzern einen Lieferanten mit Sitz im Land." },
        { titel: "Sie möchten jemanden einstellen.", text: "Ein Vertriebsleiter in München oder Zürich braucht einen Arbeitgeber, der Lohnsteuer und Versicherungen hier abführt." },
        { titel: "Ihr Vertriebspartner genügt nicht mehr.", text: "Er hat den Markt geöffnet, kennt aber alle Kunden besser als Sie. Mit eigener Gesellschaft rücken Sie näher." },
        { titel: "Sie brauchen einen Standort in der EU.", text: "Seit dem Brexit gilt das besonders für britische Anbieter: Ware, Daten und Zulassungen verlangen oft eine Adresse in der Union." },
      ],
    },
    {
      art: "fakten", ton: "papier", h2: "Was hier vorgeschrieben ist.",
      punkte: [
        { wert: "Halb", label: "eingezahlt genügt zur Anmeldung einer deutschen GmbH: mindestens 12.500 € von 25.000 € Stammkapital.", quelle: "§§ 5 und 7 GmbHG", url: "https://www.gesetze-im-internet.de/gmbhg/BJNR004770892.html" },
        { wert: "Voll", label: "einbezahlt sein muss das Stammkapital einer Schweizer GmbH schon bei der Gründung, mindestens 20.000 CHF.", quelle: "KMU-Portal des Bundes", url: "https://www.kmu.admin.ch/de/gmbh-haftung-stammkapital-gruendung" },
        { wert: "Eine", label: "Person mit Wohnsitz in der Schweiz muss die Schweizer Gesellschaft vertreten können.", quelle: "Art. 814 und 718 Obligationenrecht", url: "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de" },
        { wert: "Weltweit", label: "zählt der Umsatz: Ab 100.000 CHF im Jahr werden ausländische Unternehmen mit Leistungen in der Schweiz in der Regel mehrwertsteuerpflichtig. Für bestimmte Dienstleistungen gelten Ausnahmen.", quelle: "Eidgenössische Steuerverwaltung", url: "https://www.estv.admin.ch/de/mwst-steuerpflicht-auslaendische-unternehmen" },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "Welche Form trägt Ihr Vorhaben?", lead: "Wählen Sie Land, Vorhaben und Größe des Teams. Der Vergleich ordnet die Möglichkeiten und nennt je einen Grund dafür und einen dagegen.", hinweis: "Der Vergleich zeigt die kaufmännische Seite, die Gewichtung ist unsere Einschätzung. Ihren Einzelfall klären Anwalt und Steuerberater vor Ort.", klartext: "Verglichen werden Handelsvertretung, Zweigniederlassung, deutsche GmbH sowie Schweizer GmbH und AG. Für erste Tests spricht die Vertretung, für ein festes Team und große Aufträge die eigene Gesellschaft. Eine deutsche GmbH verlangt 25.000 € Stammkapital, eine Schweizer GmbH 20.000 Franken, eine Schweizer AG 100.000 Franken." },
    {
      art: "exponat", ton: "nacht", form: "stapel", bild: "tisch", h2: "Der Eintrittsplan, Blatt für Blatt.",
      lead: "Zweisprachig, damit Ihr Stammhaus und Ihre Partner hier dieselbe Seite aufschlagen.",
      vermerk: "Musterblätter mit erfundener Firma und erfundenen Zahlen.",
      punkte: [
        { titel: "Die Entscheidung über die Rechtsform", text: "Drei Möglichkeiten nebeneinander, mit der Begründung, die Ihr Aufsichtsgremium lesen will.", blatt: { titel: "GmbH, Niederlassung oder Vertretung", unter: "Beispiel: Softwarehaus aus Austin, sechs Mitarbeiter geplant", teile: [{ t: "tabelle", kopf: ["", "GmbH", "Niederlassung", "Vertretung"], z: [["Stammhaus haftet", "nein", "ja", "ja"], ["Kapital", "25.000 €", "keines", "keines"], ["Notar", "ja", "ja", "nein"], ["Ruf bei Bewerbern", "stark", "mittel", "gering"], ["Laufender Aufwand", "höher", "mittel", "gering"]] }, { t: "zwischen", s: "Begründung" }, { t: "text", s: "Sechs Anstellungen und zwei Konzerne als Zielkunden sprechen für die GmbH. Eine Vertretung stellt für Sie niemanden ein." }, { t: "stempel", s: "Gewählt: GmbH" }] } },
        { titel: "Kosten der ersten zwölf Monate", text: "Was im ersten Jahr anfällt, Posten für Posten, für den Standort, den Sie wählen.", blatt: { titel: "Budget für das erste Jahr", unter: "Standort Frankfurt, in Euro", teile: [{ t: "balken", z: [["Personal", 100, "412.000"], ["Büro", 9, "38.000"], ["Notar, Anwalt", 3, "9.500"], ["Buchhaltung", 4, "14.400"], ["Vertrieb", 15, "61.000"]] }, { t: "zahl", w: "534.900 €", l: "Gesamtbedarf im ersten Jahr, ohne Stammkapital" }, { t: "text", s: "Personal macht mehr als drei Viertel aus. Jede Stelle ist einem Umsatzziel zugeordnet." }] } },
        { titel: "Die Landkarte der Ämter", text: "Welche Stelle wann an der Reihe ist und was sie sehen will.", blatt: { titel: "Von Stelle zu Stelle", unter: "Reihenfolge für eine GmbH", teile: [{ t: "plan", spalten: ["Jan", "Feb", "Mär", "Apr"], z: [["Apostille, Übersetzung", 1, 1], ["Notar und Konto", 2, 1], ["Handelsregister", 2, 2], ["Gewerbeamt", 3, 1], ["Finanzamt", 3, 2], ["Sozialversicherung", 4, 1]] }, { t: "text", s: "Bei einer ausländischen Muttergesellschaft fragt das Finanzamt oft nach. Mietvertrag und erster Kundenvertrag helfen." }] } },
        { titel: "Die ersten zwanzig Gespräche", text: "Nach Branche geordnet, jedes Unternehmen mit einem Anlass für das erste Gespräch.", blatt: { titel: "Zielkunden Rhein-Main", unter: "Auswahl nach Branche und Bedarf", teile: [{ t: "tabelle", kopf: ["Branche", "Betriebe", "Anlass"], z: [["Maschinenbau", "7", "Systemwechsel"], ["Logistik", "6", "neuer Standort"], ["Handel", "4", "US-Lieferant"], ["Verbände", "3", "Vortrag"]] }, { t: "haken", z: [["Anschreiben auf Deutsch", true], ["Gesprächsleitfaden", true], ["Termine der ersten Woche", false]] }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "klebend", h2: "Wie Ihr Unternehmen hier ankommt.", lead: "Am Beispiel einer deutschen GmbH mit einer Muttergesellschaft in den USA.",
      schritte: [
        { titel: "Vorhaben und Form", zeit: "Monat eins", text: "Wir klären mit Ihnen Ziel, Budget und Rechtsform und holen die Einschätzung von Anwalt und Steuerberater ein.", bild: "zettel" },
        { titel: "Unterlagen der Muttergesellschaft", zeit: "Monat eins", text: "Registerauszug, Vollmacht und ein Nachweis, wer für die Firma unterzeichnen darf, jeweils mit Apostille (der internationalen Beglaubigung) und Übersetzung. Auf diese Papiere warten alle weiteren Schritte, deshalb stehen sie am Anfang.", bild: "siegel" },
        { titel: "Notar und Kapital", zeit: "Monat zwei", text: "Der Notar beurkundet, das Konto der Gesellschaft in Gründung nimmt das Stammkapital auf. Ein Bevollmächtigter kann Sie vertreten.", bild: "praegung" },
        { titel: "Register und Ämter", zeit: "Monat drei", text: "Eintragung, Gewerbeanmeldung, Fragebogen des Finanzamts. Wir halten die Fristen und beantworten Rückfragen, soweit sie kaufmännisch sind.", bild: "archiv" },
        { titel: "Erster Auftrag", zeit: "Monat vier", text: "Rechnungsvorlage, Verträge auf Deutsch, Liste der ersten Gesprächspartner. Ab hier übernimmt Ihr Vertrieb.", bild: "empfang" },
      ],
    },
    { art: "bildband", bild: "zuerich", film: "zuerich", alt: "Zürich am frühen Morgen, der Fluss zwischen Kirchtürmen und Bergen.", lage: "50% 60%", satz: "Zwei Länder, zwei Rechtsordnungen.", zeile: "Die Schweiz gehört nicht zur EU. Wer in beiden Ländern beginnt, plant jedes für sich." },
    {
      art: "rollen", ton: "tiefe", h2: "Von drüben steuern, hier vertreten sein.", lead: "Notar, Anwalt und Steuerberater arbeiten mit eigener Zulassung und eigener Rechnung. Wir halten den Ablauf zusammen.", partner: "Notar, Anwalt, Steuerberater",
      aufgaben: [["Ziel, Budget und Zeitrahmen festlegen", "sie"], ["Rechtsformen kaufmännisch vergleichen", "fiaon"], ["Rechtsform rechtlich und steuerlich prüfen", "partner", "Anwalt, Steuerberater"], ["Unterlagen der Muttergesellschaft beschaffen", "sie"], ["Apostillen und Übersetzungen veranlassen", "fiaon"], ["Geschäftsführung ernennen", "sie"], ["Gesellschaftsvertrag entwerfen und beurkunden", "partner", "Anwalt, Notar"], ["Kontounterlagen vorbereiten", "fiaon"], ["Fragebogen des Finanzamts einreichen", "partner", "Steuerberater"], ["Zielkunden auswählen und Gespräche anbahnen", "fiaon"], ["Wöchentlicher Stand auf Deutsch und Englisch", "fiaon"]],
    },
    {
      art: "umfang", h2: "Der Eintrittsplan für ein Land.",
      text: "Planen Sie Deutschland und die Schweiz zugleich, vereinbaren wir den zweiten Teil vor Beginn schriftlich.",
      enthalten: ["Vergleich der Rechtsformen mit Begründung", "Zeitplan mit allen Stellen und Unterlagen", "Budget für zwölf Monate", "Auswahl von zwanzig Zielkunden", "Begleitung der Gründung bis zur Eintragung", "Berichte auf Deutsch und Englisch"],
      nicht: ["Gebühren von Notar, Register und Ämtern", "Honorare von Anwalt und Steuerberater", "Stammkapital", "Personalsuche und laufende Lohnabrechnung"],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "Was nicht zu unserer Arbeit gehört.",
      punkte: [
        { titel: "Keine Geschäftsführung auf dem Papier", text: "Wir stellen keine Person, die nur ihren Namen gibt. Wer Ihre Gesellschaft vertritt, arbeitet auch für sie." },
        { titel: "Aufenthalt und Arbeitserlaubnis", text: "Möchten Sie selbst herziehen, übernimmt diesen Teil ein Anwalt für Aufenthaltsrecht. Wir stimmen den Zeitplan mit ihm ab." },
        { titel: "Erlaubnispflichtige Branchen", text: "Finanzdienste, Arzneimittel, Arbeitnehmerüberlassung: Hier kommt die Genehmigung vor der Gründung." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Was Gründer aus dem Ausland wissen möchten.",
      fragen: [
        { f: "Muss ich zum Notar nach Deutschland reisen?", a: "In vielen Fällen nicht. Eine notariell beglaubigte Vollmacht mit Apostille genügt, damit ein Bevollmächtigter für Sie handelt. Was in Ihrem Fall geht, bestätigt der Notar vorab." },
        { f: "Kann meine US-Gesellschaft Alleingesellschafterin sein?", a: "Ja. Eine LLC oder Corporation kann alle Anteile an einer GmbH halten. Notar und Institut wollen dann die ganze Kette sehen, bis zur natürlichen Person am Ende." },
        { f: "Deutschland oder Schweiz?", a: "Deutschland, wenn Ihre Kunden in der EU sitzen. Die Schweiz, wenn dort Ihre Zielbranche liegt, etwa Pharma, Handel mit Rohstoffen oder Vermögensverwaltung. Beides geht, dann mit zwei Gesellschaften." },
        { f: "Wie lange dauert es bis zum ersten Mitarbeiter?", a: "Rechnen Sie bei einer GmbH mit drei bis vier Monaten, wenn die Unterlagen der Muttergesellschaft vorliegen. Dringende Einstellungen können bis dahin über einen zugelassenen Personaldienst laufen." },
        { f: "In welcher Sprache arbeiten wir zusammen?", a: "Auf Englisch oder Deutsch, wie Sie möchten. Verträge und Eingaben an deutsche Stellen entstehen auf Deutsch, dazu erhalten Sie eine englische Lesefassung." },
      ],
    },
  ],
  verwandt: ["gesellschaften-international", "geschaeftspartner-pruefen", "website-us-nummer"],
  schluss: { h2: "Welches Land kommt zuerst?", text: "Ein Gespräch auf Deutsch oder Englisch, dreißig Minuten. Danach wissen Sie, welche Rechtsform infrage kommt und was als Erstes zu tun ist.", bild: "frankfurt" },
  quellen: [
    { titel: "GmbH-Gesetz, §§ 5 und 7", url: "https://www.gesetze-im-internet.de/gmbhg/BJNR004770892.html" },
    { titel: "Handelsgesetzbuch, § 13e, Zweigniederlassungen ausländischer Kapitalgesellschaften", url: "https://www.gesetze-im-internet.de/hgb/__13e.html" },
    { titel: "Schweizer Obligationenrecht, Art. 621, 632, 718, 773, 814 und 931", url: "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de" },
    { titel: "Bundesgesetz über das Internationale Privatrecht, Art. 160", url: "https://www.fedlex.admin.ch/eli/cc/1988/1776_1776_1776/de" },
    { titel: "KMU-Portal des Bundes, GmbH", url: "https://www.kmu.admin.ch/de/gmbh-haftung-stammkapital-gruendung" },
    { titel: "KMU-Portal des Bundes, AG", url: "https://www.kmu.admin.ch/de/rechtsform-aktiengesellschaft-ag" },
    { titel: "Eidgenössische Steuerverwaltung, Steuerpflicht ausländischer Unternehmen; alle abgerufen 23.12.2026", url: "https://www.estv.admin.ch/de/mwst-steuerpflicht-auslaendische-unternehmen" },
  ],
};
export default s;
