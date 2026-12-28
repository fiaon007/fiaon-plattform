import type { FeldSeite } from "../typen";
import { GLOBAL_KAPITAL_FREI } from "../../fiaon-global";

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
    werkzeug: { titel: "Verwendung planen", zeile: "Kapitalrahmen wählen, Posten sehen" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Ein Kreditinstitut will Unterlagen, die vollständig sind und zusammenpassen, und jemanden, der Rückfragen beantwortet.", dazu: "Für beides sorgen wir." },
    {
      art: "lagen", ton: "tiefe", auge: "Vor dem Antrag", form: "zeilen", h2: "Worauf ein Institut achtet.",
      punkte: [
        { titel: "Umsatz und Zahlungsströme", text: "Regelmäßige Eingänge wiegen mehr als ein einzelner großer Monat. Wir stellen dar, woher das Geld kommt und wann.", bild: "muenzen" },
        { titel: "Bezug zu den USA", text: "Kunden, Lieferanten, Lager oder Verträge in den USA. Ein nachvollziehbares Geschäft ist die Grundlage jedes Antrags.", bild: "rampe" },
        { titel: "Bisherige Zahlungen", text: "Es zählt, seit wann und wie pünktlich die Gesellschaft ihre Rechnungen bezahlt. Eine junge Gesellschaft beginnt mit kleinen Beträgen.", bild: "archiv" },
        { titel: "Der Inhaber", text: "In der Regel haftet er persönlich, und seine Kreditwürdigkeit fließt ein. Darauf bereiten wir Sie rechtzeitig vor.", bild: "platz" },
      ],
    },
    { art: "werkzeug", ton: "nacht", h2: "Ihr Rahmen, Ihre Verwendung.", lead: "Der Kapitalrahmen ist das Ziel Ihres Mandats, und ein Institut fragt zuerst, wofür er gedacht ist. Wählen Sie Rahmen und Schwerpunkt, dann sehen Sie die erste Seite Ihrer Mappe.", hinweis: "Die Aufteilung ist ein Ausgangspunkt für das Gespräch. In Ihrer Mappe steht die Verwendung, die zu Ihrem Vorhaben gehört, mit einem Nachweis je Posten.", klartext: "Sie wählen einen Kapitalrahmen zwischen 50.000 und 1.000.000 US-Dollar und einen Schwerpunkt: Ware, Personal, Vertrieb oder ausgewogen. Das Werkzeug teilt den Rahmen auf vier Posten auf, nämlich Ware und Lager, Personal, Vertrieb und Reserve, und nennt zu jedem Posten den Nachweis, den ein Institut dazu lesen will." },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Die Mappe, die beim Institut liegt.",
      lead: "Wer sie aufschlägt, soll nach wenigen Minuten verstehen, was Ihre Gesellschaft tut und wofür sie Kapital braucht.",
      vermerk: "Musterblätter mit erfundener Gesellschaft und erfundenen Zahlen.",
      punkte: [
        { titel: "Das Vorhaben", text: "Eine Seite: Geschäft, Markt, Verwendung.", blatt: { titel: "Vorhaben und Verwendung", unter: "Example Harbor LLC, Delaware", teile: [{ t: "zahl", w: "250.000 US-$", l: "gewählter Kapitalrahmen" }, { t: "balken", z: [["Ware und Lager", 50, "125.000"], ["Personal", 20, "50.000"], ["Vertrieb", 18, "45.000"], ["Reserve", 12, "30.000"]] }, { t: "text", s: "Beträge in US-Dollar. Die Verwendung folgt dem Fahrplan der ersten zwölf Monate." }] } },
        { titel: "Die Gesellschaft", text: "Gründung, Leitung, Steuernummer.", blatt: { titel: "Die Gesellschaft", unter: "Nachweise im Anhang", teile: [{ t: "haken", z: [["Gründungsurkunde", true], ["Operating Agreement", true], ["Schreiben zur EIN", true], ["Ausweis des Inhabers", true], ["Nachweis der US-Adresse", true]] }, { t: "tabelle", z: [["Inhaber", "eine Person, 100 %"], ["Branche", "Großhandel"], ["Kunden in", "Florida, Texas, Georgia"]] }] } },
        { titel: "Die Zahlen", text: "Umsatz, Zahlungsströme, Planung.", blatt: { titel: "Umsatz und Zahlungsströme", unter: "Verlauf und Planung", teile: [{ t: "kurve", p: [12, 18, 22, 31, 38, 52, 61, 74], p2: [10, 15, 19, 24, 30, 38, 45, 52], von: "Heute", bis: "In zwei Jahren" }, { t: "text", s: "Durchgezogen: Einnahmen. Gestrichelt: Ausgaben mit Rate." }, { t: "tabelle", z: [["Reserve im schwächsten Monat", "18.400 US-$"], ["Planung mit einem Zehntel weniger Umsatz", "geht auf"]] }] } },
        { titel: "Die Rückfragen", text: "Was ein Institut wissen will, mit unseren Antworten.", blatt: { titel: "Voraussichtliche Rückfragen", unter: "Vorbereitet, bevor sie kommen", teile: [{ t: "liste", z: ["Warum eine US-Gesellschaft statt der bestehenden Firma?", "Wer sind die drei größten Kunden?", "Was geschieht, wenn eine Lieferung ausfällt?", "Woher stammt die Einlage des Inhabers?", "Wer führt die Bücher?"] }, { t: "stempel", s: "Beantwortet" }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "Vier Stufen bis zum Angebot des Instituts.",
      schritte: [
        { titel: "Rahmen wählen", zeit: "Ihre Wahl", text: "Sie legen fest, wie viel Ihre Gesellschaft aufnehmen soll und wofür. Bei einer Million US-Dollar begleiten wir Sie persönlich in Miami." },
        { titel: "Angaben abgleichen", zeit: "Unsere Pflicht", text: "Wir stellen Ihre Identität fest und gleichen Ihre Angaben mit den Sanktionslisten ab. Beides schreibt Ihr Vertrag in Ziffer 8 fest." },
        { titel: "Anträge vorbereiten", zeit: "Unsere Arbeit", text: "Gesellschaftspapiere, Zahlen, Vorhaben, Nachweise: Wir bringen alles in eine Fassung, in der kein Dokument dem anderen widerspricht." },
        { titel: "Angebot prüfen", zeit: "Ihre Unterschrift", text: "Ihre Gesellschaft stellt den Antrag und wählt, welches Angebot sie annimmt. Den Darlehensvertrag schließt sie im eigenen Namen." },
      ],
    },
    { art: "bildband", bild: "terrasse", film: "terrasse", alt: "Leere Terrasse über einer Küstenstadt in Florida, dahinter das Meer.", satz: "Bei einer Million US-Dollar sitzen wir in Miami neben Ihnen.", zeile: "Termine, Unterlagen, Übersetzung im Gespräch: Ihr Ansprechpartner begleitet Sie persönlich." },
    {
      art: "text", ton: "papier", auge: "Die Erstattung", h2: "Kommt die Auszahlung nicht, zahlen wir zurück.",
      absaetze: ["Kommt die Auszahlung nicht binnen acht Wochen ab Vertragsschluss, erstatten wir alles, was Sie an uns gezahlt haben. So steht es in Ziffer 4 Ihres Vertrags, mit allen Bedingungen.", "Wartezeiten bei Behörden und auf Ihre Unterlagen zählen nicht mit. Die Erstattung folgt binnen vierzehn Tagen nach Fristende. Ihre Gesellschaft behalten Sie; auf Ihren Wunsch lösen wir sie auf und tragen die Kosten dafür."],
      seite: { titel: "Kurz gefasst", punkte: ["Frist: acht Wochen ab Vertragsschluss", "Erstattung: alles, was Sie an uns gezahlt haben", "Die Gesellschaft bleibt Ihnen", "Gilt für die Finanzierung, nicht für Konto und Karten"] },
    },
    {
      art: "vergleich", ton: "tiefe", h2: "Finanzierung und Firmenkreditkarte.", lead: "Zwei Werkzeuge für verschiedene Aufgaben. Kreditkartenanträge bereiten wir auf Wunsch gleich mit vor.",
      kopf: ["", "Finanzierung", "Firmenkreditkarte"], betont: 1,
      zeilen: [
        ["Wofür", "Lager, Maschinen, Personal, Wachstum", "Laufende Ausgaben, Reisen, Werbung"],
        ["Rahmen", "von Ihnen gewählt", "legt der Kartenanbieter fest"],
        ["Rückzahlung", "in Raten nach Vertrag", "mit der Abrechnung"],
        ["Haftung", "in der Regel persönlich durch den Inhaber", "in der Regel persönlich durch den Inhaber"],
        ["Unser Teil", "Anträge, Begleitung, Rückfragen", "Antrag vollständig vorbereitet"],
        ["Erstattung nach Ziffer 4", "ja", "nein"],
      ],
      fuss: "Kosten und Zinsen legen Institut und Kartenanbieter selbst fest; Sie tragen sie. Jeden Kartenantrag bereiten wir einzeln vor.",
    },
    {
      art: "rollen", ton: "nacht", h2: "Wir bereiten vor, Ihre Gesellschaft beantragt.", partner: "US-Steuerberater",
      aufgaben: [["Kapitalrahmen wählen", "sie"], ["Verwendung des Geldes beschreiben", "sie"], ["Unterlagen der Gesellschaft zusammenführen", "fiaon"], ["Zahlen und Planung aufbereiten", "fiaon"], ["Steuerliche Nachweise bestätigen", "partner"], ["Anträge vollständig vorbereiten", "fiaon"], ["Antrag im Namen der Gesellschaft stellen", "sie"], ["Rückfragen des Instituts beantworten", "fiaon"], ["Darlehensvertrag schließen", "sie"], ["Ab dem achtzehnten Monat Umschuldung oder Aufstockung prüfen", "fiaon"]],
    },
    {
      art: "umfang", h2: "Was zur Begleitung gehört.",
      text: "Umfang und Honorar stehen in Ihrem persönlichen Angebot, bevor Sie unterzeichnen. Kreditkartenanträge bereiten wir auf Wunsch mit vor.",
      enthalten: ["Vollständig vorbereitete Finanzierungsanträge", "Auf Wunsch vorbereitete Kreditkartenanträge", "Antworten auf Rückfragen des Instituts", "Persönliche Begleitung in Miami bei einem Rahmen von einer Million US-Dollar"],
      nicht: ["Kosten und Zinsen des Darlehens", "Gebühren der Kartenanbieter", "Steuern"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Was wir sind und was nicht.",
      punkte: [
        { titel: "Eine Unternehmensberatung", text: "FIAON Global ist die Unternehmensberatung der FIAON LTD, London. Wir bereiten vor und begleiten; Kredite vergeben und vermitteln wir nicht." },
        { titel: "Ohne Vollmacht über Ihr Geld", text: "Wir erhalten keinen Zugriff auf Ihr Konto und nehmen nie Geld für Sie entgegen. Ausgezahlt wird an Ihre Gesellschaft." },
        { titel: "Ihre Haftung, vorher geklärt", text: "In der Regel haften Sie als Inhaber mit Ihrem eigenen Vermögen. Wir gehen das vor jedem Antrag mit Ihnen durch." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen zur US-Finanzierung.",
      fragen: [
        { f: "Brauche ich für die Finanzierung zuerst eine US-Gesellschaft?", a: "Ja. Den Antrag stellt die Gesellschaft, nicht Sie als Privatperson. Gründung und Finanzierung laufen deshalb in einem Mandat, mit einem Vertrag. Haben Sie bereits eine LLC, prüfen wir zuerst ihren Zustand." },
        { f: "Welche Unterlagen brauchen Sie von mir?", a: "Zu Beginn Ihren Reisepass und eine Beschreibung des Vorhabens. Was danach nötig ist, hängt vom gewählten Rahmen ab; Ihr Klientenbereich zeigt jeden Punkt einzeln an." },
        { f: "Hafte ich persönlich?", a: "Bei jungen Gesellschaften in der Regel ja. Das gilt für die Finanzierung und für Firmenkreditkarten. Wie weit die Haftung reicht, steht im Vertrag des Instituts." },
        { f: "Kann ich den Rahmen später ändern?", a: "Vor der Unterschrift jederzeit. Danach ist er das vereinbarte Ziel des Mandats. Ob später ein größerer Rahmen in Frage kommt, besprechen wir mit Ihnen in der Jahresbetreuung." },
        { f: "Wird das Kapital in Dollar oder in Euro ausgezahlt?", a: "In US-Dollar, an die Gesellschaft. Wie Sie davon Ausgaben in Euro bezahlen und dabei seltener tauschen, ordnen wir auf Wunsch in der Leistung „Zahlungsverkehr und Währung“." },
        // Wortgleich mit der Startseite (shared/fiaon-global.ts) — scripts/pruef-global-seiten.ts vergleicht.
        { f: GLOBAL_KAPITAL_FREI.de.frage, a: GLOBAL_KAPITAL_FREI.de.antwort },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "zahlungsverkehr", "investorenunterlagen"],
  schluss: { h2: "Welcher Rahmen passt zu Ihrem Vorhaben?", text: "Wählen Sie ihn im Angebot selbst, oder sprechen Sie ihn vorher mit uns durch.", bild: "stadt" },
};
export default s;
