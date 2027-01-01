// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: DELAWARE FRANCHISE TAX — MIT RECHNER (25.11.2026, E-530, FG · 58)
//
// Hauptsuchwort „Delaware Franchise Tax“ (Titel, H1, Lead, Kurz, mehrere H2); daneben „delaware franchise tax rechner“
// (berechnen), „delaware franchise tax llc“, „assumed par value capital method“, „authorized shares method“, „due date“
// (Fälligkeit), „annual report“ (Jahresbericht). Thema Nr. 2 aus E-530 recherche/themen.md.
// Abgrenzung: /business/delaware (FG · 20) bleibt „Delaware LLC gründen: Kosten und Pflichten“ — hier steht die eine
// Steuer im Detail, mit dem Werkzeug werkzeuge/delaware-franchise-tax.ts (fertig und amtlich geprüft; hier NICHT geändert).
// Weiterlesen: /business/delaware (Nachbarseite), llc-oder-corporation, llc-retten-oder-aufloesen und die neue Seite
// us-llc-fristen dieser Runde.
//
// Geprüft am 25.11.2026 an den amtlichen Texten (selbst abgerufen):
//   · corp.delaware.gov/frtaxcalc: „The Annual Franchise Tax assessment is based on the authorized shares. Use the method
//     that results in the lesser tax.“ 175 $ / 250 $ / 85 $; 400 $ je Million oder Teil, mindestens 400 $, höchstens
//     200.000 $; Beispiele 10.005 → 335 $, 100.000 → 1.015 $, zwei Gattungen → 2,061856 $ / 3.311.856 $ / 1.600 $;
//     ausgegebene Aktien einschließlich treasury shares; Form 1120, Schedule L; Vorauszahlungen 40/20/20/Rest.
//   · corp.delaware.gov/paytaxes: Bericht und Steuer bis 1. März, nur online; 200 $ Strafe und 1,5 % je Monat auf Steuer
//     und Strafe; Jahresbericht 50 $ (befreit 25 $); Large Corporate Filer 250.000 $; „active … anytime during January 1st
//     through December 31st“; Foreign Corporation: Jahresbericht bis 30. Juni, 250 $, Strafe 250 $; ACH über 5.000 $;
//     Portal täglich 8:00–23:45 Uhr Ostküstenzeit; Warnung vor täuschenden Schreiben; Nature of Business ist Pflicht.
//     Zahlung per Kreditkarte oder ACH Debit; „Failure to file the report and pay … penalty of $200.00“.
//   · 8 Del. C. § 391(a)(8) (Fassung 85 Del. Laws c. 273 § 37, seit 01.08.2026): Jahresbericht der Foreign Corporation
//     250 $, Strafe 200 $. Die Seite paytaxes nennt als Strafe noch 250 $ — die Seite nennt beide Stimmen.
//   · § 371(a): Foreign Corporation = „a corporation organized under the laws of any jurisdiction other than this State“.
//   · corp.delaware.gov/alt-entitytaxinstructions: LLC, LP, GP (inländisch und ausländisch registriert) 400 $, bis 1. Juni,
//     kein Jahresbericht, keine anteilige Berechnung, 200 $ und 1,5 % je Monat.
//   · corp.delaware.gov/quarterly-estimated-tax-instructions: Vorauszahlungen, wenn die Steuer des VORJAHRES 5.000 $ oder
//     mehr betrug, „based on the prior year’s assessment“; Eingang am oder vor dem Fälligkeitstag.
//   · corp.delaware.gov/frtax: Mitteilungen im Dezember an alle Registered Agents; elektronische Einreichung Pflicht;
//     vor Auflösung oder Wiederherstellung Jahresbericht und alle Steuer.
//   · corp.delaware.gov/faq/taxfaq: Mitteilungen im Dezember gedruckt, an den Registered Agent; Steuer läuft bis zur
//     Urkunde, die die Gesellschaft beendet; Bericht auch ohne EIN; Erstattung per Refund Request Form; der Bericht gilt
//     als eingereicht „once you select the Submit Filing button and the payment is received“. (Die FAQ nennt
//     für die LLC noch 300 $ — veraltet; maßgeblich sind Gesetz und Seite Alternative Entity Tax: 400 $.)
//   · Delaware Code Title 8, Chapter 5: § 501 (wer zahlt, befreite Corporations), § 502(a) Inhalt des Berichts, (a)(4)
//     Hauptsitz auch im Ausland, nicht die Anschrift des Registered Agent, (b) falsche Angaben = perjury, (c) Festsetzung
//     nach § 503(a) und 200 $, (f) keine Good-Standing-Bescheinigung; § 503(a)–(i) Rechenwege, (b) ohne Angaben gilt (a)(1),
//     (d) anteilig im Jahr, in dem die Corporation nicht das ganze Jahr bestand, (e) Änderung der Aktien → Aufteilung,
//     (f) halber Satz für Zeiten ohne Geschäftstätigkeit, (i) total assets; § 504(a) Vorauszahlungen, (c) 1,5 % je Monat,
//     (e) Vorauszahlung nach der Steuer des Vorjahres, (f) gleiche Folgen; § 505(a) Antrag auf Erstattung bis 1. März des
//     zweiten Jahres; § 510 nichtig nach einem Jahr, Mitteilung bis 30. November; § 511 Bericht an den Gouverneur bis 30. Juni.
//   · Delaware Code Title 6, Chapter 18, Subchapter XI: § 18-1107(a) Einordnung, (b) 400 $ (inländische und registrierte
//     ausländische LLC), (c) fällig 1. Juni, volle Jahressteuer vor der Löschung, (d) Mitteilung mindestens sechzig Tage vor
//     dem 1. Juni an den Registered Agent, (e) 200 $, (h) kein good standing, (k) keine Einreichungen und Bescheinigungen,
//     (l) keine Klage, (m) Verträge wirksam, Verteidigung möglich; § 18-1108(a) Löschung nach drei Jahren; § 18-1109 Revival.
//     6 Del. C. § 15-1208(a): eine GP zahlt, wenn sie ein Statement of Partnership Existence eingereicht hat.
//   · House Bill 400 (legis.delaware.gov/BillDetail/143069): unterzeichnet am 21.05.2026; die Änderung der Jahressteuer für
//     LLC, LP und GP gilt ab 01.01.2026 (Steuerjahr 2026, erstmals fällig am 01.06.2027). Der Gesetzestext (85 Del. Laws
//     c. 273): § 23 → § 18-1107(b) 300 $ → 400 $, §§ 9/16 dasselbe für GP/LP, § 37 → § 391(a)(8), § 45 Geltung 01.01./01.08.2026.
//   · Gebührenordnung der Division, Stand 01.08.2026: Revival einer Corporation 189 $ (zuzüglich Steuern), Revival einer
//     LLC 220 $.
// Vorauszahlungen: § 504(a) knüpft die Pflicht an die geschätzte Steuer des laufenden Jahres, § 504(e) und die Division
// bemessen sie nach der Steuer des Vorjahres. Der Rechner (Modul, hier nicht geändert) nimmt die berechnete Steuer als
// Vorjahressteuer an; die Seite sagt das ausdrücklich (Abschnitt „zahlen“ und Hinweis).
// Zahlen: Alles, was auch das Werkzeug kennt, kommt aus WERKZEUG.zahlen und den Rechenfunktionen des Moduls (nie getippt);
// die übrigen Zahlen dieser Seite stehen einmal in DFT_ZAHLEN (die englische Schwester liest sie von hier).
// Nicht übernommen (amtlich nicht belegt oder Einzelfall): Gebühren privater Anbieter, Steuersätze anderer Staaten, die
// Einkommensteuer des Staats Delaware, Gestaltungen zur Senkung der Steuer, Folgen im Wohnsitzland.
// Wortwand: kein „Zins“ (der Aufschlag heißt „1,5 % je Monat“), keine Ziffer vor Tagen/Monaten, kein „empfohlen“
// (der niedrigere Weg ist „maßgeblich“), kein „Sie erhalten/bekommen“, kein „einfach“, kein „Preis“, kein „Paket“.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../fiaon-global-saetze";
import { WERKZEUG, llcSteuer, nennwertKapital, steuerNachAktien, steuerNachKapital } from "../werkzeuge/delaware-franchise-tax";
import { datumText, prozentText, usdGenau, usdText, zahlText } from "../werkzeuge/kern";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;
/** Schritt 1 der festen Erzählung — Satz und „Ihr Teil“ wortgleich aus der einen Quelle (E-510). */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.de.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.de.teile;
/** Der Punkt „Pflichtenkalender …“ aus der Liste dessen, was das Mandat im ersten Jahr enthält — importiert, nie getippt. */
const PFLICHTENKALENDER = P.enthalten.find((x) => x.startsWith("Pflichtenkalender"))!;

/** Weitere Quellen dieser Seite (die fünf Quellen des Werkzeugs kommen aus WERKZEUG.quellen). */
export const DFT_QUELLEN = {
  llcGesetz: { titel: "Delaware Code, Title 6, Chapter 18, Subchapter XI — Annual Tax", url: "https://delcode.delaware.gov/title6/c018/sc11/index.html" },
  vorauszahlung: { titel: "Delaware Division of Corporations — Quarterly Estimated Taxes", url: "https://corp.delaware.gov/quarterly-estimated-tax-instructions/" },
  frtax: { titel: "Delaware Division of Corporations — Corporate Annual Report and Franchise Tax Payments", url: "https://corp.delaware.gov/frtax/" },
  faq: { titel: "Delaware Division of Corporations — Franchise Tax FAQ", url: "https://corp.delaware.gov/faq/taxfaq/" },
  gebuehren: { titel: "Delaware Division of Corporations — Fee Schedule, August 2026", url: "https://corpfiles.delaware.gov/Fee_Schedule/AugustFee2026.pdf" },
  auslandGesetz: { titel: "Delaware Code, Title 8, § 391 — Amounts payable to Secretary of State", url: "https://delcode.delaware.gov/title8/c001/sc18/index.html" },
  hb400Gesetz: { titel: "Delaware General Assembly — 85 Del. Laws c. 273 (House Bill 400)", url: "https://legis.delaware.gov/json/BillDetail/GenerateHtmlDocumentSessionLaw?sessionLawId=143069&docTypeId=13&sessionLawName=chp273" },
} as const satisfies Record<string, GlobalQuelle>;

/** Zahlen Dritter, die das Werkzeug nicht kennt — je mit Quelle und Tag der Prüfung. */
export const DFT_ZAHLEN = {
  befreitBericht: { wert: 25, quelle: "https://corp.delaware.gov/paytaxes/", stand: S },
  /** Jahresbericht der Foreign Corporation: Gesetz und Division nennen beide 250 $. */
  auslandBericht: { wert: 250, quelle: DFT_QUELLEN.auslandGesetz.url, stand: S },
  /** Strafe laut Gesetz (8 Del. C. § 391(a)(8), Fassung seit 01.08.2026) … */
  auslandStrafe: { wert: 200, quelle: DFT_QUELLEN.auslandGesetz.url, stand: S },
  /** … und laut Seite der Division (paytaxes) — beide Stimmen werden genannt. */
  auslandStrafeDivision: { wert: 250, quelle: "https://corp.delaware.gov/paytaxes/", stand: S },
  achAb: { wert: 5_000, quelle: "https://corp.delaware.gov/paytaxes/", stand: S },
  revivalCorp: { wert: 189, quelle: DFT_QUELLEN.gebuehren.url, stand: S },
  revivalLlc: { wert: 220, quelle: DFT_QUELLEN.gebuehren.url, stand: S },
} as const;
/** House Bill 400 unterzeichnet (legis.delaware.gov/BillDetail/143069; Gesetzestext 85 Del. Laws c. 273). */
export const DFT_HB400 = "2026-05-21";

// ── Zahlen aus dem Werkzeug (eine Quelle für Rechner und Text) ─────────────
const Z = WERKZEUG.zahlen;
const V = WERKZEUG.vorgabe;
const u = (n: number) => usdText(n, "de");
const z = (n: number) => zahlText(n, "de");
const p = (n: number) => prozentText(n, "de");
const d = (iso: string) => datumText(iso, "de");

const LLC_ALT = llcSteuer(Z.llcNeuAbJahr.wert - 1);
const LLC_NEU = llcSteuer(Z.llcNeuAbJahr.wert);
const LLC_ERST = `${Z.llcNeuAbJahr.wert + 1}-06-01`;
const BERICHT = Z.bericht.wert;
const STRAFE = Z.verzugStrafe.wert;
const MONAT = p(Z.verzugProzentMonat.wert);
/** Die Beispiel-Corporation, die der Rechner beim Laden zeigt (WERKZEUG.vorgabe). */
const START = { aktien: Number(V.aktien), nennwert: Number(V.nennwert), ausgegeben: Number(V.ausgegeben), vermoegen: Number(V.vermoegen) };
const START_AKTIEN_STEUER = steuerNachAktien(START.aktien);
const START_BLOECKE = Math.ceil((START.aktien - Z.aktienStufe2Bis.wert) / Z.aktienBlock.wert);
const START_KAP = nennwertKapital([{ aktien: START.aktien, nennwert: START.nennwert }], START.vermoegen, START.ausgegeben)!;
const START_KAP_STEUER = steuerNachKapital(START_KAP.kapitalMikro).steuer;
/** Das amtliche Beispiel der Division zum zweiten Rechenweg (frtaxcalc). */
const AMT = { aktien1: 1_000_000, par1: 1, aktien2: 250_000, par2: 5, vermoegen: 1_000_000, ausgegeben: 485_000 };
const AMT_KAP = nennwertKapital([{ aktien: AMT.aktien1, nennwert: AMT.par1 }, { aktien: AMT.aktien2, nennwert: AMT.par2 }], AMT.vermoegen, AMT.ausgegeben)!;
const AMT_ANGENOMMEN_MIKRO = Math.round(AMT_KAP.angenommen * 1e6);
const AMT_TEIL1 = (AMT.aktien1 * AMT_ANGENOMMEN_MIKRO) / 1e6;
const AMT_TEIL2 = AMT.aktien2 * AMT.par2;
const AMT_STEUER = steuerNachKapital(AMT_KAP.kapitalMikro);
const AMT_NACH_AKTIEN = steuerNachAktien(AMT.aktien1 + AMT.aktien2);

const VERZUG = `${u(STRAFE)} Strafe und ${MONAT} je Monat auf Steuer und Strafe`;

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/delaware-franchise-tax",
  art: "wissen",
  seo: {
    titel: "Delaware Franchise Tax Rechner 2026 — FIAON Global",
    beschreibung: `Delaware Franchise Tax 2026 berechnen: beide Rechenwege der Corporation, warum die Rechnung oft hoch ist, ${u(LLC_NEU)} für die LLC, Fristen und Verzug.`,
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 58",
  auge: "Wissen · Steuern in Delaware",
  h1: "Delaware Franchise Tax.",
  h1b: "Beide Rechenwege, Fälligkeit und Verzug.",
  lead: `Die Delaware Franchise Tax ist die Jahressteuer, die Delaware von Corporations und LLCs verlangt, die dort gegründet sind. Sie hängt nicht an Gewinn oder Umsatz. Eine LLC zahlt seit dem Steuerjahr ${Z.llcNeuAbJahr.wert} feste ${u(LLC_NEU)}. Eine Corporation zahlt den niedrigeren Betrag aus zwei Rechenwegen und reicht einen Jahresbericht für ${u(BERICHT)} ein. Der Rechner zeigt beide Wege nebeneinander, die Fälligkeit als Datum und die Folgen bei Verzug.`,
  ziffern: [
    { wert: u(LLC_NEU), label: `Jahressteuer einer LLC ab dem Steuerjahr ${Z.llcNeuAbJahr.wert}, fällig am 1. Juni des Folgejahres` },
    { wert: `${u(Z.aktienMindest.wert)} – ${u(Z.hoechst.wert)}`, label: "Franchise Tax einer Corporation im Jahr, ohne Large Corporate Filer" },
    { wert: "1. März", label: "Fälligkeit von Jahresbericht und Steuer der Corporation für das Vorjahr" },
  ],
  blick: [
    ["Was es ist", "Jahressteuer des Staats Delaware für die Eintragung, keine Steuer auf den Gewinn"],
    ["LLC, LP, GP", `${u(LLC_NEU)} ab dem Steuerjahr ${Z.llcNeuAbJahr.wert}, fällig am 1. Juni; kein Jahresbericht`],
    ["Corporation", `Der niedrigere von zwei Rechenwegen, ${u(Z.aktienMindest.wert)} bis ${u(Z.hoechst.wert)}; Jahresbericht ${u(BERICHT)}`],
    ["Fällig", "Corporation am 1. März, LLC am 1. Juni, jeweils für das Vorjahr"],
    ["Verzug", VERZUG],
    ["Zuständig", "Die Division of Corporations setzt die Steuer fest"],
  ],
  kurz: `Die Delaware Franchise Tax ist die Jahressteuer des Staats Delaware für Gesellschaften, die dort gegründet sind. Eine LLC zahlt seit dem Steuerjahr ${Z.llcNeuAbJahr.wert} feste ${u(LLC_NEU)}, fällig am 1. Juni des Folgejahres, ohne Jahresbericht. Eine Corporation zahlt den niedrigeren Betrag aus zwei Rechenwegen: nach genehmigten Aktien (${u(Z.aktienMindest.wert)} bis ${u(Z.hoechst.wert)}) oder nach angenommenem Nennwert-Kapital (${u(Z.kapitalJeMillion.wert)} je angefangene Million, mindestens ${u(Z.kapitalMindest.wert)}). Dazu kommt der Jahresbericht für ${u(BERICHT)}; beides ist am 1. März fällig. Zusammen mit dem Jahresbericht sind es für ein volles Jahr mindestens ${u(Z.aktienMindest.wert + BERICHT)}. Bei Verzug fallen ${u(STRAFE)} Strafe und ${MONAT} je Monat an.`,
  bloecke: [
    {
      typ: "text", id: "ueberblick", h2: "Delaware Franchise Tax: was sie ist und wer sie zahlt",
      absaetze: [
        `Für eine Corporation ist die Delaware Franchise Tax nach dem Gesetz eine Abgabe für das Recht, als Corporation nach dem Recht von Delaware zu bestehen (8 Del. C. § 501); für LLCs gilt eine eigene Jahressteuer (6 Del. C. § 18-1107). Mit Gewinn oder Umsatz hat sie nichts zu tun. Sie fällt für jedes Steuerjahr an, in dem die Gesellschaft an irgendeinem Tag zwischen 1. Januar und 31. Dezember im Register der Division of Corporations aktiv ist. Auch eine Gesellschaft ohne jedes Geschäft zahlt sie.`,
        "Was eine Gesellschaft zahlt, hängt von ihrer Rechtsform ab. Eine Corporation (Inc.) zahlt eine Steuer, die sich nach ihren Aktien oder nach ihrem angenommenen Kapital richtet, und reicht dazu jedes Jahr einen Jahresbericht ein. Eine LLC, eine Limited Partnership (LP) und eine General Partnership (GP) zahlen einen festen Betrag ohne Jahresbericht. Im Alltag heißen beide Abgaben Franchise Tax; im Gesetz heißt die Abgabe der LLC „annual tax“, die Division nennt sie „Alternative Entity Tax“.",
        `Befreit sind nur wenige Corporations, vor allem gemeinnützige, die nach § 501(c) des US-Steuergesetzes steuerbefreit sind (8 Del. C. § 501(b)). Sie zahlen keine Franchise Tax, reichen aber den Jahresbericht für ${u(DFT_ZAHLEN.befreitBericht.wert)} ein. Eine Corporation, die nach dem Recht eines anderen Bundesstaats oder Landes gegründet und in Delaware nur registriert ist (Foreign Corporation, 8 Del. C. § 371(a)), zahlt keine Franchise Tax nach diesem Kapitel. Sie reicht bis zum 30. Juni einen Jahresbericht für ${u(DFT_ZAHLEN.auslandBericht.wert)} ein (§ 391(a)(8)).`,
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Delaware Franchise Tax berechnen",
      lead: "Wählen Sie Rechtsform und Steuerjahr. Für eine Corporation tragen Sie die Zahlen aus der Gründungsurkunde und der Bilanz ein. Der Rechner zeigt beide Rechenwege nebeneinander und markiert den maßgeblichen. Das Ergebnis ist eine Orientierung nach Ihren Angaben; die Steuer setzt die Division of Corporations fest.",
      rechner: "delaware-franchise-tax",
      name: "Delaware Franchise Tax Rechner",
      beschreibung: "Berechnet die Delaware Franchise Tax einer Corporation auf beiden Rechenwegen, mit Jahresbericht, Fälligkeit und Vorauszahlungen, und die Jahressteuer einer LLC.",
    },
    {
      typ: "tabelle", id: "betraege", h2: `Delaware Franchise Tax ${Z.llcNeuAbJahr.wert}: Beträge und Fristen`,
      lead: "Die Übersicht zeigt, was Delaware je Rechtsform verlangt. Fällig ist jeweils der Betrag für das abgelaufene Steuerjahr.",
      kopf: ["Rechtsform", "Steuer im Jahr", "Jahresbericht", "Fällig am", "Bei Verzug"],
      zeilen: [
        ["Corporation, Weg nach genehmigten Aktien", `${u(Z.aktienMindest.wert)} bis ${z(Z.aktienMindestBis.wert)} Aktien, ${u(Z.aktienStufe2.wert)} bis ${z(Z.aktienStufe2Bis.wert)} Aktien, je weitere ${z(Z.aktienBlock.wert)} Aktien oder einen Teil davon ${u(Z.aktienJeBlock.wert)}; höchstens ${u(Z.hoechst.wert)}`, u(BERICHT), "1. März", VERZUG],
        ["Corporation, Weg nach angenommenem Nennwert-Kapital", `${u(Z.kapitalJeMillion.wert)} je angefangene Million Kapital, mindestens ${u(Z.kapitalMindest.wert)}; höchstens ${u(Z.hoechst.wert)}`, u(BERICHT), "1. März", VERZUG],
        ["Large Corporate Filer", u(Z.grossFiler.wert), u(BERICHT), "1. März", VERZUG],
        ["LLC, LP, GP (gegründet oder registriert in Delaware)", `${u(LLC_NEU)} ab dem Steuerjahr ${Z.llcNeuAbJahr.wert}; ${u(LLC_ALT)} bis zum Steuerjahr ${Z.llcNeuAbJahr.wert - 1}`, "keiner", "1. Juni", VERZUG],
        ["Foreign Corporation (registriert in Delaware)", "keine Franchise Tax", u(DFT_ZAHLEN.auslandBericht.wert), "30. Juni", `${u(DFT_ZAHLEN.auslandStrafe.wert)} Strafe (8 Del. C. § 391(a)(8)); die Seite der Division nennt ${u(DFT_ZAHLEN.auslandStrafeDivision.wert)}`],
      ],
      fuss: [
        "Quellen: Division of Corporations (Franchise Taxes, How to Calculate Franchise Taxes, Alternative Entity Tax), 8 Del. C. §§ 391(a)(8) und 502 bis 504, 6 Del. C. § 18-1107 und House Bill 400 (85 Del. Laws c. 273); Stand 23. Dezember 2026.",
        `Die Steuer einer Corporation, die nicht das ganze Jahr bestand, wird anteilig berechnet (8 Del. C. § 503(d)). Die Jahressteuer der LLC wird nie anteilig berechnet. Eine GP zahlt sie, wenn sie ein Statement of Partnership Existence eingereicht hat (6 Del. C. § 15-1208(a)). Large Corporate Filer ist nur eine börsennotierte Corporation mit Umsatz oder Vermögen von mindestens ${u(Z.grossSchwelle.wert)}, dazu Umsatz und Vermögen von je mindestens ${u(Z.grossSchwelleJe.wert)} (§ 503(c)).`,
      ],
    },
    {
      typ: "text", id: "zwei-wege", h2: "Authorized Shares Method und Assumed Par Value Capital Method",
      absaetze: [
        `Eine Corporation zahlt den niedrigeren von zwei Beträgen (8 Del. C. § 503(a)). Der erste Weg heißt Authorized Shares Method. Er richtet sich allein nach der Zahl der genehmigten Aktien in der Gründungsurkunde (Certificate of Incorporation), aller Gattungen zusammen (§ 503(g)). Bis ${z(Z.aktienMindestBis.wert)} Aktien beträgt die Steuer ${u(Z.aktienMindest.wert)}, von ${z(Z.aktienMindestBis.wert + 1)} bis ${z(Z.aktienStufe2Bis.wert)} Aktien ${u(Z.aktienStufe2.wert)}. Für je weitere ${z(Z.aktienBlock.wert)} Aktien oder einen Teil davon kommen ${u(Z.aktienJeBlock.wert)} hinzu. Die Division rechnet selbst zwei Beispiele vor: ${z(10_005)} genehmigte Aktien ergeben ${u(steuerNachAktien(10_005))}, ${z(100_000)} Aktien ${u(steuerNachAktien(100_000))}. Ausgegebene Aktien spielen auf diesem Weg keine Rolle.`,
        `Der zweite Weg heißt Assumed Par Value Capital Method. Er fragt, welches Vermögen hinter den Aktien steht. Dafür teilt die Corporation ihr Bruttovermögen (total gross assets) durch die Zahl aller ausgegebenen Aktien und erhält den angenommenen Nennwert je Aktie (assumed par). Mit diesem Wert werden die genehmigten Aktien multipliziert. Aktien, deren eigener Nennwert höher ist, zählen mit ihrem eigenen Nennwert. Auf das Ergebnis, das angenommene Nennwert-Kapital, fallen ${u(Z.kapitalJeMillion.wert)} je angefangene Million an, mindestens ${u(Z.kapitalMindest.wert)}. Beide Wege enden bei höchstens ${u(Z.hoechst.wert)}; ein Large Corporate Filer zahlt statt dieses Höchstbetrags ${u(Z.grossFiler.wert)}.`,
        "Das Bruttovermögen ist die Summe der Aktiva (total assets), die die Corporation in Form 1120, Schedule L, an die US-Steuerbehörde IRS meldet, für das Geschäftsjahr, das im Steuerjahr endet (8 Del. C. § 503(i)). Gemeint sind die Aktiva nach Wertberichtigungen und Abschreibungen; der Geschäftswert zählt mit seinem Buchwert. Wer diesen Weg nutzt, nennt im Jahresbericht die ausgegebenen Aktien, auch eigene Aktien im Bestand (treasury shares), und das Bruttovermögen. Fehlen diese Angaben, gilt der Weg nach genehmigten Aktien (§ 503(b)).",
        `Aktien ohne Nennwert (no par value) zählen auf dem zweiten Weg mit ${u(Z.ohneNennwertJeAktie.wert)} je Aktie. Bis ${u(Z.ohneNennwertMindestBis.wert)} angenommenes Kapital beträgt die Steuer ${u(Z.ohneNennwertMindest.wert)}, über ${u(Z.ohneNennwertMindestBis.wert)} bis ${u(Z.ohneNennwertStufe2Bis.wert)} beträgt sie ${u(Z.ohneNennwertStufe2.wert)}; für jede weitere Million oder einen Teil davon kommen ${u(Z.ohneNennwertJeBlock.wert)} hinzu. Die Mindeststeuer dieses Wegs bleibt ${u(Z.kapitalMindest.wert)}. Für solche Aktien hält die Division fest, dass der Weg nach genehmigten Aktien immer den niedrigeren Betrag ergibt.`,
        "Hat eine Corporation mehrere Aktiengattungen, etwa Common und Preferred, zählen auf dem Weg nach genehmigten Aktien die Aktien aller Gattungen zusammen (§ 503(g)). Auf dem Weg nach angenommenem Kapital zählt jede Gattung mit dem höheren Wert aus angenommenem und eigenem Nennwert; die Teile werden addiert (§ 503(a)(2)). Der Rechner auf dieser Seite rechnet mit einem einheitlichen Nennwert. Haben alle Gattungen denselben Nennwert, tragen Sie dort die Summe aller genehmigten Aktien ein.",
        "Für die Zeit, in der eine Corporation keine der Tätigkeiten ausgeübt hat, für die sie gegründet wurde, sieht das Gesetz den halben Satz vor. Die Corporation gibt das im Jahresbericht an; der Secretary of State kann dazu eine eidesstattliche Erklärung verlangen (§ 503(f)). Der Rechner berücksichtigt diesen Sonderfall nicht.",
      ],
    },
    {
      typ: "etappen", id: "nennwert-schritte", h2: "Assumed Par Value Capital Method: das amtliche Beispiel",
      lead: `Die Division of Corporations rechnet den zweiten Weg an einer Corporation mit zwei Aktiengattungen vor: ${z(AMT.aktien1)} Aktien zu ${u(AMT.par1)} Nennwert, ${z(AMT.aktien2)} Aktien zu ${u(AMT.par2)} Nennwert, ${z(AMT.ausgegeben)} ausgegebene Aktien und ${u(AMT.vermoegen)} Bruttovermögen.`,
      etappen: [
        { titel: "Angenommenen Nennwert ermitteln", text: `Bruttovermögen geteilt durch ausgegebene Aktien, auf sechs Nachkommastellen: ${u(AMT.vermoegen)} ÷ ${z(AMT.ausgegeben)} = ${usdGenau(AMT_KAP.angenommen, "de")} je Aktie.` },
        { titel: "Aktien mit niedrigerem Nennwert", text: `Genehmigte Aktien, deren Nennwert unter dem angenommenen liegt, zählen mit dem angenommenen Wert: ${z(AMT.aktien1)} × ${usdGenau(AMT_KAP.angenommen, "de")} = ${u(AMT_TEIL1)}.` },
        { titel: "Aktien mit höherem Nennwert", text: `Genehmigte Aktien, deren Nennwert über dem angenommenen liegt, zählen mit ihrem eigenen Nennwert: ${z(AMT.aktien2)} × ${u(AMT.par2)} = ${u(AMT_TEIL2)}.` },
        { titel: "Summe bilden", text: `Die Summe ist das angenommene Nennwert-Kapital: ${u(AMT_TEIL1)} + ${u(AMT_TEIL2)} = ${u(AMT_KAP.kapitalMikro / 1e6)}.` },
        { titel: "Steuer berechnen", text: `Über einer Million wird auf die nächste volle Million aufgerundet: ${z(AMT_STEUER.millionen)} × ${u(Z.kapitalJeMillion.wert)} = ${u(AMT_STEUER.steuer)}. Nach genehmigten Aktien wären es für ${z(AMT.aktien1 + AMT.aktien2)} Aktien ${u(AMT_NACH_AKTIEN)}; maßgeblich sind ${u(Math.min(AMT_STEUER.steuer, AMT_NACH_AKTIEN))}.` },
      ],
    },
    {
      typ: "text", id: "hohe-rechnung", h2: "Warum die Rechnung aus Delaware oft so hoch aussieht",
      absaetze: [
        `Eine Mitteilung über ${u(START_AKTIEN_STEUER)} für eine junge Corporation ohne nennenswertes Vermögen ist kein Druckfehler. Die Division of Corporations sagt es auf ihrer Seite zur Berechnung selbst: Die jährliche Festsetzung geht von den genehmigten Aktien aus. Der niedrigere Weg gilt erst, wenn der Jahresbericht die ausgegebenen Aktien und das Bruttovermögen nennt (8 Del. C. § 503(b)). Reicht eine Corporation keinen vollständigen Bericht ein, setzt der Secretary of State die Steuer nach genehmigten Aktien fest (§ 502(c)).`,
        `Ein Beispiel mit den Zahlen, die der Rechner beim Laden zeigt: Eine Corporation hat bei der Gründung ${z(START.aktien)} Aktien zu einem Nennwert von ${usdGenau(START.nennwert, "de")} genehmigt. Nach genehmigten Aktien ergibt das ${u(Z.aktienStufe2.wert)} für die ersten ${z(Z.aktienStufe2Bis.wert)} und ${z(START_BLOECKE)} × ${u(Z.aktienJeBlock.wert)} für den Rest, zusammen ${u(START_AKTIEN_STEUER)}. Hat die Corporation ${z(START.ausgegeben)} Aktien ausgegeben und ${u(START.vermoegen)} Bruttovermögen, liegt der angenommene Nennwert bei ${usdGenau(START_KAP.angenommen, "de")} je Aktie. Das angenommene Kapital beträgt dann ${u(START_KAP.kapitalMikro / 1e6)}, weniger als eine Million: Die Steuer beträgt ${u(START_KAP_STEUER)}.`,
        `Mit ${u(BERICHT)} für den Jahresbericht sind am 1. März also ${u(START_KAP_STEUER + BERICHT)} fällig, nicht ${u(START_AKTIEN_STEUER + BERICHT)}. Voraussetzung ist ein vollständiger Jahresbericht mit beiden Angaben. Wer schon nach genehmigten Aktien gezahlt hat, kann den Bericht mit beiden Angaben nachreichen, auch als geänderten Jahresbericht (Amended Annual Report), und eine Herabsetzung oder Erstattung beantragen (§ 502(c)). Der Antrag ist bis zum 1. März des zweiten Jahres nach dem Steuerjahr möglich (§ 505(a)) und geht an den Secretary of State.`,
        "Die Zahl der genehmigten Aktien lässt sich durch eine Änderung der Gründungsurkunde (Certificate of Amendment) verringern. Ändert sie sich im Laufe des Jahres, teilt Delaware die Steuer auf die Zeiträume vor und nach der Änderung auf (§ 503(e)). Ob eine solche Änderung zu Ihrer Corporation passt, etwa mit Blick auf Investoren und Mitarbeiteroptionen, klären Sie mit Ihrem Anwalt und Ihrem Steuerberater.",
      ],
    },
    {
      typ: "text", id: "llc", h2: `Delaware Franchise Tax der LLC: ${u(LLC_NEU)} Jahressteuer`,
      absaetze: [
        `Eine LLC rechnet nichts. Jede in Delaware gegründete LLC zahlt eine feste Jahressteuer, ebenso jede LLC aus einem anderen Staat, die in Delaware registriert ist (6 Del. C. § 18-1107(b)). Für das Steuerjahr ${Z.llcNeuAbJahr.wert - 1} betrug sie ${u(LLC_ALT)}. House Bill 400, unterzeichnet am ${d(DFT_HB400)}, hat sie ab dem Steuerjahr ${Z.llcNeuAbJahr.wert} auf ${u(LLC_NEU)} angehoben. Regulär sind die ${u(LLC_NEU)} damit zum ersten Mal am ${d(LLC_ERST)} fällig; wird die LLC schon ${Z.llcNeuAbJahr.wert} gelöscht, ist dieser Betrag für ${Z.llcNeuAbJahr.wert} vor der Löschung zu zahlen. Für Limited Partnerships und General Partnerships gilt derselbe Betrag.`,
        "Einen Jahresbericht verlangt Delaware von der LLC nicht. Die Steuer wird nicht anteilig berechnet: Wer im Dezember gründet, zahlt für dieses Jahr den vollen Betrag. Der Staat schickt die Mitteilung über die Steuer mindestens sechzig Tage vor dem 1. Juni an den Registered Agent der LLC (§ 18-1107(d)). Soll die LLC gelöscht werden, ist vorher die volle Jahressteuer für das Jahr der Löschung zu zahlen (§ 18-1107(c)).",
        `Bleibt die Steuer aus, kommen ${VERZUG} hinzu. Die LLC verliert ihren Status „in good standing“: Der Staat stellt keine Bescheinigung über den Status mehr aus und nimmt keine Einreichungen für sie an. Vor den Gerichten von Delaware kann sie nicht klagen, sich aber verteidigen; ihre Verträge bleiben wirksam (§ 18-1107(h), (k), (l), (m)). Nach drei Jahren ohne Zahlung wird die Gründungsurkunde (Certificate of Formation) gelöscht (§ 18-1108(a)). Eine Wiederherstellung (Revival) ist möglich, gegen ${u(DFT_ZAHLEN.revivalLlc.wert)} Gebühr und die offene Steuer samt Strafen (§ 18-1109).`,
        "Auch eine LLC, die bei der IRS als Corporation eingeordnet ist, bleibt nach dem Recht von Delaware eine LLC. Sie zahlt die feste Jahressteuer und keine Franchise Tax nach Aktien.",
      ],
    },
    {
      typ: "text", id: "jahresbericht", h2: "Annual Report: der Jahresbericht der Corporation",
      absaetze: [
        `Jede Corporation reicht bis zum 1. März ihren Jahresbericht für das Vorjahr ein (Annual Franchise Tax Report), zusammen mit der Steuer. Delaware nimmt ihn nur online an. Die Gebühr beträgt ${u(BERICHT)}, für eine befreite Corporation ${u(DFT_ZAHLEN.befreitBericht.wert)}. Für die Anmeldung im Portal braucht es die Aktennummer der Gesellschaft (Business Entity File Number). Eine US-Steuernummer (EIN) ist für den Bericht nicht nötig, so die Division of Corporations in ihren Antworten zur Franchise Tax.`,
        "Der Bericht nennt nach 8 Del. C. § 502(a): Anschrift des Registered Office in Delaware und den Registered Agent; die Art des Geschäfts (Nature of Business, inzwischen Pflichtangabe); die Anschrift des Hauptsitzes der Geschäftstätigkeit (principal place of business); Namen und Anschriften aller Directors sowie Name und Anschrift des Officers, der den Bericht unterzeichnet; Zahl und Nennwert der genehmigten Aktien je Gattung. Wer den Weg nach angenommenem Kapital nutzt, ergänzt ausgegebene Aktien und Bruttovermögen.",
        "Zwei Punkte betreffen Gründer außerhalb der USA. Der Hauptsitz darf im Ausland liegen; das Gesetz nennt ausdrücklich Bundesstaat oder fremdes Land. Er darf aber nicht die Anschrift des Registered Agent sein (§ 502(a)(4)). Und wer als Officer oder Director wissentlich falsche Angaben macht, macht sich nach dem Gesetz strafbar (perjury, § 502(b)).",
        "Eine Bescheinigung über den Status „in good standing“ stellt der Secretary of State nur aus, wenn die Steuer bezahlt ist und der Jahresbericht vollständig vorliegt (§ 502(f)).",
      ],
    },
    {
      typ: "tabelle", id: "termine", h2: "Fälligkeit der Delaware Franchise Tax: die Termine 2027",
      lead: `Fällig ist immer die Steuer für das abgelaufene Kalenderjahr. Für das Steuerjahr ${Z.llcNeuAbJahr.wert} gelten diese Termine; die Vorauszahlungen betreffen bereits das Steuerjahr ${Z.llcNeuAbJahr.wert + 1}.`,
      kopf: ["Termin", "Wer", "Was"],
      zeilen: [
        [d("2027-03-01"), "Corporation", `Jahresbericht und Franchise Tax für das Steuerjahr ${Z.llcNeuAbJahr.wert}`],
        [d(LLC_ERST), "LLC, LP, GP", `Jahressteuer für das Steuerjahr ${Z.llcNeuAbJahr.wert}: erstmals ${u(LLC_NEU)}`],
        [d("2027-06-01"), `Corporation mit mindestens ${u(Z.vorauszahlungAb.wert)} Steuer im Vorjahr`, `erste Vorauszahlung auf das Steuerjahr ${Z.llcNeuAbJahr.wert + 1}: ${p(Z.vorausErste.wert)} der Vorjahressteuer`],
        [d("2027-06-30"), "Foreign Corporation", `Jahresbericht mit ${u(DFT_ZAHLEN.auslandBericht.wert)} Gebühr`],
        [d("2027-09-01"), "Corporation mit Vorauszahlungen", `zweite Vorauszahlung: ${p(Z.vorausZweite.wert)} der Vorjahressteuer`],
        [d("2027-12-01"), "Corporation mit Vorauszahlungen", `dritte Vorauszahlung: ${p(Z.vorausDritte.wert)} der Vorjahressteuer`],
        [d("2028-03-01"), "Corporation", `Jahresbericht und Rest der Steuer für das Steuerjahr ${Z.llcNeuAbJahr.wert + 1}`],
      ],
      fuss: [
        "Quellen: Division of Corporations (Franchise Taxes, Quarterly Estimated Taxes, Alternative Entity Tax) und 8 Del. C. § 504; Stand 23. Dezember 2026.",
        "Die Division verlangt den Eingang der Zahlung am oder vor dem Fälligkeitstag.",
      ],
    },
    {
      typ: "text", id: "zahlen", h2: "Delaware Franchise Tax bezahlen: Portal, Zahlungsweg, Vorauszahlungen",
      absaetze: [
        "Die Mitteilungen über Jahresbericht und Steuer verschickt die Division im Dezember an den Registered Agent der Corporation. Wer den Registered Agent wechselt oder dessen Post nicht liest, sieht die Mitteilung nicht; der Fälligkeitstag bleibt derselbe.",
        `Betrug die Steuer einer Corporation im Vorjahr ${u(Z.vorauszahlungAb.wert)} oder mehr, leistet sie im laufenden Jahr Vorauszahlungen: ${p(Z.vorausErste.wert)} bis 1. Juni, je ${p(Z.vorausZweite.wert)} bis 1. September und 1. Dezember, den Rest mit dem Jahresbericht am 1. März. Grundlage ist die Steuer des Vorjahres (8 Del. C. § 504(e)); am 1. März folgt der Rest bis zur endgültigen Steuer. Für Vorauszahlungen gelten dieselben Folgen bei Verzug wie für die Steuer (§ 504(f)). Der Rechner nimmt an, dass die Steuer im Vorjahr gleich hoch war, und verteilt die berechnete Steuer zur Orientierung auf diese Termine. Im ersten Jahr nach der Gründung und wenn sich Aktien oder Vermögen von Jahr zu Jahr ändern, weichen Pflicht und Höhe der Vorauszahlungen davon ab.`,
        "Bezahlt wird nur online im Portal der Division, täglich zwischen 8:00 und 23:45 Uhr Ostküstenzeit. Der Ablauf in drei Schritten:",
      ],
      punkte: [
        "Im Portal der Division mit der Aktennummer der Gesellschaft (Business Entity File Number) anmelden; eine EIN ist nicht nötig.",
        "Eine Corporation trägt die Angaben des Jahresberichts ein: Registered Agent, Nature of Business, Hauptsitz, Directors, unterzeichnender Officer, genehmigte Aktien; für den zweiten Rechenweg auch ausgegebene Aktien und Bruttovermögen.",
        `Steuer und Gebühr per Kreditkarte oder per Lastschrift von einem US-Girokonto (ACH) zahlen; Beträge über ${u(DFT_ZAHLEN.achAb.wert)} nur per ACH. Als eingereicht gilt der Jahresbericht erst, wenn die Zahlung eingegangen ist.`,
      ],
      nach: "Die Division warnt vor täuschenden Schreiben, die nach amtlichen Rechnungen aussehen. Verdächtig ist jedes Schreiben, das weder vom Staat noch vom Registered Agent der Gesellschaft kommt.",
    },
    {
      typ: "text", id: "verzug", h2: "Verzug: Strafe, Aufschlag und nichtige Satzung",
      absaetze: [
        `Liegt bis zum 1. März kein vollständiger Jahresbericht vor, kommen ${u(STRAFE)} Strafe hinzu (8 Del. C. § 502(c)). Als eingereicht gilt der Bericht laut Division erst, wenn die Zahlung eingegangen ist; ihre Seite nennt die Strafe für Bericht und Zahlung zusammen. Auf die offene Steuer fallen ${MONAT} für jeden angefangenen Monat an (§ 504(c)); die Division rechnet diesen Aufschlag auf Steuer und Strafe.`,
        "Bleiben Steuer oder vollständiger Jahresbericht ein Jahr lang aus, wird die Satzung (Charter) der Corporation nichtig („void“); alle Befugnisse aus dem Gesetz ruhen (§ 510). Bis zum 30. November schreibt der Secretary of State jede säumige Corporation an: Die Satzung wird nichtig, wenn Steuer und Bericht nicht bis zum 1. März des Folgejahres vorliegen. Bis zum 30. Juni meldet er die säumigen Corporations dem Gouverneur, der ihre Satzungen per Proklamation aufhebt (§ 511).",
        `Eine nichtige Corporation lässt sich wiederherstellen (Revival). Die Gebühr des Staats beträgt ${u(DFT_ZAHLEN.revivalCorp.wert)}, dazu kommt die offene Steuer (Gebührenordnung der Division, Stand August 2026). Wer eine Corporation wiederherstellen oder auflösen will, reicht vorher den Jahresbericht ein und begleicht alle offene Steuer; die Division bittet, sich vor der Einreichung bei ihrer Abteilung Franchise Tax zu melden.`,
        "Auch das Ende einer Gesellschaft hat einen Steuertermin. Die Steuer läuft weiter, bis der Staat eine Urkunde angenommen hat, die die Gesellschaft beendet, etwa ein Certificate of Dissolution oder ein Certificate of Merger. Eine LLC zahlt für jedes angefangene Jahr im Register die volle Jahressteuer; eine Corporation zahlt im letzten Jahr anteilig (8 Del. C. § 503(d)).",
      ],
    },
    {
      typ: "text", id: "dach", h2: "Delaware Franchise Tax für Gründer aus Deutschland, Österreich und der Schweiz",
      absaetze: [
        `Für Delaware zählt die Gesellschaft, nicht der Wohnsitz ihrer Eigentümer. Eine LLC von Gründern aus Deutschland, Österreich oder der Schweiz zahlt dieselben ${u(LLC_NEU)} wie eine LLC mit Eigentümern in den USA; eine Corporation rechnet nach denselben zwei Wegen. Festgesetzt und gezahlt wird die Steuer in US-Dollar.`,
        "Die Mitteilungen gehen an den Registered Agent in Delaware, nicht an Ihre Anschrift in Europa. Entscheidend ist deshalb, dass der Registered Agent die Post weiterleitet und dass die Termine feststehen: der 1. März für die Corporation, der 1. Juni für die LLC. Im Jahresbericht einer Corporation darf der Hauptsitz eine Anschrift in Europa sein; eine EIN ist für den Bericht nicht nötig.",
        "Die Franchise Tax ist eine Steuer des Staats Delaware. Die Pflichten gegenüber der IRS kommen hinzu, für eine LLC mit einem ausländischen Eigentümer etwa Form 5472 mit Form 1120, ebenso die Steuerpflicht im Wohnsitzland. Wie die Zahlung an Delaware dort zu behandeln ist, stimmen Sie mit Ihrem Steuerberater ab.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        GRUENDUNG.satz,
        "Für eine LLC in Delaware steht die Jahressteuer zum 1. Juni im Pflichtenkalender Ihrer Gesellschaft. Steuerfragen zur Corporation und zur Behandlung der Zahlung im Wohnsitzland klären Steuerberater aus unserem Partnernetz, jeweils mit eigener Zulassung.",
      ],
      punkte: [
        PFLICHTENKALENDER,
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        `${TEIL.bedingung}: Die Jahressteuer der LLC fällt für jedes Kalenderjahr an, in dem sie im Register steht. Wird die Gründung erst im Januar wirksam, beginnt die Steuer mit dem neuen Jahr.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Der Rechner gibt eine Orientierung nach Ihren Angaben, keine Festsetzung. Die Steuer setzt die Division of Corporations fest; maßgeblich sind Ihr Jahresbericht und ihre Mitteilung. Steuerfragen stimmen Sie mit Ihrem Steuerberater ab.",
        "Der Rechner rechnet mit einem einheitlichen Nennwert für alle genehmigten Aktien, ohne den halben Satz nach § 503(f) und ohne Aufteilung im Gründungsjahr oder nach einer Änderung der Aktien. Die Vorauszahlungen bemessen sich nach der Steuer des Vorjahres; der Rechner nimmt sie als gleich hoch an.",
        "Speichern Sie nach jeder Zahlung den Beleg. Eine Bescheinigung über den Status „in good standing“ stellt Delaware erst aus, wenn die Steuer bezahlt ist.",
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
        satz("S8", "de"),
        "Stand der Zahlen: 23. Dezember 2026, abgeglichen mit den Seiten der Division of Corporations und dem Delaware Code. Delaware kann Beträge und Fristen ändern. Diese Seite erklärt die Grundlagen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung.",
      ],
    },
  ],
  fragen: [
    { f: "Wie hoch ist die Delaware Franchise Tax für eine LLC?", a: `Seit dem Steuerjahr ${Z.llcNeuAbJahr.wert} zahlt jede LLC in Delaware ${u(LLC_NEU)} im Jahr, fällig am 1. Juni des Folgejahres, regulär erstmals am ${d(LLC_ERST)}; wird die LLC gelöscht, ist die Steuer für das Jahr der Löschung vorher zu zahlen. Für das Steuerjahr ${Z.llcNeuAbJahr.wert - 1} waren es ${u(LLC_ALT)}. Der Betrag ist fest: Umsatz, Gewinn und Zahl der Eigentümer spielen keine Rolle. Einen Jahresbericht verlangt Delaware von der LLC nicht.` },
    { f: "Wann ist die Delaware Franchise Tax fällig?", a: `Eine Corporation reicht Jahresbericht und Steuer bis zum 1. März für das Vorjahr ein. Eine LLC, LP oder GP zahlt bis zum 1. Juni. Betrug die Steuer einer Corporation im Vorjahr ${u(Z.vorauszahlungAb.wert)} oder mehr, kommen Vorauszahlungen am 1. Juni, 1. September und 1. Dezember hinzu; der Rest folgt am 1. März.` },
    { f: "Warum ist die Delaware Franchise Tax meiner Corporation so hoch?", a: `Die Festsetzung geht von den genehmigten Aktien aus. Bei ${z(START.aktien)} genehmigten Aktien ergibt dieser Weg ${u(START_AKTIEN_STEUER)}. Nennt der Jahresbericht ausgegebene Aktien und Bruttovermögen, gilt der niedrigere Weg: Mit ${z(START.ausgegeben)} ausgegebenen Aktien und ${u(START.vermoegen)} Vermögen sind es ${u(START_KAP_STEUER)}. Die Steuer setzt die Division of Corporations fest.` },
    { f: "Was passiert, wenn ich die Delaware Franchise Tax nicht zahle?", a: `Es kommen ${u(STRAFE)} Strafe und ${MONAT} je angefangenem Monat auf Steuer und Strafe hinzu, und die Gesellschaft verliert den Status „in good standing“. Die Satzung einer Corporation wird nach einem Jahr ohne Steuer oder Bericht nichtig. Die Gründungsurkunde einer LLC wird nach drei Jahren ohne Zahlung gelöscht. Eine Wiederherstellung ist gegen Gebühr und Nachzahlung möglich.` },
    { f: "Muss ich die Delaware Franchise Tax auch ohne Umsatz zahlen?", a: "Ja. Die Steuer knüpft an die Eintragung an, nicht an das Geschäft: Sie fällt an, wenn die Gesellschaft an einem Tag des Jahres im Register aktiv ist. Für eine Corporation sieht das Gesetz für Zeiten ohne jede Geschäftstätigkeit den halben Satz vor (8 Del. C. § 503(f)). Fehlender Umsatz allein genügt dafür nicht; es zählt, ob die Corporation überhaupt eine der Tätigkeiten ausgeübt hat, für die sie gegründet wurde." },
    { f: "Kann ich zu viel gezahlte Franchise Tax zurückverlangen?", a: "Ja. Eine Corporation kann beim Secretary of State bis zum 1. März des zweiten Jahres nach dem Steuerjahr eine Herabsetzung oder Erstattung beantragen, wenn Steuer, Strafe oder Aufschlag falsch festgesetzt oder gezahlt wurden (8 Del. C. § 505(a)). Die Division nimmt dafür ein eigenes Formular an (Refund Request Form)." },
    { f: "Wie bezahle ich die Delaware Franchise Tax?", a: `Online im Portal der Division of Corporations, täglich von 8:00 bis 23:45 Uhr Ostküstenzeit. Für die Anmeldung braucht es die Aktennummer der Gesellschaft (Business Entity File Number); eine EIN ist nicht nötig. Gezahlt wird per Kreditkarte oder per Lastschrift von einem US-Girokonto (ACH), Beträge über ${u(DFT_ZAHLEN.achAb.wert)} nur per ACH. Eine Corporation reicht dabei zugleich den Jahresbericht ein.` },
    { f: "Endet die Steuerpflicht in Delaware, wenn ich die Gesellschaft nicht mehr nutze?", a: "Nein. Die Steuer läuft weiter, bis der Staat eine Urkunde angenommen hat, die die Gesellschaft beendet, etwa ein Certificate of Dissolution bei der Corporation oder ein Certificate of Cancellation bei der LLC. Eine LLC zahlt vor der Löschung die volle Jahressteuer für das laufende Jahr. Eine Corporation reicht vorher den Jahresbericht ein und begleicht alle offene Steuer." },
  ],
  paket: "global_struktur",
  weiter: ["/business/delaware", "/business/wissen/llc-oder-corporation", "/business/wissen/llc-retten-oder-aufloesen", "/business/wissen/us-llc-fristen", "/business/wissen/us-bundesstaaten-2027"],
  quellen: [
    ...WERKZEUG.quellen,
    DFT_QUELLEN.llcGesetz,
    DFT_QUELLEN.vorauszahlung,
    DFT_QUELLEN.frtax,
    DFT_QUELLEN.faq,
    DFT_QUELLEN.gebuehren,
    DFT_QUELLEN.auslandGesetz,
    DFT_QUELLEN.hb400Gesetz,
  ],
};
