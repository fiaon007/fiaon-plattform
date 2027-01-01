// ═══════════════════════════════════════════════════════════════════════════
// GUIDE FG · 79 — “HOW TO LOOK UP A US COMPANY OR LLC” (E-700, 01.01.2027)
// Englische Schwester von e700/handelsregister-usa.ts: gleicher Aufbau, gleiche Zahlen, gleiche Quellen, neu geschrieben in britischem
// Englisch. Herkunft der Belege und Abgrenzung stehen im deutschen Kopf.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { satz } from "../../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../../ein-produkt";
import { QUELLEN_WISSEN_EN as Q, QUELLEN_STAATEN_EN } from "../../fakten-en";
import { REGISTER_ZAHL, registerZeilen } from "../../us-register";

const S = "2027-01-01";
const P = EIN_PRODUKT.en;

const QUELLEN: Record<string, GlobalQuelle> = {
  deSuche: { titel: "Delaware Division of Corporations: what the search shows free of charge", url: "https://corp.delaware.gov/directweb/" },
  deStatus: { titel: "Delaware Division of Corporations: online status, $10 and $20", url: "https://corp.delaware.gov/onlinestatus/" },
  flGebuehr: { titel: "Florida Division of Corporations: LLC fees", url: "https://dos.fl.gov/sunbiz/forms/fees/llc-fees/" },
  wyZeugnis: { titel: "Wyoming Secretary of State: Certificate of Good Standing", url: "https://wyobiz.wyo.gov/Business/ViewCertificate.aspx" },
  nyFragen: { titel: "New York Department of State: FAQs on corporations and business entities", url: "https://dos.ny.gov/faqs-corporations-business-entities" },
  nyStatus: { titel: "New York Department of State: Certificate of Status", url: "https://dos.ny.gov/certificate-status" },
  tx: { titel: "Texas Secretary of State: search and order records", url: "https://www.sos.texas.gov/business/search-and-order-records" },
  nv: { titel: "Nevada Secretary of State: the new ORION portal", url: "https://www.nvsos.gov/business/orion-information" },
  sc: { titel: "South Carolina Secretary of State: business search with notes on status", url: "https://businessfilings.sc.gov/BusinessFiling/Entity/Search" },
  sba: { titel: "U.S. Small Business Administration: Register your business", url: "https://www.sba.gov/business-guide/launch-your-business/register-your-business" },
  sec: { titel: "SEC: search for listed companies (EDGAR)", url: "https://www.sec.gov/search-filings" },
  secNicht: { titel: "Investor.gov: information about some companies not available from the SEC", url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/information-about-some-companies-not-available-sec" },
  hgb15: { titel: "Section 15 of the German Commercial Code (HGB), in German", url: "https://www.gesetze-im-internet.de/hgb/__15.html" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/us-company-registers",
  sprache: "en",
  schwester: "/business/wissen/handelsregister-usa",
  art: "wissen",
  seo: {
    titel: "How to look up a US company or LLC — FIAON Global",
    beschreibung: "There is no central US company register. Find the official business search for all 50 states, what each entry shows and what a certificate costs.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 79",
  auge: "Knowledge · Company registers",
  h1: "How to look up a US company.",
  h1b: "Every official state register in one table.",
  lead: "You have an offer from the United States on your desk and want to know whether the company exists. In Britain or Germany one website answers that. In the US, every state keeps its own register. This page lists all the official search pages and shows you how to read an entry.",
  ziffern: [
    { wert: "51", label: "official business searches: 50 states and Washington D.C." },
    { wert: "$0", label: "is the price of a basic search in most states, including Delaware, Florida and Wyoming" },
    { wert: String(REGISTER_ZAHL.ja), label: "registers require the names of owners in the formation document or report" },
  ],
  blick: [
    ["Central register", "There is none, not even at federal level"],
    ["Who keeps it", "Usually the Secretary of State"],
    ["Free of charge", "Name, formation date, often the status"],
    ["Rarely visible", "Owners, shares, accounts, turnover"],
    ["The “extract”", "A Certificate of Good Standing, $0 to $50 depending on the state"],
    ["Listed companies", "Also in EDGAR, the database of the stock market regulator SEC"],
  ],
  kurz: "There is no company register for the whole of the United States. Every company is entered in the register of the state in which it was formed. Searching there is usually free and shows name, formation date, address for service and status. You will rarely learn who is behind it, because many states do not ask for the owners. Before a larger deal, ask for a recent Certificate of Good Standing.",
  bloecke: [
    {
      typ: "etappen", id: "suchen", h2: "How to look up an LLC, step by step",
      etappen: [
        { titel: "Get the exact name", text: "Take the name from the invoice, the contract or the tax form W-9, including LLC, Inc. or Corp. The brand name on the website is often a different one." },
        { titel: "Find the state of formation", text: "In the contract it follows the name, for example “a Delaware limited liability company”. If it is missing, search the state of the address first and then Delaware. Many companies sit in California or New York and were formed in Delaware." },
        { titel: "Search the register", text: "Open the official search from the table below. Enter only the core of the name, without LLC and without punctuation. Otherwise the search often finds nothing even though the company is registered." },
        { titel: "Read the entry", text: "Look at three things: the status, the formation date and the registered agent. A company that has existed since 2009 according to its website and since October according to the register owes you an explanation." },
        { titel: "Order the proof", text: "For contracts and authorities, order a Certificate of Good Standing or ask your business partner for one. It carries a date and, in many states, a number you can verify." },
      ],
    },
    {
      typ: "tabelle", id: "register", h2: "Every US company register: the official search by state",
      lead: "Each link goes straight to the authority. The third column tells you whether owners must appear in the public documents of an LLC. Behind the name of each state you will find fees, taxes and deadlines.",
      kopf: ["State", "Authority", "Owners named", "Official search"],
      zeilen: registerZeilen("en"),
      fuss: [
        "“In part” means that the register names managers, managing members or at least one responsible person, but not every owner.",
        "For Texas the link goes to the free status search of the tax authority. The Secretary of State there charges $1 per search.",
        "Nevada moved its search to the new ORION portal on 14 September 2026. Arizona, Hawaii, Michigan, Nebraska, Oklahoma and Utah have also moved in recent years. Older lists on the web often still give the old address.",
        "As of 1 January 2027.",
      ],
    },
    {
      typ: "text", id: "zugang", h2: "If a search page does not open",
      absaetze: [
        "Many authorities protect their search against automated requests and first check that a person is sitting at the screen. Individual pages were temporarily down when we checked on 1 January 2027, for example in Wyoming. That has nothing to do with the company you are looking for.",
        "Try another browser, or the authority's office hours, which means the afternoon in Europe. If that fails, ask the company for the proof. Serious business partners send it without discussion.",
      ],
    },
    {
      typ: "tabelle", id: "vergleich", h2: "How the German register and US registers differ",
      kopf: ["Question", "Commercial register in Germany", "Company registers in the US"],
      zeilen: [
        ["Who keeps it?", "The local courts, with a joint search at handelsregister.de", "Each state for itself, without a joint search"],
        ["What can I rely on?", "The entry, with the effects set out in section 15 HGB", "That the company exists and what its status is"],
        ["Who may sign?", "Managing directors and authorised signatories are entered", "Usually stated in the operating agreement, which is not public"],
        ["Who owns it?", "The list of shareholders of a GmbH can be retrieved", `Only ${REGISTER_ZAHL.ja} of 51 registers require names of owners`],
        ["Are there accounts?", "Companies with limited liability disclose them", "Private companies as a rule do not"],
        ["What is the extract?", "The current print-out", "The Certificate of Good Standing, in some states Certificate of Status or of Existence"],
      ],
    },
    {
      typ: "tabelle", id: "status", h2: "What the status in the register means",
      lead: "The words change from state to state. The situation behind them is almost always one of these five.",
      kopf: ["The register says", "That means", "What you should do"],
      zeilen: [
        ["Active, Good Standing", "The company exists and has met its duties to the state", "Carry on with your normal checks"],
        ["Delinquent, Past Due", "A report or a fee is missing", "Ask, and insist that it is settled before you pay"],
        ["Forfeited, Void, Revoked", "The state has suspended or ended the company's rights", "Sign no new contract until the company is reinstated"],
        ["Administratively Dissolved", "The state has dissolved the company, mostly for missing reports", "Ask for proof of reinstatement"],
        ["Dissolved, Cancelled, Withdrawn", "The company was ended or has left the state", "Check whether another company is your partner"],
      ],
      fuss: ["“Good Standing” says nothing about the ability to pay. South Carolina states it expressly: the status means that the company has not been dissolved, and not that it is currently in operation."],
    },
    {
      typ: "tabelle", id: "beispiel", h2: "An example with figures: proof before an order",
      lead: "A worked example: a retailer from Cologne wants to order goods worth $18,000 from a US company and have full proof beforehand. This is what the check with the state costs.",
      kopf: ["State of formation", "What the retailer retrieves", "Cost"],
      zeilen: [
        ["Delaware", "Status with tax and history for $20, plus a Certificate of Good Standing for $50", "$70"],
        ["Florida", "Entry free of charge, Certificate of Status for $5, certified copy of the formation document for $30", "$35"],
        ["New York", "Entry free of charge, Certificate of Status for $25, on written request only", "$25"],
        ["Wyoming", "Entry and Certificate of Good Standing online free of charge", "$0"],
      ],
      fuss: ["Even in the most expensive case that is 0.4% of the order value. Our view: once the amount would hurt you, the proof belongs in the file."],
    },
    {
      typ: "text", id: "inhaber", h2: "Who owns the company?",
      absaetze: [
        `This is where the register often ends. In ${REGISTER_ZAHL.nein} of 51 registers no owner has to be named for an LLC, among them Delaware, Wyoming and New York. The federal register of beneficial owners does not help either: companies formed in the United States are exempt from reporting, and it was never public.`,
        "So ask directly. A business partner can show you the operating agreement or confirm in writing who represents the company and who holds the shares. Anyone who avoids the question has told you something too.",
      ],
    },
    {
      typ: "text", id: "boerse", h2: "Company information on large and small firms",
      absaetze: [
        "Listed companies publish annual reports, directors and major shareholders with the stock market regulator SEC. The database is called EDGAR and is free of charge. It also shows the state of incorporation.",
        "Most private companies are not in there. For them, credit reference agencies sell reports. Such reports rest partly on what the company says about itself. Treat them as an indication, and for large amounts ask for a down payment, a letter of credit or references.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        "If you form a US company yourself, we make sure your entry stays clean. We register it in Delaware, Florida or Wyoming, provide the registered agent in the first year and file the first annual report. Your customers then see the status in the register that they should see.",
        "If your company already exists and has lost its status, we check which reports and fees are missing and how it returns to good standing.",
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you should know",
      punkte: [
        "Fees and addresses of the registers can change at any time. The website of the authority is what counts.",
        "An entry in the register does not replace checking the deal. It says that the company exists, and not whether it delivers.",
        satz("S8", "en"),
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Where to go from here",
      eintraege: [
        { pfad: "/en/business/knowledge/check-an-llc-name", tag: "Name free?" },
        { pfad: "/en/business/knowledge/review-an-existing-us-llc", tag: "Before buying" },
        { pfad: "/en/business/knowledge/reinstate-or-dissolve-us-llc", tag: "Status lost" },
        { pfad: "/en/business/us-states", tag: "All states" },
      ],
    },
  ],
  fragen: [
    { f: "Is there a company register in the US?", a: "Not for the whole country. Each of the 50 states and Washington D.C. keeps its own register, usually at the Secretary of State. A company is entered where it was formed, and also in states where it has registered as an out-of-state company." },
    { f: "How do I find out in which state a US company is registered?", a: "The contract is the fastest way: it usually says “a Delaware limited liability company” or similar. Otherwise search the state of the business address. If the company is only registered there as an out-of-state company, the entry names the state of formation. For listed companies, EDGAR helps." },
    { f: "What is the US equivalent of a register extract?", a: "The Certificate of Good Standing. Some states call it Certificate of Status or Certificate of Existence. It confirms that the company exists and that nothing is outstanding with the state. Authorities and banks in Germany often also ask for the formation document, an apostille and a translation." },
    { f: "What does a certificate from a US register cost?", a: "Each state sets its own fee: $50 in Delaware, $25 in New York, $5 in Florida and nothing in Wyoming if you retrieve the certificate online. Agencies often charge many times that for the same request." },
    { f: "Can I see who owns an LLC?", a: `Rarely. ${REGISTER_ZAHL.ja} of 51 registers require names of owners, ${REGISTER_ZAHL.teilweise} name only managers or individual responsible persons, ${REGISTER_ZAHL.nein} name nobody. In Delaware and Wyoming the register shows only the registered agent. Ask for the operating agreement.` },
    { f: "Will my name be in the register if I form an LLC?", a: "That depends on the state. In Delaware and Wyoming, owners need not be named. Florida requires at least one person with authority to manage in the annual report, including an address. You have to identify yourself to tax authorities and credit institutions in any case." },
    { f: "Does the US register show turnover or accounts?", a: "No. The state registers hold details of the company, not annual accounts. As a rule only companies that report to the stock market regulator SEC publish them. Small firms can show you their figures voluntarily." },
    { f: "Is the tax number EIN in the register?", a: "In most states it is not. Florida shows it if the company stated it in the annual report. If you need the EIN of a US supplier, ask for form W-9. It carries the name, legal form and number with a signature." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/check-an-llc-name", "/en/business/knowledge/review-an-existing-us-llc", "/en/business/knowledge/registered-agent-address", "/en/business/us-company-formation"],
  quellen: [
    QUELLEN.sba,
    QUELLEN.deSuche,
    QUELLEN.deStatus,
    QUELLEN_STAATEN_EN.delaware[0],
    QUELLEN.flGebuehr,
    QUELLEN.wyZeugnis,
    QUELLEN.nyFragen,
    QUELLEN.nyStatus,
    QUELLEN.tx,
    QUELLEN.nv,
    QUELLEN.sc,
    QUELLEN.sec,
    QUELLEN.secNicht,
    Q.boiEnde,
    QUELLEN.hgb15,
  ],
};
