// ═══════════════════════════════════════════════════════════════════════════
// GUIDE FG · 78 — “US STATES IN 2027: WHAT CHANGES” (E-698, 01.01.2027)
// Englische Schwester von e698/us-bundesstaaten-2027.ts: gleicher Aufbau, gleiche Zahlen, gleiche Quellen, neu geschrieben in britischem
// Englisch. Herkunft der Belege, Rechenweg und Abgrenzung stehen im deutschen Kopf.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { satz } from "../../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../../ein-produkt";
import { QUELLEN_STAATEN_EN, STAAT_EN } from "../../fakten-en";

const S = "2027-01-01";
const P = EIN_PRODUKT.en;
const FL = STAAT_EN.florida;
const WY = STAAT_EN.wyoming;
const DL = STAAT_EN.delaware;

const QUELLEN: Record<string, GlobalQuelle> = {
  ca: { titel: "California Franchise Tax Board: Tax News, August 2026", url: "https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/08.html" },
  mo: { titel: "Missouri Revised Statutes § 347.179: fees", url: "https://revisor.mo.gov/main/OneSection.aspx?section=347.179" },
  moZuschlag: { titel: "Missouri Revised Statutes § 347.740: surcharge until 31 December 2026", url: "https://revisor.mo.gov/main/OneSection.aspx?section=347.740" },
  paBericht: { titel: "Pennsylvania Department of State: Annual Reports", url: "https://www.pa.gov/agencies/dos/programs/business/types-of-filings-and-registrations/annual-reports" },
  paGesetz: { titel: "Pennsylvania General Assembly: 15 Pa.C.S. §§ 381 to 383, dissolution for a missing annual report", url: "https://www.palegis.us/statutes/consolidated/view-statute?txtType=HTM&ttl=15&div=0&chpt=3" },
  paSteuer: { titel: "Pennsylvania Department of Revenue: Corporate Net Income Tax", url: "https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/corporation-taxes/corporate-net-income-tax" },
  sd: { titel: "South Dakota Codified Laws § 59-11-25: due date of the annual report", url: "https://sdlegislature.gov/Statutes/59-11-25" },
  co: { titel: "Colorado Department of Revenue: DR 1098 (2027), withholding tables", url: "https://tax.colorado.gov/sites/default/files/2026-11/DR_1098_2027.pdf" },
  coKpmg: { titel: "KPMG: Colorado, new income tax rates for 2027 (14 December 2026)", url: "https://kpmg.com/kpmg-us/content/dam/kpmg/pdf/2026/twist-121426-colorado.pdf" },
  neSteuer: { titel: "Governor of Nebraska: income tax cuts effective January", url: "https://governor.nebraska.gov/gov-pillens-historic-income-tax-cuts-effective-january" },
  neBericht: { titel: "Nebraska Secretary of State: annual and biennial reports", url: "https://sos.nebraska.gov/business-services/annualbiennial-reporting" },
  ar: { titel: "Arkansas Senate: tax cut from 2027", url: "https://senate.arkansas.gov/?p=12542" },
  wa: { titel: "Washington Department of Revenue: B&O tax classifications and rates", url: "https://dor.wa.gov/taxes-rates/business-occupation-tax/business-occupation-tax-classifications" },
  ia: { titel: "Iowa Code § 489.212: biennial report", url: "https://www.legis.iowa.gov/docs/code/489.212.pdf" },
  mt: { titel: "Montana Secretary of State: 2027 annual report without a fee, warning about letters", url: "https://content.govdelivery.com/accounts/MTSOS/bulletins/42cf2e3" },
  tx: { titel: "Texas Comptroller: franchise tax", url: "https://comptroller.texas.gov/taxes/franchise/" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/us-state-changes-2027",
  sprache: "en",
  schwester: "/business/wissen/us-bundesstaaten-2027",
  art: "wissen",
  seo: {
    titel: "US states in 2027: what changes for LLCs — FIAON Global",
    beschreibung: "New fees, deadlines and tax rates for LLCs in the US states from 2027, set out as before and after, with a worked example and official sources.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 78",
  auge: "Knowledge · US states",
  h1: "US states in 2027.",
  h1b: "What changes for LLCs.",
  lead: "At the turn of the year several US states changed fees, deadlines and tax rates. We checked the details against the official pages on 1 January 2027 and set old beside new. At the end you will find our view on whether you should change state because of it.",
  ziffern: [
    { wert: "9", label: "states with verified changes are in the overview" },
    { wert: DL.jahr, label: "is the Delaware annual tax for the first time, due on 1 June 2027" },
    { wert: "$45", label: "is the cost of online registration in Missouri, five dollars less than in 2026" },
  ],
  blick: [
    ["Higher", "Delaware for the annual tax, Colorado for high profits, Washington for receipts"],
    ["Lower", "Missouri, California in the first year, Nebraska, Pennsylvania, Arkansas"],
    ["Stricter", "Pennsylvania can dissolve LLCs without an annual report, starting with the 2027 report"],
    ["More flexible", "South Dakota lets you choose the deadline for the annual report"],
    ["Unchanged", `Florida at ${FL.gruendung} for registration, Wyoming at ${WY.gruendung}, Texas on the turnover threshold`],
  ],
  kurz: "For a small LLC little changes in 2027, and the amounts are mostly in double figures. Four points are noticeable: on 1 June Delaware asks for $400 rather than $300 for the first time. California halves the annual tax in the first year to $400. Pennsylvania can dissolve companies whose report is missing. Colorado taxes profits above $500,000 much more heavily. Changing state because of this is almost never worthwhile.",
  bloecke: [
    {
      typ: "tabelle", id: "gebuehren", h2: "Fees and rules at the register",
      lead: "These changes affect every LLC in the state concerned, including one without profit.",
      kopf: ["State", "Before", "Now"],
      zeilen: [
        ["Delaware", "$300 annual tax, last paid on 1 June 2026 for 2025", `${DL.jahr} annual tax, first due on 1 June 2027 for 2026`],
        ["California", "$800 annual tax from the very first year", "$400 in the first year if the first tax year begins in 2027, 2028 or 2029; $800 after that"],
        ["Missouri", "Registration $50 online, $105 on paper", "$45 online, $100 on paper; the $5 surcharge expired at the end of 2026"],
        ["Pennsylvania", "A missing annual report did not lead to dissolution", "Six months after the deadline the department may open proceedings, and its letter leaves 60 days; starting with the 2027 report"],
        ["South Dakota", "Annual report in the month of formation", "You choose: month of formation or 31 January"],
      ],
      fuss: ["As at 1 January 2027. The overview is a selection; you will find other states on our state pages."],
    },
    {
      typ: "tabelle", id: "steuern", h2: "Tax rates",
      lead: "These rates matter if your company actually does business in the state concerned. Registration alone does not usually trigger them.",
      kopf: ["State", "2026", "2027"],
      zeilen: [
        ["Arkansas, corporations", "4.3% at most", "4.1% at most"],
        ["Colorado, individuals and corporations", "Flat 4.4%", "Six brackets from 3.7% to 8.4%"],
        ["Nebraska, individuals and corporations", "4.55% at most", "3.99% at most"],
        ["Pennsylvania, corporations", "7.49%", "6.99%"],
        ["Washington, tax on retail receipts", "0.471%", "0.5%"],
      ],
      fuss: [
        "According to KPMG, a legal challenge to the new brackets in Colorado is under way (as at 14 December 2026). Plan with the new rates and check them again before you file your return.",
        "For an LLC that has not elected otherwise, the rate for individuals applies, because its profit is taxed at the level of the owner.",
      ],
    },
    {
      typ: "tabelle", id: "colorado", h2: "An example with figures: Colorado",
      lead: "Colorado is the biggest change of the year. The table applies the new brackets to three levels of profit. These are worked examples before deductions and credits.",
      kopf: ["Taxable profit", "Tax in 2026", "Tax in 2027", "Difference"],
      zeilen: [
        ["$80,000", "$3,520", "$3,235", "$285 less"],
        ["$500,000", "$22,000", "$21,675", "$325 less"],
        ["$1,000,000", "$44,000", "$59,925", "$15,925 more"],
      ],
      fuss: ["The tipping point is a profit of around $511,000. Below it you pay less in 2027 than in 2026, above it more."],
    },
    {
      typ: "tabelle", id: "termine", h2: "Register dates in 2027",
      lead: "In Nebraska and Iowa a report is due only in odd-numbered years. If you last filed in 2025, it is your turn again now.",
      kopf: ["Date in 2027", "State", "What is due"],
      zeilen: [
        ["1 April", "Iowa", "Biennial report, open since 1 January"],
        ["1 April", "Nebraska", "Biennial report, $25 online, $30 on paper"],
        ["15 April", "Montana", "Annual report without a fee, $35 after that"],
        ["30 April", "Florida", `Annual report at ${FL.jahr}; the deadline is Saturday 1 May`],
        ["17 May", "Texas", "Franchise tax report; 15 May is a Saturday"],
        ["1 June", "Delaware", `Annual tax: ${DL.jahr}`],
        ["30 September", "Pennsylvania", "Annual report, $7"],
      ],
      fuss: [
        "Montana warns of private letters asking for $150 for the report that costs nothing. File only through the state's own website.",
        `In Wyoming the date follows the month of formation, and the fee is ${WY.jahr}.`,
      ],
    },
    {
      typ: "text", id: "texas", h2: "What has stayed the same",
      absaetze: [
        "In Texas, franchise tax again only applies above annual turnover of $2,650,000 in 2027. The rate is 0.375% of the margin in trade and 0.75% in all other sectors.",
        `Florida still charges ${FL.gruendung} for registration including the registered agent and ${FL.jahr} for the annual report. In Wyoming it remains ${WY.gruendung} and ${WY.jahr}.`,
      ],
    },
    {
      typ: "text", id: "meinung", h2: "Should you change state because of this?",
      absaetze: [
        "No. Moving the company costs more than a change in fees will bring you. You need new documents, have to adapt the account and contracts, and deregister in the old state. A hundred dollars more annual tax in Delaware is no reason for that.",
        "The tax rate is easily misleading too. Tax is due where work is done, goods are stored or sales are made. An LLC from Wyoming with a warehouse in Colorado pays in Colorado.",
        "Choose the state by your business: by your customers, by your location, and by whether you want to bring in investors. The fee comes at the end of the list.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        "We form companies in Delaware, Florida and Wyoming and check beforehand which of the three states suits your plan. After formation we keep your company's compliance calendar. If a state changes a fee or deadline, the new figure is in there before payment is due.",
        "The first year includes the annual report to the state and the state fee for it. You begin with the assessment on our website and see your fee there.",
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you should know",
      punkte: [
        "The amounts are state fees and tax rates. Registered agent, bookkeeping and tax adviser come on top. States can change their figures in the course of the year.",
        satz("S10", "en"),
        satz("S8", "en"),
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Finding the right state",
      eintraege: [
        { pfad: "/en/business/us-states", tag: "All states" },
        { pfad: "/en/business/knowledge/choosing-a-state", tag: "Choice" },
        { pfad: "/en/business/knowledge/us-state-fees-deadlines-2027", tag: "Data" },
        { pfad: "/en/business/knowledge/delaware-franchise-tax", tag: "Delaware" },
      ],
    },
  ],
  fragen: [
    { f: "How much is the annual tax for an LLC in Delaware in 2027?", a: `${DL.jahr}, due on 1 June 2027. The payment is for the year 2026. Until tax year 2025 it was $300. Anyone who pays late owes a further $200 and a monthly surcharge.` },
    { f: "What changes for new LLCs in California in 2027?", a: "The annual tax in the first tax year falls from $800 to $400. This applies to LLCs whose first tax year begins in 2027, 2028 or 2029 and which are not taxed as a corporation. From the second year, $800 is due again." },
    { f: "How high is the tax in Colorado from 2027?", a: "Six brackets replace the flat 4.4%: 3.7% on the first $25,000, 4.2% to $100,000, 4.4% to $500,000, 7.4% to $750,000, 7.9% to $1 million and 8.4% above that. Each bracket applies only to the part of the profit that falls into it." },
    { f: "Which states ask for a report in 2027 although none was due in 2026?", a: "Nebraska and Iowa. Both require it from LLCs only in odd-numbered years, in each case by 1 April. In Nebraska the report counts as delinquent from 16 June, after which dissolution follows." },
    { f: "What does it cost to form an LLC in Missouri in 2027?", a: "$45 online and $100 on paper. By law the $5 surcharge was limited to 31 December 2026. Missouri does not ask LLCs for an annual report, but a registered agent in the state is still required." },
    { f: "What happens if I forget the annual report in Pennsylvania?", a: "For the 2027 report, the deadline for LLCs is 30 September 2027. If it is still missing six months later, the department may open proceedings. It writes to the company first, and that letter leaves 60 days to file the report. Only then is the LLC dissolved and its name becomes available. It can be reinstated later, online for $35 plus $15 for each missing report. The report itself costs $7." },
    { f: "Do the tax rates concern me if I live in Germany?", a: "Only if your company is actually active in that state, for example with a warehouse, an office or staff. Registration alone does not usually trigger the state's income tax. In Germany your profit remains taxable if you live there." },
    { f: "In which states does FIAON Global form companies?", a: "In Delaware, Florida and Wyoming. We settle which state suits you in the assessment, based on your plan. If you become active in another state, registration there as an out-of-state company is added." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/us-state-fees-deadlines-2027", "/en/business/knowledge/choosing-a-state", "/en/business/knowledge/us-llc-deadlines", "/en/business/knowledge/us-company-roadmap"],
  quellen: [
    QUELLEN_STAATEN_EN.delaware[1],
    QUELLEN_STAATEN_EN.delaware[2],
    QUELLEN_STAATEN_EN.florida[1],
    QUELLEN_STAATEN_EN.wyoming[0],
    QUELLEN.ca,
    QUELLEN.mo,
    QUELLEN.moZuschlag,
    QUELLEN.paBericht,
    QUELLEN.paGesetz,
    QUELLEN.paSteuer,
    QUELLEN.sd,
    QUELLEN.co,
    QUELLEN.coKpmg,
    QUELLEN.neSteuer,
    QUELLEN.neBericht,
    QUELLEN.ar,
    QUELLEN.wa,
    QUELLEN.ia,
    QUELLEN.mt,
    QUELLEN.tx,
  ],
};
