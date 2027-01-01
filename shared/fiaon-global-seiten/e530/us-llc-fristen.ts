// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: US-LLC FRISTEN — MIT FRISTEN-PLANER (25.11.2026, E-530, FG · 57)
//
// Hauptsuchwort „US-LLC Fristen“ (Titel, H1, Lead, Kurz, erste H2); daneben „us fristen 2027“ (Frage zum Jahr; die Einzelheiten zu Form 5472 stehen auf /business/wissen/form-5472),
// „steuerfrist usa“, „annual report llc frist“, „fbar frist“, „form 7004 verlängerung“, „delaware annual tax frist“.
// Thema Nr. 1 aus E-530 recherche/themen.md.
// Abgrenzung: /business/wissen/llc-steuererklaerung (FG · 38) erklärt, WELCHE Erklärung je Struktur anfällt, und
// /business/us-pflichten die Leistung — hier steht der persönliche KALENDER aller Fristen (Bund, Staat, Jahresbericht und
// Franchise Tax, 5472/1120, 1065/K-1, 8804/8813, 1040-NR, FBAR, 1099-NEC, Lohnmeldungen) mit dem Werkzeug
// werkzeuge/fristen-planer.ts: drei Kalenderjahre mit Kalender-Datei.
// Weiterlesen: llc-steuererklaerung (Nachbarseite), form-5472, us-pflichten und llc-retten-oder-aufloesen (der Weg nach
// einer versäumten Frist, auf den der Block „verpasst“ verweist).
//
// Geprüft am 25.11.2026 an den amtlichen Texten — die Einzelheiten stehen im Kopf von werkzeuge/fristen-planer.ts.
// Jede Zahl Dritter liest diese Seite aus WERKZEUG.zahlen (eine Quelle für Werkzeug und Text). Zusätzlich hier belegt:
//   · i5472: weitere 25.000 $ je angefangene dreißig Tage, wenn die Meldung mehr als neunzig Tage nach einer Mitteilung
//     der IRS fehlt; „Foreign-owned U.S. DE“ auf Form 1120 und Form 7004; 25 % ausländischer Anteilseigner; Pflicht nur
//     bei meldepflichtigen Vorgängen (Einlagen zählen dazu).
//   · i1065: Strafmitteilung → Begründung möglich, die IRS prüft „reasonable cause“; Form 1065 für 2025 bis 16. März 2026;
//     keine Erklärung, wenn die Gesellschaft weder Einnahmen noch Ausgaben hatte. Rev. Proc. 2025-32: 260 $ ab 2027.
//   · i7004 Line 4: Personengesellschaft mit Büchern außerhalb der USA und Puerto Ricos → 15. Juni ohne Antrag.
//   · i1120f: Eigentümer als ausländische Kapitalgesellschaft → Form 1120-F (15. Juni ohne, 15. April mit US-Büro).
//   · i1099mec: Zahlungen an Corporations in der Regel nicht meldepflichtig, an Anwälte schon.
//   · Publication 509: Form 940/941 bis zum zehnten Tag des zweiten Monats bei vollständiger, rechtzeitiger Einzahlung.
//   · IRS FBAR-Seite: die LLC ist ausdrücklich genannt; Erträge des Kontos spielen keine Rolle; elektronisch über FinCEN.
//   · iw2w3: W-2/W-3 für 2026 bei der SSA bis 1. Februar 2027. Form 8822-B: auch neue Geschäftsanschrift.
//   · Delaware Alternative Entity Tax: keine anteilige Berechnung; Steuer für jedes Jahr, in dem die LLC geführt wird.
//   · Florida § 605.0212(1): auch registrierte ausländische LLCs reichen den Annual Report ein; § 605.0213(6) und die
//     Seite des Wyoming Secretary of State: Wiederherstellung nach Auflösung (Reinstatement), in Wyoming nur binnen zwei
//     Jahren; § 605.0714 / § 607.1420: Auflösung am vierten Freitag im September. Florida Department of Revenue:
//     F-1120 der Eigentümer-Kapitalgesellschaft einer LLC; Verlängerung der F-1120 mit eigenem Antrag F-7004.
//   · Wyoming FAQ: säumig ab dem zweiten Tag des Folgemonats.
// Wortwand: Dauern als Zahlwort, Fristen als Datum; kein „bis zu“; kein „Zins“ neben „1,5 %“; kein Steuerversprechen;
// Österreich und Schweiz nie im selben Satz wie Konto; keine Zusage — es entscheiden IRS, FinCEN und die Staaten.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";
import { SAETZE_BETRAEGE, SCHRITTE_KOPF, satz } from "../../fiaon-global-saetze";
import { prozentText, usdText } from "../werkzeuge/kern";
import { WERKZEUG, floridaBericht } from "../werkzeuge/fristen-planer";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;
const TEIL = SCHRITTE_KOPF.de.teile;
/** Aus der Liste „im ersten Jahr enthalten“ (Vertrag Ziffer 2 und 3) — nie getippt. */
const PFLICHTENKALENDER = P.enthalten.find((x) => x.startsWith("Pflichtenkalender"))!;
const ERSTE_US_MELDUNG = P.enthalten.find((x) => x.startsWith("Die erste jährliche US-Meldung"))!;
const klein = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

/** Zahlen Dritter aus dem Werkzeug (eine Quelle). */
const z = (k: string): number => WERKZEUG.zahlen[k].wert;
const u = (n: number) => usdText(n, "de");
const p = (n: number) => prozentText(n, "de");
const STRAFE_5472 = u(z("strafe5472"));
const FBAR_SCHWELLE = u(z("fbarSchwelle"));
const DE_LLC = u(z("deLlcNeu"));
const DE_LLC_ALT = u(z("deLlcAlt"));
const DE_BERICHT = u(z("deBericht"));
const DE_MINDEST = u(z("deCorpMindest"));
const DE_KAPITAL = u(z("deKapitalMindest"));
const DE_VERZUG = `${u(z("deVerzug"))} Strafe und ${p(z("deVerzugProzent"))} je Monat auf Steuer und Strafe`;
const FL_LLC = u(floridaBericht(false));
const FL_CORP = u(floridaBericht(true));
const FL_ZUSCHLAG = u(z("flZuschlag"));
const WY_MINDEST = u(z("wyMindest"));
const WY_ANTEIL = p(z("wyAnteil") * 100);
const VORAUS = u(z("vorausSchwelle"));
const NEC = u(z("necSchwelle"));
const NEC27 = u(z("necSchwelle2027"));
const STRAFE_1065 = u(z("strafe1065"));
const STRAFE_1065_NEU = u(z("strafe1065Neu"));
const STRAFE_1065_JAHR = z("strafe1065NeuJahr");
/** Satzteil zur Strafe bei Form 1065: alter und neuer Betrag, je nach Jahr der Fälligkeit. */
const STRAFE_1065_TEXT = `${STRAFE_1065} bei Erklärungen, die ${STRAFE_1065_JAHR - 1} fällig waren, ${STRAFE_1065_NEU} bei Erklärungen, die ${STRAFE_1065_JAHR} fällig sind (Rev. Proc. 2025-32)`;
const ANTEIL_5472 = p(z("anteil5472"));
const JAHRESBETREUUNG = SAETZE_BETRAEGE.de.jahresbetreuung;

/** Quellen dieses Beitrags, selbst abgerufen am 25.11.2026 — die des Werkzeugs zuerst, in seiner Reihenfolge. */
const QUELLEN: GlobalQuelle[] = [
  { titel: "IRS — Instructions for Form 5472 (Rev. 12/2026)", url: "https://www.irs.gov/instructions/i5472" },
  { titel: "IRS — Instructions for Form 1120 (2025)", url: "https://www.irs.gov/instructions/i1120" },
  { titel: "IRS — Instructions for Form 7004 (Rev. 12/2025)", url: "https://www.irs.gov/instructions/i7004" },
  { titel: "IRS — Instructions for Form 1065 (2025)", url: "https://www.irs.gov/instructions/i1065" },
  { titel: "IRS — Internal Revenue Bulletin 2025-45, Rev. Proc. 2025-32", url: "https://www.irs.gov/irb/2025-45_IRB" },
  { titel: "IRS — Instructions for Forms 8804, 8805 and 8813 (12/2026)", url: "https://www.irs.gov/instructions/i8804" },
  { titel: "IRS — Instructions for Form 1040-NR (2025)", url: "https://www.irs.gov/instructions/i1040nr" },
  { titel: "IRS — Instructions for Form 1120-F (2025)", url: "https://www.irs.gov/instructions/i1120f" },
  { titel: "IRS — Report of Foreign Bank and Financial Accounts (FBAR)", url: "https://www.irs.gov/businesses/small-businesses-self-employed/report-of-foreign-bank-and-financial-accounts-fbar" },
  { titel: "IRS — Instructions for Forms 1099-MISC and 1099-NEC (12/2026)", url: "https://www.irs.gov/instructions/i1099mec" },
  { titel: "IRS — Rev. Proc. 2026-35, Inflation Adjusted Items for 2027", url: "https://www.irs.gov/pub/irs-drop/rp-26-35.pdf" },
  { titel: "IRS — Publication 509 (2027), Tax Calendars", url: "https://www.irs.gov/publications/p509" },
  { titel: "IRS — General Instructions for Forms W-2 and W-3 (2026)", url: "https://www.irs.gov/instructions/iw2w3" },
  { titel: "IRS — About Form 8822-B", url: "https://www.irs.gov/forms-pubs/about-form-8822-b" },
  { titel: "FinCEN — Beneficial Ownership Information Reporting", url: "https://www.fincen.gov/boi" },
  { titel: "Delaware Division of Corporations — Franchise Taxes", url: "https://corp.delaware.gov/paytaxes/" },
  { titel: "Delaware Division of Corporations — Alternative Entity Tax", url: "https://corp.delaware.gov/alt-entitytaxinstructions/" },
  { titel: "Delaware Division of Corporations — How to Calculate Franchise Taxes", url: "https://corp.delaware.gov/frtaxcalc/" },
  { titel: "Delaware Code, Title 6, Chapter 18, Subchapter XI — Annual Tax (§ 18-1107)", url: "https://delcode.delaware.gov/title6/c018/sc11/index.html" },
  { titel: "Delaware General Assembly — House Bill 400 (unterzeichnet am 21.05.2026)", url: "https://legis.delaware.gov/BillDetail/143069" },
  { titel: "Delaware General Assembly — House Bill 400, Session Law Chapter 273 (Abschnitte 23 und 45)", url: "https://legis.delaware.gov/json/BillDetail/GenerateHtmlDocumentSessionLaw?sessionLawId=143069&docTypeId=13&sessionLawName=chp273" },
  { titel: "Florida Statutes 2026, § 605.0212 — Annual Report der LLC", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0212" },
  { titel: "Florida Statutes 2026, § 605.0213 — Gebühren der LLC", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0213" },
  { titel: "Florida Statutes 2026, § 605.0714 — Auflösung durch die Behörde (LLC)", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0714" },
  { titel: "Florida Statutes 2026, § 607.1622 — Annual Report der Corporation", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.1622" },
  { titel: "Florida Statutes 2026, § 607.0122 — Gebühren der Corporation", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.0122" },
  { titel: "Florida Statutes 2026, § 607.193 — Zusatzgebühr und Zuschlag", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.193" },
  { titel: "Florida Statutes 2026, § 607.1420 — Auflösung durch die Behörde (Corporation)", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.1420" },
  { titel: "Florida Department of Revenue — Corporate Income Tax", url: "https://floridarevenue.com/taxes/taxesfees/Pages/corporate.aspx" },
  { titel: "Wyoming Secretary of State — Annual Report", url: "https://wyobiz.wyo.gov/Business/AnnualReport.aspx" },
  { titel: "Wyoming Secretary of State — Fragen zu Unternehmen", url: "https://sos.wyo.gov/faqs.aspx?root=BUS" },
  { titel: "FinCEN — Report Foreign Bank and Financial Accounts (FBAR)", url: "https://www.fincen.gov/report-foreign-bank-and-financial-accounts" },
];

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/us-llc-fristen",
  art: "wissen",
  seo: {
    titel: "US-LLC Fristen: Kalender und Fristen-Planer — FIAON Global",
    beschreibung: "US-LLC Fristen mit Quellen: Form 5472, 1120, 1065, Annual Report, Franchise Tax und FBAR. Der Fristen-Planer erstellt Ihren Kalender (.ics).",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 57",
  auge: "Wissen · Fristen",
  h1: "US-LLC Fristen.",
  h1b: "Bund, Bundesstaat und Konten in einem Kalender.",
  lead: "US-LLC Fristen kommen von drei Stellen: von der US-Steuerbehörde IRS, vom Bundesstaat der Gründung und, bei Konten außerhalb der USA, von der Behörde FinCEN. Diese Seite ordnet jede Frist mit amtlicher Quelle. Der Fristen-Planer erstellt aus Bundesstaat, Rechtsform und Gründungsdatum Ihren Fristenkalender für drei Kalenderjahre, mit Kalender-Datei zum Übernehmen.",
  ziffern: [
    { wert: "15. April", label: "Form 5472, Form 1120 und FBAR (Steuerjahr = Kalenderjahr)" },
    { wert: STRAFE_5472, label: "Strafe der IRS je fehlender Form 5472" },
    { wert: FBAR_SCHWELLE, label: "FBAR-Meldung, wenn Konten außerhalb der USA zusammen diesen Betrag übersteigen" },
  ],
  blick: [
    ["Bund (IRS)", "Form 5472 mit Pro-forma-1120, Form 1065 oder Form 1120, je nach Rechtsform"],
    ["Bundesstaat", "Delaware 1. Juni (LLC) oder 1. März (Corporation), Florida 1. Mai, Wyoming im Gründungsmonat"],
    ["Konten außerhalb der USA", `FBAR ab mehr als ${FBAR_SCHWELLE} zusammen; 15. April, automatisch bis 15. Oktober`],
    ["Verlängerung", "Form 7004: sechs Monate mehr für die Erklärung, nicht für die Zahlung"],
    ["Strafen", `${STRAFE_5472} je fehlender Form 5472; in Florida ${FL_ZUSCHLAG} Zuschlag nach dem 1. Mai`],
    ["Werkzeug", "Fristen-Planer für drei Kalenderjahre mit Kalender-Datei (.ics)"],
  ],
  kurz: `Entspricht das Steuerjahr dem Kalenderjahr, reicht eine LLC mit einem Eigentümer aus dem Ausland am 15. April Form 5472 mit Pro-forma-Form 1120 ein, eine LLC mit mehreren Eigentümern am 15. März Form 1065, eine Corporation am 15. April Form 1120. Form 7004 verlängert die Abgabe um sechs Monate. Dazu kommt der Bundesstaat: in Delaware ${DE_LLC} Annual Tax der LLC am 1. Juni, in Florida der Annual Report bis 1. Mai, in Wyoming am ersten Tag des Gründungsmonats. Bei Konten außerhalb der USA über ${FBAR_SCHWELLE} folgt der FBAR am 15. April.`,
  bloecke: [
    {
      typ: "text", id: "ueberblick", h2: "US-LLC Fristen: drei Stellen, ein Kalender",
      absaetze: [
        "Eine US-LLC hat Fristen bei drei Stellen. Die US-Steuerbehörde IRS verlangt in aller Regel jedes Jahr eine Bundeserklärung, auch ohne Umsatz. Der Bundesstaat der Gründung verlangt einen Jahresbericht (Annual Report), eine Jahressteuer oder beides. Hält die Gesellschaft Konten außerhalb der USA, kommt die FBAR-Meldung an FinCEN hinzu, eine Behörde des US-Finanzministeriums. Wer Angestellte oder Auftragnehmer in den USA bezahlt, hat weitere Meldungen.",
        "Welche Fristen gelten, hängt von drei Angaben ab: von der Rechtsform und ihrer Besteuerung, vom Bundesstaat und vom Gründungsdatum. Eine LLC mit einem Eigentümer aus dem Ausland gibt eine andere Erklärung ab als eine LLC mit mehreren Eigentümern oder eine Corporation. Das Gründungsdatum bestimmt das erste Steuerjahr und in Wyoming den Monat des Jahresberichts.",
        "Diese Seite ordnet die Fristen für eine Gesellschaft, deren Steuerjahr das Kalenderjahr ist. Das ist bei Gründern aus Deutschland, Österreich und der Schweiz der Regelfall: Laut IRS hat eine LLC mit einem Eigentümer aus dem Ausland dessen US-Steuerjahr und, wenn er keines hat, das Kalenderjahr. Welche Formulare je Struktur anfallen, erklärt die Seite zur US-Steuererklärung der LLC. Hier geht es um die Termine.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Fristen-Planer: Ihre Termine mit Kalender-Datei",
      lead: "Geben Sie Bundesstaat, Rechtsform und Gründungsdatum an und wählen Sie das erste Jahr. Der Planer zeigt jede Frist der drei Kalenderjahre mit Datum, Stelle und Hinweis. Die Termine übernehmen Sie als Kalender-Datei (.ics), jeweils mit Erinnerung eine Woche vorher. Das Ergebnis ist eine Orientierung; die Termine stimmen Sie mit Ihrem Steuerberater ab.",
      rechner: "fristen-planer",
      name: "Fristen-Planer für US-LLC und Corporation",
      beschreibung: "Erstellt aus Bundesstaat, Rechtsform und Gründungsdatum die Fristen einer US-LLC oder Corporation für drei Kalenderjahre, mit Kalender-Datei (.ics).",
    },
    {
      typ: "tabelle", id: "kalender", h2: "Fristenkalender: die Termine im Jahr",
      lead: "Die regelmäßigen Termine, wenn das Steuerjahr dem Kalenderjahr entspricht, nach Datum geordnet. Welche davon für Ihre Gesellschaft gelten, zeigt der Fristen-Planer.",
      kopf: ["Datum", "Frist", "Wer", "Hinweis"],
      zeilen: [
        ["31. Januar", "Form 1099-NEC für Zahlungen des Vorjahres", `Gesellschaften, die einem US-Auftragnehmer ${NEC} oder mehr gezahlt haben`, `Schwelle für Zahlungen 2026; für Zahlungen 2027 gelten ${NEC27}`],
        ["31. Januar", "Form 940, Form W-2 und W-3, Form 941 für das 4. Quartal", "Gesellschaften mit Angestellten in den USA", "W-2 auch an jeden Mitarbeiter"],
        ["1. März", "Delaware: Annual Report und Franchise Tax", "Corporations in Delaware", `Jahresbericht ${DE_BERICHT}, Steuer mindestens ${DE_MINDEST}`],
        ["15. März", "Form 1065 mit Schedule K-1; Form 8804 und 8805", "LLC mit mehreren Eigentümern; Form 8804 und 8805 bei US-Geschäft", "Form 7004: 15. September; bei Büchern außerhalb der USA und Puerto Ricos ohne Antrag 15. Juni"],
        ["15. April", "Form 5472 mit Pro-forma-Form 1120", "LLC mit einem Eigentümer aus dem Ausland", "Form 7004: 15. Oktober"],
        ["15. April", "Form 1120, bei Bedarf mit Form 5472", "Corporations", "Form 7004: 15. Oktober; die Steuer bleibt am 15. April fällig"],
        ["15. April", "FBAR (FinCEN Form 114)", `Gesellschaften mit Konten außerhalb der USA über ${FBAR_SCHWELLE}`, "automatisch verlängert bis 15. Oktober"],
        ["15. April, 15. Juni, 15. September, 15. Dezember", "Vorauszahlungen der Corporation; Form 8813", "Corporations; LLC mit mehreren Eigentümern und US-Geschäft", `Corporation bei erwarteter Steuer von ${VORAUS} oder mehr`],
        ["30. April, 31. Juli, 31. Oktober", "Form 941 für das 1. bis 3. Quartal", "Gesellschaften mit Angestellten in den USA", "letzter Tag des Monats nach dem Quartal"],
        ["1. Mai", "Florida: Annual Report; Corporations dazu Form F-1120", "Gesellschaften in Florida", `möglich ab 1. Januar; danach ${FL_ZUSCHLAG} Zuschlag, ohne Bericht Auflösung am vierten Freitag im September`],
        ["1. Juni", "Delaware: Annual Tax der LLC", "LLC in Delaware", `${DE_LLC}; bei Verzug ${u(z("deVerzug"))} und ${p(z("deVerzugProzent"))} je Monat`],
        ["15. Juni", "Form 1040-NR oder Form 1120-F der Eigentümer", "Eigentümer einer LLC mit US-Geschäft: Personen ohne US-Lohn, Kapitalgesellschaften ohne Büro in den USA", "mit US-Lohn oder US-Büro: 15. April"],
        ["Erster Tag des Gründungsmonats", "Wyoming: Annual Report mit License Tax", "Gesellschaften in Wyoming", `mindestens ${WY_MINDEST}; nach sechzig Tagen Verzug Auflösung`],
      ],
      fuss: [
        "Quellen: Anleitungen der IRS zu den Formularen 5472, 1120, 7004, 1065, 8804 und 1040-NR, IRS Publication 509, FinCEN, Division of Corporations (Delaware), Florida Statutes 2026, Florida Department of Revenue, Wyoming Secretary of State; Stand 23. Dezember 2026.",
        "Fällt eine Frist der IRS auf einen Samstag, Sonntag oder gesetzlichen Feiertag in Washington, D.C., gilt der nächste Werktag.",
      ],
    },
    {
      typ: "text", id: "bund", h2: "Bundesfristen der IRS: Form 5472, 1120 und 1065",
      absaetze: [
        `Eine LLC mit einem Eigentümer aus dem Ausland gilt steuerlich nicht als eigenes Steuersubjekt. Für die Meldung an die IRS zählt sie trotzdem als Corporation: Sie reicht für jedes Jahr mit meldepflichtigen Vorgängen Form 5472 mit einer Pro-forma-Form 1120 ein. Dazu zählt schon eine Einlage, etwa wenn der Eigentümer eine Gebühr der Gesellschaft bezahlt; in der Praxis betrifft das fast jedes Jahr. Fällig ist die Meldung am fünfzehnten Tag des vierten Monats nach dem Steuerjahr, bei Kalenderjahr also am 15. April. Die Anleitung verlangt Fax an 855-887-7737 oder Post an eine eigene Anschrift der IRS in Ogden; elektronisch geht es nicht. Fehlt die Meldung, setzt die IRS ${STRAFE_5472} je Formular fest. Fehlt sie mehr als neunzig Tage nach einer Mitteilung der IRS, kommen für jede angefangene Frist von dreißig Tagen weitere ${STRAFE_5472} hinzu.`,
        `Eine Corporation gibt Form 1120 ab, ebenfalls am 15. April. Dazu zählt auch eine LLC, die mit Form 8832 die Besteuerung als Corporation gewählt hat. Hält ein Anteilseigner aus dem Ausland mindestens ${ANTEIL_5472} und gab es meldepflichtige Vorgänge mit ihm, liegt Form 5472 bei. Erwartet die Corporation eine Steuer von ${VORAUS} oder mehr, zahlt sie im laufenden Jahr in vier Raten voraus: am fünfzehnten Tag des vierten, sechsten, neunten und zwölften Monats.`,
        `Eine LLC mit mehreren Eigentümern gilt steuerlich als Personengesellschaft. Sie reicht Form 1065 mit einem Schedule K-1 für jeden Gesellschafter ein, fällig am fünfzehnten Tag des dritten Monats, also am 15. März. Für eine verspätete Erklärung setzt die IRS je Gesellschafter und angefangenem Monat eine Strafe fest, höchstens für zwölf Monate: ${STRAFE_1065_TEXT}. Hat die LLC Einkünfte aus US-Geschäft, behält sie auf den Anteil ausländischer Gesellschafter Steuer ein: in Raten mit Form 8813 am 15. April, 15. Juni, 15. September und 15. Dezember, die Jahresmeldung mit Form 8804 und 8805 am 15. März. Führt sie ihre Bücher außerhalb der USA und Puerto Ricos, gilt für Form 1065 und für Form 8804 und 8805 ohne Antrag der 15. Juni; der Erklärung liegt dann ein Hinweis darauf bei.`,
        "Mit Einkünften aus US-Geschäft geben die Eigentümer, die Personen sind, selbst Form 1040-NR ab. Ohne US-Lohn mit Steuerabzug ist sie am fünfzehnten Tag des sechsten Monats fällig, bei Kalenderjahr am 15. Juni; mit US-Lohn am 15. April. Ist ein Eigentümer eine Kapitalgesellschaft, etwa eine GmbH, gibt sie statt Form 1040-NR Form 1120-F ab: ohne Büro in den USA am 15. Juni, mit Büro am 15. April. Ob Einkünfte aus US-Geschäft vorliegen, hängt von den Tatsachen ab, etwa von Personal, Büro oder Lager in den USA. Das stimmen Sie mit Ihrem Steuerberater ab.",
      ],
    },
    {
      typ: "text", id: "verlaengerung", h2: "Fristverlängerung mit Form 7004: was sie verlängert",
      absaetze: [
        "Form 7004 verlängert die Abgabe von Form 1120, Form 1065 und der Pro-forma-1120 mit Form 5472 in der Regel um sechs Monate: vom 15. April auf den 15. Oktober, vom 15. März auf den 15. September. Der Antrag muss spätestens am Tag der regulären Frist eingereicht sein. Eine LLC mit einem Eigentümer aus dem Ausland schreibt „Foreign-owned U.S. DE“ auf den Antrag und schickt ihn an dieselbe Faxnummer oder Anschrift wie die Meldung. Eine LLC mit mehreren Eigentümern und Büchern außerhalb der USA hat ohnehin bis zum 15. Juni Zeit; Form 7004 verlängert dann auf den 15. September.",
        "Die Verlängerung gilt nur für die Erklärung. Eine Steuer ist zur ursprünglichen Frist zu zahlen; Form 7004 verlängert die Zahlungsfrist nicht. Für den FBAR braucht es keinen Antrag, er ist automatisch bis zum 15. Oktober verlängert. Annual Report und Jahressteuer in Delaware, Florida und Wyoming verlängert Form 7004 nicht; für die F-1120 in Florida gibt es einen eigenen Antrag (Form F-7004).",
        "Fällt eine Frist der IRS auf einen Samstag, Sonntag oder gesetzlichen Feiertag in Washington, D.C., gilt die Abgabe am nächsten Werktag als rechtzeitig. Für das Steuerjahr 2025 war Form 1065 deshalb bis zum 16. März 2026 rechtzeitig, weil der 15. März ein Sonntag war. Der Fristen-Planer zeigt das gesetzliche Datum und markiert Wochenenden bei den Fälligkeiten der IRS. Wer zum gesetzlichen Datum einreicht, ist in jedem Fall rechtzeitig.",
      ],
    },
    {
      typ: "text", id: "staaten", h2: "Annual Report und Franchise Tax: Delaware, Florida, Wyoming",
      absaetze: [
        `Delaware: Eine LLC zahlt eine feste Jahressteuer (Annual Tax), fällig am 1. Juni für das Vorjahr. Seit dem Steuerjahr 2026 beträgt sie ${DE_LLC} (House Bill 400); für das Steuerjahr 2025 waren es ${DE_LLC_ALT}, fällig am 1. Juni 2026. Delaware rechnet sie nicht anteilig: Auch im Gründungsjahr ist der volle Betrag fällig. Einen Jahresbericht verlangt Delaware von der LLC nicht. Eine Corporation reicht bis zum 1. März den Annual Report ein (${DE_BERICHT}) und zahlt die Franchise Tax, mindestens ${DE_MINDEST} nach genehmigten Aktien oder ${DE_KAPITAL} nach angenommenem Nennwert-Kapital. Bei Verzug kommen ${DE_VERZUG} hinzu.`,
        `Florida: LLC und Corporation reichen jedes Jahr zwischen dem 1. Januar und dem 1. Mai einen Annual Report ein, erstmals im Jahr nach dem Jahr, in dem die Gründung wirksam wurde. Das Datum der Wirksamkeit (Effective Date) steht im Register des Florida Department of State; nennt die Gründungsurkunde kein anderes Datum, ist es der Tag der Einreichung. Die Gebühr beträgt für die LLC ${FL_LLC} und für die Corporation ${FL_CORP}; nach dem 1. Mai kommen ${FL_ZUSCHLAG} Zuschlag hinzu. Fehlt der Bericht am dritten Freitag im September noch, löst der Staat die Gesellschaft am vierten Freitag im September auf. Eine Corporation reicht außerdem jedes Jahr die Steuererklärung F-1120 beim Florida Department of Revenue ein, auch ohne Steuer; bei Kalenderjahr ist sie am 1. Mai fällig. Gehört eine LLC einer Kapitalgesellschaft, etwa einer GmbH, reicht diese die F-1120 ein, auch wenn die LLC ihr einziger Bezug zu Florida ist.`,
        `Wyoming: Der Annual Report ist jedes Jahr am ersten Tag des Monats fällig, in dem die Gesellschaft gegründet wurde. Eine Gründung am 16. März 2026 führt zum ersten Bericht am 1. März 2027. Mit dem Bericht zahlt die Gesellschaft die License Tax: ${WY_MINDEST} oder ${WY_ANTEIL} des in Wyoming gelegenen Vermögens, der höhere Betrag. Ab dem zweiten Tag des Folgemonats gilt sie als säumig; bleibt der Bericht länger als sechzig Tage aus, löst der Staat sie auf.`,
        "Andere Bundesstaaten haben eigene Termine und Gebühren. Ist die Gesellschaft zusätzlich in einem zweiten Staat registriert, etwa weil dort ihr Büro liegt, gelten auch dessen Fristen; in Florida reicht auch eine dort registrierte Gesellschaft aus einem anderen Staat den Annual Report ein.",
      ],
    },
    {
      typ: "text", id: "fbar", h2: "FBAR-Frist: Konten außerhalb der USA",
      absaetze: [
        `Eine US-Gesellschaft ist nach US-Recht eine US-Person. Die IRS nennt die LLC ausdrücklich: Hat sie Konten außerhalb der USA und lag deren Gesamtstand irgendwann im Kalenderjahr über ${FBAR_SCHWELLE}, meldet sie diese Konten mit dem FBAR (FinCEN Form 114). Maßgeblich ist der höchste Stand aller Konten zusammen, auch an einem einzigen Tag. Ob ein Konto Erträge bringt, spielt keine Rolle.`,
        "Der FBAR ist am 15. April für das Vorjahr fällig und automatisch bis zum 15. Oktober verlängert; einen Antrag braucht es nicht. Er geht elektronisch über das BSA E-Filing System von FinCEN, nicht mit der Steuererklärung an die IRS. Wer Mittel der Gesellschaft auf ein Konto in Europa überträgt, prüft deshalb jedes Jahr den höchsten Stand.",
      ],
    },
    {
      typ: "text", id: "weitere", h2: "Weitere Fristen: Auftragnehmer, Angestellte, Änderungen",
      absaetze: [
        `Zahlt die Gesellschaft einer US-Person, die nicht bei ihr angestellt ist, für Leistungen den Schwellenbetrag oder mehr im Jahr, meldet sie das mit Form 1099-NEC bis zum 31. Januar des Folgejahres. Zahlungen an Corporations zählen in der Regel nicht, Zahlungen an Anwälte schon. Der Schwellenbetrag liegt bei ${NEC} für Zahlungen im Jahr 2026 und bei ${NEC27} für Zahlungen im Jahr 2027; danach passt die IRS ihn an die Inflation an. Für 2026 endet die Frist am 1. Februar 2027, weil der 31. Januar auf einen Sonntag fällt. Zahlungen an Empfänger aus dem Ausland für Leistungen in den USA laufen über einen anderen Weg (Form 1042-S).`,
        "Mit Angestellten in den USA kommen die Lohnmeldungen hinzu: Form 941 für jedes Quartal am letzten Tag des Folgemonats, also am 30. April, 31. Juli, 31. Oktober und 31. Januar. Form 940 und die W-2 an jeden Mitarbeiter sind am 31. Januar fällig, die W-2 mit Form W-3 an die Sozialversicherungsbehörde SSA ebenso. Für die W-2 des Jahres 2026 nennt die IRS den 1. Februar 2027, weil der 31. Januar ein Sonntag ist. Wer die Lohnsteuer vollständig und rechtzeitig eingezahlt hat, darf Form 940 und 941 bis zum zehnten Tag des Folgemonats abgeben. Die Einzahlung der Lohnsteuer folgt eigenen Terminen (IRS Publication 15).",
        "Ändert sich die verantwortliche Person der EIN (Responsible Party), meldet die Gesellschaft das binnen sechzig Tagen mit Form 8822-B. Dieselbe Form nimmt eine neue Geschäftsanschrift auf.",
        "Eine Frist fällt weg: die BOI-Meldung an FinCEN. In den USA gegründete Gesellschaften sind seit dem 26. März 2025 befreit; die endgültige Regel gilt seit dem 14. August 2026. Melden müssen nur ausländische Gesellschaften, die in einem US-Staat registriert sind.",
      ],
    },
    {
      typ: "etappen", id: "erstes-jahr", h2: "Das erste Jahr: von der Gründung bis zur ersten Meldung",
      lead: "Am Beispiel einer LLC mit einem Eigentümer aus Deutschland, gegründet am 16. März 2026 in Delaware, mit einem Geschäftskonto in Europa.",
      etappen: [
        { titel: "Gründung", dauer: "16. März 2026", text: "Die Gründungsurkunde wird wirksam. Ab jetzt laufen das Steuerjahr 2026 und die Jahressteuer des Staats. Schon die Einlage bei der Gründung ist für Form 5472 meldepflichtig." },
        { titel: "Vorgänge festhalten", dauer: "laufend", text: "Einlagen, Entnahmen, Darlehen und Zahlungen zwischen Eigentümer und Gesellschaft gehören in Form 5472. Wer sie im Laufe des Jahres festhält, hat die Meldung im April vorbereitet." },
        { titel: "Bundesmeldung", dauer: "15. April 2027", text: "Form 5472 mit Pro-forma-Form 1120 für das Steuerjahr 2026, per Fax oder Post. Wer mehr Zeit braucht, reicht spätestens an diesem Tag Form 7004 ein; dann gilt der 15. Oktober 2027." },
        { titel: "FBAR", dauer: "15. April 2027", text: `Lag der Stand der Konten außerhalb der USA 2026 zusammen über ${FBAR_SCHWELLE}, meldet die Gesellschaft sie an FinCEN. Die Frist ist automatisch bis zum 15. Oktober 2027 verlängert.` },
        { titel: "Jahressteuer Delaware", dauer: "1. Juni 2027", text: `${DE_LLC} Annual Tax für das Steuerjahr 2026, auch wenn die Gesellschaft erst im März gegründet wurde.` },
        { titel: "Folgejahre", dauer: "jedes Jahr", text: "Dieselben Termine wiederholen sich für das jeweilige Vorjahr. Der Fristen-Planer legt sie für drei Jahre in Ihren Kalender." },
      ],
    },
    {
      typ: "text", id: "verpasst", h2: "Frist verpasst: Strafen und der Weg zurück",
      absaetze: [
        `Die Folgen einer versäumten Frist sind verschieden. Bei Form 5472 setzt die IRS ${STRAFE_5472} je Formular fest, bei Form 1065 je Gesellschafter und angefangenem Monat ${STRAFE_1065_TEXT}. Delaware berechnet ${DE_VERZUG}. Florida verlangt nach dem 1. Mai ${FL_ZUSCHLAG} Zuschlag; fehlt der Bericht am dritten Freitag im September noch, löst der Staat die Gesellschaft am vierten Freitag im September auf. In Wyoming löst der Staat die Gesellschaft auf, wenn der Bericht länger als sechzig Tage aussteht.`,
        "Wer eine Frist versäumt hat, reicht die Meldung so bald wie möglich nach. Für Form 1065 sieht die Anleitung vor: Erhält die Gesellschaft nach der Abgabe eine Strafmitteilung, kann sie eine Begründung schicken, und die IRS prüft, ob ein entschuldbarer Grund vorliegt (reasonable cause). Eine aufgelöste Gesellschaft lässt sich auf Antrag wiederherstellen (Reinstatement), in Wyoming aber nur binnen zwei Jahren nach der Auflösung; die Wege beschreibt die Seite zur Wiederherstellung einer US-LLC unter „Weiterlesen“.",
        "Vorsorge ist ein Kalender mit allen Terminen, angelegt am Tag der Gründung, mit einer Erinnerung vor jeder Frist. Der Fristen-Planer oben liefert beides als Kalender-Datei, mit Erinnerung eine Woche vorher. Für Meldungen, die Ihr Steuerberater vorbereitet, planen Sie zusätzlich einige Wochen Vorlauf ein.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        `Ihr Mandat umfasst im ersten Jahr: ${PFLICHTENKALENDER}. Dazu ${klein(ERSTE_US_MELDUNG)}; sie erstellt ein US-Steuerberater (CPA) aus unserem Partnernetz.`,
        `Ab dem zweiten Jahr fallen die laufenden Kosten Ihrer Gesellschaft an: Staatsgebühr, Registered Agent und die jährliche US-Meldung. Mit der Jahresbetreuung übernehmen wir das auf Wunsch für ${JAHRESBETREUUNG} im Jahr, Staatsgebühr enthalten; sie verlängert sich nicht von selbst.`,
      ],
      punkte: [
        `${TEIL.ihrTeil}: Sie melden Einlagen, Entnahmen und neue Konten, sobald sie entstehen; Ihre Steuererklärung im Wohnsitzland liegt bei Ihnen und Ihrem Steuerberater.`,
        `${TEIL.bedingung}: In Florida ist der 1. Mai 2027 ein Samstag. Planen Sie den Annual Report deshalb bis Freitag, den 30. April 2027, ein.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Der Fristen-Planer rechnet für ein Steuerjahr, das dem Kalenderjahr entspricht, und mit den Regeln, die am 23. Dezember 2026 galten. Maßgeblich sind die Veröffentlichungen von IRS, FinCEN und Bundesstaat; sie stehen in den Quellen.",
        "Nicht im Plan stehen: die Fristen der Bundesstaaten für Löhne und Umsatzsteuer (Sales Tax), die Fristen eines zweiten Staats, die Meldungen über Zahlungen an Empfänger aus dem Ausland (Form 1042-S) und die Meldungen im Wohnsitzland.",
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
        `${satz("S8", "de")} ${satz("S10", "de")}`,
        "Stand der Vorschriften: 23. Dezember 2026. Regeln, Gebühren und Schwellen können sich ändern. Diese Seite erklärt die Grundlagen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung.",
      ],
    },
  ],
  fragen: [
    { f: "Welche Fristen hat eine US-LLC im Jahr?", a: `In der Regel mindestens zwei: eine Bundesmeldung an die IRS und eine Frist des Bundesstaats. Die Bundesmeldung ist bei einer LLC mit einem Eigentümer aus dem Ausland am 15. April fällig (Form 5472), bei mehreren Eigentümern am 15. März (Form 1065), wenn das Steuerjahr dem Kalenderjahr entspricht. Der Staat folgt mit Annual Report oder Jahressteuer, in Delaware am 1. Juni. Mit Konten außerhalb der USA über ${FBAR_SCHWELLE} kommt der FBAR hinzu, mit Angestellten die Lohnmeldungen.` },
    { f: "Welche US-Fristen fallen 2027 an?", a: "Für das Steuerjahr 2026, wenn es dem Kalenderjahr entspricht: am 1. März 2027 Annual Report und Franchise Tax einer Delaware-Corporation, am 15. März 2027 Form 1065, am 15. April 2027 Form 5472 mit Pro-forma-Form 1120 oder Form 1120 und der FBAR, am 1. Juni 2027 die Annual Tax einer Delaware-LLC. Form 7004 verlängert die Bundeserklärungen auf den 15. September oder 15. Oktober 2027. Florida: Annual Report bis 1. Mai 2027; Wyoming: am ersten Tag des Gründungsmonats." },
    { f: "Verlängert Form 7004 auch die FBAR-Frist?", a: "Nein. Form 7004 gilt für Steuererklärungen wie Form 1120, Form 1065 und die Pro-forma-1120 mit Form 5472. Der FBAR ist eine Meldung an FinCEN und ohne Antrag automatisch vom 15. April auf den 15. Oktober verlängert. Die Fristen von Delaware, Florida und Wyoming verlängert keines von beiden." },
    { f: "Muss meine LLC schon für das Gründungsjahr melden?", a: "Ja. Die erste Bundesmeldung gilt dem Gründungsjahr, auch bei einer Gründung im Dezember; bei Form 5472 ist schon die Einlage bei der Gründung meldepflichtig. In Delaware ist die Annual Tax der LLC für das Gründungsjahr in voller Höhe fällig. Florida und Wyoming verlangen den ersten Annual Report im Jahr nach der Gründung." },
    { f: "Wann ist der erste Annual Report nach der Gründung fällig?", a: "Das hängt vom Staat ab. In Florida zwischen dem 1. Januar und dem 1. Mai des Jahres nach dem Jahr, in dem die Gründung wirksam wurde. In Wyoming am ersten Tag des Gründungsmonats im Folgejahr, bei einer Gründung im März also am 1. März. Delaware verlangt von der LLC keinen Annual Report, sondern die Annual Tax am 1. Juni; eine Corporation reicht ihn bis zum 1. März ein." },
    { f: "Was gilt, wenn eine US-Frist auf ein Wochenende fällt?", a: "Bei den Fristen der IRS gilt dann der nächste Werktag, der in Washington, D.C. kein Feiertag ist. Für das Steuerjahr 2025 war Form 1065 deshalb bis zum 16. März 2026 rechtzeitig. Für FinCEN und die Bundesstaaten gelten deren eigene Regeln; der Fristen-Planer zeigt immer das gesetzliche Datum." },
    { f: "Gehört der BOI Report noch in den Fristenkalender?", a: "Für in den USA gegründete Gesellschaften nicht. FinCEN hat sie am 26. März 2025 von der Meldung befreit; die endgültige Regel gilt seit dem 14. August 2026. Melden müssen nur ausländische Gesellschaften, die in einem US-Staat registriert sind." },
    { f: "Wie kommen die US-Fristen in meinen Kalender?", a: "Der Fristen-Planer von FIAON Global erstellt aus Bundesstaat, Rechtsform und Gründungsdatum die Termine für drei Kalenderjahre. Mit der Kalender-Datei (.ics) übernehmen Sie sie in Ihren Kalender, etwa in Outlook, Apple Kalender oder Google Kalender, jeweils mit Erinnerung eine Woche vorher." },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/llc-steuererklaerung", "/business/wissen/form-5472", "/business/us-pflichten", "/business/wissen/llc-retten-oder-aufloesen", "/business/wissen/us-llc-jahresunterlagen", "/business/wissen/us-bundesstaaten-2027"],
  quellen: QUELLEN,
};
