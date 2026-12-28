import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "fuer-steuerberater",
  seo: {
    titel: "US-Vorhaben Ihrer Mandanten begleiten — FIAON Global",
    beschreibung: "Für Steuerberater und Anwälte: Ihr Mandant plant eine US-Gesellschaft. Wir ordnen Gründung, Fristen und Unterlagen, das Mandat bleibt bei Ihnen.",
  },
  held: {
    form: "weit", bild: "bibliothek", film: "bibliothek", alt: "Zweigeschossige Bibliothek in der Dämmerung, auf dem langen Tisch brennt eine einzelne Lampe.", lage: "50% 60%",
    h1: "Ihr Mandant", h1b: "will in die USA.",
    lead: "Und Sie sollen bis Freitag sagen, was das bedeutet. Gesellschaft, Anschrift, Fristen und Unterlagen in den USA übernehmen wir, das Steuermandat bleibt bei Ihnen.",
    werkzeug: { titel: "Aufgaben verteilen", zeile: "Vier Fälle, drei Schreibtische" },
  },
  abschnitte: [
    {
      art: "werkzeug", ton: "papier", h2: "Wer macht was?", lead: "Vier Fälle aus dem Alltag. Wählen Sie einen und sehen Sie, was auf Ihrem Schreibtisch landet, was auf unserem und was in den USA.",
      hinweis: "Allgemeine Übersicht, keine Auskunft zum Einzelfall. Die steuerliche und rechtliche Einordnung bleibt bei Ihnen und den Partnern vor Ort.",
      klartext: "Fall eins: Eine GmbH gründet eine Tochter in den USA. Fall zwei: Ein Einzelunternehmer gründet eine LLC. Fall drei: Ein Mandant stellt den ersten Mitarbeiter in den USA ein. Fall vier: Ein Mandant hat bereits eine LLC und keine Unterlagen dazu. Je Fall stehen die Aufgaben für Steuerberater, FIAON Global und US-Steuerberater fest, dazu die Unterlagen, die Sie von uns erhalten.",
    },
    { art: "satz", ton: "nacht", text: "Am schwierigsten sind die Fälle, in denen schon gegründet wurde. Online, an einem Sonntag, für neunundneunzig Dollar.", dazu: "Auch dann helfen wir: Wir stellen fest, was es gibt, was fehlt und bis wann es nachgeholt werden muss." },
    {
      art: "exponat", ton: "tiefe", form: "stapel", h2: "Was in Ihre Akte kommt.", lead: "Vier Unterlagen je Gesellschaft. Auf Deutsch zusammengefasst, das Original liegt bei.", vermerk: "Muster aus einem erfundenen Fall.",
      punkte: [
        { titel: "Das Stammblatt", text: "Alles, was Sie für die Anzeige beim Finanzamt und für Ihre Stammdaten brauchen, auf einer Seite.", blatt: { titel: "Stammblatt", unter: "Tochtergesellschaft in Delaware", teile: [{ t: "tabelle", z: [["Rechtsform", "LLC"], ["Eingetragen", "4. September 2026"], ["Beteiligung", "100 %"], ["Einlage", "25.000 US-$"], ["Steuernummer EIN", "liegt vor"], ["US-Einordnung", "bitte mit CPA klären"]] }, { t: "stempel", s: "Ein Punkt offen" }] } },
        { titel: "Die Eintragung", text: "Certificate of Formation und Operating Agreement, mit einer Lesehilfe je Abschnitt.", blatt: { titel: "Lesehilfe", unter: "Zum Operating Agreement", teile: [{ t: "liste", z: ["Abschnitt 2: Zweck der Gesellschaft", "Abschnitt 4: Einlagen", "Abschnitt 6: Ausschüttungen", "Abschnitt 9: Vertretung"] }, { t: "text", s: "Abschnitt 6 kann für die Einordnung im Inland wichtig sein. Bitte ansehen." }] } },
        { titel: "Der Fristenplan", text: "Bundesstaat und Bundessteuerbehörde in einem Kalender. Stimmt Ihr Mandant zu, gehen die Erinnerungen auch an Sie.", blatt: { titel: "Fristen 2027", unter: "Delaware, eingetragen im September 2026", teile: [{ t: "tabelle", z: [["15. April", "Form 5472 mit Form 1120"], ["1. Juni", "Jahressteuer für 2026"], ["Vor Ablauf", "Registered Agent"]] }, { t: "text", s: "Verlängerung bis zum 15. Oktober mit Form 7004, spätestens am 15. April." }] } },
        { titel: "Die Zahlen", text: "Einlagen, Entnahmen und Verrechnungen des Jahres, vorbereitet für den US-Kollegen und für Ihren Abschluss.", blatt: { titel: "Vorgänge mit der Mutter", unter: "September bis Dezember", teile: [{ t: "tabelle", kopf: ["Vorgang", "US-$"], z: [["Einlage", "25.000"], ["Lizenz an die Mutter", "4.800"], ["Gründungskosten, ausgelegt", "3.100"], ["Summe", "32.900"]] }, { t: "text", s: "Für jeden Vorgang liegt ein Beleg bei." }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "paar", auge: "Die Zusammenarbeit", h2: "Worauf Sie sich verlassen können.",
      punkte: [
        { titel: "Wir werben Ihnen niemanden ab.", text: "Laufende Buchführung, Abschlüsse und Erklärungen bieten wir nicht an. Fragt Ihr Mandant danach, verweisen wir auf Sie." },
        { titel: "Wir schreiben auf, was Sie brauchen.", text: "Sie nennen uns einmal, wie Sie Unterlagen möchten: Dateiname, Sprache, Termin. Danach kommen sie so." },
        { titel: "Zwischen uns fließt kein Geld.", text: "Wenn Sie uns einen Mandanten nennen, zahlen wir dafür nichts und verlangen nichts. So bleibt Ihr Urteil unabhängig." },
        { titel: "Vertraulich, auch Ihnen gegenüber.", text: "Wir sprechen mit Ihnen über einen Fall, sobald Ihr Mandant uns das schriftlich erlaubt hat. Vorher nur allgemein." },
      ],
    },
    {
      art: "text", ton: "papier", h2: "Was der Beruf vorgibt.",
      absaetze: [
        "Steuerberater üben ihren Beruf unabhängig, eigenverantwortlich, gewissenhaft und verschwiegen aus. Teile der Gebühren oder andere Vorteile für die Vermittlung von Aufträgen sind unzulässig. Für Rechtsanwälte gilt Vergleichbares, mit wenigen geregelten Ausnahmen.",
        "Darum ist unsere Zusammenarbeit schlicht gehalten: Ihr Mandant beauftragt Sie, Ihr Mandant beauftragt uns. Dazwischen steht nur seine schriftliche Erlaubnis, dass wir miteinander reden dürfen.",
      ],
      seite: { titel: "Wer welchen Auftrag hat", punkte: ["Sie: Steuern und Recht im Inland", "FIAON Global: Gesellschaft, Fristen, Unterlagen", "US-Steuerberater (CPA): Meldungen in den USA"] },
    },
    {
      art: "weg", ton: "tiefe", form: "linie", h2: "Vom Anruf Ihres Mandanten zur Akte.",
      schritte: [
        { titel: "Sie rufen an", zeit: "Tag eins", text: "Fünf Minuten genügen, noch ohne Namen. Worum geht es, und was ist schon geklärt?" },
        { titel: "Wir sprechen zu dritt", zeit: "Erste Woche", text: "Sie, Ihr Mandant und wir, sobald er es schriftlich erlaubt hat. Sie sagen, was steuerlich zuerst geklärt sein muss." },
        { titel: "Sie geben frei", zeit: "Ihr Takt", text: "Vor Ihrem Ja melden wir nichts an. Dauert Ihre Prüfung drei Wochen, warten wir drei Wochen." },
        { titel: "Wir richten ein", zeit: "Danach", text: "Eintragung, Anschrift, Steuernummer. Sie erhalten jede Urkunde zeitgleich mit Ihrem Mandanten." },
        { titel: "Wir halten nach", zeit: "Jedes Jahr", text: "Vor jeder US-Frist eine Erinnerung, nach jeder Meldung ein Beleg für Ihre Akte." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Bevor Sie uns einbinden.",
      fragen: [
        { f: "Übernehmen Sie die steuerliche Einordnung der LLC?", a: "Nein, das bleibt bei Ihnen. Ob eine LLC im Inland als Kapital- oder Personengesellschaft gilt, hängt von ihrer Ausgestaltung ab. Wir liefern den Vertragstext und beantworten Fragen zum Ablauf in den USA." },
        { f: "Mit welchem US-Steuerberater arbeiten Sie?", a: "Mit zugelassenen CPAs, die Ihr Mandant selbst beauftragt. Haben Sie einen eigenen Kontakt, arbeiten wir mit ihm." },
        { f: "Kann ich Sie auch ohne konkreten Fall anrufen?", a: "Ja. Eine allgemeine Frage zu Fristen oder Abläufen beantworten wir gern am Telefon, ohne dass daraus etwas folgen muss." },
        { f: "Mein Mandant hat schon eine LLC und Post von der IRS.", a: "Senden Sie uns das Schreiben mit seiner Erlaubnis. Wir stellen fest, welche Meldung fehlt, und stimmen mit Ihnen und dem US-Kollegen die Reihenfolge ab." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "us-pflichten", "us-gesellschaft-uebernehmen"],
  schluss: { h2: "Haben Sie gerade so einen Fall?", text: "Sprechen Sie mit uns, bevor der Mandant am Sonntag selbst gründet.", bild: "bibliothek" },
  quellen: [
    { titel: "§ 57 StBerG, Allgemeine Berufspflichten", url: "https://www.gesetze-im-internet.de/stberg/__57.html" },
    { titel: "§ 9 StBerG, Vergütung", url: "https://www.gesetze-im-internet.de/stberg/__9.html" },
    { titel: "§ 49b BRAO, Vergütung", url: "https://www.gesetze-im-internet.de/brao/__49b.html" },
    { titel: "Abgabenordnung, § 138: Anzeige von Auslandsbeteiligungen", url: "https://www.gesetze-im-internet.de/ao_1977/__138.html" },
    { titel: "IRS, Anleitung zu Form 5472", url: "https://www.irs.gov/instructions/i5472" },
  ],
};
export default s;
