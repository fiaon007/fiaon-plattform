import type { FeldSeite } from "../typen";
import { hon } from "../honorare";

const s: FeldSeite = {
  slug: "firmenkarten-kapital",
  seo: {
    titel: "US-Finanzierung und Firmenkreditkarten — FIAON Global",
    beschreibung: "Finanzierung für Ihre US-Gesellschaft: Kapitalrahmen wählen, Anträge vollständig vorbereitet, Begleitung bis zum Angebot. Firmenkreditkarten auf Wunsch.",
  },
  handlung: "angebot",
  held: {
    form: "mitte", bild: "stadt", film: "stadt", alt: "Blick durch eine Straßenschlucht mit Hochhäusern auf das Meer, Morgenlicht.",
    h1: "Kapital für Ihre", h1b: "US-Gesellschaft.",
    lead: "Sie wählen den Rahmen, von 50.000 bis 1.000.000 US-Dollar. Wir bereiten jeden Antrag vollständig vor und begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung.",
    werkzeug: { titel: "Honorar berechnen", zeile: "Kapitalrahmen wählen, Betrag sehen" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Ein Institut liest keine Absichten. Es liest Unterlagen: ob sie vollständig sind, ob sie zusammenpassen und ob jemand Rückfragen beantwortet.", dazu: "Genau diese drei Dinge sind unser Teil der Arbeit." },
    { art: "werkzeug", ton: "tiefe", h2: "Ihr Rahmen, Ihr Honorar.", lead: "Der Kapitalrahmen ist das Ziel Ihres Mandats. Von ihm hängt das Erfolgshonorar ab; der Satz sinkt, je größer der Rahmen ist.", hinweis: "Umrechnung zum Kurs von 1,1165 US-Dollar je Euro. Ihr Angebot nennt den Betrag zum Tageskurs, auf volle zehn Euro gerundet.", klartext: "Das Erfolgshonorar staffelt sich nach dem gewählten Kapitalrahmen: 5 % auf die ersten 100.000 US-Dollar, 3 % auf den Teil darüber bis 250.000, 2 % bis 500.000 und 1,5 % darüber, mindestens 2.990 €. Fällig wird es mit der Eintragung Ihrer Gesellschaft." },
    {
      art: "weg", ton: "nacht", form: "leiter", h2: "Vier Stufen bis zum Angebot des Instituts.",
      schritte: [
        { titel: "Rahmen wählen", zeit: "Ihre Wahl", text: "Sie legen fest, wie viel Ihre Gesellschaft aufnehmen soll und wofür. Ab einer Million US-Dollar begleiten wir Sie persönlich in Miami." },
        { titel: "Angaben abgleichen", zeit: "Unsere Pflicht", text: "Wir stellen Ihre Identität fest und gleichen Ihre Angaben mit den Sanktionslisten ab. Beides schreibt Ihr Vertrag in Ziffer 8 fest." },
        { titel: "Anträge vorbereiten", zeit: "Unsere Arbeit", text: "Gesellschaftspapiere, Zahlen, Vorhaben, Nachweise: Wir bringen alles in eine Fassung, in der kein Dokument dem anderen widerspricht." },
        { titel: "Angebot prüfen", zeit: "Ihre Unterschrift", text: "Ihre Gesellschaft stellt den Antrag und wählt, welches Angebot sie annimmt. Den Darlehensvertrag schließt sie im eigenen Namen." },
      ],
    },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Die Mappe, die beim Institut liegt.",
      lead: "Vier Teile, ein Bild. Wer sie aufschlägt, soll nach wenigen Minuten verstehen, was Ihre Gesellschaft tut und wofür sie Kapital braucht.",
      vermerk: "Musterblätter mit erfundener Gesellschaft und erfundenen Zahlen.",
      punkte: [
        { titel: "Das Vorhaben", text: "Eine Seite: Geschäft, Markt, Verwendung.", blatt: { titel: "Vorhaben und Verwendung", unter: "Example Harbor LLC, Delaware", teile: [{ t: "zahl", w: "250.000 US-$", l: "gewählter Kapitalrahmen" }, { t: "balken", z: [["Warenlager", 78, "120.000"], ["Personal", 46, "70.000"], ["Vertrieb", 26, "40.000"], ["Reserve", 13, "20.000"]] }, { t: "text", s: "Beträge in US-Dollar. Die Verwendung folgt dem Fahrplan der ersten zwölf Monate." }] } },
        { titel: "Die Gesellschaft", text: "Gründung, Leitung, Steuernummer.", blatt: { titel: "Die Gesellschaft", unter: "Nachweise im Anhang", teile: [{ t: "haken", z: [["Gründungsurkunde", true], ["Operating Agreement", true], ["Schreiben zur EIN", true], ["Ausweis des Inhabers", true], ["Nachweis der US-Adresse", true]] }, { t: "tabelle", z: [["Inhaber", "eine Person, 100 %"], ["Branche", "Großhandel"], ["Kunden in", "Florida, Texas, Georgia"]] }] } },
        { titel: "Die Zahlen", text: "Umsatz, Zahlungsströme, Planung.", blatt: { titel: "Umsatz und Zahlungsströme", unter: "Verlauf und Planung", teile: [{ t: "kurve", p: [12, 18, 22, 31, 38, 52, 61, 74], p2: [10, 15, 19, 24, 30, 38, 45, 52], von: "Heute", bis: "In zwei Jahren" }, { t: "text", s: "Durchgezogen: Einnahmen. Gestrichelt: Ausgaben mit Rate." }, { t: "tabelle", z: [["Reserve im schwächsten Monat", "18.400 US-$"], ["Planung mit einem Drittel weniger Umsatz", "trägt"]] }] } },
        { titel: "Der Lesezettel", text: "Welche Rückfragen kommen, und unsere Antworten.", blatt: { titel: "Voraussichtliche Rückfragen", unter: "Vorbereitet, bevor sie kommen", teile: [{ t: "liste", z: ["Warum eine US-Gesellschaft statt der bestehenden Firma?", "Wer sind die drei größten Kunden?", "Was geschieht, wenn eine Lieferung ausfällt?", "Woher stammt die Einlage des Inhabers?", "Wer führt die Bücher?"] }, { t: "stempel", s: "Beantwortet" }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "zeilen", h2: "Worauf ein Institut achtet.",
      punkte: [
        { titel: "Umsatz und Zahlungsströme", text: "Regelmäßige Eingänge wiegen mehr als ein einzelner großer Monat. Wir stellen dar, woher das Geld kommt und wann.", bild: "muenzen" },
        { titel: "Bezug zu den USA", text: "Kunden, Lieferanten, Lager oder Verträge in den USA. Ein nachvollziehbares Geschäft ist die Grundlage jedes Antrags.", bild: "hafen" },
        { titel: "Bisherige Zahlungen", text: "Dauer und Pünktlichkeit. Eine junge Gesellschaft baut sie mit kleinen, pünktlich bezahlten Verpflichtungen auf.", bild: "archiv" },
        { titel: "Der Inhaber", text: "In der Regel haftet er persönlich, und seine Kreditwürdigkeit fließt ein. Darauf stellen wir Sie vor dem Antrag ein.", bild: "saal" },
      ],
    },
    { art: "bildband", bild: "terrasse", film: "terrasse", alt: "Leere Terrasse über einer Küstenstadt in Florida, dahinter das Meer.", satz: "Ab einer Million US-Dollar sitzen wir in Miami neben Ihnen.", zeile: "Termine, Unterlagen, Übersetzung im Gespräch: Ihr Ansprechpartner begleitet Sie persönlich." },
    {
      art: "text", ton: "nacht", h2: "Kommt die Auszahlung nicht, zahlen wir zurück.",
      absaetze: ["Kommt die Auszahlung nicht binnen acht Wochen ab Vertragsschluss, erstatten wir alles, was Sie an uns gezahlt haben. So steht es in Ziffer 4 Ihres Vertrags, mit allen Bedingungen.", "Wartezeiten bei Behörden und auf Ihre Unterlagen zählen nicht mit. Die Erstattung folgt binnen vierzehn Tagen nach Fristende. Ihre Gesellschaft behalten Sie; auf Ihren Wunsch lösen wir sie auf und tragen die Kosten dafür."],
      seite: { titel: "Kurz gefasst", punkte: ["Frist: acht Wochen ab Vertragsschluss", "Erstattung: alles, was Sie an uns gezahlt haben", "Die Gesellschaft bleibt Ihnen", "Gilt für die Finanzierung, nicht für Konto und Karten"] },
    },
    {
      art: "vergleich", ton: "tiefe", h2: "Finanzierung und Firmenkreditkarte.", lead: "Zwei Werkzeuge für verschiedene Aufgaben. Kreditkartenanträge bereiten wir auf Wunsch ohne zusätzliches Honorar vor.",
      kopf: ["", "Finanzierung", "Firmenkreditkarte"], betont: 1,
      zeilen: [
        ["Wofür", "Lager, Maschinen, Personal, Wachstum", "Laufende Ausgaben, Reisen, Werbung"],
        ["Rahmen", "von Ihnen gewählt", "legt der Herausgeber fest"],
        ["Rückzahlung", "in Raten nach Vertrag", "mit der Abrechnung"],
        ["Haftung", "in der Regel persönlich durch den Inhaber", "in der Regel persönlich durch den Inhaber"],
        ["Unser Teil", "Anträge, Begleitung, Rückfragen", "Antrag vollständig vorbereitet"],
        ["Erstattung nach Ziffer 4", "ja", "nein"],
      ],
      fuss: "Kosten und Zinsen legen Institut und Herausgeber selbst fest; Sie tragen sie. Jeden Kartenantrag bereiten wir einzeln vor.",
    },
    {
      art: "rollen", ton: "papier", h2: "Wer bei der Finanzierung was tut.", partner: "US-Steuerberater",
      aufgaben: [["Kapitalrahmen wählen", "sie"], ["Verwendung des Geldes beschreiben", "sie"], ["Unterlagen der Gesellschaft zusammenführen", "fiaon"], ["Zahlen und Planung aufbereiten", "fiaon"], ["Steuerliche Nachweise bestätigen", "partner"], ["Anträge vollständig vorbereiten", "fiaon"], ["Antrag im Namen der Gesellschaft stellen", "sie"], ["Rückfragen des Instituts beantworten", "fiaon"], ["Darlehensvertrag schließen", "sie"], ["Ab dem achtzehnten Monat Umschuldung oder Aufstockung prüfen", "fiaon"]],
    },
    {
      art: "honorar", h2: "Der Satz sinkt mit dem Rahmen.", betrag: hon("erfolgMin"), einheit: "mindestens, als Erfolgshonorar mit der Eintragung Ihrer Gesellschaft",
      satz: "Das Erfolgshonorar steht als Betrag in Ihrem Angebot, bevor Sie unterzeichnen. Karten kosten bei uns kein zusätzliches Honorar.",
      stufen: [
        { name: "Gründung und erstes Jahr", betrag: hon("gruendung"), text: "Fällig mit Vertragsschluss." },
        { name: "Die ersten 100.000 US-Dollar", betrag: "5 %", text: "des gewählten Kapitalrahmens" },
        { name: "Der Teil von 100.000 bis 250.000", betrag: "3 %", text: "des gewählten Kapitalrahmens" },
        { name: "Der Teil von 250.000 bis 500.000", betrag: "2 %", text: "des gewählten Kapitalrahmens" },
        { name: "Der Teil über 500.000", betrag: "1,5 %", text: "des gewählten Kapitalrahmens" },
      ],
      enthalten: ["Vollständig vorbereitete Finanzierungsanträge", "Auf Wunsch vorbereitete Kreditkartenanträge", "Antworten auf Rückfragen des Instituts", "Persönliche Begleitung in Miami ab einer Million US-Dollar"],
      nicht: ["Kosten und Zinsen des Darlehens", "Gebühren der Herausgeber", "Steuern"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Was wir sind, und was nicht.",
      punkte: [
        { titel: "Eine Unternehmensberatung", text: "FIAON Global ist die Unternehmensberatung der FIAON LTD, London. Wir bereiten vor und begleiten; Kredite vergeben und vermitteln wir nicht." },
        { titel: "Ohne Vollmacht über Ihr Geld", text: "Wir erhalten keinen Zugriff auf Ihr Konto und nehmen nie Geld für Sie entgegen. Ausgezahlt wird an Ihre Gesellschaft." },
        { titel: "Mit klarer Haftung", text: "Wer haftet, steht mit seinem Vermögen ein. Wir gehen das vor jedem Antrag mit Ihnen durch, damit Sie die Tragweite kennen." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Häufige Fragen.",
      fragen: [
        { f: "Brauche ich für die Finanzierung zuerst eine US-Gesellschaft?", a: "Ja. Den Antrag stellt die Gesellschaft, nicht Sie als Privatperson. Gründung und Finanzierung laufen deshalb in einem Mandat, mit einem Vertrag. Haben Sie bereits eine LLC, prüfen wir zuerst ihren Zustand." },
        { f: "Welche Unterlagen brauchen Sie von mir?", a: "Zu Beginn Ihren Reisepass und eine Beschreibung des Vorhabens. Was danach nötig ist, hängt vom gewählten Rahmen ab; Ihr Portal zeigt jeden Punkt einzeln an." },
        { f: "Hafte ich persönlich?", a: "Bei jungen Gesellschaften in der Regel ja. Das gilt für die Finanzierung und für Firmenkreditkarten. Wie weit die Haftung reicht, steht im Vertrag des Instituts." },
        { f: "Kann ich den Rahmen später ändern?", a: "Vor der Unterschrift jederzeit. Danach ist er das vereinbarte Ziel des Mandats. Eine Aufstockung prüfen wir mit Ihnen ab dem achtzehnten Monat im Rahmen der Jahresbetreuung." },
        { f: "Wird das Kapital in Dollar oder in Euro ausgezahlt?", a: "In US-Dollar, an die Gesellschaft. Wie Sie davon Ausgaben in Euro bezahlen, ohne beim Tausch zu verlieren, ordnen wir auf Wunsch in der Leistung Zahlungsverkehr und Währung." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "zahlungsverkehr", "investorenunterlagen"],
  schluss: { h2: "Welcher Rahmen passt zu Ihrem Vorhaben?", text: "Wählen Sie ihn im Angebot selbst, oder sprechen Sie ihn vorher mit uns durch.", bild: "stadt" },
};
export default s;
