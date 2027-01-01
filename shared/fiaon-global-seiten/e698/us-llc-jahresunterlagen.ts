// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER FG · 76 — „JAHRESWECHSEL MIT IHRER US-LLC: DIESE UNTERLAGEN GEHÖREN IM JANUAR IN DEN ORDNER“ (E-698, 01.01.2027)
//
// Für Inhaber einer bestehenden US-LLC: welche Unterlagen im Januar zu sammeln sind, wozu jede dient und wie daraus bis zum
// 15. April 2027 die US-Meldung wird. Kern der Seite: Form 5472 fragt nach dem Geld zwischen Firma und Inhaber, nicht nach dem Umsatz.
//
// Abgrenzung: form-5472 erklärt das Formular; us-llc-fristen den Kalender; bestehende-llc-pruefen die Übernahme einer fremd
// gegründeten LLC. Hier steht nur das Sammeln im Januar.
//
// Belege, gelesen am 01.01.2027: IRS, Anleitung zu Form 5472 (Part V: Einlagen, Entnahmen, Gründungs- und Auflösungskosten;
// 25.000 $ auch bei fehlenden Aufzeichnungen); IRS Publication 509 (2027); IRS-Jahreskurse (Seite Stand 15.12.2026, letzte Spalte 2025:
// Euro 0,886, der Wert für 2026 war noch nicht veröffentlicht); § 149 Abs. 2 und § 108 Abs. 3 AO (31.07.2027 ist ein Samstag).
// Das Rechenbeispiel ist als solches benannt und steht für keinen Klienten.
// Schwester: en/e698/us-llc-year-end-records.ts (gleicher Aufbau, gleiche Zahlen).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { handlung, satz } from "../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../ein-produkt";
import { QUELLEN_WISSEN as Q, QUELLEN_IRS, QUELLEN_STAATEN, STAAT, IRS } from "../fakten";

const S = "2027-01-01";
const P = EIN_PRODUKT.de;

const QUELLEN: Record<string, GlobalQuelle> = {
  p509: { titel: "IRS: Publication 509 (2027), Steuerkalender", url: "https://www.irs.gov/publications/p509" },
  kurse: { titel: "IRS: Yearly average currency exchange rates", url: "https://www.irs.gov/individuals/international-taxpayers/yearly-average-currency-exchange-rates" },
  ao149: { titel: "§ 149 AO: Abgabe der Steuererklärungen", url: "https://www.gesetze-im-internet.de/ao_1977/__149.html" },
  ao108: { titel: "§ 108 AO: Fristen und Termine", url: "https://www.gesetze-im-internet.de/ao_1977/__108.html" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/us-llc-jahresunterlagen",
  art: "wissen",
  seo: {
    titel: "US-LLC: Unterlagen zum Jahreswechsel — FIAON Global",
    beschreibung: "Diese Unterlagen Ihrer US-LLC gehören im Januar 2027 in einen Ordner. Mit Rechenbeispiel, Umrechnung in Dollar und Zeitplan bis zum 15. April 2027.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 76",
  auge: "Wissen · Jahreswechsel",
  h1: "US-LLC zum Jahreswechsel.",
  h1b: "Was im Januar in den Ordner gehört.",
  lead: "Die US-Meldung Ihrer LLC ist am 15. April 2027 fällig. Die Arbeit daran entscheidet sich im Januar. Jetzt haben Sie die Kontoauszüge des Jahres beisammen und wissen noch, wofür die Überweisung im März war. Diese Seite nennt jede Unterlage und rechnet ein Beispiel durch.",
  ziffern: [
    { wert: "15. April 2027", label: "ist Form 5472 für das Jahr 2026 fällig, ein Donnerstag" },
    { wert: "25.000 $", label: "Strafe je Formular drohen laut IRS auch bei fehlenden Aufzeichnungen" },
    { wert: "9", label: "Unterlagen gehören in den Ordner, fast alle finden Sie online" },
  ],
  blick: [
    ["Für wen", "LLC mit einem einzigen Inhaber, der nicht in den USA ansässig ist"],
    ["Worum es geht", "Geld zwischen Firma und Inhaber im Jahr 2026"],
    ["Wichtigste Unterlage", "Alle Auszüge des Geschäftskontos von Januar bis Dezember 2026"],
    ["Abgabe", "Form 5472 mit einer verkürzten Form 1120, auf Papier oder per Fax"],
    ["Mehr Zeit", "Form 7004 bis zum 15. April 2027, dann gilt der 15. Oktober 2027"],
    ["Steuererklärung in Deutschland", "2. August 2027, wenn Sie sie selbst abgeben"],
  ],
  kurz: "Sammeln Sie im Januar alle Kontoauszüge Ihrer LLC aus dem Jahr 2026 und markieren Sie jede Zahlung zwischen Ihnen und der Firma. Genau diese Beträge fragt Form 5472 ab: Einlagen, Entnahmen und Kosten, die Sie privat für die Firma bezahlt haben. Umsätze mit fremden Kunden gehören dort nicht hinein. Die Meldung geht bis zum 15. April 2027 an die US-Steuerbehörde IRS.",
  bloecke: [
    {
      typ: "tabelle", id: "unterlagen", h2: "Die Unterlagen für 2026",
      lead: "Neun Unterlagen, die Sie im Januar fast alle am Bildschirm finden. Was für Ihre Firma nicht zutrifft, lassen Sie weg.",
      kopf: ["Unterlage", "Wozu sie dient", "Wo Sie sie finden"],
      zeilen: [
        ["Kontoauszüge Januar bis Dezember 2026", "Grundlage für alles andere", "Online-Zugang des Geschäftskontos, je Monat als PDF"],
        ["Liste Ihrer Einlagen", "Teil V von Form 5472", "Aus den Auszügen: jede Zahlung von Ihnen an die LLC"],
        ["Liste Ihrer Entnahmen", "Teil V von Form 5472", "Aus den Auszügen: jede Zahlung der LLC an Sie"],
        ["Privat bezahlte Firmenkosten", "Zählen ebenfalls als Vorgang zwischen Ihnen und der LLC", "Private Kartenabrechnung, zum Beispiel Staatsgebühr oder Registered Agent"],
        ["Verträge zwischen Ihnen und der LLC", "Belegen Darlehen, Miete oder Vergütungen", "Ihr eigener Ordner"],
        ["EIN-Schreiben der IRS", "Name und Steuernummer müssen genau übereinstimmen", "Gründungsunterlagen, Schreiben CP 575 oder 147C"],
        ["Letzte Meldung", "Vorjahreswerte und Schreibweise übernehmen", "Kopie der Form 5472 samt Faxbericht oder Postbeleg"],
        ["Ausgangsrechnungen", "Für Ihre Steuererklärung im Wohnsitzland", "Rechnungsprogramm oder Verkaufsplattform"],
        ["Zahlungen an US-Auftragnehmer", "Prüfen, ob Form 1099-NEC fällig ist", "Auszüge und Verträge, diese Frist endet am 1. Februar 2027"],
      ],
    },
    {
      typ: "text", id: "irrtum", h2: "Der häufigste Irrtum: der Umsatz",
      absaetze: [
        "Viele Inhaber legen im Januar zuerst ihre Rechnungen zusammen und wundern sich dann über das Formular. Form 5472 will Ihren Umsatz mit Kunden gar nicht wissen. Die IRS möchte sehen, was zwischen der Gesellschaft und der Person dahinter geflossen ist.",
        "Deshalb ist auch eine LLC ohne einen einzigen Kunden meldepflichtig, sobald Sie ihr Geld überwiesen oder die Staatsgebühr privat bezahlt haben. Der Gedanke „Meine Firma hat ja nichts gemacht“ kann deshalb teuer werden.",
      ],
    },
    {
      typ: "tabelle", id: "beispiel", h2: "Ein Beispiel mit Zahlen",
      lead: "Ein Rechenbeispiel: Eine Grafikerin aus Köln führt seit 2025 eine LLC in Delaware. Ihre Auszüge für 2026 zeigen fünf Posten. Drei davon gehören in die Meldung.",
      kopf: ["Posten 2026", "Betrag", "In Form 5472?"],
      zeilen: [
        ["Einlage vom privaten Konto im Februar", "3.000 €", "Ja, als Einlage"],
        ["Jahressteuer Delaware für 2025, mit privater Karte bezahlt", "300 $", "Ja, sie hat Kosten der Firma übernommen"],
        ["Honorare von drei Kunden", "42.000 $", "Nein, fremde Dritte"],
        ["Software und Werbung", "6.400 $", "Nein, fremde Dritte"],
        ["Überweisungen an sich selbst", "18.500 $", "Ja, als Entnahme"],
      ],
      fuss: [
        "Die Einlage in Euro wird in Dollar umgerechnet. Mit dem Jahreskurs der IRS für 2025 (0,886) wären es 3.000 € ÷ 0,886 = 3.386 $. Den Jahreskurs für 2026 hatte die IRS am 1. Januar 2027 noch nicht veröffentlicht.",
        "Die IRS nimmt auch andere veröffentlichte Kurse an, wenn Sie denselben Weg durchgehend nutzen. Notieren Sie den Kurs neben dem Betrag.",
      ],
    },
    {
      typ: "etappen", id: "zeitplan", h2: "Von Januar bis zum 15. April 2027",
      etappen: [
        { titel: "Auszüge laden und markieren", dauer: "bis 15. Januar", text: "Laden Sie alle zwölf Monate als PDF. Markieren Sie jede Zahlung zwischen Ihnen und der Firma in einer Farbe. Warten Sie damit nicht: Wechseln Sie das Institut, ist der alte Zugang oft nach kurzer Zeit gesperrt." },
        { titel: "Lücken klären", dauer: "bis 31. Januar", text: "Zu jeder unklaren Zahlung gehört jetzt ein Satz. Im Januar wissen Sie noch, dass die 240 $ eine Flugumbuchung waren. Im April raten Sie." },
        { titel: "Zahlen übergeben", dauer: "Februar", text: "Der Ordner geht an die Stelle, die Ihre Meldung erstellt. Wer im Februar kommt, hat Zeit für Rückfragen. Kurz vor dem Termin im April haben US-Steuerbüros am meisten zu tun." },
        { titel: "Meldung prüfen und unterschreiben", dauer: "März", text: "Vergleichen Sie Name, Anschrift und EIN mit dem Schreiben der IRS. Eine LLC mit mehreren Inhabern ist früher dran: Form 1065 ist am 15. März 2027 fällig." },
        { titel: "Abgeben und Beleg sichern", dauer: "spätestens 15. April", text: "Die Meldung geht per Fax oder Post an die IRS. Heben Sie den Faxbericht oder den Einlieferungsbeleg auf. Er ist Ihr Nachweis, dass Sie pünktlich waren." },
      ],
    },
    {
      typ: "tabelle", id: "staat", h2: "Was im neuen Jahr sonst noch fällig wird",
      lead: "Die Meldung an die IRS ersetzt keine Pflicht beim Bundesstaat. Das sind zwei verschiedene Empfänger.",
      kopf: ["Bundesstaat", "Was fällig ist", "Termin 2027"],
      zeilen: [
        ["Delaware", `Jahressteuer für 2026: ${STAAT.delaware.jahr}, 2025 waren es noch 300 $`, "1. Juni"],
        ["Florida", `Jahresbericht: ${STAAT.florida.jahr}`, "1. Januar bis 1. Mai; der 1. Mai ist ein Samstag, planen Sie Freitag, den 30. April"],
        ["Wyoming", `Jahresbericht: ${STAAT.wyoming.jahr}`, "Erster Tag des Monats, in dem die LLC gegründet wurde"],
      ],
      fuss: ["Stand: 1. Januar 2027."],
    },
    {
      typ: "text", id: "deutschland", h2: "Die deutsche Steuererklärung braucht denselben Ordner",
      absaetze: [
        "Leben Sie in Deutschland, will auch Ihr Finanzamt Zahlen sehen. Die Steuererklärung für 2026 geben Sie ohne Steuerberater bis zum 2. August 2027 ab. Die Frist von sieben Monaten endet zwar am 31. Juli, das ist aber ein Samstag.",
        "Hier zählt der Gewinn, also brauchen Sie die Rechnungen und die Ausgaben doch. Legen Sie beides in denselben Ordner und getrennt ab: ein Fach für die IRS, ein Fach für das Finanzamt. So fragt Sie niemand zweimal.",
        "Haben Sie die LLC erst 2026 gegründet, gehört auch die Anzeige der Beteiligung nach § 138 AO zur Steuererklärung. Sprechen Sie Ihren Steuerberater darauf an.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        "Gründen Sie mit uns, ist die erste jährliche US-Meldung enthalten. Wir sagen Ihnen im Januar, welche Auszüge wir brauchen, legen die Liste der Einlagen und Entnahmen an und bereiten die Meldung vor. Sie prüfen und unterschreiben.",
        "Haben Sie Ihre LLC anderswo gegründet, sehen wir sie uns zuerst im Ganzen an: Register, Steuernummer, offene Meldungen. Fehlen Jahre, holen wir sie mit Ihnen nach. Beides beginnt mit der Prüfung auf unserer Website.",
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        `Form 5472 ist fällig am ${IRS.frist5472}. Die Verlängerung müssen Sie vor Ablauf der ersten Frist einreichen.`,
        "Diese Seite beschreibt die LLC mit einem Inhaber und Kalenderjahr. Hat Ihre LLC mehrere Inhaber oder wird sie wie eine Corporation besteuert, gelten andere Formulare.",
        satz("S10", "de"),
        satz("S8", "de"),
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Wenn beim Sammeln Fragen auftauchen",
      eintraege: [
        { pfad: "/business/wissen/form-5472", tag: "Formular" },
        { pfad: "/business/wissen/us-llc-fristen", tag: "Fristen" },
        { pfad: "/business/wissen/llc-retten-oder-aufloesen", tag: "Versäumte Jahre" },
        { pfad: "/business/wissen/us-llc-wohnsitz-deutschland", tag: "Deutschland" },
      ],
    },
  ],
  fragen: [
    { f: "Bis wann muss Form 5472 für 2026 abgegeben sein?", a: "Bis Donnerstag, den 15. April 2027, wenn das Steuerjahr Ihrer LLC dem Kalenderjahr entspricht. Mit Form 7004 verlängert sich die Frist bis zum 15. Oktober 2027. Der Antrag auf Verlängerung muss selbst bis zum 15. April bei der IRS sein." },
    { f: "Muss ich Form 5472 auch ohne Umsatz abgeben?", a: "Meistens ja. Entscheidend ist, ob zwischen Ihnen und der LLC Geld geflossen ist. Dazu zählen Einlagen, Entnahmen und Gebühren, die Sie privat für die Firma bezahlt haben. Umsatz mit Kunden ist für die Pflicht ohne Bedeutung." },
    { f: "Welche Kontoauszüge brauche ich?", a: "Alle Auszüge des Geschäftskontos von Januar bis Dezember 2026, auch die Monate ohne Bewegung. Dazu die privaten Abrechnungen, auf denen Firmenkosten stehen. Laden Sie die Auszüge als PDF, ein Bildschirmfoto der Umsatzliste reicht im Zweifel nicht." },
    { f: "Mit welchem Kurs rechne ich Euro in Dollar um?", a: "Die IRS hat keinen amtlichen Kurs und nimmt jeden veröffentlichten Kurs an, den Sie durchgehend verwenden. Üblich ist ihre eigene Tabelle der Jahreskurse. Für 2025 steht dort 0,886 Euro je Dollar. Der Wert für 2026 fehlte am 1. Januar 2027 noch." },
    { f: "Was passiert, wenn ich die Meldung vergesse?", a: `Die IRS kann ${IRS.strafe5472} festsetzen. Bleibt die Meldung nach einer Mitteilung der Behörde länger als neunzig Tage aus, kommen weitere Beträge hinzu. Holen Sie versäumte Jahre von sich aus nach, mit einer schriftlichen Begründung.` },
    { f: "Kann ich Form 5472 online abgeben?", a: "Eine LLC mit einem ausländischen Inhaber reicht das Formular auf Papier oder per Fax ein, zusammen mit einer verkürzten Form 1120. Bewahren Sie den Faxbericht oder den Einlieferungsbeleg auf. Verlassen Sie sich nicht darauf, dass die IRS den Eingang bestätigt." },
    { f: "Wie lange muss ich die Unterlagen aufheben?", a: "Heben Sie alles mindestens acht Jahre auf, damit decken Sie auch die deutsche Frist für Buchungsbelege ab. Die IRS verlangt, dass die Unterlagen zu Form 5472 verfügbar sind, solange die Meldung geprüft werden kann. Digitale Kopien an zwei Orten genügen im Alltag." },
    { f: "Ich habe meine LLC anderswo gegründet. Übernimmt FIAON Global die Meldung?", a: `Ja, nach einem Blick auf die ganze Gesellschaft. Wir prüfen Register, EIN und frühere Meldungen und sagen Ihnen dann, was fehlt. Beginnen Sie über „${handlung("angebot", "de")}“ und nennen Sie dort den Bundesstaat und das Gründungsjahr Ihrer LLC.` },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/form-5472", "/business/wissen/us-llc-fristen", "/business/wissen/bestehende-llc-pruefen", "/business/wissen/us-firma-fahrplan"],
  quellen: [
    Q.i5472,
    QUELLEN_IRS[5],
    QUELLEN.p509,
    QUELLEN.kurse,
    QUELLEN_STAATEN.delaware[1],
    QUELLEN_STAATEN.florida[1],
    QUELLEN_STAATEN.wyoming[0],
    QUELLEN.ao149,
    QUELLEN.ao108,
    Q.ao138,
  ],
};
