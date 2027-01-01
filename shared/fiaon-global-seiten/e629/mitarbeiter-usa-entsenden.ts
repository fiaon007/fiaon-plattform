// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER FG · 71 — „MITARBEITER IN DIE USA ENTSENDEN“ (E-629, 23.12.2026)
//
// Suchfrage: Wie entsende ich einen Mitarbeiter in die USA? Aufbau nach den vier Prüfungen, die nebeneinander
// laufen: Visum, Sozialversicherung, Lohnsteuer, Arbeitsvertrag. Alle Quellen am 23.12.2026 geöffnet.
//
// Woher die Zahlen kommen:
// · L-1A/L-1B, neues Büro, Schwestergesellschaft, Höchstdauer: USCIS und 8 CFR 214.2(l) — (l)(1)(ii)(F), (H), (L),
//   (l)(3)(v) und (vii), (l)(14)(ii), (l)(15)(ii). H-1B: 8 CFR 214.2(h), USCIS H-1B FAQ (28.07.2026), Proklamation 18.09.2026.
// · Gebühren: USCIS G-1055 (Ausgabe 30.11.2026), 8 CFR 106.1/106.2; Visagebühren 22 CFR 22.1; ESTA Federal Register 01.10.2026.
// · Sozialversicherung: DVKA (D/USA 101), Abkommen AT–USA Art. 2, 7, 9 mit Verwaltungsvereinbarung Art. 3, BSV-Merkblatt CH–USA.
// · Lohnsteuer: Art. 15 der drei Doppelbesteuerungsabkommen (DE: Kalenderjahr; AT und CH: Zwölfmonatszeitraum), § 50d Abs. 8 EStG.
// · FICA 6,2 % und 1,45 % je Seite, Bemessungsgrenze 2027: IRS Topic 751. Florida Reemployment Tax: Florida Department of Revenue.
//
// Bewusst NICHT als Tatsache übernommen: ob die „Visa Integrity Fee“ (8 U.S.C. § 1806) schon erhoben wird — eine Umsetzungsregel
// war nicht zu finden; und wie sich das Urteil aus Massachusetts zur H-1B-Proklamation vom 18.09.2026 verhält.
// Rechenbeispiel: 695 + 300 + 500 = 1.495 $; 1.385 + 600 + 500 = 2.485 $ (jeweils ohne Visumgebühr 205 $).
// Das E-2-Visum für Inhaber steht in e439/e2-visum — hier nur der Weg für Mitarbeiter.
// Schwester: en/e629/posting-employees-to-the-us.ts (gleicher Aufbau, gleiche Zahlen).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;

/** Eigene Quellen dieses Beitrags (geöffnet am 23.12.2026). */
const QUELLEN: Record<string, GlobalQuelle> = {
  l1a: { titel: "USCIS — L-1A Intracompany Transferee Executive or Manager", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/l-1a-intracompany-transferee-executive-or-manager" },
  cfr214: { titel: "8 CFR 214.2 — Voraussetzungen für B-1, H-1B und L-1", url: "https://www.law.cornell.edu/cfr/text/8/214.2" },
  g1055: { titel: "USCIS — Gebührenverzeichnis G-1055, Ausgabe 30. November 2026", url: "https://www.uscis.gov/g-1055" },
  cfr221: { titel: "22 CFR 22.1 — Visagebühren des US-Außenministeriums", url: "https://www.law.cornell.edu/cfr/text/22/22.1" },
  cfr4151: { titel: "22 CFR 41.51 — E-2-Visum, auch für Mitarbeiter", url: "https://www.law.cornell.edu/cfr/text/22/41.51" },
  h1b: { titel: "USCIS — H-1B FAQ, Stand 28. Juli 2026", url: "https://www.uscis.gov/newsroom/alerts/h-1b-faq" },
  dvka: { titel: "GKV-Spitzenverband, DVKA — Entsendung in die USA", url: "https://www.dvka.de/de/arbeitgeber-erwerbstaetige/laenderspezifische-informationen/abkommenstaaten/usa/entsendung.html" },
  ris: { titel: "RIS — Abkommen Österreich–USA im Bereich der sozialen Sicherheit, Artikel 7", url: "https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR12111326/NOR12111326.html" },
  bsv: { titel: "Bundesamt für Sozialversicherungen — Merkblatt Schweiz–USA", url: "https://www.bsv.admin.ch/fileservice/sdweb-docs-prod-bsvmigch-files/files/2025/07/16/839b7197-4e0b-42f3-903e-bb04bcd3976a.pdf" },
  dba: { titel: "IRS — Doppelbesteuerungsabkommen Deutschland–USA, Artikel 15", url: "https://www.irs.gov/pub/irs-trty/germany.pdf" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/mitarbeiter-usa-entsenden",
  art: "wissen",
  seo: {
    titel: "Mitarbeiter in die USA entsenden: Anleitung — FIAON Global",
    beschreibung: "Mitarbeiter in die USA entsenden: L-1, E-2 und B-1 im Vergleich, Sozialversicherung, 183-Tage-Regel, Gebühren und Ablauf in acht Schritten.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 71",
  auge: "Wissen · Entsendung",
  h1: "Mitarbeiter in die USA entsenden.",
  h1b: "Visum, Sozialversicherung, Lohnsteuer, Vertrag.",
  lead: "Diese Seite zeigt, wie Sie einen Mitarbeiter aus Deutschland, Österreich oder der Schweiz befristet in den USA einsetzen. Vier Prüfungen laufen nebeneinander: Visum, Sozialversicherung, Lohnsteuer und Arbeitsvertrag. Jede folgt eigenen Regeln. Sie lesen, welche Visa infrage kommen, welche Aufgaben die US-Gesellschaft als Arbeitgeber hat und welche Gebühren die Behörden erheben.",
  ziffern: [
    { wert: "5 Jahre", label: "längste Entsendung nach allen drei Sozialversicherungsabkommen" },
    { wert: "1.495 $", label: "Einreichungsgebühren für L-1 bei kleinen Arbeitgebern, ohne Visum" },
    { wert: "7 Jahre", label: "Höchstdauer für Führungskräfte mit L-1A" },
  ],
  blick: [
    ["Visum", "L-1 bei verbundenen Gesellschaften, E-2 für Betriebe aus Vertragsstaaten"],
    ["Voraussetzung L-1", "Ein Jahr Beschäftigung im Unternehmen innerhalb der letzten drei Jahre"],
    ["B-1 und ESTA", "Für Besprechungen und Messen, nicht für laufende Arbeit"],
    ["Sozialversicherung", "Certificate of Coverage statt A1, längstens fünf Jahre"],
    ["Lohnsteuer", "183-Tage-Regel; sie entfällt, wenn die US-Gesellschaft den Lohn trägt"],
    ["Arbeitsvertrag", "Schriftliche Zusatzvereinbarung vor der Abreise"],
    ["Gebühren L-1", "1.495 $ für kleine Arbeitgeber, sonst 2.485 $, dazu 205 $ für das Visum"],
  ],
  kurz: "Einen Mitarbeiter in die USA entsenden Sie mit einem Arbeitsvisum, meist L-1 oder E-2, einer Bescheinigung über die Sozialversicherung im Heimatland und einer Zusatzvereinbarung zum Arbeitsvertrag. Das L-1-Visum setzt eine verbundene US-Gesellschaft und ein Jahr Beschäftigung im Unternehmen voraus. Nach den Abkommen bleibt der Mitarbeiter längstens fünf Jahre im Heimatland versichert. Trägt die US-Gesellschaft den Lohn, dürfen die USA ihn vom ersten Arbeitstag an besteuern.",
  bloecke: [
    {
      typ: "fuerwider", id: "wege", h2: "Entsendung oder lokale Anstellung",
      lead: "Bei einer Entsendung bleibt der Arbeitsvertrag im Heimatland bestehen, und der Einsatz in den USA ist von Anfang an befristet. Bei einer lokalen Anstellung schließt der Mitarbeiter einen Vertrag mit der US-Gesellschaft und wechselt ganz in das US-System. Beide Wege setzen eine Arbeitserlaubnis voraus.",
      plus: {
        titel: "Das spricht für die Entsendung",
        punkte: [
          "Der Mitarbeiter bleibt in der Rentenversicherung seines Heimatlands.",
          "Mit der Bescheinigung entfallen die US-Sozialabgaben für beide Seiten.",
          "Dauer und Rückkehr stehen vor der Abreise fest.",
          "Wissen aus dem Stammhaus kommt direkt in die US-Gesellschaft.",
        ],
      },
      minus: {
        titel: "Das spricht für die lokale Anstellung",
        punkte: [
          "Der Einsatz ist auf Dauer angelegt oder soll länger als fünf Jahre laufen.",
          "Lohn, Abgaben und Arbeitsrecht liegen in einer Hand: bei der US-Gesellschaft.",
          "US-Staatsangehörige und Inhaber einer Green Card brauchen kein Visum.",
          "Für den Rentenanspruch zählen die Abkommen Versicherungszeiten aus beiden Ländern zusammen.",
        ],
      },
    },
    {
      typ: "tabelle", id: "visa", h2: "L-1, E-2, B-1 und H-1B im Vergleich",
      lead: "Vier Visa kommen für Mitarbeiter in Betracht. Für Unternehmen mit eigener US-Gesellschaft sind L-1 und E-2 die üblichen Wege.",
      kopf: ["Visum", "Für wen", "Voraussetzung", "Dauer"],
      zeilen: [
        ["L-1A", "Geschäftsführer und Führungskräfte", "Verbundene US-Gesellschaft; ein Jahr Beschäftigung im Ausland innerhalb der letzten drei Jahre", "Drei Jahre, bei einem neuen Büro ein Jahr; höchstens sieben Jahre"],
        ["L-1B", "Mitarbeiter mit besonderem Fachwissen über Produkte oder Abläufe des Unternehmens", "Wie L-1A, dazu der Nachweis dieses Fachwissens", "Drei Jahre, bei einem neuen Büro ein Jahr; höchstens fünf Jahre"],
        ["E-2 für Mitarbeiter", "Führungskräfte und Mitarbeiter, deren Qualifikation für den Betrieb unverzichtbar ist", "US-Betrieb mindestens zur Hälfte im Eigentum von Staatsangehörigen eines Vertragsstaats; Mitarbeiter mit derselben Staatsangehörigkeit", "Zwei Jahre je Einreise, Verlängerungen ohne feste Obergrenze"],
        ["B-1", "Geschäftsreisende", "Besprechungen, Verhandlungen, Kongresse; keine laufende Arbeit in den USA", "Ein bis sechs Monate, insgesamt in der Regel höchstens ein Jahr"],
        ["H-1B", "Fachkräfte in Berufen, die einen Hochschulabschluss voraussetzen", "Registrierung im März, jährliche Obergrenze, Auswahl nach Lohnniveau", "Drei Jahre, höchstens sechs Jahre"],
      ],
      fuss: [
        "Deutschland, Österreich und die Schweiz sind Vertragsstaaten für das E-2-Visum. Reisen mit ESTA dauern höchstens neunzig Tage und haben dieselben inhaltlichen Grenzen wie B-1.",
        "H-1B, Stand 23. Dezember 2026: Das Kontingent für das Haushaltsjahr 2027 ist ausgeschöpft. Eine Proklamation vom 18. September 2026 verlängert die Zahlung von 100.000 $ für neue Anträge zugunsten von Personen außerhalb der USA. Die Umsetzung der ersten Proklamation hat ein Bundesgericht im Juni 2026 aufgehoben. Den geltenden Stand nennt die USCIS.",
      ],
    },
    {
      typ: "text", id: "l1", h2: "L-1-Visum: verbundene Gesellschaft und neues Büro",
      absaetze: [
        "Das L-1-Visum ist für Versetzungen innerhalb eines Unternehmens gemacht. Den Antrag stellt die US-Gesellschaft mit Form I-129 bei der Einwanderungsbehörde USCIS. Erst nach der Bewilligung beantragt der Mitarbeiter das Visum beim US-Konsulat. Das Jahr Beschäftigung muss ohne Unterbrechung im Ausland und innerhalb der letzten drei Jahre liegen.",
        "Beide Gesellschaften müssen verbunden sein: als Mutter und Tochter, als Zweigniederlassung oder als Schwestergesellschaften. Schwestern sind sie auch dann, wenn dieselbe Person beide besitzt und kontrolliert, etwa eine GmbH und eine US-LLC. Das Eigentum an der LLC zeigt das Operating Agreement. Außerdem muss das Unternehmen in den USA und in mindestens einem weiteren Land laufend tätig sein; ein Büro oder ein Vertreter allein genügt dafür nicht.",
        "Ist die US-Gesellschaft noch kein Jahr tätig, gilt sie als neues Büro („new office“). Die erste Bewilligung läuft dann ein Jahr. Für die Verlängerung zeigt die Gesellschaft, was in diesem Jahr entstanden ist: laufendes Geschäft, Personal mit Lohnnachweisen, Finanzlage und Aufgaben des Mitarbeiters. Zum ersten Antrag eines neuen Büros gehören diese Nachweise:",
      ],
      punkte: [
        "Geschäftsräume sind bereits gesichert.",
        "L-1A: Das Büro trägt innerhalb eines Jahres eine Führungsposition. Dazu gehören Aufbau und Ziele des Büros, die Höhe der Investition und die Finanzkraft der ausländischen Gesellschaft.",
        "L-1B: Die US-Gesellschaft kann den Mitarbeiter bezahlen und den Betrieb aufnehmen.",
        "Inhaber und große Gesellschafter weisen zusätzlich nach, dass ihr Einsatz befristet ist und sie danach ins Ausland zurückkehren.",
      ],
      nach: "Der Ehepartner erhält den Status L-2S und darf in den USA arbeiten. Ledige Kinder unter einundzwanzig Jahren reisen mit L-2 ein. Soll ein L-1B-Mitarbeiter überwiegend bei einem fremden Unternehmen arbeiten, gelten engere Grenzen.",
    },
    {
      typ: "tabelle", id: "sozialversicherung", h2: "Certificate of Coverage: Sozialversicherung im Heimatland",
      lead: "Die A1-Bescheinigung gilt für Entsendungen innerhalb Europas, nicht für die USA. Dort zeigt das Certificate of Coverage, dass der Mitarbeiter im Heimatland versichert bleibt. Die USA haben dazu Abkommen mit allen drei Ländern geschlossen.",
      kopf: ["", "Deutschland", "Österreich", "Schweiz"],
      zeilen: [
        ["Weiter versichert in", "Rentenversicherung", "Pensionsversicherung", "AHV und IV"],
        ["Längste Dauer", "Fünf Jahre", "Fünf Jahre", "Fünf Jahre"],
        ["Bescheinigung", "D/USA 101", "Bescheinigung nach dem Abkommen", "Entsendungsbescheinigung"],
        ["Ausgestellt von", "Gesetzliche Krankenkasse, sonst DVKA; Antrag elektronisch", "Zuständiger Krankenversicherungsträger", "AHV-Ausgleichskasse, Antrag über ALPS"],
        ["Längerer Einsatz", "Ausnahmevereinbarung, Antrag möglichst vier Monate vorher", "Ausnahme durch Einigung der Behörden beider Staaten", "Verlängerung auf insgesamt höchstens sechseinhalb Jahre"],
      ],
      fuss: [
        "Ohne Bescheinigung fallen US-Sozialabgaben an: je 7,65 % des Lohns für Arbeitgeber und Mitarbeiter. Der Anteil von 6,2 % für Social Security endet 2027 bei 192.300 $ Jahreslohn (IRS, Topic 751).",
        "Deutschland: Eine geplante Dauer von mehr als fünf Jahren führt vom ersten Tag an zum US-Recht. Die übrigen Zweige der Sozialversicherung regelt nicht das Abkommen, sondern § 4 SGB IV.",
        "Deutschland: Erkrankt ein entsandter Mitarbeiter, leistet zunächst der Arbeitgeber. Die Krankenkasse erstattet höchstens, was im Inland angefallen wäre (§ 17 SGB V).",
      ],
    },
    {
      typ: "text", id: "lohnsteuer", h2: "Lohnsteuer und die US-Gesellschaft als Arbeitgeber",
      absaetze: [
        "Bei der Entsendung bleibt das Stammhaus Arbeitgeber, die US-Gesellschaft ist Einsatzort und stellt den Antrag für das L-1-Visum. Sobald sie selbst Löhne zahlt, wird sie nach US-Recht Arbeitgeber. Sie braucht dann eine Steuernummer (EIN), prüft die Arbeitserlaubnis mit Form I-9, behält Lohnsteuer nach Form W-4 ein und meldet den Jahreslohn mit Form W-2.",
        "Dazu kommen Anmeldungen im Bundesstaat des Arbeitsorts. Florida erhebt zum Beispiel eine Abgabe zur Arbeitslosenversicherung: für neue Arbeitgeber 2,7 % auf die ersten 7.000 $ Jahreslohn je Beschäftigtem. Liegt der Arbeitsort nicht im Bundesstaat der Gründung, meldet sich die Gesellschaft dort in der Regel zusätzlich als auswärtige Gesellschaft an.",
        "Die USA dürfen Lohn für Arbeit in den USA grundsätzlich besteuern. Die Doppelbesteuerungsabkommen mit allen drei Ländern machen in Artikel 15 eine Ausnahme für kurze Einsätze. Dafür müssen drei Bedingungen zugleich erfüllt sein:",
      ],
      punkte: [
        "Der Aufenthalt in den USA bleibt innerhalb der 183-Tage-Grenze. Das Abkommen mit Deutschland zählt je Kalenderjahr, die Abkommen mit Österreich und der Schweiz zählen in jedem Zeitraum von zwölf Monaten.",
        "Der Lohn kommt von einem Arbeitgeber, der nicht in den USA ansässig ist, oder wird für ihn gezahlt.",
        "Keine US-Betriebsstätte dieses Arbeitgebers trägt den Lohn.",
      ],
      nach: "Trägt die US-Gesellschaft den Lohn, greift die Ausnahme nicht, auch bei kurzen Einsätzen. Auch für die Sozialversicherung zählt, wer zahlt: Das deutsche Abkommen verlangt Arbeit für Rechnung des entsendenden Arbeitgebers. Deutschland stellt US-Lohn in der Regel nur frei, wenn der Mitarbeiter die Besteuerung in den USA oder deren Verzicht nachweist (§ 50d Abs. 8 EStG). Einige US-Bundesstaaten wenden die Abkommen nicht an.",
    },
    {
      typ: "tabelle", id: "kosten", h2: "Was die Behörden für Antrag und Visum berechnen",
      lead: "Die Beträge gelten mit Stand 23. Dezember 2026. Als kleiner Arbeitgeber gilt, wer in den USA einschließlich verbundener Unternehmen höchstens fünfundzwanzig Vollzeitkräfte beschäftigt.",
      kopf: ["Gebühr", "Kleiner Arbeitgeber", "Übrige Arbeitgeber"],
      zeilen: [
        ["Form I-129 für L-1", "695 $", "1.385 $ auf Papier, 1.335 $ online"],
        ["Asylum Program Fee", "300 $", "600 $"],
        ["Fraud Prevention and Detection Fee, beim ersten L-1-Antrag", "500 $", "500 $"],
        ["Summe für einen ersten L-1-Antrag auf Papier", "1.495 $", "2.485 $"],
        ["Beschleunigte Bearbeitung (Form I-907), freiwillig", "2.965 $", "2.965 $"],
        ["Visum beim Konsulat: L oder H", "205 $", "205 $"],
        ["Visum beim Konsulat: E-2", "315 $", "315 $"],
        ["Visum beim Konsulat: B-1", "185 $", "185 $"],
        ["ESTA", "40,62 $", "40,62 $"],
      ],
      hervor: 3,
      fuss: [
        "Mit Form I-907 bearbeitet die USCIS einen L-1-Antrag in fünfzehn Werktagen.",
        "Arbeitgeber mit mindestens fünfzig Beschäftigten in den USA, von denen mehr als die Hälfte H-1B oder L-1 hat, zahlen für L-1 zusätzlich 4.500 $.",
        "Ein Gesetz von 2025 sieht bei der Erteilung eines Visums eine weitere Gebühr von mindestens 250 $ vor (8 U.S.C. § 1806). Ob sie bereits erhoben wird, nennt das Konsulat bei der Antragstellung.",
        "Honorare für Anwalt und Steuerberater kommen hinzu.",
      ],
    },
    {
      typ: "etappen", id: "ablauf", h2: "Entsendung in acht Schritten",
      lead: "Die Reihenfolge hat einen Grund: Dauer und Lohnzahlung wirken auf Visum, Sozialversicherung und Steuer zugleich.",
      etappen: [
        { titel: "Einsatz festlegen", dauer: "Vor allem anderen", text: "Halten Sie Aufgabe, Ort, Beginn, Dauer und Rückkehr fest. Legen Sie fest, welche Gesellschaft den Lohn trägt." },
        { titel: "US-Gesellschaft vorbereiten", dauer: "Vor dem Visumsantrag", text: "Die Gesellschaft ist eingetragen, hat eine EIN und ein Operating Agreement, das Eigentum und Kontrolle zeigt. Für ein neues Büro sind die Räume gesichert." },
        { titel: "Visum bestimmen", dauer: "Mit einem Einwanderungsanwalt", text: "Verbundene Gesellschaften und ein Jahr Beschäftigung sprechen für L-1. Gehört der US-Betrieb Staatsangehörigen eines Vertragsstaats, kommt auch E-2 in Betracht." },
        { titel: "Bescheinigung beantragen", dauer: "Vor dem ersten Arbeitstag", text: "Der Arbeitgeber beantragt die Bescheinigung über die Sozialversicherung im Heimatland. Die US-Gesellschaft bewahrt eine Kopie für Prüfungen der IRS auf." },
        { titel: "Arbeitsvertrag ergänzen", dauer: "Vor der Abreise", text: "Bei mehr als vier Wochen Auslandseinsatz verlangt § 2 NachwG in Deutschland schriftlich: Land, Dauer, Währung, Zulagen und Rückkehr. Sinnvoll sind auch Regeln zu Steuer, Krankenversicherung und vorzeitigem Ende." },
        { titel: "Antrag einreichen", dauer: "Nach Vorliegen aller Nachweise", text: "Für L-1 reicht die US-Gesellschaft Form I-129 bei der USCIS ein. Ein E-2-Visum beantragt der Mitarbeiter aus dem Ausland direkt beim Konsulat." },
        { titel: "Visum und Einreise", dauer: "Nach der Bewilligung", text: "Das Konsulat prüft den Mitarbeiter und die Unterlagen. Bei der Einreise legt die Grenzbehörde fest, wie lange er bleiben darf." },
        { titel: "Lohn und Tage erfassen", dauer: "Ab dem ersten Arbeitstag", text: "Führen Sie einen Kalender über alle Aufenthaltstage in den USA. Zahlt die US-Gesellschaft Lohn, kommen Form I-9, Form W-4 und die Anmeldungen im Bundesstaat hinzu." },
      ],
    },
    {
      typ: "paket", id: "mandat", h2: "Die US-Gesellschaft für Ihre Entsendung",
      lead: `Wir gründen die US-Gesellschaft in Delaware, Florida oder Wyoming, beantragen die EIN und holen das Operating Agreement ein. Der Visumsantrag und die Lohnabrechnung sind nicht Teil des Mandats. ${P.karteLead}`,
      paket: "global_struktur",
    },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "FIAON Global ist keine Kanzlei. Einwanderungsrecht, Arbeitsrecht und Steuern liegen bei Partner-Anwälten und Steuerberatern mit eigener Zulassung.",
        "Für das Visum sind USCIS und Konsulat zuständig, für die Einreise die Grenzbehörde. Buchen Sie Umzug und Wohnung erst nach der Erteilung.",
        "Gebühren und Regeln für Visa haben sich 2026 mehrfach geändert. Prüfen Sie das Gebührenverzeichnis am Tag der Einreichung.",
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Verwandte Beiträge",
      lead: "Vor der Entsendung stehen Rechtsform, Steuernummer und die Frage, ob ein Inhaber selbst in die USA geht.",
      eintraege: [
        { pfad: "/business/wissen/e2-visum", tag: "Visum für Inhaber" },
        { pfad: "/business/wissen/tochter-oder-zweigniederlassung", tag: "Rechtsform" },
        { pfad: "/business/wissen/markteintritt-usa", tag: "Markteintritt" },
        { pfad: "/business/wissen/ein-beantragen", tag: "EIN" },
      ],
    },
  ],
  fragen: [
    { f: "Wie kann ich einen Mitarbeiter in die USA entsenden?", a: "Sie legen Aufgabe, Dauer und Lohnzahlung fest, wählen das passende Visum und beantragen die Bescheinigung über die Sozialversicherung im Heimatland. Dazu kommt eine schriftliche Zusatzvereinbarung zum Arbeitsvertrag. Für ein L-1-Visum brauchen Sie eine verbundene US-Gesellschaft, die den Antrag bei der USCIS stellt." },
    { f: "Welches Visum braucht ein Mitarbeiter für die USA?", a: "Für Führungskräfte und Fachleute aus dem eigenen Unternehmen ist es meist L-1A oder L-1B. Gehört der US-Betrieb mindestens zur Hälfte Staatsangehörigen eines Vertragsstaats, kommt E-2 in Betracht; der Mitarbeiter braucht dann dieselbe Staatsangehörigkeit. B-1 deckt nur Geschäftsreisen ab. H-1B ist an eine jährliche Auswahl gebunden." },
    { f: "Gilt die A1-Bescheinigung in den USA?", a: "Nein. Für die USA gibt es eigene Bescheinigungen nach dem jeweiligen Sozialversicherungsabkommen, in den USA Certificate of Coverage genannt. In Deutschland heißt das Dokument D/USA 101 und kommt von der gesetzlichen Krankenkasse oder der DVKA. In Österreich stellt es der Krankenversicherungsträger aus, in der Schweiz die AHV-Ausgleichskasse." },
    { f: "Wie lange darf eine Entsendung in die USA dauern?", a: "In der Sozialversicherung längstens fünf Jahre, sofern keine Ausnahme vereinbart ist. Das Visum hat eigene Grenzen: höchstens sieben Jahre mit L-1A und fünf Jahre mit L-1B. Ein neues Büro erhält zunächst ein Jahr. Es gilt jeweils die kürzere Grenze." },
    { f: "Darf ein Mitarbeiter mit ESTA oder B-1 in den USA arbeiten?", a: "Er darf dort Besprechungen führen, Verträge verhandeln und Kongresse besuchen. Laufende Arbeit für die US-Gesellschaft ist damit nicht erlaubt. Auch Bauarbeiten zählen als Arbeit; ausgenommen ist, wer andere dabei beaufsichtigt oder schult. Montage und Wartung einer Anlage, die der US-Kunde im Ausland gekauft hat, sind mit B-1 unter Bedingungen möglich. Mit ESTA endet der Aufenthalt nach höchstens neunzig Tagen." },
    { f: "Was kostet ein L-1-Visum?", a: "Ein kleiner Arbeitgeber zahlt für den ersten Antrag 1.495 $: 695 $ für Form I-129, 300 $ Asylum Program Fee (Abgabe für das Asylverfahren) und 500 $ Fraud Fee (Gebühr zur Betrugsprävention). Für größere Arbeitgeber sind es auf Papier 2.485 $. Das Visum beim Konsulat kostet 205 $. Die beschleunigte Bearbeitung für 2.965 $ ist freiwillig (Stand: Dezember 2026)." },
    { f: "Kann ich mich als Inhaber selbst mit L-1 entsenden?", a: "Ja, das US-Recht schließt Inhaber und große Gesellschafter nicht aus. Sie weisen aber zusätzlich nach, dass Ihr Einsatz befristet ist und Sie danach ins Ausland zurückkehren. Die ausländische Gesellschaft muss währenddessen weiter tätig bleiben. Wer dauerhaft den eigenen US-Betrieb führen will, prüft meist das E-2-Visum." },
    { f: "Wo zahlt ein entsandter Mitarbeiter Lohnsteuer?", a: "Grundsätzlich dürfen die USA den Lohn für Arbeit in den USA besteuern. Innerhalb der 183-Tage-Grenze bleibt es beim Heimatland, wenn kein US-Arbeitgeber und keine US-Betriebsstätte den Lohn trägt. Trägt die US-Gesellschaft den Lohn, entfällt diese Ausnahme. Den Einzelfall klärt ein Steuerberater mit eigener Zulassung." },
  ],
  paket: "global_struktur",
  weiter: ["/business/tochtergesellschaft-usa", "/business/us-firmengruendung", "/business/us-pflichten", "/business/aus-deutschland", "/business/industrie", "/business/businessplan-e2-visum"],
  quellen: [
    QUELLEN.l1a,
    QUELLEN.cfr214,
    QUELLEN.g1055,
    QUELLEN.cfr221,
    QUELLEN.cfr4151,
    QUELLEN.h1b,
    QUELLEN.dvka,
    QUELLEN.ris,
    QUELLEN.bsv,
    QUELLEN.dba,
  ],
};
