// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: LAUFENDE JAHRESKOSTEN EINER US-LLC, JAHR 1 BIS 3 (25.11.2026, E-530, FG · 65)
// Anleitung: ./kern.ts · Muster: ./delaware-franchise-tax.ts · Seite: ../e530/us-llc-laufende-kosten.ts (+ EN-Schwester)
//
// Was es rechnet: Für einen Bundesstaat (Delaware, Wyoming, Florida, Nevada, Texas, Kalifornien) und den Tag der Gründung
// jeden Pflichtposten — Gründungsgebühr, Jahresgebühr oder -steuer des Staats, Registered Agent, US-Steuerberater für
// Form 5472 mit Form 1120, weitere Kosten — im KALENDERJAHR, in dem er fällig wird (Jahr 1 = Gründungsjahr), in Dollar und
// Euro (Kurs als Eingabe, Vorgabe EZB-Referenzkurs). Dazu die Fälligkeiten als Termine (.ics) und für Delaware, Florida und
// Wyoming den Vergleich mit der Jahresbetreuung von FIAON Global (Betrag NUR aus shared/fiaon-global-verkauf-preise.ts).
//
// Geprüft am 25.11.2026 an den amtlichen Texten (selbst abgerufen):
//   · Delaware: corp.delaware.gov/alt-entitytaxinstructions — LLC 400 $, fällig bis 1. Juni für das Vorjahr, kein Jahresbericht,
//     keine anteilige Berechnung, Verzug 200 $ plus 1,5 % je Monat; House Bill 400 (unterzeichnet 21.05.2026, wirksam ab
//     01.01.2026; 300 $ bis Steuerjahr 2025 — Werte und Rechenweg aus ./delaware-franchise-tax.ts, eine Quelle);
//     Gebührenordnung August 2026: Formation – domestic 110 $.
//   · Wyoming: Gebührenordnung ab 01.07.2026 (Revised June 2026) — Articles of Organization 100 $; Annual Report License Tax
//     60 $ oder zwei Zehntel eines Mill je Dollar (0,0002) des in Wyoming gelegenen und eingesetzten Vermögens, der höhere
//     Wert. FAQ: fällig am ersten Tag des Gründungsmonats (Beispiel: gegründet 15. Januar → fällig 1. Januar); nach sechzig
//     Tagen ohne Bericht Auflösung von Amts wegen.
//   · Florida Statutes 2026: § 605.0213 (Articles 100 $, Registered Agent 25 $, Annual Report 50 $), § 607.193 (Zusatzgebühr
//     88,75 $, nach dem 1. Mai 400 $ Zuschlag), § 605.0212 (Bericht zwischen 1. Januar und 1. Mai, erstmals im Jahr nach der
//     Gründung).
//   · Nevada: Formation instructions, Revised 7/1/2026, mit Fee Schedule-LLC (Revised 7/22/2025) — Articles 75 $, Initial List
//     150 $, State Business License 200 $ (zusammen mit der Gründung), Annual List 150 $ + License 200 $, Late Fee 75 $ und
//     Business License Late Fee 100 $. NRS 86.263: Annual List bis zum letzten Tag des Monats, in dem sich die Gründung jährt
//     (leg.state.nv.us sperrt Abrufe ohne Browser; Wortlaut über die Suche am amtlichen Text bestätigt).
//   · Texas: SOS Form 205 — 300 $. Comptroller — No Tax Due Threshold 2.650.000 $ für die Berichte 2026 und 2027 (vorher
//     2.470.000 $); der Bericht heißt nach dem Jahr, in dem er am 15. Mai fällig ist (Bericht 2027 = fällig 15.05.2027);
//     Wochenende/Feiertag → nächster Werktag; erster Bericht am 15. Mai des Jahres nach dem Jahr, in dem die Steuerpflicht
//     beginnt; unter der Schwelle kein No Tax Due Report mehr (seit 2024), aber Public Information Report; ohne ihn droht
//     forfeiture. Für Berichte nach 2027 nimmt der Rechner dieselbe Schwelle an und sagt das.
//   · Kalifornien: FTB (Limited liability company) — 800 $ Jahressteuer für jede LLC, die in Kalifornien Geschäfte macht,
//     dort gegründet oder registriert ist, auch ohne Geschäft, bis zur Löschung; erste am 15. Tag des 4. Monats ab Eintragung,
//     der Monat der Eintragung zählt mit (Beispiel 18.06.2020 → 15.09.2020), danach am 15. Tag des 4. Monats des
//     Steuerjahres; erste-Jahr-Befreiung nur für Steuerjahre 2021–2023. Nachtrag 24.12.2026 (E-641): Senate Bill 122
//     (unterzeichnet 29.06.2026, Revenue and Taxation Code § 17941(g)) — für das ERSTE Steuerjahr 400 $ statt 800 $, wenn es
//     am oder nach dem 01.01.2027 und vor dem 01.01.2030 beginnt; bestätigt in den FTB Tax News August 2026. LLC Fee 900 $ / 2.500 $ / 6.000 $ / 11.790 $ ab
//     250.000 $ / 500.000 $ / 1 Mio. $ / 5 Mio. $ Einnahmen aus Kalifornien im Steuerjahr, nicht anteilig, Vorauszahlung am
//     15. Tag des 6. Monats des laufenden Steuerjahres (FTB 3536). Auch das kürzere Gründungsjahr ist ein Steuerjahr: Erreicht
//     der Jahresumsatz die Schwelle, steht die Fee für Jahr 1 als „nicht berechnet“ (Einnahmen dieses Jahres unbekannt).
//     250 $ Strafe ohne Statement of Information. SOS (Business Programs, LLC domestic): Articles 70 $, Statement of
//     Information 20 $ binnen neunzig Tagen, danach alle zwei Jahre.
//   · Florida Department of Revenue (Corporate Income Tax, Who Must File): Gehört eine disregarded Single-Member-LLC einer
//     Kapitalgesellschaft, gibt diese eine Florida-Erklärung ab (F-1120), auch wenn sie nur die LLC hält — Hinweis, kein Betrag.
//   · IRS: Instructions for Form 5472 (Rev. 12/2024, Seite vom 30.04.2026) — foreign-owned U.S. DE: pro forma 1120 mit
//     Form 5472 bis zur Frist der Form 1120 (mit Verlängerung, Form 7004), nur Fax oder Post, 25.000 $ Strafe; Instructions
//     for Form 1120 — 15. Tag des 4. Monats nach dem Steuerjahr, Wochenende/Feiertag → nächster Werktag.
//   · EZB: Referenzkurs USD vom 24.11.2026: 1 € = 1,0963 $ (eurofxref-daily.xml, abgerufen 25.11.2026).
//   · Marktspannen (keine amtlichen Werte, veröffentlichte Gebühren, Stand 25.11.2026): Registered Agent — A Registered Agent,
//     Inc. 49 $ (Delaware), Harbor Compliance 159 $ (erstes Jahr 99 $), ZenBusiness 199 $ (erstes Jahr 99 $); Form 5472 mit
//     pro forma 1120, ein Eigentümer, laufendes Jahr — 1040 Abroad 300 $ und Hiltzik CPA 599 $ (Festgebühren), Illuminous
//     Accounting (ilmcpa) „From US$425“ (Einstiegsgebühr, „Prices are starting points“).
// Bewusst NICHT im Werkzeug: New Mexico (Berichtspflicht der LLC amtlich nicht eindeutig belegt), Gebühren der Portale,
// Steuern auf den Gewinn, die Rechnung der Texas Franchise Tax über der Schwelle (→ „nicht berechnet“).
// Jede Zahl steht EINMAL in Z — auch die Texte formatieren sie von dort. Wortwand: kein „Zins“ neben „1,5 %“, keine Ziffer vor
// Tagen/Monaten, kein „empfohlen“, kein „bis zu“, kein „Preis“, kein „günstig“; der FIAON-Vergleich heißt „Zum Vergleich“.
// ═══════════════════════════════════════════════════════════════════════════
import {
  definiereWerkzeug, datumText, eurText, prozentText, tagePlus, usdText, zahlText,
  type WerkzeugErgebnis, type WerkzeugEingabe, type WerkzeugSprache, type Zweisprachig,
} from "./kern";
import { WERKZEUG as DELAWARE_STEUER, llcSteuer } from "./delaware-franchise-tax";
import { VERKAUF_PREISE, verkaufEur } from "../../fiaon-global-verkauf-preise";

/** Tag der Prüfung an den amtlichen Texten. */
export const LJK_STAND = "2026-11-25";
/** Tag des EZB-Referenzkurses, mit dem die Vorgabe rechnet. */
export const LJK_KURS_DATUM = "2026-11-24";
const STAND = LJK_STAND;

export const LJK_QUELLEN = {
  deLlc: { titel: "Delaware Division of Corporations — Alternative Entity Tax", url: "https://corp.delaware.gov/alt-entitytaxinstructions/" },
  deHb400: { titel: "Delaware General Assembly — House Bill 400", url: "https://legis.delaware.gov/BillDetail/143069" },
  deGebuehren: { titel: "Delaware Division of Corporations — Fee Schedule, August 2026", url: "https://corpfiles.delaware.gov/Fee_Schedule/AugustFee2026.pdf" },
  wyGebuehren: { titel: "Wyoming Secretary of State — Business Division Filing Fee Schedule (effective 1 July 2026)", url: "https://sos.wyo.gov/Business/Docs/BusinessFees.pdf" },
  wyFaq: { titel: "Wyoming Secretary of State — Business FAQ (Annual Report)", url: "https://sos.wyo.gov/faqs.aspx?root=BUS" },
  flGebuehren: { titel: "Florida Statutes 2026, § 605.0213 — Fees", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0213" },
  flBericht: { titel: "Florida Statutes 2026, § 605.0212 — Annual Report", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0212" },
  flZusatz: { titel: "Florida Statutes 2026, § 607.193 — Supplemental corporate fee", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.193" },
  nvGebuehren: { titel: "Nevada Secretary of State — LLC Formation Instructions and Fee Schedule", url: "https://bizhub.nv.gov/cms-webhook-bff/uploads/bizhub/LLC_Formation_V4_1_9e5c396592.pdf" },
  nvGesetz: { titel: "Nevada Revised Statutes, Chapter 86 — Limited-Liability Companies (NRS 86.263)", url: "https://www.leg.state.nv.us/nrs/nrs-086.html" },
  txGruendung: { titel: "Texas Secretary of State — Form 205, Certificate of Formation (LLC)", url: "https://www.sos.texas.gov/corp/instructions/205.shtml" },
  txSteuer: { titel: "Texas Comptroller — Franchise Tax", url: "https://comptroller.texas.gov/taxes/franchise/" },
  txBericht: { titel: "Texas Comptroller — Franchise Tax FAQ: Reports and Payments", url: "https://comptroller.texas.gov/taxes/franchise/faq/reports-payments.php" },
  txPir: { titel: "Texas Comptroller — Public Information Report and Ownership Information Report", url: "https://comptroller.texas.gov/taxes/franchise/pir-oir-filing-req.php" },
  caFtb: { titel: "California Franchise Tax Board — Limited liability company", url: "https://www.ftb.ca.gov/file/business/types/limited-liability-company/index.html" },
  caErst: { titel: "California Franchise Tax Board — Tax News, August 2026: First Year Annual or Minimum Tax Reduction (Senate Bill 122)", url: "https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/08.html" },
  caSos: { titel: "California Secretary of State — Limited Liability Companies, California (domestic): forms and fees", url: "https://www.sos.ca.gov/business-programs/business-entities/forms/limited-liability-companies-california-domestic" },
  flSteuer: { titel: "Florida Department of Revenue — Corporate Income Tax", url: "https://floridarevenue.com/taxes/taxesfees/Pages/corporate.aspx" },
  irs5472: { titel: "IRS — Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
  irs1120: { titel: "IRS — Instructions for Form 1120", url: "https://www.irs.gov/instructions/i1120" },
  ezb: { titel: "European Central Bank — Euro foreign exchange reference rates: US dollar", url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-usd.en.html" },
  raA: { titel: "A Registered Agent, Inc. — Delaware Registered Agent (published fee)", url: "https://www.delawareregisteredagent.com/" },
  raB: { titel: "Harbor Compliance — Registered Agent Service (published fee)", url: "https://www.harborcompliance.com/registered-agent-service" },
  raC: { titel: "ZenBusiness — Registered Agent Service (published fee)", url: "https://www.zenbusiness.com/registered-agent-service/" },
  cpaA: { titel: "1040 Abroad — IRS Form 5472 (published fee)", url: "https://1040abroad.com/services/irs-form-5472/" },
  cpaB: { titel: "Illuminous Accounting — Form 5472 Filing Service (published starting fee)", url: "https://ilmcpa.com/form-5472-filing-service" },
  cpaC: { titel: "Hiltzik CPA — Form 5472 Filing Service (published fee)", url: "https://hiltzikcpa.com/form-5472-filing-service/" },
} as const;
const Q = LJK_QUELLEN;
const DZ = DELAWARE_STEUER.zahlen;

/** Die Zahlen Dritter — jede mit Quelle und Tag der Prüfung (Delaware-Steuer aus dem Delaware-Werkzeug, eine Quelle). */
export const LJK_ZAHLEN = {
  // Delaware
  deGruendung: { wert: 110, quelle: Q.deGebuehren.url, stand: STAND },
  deSteuerAlt: DZ.llcBis2025,
  deSteuerNeu: DZ.llcAb2026,
  deNeuAbJahr: DZ.llcNeuAbJahr,
  deMonat: { wert: 6, quelle: Q.deLlc.url, stand: STAND },
  deTag: { wert: 1, quelle: Q.deLlc.url, stand: STAND },
  deVerzug: { wert: 200, quelle: Q.deLlc.url, stand: STAND },
  deVerzugProzent: { wert: 1.5, quelle: Q.deLlc.url, stand: STAND },
  // Wyoming
  wyGruendung: { wert: 100, quelle: Q.wyGebuehren.url, stand: STAND },
  wyMindest: { wert: 60, quelle: Q.wyGebuehren.url, stand: STAND },
  wySatz: { wert: 0.0002, quelle: Q.wyGebuehren.url, stand: STAND },
  wyAufloesungTage: { wert: 60, quelle: Q.wyFaq.url, stand: STAND },
  // Florida
  flArticles: { wert: 100, quelle: Q.flGebuehren.url, stand: STAND },
  flAgent: { wert: 25, quelle: Q.flGebuehren.url, stand: STAND },
  flBericht: { wert: 50, quelle: Q.flGebuehren.url, stand: STAND },
  flZusatz: { wert: 88.75, quelle: Q.flZusatz.url, stand: STAND },
  flZuschlag: { wert: 400, quelle: Q.flZusatz.url, stand: STAND },
  flMonat: { wert: 5, quelle: Q.flBericht.url, stand: STAND },
  flTag: { wert: 1, quelle: Q.flBericht.url, stand: STAND },
  // Nevada
  nvArticles: { wert: 75, quelle: Q.nvGebuehren.url, stand: STAND },
  nvListe: { wert: 150, quelle: Q.nvGebuehren.url, stand: STAND },
  nvLizenz: { wert: 200, quelle: Q.nvGebuehren.url, stand: STAND },
  nvListeVerzug: { wert: 75, quelle: Q.nvGebuehren.url, stand: STAND },
  nvLizenzVerzug: { wert: 100, quelle: Q.nvGebuehren.url, stand: STAND },
  // Texas
  txGruendung: { wert: 300, quelle: Q.txGruendung.url, stand: STAND },
  txSchwelle: { wert: 2_650_000, quelle: Q.txSteuer.url, stand: STAND },
  txSchwelleVon: { wert: 2026, quelle: Q.txSteuer.url, stand: STAND },
  txSchwelleBis: { wert: 2027, quelle: Q.txSteuer.url, stand: STAND },
  txMonat: { wert: 5, quelle: Q.txSteuer.url, stand: STAND },
  txTag: { wert: 15, quelle: Q.txSteuer.url, stand: STAND },
  // Kalifornien
  caGruendung: { wert: 70, quelle: Q.caSos.url, stand: STAND },
  caSoi: { wert: 20, quelle: Q.caSos.url, stand: STAND },
  caSoiTage: { wert: 90, quelle: Q.caSos.url, stand: STAND },
  caSoiStrafe: { wert: 250, quelle: Q.caFtb.url, stand: STAND },
  caSteuer: { wert: 800, quelle: Q.caFtb.url, stand: STAND },
  // Senate Bill 122: ermäßigte Steuer nur für das erste Steuerjahr, wenn es in diesen Jahren beginnt (geprüft 24.12.2026).
  caSteuerErst: { wert: 400, quelle: Q.caErst.url, stand: "2026-12-24" },
  caErstVon: { wert: 2027, quelle: Q.caErst.url, stand: "2026-12-24" },
  caErstBis: { wert: 2029, quelle: Q.caErst.url, stand: "2026-12-24" },
  caMonat: { wert: 4, quelle: Q.caFtb.url, stand: STAND },
  caTag: { wert: 15, quelle: Q.caFtb.url, stand: STAND },
  caGebuehrMonat: { wert: 6, quelle: Q.caFtb.url, stand: STAND },
  caStufe1: { wert: 250_000, quelle: Q.caFtb.url, stand: STAND },
  caStufe2: { wert: 500_000, quelle: Q.caFtb.url, stand: STAND },
  caStufe3: { wert: 1_000_000, quelle: Q.caFtb.url, stand: STAND },
  caStufe4: { wert: 5_000_000, quelle: Q.caFtb.url, stand: STAND },
  caGebuehr1: { wert: 900, quelle: Q.caFtb.url, stand: STAND },
  caGebuehr2: { wert: 2_500, quelle: Q.caFtb.url, stand: STAND },
  caGebuehr3: { wert: 6_000, quelle: Q.caFtb.url, stand: STAND },
  caGebuehr4: { wert: 11_790, quelle: Q.caFtb.url, stand: STAND },
  // IRS
  irsMonat: { wert: 4, quelle: Q.irs1120.url, stand: STAND },
  irsTag: { wert: 15, quelle: Q.irs1120.url, stand: STAND },
  irsStrafe: { wert: 25_000, quelle: Q.irs5472.url, stand: STAND },
  // Kurs (Referenzkurs vom LJK_KURS_DATUM, geprüft am STAND)
  kurs: { wert: 1.0963, quelle: Q.ezb.url, stand: STAND },
  // Marktspannen: veröffentlichte Gebühren (keine amtlichen Werte)
  raMin: { wert: 49, quelle: Q.raA.url, stand: STAND },
  raMitte: { wert: 159, quelle: Q.raB.url, stand: STAND },
  raMax: { wert: 199, quelle: Q.raC.url, stand: STAND },
  raErstesJahr: { wert: 99, quelle: Q.raB.url, stand: STAND },
  cpaMin: { wert: 300, quelle: Q.cpaA.url, stand: STAND },
  cpaMitte: { wert: 425, quelle: Q.cpaB.url, stand: STAND },
  cpaMax: { wert: 599, quelle: Q.cpaC.url, stand: STAND },
} as const;
const Z = LJK_ZAHLEN;

// ── Rechenbausteine (rein, auch einzeln geprüft) ─────────────────────────────
export type LjkStaat = "delaware" | "wyoming" | "florida" | "nevada" | "texas" | "kalifornien";
export const LJK_STAATEN: readonly LjkStaat[] = ["delaware", "wyoming", "florida", "nevada", "texas", "kalifornien"];
/** Die drei Staaten, in denen FIAON Global gründet (Satz 1 der sechs Schritte). */
export const LJK_FIAON_STAATEN: readonly LjkStaat[] = ["delaware", "florida", "wyoming"];

const iso = (j: number, m: number, t: number) => `${j}-${String(m).padStart(2, "0")}-${String(t).padStart(2, "0")}`;
const cent = (x: number) => Math.round(x * 100) / 100;
const jahrVon = (d: string) => Number(d.slice(0, 4));
const monatVon = (d: string) => Number(d.slice(5, 7));

/** Wyoming: License Tax = 60 $ oder 0,0002 je Dollar des Vermögens in Wyoming, der höhere Wert. */
export function wySteuer(vermoegen: number): number {
  return Math.max(Z.wyMindest.wert, cent(vermoegen * Z.wySatz.wert));
}
/** Wyoming: Annual Report am ersten Tag des Gründungsmonats, im n-ten Jahr nach der Gründung. */
export function wyFaelligkeit(gruendung: string, n: number): string {
  return iso(jahrVon(gruendung) + n, monatVon(gruendung), 1);
}
/** Florida: Annual Report 50 $ + Zusatzgebühr 88,75 $. */
export const flBericht = (): number => cent(Z.flBericht.wert + Z.flZusatz.wert);
/** Nevada: Annual List bis zum letzten Tag des Monats, in dem sich die Gründung jährt (NRS 86.263). */
export function nvFaelligkeit(gruendung: string, n: number): string {
  const j = jahrVon(gruendung) + n; const m = monatVon(gruendung);
  return iso(j, m, new Date(Date.UTC(j, m, 0)).getUTCDate());
}
/** Texas: Bericht am 15. Mai; der erste im Jahr nach dem Jahr, in dem die Steuerpflicht beginnt. */
export const txBericht = (jahr: number): string => iso(jahr, Z.txMonat.wert, Z.txTag.wert);
export const txErsterBericht = (gruendungsjahr: number): string => txBericht(gruendungsjahr + 1);
/** Kalifornien: erste Jahressteuer am 15. Tag des 4. Monats ab der Eintragung (der Monat der Eintragung zählt als erster). */
export function caErsteFaelligkeit(gruendung: string): string {
  const m = monatVon(gruendung) + Z.caMonat.wert - 1;
  return m <= 12 ? iso(jahrVon(gruendung), m, Z.caTag.wert) : iso(jahrVon(gruendung) + 1, m - 12, Z.caTag.wert);
}
/** Kalifornien: Jahressteuer für das erste Steuerjahr — ermäßigt, wenn es 2027, 2028 oder 2029 beginnt (Senate Bill 122). */
export const caErsteSteuer = (jahr: number): number => (jahr >= Z.caErstVon.wert && jahr <= Z.caErstBis.wert ? Z.caSteuerErst.wert : Z.caSteuer.wert);
/** Kalifornien: LLC Fee nach den Einnahmen aus Kalifornien (gerundet auf ganze Dollar). */
export function caGebuehr(einnahmen: number): number {
  const e = Math.round(einnahmen);
  if (e >= Z.caStufe4.wert) return Z.caGebuehr4.wert;
  if (e >= Z.caStufe3.wert) return Z.caGebuehr3.wert;
  if (e >= Z.caStufe2.wert) return Z.caGebuehr2.wert;
  if (e >= Z.caStufe1.wert) return Z.caGebuehr1.wert;
  return 0;
}
/** IRS: Form 5472 mit Form 1120 am 15. Tag des 4. Monats nach dem Steuerjahr (Kalenderjahr → 15. April). */
export const irsFaelligkeit = (steuerjahr: number): string => iso(steuerjahr + 1, Z.irsMonat.wert, Z.irsTag.wert);

type PostenKey = "gruendung" | "jahr" | "ca-gebuehr" | "ca-soi" | "agent" | "steuerberater" | "weitere";
type TerminArt = "de" | "wy" | "fl" | "nv" | "tx" | "ca-steuer" | "ca-gebuehr" | "ca-soi" | "irs";
export interface LjkEingabe { staat: LjkStaat; gruendung: string; vermoegenWy: number; umsatz: number; agent: number; steuerberater: number; weitere: number }
export interface LjkKosten {
  staat: LjkStaat;
  /** Das Gründungsjahr (Jahr 1). */
  j0: number;
  /** Jeder Posten mit drei Beträgen (Jahr 1 bis 3); null = nicht berechnet. */
  posten: { key: PostenKey; betraege: (number | null)[] }[];
  termine: { art: TerminArt; schluessel: string; datum: string; betrag: number | null; steuerjahr: number }[];
  /** Summe je Jahr in Dollar (ohne nicht berechnete Posten) und ob ein Posten fehlt. */
  summen: number[];
  offen: boolean[];
  /** Summe an den Staat (Gründung und Jahresgebühren) je Jahr. */
  staatSummen: number[];
}

/** Alle Posten und Termine für drei Kalenderjahre ab dem Gründungsjahr — rein, ohne Sprache. */
export function kostenJahre(e: LjkEingabe): LjkKosten {
  const j0 = jahrVon(e.gruendung); const j1 = j0 + 1; const j2 = j0 + 2;
  const posten: LjkKosten["posten"] = [];
  const termine: LjkKosten["termine"] = [];
  const t = (art: TerminArt, schluessel: string, datum: string, betrag: number | null, steuerjahr: number) => { termine.push({ art, schluessel, datum, betrag, steuerjahr }); };
  switch (e.staat) {
    case "delaware": {
      const s0 = llcSteuer(j0); const s1 = llcSteuer(j1);
      posten.push({ key: "gruendung", betraege: [Z.deGruendung.wert, 0, 0] }, { key: "jahr", betraege: [0, s0, s1] });
      t("de", "de-1", iso(j1, Z.deMonat.wert, Z.deTag.wert), s0, j0);
      t("de", "de-2", iso(j2, Z.deMonat.wert, Z.deTag.wert), s1, j1);
      break;
    }
    case "wyoming": {
      const s = wySteuer(e.vermoegenWy);
      posten.push({ key: "gruendung", betraege: [Z.wyGruendung.wert, 0, 0] }, { key: "jahr", betraege: [0, s, s] });
      t("wy", "wy-1", wyFaelligkeit(e.gruendung, 1), s, j1);
      t("wy", "wy-2", wyFaelligkeit(e.gruendung, 2), s, j2);
      break;
    }
    case "florida": {
      const s = flBericht();
      posten.push({ key: "gruendung", betraege: [Z.flArticles.wert + Z.flAgent.wert, 0, 0] }, { key: "jahr", betraege: [0, s, s] });
      t("fl", "fl-1", iso(j1, Z.flMonat.wert, Z.flTag.wert), s, j1);
      t("fl", "fl-2", iso(j2, Z.flMonat.wert, Z.flTag.wert), s, j2);
      break;
    }
    case "nevada": {
      const jaehrlich = Z.nvListe.wert + Z.nvLizenz.wert;
      posten.push({ key: "gruendung", betraege: [Z.nvArticles.wert + jaehrlich, 0, 0] }, { key: "jahr", betraege: [0, jaehrlich, jaehrlich] });
      t("nv", "nv-1", nvFaelligkeit(e.gruendung, 1), jaehrlich, j1);
      t("nv", "nv-2", nvFaelligkeit(e.gruendung, 2), jaehrlich, j2);
      break;
    }
    case "texas": {
      const s = e.umsatz <= Z.txSchwelle.wert ? 0 : null;
      posten.push({ key: "gruendung", betraege: [Z.txGruendung.wert, 0, 0] }, { key: "jahr", betraege: [0, s, s] });
      t("tx", "tx-1", txErsterBericht(j0), s, j0);
      t("tx", "tx-2", txBericht(j2), s, j1);
      break;
    }
    case "kalifornien": {
      const erste = caErsteFaelligkeit(e.gruendung);
      const spaet = jahrVon(erste) > j0;
      const soiErst = tagePlus(e.gruendung, Z.caSoiTage.wert);
      const soiSpaet = jahrVon(soiErst) > j0;
      const f = caGebuehr(e.umsatz);
      const s0 = caErsteSteuer(j0); const s = Z.caSteuer.wert;
      posten.push(
        { key: "gruendung", betraege: [Z.caGruendung.wert, 0, 0] },
        { key: "jahr", betraege: spaet ? [0, s0 + s, s] : [s0, s, s] },
        { key: "ca-soi", betraege: soiSpaet ? [0, Z.caSoi.wert, Z.caSoi.wert] : [Z.caSoi.wert, 0, Z.caSoi.wert] },
      );
      // Auch das kürzere Gründungsjahr ist ein Steuerjahr; seine Einnahmen kennt der Rechner nicht → Jahr 1 „nicht berechnet“.
      if (f > 0) posten.push({ key: "ca-gebuehr", betraege: [null, f, f] });
      t("ca-steuer", "ca-1", erste, s0, j0);
      t("ca-soi", "ca-soi", soiErst, Z.caSoi.wert, j0);
      t("ca-steuer", "ca-2", iso(j1, Z.caMonat.wert, Z.caTag.wert), s, j1);
      if (f > 0) t("ca-gebuehr", "ca-fee-1", iso(j1, Z.caGebuehrMonat.wert, Z.caTag.wert), f, j1);
      t("ca-steuer", "ca-3", iso(j2, Z.caMonat.wert, Z.caTag.wert), s, j2);
      if (f > 0) t("ca-gebuehr", "ca-fee-2", iso(j2, Z.caGebuehrMonat.wert, Z.caTag.wert), f, j2);
      break;
    }
  }
  const staatSummen = [0, 1, 2].map((i) => cent(posten.reduce((s, p) => s + (p.betraege[i] ?? 0), 0)));
  posten.push(
    { key: "agent", betraege: [e.agent, e.agent, e.agent] },
    { key: "steuerberater", betraege: [0, e.steuerberater, e.steuerberater] },
  );
  if (e.weitere > 0) posten.push({ key: "weitere", betraege: [e.weitere, e.weitere, e.weitere] });
  t("irs", "irs-1", irsFaelligkeit(j0), null, j0);
  t("irs", "irs-2", irsFaelligkeit(j1), null, j1);
  termine.sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : a.schluessel < b.schluessel ? -1 : 1));
  const summen = [0, 1, 2].map((i) => cent(posten.reduce((s, p) => s + (p.betraege[i] ?? 0), 0)));
  const offen = [0, 1, 2].map((i) => posten.some((p) => p.betraege[i] === null));
  return { staat: e.staat, j0, posten, termine, summen, offen, staatSummen };
}

// ── Die Wörter (jede Zahl aus Z) ────────────────────────────────────────────
const fmt = (sp: WerkzeugSprache) => ({
  u: (n: number) => usdText(n, sp), z: (n: number) => zahlText(n, sp), p: (n: number) => prozentText(n, sp),
  d: (d: string) => datumText(d, sp), e: (n: number) => eurText(n, sp), k: (n: number) => zahlText(n, sp, 4),
});
const de = fmt("de");
const en = fmt("en");

export const LJK_STAAT_NAME: Record<LjkStaat, Zweisprachig> = {
  delaware: { de: "Delaware", en: "Delaware" },
  wyoming: { de: "Wyoming", en: "Wyoming" },
  florida: { de: "Florida", en: "Florida" },
  nevada: { de: "Nevada", en: "Nevada" },
  texas: { de: "Texas", en: "Texas" },
  kalifornien: { de: "Kalifornien", en: "California" },
};

/** „2027, 2028 oder 2029“ — die Jahre des ermäßigten ersten Steuerjahrs in Kalifornien, aus den Zahlen gebaut. */
export const CA_ERST = {
  de: `${Z.caErstVon.wert}, ${Z.caErstVon.wert + 1} oder ${Z.caErstBis.wert}`,
  en: `${Z.caErstVon.wert}, ${Z.caErstVon.wert + 1} or ${Z.caErstBis.wert}`,
} as const;

const T = {
  de: {
    gruendung: {
      delaware: "Delaware: Certificate of Formation", wyoming: "Wyoming: Articles of Organization", florida: "Florida: Articles of Organization und Registered Agent",
      nevada: "Nevada: Articles, Initial List und State Business License", texas: "Texas: Certificate of Formation", kalifornien: "Kalifornien: Articles of Organization",
    } satisfies Record<LjkStaat, string>,
    jahr: {
      delaware: "Delaware: Jahressteuer der LLC (Annual Tax)", wyoming: "Wyoming: Annual Report mit License Tax", florida: "Florida: Annual Report",
      nevada: "Nevada: Annual List und State Business License", texas: "Texas: Franchise Tax", kalifornien: "Kalifornien: Jahressteuer (Annual Tax)",
    } satisfies Record<LjkStaat, string>,
    caGebuehr: "Kalifornien: LLC Fee nach Einnahmen",
    caSoi: "Kalifornien: Statement of Information",
    agent: "Registered Agent",
    steuerberater: "US-Steuerberater: Form 5472 mit Form 1120",
    weitere: "Weitere laufende Kosten",
    posten: "Posten",
    jahrKopf: (n: number, j: number) => `Jahr ${n} (${j})`,
    summeUsd: "Summe in US-Dollar",
    summeEur: (k: string) => `Summe in Euro (1 € = ${k} $)`,
    nichtBerechnet: "nicht berechnet",
    mindestens: (s: string) => `mindestens ${s}`,
    jahrHinweis: ["Gründung und erstes Jahr", "In diesem Jahr fällige Staatsgebühren und Registered Agent, dazu die US-Meldung für das Gründungsjahr", "In diesem Jahr fällige Staatsgebühren und Registered Agent, dazu die US-Meldung für das Vorjahr"],
    drei: "Drei Jahre zusammen",
    dreiHinweis: (s: string) => `davon an den Staat ${s}`,
    fiaonLabel: "Zum Vergleich: Jahresbetreuung FIAON Global ab dem zweiten Jahr",
    fiaonWert: (b: string) => `${b} im Jahr`,
    fiaonHinweis: "Auf Wunsch beauftragt. Enthalten sind Staatsgebühr, Registered Agent, US-Geschäftsadresse, US-Telefonnummer und die jährliche US-Meldung (Form 5472); sie verlängert sich nicht von selbst.",
    ampelGruen: (staat: string, j1: number, u: string, e: string) => `Nach Ihren Angaben kostet die LLC in ${staat} im zweiten Jahr (${j1}) ${u} (${e}).`,
    ampelKalifornien: (j0: number, j1: number, u: string, e: string) => `Kalifornien verlangt ${de.u(Z.caSteuer.wert)} im Jahr, auch ohne Umsatz${caErsteSteuer(j0) < Z.caSteuer.wert ? `; für das erste Steuerjahr ${j0} sind es ${de.u(caErsteSteuer(j0))}` : ""}. Nach Ihren Angaben kostet die LLC im zweiten Jahr (${j1}) ${u} (${e}).`,
    ampelKalifornienSpaet: (j0: number, j1: number) => `Gründung ab Oktober: ${j1} sind zwei Jahressteuern fällig, ${de.u(caErsteSteuer(j0))} für ${j0} und ${de.u(Z.caSteuer.wert)} für ${j1}. Ausnahme: Dauert das erste Steuerjahr höchstens fünfzehn Tage und macht die LLC in dieser Zeit kein Geschäft in Kalifornien, entfällt die Steuer für ${j0}.`,
    ampelDezember: (j0: number, s: string, faellig: string) => `Gründung im Dezember: Delaware berechnet die Jahressteuer nicht anteilig. Für ${j0} fallen volle ${s} an, fällig am ${faellig}.`,
    ampelTexas: `Franchise Tax nicht berechnet: Ihr Umsatz liegt über ${de.u(Z.txSchwelle.wert)}. Stimmen Sie die Steuer mit Ihrem Steuerberater ab; die übrigen Kosten stehen unten.`,
    hZuordnung: (j2: number) => `Jeder Betrag steht im Kalenderjahr, in dem er fällig wird. Was für Jahr 3 anfällt, aber erst danach fällig wird, etwa die US-Meldung für ${j2}, steht nicht in der Tabelle.`,
    hIrs: "Gerechnet für eine LLC mit einem Eigentümer außerhalb der USA: Form 5472 mit Form 1120 für jedes Steuerjahr, fällig am 15. April des Folgejahres, mit Form 7004 verlängerbar. Fällt der Tag auf ein Wochenende oder einen Feiertag, gilt der nächste Werktag. Für eine LLC mit mehreren Eigentümern gelten andere Erklärungen.",
    hStaat: {
      delaware: `Delaware berechnet die Jahressteuer nicht anteilig: Für jedes angefangene Steuerjahr fallen ${de.u(Z.deSteuerNeu.wert)} an (Steuerjahr ${Z.deNeuAbJahr.wert - 1}: ${de.u(Z.deSteuerAlt.wert)}), fällig am 1. Juni des Folgejahres. Einen Jahresbericht verlangt Delaware von der LLC nicht. Bei Verzug ${de.u(Z.deVerzug.wert)} Strafe und ${de.p(Z.deVerzugProzent.wert)} je Monat.`,
      wyoming: `Wyoming: Der Annual Report ist am ersten Tag des Monats fällig, in dem die LLC gegründet wurde. Die License Tax beträgt ${de.u(Z.wyMindest.wert)} oder ${de.p(Z.wySatz.wert * 100)} des Vermögens in Wyoming, der höhere Wert. Ohne Bericht löst der Staat die LLC nach sechzig Tagen auf.`,
      florida: `Florida: Der Annual Report kostet ${de.u(Z.flBericht.wert)} Gebühr und ${de.u(Z.flZusatz.wert)} Zusatzgebühr, zusammen ${de.u(flBericht())}. Er ist zwischen 1. Januar und 1. Mai fällig, erstmals im Jahr nach der Gründung; nach dem 1. Mai kommen ${de.u(Z.flZuschlag.wert)} hinzu. Gehört die LLC einer Kapitalgesellschaft, etwa einer GmbH, gibt diese in Florida eine eigene Erklärung ab (Form F-1120), auch wenn sie dort nur die LLC hält; das Honorar dafür ist im Rechner nicht enthalten.`,
      nevada: `Nevada: Mit der Gründung sind Initial List (${de.u(Z.nvListe.wert)}) und State Business License (${de.u(Z.nvLizenz.wert)}) fällig, danach jedes Jahr bis zum Ende des Gründungsmonats Annual List und License, zusammen ${de.u(Z.nvListe.wert + Z.nvLizenz.wert)}. Bei Verzug ${de.u(Z.nvListeVerzug.wert)} und ${de.u(Z.nvLizenzVerzug.wert)}.`,
      texas: `Texas: Bei einem Umsatz bis ${de.u(Z.txSchwelle.wert)} fällt keine Franchise Tax an. Diese Schwelle gilt für die am 15. Mai ${Z.txSchwelleVon.wert} und ${Z.txSchwelleBis.wert} fälligen Berichte; für spätere Berichte nimmt der Rechner dieselbe Schwelle an, bis der Comptroller sie neu festlegt. Die LLC reicht trotzdem jedes Jahr bis zum 15. Mai einen Public Information Report ein; ohne ihn droht der Verlust des Rechts, in Texas Geschäfte zu führen. Fällt der 15. Mai auf ein Wochenende oder einen Feiertag, gilt der nächste Werktag; der Kalender zeigt den gesetzlichen Tag.`,
      kalifornien: `Kalifornien: Die Jahressteuer von ${de.u(Z.caSteuer.wert)} fällt jedes Jahr an, auch ohne Geschäft, bis die LLC gelöscht ist; die erste am fünfzehnten Tag des vierten Monats ab der Eintragung, der Monat der Eintragung zählt mit, danach am 15. April. Beginnt das erste Steuerjahr ${CA_ERST.de}, sind für dieses Jahr ${de.u(Z.caSteuerErst.wert)} fällig. Bei Einnahmen aus Kalifornien von ${de.u(Z.caStufe1.wert)} oder mehr im Steuerjahr kommt die LLC Fee hinzu (${de.u(Z.caGebuehr1.wert)} bis ${de.u(Z.caGebuehr4.wert)}). Auch das kürzere Gründungsjahr ist ein Steuerjahr; die Fee dafür richtet sich nach den Einnahmen dieses Jahres, ist mit der Vorauszahlung oder spätestens mit der Erklärung (Form 568) fällig und steht im Rechner als „nicht berechnet“. Das Statement of Information (${de.u(Z.caSoi.wert)}) ist binnen neunzig Tagen nach der Eintragung fällig, danach alle zwei Jahre.`,
    } satisfies Record<LjkStaat, string>,
    hKalifornienAuswaerts: `Die Jahressteuer gilt auch für eine LLC aus einem anderen Staat, die in Kalifornien Geschäfte macht oder dort registriert ist. Die Erklärung an den Staat (Form 568) erstellt meist derselbe Steuerberater, gegen ein eigenes Honorar.`,
    hKalifornienAndere: `Macht die LLC in Kalifornien Geschäfte oder ist sie dort registriert, verlangt Kalifornien zusätzlich ${de.u(Z.caSteuer.wert)} im Jahr, auch von einer LLC aus einem anderen Staat; für das erste Steuerjahr sind es ${de.u(Z.caSteuerErst.wert)}, wenn es ${CA_ERST.de} beginnt. Wann eine LLC dort als geschäftlich tätig gilt, legt das Franchise Tax Board fest; im Rechner ist das nicht enthalten.`,
    hMarkt: `Registered Agent und US-Steuerberater: Tragen Sie Ihre eigenen Gebühren ein. Veröffentlichte Gebühren mehrerer Anbieter, Stand ${de.d(STAND)}: Registered Agent ${de.u(Z.raMin.wert)} bis ${de.u(Z.raMax.wert)} im Jahr, Form 5472 mit Form 1120 ${de.u(Z.cpaMin.wert)} bis ${de.u(Z.cpaMax.wert)}.`,
    hKurs: (k: string) => `Euro zum Kurs 1 € = ${k} $, auf ganze Euro gerundet. Referenzkurs der EZB vom ${de.d(LJK_KURS_DATUM)}: 1 € = ${de.k(Z.kurs.wert)} $.`,
    hNicht: "Nicht enthalten: Steuern auf den Gewinn in den USA und im Wohnsitzland, Buchhaltung, der Steuerberater im Wohnsitzland sowie Karten- und Bearbeitungsgebühren der Portale. Steuerfragen stimmen Sie mit Ihrem Steuerberater ab.",
    hStand: `Stand der Zahlen: ${de.d(STAND)}, laut Secretary of State und Steuerbehörde des jeweiligen Staats und IRS. Das Ergebnis ist eine Orientierung nach Ihren Angaben; Gebühren und Steuern setzen Staat und IRS fest.`,
    termin: {
      de: (j: number) => `Delaware: Jahressteuer der LLC für ${j}`,
      wy: () => "Wyoming: Annual Report und License Tax",
      fl: () => "Florida: Annual Report, letzter Tag ohne Zuschlag",
      nv: () => "Nevada: Annual List und State Business License",
      // Texas benennt den Bericht nach dem Jahr, in dem er fällig ist (j = Geschäftsjahr, j + 1 = Bericht); unter der
      // Schwelle (Betrag 0) gibt es keinen Steuerbericht, nur den Public Information Report.
      tx: (j: number, b: number | null) => (b === null ? `Texas: Franchise Tax Report ${j + 1} (Geschäftsjahr ${j}) mit Public Information Report` : `Texas: Public Information Report ${j + 1}`),
      "ca-steuer": (j: number) => `Kalifornien: Jahressteuer der LLC für ${j}`,
      "ca-gebuehr": (j: number) => `Kalifornien: LLC Fee, Vorauszahlung für ${j}`,
      "ca-soi": () => "Kalifornien: Statement of Information",
      irs: (j: number) => `IRS: Form 5472 mit Form 1120 für ${j}`,
    } satisfies Record<TerminArt, (j: number, b: number | null) => string>,
    terminText: {
      de: (b: number | null) => `${de.u(b ?? 0)} an die Division of Corporations; bei Verzug ${de.u(Z.deVerzug.wert)} Strafe und ${de.p(Z.deVerzugProzent.wert)} je Monat.`,
      wy: (b: number | null) => `${de.u(b ?? 0)} nach Ihren Angaben; ohne Bericht löst der Staat die LLC nach sechzig Tagen auf.`,
      fl: (b: number | null) => `${de.u(b ?? 0)} bis zum 1. Mai; danach ${de.u(Z.flZuschlag.wert)} Zuschlag.`,
      nv: (b: number | null) => `${de.u(b ?? 0)}; bei Verzug ${de.u(Z.nvListeVerzug.wert)} und ${de.u(Z.nvLizenzVerzug.wert)}.`,
      tx: (b: number | null) => (b === null ? "Steuer nach Ihrem Umsatz nicht berechnet; mit Ihrem Steuerberater abstimmen." : `Keine Steuer bei einem Umsatz bis ${de.u(Z.txSchwelle.wert)}; der Public Information Report ist trotzdem fällig.`),
      "ca-steuer": (b: number | null) => `${de.u(b ?? 0)} an das Franchise Tax Board (Form 3522).`,
      "ca-gebuehr": (b: number | null) => `${de.u(b ?? 0)} nach Ihren Einnahmen aus Kalifornien (Form 3536).`,
      "ca-soi": (b: number | null) => `${de.u(b ?? 0)} beim Secretary of State; ohne Statement ${de.u(Z.caSoiStrafe.wert)} Strafe.`,
      irs: () => `Per Fax oder Post an die IRS, elektronisch nicht möglich. Eine Verlängerung mit Form 7004 spätestens an diesem Tag beantragen. Strafe bei Versäumnis ${de.u(Z.irsStrafe.wert)}.`,
    } satisfies Record<TerminArt, (b: number | null) => string>,
  },
  en: {
    gruendung: {
      delaware: "Delaware: certificate of formation", wyoming: "Wyoming: Articles of Organization", florida: "Florida: Articles of Organization and registered agent",
      nevada: "Nevada: articles, initial list and State Business License", texas: "Texas: certificate of formation", kalifornien: "California: Articles of Organization",
    } satisfies Record<LjkStaat, string>,
    jahr: {
      delaware: "Delaware: LLC annual tax", wyoming: "Wyoming: annual report with License Tax", florida: "Florida: annual report",
      nevada: "Nevada: annual list and State Business License", texas: "Texas: franchise tax", kalifornien: "California: annual tax",
    } satisfies Record<LjkStaat, string>,
    caGebuehr: "California: LLC fee based on income",
    caSoi: "California: Statement of Information",
    agent: "Registered agent",
    steuerberater: "US tax accountant: Form 5472 with Form 1120",
    weitere: "Other running costs",
    posten: "Item",
    jahrKopf: (n: number, j: number) => `Year ${n} (${j})`,
    summeUsd: "Total in US dollars",
    summeEur: (k: string) => `Total in euros (€1 = $${k})`,
    nichtBerechnet: "not calculated",
    mindestens: (s: string) => `at least ${s}`,
    jahrHinweis: ["Formation and first year", "State charges and registered agent falling due this year, plus the US filing for the year of formation", "State charges and registered agent falling due this year, plus the US filing for the previous year"],
    drei: "Three years together",
    dreiHinweis: (s: string) => `of which to the state ${s}`,
    fiaonLabel: "For comparison: FIAON Global annual administration from the second year",
    fiaonWert: (b: string) => `${b} a year`,
    fiaonHinweis: "Optional. It includes the state fee, registered agent, US business address, US telephone number and the annual US filing (Form 5472); it does not renew automatically.",
    ampelGruen: (staat: string, j1: number, u: string, e: string) => `With your details, the LLC in ${staat} costs ${u} (${e}) in the second year (${j1}).`,
    ampelKalifornien: (j0: number, j1: number, u: string, e: string) => `California charges ${en.u(Z.caSteuer.wert)} a year, even without revenue${caErsteSteuer(j0) < Z.caSteuer.wert ? `; for the first tax year, ${j0}, it is ${en.u(caErsteSteuer(j0))}` : ""}. With your details, the LLC costs ${u} (${e}) in the second year (${j1}).`,
    ampelKalifornienSpaet: (j0: number, j1: number) => `Formed in October or later: in ${j1}, two annual tax payments fall due, ${en.u(caErsteSteuer(j0))} for ${j0} and ${en.u(Z.caSteuer.wert)} for ${j1}. One exception: if the first tax year lasts fifteen days or less and the LLC does no business in California during that time, the tax for ${j0} is not due.`,
    ampelDezember: (j0: number, s: string, faellig: string) => `Formed in December: Delaware does not apportion the annual tax. The full ${s} is charged for ${j0}, due on ${faellig}.`,
    ampelTexas: `Franchise tax not calculated: your revenue is above ${en.u(Z.txSchwelle.wert)}. Please agree the tax with your tax accountant; the other costs are shown below.`,
    hZuordnung: (j2: number) => `Each amount appears in the calendar year in which it falls due. Anything incurred for year 3 that falls due later, such as the US filing for ${j2}, is not in the table.`,
    hIrs: "Calculated for an LLC with one owner outside the United States: Form 5472 with Form 1120 for each tax year, due on 15 April of the following year, extendable with Form 7004. If that day falls on a weekend or public holiday, the next business day applies. Other returns apply to an LLC with several owners.",
    hStaat: {
      delaware: `Delaware does not apportion the annual tax: each tax year that has begun costs ${en.u(Z.deSteuerNeu.wert)} (tax year ${Z.deNeuAbJahr.wert - 1}: ${en.u(Z.deSteuerAlt.wert)}), due on 1 June of the following year. Delaware requires no annual report from an LLC. If late, a ${en.u(Z.deVerzug.wert)} penalty plus ${en.p(Z.deVerzugProzent.wert)} a month.`,
      wyoming: `Wyoming: the annual report is due on the first day of the month in which the LLC was formed. The License Tax is ${en.u(Z.wyMindest.wert)} or ${en.p(Z.wySatz.wert * 100)} of the assets in Wyoming, whichever is higher. Without a report, the state dissolves the LLC after sixty days.`,
      florida: `Florida: the annual report costs a ${en.u(Z.flBericht.wert)} fee and a ${en.u(Z.flZusatz.wert)} supplemental fee, together ${en.u(flBericht())}. It is due between 1 January and 1 May, for the first time in the year after formation; after 1 May, ${en.u(Z.flZuschlag.wert)} is added. If the LLC is owned by a corporation, such as a German GmbH, that corporation files its own Florida return (Form F-1120), even if its only activity there is holding the LLC; the fee for this is not included in the calculator.`,
      nevada: `Nevada: the initial list (${en.u(Z.nvListe.wert)}) and State Business License (${en.u(Z.nvLizenz.wert)}) are due on formation, then each year by the end of the month of formation the annual list and licence, together ${en.u(Z.nvListe.wert + Z.nvLizenz.wert)}. If late, ${en.u(Z.nvListeVerzug.wert)} and ${en.u(Z.nvLizenzVerzug.wert)}.`,
      texas: `Texas: no franchise tax is due on revenue at or below ${en.u(Z.txSchwelle.wert)}. This threshold applies to the reports due on 15 May ${Z.txSchwelleVon.wert} and ${Z.txSchwelleBis.wert}; for later reports, the calculator assumes the same threshold until the Comptroller sets a new one. The LLC still files a Public Information Report by 15 May each year; without it, the LLC risks losing its right to transact business in Texas. If 15 May falls on a weekend or public holiday, the next business day applies; the calendar shows the statutory date.`,
      kalifornien: `California: the ${en.u(Z.caSteuer.wert)} annual tax is charged every year, even if the LLC does no business, until it is cancelled; the first by the fifteenth day of the fourth month from the date of filing, counting the month of filing, then on 15 April. If the first tax year begins in ${CA_ERST.en}, the tax for that year is ${en.u(Z.caSteuerErst.wert)}. With California income of ${en.u(Z.caStufe1.wert)} or more in the tax year, the LLC fee is added (${en.u(Z.caGebuehr1.wert)} to ${en.u(Z.caGebuehr4.wert)}). The shorter year of formation is also a tax year; its fee depends on that year’s income, is due with the estimated payment or at the latest with the return (Form 568), and is shown in the calculator as “not calculated”. The Statement of Information (${en.u(Z.caSoi.wert)}) is due within ninety days of filing, then every two years.`,
    } satisfies Record<LjkStaat, string>,
    hKalifornienAuswaerts: `The annual tax also applies to an LLC from another state that does business in California or is registered there. The state return (Form 568) is usually prepared by the same tax accountant for a separate fee.`,
    hKalifornienAndere: `If the LLC does business in California or is registered there, California also charges ${en.u(Z.caSteuer.wert)} a year, even to an LLC from another state; for the first tax year it is ${en.u(Z.caSteuerErst.wert)} if that year begins in ${CA_ERST.en}. When an LLC counts as doing business there is defined by the Franchise Tax Board; this is not included in the calculator.`,
    hMarkt: `Registered agent and US tax accountant: enter your own fees. Published fees of several providers, as at ${en.d(STAND)}: registered agent ${en.u(Z.raMin.wert)} to ${en.u(Z.raMax.wert)} a year, Form 5472 with Form 1120 ${en.u(Z.cpaMin.wert)} to ${en.u(Z.cpaMax.wert)}.`,
    hKurs: (k: string) => `Euros at a rate of €1 = $${k}, rounded to whole euros. ECB reference rate of ${en.d(LJK_KURS_DATUM)}: €1 = $${en.k(Z.kurs.wert)}.`,
    hNicht: "Not included: taxes on profit in the United States and in your country of residence, bookkeeping, the tax accountant in your country of residence, and card and processing charges of the online portals. Please agree tax questions with your tax accountant.",
    hStand: `Figures as at ${en.d(STAND)}, according to the Secretary of State and the tax authority of each state and the IRS. The result is an indication based on your details; fees and taxes are set by the state and the IRS.`,
    termin: {
      de: (j: number) => `Delaware: LLC annual tax for ${j}`,
      wy: () => "Wyoming: annual report and License Tax",
      fl: () => "Florida: annual report, last day without late fee",
      nv: () => "Nevada: annual list and State Business License",
      tx: (j: number, b: number | null) => (b === null ? `Texas: ${j + 1} franchise tax report (accounting year ${j}) with Public Information Report` : `Texas: ${j + 1} Public Information Report`),
      "ca-steuer": (j: number) => `California: LLC annual tax for ${j}`,
      "ca-gebuehr": (j: number) => `California: LLC fee, estimated payment for ${j}`,
      "ca-soi": () => "California: Statement of Information",
      irs: (j: number) => `IRS: Form 5472 with Form 1120 for ${j}`,
    } satisfies Record<TerminArt, (j: number, b: number | null) => string>,
    terminText: {
      de: (b: number | null) => `${en.u(b ?? 0)} to the Division of Corporations; if late, a ${en.u(Z.deVerzug.wert)} penalty plus ${en.p(Z.deVerzugProzent.wert)} a month.`,
      wy: (b: number | null) => `${en.u(b ?? 0)} based on your details; without a report, the state dissolves the LLC after sixty days.`,
      fl: (b: number | null) => `${en.u(b ?? 0)} by 1 May; after that a ${en.u(Z.flZuschlag.wert)} late fee.`,
      nv: (b: number | null) => `${en.u(b ?? 0)}; if late, ${en.u(Z.nvListeVerzug.wert)} and ${en.u(Z.nvLizenzVerzug.wert)}.`,
      tx: (b: number | null) => (b === null ? "Tax based on your revenue not calculated; please agree it with your tax accountant." : `No tax on revenue at or below ${en.u(Z.txSchwelle.wert)}; the Public Information Report is still due.`),
      "ca-steuer": (b: number | null) => `${en.u(b ?? 0)} to the Franchise Tax Board (Form 3522).`,
      "ca-gebuehr": (b: number | null) => `${en.u(b ?? 0)} based on your California income (Form 3536).`,
      "ca-soi": (b: number | null) => `${en.u(b ?? 0)} to the Secretary of State; without the statement, a ${en.u(Z.caSoiStrafe.wert)} penalty.`,
      irs: () => `By fax or post to the IRS; electronic filing is not possible. Request any extension with Form 7004 no later than this day. Penalty if missed: ${en.u(Z.irsStrafe.wert)}.`,
    } satisfies Record<TerminArt, (b: number | null) => string>,
  },
} as const;

// ── Rechnen ─────────────────────────────────────────────────────────────────
/** Die gesäuberte Eingabe des Werkzeugs als Eingabe für kostenJahre. */
const eingabeVon = (e: WerkzeugEingabe): LjkEingabe => ({
  staat: (LJK_STAATEN as readonly string[]).includes(String(e.staat)) ? (e.staat as LjkStaat) : "delaware",
  gruendung: String(e.gruendung), vermoegenWy: Number(e["vermoegen-wy"]), umsatz: Number(e.umsatz),
  agent: Number(e.agent), steuerberater: Number(e.steuerberater), weitere: Number(e.weitere),
});

function rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp]; const f = sp === "en" ? en : de;
  const ein = eingabeVon(e);
  const staat = ein.staat;
  const kurs = Number(e.kurs);
  const k = kostenJahre(ein);
  const jahre = [k.j0, k.j0 + 1, k.j0 + 2];
  const euro = k.summen.map((s) => Math.round(s / kurs));
  const usdSumme = (i: number) => (k.offen[i] ? t.mindestens(f.u(k.summen[i])) : f.u(k.summen[i]));
  const eurSumme = (i: number) => (k.offen[i] ? t.mindestens(f.e(euro[i])) : f.e(euro[i]));
  const label = (key: PostenKey): string => (key === "gruendung" ? t.gruendung[staat] : key === "jahr" ? t.jahr[staat] : key === "ca-gebuehr" ? t.caGebuehr : key === "ca-soi" ? t.caSoi
    : key === "agent" ? t.agent : key === "steuerberater" ? t.steuerberater : t.weitere);
  // „—“ = in diesem Jahr nichts fällig; in Texas steht ab Jahr 2 „0 $“, weil der Bericht trotzdem fällig ist.
  const zelle = (key: PostenKey, n: number | null, i: number): string => (n === null ? t.nichtBerechnet : n === 0 && !(staat === "texas" && key === "jahr" && i > 0) ? "—" : f.u(n));

  const tabellenZeilen = [
    ...k.posten.map((p) => [label(p.key), ...p.betraege.map((n, i) => zelle(p.key, n, i))]),
    [t.summeUsd, usdSumme(0), usdSumme(1), usdSumme(2)],
    [t.summeEur(f.k(kurs)), eurSumme(0), eurSumme(1), eurSumme(2)],
  ];
  const offenGesamt = k.offen.some(Boolean);
  const dreiUsd = cent(k.summen[0] + k.summen[1] + k.summen[2]);
  // Aus der Dollar-Summe gerechnet, nicht aus drei gerundeten Euro-Beträgen.
  const dreiEur = Math.round(dreiUsd / kurs);
  const dreiStaat = cent(k.staatSummen[0] + k.staatSummen[1] + k.staatSummen[2]);
  // Der Vergleich mit der Jahresbetreuung nur, wo die Staatsgebühr der feste Betrag ist: in Wyoming nur beim Mindestbetrag
  // der License Tax (bei Vermögen dort steigt die Steuer, und das Ergebnis wäre sonst eine Zusage für jede Höhe).
  const fiaonVergleich = LJK_FIAON_STAATEN.includes(staat) && (staat !== "wyoming" || wySteuer(ein.vermoegenWy) === Z.wyMindest.wert);
  const zeilen: NonNullable<WerkzeugErgebnis["zeilen"]> = [
    ...[0, 1, 2].map((i) => ({ label: t.jahrKopf(i + 1, jahre[i]), wert: `${usdSumme(i)} · ${eurSumme(i)}`, hinweis: t.jahrHinweis[i] })),
    { label: t.drei, wert: offenGesamt ? `${t.mindestens(f.u(dreiUsd))} · ${t.mindestens(f.e(dreiEur))}` : `${f.u(dreiUsd)} · ${f.e(dreiEur)}`, hinweis: t.dreiHinweis(f.u(dreiStaat)), haupt: true },
    ...(fiaonVergleich ? [{ label: t.fiaonLabel, wert: t.fiaonWert(verkaufEur(VERKAUF_PREISE.jahresCents, sp)), hinweis: t.fiaonHinweis }] : []),
  ];

  // Einschätzung: zuerst „nicht berechnet“, dann der Zeitpunkt der Gründung, dann Kalifornien, sonst Grün.
  // Genannt wird ausdrücklich das zweite Jahr — das dritte kann abweichen (Delaware 300 → 400 $, Kalifornien SOI).
  const monat = Number(ein.gruendung.slice(5, 7));
  const s1 = f.u(k.summen[1]); const e1 = f.e(euro[1]); const j1 = k.j0 + 1;
  const ampel: WerkzeugErgebnis["ampel"] = staat === "texas" && offenGesamt ? { stufe: "rot", text: t.ampelTexas }
    : staat === "delaware" && monat === 12 ? { stufe: "gelb", text: t.ampelDezember(k.j0, f.u(llcSteuer(k.j0)), f.d(iso(k.j0 + 1, Z.deMonat.wert, Z.deTag.wert))) }
    : staat === "kalifornien" && monat >= 10 ? { stufe: "gelb", text: t.ampelKalifornienSpaet(k.j0, k.j0 + 1) }
    : staat === "kalifornien" ? { stufe: "gelb", text: t.ampelKalifornien(k.j0, j1, s1, e1) }
    : { stufe: "gruen", text: t.ampelGruen(LJK_STAAT_NAME[staat][sp], j1, s1, e1) };

  return {
    ampel,
    zeilen,
    tabelle: { kopf: [t.posten, ...jahre.map((j, i) => t.jahrKopf(i + 1, j))], zeilen: tabellenZeilen, hervor: tabellenZeilen.length - 1 },
    hinweise: [
      t.hZuordnung(k.j0 + 2),
      t.hStaat[staat],
      staat === "kalifornien" ? t.hKalifornienAuswaerts : t.hKalifornienAndere,
      t.hIrs,
      t.hMarkt,
      t.hKurs(f.k(kurs)),
      t.hNicht,
      t.hStand,
    ],
    termine: k.termine.map((x) => ({ titel: t.termin[x.art](x.steuerjahr, x.betrag), datum: x.datum, text: t.terminText[x.art](x.betrag), schluessel: x.schluessel })),
  };
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
const nurWyoming = { feld: "staat", ist: ["wyoming"] };
const nurTexasKalifornien = { feld: "staat", ist: ["texas", "kalifornien"] };

export const WERKZEUG = definiereWerkzeug({
  key: "llc-jahreskosten",
  felder: [
    { key: "staat", typ: "auswahl", label: { de: "Bundesstaat der LLC", en: "State of the LLC" },
      hilfe: { de: "Der Staat, in dem die LLC gegründet ist. FIAON Global gründet in Delaware, Florida oder Wyoming; Nevada, Texas und Kalifornien stehen zum Vergleich da.", en: "The state in which the LLC is formed. FIAON Global forms companies in Delaware, Florida or Wyoming; Nevada, Texas and California are shown for comparison." },
      optionen: LJK_STAATEN.map((s) => ({ key: s, label: LJK_STAAT_NAME[s] })) },
    { key: "gruendung", typ: "datum", min: "2025-01-01", max: "2027-12-31", label: { de: "Tag der Gründung (Eintragung beim Staat)", en: "Date of formation (filing with the state)" },
      hilfe: { de: "Jahr 1 ist das Kalenderjahr der Gründung. Daraus folgen die Fälligkeiten, etwa im Gründungsmonat oder am 15. April.", en: "Year 1 is the calendar year of formation. The due dates follow from it, for example in the month of formation or on 15 April." } },
    { key: "vermoegen-wy", typ: "zahl", min: 0, max: 1_000_000_000, schritt: 1, waehrung: "USD", zeigeWenn: nurWyoming,
      label: { de: "Vermögen der LLC in Wyoming", en: "LLC assets located in Wyoming" },
      hilfe: {
        de: `Nur Vermögen, das in Wyoming liegt und dort eingesetzt wird; ohne Büro oder Lager dort meist ${de.u(0)}. Die License Tax beträgt ${de.u(Z.wyMindest.wert)} oder ${de.p(Z.wySatz.wert * 100)} davon, der höhere Wert.`,
        en: `Only assets located and employed in Wyoming; usually ${en.u(0)} without an office or stock there. The License Tax is ${en.u(Z.wyMindest.wert)} or ${en.p(Z.wySatz.wert * 100)} of these assets, whichever is higher.`,
      } },
    { key: "umsatz", typ: "zahl", min: 0, max: 100_000_000, schritt: 1, waehrung: "USD", zeigeWenn: nurTexasKalifornien,
      label: { de: "Umsatz im Jahr (Texas und Kalifornien)", en: "Annual revenue (Texas and California)" },
      hilfe: {
        de: `Texas: Gesamtumsatz (total revenue); bis ${de.u(Z.txSchwelle.wert)} keine Franchise Tax. Kalifornien: Einnahmen aus Kalifornien (total California income); bei ${de.u(Z.caStufe1.wert)} oder mehr eine LLC Fee.`,
        en: `Texas: total revenue; no franchise tax at or below ${en.u(Z.txSchwelle.wert)}. California: total California income; an LLC fee applies at ${en.u(Z.caStufe1.wert)} or more.`,
      } },
    { key: "agent", typ: "zahl", min: 0, max: 5_000, schritt: 1, waehrung: "USD",
      label: { de: "Registered Agent: Gebühr im Jahr", en: "Registered agent: annual fee" },
      hilfe: {
        de: `Veröffentlichte Gebühren mehrerer Anbieter, Stand ${de.d(STAND)}: ${de.u(Z.raMin.wert)} bis ${de.u(Z.raMax.wert)} im Jahr, im ersten Jahr teils ${de.u(Z.raErstesJahr.wert)}.`,
        en: `Published fees of several providers, as at ${en.d(STAND)}: ${en.u(Z.raMin.wert)} to ${en.u(Z.raMax.wert)} a year, in the first year sometimes ${en.u(Z.raErstesJahr.wert)}.`,
      } },
    { key: "steuerberater", typ: "zahl", min: 0, max: 20_000, schritt: 1, waehrung: "USD",
      label: { de: "US-Steuerberater: Form 5472 mit Form 1120 im Jahr", en: "US tax accountant: Form 5472 with Form 1120 per year" },
      hilfe: {
        de: `Veröffentlichte Gebühren (Fest- oder Einstiegsgebühren) für eine LLC mit einem Eigentümer, laufendes Jahr, Stand ${de.d(STAND)}: ${de.u(Z.cpaMin.wert)} bis ${de.u(Z.cpaMax.wert)}. Versäumte Jahre und Erklärungen an den Staat sind darin nicht enthalten.`,
        en: `Published fees (flat or starting fees) for a single-owner LLC, current year, as at ${en.d(STAND)}: ${en.u(Z.cpaMin.wert)} to ${en.u(Z.cpaMax.wert)}. Missed years and state returns are not included in these fees.`,
      } },
    { key: "weitere", typ: "zahl", min: 0, max: 100_000, schritt: 1, waehrung: "USD",
      label: { de: "Weitere laufende Kosten im Jahr", en: "Other running costs per year" },
      hilfe: { de: `Zum Beispiel US-Geschäftsadresse, Telefonnummer oder Buchhaltung; ${de.u(0)}, wenn keine anfallen.`, en: `For example a US business address, telephone number or bookkeeping; ${en.u(0)} if none.` } },
    { key: "kurs", typ: "zahl", min: 0.5, max: 2, schritt: 0.0001, einheit: { de: "US-Dollar je Euro", en: "US dollars per euro" },
      label: { de: "Wechselkurs", en: "Exchange rate" },
      hilfe: {
        de: `Referenzkurs der EZB vom ${de.d(LJK_KURS_DATUM)}: 1 € = ${de.k(Z.kurs.wert)} $. Mit einem anderen Kurs rechnen Sie, indem Sie ihn hier eintragen.`,
        en: `ECB reference rate of ${en.d(LJK_KURS_DATUM)}: €1 = $${en.k(Z.kurs.wert)}. To use a different rate, enter it here.`,
      } },
  ],
  // Das Beispiel, das Google liest: Delaware-LLC, gegründet im Januar 2027, Registered Agent und Steuerberater innerhalb der
  // veröffentlichten Gebühren, Kurs = EZB-Referenzkurs.
  vorgabe: { staat: "delaware", gruendung: "2027-01-15", "vermoegen-wy": 0, umsatz: 100_000, agent: 150, steuerberater: 500, weitere: 0, kurs: Z.kurs.wert },
  // Zusammen erreichen Vorgabe und Beispiele jeden Textzweig von rechne — sonst sähen die Wortwände ihn nie.
  beispiele: [
    // Delaware, Gründung im Dezember 2025: Steuerjahr 2025 300 $, 2026 400 $; Einschätzung gelb.
    { staat: "delaware", gruendung: "2025-12-01", agent: 49, steuerberater: 300, weitere: 0, kurs: 1.0963 },
    // Delaware, Gründung Mitte 2026, mit weiteren Kosten.
    { staat: "delaware", gruendung: "2026-06-30", agent: 199, steuerberater: 599, weitere: 600, kurs: 1.1 },
    // Wyoming ohne Vermögen dort: 60 $.
    { staat: "wyoming", gruendung: "2026-03-10", "vermoegen-wy": 0, agent: 159, steuerberater: 425, weitere: 240, kurs: 1.0963 },
    // Wyoming mit 1 Mio. $ Vermögen dort: 200 $.
    { staat: "wyoming", gruendung: "2027-01-15", "vermoegen-wy": 1_000_000, agent: 150, steuerberater: 500, weitere: 0, kurs: 1.0963 },
    // Florida, Gründung im Dezember 2026: erster Annual Report schon 2027.
    { staat: "florida", gruendung: "2026-12-15", agent: 150, steuerberater: 500, weitere: 0, kurs: 1.0963 },
    // Florida, Gründung im Mai 2027.
    { staat: "florida", gruendung: "2027-05-20", agent: 99, steuerberater: 300, weitere: 120, kurs: 1.05 },
    // Nevada, Gründung am 28. Februar 2026: Fälligkeit am Monatsende, 2028 am 29. Februar.
    { staat: "nevada", gruendung: "2026-02-28", agent: 150, steuerberater: 500, weitere: 0, kurs: 1.0963 },
    // Texas unter der Schwelle (100.000 $) und genau auf der Schwelle (2.650.000 $): keine Steuer.
    { staat: "texas", gruendung: "2026-04-01", umsatz: 100_000, agent: 150, steuerberater: 500, weitere: 0, kurs: 1.0963 },
    { staat: "texas", gruendung: "2027-07-01", umsatz: 2_650_000, agent: 150, steuerberater: 500, weitere: 0, kurs: 1.0963 },
    // Texas über der Schwelle: Franchise Tax nicht berechnet, Einschätzung rot.
    { staat: "texas", gruendung: "2026-09-15", umsatz: 3_000_000, agent: 150, steuerberater: 500, weitere: 1_000, kurs: 1.0963 },
    // Kalifornien, Gründung im Februar 2027, ohne LLC Fee: erstes Steuerjahr 400 $ (Senate Bill 122).
    { staat: "kalifornien", gruendung: "2027-02-01", umsatz: 100_000, agent: 150, steuerberater: 500, weitere: 0, kurs: 1.0963 },
    // Kalifornien, Gründung im November 2026: zwei Jahressteuern 2027, LLC Fee 2.500 $.
    { staat: "kalifornien", gruendung: "2026-11-20", umsatz: 600_000, agent: 150, steuerberater: 800, weitere: 0, kurs: 1.0963 },
    // Kalifornien, Gründung im Februar 2026: erstes Steuerjahr noch 800 $.
    { staat: "kalifornien", gruendung: "2026-02-01", umsatz: 100_000, agent: 150, steuerberater: 500, weitere: 0, kurs: 1.0963 },
    // Kalifornien, Gründung im November 2027: 2028 sind 400 $ für 2027 und 800 $ für 2028 fällig.
    { staat: "kalifornien", gruendung: "2027-11-15", umsatz: 100_000, agent: 150, steuerberater: 500, weitere: 0, kurs: 1.0963 },
    // Kalifornien, Höchststufe der LLC Fee (5 Mio. $ → 11.790 $), Statement of Information im Folgejahr fällig.
    { staat: "kalifornien", gruendung: "2025-10-10", umsatz: 5_000_000, agent: 199, steuerberater: 1_500, weitere: 5_000, kurs: 1.2 },
    // Ränder: alles 0 $, Kurs an der unteren Grenze; Höchstwerte.
    { staat: "florida", gruendung: "2025-01-01", agent: 0, steuerberater: 0, weitere: 0, kurs: 0.5 },
    { staat: "wyoming", gruendung: "2027-12-31", "vermoegen-wy": 1_000_000_000, agent: 5_000, steuerberater: 20_000, weitere: 100_000, kurs: 2 },
    // Fremde Eingabe: alles außerhalb der Grenzen → gesäubert.
    { staat: "new-mexico", gruendung: "2030-02-30", "vermoegen-wy": -5, umsatz: "viel", agent: Number.NaN, steuerberater: Infinity, weitere: -1, kurs: 9 },
  ],
  rechne,
  zahlen: Z,
  quellen: Object.values(Q),
  // Amtliche Rechenbeispiele und Regeln — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    { name: "FTB: Eintragung am 18. Juni 2020 → erste Jahressteuer am 15. September 2020", pruefe: () => (caErsteFaelligkeit("2020-06-18") === "2020-09-15" ? null : caErsteFaelligkeit("2020-06-18")) },
    { name: "FTB: Eintragung im Oktober, November, Dezember → erste Jahressteuer im Januar, Februar, März des Folgejahres", pruefe: () => { const r = ["2026-10-01", "2026-11-30", "2026-12-31"].map(caErsteFaelligkeit).join(); return r === "2027-01-15,2027-02-15,2027-03-15" ? null : r; } },
    { name: "FTB: LLC Fee 249.999 → 0 $, 250.000 → 900 $, 499.999 → 900 $, 500.000 → 2.500 $, 1 Mio. → 6.000 $, 4.999.999 → 6.000 $, 5 Mio. → 11.790 $", pruefe: () => { const r = [249_999, 250_000, 499_999, 500_000, 1_000_000, 4_999_999, 5_000_000].map(caGebuehr).join(); return r === "0,900,900,2500,6000,6000,11790" ? null : r; } },
    { name: "Wyoming-FAQ: gegründet am 15. Januar → Annual Report am 1. Januar", pruefe: () => (wyFaelligkeit("2027-01-15", 1) === "2028-01-01" ? null : wyFaelligkeit("2027-01-15", 1)) },
    { name: "Wyoming: 60 $ oder 0,0002 je Dollar, der höhere Wert (0 → 60, 300.000 → 60, 400.000 → 80, 1 Mio. → 200)", pruefe: () => { const r = [0, 300_000, 400_000, 1_000_000].map(wySteuer).join(); return r === "60,60,80,200" ? null : r; } },
    { name: "Florida: Gründung 100 $ + 25 $ = 125 $, Annual Report 50 $ + 88,75 $ = 138,75 $", pruefe: () => (Z.flArticles.wert + Z.flAgent.wert === 125 && flBericht() === 138.75 ? null : `${Z.flArticles.wert + Z.flAgent.wert} / ${flBericht()}`) },
    { name: "Nevada: Gründung 75 + 150 + 200 = 425 $, jährlich 150 + 200 = 350 $; Monatsende, 2028 am 29. Februar", pruefe: () => { const k = kostenJahre({ staat: "nevada", gruendung: "2026-02-28", vermoegenWy: 0, umsatz: 0, agent: 0, steuerberater: 0, weitere: 0 }); const f = nvFaelligkeit("2026-02-28", 2); return k.staatSummen.join() === "425,350,350" && f === "2028-02-29" ? null : `${k.staatSummen.join()} / ${f}`; } },
    { name: "Delaware (House Bill 400): Steuerjahr 2025 → 300 $, 2026 → 400 $; gegründet 2025 → 300 $ in 2026, 400 $ in 2027", pruefe: () => { const k = kostenJahre({ staat: "delaware", gruendung: "2025-03-01", vermoegenWy: 0, umsatz: 0, agent: 0, steuerberater: 0, weitere: 0 }); return k.staatSummen.join() === "110,300,400" ? null : k.staatSummen.join(); } },
    { name: "Texas Comptroller: steuerpflichtig seit 2026 → erster Bericht am 15. Mai 2027; Umsatz auf der Schwelle → keine Steuer", pruefe: () => { const k = kostenJahre({ staat: "texas", gruendung: "2026-04-01", vermoegenWy: 0, umsatz: 2_650_000, agent: 0, steuerberater: 0, weitere: 0 }); return txErsterBericht(2026) === "2027-05-15" && k.staatSummen.join() === "300,0,0" && !k.offen.some(Boolean) ? null : `${txErsterBericht(2026)} / ${k.staatSummen.join()}`; } },
    {
      name: "Texas Comptroller (FAQ): steuerpflichtig seit 2025 → Bericht 2026, fällig am 15. Mai 2026; unter der Schwelle nur der Public Information Report",
      pruefe: () => {
        const titel = (umsatz: number) => { const x = WERKZEUG.rechne({ ...WERKZEUG.vorgabe, staat: "texas", gruendung: "2025-06-01", umsatz }, "de").termine?.find((m) => m.schluessel === "tx-1"); return `${x?.datum} ${x?.titel}`; };
        const r = `${titel(3_000_000)} | ${titel(100_000)}`;
        return r === "2026-05-15 Texas: Franchise Tax Report 2026 (Geschäftsjahr 2025) mit Public Information Report | 2026-05-15 Texas: Public Information Report 2026" ? null : r;
      },
    },
    {
      name: "Senate Bill 122: erstes Steuerjahr 2026 → 800 $, 2027 bis 2029 → 400 $, 2030 → 800 $; Gründung Februar 2027 → 400/800/800, November 2027 → 0/1.200/800, November 2026 → 0/1.600/800",
      pruefe: () => {
        const jahr = (gruendung: string) => kostenJahre({ staat: "kalifornien", gruendung, vermoegenWy: 0, umsatz: 0, agent: 0, steuerberater: 0, weitere: 0 }).posten.find((x) => x.key === "jahr")!.betraege.join("/");
        const r = [[2026, 2027, 2028, 2029, 2030].map(caErsteSteuer).join(), jahr("2027-02-01"), jahr("2027-11-15"), jahr("2026-11-20")].join(" | ");
        return r === "800,400,400,400,800 | 400/800/800 | 0/1200/800 | 0/1600/800" ? null : r;
      },
    },
    { name: "FTB: LLC Fee auch im kürzeren Gründungsjahr (Einnahmen unbekannt → Jahr 1 „nicht berechnet“), danach je Steuerjahr", pruefe: () => { const k = kostenJahre({ staat: "kalifornien", gruendung: "2027-02-01", vermoegenWy: 0, umsatz: 600_000, agent: 0, steuerberater: 0, weitere: 0 }); const p = k.posten.find((x) => x.key === "ca-gebuehr"); return p && p.betraege.join() === ",2500,2500" && k.offen.join() === "true,false,false" ? null : `${p?.betraege.join()} / ${k.offen.join()}`; } },
    { name: "IRS (Instructions for Form 1120): Steuerjahr 2027 → 15. April 2028", pruefe: () => (irsFaelligkeit(2027) === "2028-04-15" ? null : irsFaelligkeit(2027)) },
    {
      name: "Vorgabe Delaware 2027: 260 $ / 1.050 $ / 1.050 $; Euro zum EZB-Kurs 1,0963: 237 € / 958 € / 958 €",
      pruefe: () => {
        const r = WERKZEUG.rechne(WERKZEUG.vorgabe, "de");
        const w = (r.zeilen ?? []).slice(0, 3).map((z) => z.wert).join(" | ");
        return w === "260 $ · 237 € | 1.050 $ · 958 € | 1.050 $ · 958 €" ? null : w;
      },
    },
  ],
});
