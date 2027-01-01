import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "us-firmengruendung",
  geaendert: "2027-01-01", // E-700: Titel, Hauptzeile, Einleitung und der Abschnitt „Als Deutscher“
  seo: {
    // E-700 (01.01.2027): die EINE Hauptseite für „Firma in den USA gründen“ (auch: firma gründen usa, firmengründung usa). Das Suchwort steht
    // vorn im Titel, in der Hauptzeile und im ersten Satz; die Seiten daneben verlinken mit genau diesem Wortlaut hierher (e530-a2.ts, ANKER).
    titel: "Firma in den USA gründen: LLC, Staat, EIN — FIAON Global",
    beschreibung: "Firma in den USA gründen, ohne Reise und ohne Wohnsitz: Bundesstaat wählen, LLC anmelden, Operating Agreement, EIN und Adresse. In einem Mandat.",
  },
  handlung: "angebot",
  held: {
    form: "weit", bild: "staatshaus", film: "staatshaus", alt: "Historisches Regierungsgebäude eines US-Bundesstaats aus rotem Backstein bei Sonnenaufgang, auf dem weißen Turm weht die Flagge.", lage: "60% 40%", lageHandy: "86% 40%",
    h1: "Ihre Firma", h1b: "in den USA gründen.",
    lead: "Eine Firma in den USA gründen Sie ohne Reise und ohne Wohnsitz. Sie wählen Bundesstaat und Namen; wir melden Ihre LLC an, holen jede Unterlage ein und beantragen die Steuernummern.",
    werkzeug: { titel: "Bundesstaat bestimmen", zeile: "Drei Staaten, Vor- und Nachteile" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Ihre US-Gesellschaft entsteht bei einer Behörde, die Sie nie betreten müssen. Wir reichen die Gründung dort für Sie ein, mit vollständigen Unterlagen.", dazu: "Kein Wohnsitz, kein Mindestkapital, kein Notartermin. Dafür Fristen, Formulare und Bürozeiten in einer anderen Zeitzone." },
    { art: "werkzeug", ton: "tiefe", h2: "Delaware, Florida oder Wyoming.", lead: "Der Bundesstaat bestimmt Gebühren und Fristen. Er prägt auch, wie Banken Ihre Gesellschaft einschätzen. Zwei Angaben genügen, um die Unterschiede zu sehen.", hinweis: "Gebühren der Staaten in US-Dollar, Stand Dezember 2026. Die Wahl treffen Sie: Auf Ihrer Prüfungsseite wählen Sie zwischen allen dreien.", klartext: "Delaware: 110 US-$ Gründungsgebühr, 400 US-$ Jahressteuer (Annual Tax) zum 1. Juni, mit Express in der Regel nach ein bis zwei Werktagen eingetragen, Banken und Investoren vertraut. Florida: 125 US-$ Gründungsgebühr, 138,75 US-$ Jahresbericht (Annual Report) bis 1. Mai, Eintragung derzeit oft nach rund zwei Wochen, naheliegend für Geschäft in Florida. Wyoming: 100 US-$ Gründungsgebühr, mindestens 60 US-$ im Jahr, oft am selben Tag eingetragen, Gesellschafter stehen nicht im öffentlichen Register." },
    {
      art: "exponat", ton: "nacht", form: "stapel", bild: "tisch", auge: "Die Gründungsakte", h2: "Die Unterlagen Ihrer neuen Gesellschaft.",
      lead: "Banken, Zahlungsdienste und Vertragspartner fragen in den USA nach denselben Papieren. Sie stehen in Ihrem Klientenbereich, sobald sie vorliegen.",
      vermerk: "Musterblätter mit erfundener Gesellschaft. Der Aufbau folgt den Unterlagen Ihres Mandats.",
      punkte: [
        { titel: "Die Gründungsurkunde", text: "Das Certificate of Formation, in Florida und Wyoming Articles of Organization genannt. Damit trägt der Staat Ihre Gesellschaft ein.", blatt: { titel: "Certificate of Formation", unter: "State of Delaware, Limited Liability Company", teile: [{ t: "tabelle", z: [["Name", "Example Harbor LLC"], ["Bundesstaat", "Delaware"], ["Registered Agent", "benannt"], ["Eingereicht", "12. Januar 2026"], ["Aktennummer", "0000000"]] }, { t: "text", s: "The name of the limited liability company is Example Harbor LLC." }, { t: "stempel", s: "Filed" }] } },
        { titel: "Das Operating Agreement", text: "Der Gesellschaftsvertrag: wer entscheidet, wem der Gewinn zusteht, was bei einem Austritt gilt. In der Regel verlangt ihn auch die Bank.", blatt: { titel: "Operating Agreement", unter: "Example Harbor LLC", teile: [{ t: "liste", z: ["Member: 100 % beim Inhaber", "Leitung: durch den Member", "Einlage: 10.000 US-$", "Entnahmen: nach Beschluss", "Haftung: beschränkt auf das Vermögen der Gesellschaft", "Auflösung: durch schriftlichen Beschluss"] }, { t: "text", s: "Zehn Artikel und eine Anlage, auf Englisch. Rechtsfragen dazu beantwortet der Partner-Anwalt." }] } },
        { titel: "Die Steuernummer EIN", text: "Die Kennnummer Ihrer Gesellschaft bei der US-Steuerbehörde. Ohne sie kein Geschäftskonto. Wir stellen den Antrag mit Form SS-4 und verfolgen ihn.", blatt: { titel: "Employer Identification Number", unter: "Internal Revenue Service", teile: [{ t: "zahl", w: "00-0000000", l: "EIN der Gesellschaft, Muster" }, { t: "haken", z: [["Form SS-4 vorbereitet", true], ["Vom Inhaber unterzeichnet", true], ["Eingereicht", true], ["Schreiben der Behörde eingegangen", true]] }] } },
        { titel: "Agent, Adresse, Telefon", text: "Jeder Bundesstaat verlangt eine Zustelladresse vor Ort, den Registered Agent. Dazu kommen Ihre US-Geschäftsadresse und eine US-Telefonnummer.", blatt: { titel: "Ihr US-Büro", unter: "Im ersten Jahr enthalten", teile: [{ t: "tabelle", z: [["Registered Agent", "aktiv"], ["US-Geschäftsadresse", "aktiv"], ["US-Telefonnummer", "+1 000 000 0000"], ["Posteingang", "2 Schreiben, gescannt"]] }, { t: "zwischen", s: "Zuletzt eingegangen" }, { t: "liste", z: ["Schreiben der Steuerbehörde", "Bestätigung des Bundesstaats"] }] } },
        { titel: "Der Pflichtenkalender", text: "Jede Frist mit Datum und Zuständigem. Wer sie einhält, zahlt keine Verspätungsgebühren.", blatt: { titel: "Ihre ersten Fristen", unter: "Delaware, gegründet am 12. Januar 2026", teile: [{ t: "tabelle", kopf: ["Termin", "Aufgabe", "Zuständig"], z: [["15. April 2027", "Form 5472 und 1120", "US-Steuerberater"], ["1. Juni 2027", "Jahressteuer", "FIAON"], ["mit Steuererklärung", "Beteiligung melden", "Sie"]] }, { t: "text", s: "Alle drei Termine betreffen das Jahr 2026. Form 5472 und Jahressteuer (400 US-$) fallen danach jedes Jahr an." }] } },
      ],
    },
    {
      art: "lagen", ton: "tiefe", form: "streifen", h2: "Wofür Unternehmer ihre US-Gesellschaft nutzen.",
      punkte: [
        { titel: "Verkaufen in den USA", text: "Große US-Kunden schließen Verträge lieber mit einer US-Gesellschaft. Rechnungen in Dollar, Haftung in den USA, ein Vertragspartner im selben Rechtsraum.", bild: "hafen" },
        { titel: "Online-Handel", text: "Marktplätze, Zahlungsdienste und Lagerpartner arbeiten mit einer US-Gesellschaft samt EIN oft ohne Umwege zusammen.", bild: "pakete" },
        { titel: "Dienstleistung und Software", text: "Projekte und Lizenzen laufen über die Gesellschaft, getrennt vom europäischen Geschäft und seinen Risiken.", bild: "loft" },
        { titel: "Finanzierung aufnehmen", text: "Kapital, das eine US-Gesellschaft selbst aufnimmt, setzt eine geordnete Gründung und vollständige Unterlagen voraus.", bild: "stadt" },
        { titel: "Beteiligungen halten", text: "Anteile an US-Unternehmen lassen sich unter einem Dach bündeln, mit klaren Regeln im Operating Agreement.", bild: "lift" },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "klebend", h2: "Vom Namen bis zur Steuernummer.", lead: "Sie sehen jeden Stand in Ihrem Klientenbereich. Fragen beantwortet eine Person, die Ihr Vorhaben von Anfang an kennt.",
      schritte: [
        { titel: "Prüfung und Vertrag", zeit: "Zu Beginn", text: "Sie starten Ihre Prüfung, lesen den vollständigen Vertrag und unterzeichnen online. Wir beginnen nach Eingang Ihrer Zahlung.", bild: "mappe" },
        { titel: "Name und Reisepass", zeit: "Ihre Angaben", text: "Sie nennen drei Wunschnamen und laden Ihren Reisepass hoch. Wir sehen im Register des Staats nach, ob der erste Name frei ist.", bild: "reisepass" },
        { titel: "Anmeldung beim Bundesstaat", zeit: "Beim Staat", text: "Wir reichen die Gründung über unsere Partner in den USA ein, Staatsgebühr enthalten. Delaware bietet einen Express an, Florida nicht.", bild: "schalter" },
        { titel: "Operating Agreement und Adresse", zeit: "Nach der Eintragung", text: "Sie erhalten Gesellschaftsvertrag, Registered Agent, US-Geschäftsadresse und Telefonnummer. Jede Unterlage kommt unterschriftsreif.", bild: "siegel" },
        { titel: "EIN und bei Bedarf ITIN", zeit: "Bei der Steuerbehörde", text: "Wir beantragen die Steuernummer der Gesellschaft. Ihre persönliche Steuernummer folgt nach unserem ITIN-Check, wenn Sie eine brauchen. Mit der EIN bereiten wir den Antrag für das Geschäftskonto vor.", bild: "archiv" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Die LLC neben der GmbH.", lead: "Beides lässt sich nebeneinander führen: die GmbH für Europa, die LLC für die USA.", betont: 2,
      kopf: ["", "Deutsche GmbH", "US-LLC"],
      zeilen: [
        ["Mindestkapital", "25.000 €", "keines"],
        ["Notar", "erforderlich", "nicht erforderlich"],
        ["Haftung", "Vermögen der Gesellschaft", "Vermögen der Gesellschaft"],
        ["Gesellschaftsvertrag", "Satzung, beurkundet", "Operating Agreement, frei gestaltbar"],
        ["Register", "Handelsregister mit Gesellschafterliste", "Register des Bundesstaats, je nach Staat ohne Gesellschafter"],
        ["Laufende Pflicht", "Jahresabschluss, Offenlegung", "Jahresmeldung beim Staat, Form 5472 bei der Steuerbehörde"],
        ["Steuern", "in Deutschland", "in der Regel dort, wo die Gesellschaft tatsächlich geführt wird"],
      ],
      fuss: "Die Grundzüge beider Formen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung.",
    },
    {
      // E-700: Suchwort „firma in usa gründen als deutscher“. Nur Tatsachen, die auf /business/aus-deutschland mit Quelle stehen; der Link führt dorthin.
      art: "text", ton: "nacht", auge: "Aus Deutschland", h2: "Als Deutscher eine Firma in den USA gründen.",
      absaetze: [
        "Als Deutscher gründen Sie Ihre US-Gesellschaft ohne Wohnsitz und ohne Staatsbürgerschaft in den USA. Gesellschafter sind Sie selbst oder Ihre deutsche Firma; eine Reise in die USA ist dafür nicht nötig.",
        "Zu Hause kommen drei Punkte hinzu. Leiten Sie die Gesellschaft von Deutschland aus, ist sie in der Regel hier steuerpflichtig. Die Beteiligung melden Sie dem Finanzamt mit Ihrer Steuererklärung. Und das Finanzamt ordnet Ihre LLC nach einem Typenvergleich ein, der vom Operating Agreement abhängt.",
      ],
      seite: { titel: "In Deutschland zu klären", punkte: ["Ort der Geschäftsleitung (§ 10 AO)", "Meldung der Beteiligung (§ 138 AO)", "Typenvergleich, bevor das Operating Agreement steht"] },
      mehr: { text: "US-Firma aus Deutschland: Steuern und Recht", ziel: "/business/aus-deutschland" },
    },
    {
      art: "rollen", ton: "tiefe", h2: "Vier Aufgaben für Sie. Den Rest organisieren wir.", partner: "Partner-Anwalt, US-Steuerberater",
      aufgaben: [["Bundesstaat und Namen wählen", "sie"], ["Reisepass hochladen", "sie"], ["Namen im Register nachsehen", "fiaon"], ["Gesellschaft anmelden, Staatsgebühr tragen", "fiaon"], ["Operating Agreement vorlegen", "fiaon"], ["Registered Agent, Adresse und Telefon einrichten", "fiaon"], ["Form SS-4 für die EIN einreichen", "fiaon"], ["Antrag für das Geschäftskonto vorbereiten", "fiaon"], ["Unterlagen und Kontoantrag unterzeichnen", "sie"], ["Rechtsfragen zur Gründung klären", "partner", "Partner-Anwalt"], ["Erste jährliche US-Meldung abgeben", "partner", "US-Steuerberater"], ["Gesellschaft dem Finanzamt melden, mit Ihrem Steuerberater", "sie"], ["Fristen des ersten Jahres überwachen", "fiaon"]],
    },
    { art: "bildband", bild: "florida", film: "florida", alt: "Skyline einer Küstenstadt in Florida in der Dämmerung, Palmen am Ufer.", satz: "Das Geschäftskonto läuft auf Ihre Gesellschaft.", zeile: "Wir bereiten den Antrag vor, Sie stellen ihn. FIAON erhält keine Vollmacht über das Konto und erwirbt keine Anteile." },
    {
      art: "fakten", ton: "nacht", h2: "Amtliche Zahlen zur Einordnung.",
      punkte: [
        { wert: "15. April", label: "Frist für Form 5472 mit Form 1120, wenn das Geschäftsjahr das Kalenderjahr ist. Die Meldung ist auch ohne Umsatz fällig, sobald Geld zwischen Ihnen und der LLC fließt. Schon die Gründungskosten zählen.", quelle: "IRS, Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
        { wert: "25.000\u00a0US-$", label: "Strafe, wenn Form 5472 fehlt oder unvollständig ist. Deshalb steht die Frist in Ihrem Kalender.", quelle: "IRS, Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
        { wert: "0 US-$", label: "verlangt die US-Steuerbehörde für die Vergabe der EIN. Wer dafür eine Behördengebühr berechnet, führt sie nicht ab.", quelle: "IRS, Employer Identification Number", url: "https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number" },
      ],
    },
    {
      art: "umfang", h2: "Gründung und erstes Jahr in einem Mandat.",
      text: "Ihre Prüfungsseite zeigt Leistungen, Honorar und den vollständigen Vertrag, bevor Sie unterzeichnen.",
      stufen: [{ name: "Gründung und erstes Jahr", text: "Staatsgebühr, Registered Agent, Adresse und Telefon sind enthalten." }, { name: "Jahresbetreuung", text: "Ab dem zweiten Jahr auf Wunsch. Sie verlängert sich nicht von selbst." }],
      enthalten: ["Anmeldung beim Bundesstaat mit Staatsgebühr", "Operating Agreement und Gründungsunterlagen", "Anträge für EIN und, nach dem ITIN-Check, ITIN", "Registered Agent, US-Geschäftsadresse und US-Telefonnummer", "Antrag auf ein Geschäftskonto, vollständig vorbereitet", "Erste jährliche US-Meldung durch einen US-Steuerberater (CPA)", "Pflichtenkalender und erste Jahresmeldung beim Staat"],
      nicht: ["Gebühren und Zinsen von Banken und Kartenanbietern", "Steuern in den USA und im Wohnsitzland", "Vorrangige Bearbeitung (Fast-Track), auf Wunsch", "Eine zweite Registrierung in einem weiteren Bundesstaat"],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "Was eine US-Gesellschaft nicht ändert.",
      punkte: [
        { titel: "Ihre Steuerpflicht", text: "Führen Sie die Gesellschaft von zu Hause, ist sie in der Regel dort steuerpflichtig. In Deutschland melden Sie die Gründung dem Finanzamt nach § 138 AO." },
        { titel: "Ihr Aufenthaltsrecht", text: "Eine LLC ist kein Visum. Wer in den USA für die eigene Gesellschaft arbeiten möchte, braucht einen passenden Status, etwa E-2." },
        { titel: "Ihre Geschäftsidee", text: "Das Mandat ist für Vorhaben mit tatsächlicher Tätigkeit gedacht. Ob es zu Ihrem passt, klären wir im Erstgespräch." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Fragen zur Gründung.",
      fragen: [
        { f: "Muss ich für die Gründung in die USA reisen?", a: "Nein, weder für die Gründung noch für die Steuernummer der Gesellschaft. Manche Banken nehmen Kontoanträge online entgegen, andere verlangen einen Termin vor Ort. Beides bereiten wir mit Ihnen vor." },
        { f: "Wie lange dauert die Eintragung?", a: "Das legt der Bundesstaat fest: Wyoming online in der Regel am selben Tag, Delaware mit Express in der Regel nach ein bis zwei Werktagen, Florida derzeit oft nach rund zwei Wochen. Die EIN folgt nach der Bearbeitungszeit der Steuerbehörde." },
        { f: "Was ist der Unterschied zwischen LLC und Corporation?", a: "Die LLC ist schlank und frei gestaltbar, sie passt zu Handel, Dienstleistung und Beteiligungen. Die Corporation hat Vorstand und Aktien und wird oft von Investoren erwartet. Unser Mandat sieht die LLC vor." },
        { f: "Kann ich den Bundesstaat später wechseln?", a: "Das ist möglich, aber aufwendig: Je nach Staat wird die Gesellschaft umgezogen oder neu gegründet. Deshalb steht die Wahl am Anfang, und wir sprechen sie mit Ihnen durch." },
        { f: "Ich habe schon eine LLC. Kann FIAON sie übernehmen?", a: "Ja. Wir prüfen ihren Zustand, holen Versäumtes nach und betreuen sie danach. Dafür gibt es eine eigene Leistung: „Bestehende US-Gesellschaft übernehmen“." },
        { f: "Stehe ich als Inhaber im öffentlichen Register?", a: "In Wyoming und Delaware nennt die Gründungsurkunde die Gesellschafter in der Regel nicht. Florida veröffentlicht die Personen, die die Gesellschaft leiten. Gegenüber Bank und Steuerbehörde weisen Sie sich in jedem Fall aus." },
      ],
    },
  ],
  verwandt: ["firmenkarten-kapital", "us-pflichten", "us-marke"],
  schluss: { h2: "Den Namen haben Sie vielleicht schon.", text: "Starten Sie Ihre Prüfung. Dort stehen Bundesstaat, Leistungen, Honorar und der vollständige Vertrag.", bild: "einfahrt" },
};
export default s;
