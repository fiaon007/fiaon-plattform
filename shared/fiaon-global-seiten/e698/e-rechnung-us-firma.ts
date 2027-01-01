// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER FG · 77 — „E-RECHNUNG AB 2027: WAS FÜR IHRE US-FIRMA GILT“ (E-698, 01.01.2027)
//
// Zwei Leser: der deutsche Unternehmer mit Kunden in den USA und der Inhaber einer US-LLC, der in Deutschland lebt. Kernaussage: Das
// Gesetz fragt, wo beide Seiten ansässig sind (§ 14 Abs. 2 UStG), und ansässig ist auch, wer hier seine Geschäftsleitung hat
// (§ 10 AO). Eine LLC, die vom Schreibtisch in Deutschland geführt wird, fällt deshalb in der Regel unter die deutschen Regeln.
//
// Belege, gelesen am 01.01.2027: §§ 3a, 13b, 14, 14a, 19, 27 Abs. 38 UStG; §§ 33, 34a UStDV; § 10 AO; BMF-Schreiben vom 15.10.2024,
// Randnummern 7, 14 bis 17, 22, 25, 30, 40. Das BMF-Schreiben vom 15.10.2026 war im Original nicht abrufbar und trägt hier keine Aussage.
// Umsatzgrenze und Übergang stammen nur aus dem Gesetz. Das Rechenbeispiel ist als solches benannt und steht für keinen Klienten.
//
// Nur Deutschland: Österreich und die Schweiz haben eigene Rechnungsregeln, die Seite sagt das offen.
// Schwester: en/e698/german-e-invoicing.ts (gleicher Aufbau, gleiche Zahlen).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { satz } from "../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../ein-produkt";

const S = "2027-01-01";
const P = EIN_PRODUKT.de;
const UST = (n: string) => `https://www.gesetze-im-internet.de/ustg_1980/__${n}.html`;

const QUELLEN: Record<string, GlobalQuelle> = {
  ustg14: { titel: "§ 14 UStG: Ausstellung von Rechnungen", url: UST("14") },
  ustg27: { titel: "§ 27 UStG: Übergangsvorschriften, Absatz 38", url: UST("27") },
  ustg3a: { titel: "§ 3a UStG: Ort der sonstigen Leistung", url: UST("3a") },
  ustg13b: { titel: "§ 13b UStG: Leistungsempfänger als Steuerschuldner", url: UST("13b") },
  ustg14a: { titel: "§ 14a UStG: Zusätzliche Pflichten bei Rechnungen", url: UST("14a") },
  ustg19: { titel: "§ 19 UStG: Kleinunternehmer", url: UST("19") },
  ustdv33: { titel: "§ 33 UStDV: Rechnungen über Kleinbeträge", url: "https://www.gesetze-im-internet.de/ustdv_1980/__33.html" },
  ustdv34a: { titel: "§ 34a UStDV: Rechnungen von Kleinunternehmern", url: "https://www.gesetze-im-internet.de/ustdv_1980/__34a.html" },
  ao10: { titel: "§ 10 AO: Geschäftsleitung", url: "https://www.gesetze-im-internet.de/ao_1977/__10.html" },
  bmf: { titel: "Bundesfinanzministerium: Schreiben vom 15. Oktober 2024 zur E-Rechnung (Landesamt für Steuern Niedersachsen)", url: "https://lstn.niedersachsen.de/download/214737/BMF-Schreiben_vom_15._Oktober_2024.pdf" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/e-rechnung-us-firma",
  art: "wissen",
  seo: {
    titel: "E-Rechnung 2027 und US-Firma: was gilt — FIAON Global",
    beschreibung: "E-Rechnung ab 2027: Wann Ihre US-Firma betroffen ist, was für Kunden in den USA gilt und wie lange PDF und Papier in Deutschland noch erlaubt sind.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 77",
  auge: "Wissen · Rechnungen",
  h1: "E-Rechnung und US-Firma.",
  h1b: "Was seit dem 1. Januar 2027 gilt.",
  lead: "Seit dem 1. Januar 2027 müssen größere Unternehmen in Deutschland einander E-Rechnungen schicken. Ihre Kunden in den USA betrifft das nicht. Ihre US-Firma kann es sehr wohl betreffen, nämlich dann, wenn Sie sie von Deutschland aus führen. Diese Seite zeigt, woran Sie das erkennen.",
  ziffern: [
    { wert: "800.000 €", label: "Umsatz im Jahr 2026 trennen die Pflicht ab 2027 von der Pflicht ab 2028" },
    { wert: "2028", label: "endet der Übergang auch für kleinere Unternehmen" },
    { wert: "250 €", label: "brutto: Rechnungen in dieser Höhe oder darunter bleiben ausgenommen" },
  ],
  blick: [
    ["Pflicht zur E-Rechnung", "Wenn beide Seiten Unternehmer und in Deutschland ansässig sind"],
    ["Rechnung an US-Kunden", "Keine E-Rechnung nötig, PDF mit Zustimmung des Kunden genügt"],
    ["US-Firma, geführt aus Deutschland", "Gilt in der Regel als hier ansässig, also gelten die deutschen Regeln"],
    ["Umsatz 2026 über 800.000 €", "E-Rechnung seit dem 1. Januar 2027"],
    ["Umsatz 2026 höchstens 800.000 €", "Papier oder PDF für Umsätze bis Ende 2027 erlaubt"],
    ["Empfangen können", "Müssen alle Unternehmer in Deutschland schon seit 2025"],
  ],
  kurz: "Die E-Rechnung ist in Deutschland Pflicht, wenn Verkäufer und Käufer Unternehmer sind und beide hier ansässig sind. Eine Rechnung an einen Kunden in den USA braucht deshalb kein besonderes Format. Bei einer US-LLC zählt, von wo sie geleitet wird. Führen Sie die Firma von Deutschland aus, hat sie hier ihre Geschäftsleitung und gilt für die Umsatzsteuer in der Regel als ansässig. Dann gelten auch die Übergangsfristen bis Ende 2027.",
  bloecke: [
    {
      typ: "text", id: "was", h2: "Was eine E-Rechnung ist",
      absaetze: [
        "Eine E-Rechnung ist eine Datei, die ein Programm ohne Abtippen lesen kann. Ein PDF im Anhang einer E-Mail ist keine, auch wenn es digital ist. Das Gesetz nennt Papier und PDF seit 2025 „sonstige Rechnung“.",
        "In Deutschland sind zwei Formate verbreitet. XRechnung besteht nur aus Daten. ZUGFeRD ab Version 2.0.1 verbindet die Daten mit einem lesbaren PDF, wobei die kleinen Profile MINIMUM und BASIC-WL nicht ausreichen. Die meisten Rechnungsprogramme erzeugen beides.",
      ],
    },
    {
      typ: "tabelle", id: "faelle", h2: "Sechs Fälle mit US-Bezug",
      lead: "Suchen Sie Ihre Zeile. Gemeint sind immer Rechnungen zwischen Unternehmern.",
      kopf: ["Wer schreibt", "An wen", "E-Rechnung nötig?"],
      zeilen: [
        ["Ihre GmbH in Deutschland", "Kunde in den USA", "Nein. Papier oder, wenn der Kunde zustimmt, PDF"],
        ["Ihre GmbH in Deutschland", "Kunde in Deutschland", "Ja, mit den Übergangsfristen"],
        ["US-LLC, geführt aus Deutschland", "Kunde in Deutschland", "In der Regel ja, mit den Übergangsfristen"],
        ["US-LLC, geführt aus Deutschland", "Kunde in den USA", "Nein"],
        ["US-LLC, geführt aus den USA", "Kunde in Deutschland", "Nein, der Kunde schuldet meist die Umsatzsteuer"],
        ["Ihre US-LLC", "Ihre eigene GmbH", "Wie bei jedem anderen Kunden: Es zählt, von wo die LLC geführt wird"],
      ],
      fuss: [
        "Grundlage: § 14 Abs. 2 UStG und das Schreiben des Bundesfinanzministeriums vom 15. Oktober 2024, Randnummern 14 bis 17.",
        "Die Regeln gelten für Deutschland. Österreich und die Schweiz haben eigene Vorschriften für Rechnungen.",
      ],
    },
    {
      typ: "text", id: "schreibtisch", h2: "Warum der Schreibtisch mehr zählt als die Urkunde",
      absaetze: [
        "Viele Inhaber denken: Meine Firma sitzt in Delaware, also geht mich die deutsche E-Rechnung nichts an. Das ist bequem und meistens falsch.",
        "Das Umsatzsteuergesetz nennt einen Unternehmer schon dann ansässig, wenn er hier seine Geschäftsleitung hat. Das ist nach § 10 der Abgabenordnung der Mittelpunkt der geschäftlichen Oberleitung. Gemeint ist der Ort, an dem die wichtigen Entscheidungen fallen. Treffen Sie diese allein am Schreibtisch in Dortmund, liegt die Geschäftsleitung in Dortmund.",
        "Anders ist es, wenn eine Geschäftsführerin in Miami lebt und die Firma dort tatsächlich leitet. Ein Briefkasten oder ein Registered Agent ändert nichts, denn dort entscheidet niemand.",
      ],
    },
    {
      typ: "tabelle", id: "fristen", h2: "Was ab wann gilt",
      kopf: ["Umsatz ausgeführt", "Wer", "Erlaubt"],
      zeilen: [
        ["2025 und 2026", "Alle", "Papier oder PDF mit Zustimmung, wenn die Rechnung spätestens am 31. Dezember 2026 herausging"],
        ["2027", "Umsatz 2026 über 800.000 €", "Nur E-Rechnung"],
        ["2027", "Umsatz 2026 höchstens 800.000 €", "Papier oder PDF mit Zustimmung"],
        ["Ab 2028", "Alle", "Nur E-Rechnung"],
        ["Ohne Enddatum", "Rechnungen von höchstens 250 € brutto", "Papier oder PDF"],
        ["Ohne Enddatum", "Kleinunternehmer als Aussteller", "Papier oder PDF"],
      ],
      fuss: [
        "Schreiben Sie im Januar noch eine Rechnung für den Dezember? Dem Wortlaut nach endete die Erleichterung für 2026 mit dem Jahr. Mit einer E-Rechnung sind Sie auf der sicheren Seite.",
        "Grundlage: § 27 Abs. 38 UStG, § 33 und § 34a UStDV. Maßgeblich ist der Gesamtumsatz des Unternehmens, das die Rechnung schreibt.",
        "Stand: 1. Januar 2027.",
      ],
    },
    {
      typ: "text", id: "beispiel", h2: "Ein Beispiel mit Zahlen",
      absaetze: [
        "Ein Rechenbeispiel: Ein Softwareentwickler lebt in Dortmund und führt von dort seine LLC in Wyoming. 2026 hatte die Firma 210.000 € Umsatz. Am 20. Januar 2027 schreibt er einem Kunden in Stuttgart eine Rechnung über 4.800 € netto.",
        "Seine LLC wird in Dortmund geführt, der Kunde sitzt in Stuttgart. Beide sind also in Deutschland ansässig, und die E-Rechnung ist grundsätzlich Pflicht. Weil der Umsatz unter 800.000 € lag, darf er 2027 weiter ein PDF schicken, wenn der Kunde zustimmt. Ab Januar 2028 geht das nicht mehr.",
        "Zehn Tage später stellt er einem Kunden in Austin 6.500 $ in Rechnung. Dafür braucht er kein deutsches Format, weder 2027 noch danach. Auf der Rechnung stehen der genaue Name der LLC, ihre Anschrift und die Zahlungsdaten.",
      ],
    },
    {
      typ: "text", id: "umsatzsteuer", h2: "Die Umsatzsteuer ist eine zweite Frage",
      absaetze: [
        "Das Format der Rechnung sagt nichts darüber, ob Umsatzsteuer darauf gehört. Bei Dienstleistungen an Unternehmer liegt der Ort der Leistung meist dort, wo der Kunde sitzt (§ 3a Abs. 2 UStG). Schreibt Ihre GmbH eine Software für einen Unternehmer in Texas, fällt in Deutschland in der Regel keine Umsatzsteuer an.",
        "Kommt die Leistung von einer Firma, die im Ausland ansässig ist, schuldet der deutsche Geschäftskunde die Steuer (§ 13b UStG). Auf die Rechnung gehört dann der Satz „Steuerschuldnerschaft des Leistungsempfängers“. Gilt Ihre LLC dagegen als in Deutschland ansässig, weist sie selbst deutsche Umsatzsteuer aus.",
        "Diese Einordnung sollte Ihr Steuerberater einmal schriftlich festhalten. Ein falscher Satz auf hundert Rechnungen ist teurer als das Gespräch davor.",
      ],
    },
    {
      typ: "etappen", id: "januar", h2: "Was Sie im Januar erledigen",
      etappen: [
        { titel: "Umsatz 2026 zusammenrechnen", text: "Vergleichen Sie die Summe mit 800.000 €. Davon hängt ab, ob für Kunden in Deutschland schon 2027 oder erst 2028 Schluss mit dem PDF ist." },
        { titel: "Aufschreiben, wo die US-Firma geleitet wird", text: "Halten Sie fest, wer entscheidet und an welchem Ort. Eine halbe Seite reicht. Ihr Steuerberater braucht genau diese Angabe." },
        { titel: "Kundenliste teilen", text: "Kunden in Deutschland kommen auf die eine Liste, Kunden im Ausland auf die andere. Nur die erste Liste betrifft die E-Rechnung." },
        { titel: "Eine Testrechnung schreiben", text: "Erzeugen Sie im Rechnungsprogramm eine XRechnung oder ZUGFeRD-Datei und schicken Sie sie an sich selbst. Lässt sie sich öffnen, können Sie solche Rechnungen auch empfangen." },
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        "Wir gründen Ihre US-Firma und richten sie so ein, dass Ihre Rechnungen von Anfang an stimmen: genauer Firmenname, US-Anschrift, Steuernummer und ein Geschäftskonto, dessen Antrag wir vollständig vorbereiten. Für Ihre US-Kunden bereiten wir das Steuerformular vor, nach dem sie fragen werden.",
        "Die Frage nach Geschäftsleitung und Umsatzsteuer beantwortet Ihr Steuerberater. Wir geben ihm die Unterlagen der Gesellschaft in die Hand, damit er nicht bei null anfängt. Der erste Schritt ist die Prüfung auf unserer Website.",
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Diese Seite erklärt das Gesetz in der Fassung vom 1. Januar 2027. Ob Ihre Firma als in Deutschland ansässig gilt, hängt vom Einzelfall ab.",
        satz("S10", "de"),
        satz("S8", "de"),
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Mehr zur US-Firma mit Wohnsitz in Deutschland",
      eintraege: [
        { pfad: "/business/wissen/us-llc-wohnsitz-deutschland", tag: "Steuern" },
        { pfad: "/business/wissen/w-8ben-e-formular", tag: "US-Kunden" },
        { pfad: "/business/wissen/sales-tax-usa", tag: "Waren" },
        { pfad: "/business/wissen/us-llc-jahresunterlagen", tag: "Januar" },
      ],
    },
  ],
  fragen: [
    { f: "Muss ich US-Kunden eine E-Rechnung schicken?", a: "Nein. Die Pflicht gilt nur, wenn beide Seiten in Deutschland ansässig sind. Für Kunden in den USA genügt eine Rechnung auf Papier oder, mit Zustimmung des Kunden, als PDF. Die Zustimmung braucht keine besondere Form, sie kann auch stillschweigend erfolgen." },
    { f: "Gilt die E-Rechnung auch für eine US-LLC?", a: "Ja, wenn die LLC in Deutschland ansässig ist und an Unternehmer in Deutschland verkauft. Ansässig ist sie schon dann, wenn hier ihre Geschäftsleitung liegt. Führen Sie die Firma allein von Ihrem Schreibtisch in Deutschland, trifft das in der Regel zu." },
    { f: "Darf ich 2027 noch Rechnungen als PDF verschicken?", a: "Ja, wenn Ihr Gesamtumsatz im Jahr 2026 höchstens 800.000 € betrug und der Empfänger einverstanden ist. Das gilt für Umsätze, die Sie im Jahr 2027 ausführen. Für Leistungen aus 2026 endete die Übergangszeit am 31. Dezember 2026; eine Rechnung, die Sie dafür erst jetzt schreiben, stellen Sie am sichersten als E-Rechnung. Lag Ihr Umsatz darüber, ist für Kunden in Deutschland seit dem 1. Januar 2027 die E-Rechnung Pflicht." },
    { f: "Zählt der Umsatz meiner US-Firma bei den 800.000 € mit?", a: "Maßgeblich ist der Gesamtumsatz des Unternehmers, der die Rechnung schreibt, berechnet nach § 19 UStG. Ob LLC und deutsche Firma dabei als ein Unternehmer zählen, hängt von der Einordnung der LLC ab. Liegen Sie in der Nähe der Grenze, lassen Sie das vom Steuerberater prüfen." },
    { f: "Muss meine Firma E-Rechnungen empfangen können?", a: "Jeder Unternehmer in Deutschland muss das seit dem 1. Januar 2025 können, auch ein Kleinunternehmer. Ein gewöhnliches E-Mail-Postfach reicht dafür aus. Zum Lesen und Aufbewahren brauchen Sie ein Programm, das XRechnung und ZUGFeRD öffnet." },
    { f: "Was muss auf der Rechnung einer US-LLC stehen?", a: "Name und Anschrift der LLC genau wie im Register, der Kunde, Datum, fortlaufende Nummer, Leistung und Betrag. Für Kunden in Deutschland kommen die Angaben nach § 14 UStG hinzu, darunter die Umsatzsteuer oder der Hinweis, warum keine ausgewiesen ist." },
    { f: "Gibt es in den USA auch eine Pflicht zur E-Rechnung?", a: "Eine bundesweite Pflicht zwischen Unternehmen wie in Deutschland gibt es dort nicht. US-Kunden erwarten ein sauberes PDF, eine Zahlungsfrist und oft ein Steuerformular wie W-8BEN-E oder W-9. Fragen Sie große Kunden vorab nach ihrem Lieferantenportal." },
    { f: "Hilft mir eine US-Firma, die E-Rechnung zu vermeiden?", a: "Nein, und das wäre auch ein schlechter Grund für eine Gründung. Eine LLC, die Sie aus Deutschland führen, behandelt das deutsche Umsatzsteuerrecht in der Regel wie eine hiesige Firma. Gründen Sie, weil Sie in den USA verkaufen wollen." },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/us-llc-wohnsitz-deutschland", "/business/wissen/llc-oder-gmbh", "/business/wissen/us-firma-fahrplan", "/business/wissen/us-llc-jahresunterlagen"],
  quellen: [
    QUELLEN.ustg14,
    QUELLEN.ustg27,
    QUELLEN.ao10,
    QUELLEN.bmf,
    QUELLEN.ustdv33,
    QUELLEN.ustdv34a,
    QUELLEN.ustg3a,
    QUELLEN.ustg13b,
    QUELLEN.ustg14a,
    QUELLEN.ustg19,
  ],
};
