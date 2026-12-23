import type { FeldSeite } from "../typen";
import { hon } from "../honorare";

const s: FeldSeite = {
  slug: "us-firmengruendung",
  seo: {
    titel: "US-Firma gründen: LLC, Staat, Unterlagen — FIAON Global",
    beschreibung: "US-Firma gründen ohne Reise und Wohnsitz: Bundesstaat wählen, LLC anmelden, Operating Agreement, EIN und Adresse. Ein Mandat, ein Ansprechpartner.",
  },
  handlung: "angebot",
  held: {
    form: "weit", bild: "ankunft", film: "ankunft", alt: "Dunkle See am frühen Morgen, am Horizont die Umrisse einer amerikanischen Küstenstadt.", lage: "60% 40%",
    h1: "Ihre Gesellschaft", h1b: "in den USA.",
    lead: "Sie wählen Bundesstaat und Namen. Wir melden Ihre LLC an, holen jede Unterlage ein und beantragen die Steuernummern. Die Gesellschaft gehört allein Ihnen.",
    werkzeug: { titel: "Bundesstaat bestimmen", zeile: "Drei Staaten, Vor- und Nachteile" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Eine US-Gesellschaft entsteht an einem Schalter, den man von Europa aus nicht sieht. Wir stehen davor, mit Ihren Unterlagen in der richtigen Reihenfolge.", dazu: "Kein Wohnsitz, kein Mindestkapital, kein Notartermin. Dafür Fristen, Formulare und eine Behörde in einer anderen Zeitzone." },
    { art: "werkzeug", ton: "tiefe", h2: "Delaware, Florida oder Wyoming.", lead: "Der Bundesstaat bestimmt Gebühren, Fristen und wie Banken Ihre Gesellschaft lesen. Drei Angaben genügen, um die Unterschiede zu sehen.", hinweis: "Gebühren der Staaten in US-Dollar, Stand Dezember 2026. Die Wahl treffen Sie; über den Honorarrechner gründen Sie in Delaware, Florida und Wyoming stimmen wir im Gespräch ab.", klartext: "Delaware: 110 $ Gründungsgebühr, 400 $ Annual Tax zum 1. Juni, mit Express in der Regel nach ein bis zwei Werktagen eingetragen, Banken und Investoren vertraut. Florida: 125 $ Gründungsgebühr, 138,75 $ Annual Report bis 1. Mai, Eintragung derzeit oft nach rund zwei Wochen, naheliegend für Geschäft in Florida. Wyoming: 100 $ Gründungsgebühr, mindestens 60 $ im Jahr, oft am selben Tag eingetragen, Gesellschafter stehen nicht im öffentlichen Register." },
    {
      art: "exponat", ton: "nacht", form: "stapel", bild: "tisch", h2: "Fünf Dokumente. Danach gibt es Ihre Gesellschaft.",
      lead: "Banken, Zahlungsdienste und Vertragspartner fragen in den USA nach denselben Papieren. Sie liegen in Ihrem Portal, sobald sie vorliegen.",
      vermerk: "Musterblätter mit erfundener Gesellschaft. Der Aufbau folgt den Unterlagen Ihres Mandats.",
      punkte: [
        { titel: "Die Gründungsurkunde", text: "Das Certificate of Formation, in Florida Articles of Organization genannt. Damit trägt der Staat Ihre Gesellschaft ein.", blatt: { titel: "Certificate of Formation", unter: "State of Delaware, Limited Liability Company", teile: [{ t: "tabelle", z: [["Name", "Example Harbor LLC"], ["Bundesstaat", "Delaware"], ["Registered Agent", "benannt"], ["Eingereicht", "12. Januar 2027"], ["Aktennummer", "0000000"]] }, { t: "text", s: "The name of the limited liability company is Example Harbor LLC." }, { t: "stempel", s: "Filed" }] } },
        { titel: "Das Operating Agreement", text: "Der Gesellschaftsvertrag: wer entscheidet, wem der Gewinn zusteht, was bei einem Austritt gilt. In der Regel verlangt ihn auch die Bank.", blatt: { titel: "Operating Agreement", unter: "Example Harbor LLC", teile: [{ t: "liste", z: ["Member: 100 % beim Inhaber", "Leitung: durch den Member", "Einlage: 10.000 US-$", "Entnahmen: nach Beschluss", "Haftung: beschränkt auf das Vermögen der Gesellschaft", "Auflösung: durch schriftlichen Beschluss"] }, { t: "text", s: "Elf Artikel, englisch, mit einer deutschen Lesefassung für Ihre Unterlagen." }] } },
        { titel: "Die Steuernummer EIN", text: "Die Kennnummer Ihrer Gesellschaft bei der US-Steuerbehörde. Ohne sie kein Geschäftskonto. Wir stellen den Antrag mit Form SS-4 und verfolgen ihn.", blatt: { titel: "Employer Identification Number", unter: "Internal Revenue Service", teile: [{ t: "zahl", w: "00-0000000", l: "EIN der Gesellschaft, Muster" }, { t: "haken", z: [["Form SS-4 vorbereitet", true], ["Vom Inhaber unterzeichnet", true], ["Eingereicht", true], ["Schreiben der Behörde eingegangen", true]] }] } },
        { titel: "Agent, Adresse, Telefon", text: "Jeder Bundesstaat verlangt eine Zustelladresse vor Ort, den Registered Agent. Dazu kommen Ihre US-Geschäftsadresse und eine US-Telefonnummer.", blatt: { titel: "Ihr US-Büro", unter: "Im ersten Jahr enthalten", teile: [{ t: "tabelle", z: [["Registered Agent", "aktiv"], ["US-Geschäftsadresse", "aktiv"], ["US-Telefonnummer", "+1 000 000 0000"], ["Posteingang", "2 Schreiben, gescannt"]] }, { t: "zwischen", s: "Zuletzt eingegangen" }, { t: "liste", z: ["Schreiben der Steuerbehörde", "Bestätigung des Bundesstaats"] }] } },
        { titel: "Der Pflichtenkalender", text: "Jede Frist des ersten Jahres mit Datum und Zuständigem. Wer ihn kennt, zahlt keine Verspätungsgebühren.", blatt: { titel: "Ihre Fristen im ersten Jahr", unter: "Gesellschaft in Delaware", teile: [{ t: "plan", spalten: ["I", "II", "III", "IV"], z: [["Gründung und EIN", 1, 1], ["US-Meldung", 2, 1], ["Annual Tax", 2, 1], ["Registered Agent", 4, 1]] }, { t: "tabelle", z: [["15. April", "Form 5472 mit Form 1120"], ["1. Juni", "Annual Tax, 400 $"]] }] } },
      ],
    },
    {
      art: "lagen", ton: "tiefe", form: "streifen", h2: "Wofür Unternehmer sie einsetzen.",
      punkte: [
        { titel: "Verkaufen in den USA", text: "Große US-Kunden schließen Verträge lieber mit einer US-Gesellschaft. Rechnungen in Dollar, Haftung in den USA, ein Ansprechpartner im selben Rechtsraum.", bild: "hafen" },
        { titel: "Online-Handel", text: "Marktplätze, Zahlungsdienste und Lagerpartner arbeiten mit einer US-Gesellschaft und EIN oft ohne Umwege zusammen.", bild: "schaufenster" },
        { titel: "Dienstleistung und Software", text: "Projekte und Lizenzen laufen über die Gesellschaft, getrennt vom europäischen Geschäft und seinen Risiken.", bild: "loft" },
        { titel: "Finanzierung aufnehmen", text: "Kapital, das eine US-Gesellschaft selbst aufnimmt, setzt eine geordnete Gründung und vollständige Unterlagen voraus.", bild: "stadt" },
        { titel: "Beteiligungen halten", text: "Anteile an US-Unternehmen lassen sich unter einem Dach bündeln, mit klaren Regeln im Operating Agreement.", bild: "delaware" },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "klebend", h2: "Von der Wahl des Namens bis zur Steuernummer.", lead: "Sie sehen jeden Stand in Ihrem Portal. Fragen beantwortet eine Person, die Ihr Vorhaben von Anfang an kennt.",
      schritte: [
        { titel: "Angebot und Vertrag", zeit: "Zu Beginn", text: "Sie fordern Ihr Angebot an, lesen den vollständigen Vertrag und unterzeichnen online. Wir beginnen nach Eingang Ihrer Zahlung.", bild: "mappe" },
        { titel: "Name und Reisepass", zeit: "Ihre Angaben", text: "Sie nennen drei Wunschnamen und laden Ihren Reisepass hoch. Wir sehen im Register des Staats nach, ob der erste Name frei ist.", bild: "eingang" },
        { titel: "Anmeldung beim Bundesstaat", zeit: "Beim Staat", text: "Wir reichen die Gründung über unsere Partner in den USA ein, Staatsgebühr enthalten. Delaware bietet einen Express an, Florida nicht.", bild: "delaware" },
        { titel: "Operating Agreement und Adresse", zeit: "Nach der Eintragung", text: "Sie erhalten Gesellschaftsvertrag, Registered Agent, US-Geschäftsadresse und Telefonnummer. Jede Unterlage kommt unterschriftsreif.", bild: "archiv" },
        { titel: "EIN und, bei Bedarf, ITIN", zeit: "Bei der Steuerbehörde", text: "Wir beantragen die Steuernummer der Gesellschaft. Ihre persönliche Steuernummer folgt nach unserem ITIN-Check, wenn Sie eine brauchen.", bild: "nacht" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Neben der GmbH betrachtet.", lead: "Beides lässt sich nebeneinander führen: die GmbH für Europa, die LLC für die USA.", betont: 2,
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
      art: "rollen", ton: "tiefe", h2: "Drei Unterschriften von Ihnen. Der Rest liegt bei uns.", partner: "Partner-Anwalt, US-Steuerberater",
      aufgaben: [["Bundesstaat und Namen wählen", "sie"], ["Reisepass hochladen", "sie"], ["Namen im Register nachsehen", "fiaon"], ["Gesellschaft anmelden, Staatsgebühr tragen", "fiaon"], ["Operating Agreement vorlegen", "fiaon"], ["Registered Agent, Adresse und Telefon einrichten", "fiaon"], ["Form SS-4 für die EIN einreichen", "fiaon"], ["Unterlagen unterzeichnen", "sie"], ["Rechtsfragen zur Gründung klären", "partner"], ["Erste jährliche US-Meldung abgeben", "partner"], ["Gesellschaft dem Finanzamt melden, mit Ihrem Steuerberater", "sie"], ["Fristen des ersten Jahres überwachen", "fiaon"]],
    },
    { art: "bildband", bild: "florida", film: "florida", alt: "Skyline einer Küstenstadt in Florida in der Dämmerung, Palmen am Ufer.", satz: "Eine Adresse, eine Nummer, ein Konto auf Ihren Namen.", zeile: "Das Kontoguthaben gehört Ihrer Gesellschaft. FIAON erhält keine Vollmacht darüber und erwirbt keine Anteile." },
    {
      art: "fakten", ton: "nacht", h2: "Amtliche Zahlen zur Einordnung.",
      punkte: [
        { wert: "15. April", label: "Frist für Form 5472 mit Form 1120, wenn das Geschäftsjahr das Kalenderjahr ist. Die Meldung ist auch ohne Umsatz fällig, sobald Geld zwischen Ihnen und der LLC fließt. Schon die Gründungskosten zählen.", quelle: "IRS, Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
        { wert: "25.000 $", label: "Strafe, wenn Form 5472 fehlt oder unvollständig ist. Deshalb steht die Frist in Ihrem Kalender.", quelle: "IRS, Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
        { wert: "0 $", label: "verlangt die US-Steuerbehörde für die Vergabe der EIN. Wer dafür eine Behördengebühr berechnet, führt sie nicht ab.", quelle: "IRS, Employer Identification Number", url: "https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number" },
      ],
    },
    {
      art: "honorar", h2: "Gründung und erstes Jahr in einem Betrag.", betrag: hon("gruendung"), einheit: "mit Vertragsschluss",
      satz: "Ihr persönliches Angebot nennt jeden Betrag, bevor Sie unterzeichnen. Alle Beträge sind Endpreise.",
      stufen: [
        { name: "Gründung und erstes Jahr", betrag: hon("gruendung"), text: "Fällig mit Vertragsschluss. Staatsgebühr, Registered Agent, Adresse und Telefon enthalten." },
        { name: "Erfolgshonorar", betrag: `mindestens ${hon("erfolgMin")}`, text: "Fällig mit der Eintragung. Es richtet sich nach dem Kapitalrahmen, den Sie wählen." },
        { name: "Jahresbetreuung", betrag: `${hon("jahr")} im Jahr`, text: "Ab dem zweiten Jahr auf Wunsch. Sie verlängert sich nicht von selbst." },
      ],
      enthalten: ["Anmeldung beim Bundesstaat mit Staatsgebühr", "Operating Agreement und Gründungsunterlagen", "Anträge für EIN und, nach dem ITIN-Check, ITIN", "Registered Agent, US-Geschäftsadresse und US-Telefonnummer", "Erste jährliche US-Meldung durch einen US-Steuerberater (CPA)", "Pflichtenkalender und erste Jahresmeldung beim Staat"],
      nicht: ["Gebühren und Zinsen der Herausgeber und Institute", "Steuern in den USA und im Wohnsitzland", "Fast-Track, auf Wunsch", "Eine zweite Registrierung in einem weiteren Bundesstaat"],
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
      art: "fragen", ton: "nacht", h2: "Häufige Fragen.",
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
  schluss: { h2: "Den Namen haben Sie vielleicht schon.", text: "Fordern Sie Ihr persönliches Angebot an. Darin stehen Bundesstaat, Leistungen, Honorar und der vollständige Vertrag.", bild: "ankunft" },
};
export default s;
