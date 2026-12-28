import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "us-marke",
  seo: {
    titel: "US-Marke anmelden: Klassen und Gebühren — FIAON Global",
    beschreibung: "Name und Logo beim US-Markenamt USPTO anmelden: Klassen bestimmen, Amtsgebühr berechnen, Anmeldung über einen Partner-Anwalt mit US-Zulassung.",
  },
  held: {
    form: "mitte", bild: "praegung", film: "praegung", alt: "Prägestempel aus Stahl drückt ein rundes Zeichen in dunkles Papier.", lage: "50% 45%", lageHandy: "16% 45%",
    h1: "Ihr Name,", h1b: "auch in Amerika geschützt.",
    lead: "Wir bestimmen mit Ihnen Zeichen und Klassen und stellen die Unterlagen zusammen. Beim US-Markenamt (USPTO) reicht ein Partner-Anwalt mit US-Zulassung die Anmeldung ein.",
    werkzeug: { titel: "Klassen bestimmen", zeile: "Mit Amtsgebühr je Klasse" },
  },
  abschnitte: [
    {
      art: "text", ton: "tiefe", h2: "Firma eingetragen, Marke noch nicht.",
      absaetze: [
        "Delaware prüft bei der Gründung nur, ob eine andere Firma im selben Staat genauso heißt. Ob in Texas längst jemand unter diesem Namen verkauft, prüft dort niemand.",
        "Das Recht am Namen folgt anderen Regeln. In den USA entsteht es schon durch Benutzung, örtlich begrenzt. Bundesweit wirkt es erst mit der Eintragung beim Markenamt USPTO.",
        "Deshalb gehört die Marke an den Anfang, bevor Sie Verpackungen drucken und Ware verschiffen.",
      ],
      seite: { titel: "Was sich schützen lässt", punkte: ["Der Name, unabhängig von Schrift und Farbe", "Das Logo in seiner gezeichneten Form", "Ein Slogan, wenn er auf Ihre Firma hinweist", "Jeweils nur für die benannten Waren und Dienste"] },
    },
    {
      art: "lagen", ton: "nacht", form: "streifen", auge: "Warum früh anmelden", h2: "Wenn die Marke fehlt.",
      punkte: [
        { titel: "Der Händler fragt nach", text: "Bevor die Ware ins Regal kommt, will die Einkaufsabteilung wissen, wem der Name gehört. Mit der Registernummer des USPTO ist die Frage beantwortet.", bild: "regal" },
        { titel: "Der Marktplatz sperrt", text: "Ein anderer meldet Ihren Namen als seinen. Ohne Eintragung führen Sie den Streit aus der schwächeren Position.", bild: "pakete" },
        { titel: "Der Investor prüft", text: "In der Unternehmensprüfung steht die Marke auf der Liste der Vermögenswerte. Gehört sie noch dem Gründer selbst, ist das ein offener Punkt.", bild: "saal" },
        { titel: "Die Verpackung ist gedruckt", text: "Dann schreibt eine Firma aus Ohio, dass ihr der Name gehört. Etiketten, Fotos und Domain müssen neu gemacht werden, auf Ihre Kosten.", bild: "druck" },
      ],
    },
    {
      art: "werkzeug", ton: "tiefe", h2: "Ihre Klassen, Ihre Amtsgebühr.", lead: "Das USPTO teilt Waren und Dienste in 45 Klassen ein und berechnet seine Gebühr je Klasse. Wählen Sie ein Beispiel oder tippen Sie die Klassen selbst an.",
      hinweis: "Gebühren des USPTO für elektronische Anmeldungen, Stand 23. Dezember 2026. Honorare für Anwalt und FIAON kommen hinzu. Die endgültigen Klassen bestimmt der Anwalt.",
      klartext: "Der Klassen-Rechner zeigt die 45 Klassen des internationalen Verzeichnisses. Das USPTO verlangt 350 US-$ je Klasse. Hinzu kommen je Klasse 200 US-$, wenn Waren oder Dienste frei beschrieben statt aus dem amtlichen Verzeichnis gewählt werden, und 150 US-$ für den Nachweis der Benutzung, wenn die Marke bei der Anmeldung erst geplant ist. Für den Erhalt fallen zwischen dem fünften und sechsten Jahr 325 US-$ je Klasse an, zwischen dem neunten und zehnten Jahr 650 US-$ je Klasse.",
    },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Die Anmeldung auf fünf Blättern.",
      lead: "Bevor der Anwalt einreicht, liegt alles vor, was das Amt fragt. Sie sehen jedes Blatt und geben es frei.",
      vermerk: "Musterblätter mit erfundener Marke. Gebühren nach USPTO, Stand Dezember 2026.",
      punkte: [
        { titel: "Erste Durchsicht", text: "Ähnliche Zeichen nach Klang, Bild und Bedeutung. Keine rechtliche Bewertung, aber ein klares Bild der Lage.", blatt: { titel: "Durchsicht im Register", unter: "Wortzeichen „Halmgold“, Klassen 30, 32 und 35", teile: [{ t: "tabelle", kopf: ["Gefunden", "Klasse", "Nähe"], z: [["Halm & Gold", "33", "Klang"], ["Goldhalm Foods", "30", "Bedeutung"], ["Halcyon Gold", "32", "gering"]] }, { t: "ampel", z: [["Identische Zeichen", "gruen"], ["Ähnlich, gleiche Klasse", "gelb"], ["Benutzung ohne Eintrag", "gelb"]] }, { t: "text", s: "„Goldhalm Foods“ bewertet der Anwalt. Davon hängt ab, ob die Anmeldung so eingereicht wird." }] } },
        { titel: "Klassen und Beschreibung", text: "Waren und Dienste in den Worten des Amts. Das erspart Rückfragen und Zuschläge.", blatt: { titel: "Waren und Dienste", unter: "Einträge aus dem amtlichen Verzeichnis (ID Manual)", teile: [{ t: "tabelle", kopf: ["Klasse", "Beschreibung"], z: [["30", "Granola"], ["32", "Fruit juices"], ["35", "On-line retail store services featuring granola"]] }, { t: "tabelle", z: [["Drei Klassen zu 350 US-$", "1.050 US-$"], ["Freie Beschreibung", "keine"]] }] } },
        { titel: "Grundlage der Anmeldung", text: "Benutzen Sie die Marke in den USA schon, oder planen Sie es? Davon hängt ab, was später nachzuweisen ist.", blatt: { titel: "Grundlage", unter: "Section 1(b), geplante Benutzung", teile: [{ t: "haken", z: [["Ernsthafte Absicht der Benutzung", true], ["Geschäftsplan für die USA liegt bei", true], ["Benutzung vor der Anmeldung", false]] }, { t: "zwischen", s: "Folge" }, { t: "text", s: "Nach der Zulassung ist die Benutzung binnen sechs Monaten zu belegen. Die Frist lässt sich gegen Gebühr verlängern." }] } },
        { titel: "Benutzungsnachweis", text: "Ein Foto der Ware, eine Seite des Shops: So sieht das Amt, dass die Marke im Handel ist.", blatt: { titel: "Specimen", unter: "Nachweis je Klasse", teile: [{ t: "tabelle", kopf: ["Klasse", "Beleg", "Datum"], z: [["30", "Verpackung im Regal", "2. Mai 2027"], ["32", "Etikett der Flasche", "2. Mai 2027"], ["35", "Shop mit Warenkorb", "9. Mai 2027"]] }, { t: "text", s: "Entwürfe und Bildmontagen erkennt das Amt nicht an. Gezeigt wird die Ware, wie sie verkauft wird." }] } },
        { titel: "Kalender der Marke", text: "Eine Marke bleibt, solange sie benutzt und verlängert wird. Die Termine liegen Jahre auseinander.", blatt: { titel: "Erhalt der Eintragung", unter: "Beispiel: eingetragen im November 2027", teile: [{ t: "tabelle", kopf: ["Zeitraum", "Erklärung", "je Klasse"], z: [["2032 bis 2033", "Benutzung", "325 US-$"], ["2036 bis 2037", "Benutzung und Verlängerung", "650 US-$"], ["alle zehn Jahre", "Benutzung und Verlängerung", "650 US-$"]] }, { t: "stempel", s: "Vorgemerkt" }] } },
      ],
    },
    { art: "bildband", bild: "hafen", film: "hafen", alt: "Containerhafen aus der Luft, ein Schiff liegt an der Pier.", satz: "Auch der Zoll achtet auf Ihre Marke.", zeile: "Eine eingetragene Marke lässt sich bei der US-Zollbehörde CBP hinterlegen. Die Behörde kann Fälschungen dann an der Grenze anhalten." },
    {
      art: "vergleich", ton: "papier", h2: "Firma, Domain, Marke.", lead: "Drei Einträge, die sich leicht verwechseln lassen. Jeder schützt etwas anderes.", betont: 3,
      kopf: ["", "Firmenname", "Domain", "Eingetragene Marke"],
      zeilen: [
        ["Eingetragen bei", "Bundesstaat", "Registrar", "USPTO"],
        ["Gilt", "im jeweiligen Staat", "für genau diese Adresse", "in allen Bundesstaaten"],
        ["Verhindert", "einen gleichen Firmennamen im Register", "dieselbe Adresse", "verwechselbare Zeichen für ähnliche Waren und Dienste"],
        ["Bleibt bestehen", "solange die Gesellschaft geführt wird", "solange sie verlängert wird", "solange die Marke benutzt und verlängert wird"],
        ["Grundlage gegenüber", "Behörden und Vertragspartnern", "Besuchern", "Händlern, Marktplätzen, Zoll und Gerichten"],
      ],
    },
    {
      art: "weg", ton: "nacht", form: "leiter", h2: "Vom Zeichen zur Eintragung.",
      schritte: [
        { titel: "Zeichen festlegen", zeit: "Mit Ihnen", text: "Wort, Logo oder beides. Das Wort allein schützt breiter, das Logo hilft, wenn der Name nur die Ware beschreibt." },
        { titel: "Durchsicht und Klassen", zeit: "Vor der Anmeldung", text: "Wir sichten das Register und stellen Waren und Dienste zusammen. Der Partner-Anwalt bewertet die Funde und nennt Ihnen das Risiko." },
        { titel: "Anmeldung", zeit: "Tag der Priorität", text: "Der Anwalt reicht elektronisch ein. Von diesem Tag an gehen Sie späteren Anmeldern vor, sofern die Marke eingetragen wird." },
        { titel: "Prüfung durch das Amt", zeit: "Im Schnitt nach vier Monaten", text: "Ein Prüfer liest die Anmeldung. Hat er Einwände, bleiben drei Monate für die Antwort. Der Anwalt formuliert sie, Sie geben sie frei." },
        { titel: "Veröffentlichung", zeit: "Danach dreißig Tage", text: "Das Zeichen erscheint im Amtsblatt. In dieser Zeit können andere widersprechen." },
        { titel: "Eintragung", zeit: "Im Schnitt nach zehn Monaten", text: "Bei bereits benutzten Marken folgt die Urkunde. Bei geplanter Benutzung kommt vorher der Nachweis, dass die Ware verkauft wird." },
      ],
    },
    {
      art: "fakten", ton: "tiefe", h2: "Was das Amt verlangt.",
      punkte: [
        { wert: "350 US-$", label: "Grundgebühr je Klasse, fällig mit der Anmeldung", quelle: "USPTO, Trademark fee information, Dezember 2026", url: "https://www.uspto.gov/trademarks/trademark-fee-information" },
        { wert: "Anwalt", label: "mit US-Zulassung: Pflicht bei der direkten Anmeldung, wenn Sitz oder Wohnsitz außerhalb der USA liegt", quelle: "USPTO, Regel für ausländische Anmelder", url: "https://www.uspto.gov/trademarks/laws/trademark-rule-requires-foreign-applicants-and-registrants-have-us" },
        { wert: "Zehn", label: "Monate dauert es im Schnitt von der Anmeldung bis zum Abschluss des Verfahrens", quelle: "USPTO, Trademarks Dashboard, November 2026", url: "https://www.uspto.gov/trademarks/application-timeline" },
        { wert: "190 US-$", label: "je Klasse kostet die Hinterlegung der eingetragenen Marke beim Zoll", quelle: "U.S. Customs and Border Protection, e-Recordation", url: "https://www.cbp.gov/trade/priority-issues/ipr/protection" },
      ],
    },
    {
      art: "rollen", ton: "nacht", h2: "Vor dem Amt spricht der Anwalt.", partner: "Partner-Anwalt mit US-Zulassung",
      aufgaben: [["Namen, Logo, Waren und Dienste beschreiben", "sie"], ["Register auf ähnliche Zeichen durchsehen", "fiaon"], ["Funde rechtlich bewerten", "partner"], ["Waren und Dienste den Klassen zuordnen", "fiaon"], ["Klassen und Grundlage bestätigen", "partner"], ["Anmeldung freigeben und Gebühr bezahlen", "sie"], ["Beim USPTO einreichen und vertreten", "partner"], ["Einwände des Prüfers beantworten", "partner"], ["Nachweise der Benutzung sammeln", "fiaon"], ["Termine für Erhalt und Verlängerung führen", "fiaon"]],
    },
    {
      art: "umfang", h2: "Was zur Anmeldung gehört.",
      text: "Vor der Anmeldung erhalten Sie eine Aufstellung aller drei Positionen: unser Honorar, das des Anwalts und die Gebühr des USPTO.",
      enthalten: ["Durchsicht des Registers auf ähnliche Zeichen", "Zuordnung der Waren und Dienste zu Klassen", "Unterlagen für den Partner-Anwalt", "Begleitung während der Prüfung", "Termine für Benutzung und Verlängerung im Kalender"],
      nicht: ["Amtsgebühren des USPTO", "Honorar des Partner-Anwalts", "Streit mit Inhabern älterer Rechte", "Gestaltung des Logos"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Fragen zur US-Marke.",
      fragen: [
        { f: "Reicht meine deutsche oder europäische Marke?", a: "In den USA nicht. Sie kann aber die Grundlage der Anmeldung sein, und wer innerhalb von sechs Monaten nach der ersten Anmeldung in den USA nachzieht, behält in der Regel deren Datum. Der Anwalt prüft, welcher Weg passt." },
        { f: "Wem soll die Marke gehören, mir oder der LLC?", a: "Meist der Gesellschaft, die sie benutzt. Halten Sie mehrere Firmen, kann eine Holding die Marke halten und Lizenzen vergeben. Das legen Sie vor der Anmeldung fest, denn ein falscher Anmelder lässt sich später kaum berichtigen." },
        { f: "Brauche ich alle Klassen gleich am Anfang?", a: "Nein. Angemeldet wird, was Sie verkaufen oder ernsthaft planen. Kommen Waren hinzu, folgt eine weitere Anmeldung. Eine laufende lässt sich nicht nachträglich ausdehnen." },
        { f: "Wann darf ich das ® verwenden?", a: "Erst nach der Eintragung und nur für die eingetragenen Waren und Dienste. Vorher steht Ihnen das Zeichen ™ offen." },
        { f: "Ich habe Post mit einer Rechnung erhalten. Ist sie vom Amt?", a: "Anmeldungen sind öffentlich, und private Firmen verschicken daraufhin Schreiben, die amtlich aussehen. Das USPTO warnt selbst davor. Zeigen Sie uns die Post, bevor Sie etwas überweisen." },
      ],
    },
  ],
  verwandt: ["website-us-nummer", "us-firmengruendung", "investorenunterlagen"],
  schluss: { h2: "Nennen Sie uns den Namen.", text: "Bringen Sie Ihr Logo mit und erzählen Sie, was Sie verkaufen. Im Gespräch ordnen wir die Klassen ein und besprechen, was der Anwalt prüfen sollte.", bild: "praegung" },
  quellen: [
    { titel: "USPTO, Gebühren für Marken", url: "https://www.uspto.gov/trademarks/trademark-fee-information" },
    { titel: "USPTO, Grundlagen der Anmeldung und Priorität", url: "https://www.uspto.gov/trademarks/apply/basis" },
    { titel: "USPTO, Ablauf der Anmeldung", url: "https://www.uspto.gov/trademarks/basics/trademark-process" },
    { titel: "USPTO, Waren und Dienste", url: "https://www.uspto.gov/trademarks/basics/goods-and-services" },
    { titel: "USPTO, Erhalt der Eintragung", url: "https://www.uspto.gov/trademarks/maintain/keeping-your-registration-alive" },
    { titel: "USPTO, Suche nach ähnlichen Zeichen", url: "https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks" },
    { titel: "USPTO, Warnung vor irreführenden Schreiben", url: "https://www.uspto.gov/trademarks/protect/recognizing-common-scams" },
  ],
};
export default s;
