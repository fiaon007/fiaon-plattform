// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER FG · 75 — „US-FIRMA GRÜNDEN 2027: DER FAHRPLAN“ (E-698, 01.01.2027)
//
// Für Menschen, die zum Jahreswechsel den Entschluss fassen: zwölf Monate vom Vorhaben bis zur ersten Rechnung, je Monat, was der
// Gründer tut und was wir tun. Dazu der Stichtag: Eintragung im Dezember oder im Januar in Delaware, Florida und Wyoming.
//
// Abgrenzung: llc-gruenden erklärt die zehn Schritte und jede Unterlage; us-llc-laufende-kosten rechnet die Jahreskosten;
// us-llc-fristen ist der Kalender aller Meldungen. Hier steht nur, WANN im Jahr was dran ist.
//
// Gebühren, Jahressteuer und Fristen kommen aus ../fakten (STAAT, IRS) — keine Zahl ist hier ein zweites Mal getippt. Am 01.01.2027
// erneut geöffnet: Delaware Division of Corporations (400 $, 1. Juni, keine anteilige Berechnung), Florida Statutes § 605.0212,
// IRS Publication 509 (2027), IRS-Anleitung zu Form 5472 (Gründung und Einlagen sind meldepflichtige Vorgänge).
// Das Rechenbeispiel ist als solches benannt und steht für keinen Klienten.
// Schwester: en/e698/us-company-roadmap.ts (gleicher Aufbau, gleiche Zahlen).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { handlung, satz, weitererSatz } from "../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../ein-produkt";
import { QUELLEN_WISSEN as Q, QUELLEN_STAATEN, STAAT, IRS } from "../fakten";

const S = "2027-01-01";
const P = EIN_PRODUKT.de;
const FL = STAAT.florida;
const WY = STAAT.wyoming;
const DE = STAAT.delaware;

const QUELLEN: Record<string, GlobalQuelle> = {
  p509: { titel: "IRS: Publication 509 (2027), Steuerkalender", url: "https://www.irs.gov/publications/p509" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/us-firma-fahrplan",
  art: "wissen",
  seo: {
    titel: "US-Firma gründen 2027: Fahrplan — FIAON Global",
    beschreibung: "US-Firma gründen 2027: Was von Januar bis Dezember ansteht, was Sie selbst tun, was wir übernehmen und was ein Start im Januar an Gebühren spart.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 75",
  auge: "Wissen · Fahrplan 2027",
  h1: "US-Firma gründen 2027.",
  h1b: "Ihr Fahrplan bis zur ersten Rechnung.",
  lead: "Sie haben sich für dieses Jahr eine eigene Gesellschaft in den USA vorgenommen. Dieser Fahrplan verteilt den Weg auf zwölf Monate. Er nennt für jeden Abschnitt, was nur Sie erledigen können und was wir Ihnen abnehmen. Am Ende steht eine Firma, die Rechnungen schreibt und ihre Pflichten kennt.",
  ziffern: [
    { wert: "4 Monate", label: "planen wir vom Vorhaben bis zur ersten Rechnung ein" },
    { wert: DE.jahr, label: "Jahressteuer spart in Delaware, wer im Januar statt im Dezember einträgt" },
    { wert: "April 2028", label: "ist die erste US-Meldung fällig, wenn Sie 2027 gründen" },
  ],
  blick: [
    ["Januar", "Vorhaben klären, Bundesstaat und Namen wählen"],
    ["Februar", "Eintragung beim Bundesstaat, Antrag auf die Steuernummer EIN"],
    ["März", "Geschäftskonto und Zahlungswege"],
    ["April", "Erste Rechnung an einen Kunden"],
    ["Mai bis Dezember", "Verkaufen, Belege sammeln, Jahresmeldungen vorbereiten"],
    ["Gebühr für die Eintragung", `${WY.gruendung} in Wyoming, ${DE.gruendung} in Delaware, ${FL.gruendung} in Florida`],
  ],
  kurz: "Wer im Januar 2027 beginnt, schreibt nach diesem Plan im April die erste Rechnung seiner US-Firma. Der Bundesstaat trägt die Gesellschaft ein, danach vergibt die US-Steuerbehörde IRS die Steuernummer, danach folgt das Konto. Diese Reihenfolge lässt sich nicht tauschen. Der Januar spart außerdem Geld: In Delaware fällt für eine Eintragung im Dezember die volle Jahressteuer des alten Jahres an.",
  bloecke: [
    {
      typ: "etappen", id: "fahrplan", h2: "Der Fahrplan für 2027",
      lead: "Die Monate gelten für einen Start im Januar. Beginnen Sie später, verschiebt sich alles um denselben Abstand. Die Zeiten sind Planwerte; wie lange Behörden und Institute brauchen, liegt bei ihnen.",
      etappen: [
        { titel: "Vorhaben klären", dauer: "Januar", text: "Schreiben Sie in drei Sätzen auf, was die Firma verkauft, an wen und warum sie dafür in den USA sitzen soll. Aus diesen drei Sätzen ergeben sich Bundesstaat und Rechtsform. Dann prüfen wir, ob Ihr Wunschname im Register frei ist." },
        { titel: "Firma eintragen", dauer: "Februar", text: `Die Gründungsurkunde geht an den Bundesstaat. Sobald die Eintragung vorliegt, folgt der Antrag auf die EIN, die Steuernummer der Firma. Die IRS bearbeitet ihn ${IRS.einDauer}.` },
        { titel: "Konto vorbereiten", dauer: "März", text: "Mit Gründungsurkunde, EIN-Schreiben und Gesellschaftsvertrag ist die Mappe für das Geschäftskonto vollständig. Wir bereiten den Antrag vor, Sie stellen ihn selbst. Parallel richten Sie ein, wie Ihre Kunden zahlen." },
        { titel: "Erste Rechnung schreiben", dauer: "April", text: "Die Rechnung trägt den Namen der Firma genau so, wie er im Register steht. US-Kunden fragen davor oft nach einem Steuerformular. Halten Sie es bereit, bevor Sie das Angebot verschicken." },
        { titel: "Geschäft aufbauen", dauer: "Mai bis September", text: "Jetzt zählt der Verkauf. Nehmen Sie sich je Monat eine feste Stunde für Belege und Kontoauszug. Verkaufen Sie Waren, prüfen Sie im Sommer, ob in einem Bundesstaat Umsatzsteuer anfällt." },
        { titel: "Jahr abschließen", dauer: "Oktober bis Dezember", text: "Sprechen Sie im Herbst mit Ihrem Steuerberater im Wohnsitzland und lassen Sie die US-Meldung vorbereiten. Im Dezember liegen Auszüge, Rechnungen und eine Liste Ihrer Einlagen in einem Ordner." },
      ],
    },
    {
      typ: "tabelle", id: "aufgaben", h2: "Was Sie tun und was wir tun",
      lead: "Vieles an einer Gründung ist Verwaltung, die Ihnen niemand dankt. Diese Arbeit liegt bei uns. Bei Ihnen bleibt, was nur Sie wissen oder unterschreiben können.",
      kopf: ["Zeitraum", "Ihre Aufgabe", "Unsere Aufgabe"],
      zeilen: [
        ["Januar", "Prüfung auf unserer Seite ausfüllen, Vorhaben beschreiben, Bundesstaat wählen", "Angaben prüfen, Name im Register abgleichen, Honorar schriftlich nennen"],
        ["Februar", "Rechnung begleichen, danach Reisepass hochladen, Urkunden unterzeichnen", "Firma eintragen, Registered Agent stellen, EIN beantragen"],
        ["März", "Antrag für das Konto selbst stellen und Rückfragen zur Person beantworten", "Antrag und Unterlagen vollständig vorbereiten"],
        ["April", "Angebot schreiben, Kunden gewinnen, Rechnung verschicken", "Steuerformular für US-Kunden vorbereiten"],
        ["Mai bis September", "Verkaufen und Belege ablegen", "Post der Behörden annehmen, Fristen im Pflichtenkalender führen"],
        ["Oktober bis Dezember", "Zahlen mit dem Steuerberater im Wohnsitzland besprechen", "Jahresmeldung beim Bundesstaat und erste US-Meldung vorbereiten"],
      ],
    },
    {
      typ: "tabelle", id: "stichtag", h2: "Gründen im Januar oder im Dezember",
      lead: "Viele Gründer wollen unbedingt noch im alten Jahr eintragen. Wir halten das ohne handfesten Grund für einen Fehler. Die Tabelle vergleicht eine Eintragung am 15. Dezember 2026 mit einer am 15. Januar 2027.",
      kopf: ["", "Eintragung im Dezember 2026", "Eintragung im Januar 2027"],
      zeilen: [
        ["Delaware", `Jahressteuer für 2026 in voller Höhe: ${DE.jahr}, fällig am 1. Juni 2027`, `Erste Jahressteuer für 2027: ${DE.jahr}, fällig am 1. Juni 2028`],
        ["Florida", `Erster Jahresbericht schon bis 1. Mai 2027: ${FL.jahr}`, `Erster Jahresbericht bis 1. Mai 2028: ${FL.jahr}`],
        ["Wyoming", `Erster Jahresbericht am 1. Dezember 2027: ${WY.jahr}`, `Erster Jahresbericht am 1. Januar 2028: ${WY.jahr}`],
        ["IRS, Form 5472", "Erste Meldung für 2026 am 15. April 2027, wenn im Dezember schon Geld an die Firma oder für die Gründung geflossen ist", "Erste Meldung für 2027 im April 2028"],
      ],
      fuss: [
        "Delaware rechnet die Jahressteuer nicht anteilig. Sechzehn Tage im Dezember kosten so viel wie ein ganzes Jahr.",
        "Form 5472 gilt für eine LLC mit einem einzigen Inhaber, der nicht in den USA ansässig ist. Einlagen und Gründungskosten zählen zu den meldepflichtigen Vorgängen.",
        "Stand: 1. Januar 2027.",
      ],
    },
    {
      typ: "text", id: "dezember", h2: "Wann der Dezember trotzdem richtig ist",
      absaetze: [
        "Ein unterschriebener Vertrag ist ein guter Grund. Verlangt Ihr Kunde, dass die US-Firma am 2. Januar liefern kann, muss sie im Dezember eingetragen sein. Dann sind 400 $ in Delaware gut angelegt.",
        "Auch ein Übergang hilft: Manche Bundesstaaten nehmen die Unterlagen im Dezember an und tragen die Firma mit Wirkung zum 1. Januar ein. In Florida steht dafür ein eigenes Datumsfeld im Antrag, das Effective Date.",
        "Der Wunsch, im alten Jahr noch etwas abzuschließen, reicht als Grund nicht. Die Firma bekommt dadurch kein zusätzliches Geschäftsjahr, sondern eine zusätzliche Meldung.",
      ],
    },
    {
      typ: "tabelle", id: "beispiel", h2: "Ein Beispiel mit Zahlen",
      lead: "Ein Rechenbeispiel: Eine Webentwicklerin aus Hamburg gründet am 18. Januar 2027 eine LLC in Florida. Ihr erster US-Kunde bestellt im April eine Website für 4.000 $. Das verlangt der Staat Florida von ihr:",
      kopf: ["Datum", "Vorgang", "Betrag"],
      zeilen: [
        ["18. Januar 2027", "Eintragung der LLC mit Registered Agent", FL.gruendung],
        ["Februar 2027", "Antrag auf die EIN bei der IRS", "0 $"],
        ["12. April 2027", "Erste Rechnung an den US-Kunden", "+ 4.000 $"],
        ["1. Januar bis 1. Mai 2028", "Erster Jahresbericht in Florida", FL.jahr],
      ],
      fuss: [
        "Staatliche Gebühren bis Mai 2028 zusammen: 263,75 $. Registered Agent, Buchhaltung und Steuerberater kommen hinzu.",
        "Ihren Gewinn versteuert die Gründerin weiter in Deutschland, wenn sie dort lebt und die Firma von dort führt.",
      ],
    },
    {
      typ: "text", id: "warten", h2: "Was im Januar noch warten darf",
      absaetze: [
        "Ein Büro in den USA brauchen Sie zum Start selten. Eine Geschäftsadresse genügt, solange niemand vor Ort arbeitet. Auch eine zweite Gesellschaft ist zu Beginn fast immer zu früh: Jede LLC hat eigene Fristen und eigene Kosten.",
        "Warten darf auch das perfekte Logo. Ein Kunde, der bestellt, beantwortet mehr Fragen zu Ihrem Angebot als jede Gestaltung.",
        "Nicht warten sollte das Gespräch mit Ihrem Steuerberater. Wo die Firma geführt wird, bestimmt, wo ihr Gewinn versteuert wird. Diese Frage gehört vor die Eintragung.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        "Wir übernehmen die rechte Spalte der Tabelle. Sie beginnen mit der Prüfung auf unserer Website: Sie nennen Vorhaben, Bundesstaat und Kapitalrahmen und sehen Ihr Honorar, bevor Sie sich festlegen.",
        satz("S3", "de"),
        "Im ersten Jahr enthalten sind der Registered Agent, die US-Geschäftsadresse, der Pflichtenkalender, die erste Jahresmeldung beim Bundesstaat samt Staatsgebühr und die erste jährliche US-Meldung. Sie haben eine feste Ansprechperson für alles.",
      ],
      punkte: [
        "Am Anfang genügt die Zahlung Ihrer Rechnung, danach folgt der Reisepass. Alles Weitere holen wir Schritt für Schritt ein.",
        weitererSatz("UEBERGANG-ITIN", "de"),
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Die Monate im Fahrplan sind Planwerte aus unserer Arbeit. Ein Feiertag, eine Rückfrage oder ein fehlendes Dokument kann jeden Abschnitt verlängern.",
        satz("S10", "de"),
        satz("S8", "de"),
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Zu den einzelnen Schritten",
      lead: "Jeder Abschnitt des Fahrplans hat seinen eigenen Beitrag.",
      eintraege: [
        { pfad: "/business/wissen/bundesstaat-waehlen", tag: "Januar" },
        { pfad: "/business/wissen/llc-name-pruefen", tag: "Januar" },
        { pfad: "/business/wissen/ein-beantragen", tag: "Februar" },
        { pfad: "/business/wissen/us-bankkonto-unterlagen", tag: "März" },
      ],
    },
  ],
  fragen: [
    { f: "Wie lange dauert es 2027, eine US-Firma zu gründen?", a: `Planen Sie vom ersten Gespräch bis zur ersten Rechnung rund vier Monate ein. Die Eintragung selbst ist der kürzeste Teil. Länger dauern die Steuernummer und das Konto. Die IRS bearbeitet den Antrag auf die EIN ${IRS.einDauer}.` },
    { f: "Was kostet die Eintragung beim Bundesstaat?", a: `In Wyoming ${WY.gruendung}, in Delaware ${DE.gruendung} und in Florida ${FL.gruendung} (Stand: 1. Januar 2027). Dazu kommen laufende Gebühren: ${DE.jahr} Jahressteuer in Delaware, ${FL.jahr} für den Jahresbericht in Florida und ${WY.jahr} in Wyoming.` },
    { f: "Ist es besser, im Januar oder im Dezember zu gründen?", a: `Ohne dringenden Vertrag im Januar. In Delaware kostet eine Eintragung im Dezember die volle Jahressteuer von ${DE.jahr} für das fast abgelaufene Jahr. Außerdem kann schon für die wenigen Tage eine US-Meldung mit Form 5472 fällig werden.` },
    { f: "Muss ich 2027 für meine US-Firma in die USA fliegen?", a: "Nein. Eintragung, Gesellschaftsvertrag und der Antrag auf die Steuernummer laufen schriftlich. Ob ein Institut für das Konto ein persönliches Treffen verlangt, legt das Institut selbst fest. Für Arbeit vor Ort brauchen Sie ein passendes Visum." },
    { f: "Kann ich schon Rechnungen schreiben, bevor die EIN da ist?", a: "Die Gesellschaft besteht mit der Eintragung und darf Verträge schließen. In der Praxis hilft das wenig: Ohne EIN gibt es kein Geschäftskonto, und US-Kunden fragen vor der Zahlung nach der Steuernummer. Planen Sie die erste Rechnung deshalb für die Zeit danach." },
    { f: "Welche Steuern zahlt meine US-Firma im ersten Jahr?", a: "Das hängt von Rechtsform, Tätigkeit und Ihrem Wohnsitz ab. Eine LLC mit einem Inhaber gilt in den USA ohne andere Wahl nicht als eigenes Steuersubjekt, ihre Zahlen laufen beim Inhaber ein. Ihre Steuerpflicht im Wohnsitzland bleibt bestehen. Klären Sie beides vor der Eintragung mit Ihrem Steuerberater." },
    { f: "Was passiert, wenn ich erst im Sommer anfange?", a: "Dann verschiebt sich der Fahrplan, an den Gebühren ändert sich wenig. In Delaware zahlen Sie für 2027 dieselbe Jahressteuer wie bei einem Start im Januar, denn sie wird nicht anteilig berechnet. Erst ab Oktober lohnt sich die Frage, ob Sie bis Januar warten." },
    { f: "Wie fange ich mit FIAON Global an?", a: `Über „${handlung("angebot", "de")}“ auf dieser Seite. Sie nennen Ihr Vorhaben, den Bundesstaat und Ihren Kapitalrahmen. Danach sehen Sie Ihr Honorar als Betrag. Nehmen wir Ihre Prüfung an, folgen die Rechnung und danach Ihr Reisepass. Mit der Zahlung beginnt die Gründung.` },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/llc-gruenden", "/business/wissen/us-llc-laufende-kosten", "/business/wissen/us-llc-jahresunterlagen", "/business/kosten"],
  quellen: [
    QUELLEN_STAATEN.delaware[0],
    QUELLEN_STAATEN.delaware[1],
    QUELLEN_STAATEN.delaware[2],
    QUELLEN_STAATEN.florida[0],
    QUELLEN_STAATEN.florida[1],
    QUELLEN_STAATEN.wyoming[0],
    Q.ein,
    Q.i5472,
    QUELLEN.p509,
  ],
};
