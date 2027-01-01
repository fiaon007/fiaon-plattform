// ═══════════════════════════════════════════════════════════════════════════
// GUIDE FG · 80 — “OPEN A BUSINESS IN THE US” (E-700, 01.01.2027)
// Englische Schwester von e700/geschaeft-usa.ts: gleicher Aufbau, gleiche Zahlen, gleiche Quellen, neu geschrieben in britischem
// Englisch. Herkunft der Belege und Abgrenzung stehen im deutschen Kopf.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { handlung, satz } from "../../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../../ein-produkt";
import { QUELLEN_WISSEN_EN as Q, QUELLEN_STAATEN_EN, STAAT_EN, IRS_EN } from "../../fakten-en";

const S = "2027-01-01";
const P = EIN_PRODUKT.en;
const FL = STAAT_EN.florida;

const QUELLEN: Record<string, GlobalQuelle> = {
  sba: { titel: "U.S. Small Business Administration: licences and permits", url: "https://www.sba.gov/business-guide/launch-your-business/apply-licenses-permits" },
  flSteuer: { titel: "Florida Department of Revenue: Registering Your Business (DR-1N)", url: "https://floridarevenue.com/Forms_library/current/dr1n.pdf" },
  flSales: { titel: "Florida Department of Revenue: Sales and Use Tax", url: "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx" },
  mdLbt: { titel: "Miami-Dade County: Local Business Tax Receipt", url: "https://www.miamidade.gov/global/service.page?Mduid_service=ser149979632911111" },
  mdCu: { titel: "Miami-Dade County: Certificate of Occupancy and Certificate of Use", url: "https://www.miamidade.gov/global/economy/building/cert-of-occupancy.page" },
  dbpr: { titel: "Florida DBPR: plan review for food service", url: "https://www2.myfloridalicense.com/hotels-restaurants/licensing/plan-review/" },
  ada: { titel: "ADA.gov: A Primer for Small Business", url: "https://www.ada.gov/resources/title-iii-primer/" },
  famB: { titel: "US Department of State: 9 FAM 402.2, business visitors (B-1)", url: "https://fam.state.gov/fam/09fam/09fam040202.html" },
  i9: { titel: "USCIS: Form I-9 for new employees", url: "https://www.uscis.gov/i-9-central/complete-correct-form-i-9" },
  famE: { titel: "US Department of State: 9 FAM 402.9, treaty investors (E-2)", url: "https://fam.state.gov/fam/09FAM/09FAM040209.html" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/open-a-business-in-the-us",
  sprache: "en",
  schwester: "/business/wissen/geschaeft-in-den-usa-eroeffnen",
  art: "wissen",
  seo: {
    titel: "Open a business in the US: steps and costs — FIAON Global",
    beschreibung: "Shop, café or office in the US: the eight steps to opening day, who issues which permit and what commercial rent really costs when quoted the US way.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 80",
  auge: "Knowledge · Opening on site",
  h1: "Open a business in the US.",
  h1b: "Eight steps to your first customer.",
  lead: "Forming the company is the easy part. To unlock a door of your own in the United States you then need the right premises, a lease, registration for sales tax and permits from city and state. This page shows the order that saves you from paying rent twice and standing in front of a closed door.",
  ziffern: [
    { wert: "4", label: "levels can have a say: federal, state, county and city" },
    { wert: FL.gruendung, label: "is the cost of registering the company in Florida, including the registered agent" },
    { wert: "$5,200", label: "a month is what our example shop of 111 square metres costs, all in" },
  ],
  blick: [
    ["Settle first", "May you work on site yourself?"],
    ["Company", "In the state where the shop is"],
    ["Biggest mistake", "Lease before the zoning check"],
    ["Before the first sale", "Registration for sales tax with the state"],
    ["Before opening", "A permit from the city or county for exactly these premises"],
    ["Without a shop", "An online business can usually skip steps four, five and seven"],
  ],
  kurz: "You form a US company, obtain the tax number EIN and the business account, check the permitted use of the premises and only then sign the lease. After that you register for sales tax and obtain the permits of city, county and state. There is no single trade registration that covers everything. If you want to stand in the shop yourself, the right visa belongs at the start of the plan.",
  bloecke: [
    {
      typ: "etappen", id: "schritte", h2: "Starting a business in the US: the eight steps",
      lead: "The order is half the battle. Each step needs a result from the one before.",
      etappen: [
        { titel: "Settle your right to stay", text: "For meetings, viewings and contract talks an ESTA is usually enough. It does not allow you to stand behind the counter. If you will run the shop yourself, plan for a work visa such as E-2, or hire someone on site from the start." },
        { titel: "Form the company", text: `Form it in the state where the door opens. A Delaware company with a shop in Florida pays in both states. In Florida the registration costs ${FL.gruendung}.` },
        { titel: "Tax number and account", text: `Without an EIN there is neither an account nor a permit. The IRS processes the application ${IRS_EN.einDauer}.` },
        { titel: "Check premises and use", text: "Every city decides what is allowed where. This is called zoning. Give the office the exact address, ask whether your use is permitted there, and have the answer put in writing." },
        { titel: "Sign the lease", text: "Only now. Include a clause that lets you withdraw if the permit is refused. Commercial leases often run for several years, and landlords frequently ask young companies for a personal guarantee." },
        { titel: "Register for sales tax", text: "If you sell goods, register with the state before the first sale. Florida requires a separate registration for each location." },
        { titel: "Obtain the permits", text: "Depending on place and trade, this may mean a business licence, a certificate of use, fire safety, health inspection and a professional licence. The table below shows who is responsible for what." },
        { titel: "Staff, insurance, opening", text: "By the first working day at the latest, every employee completes their part of Form I-9. Your company needs liability insurance. The landlord usually wants to see proof of cover when handing over the keys." },
      ],
    },
    {
      typ: "tabelle", id: "genehmigungen", h2: "Who issues which permit",
      lead: "The rules depend on the address. The right-hand column uses Miami-Dade in Florida as an example; in Texas or New York the papers have other names, but the levels stay the same.",
      kopf: ["Level", "What it covers", "Example: Miami-Dade"],
      zeilen: [
        ["Federal", "Certain activities only, such as importing and wholesaling alcohol, aviation, broadcasting", "Usually nothing for a boutique, café or studio"],
        ["State", "Sales tax, licensed professions, food service", "Sales tax with the Department of Revenue; restaurants need the DBPR licence with an inspection before opening"],
        ["County", "Annual business tax receipt", "Local Business Tax Receipt, valid from 1 October to 30 September"],
        ["City", "Use of the premises, building work, fire safety, often a receipt of its own", "Inside a city you need both receipts, the county's and the city's; outside the cities the county issues the certificate of use"],
      ],
      fuss: [
        "Anyone who opens in Miami-Dade without a certificate of use risks a fine. It can also hit the owner of the building.",
        "As of 1 January 2027.",
      ],
    },
    {
      typ: "tabelle", id: "miete", h2: "An example with figures: rent quoted the US way",
      lead: "In the US, a listing shows a price per square foot and year, often with the letters NNN (triple net). Property tax, building insurance and maintenance then come on top. We work through a shop of 1,200 square feet, which is about 111 square metres. The prices are assumed.",
      kopf: ["Item", "Calculation", "Per month"],
      zeilen: [
        ["Base rent", "1,200 square feet × $40 a year = $48,000", "$4,000"],
        ["Additional costs (NNN)", "1,200 square feet × $12 a year = $14,400", "$1,200"],
        ["Together", "$62,400 a year", "$5,200"],
        ["Deposit, one-off", "Three months, assumed here", "$15,600"],
      ],
      fuss: [
        "The listing said “$40”. You actually pay 30% more than the base rent.",
        "By opening day after three months of building work, $31,200 has gone on rent and deposit in this example, without a single sale.",
        "Since 1 October 2025 Florida no longer charges sales tax on commercial rent. Older calculations on the web still include it.",
      ],
    },
    {
      typ: "tabelle", id: "vergleich", h2: "Online, office or shop: what each one needs",
      kopf: ["", "Online business", "Office", "Shop or café"],
      zeilen: [
        ["Company, EIN, account", "Yes", "Yes", "Yes"],
        ["Lease in the US", "No", "Yes, often by the day too", "Yes, mostly for years"],
        ["Permit for the premises", "No", "Frequently", "Always check"],
        ["Registration for sales tax", "If you sell goods and reach the thresholds", "Only if you sell goods", "Before the first sale"],
        ["Work visa for you", "No, as long as you work from home", "Yes, if you work there", "Yes, if you work there"],
      ],
      fuss: ["Our view: test your offer online or at a trade fair first. A shop is the most expensive way of finding out whether Americans will buy."],
    },
    {
      typ: "text", id: "visum", h2: "May I work in my own shop?",
      absaetze: [
        "Anyone may own a US company. Working for it in the United States is a different question. With an ESTA or a B-1 visa you may negotiate, view premises and sign contracts. Till, kitchen and managing staff are not included.",
        "The usual route for owners from Germany, Austria and Switzerland is the E-2 visa for investors. The money must be committed and at risk, and the business must be close to starting. Looking at locations and signing drafts is not enough.",
        "Plan the two together. Money for building work, equipment and stock counts towards the investment; rent as a rule only with the amount of one month, unless it has been paid in advance. A condition in the lease for the case that the visa is refused protects you from years without use.",
      ],
    },
    {
      typ: "text", id: "fehler", h2: "Five mistakes that cost money",
      absaetze: ["A week of patience avoids all five."],
      punkte: [
        "Lease before the zoning check: if the zone says “office”, you may not open a café there. The rent runs anyway.",
        "Company in the wrong state: an LLC in Wyoming saves nothing if the shop is in Florida. It has to register there as well and pays twice.",
        "First sale without sales tax registration: your company then owes the amount, even if the customer never paid it.",
        "Accessibility forgotten: shops must remove barriers where that is possible without much expense. New buildings and alterations have fixed dimensions.",
        "Planned too tightly: three months of building work are three months of rent. Include a reserve for half a year.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        "We form the company, apply for the EIN and prepare the business account. In the first year we provide the registered agent and keep the compliance calendar, so that no deadline is lost between building site and stock orders.",
        "Lease, visa and local permits belong in the hands of professionals on site. We tell you which documents of your company they need and deliver them complete.",
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you should know",
      punkte: [
        "Permits are a local matter. Two shops in the same street can belong to different cities and need different papers.",
        "The rents in the table are assumptions for you to calculate with, not market prices.",
        satz("S10", "en"),
        satz("S8", "en"),
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "On the individual steps",
      eintraege: [
        { pfad: "/en/business/us-company-formation", tag: "Formation", titel: "Form a company in the US" },
        { pfad: "/en/business/knowledge/e2-visa-own-us-company", tag: "Visa" },
        { pfad: "/en/business/knowledge/us-sales-tax", tag: "Sales tax" },
        { pfad: "/en/business/knowledge/us-market-entry-costs", tag: "Budget" },
      ],
    },
  ],
  fragen: [
    { f: "Can I open a business in the US as a German?", a: "Yes. You may own a US company without living in the United States or holding a US passport. If you want to work there yourself, you also need a visa that permits work. For owners this is often the E-2 visa." },
    { f: "What does it cost to open a business in the US?", a: `The authorities are the smallest item: in Florida, registration costs ${FL.gruendung} and the annual report ${FL.jahr}. Premises and fit-out are expensive. In our example with 111 square metres, $31,200 goes on rent and deposit before the first customer pays.` },
    { f: "Do I need a trade registration in the US?", a: "There is no uniform trade registration as in Germany. Many cities and counties require their own annual permit, often called a business licence or business tax receipt. Depending on your trade, licences from the state come on top." },
    { f: "Which state is suitable for a shop?", a: "The one where your customers are. It is then best to form the company there. Delaware or Wyoming bring no advantage to a shop in another state, because it has to register at its location anyway." },
    { f: "What does NNN mean in a lease?", a: "Triple net: on top of the base rent you pay a share of property tax, building insurance and maintenance. Ask for the amounts of the past two years and for a cap on increases. The listing usually shows only the base rent." },
    { f: "Can I sign the lease on an ESTA?", a: "Negotiating and concluding contracts is among the activities permitted to business visitors. Running the shop is not. Bring an overview of your appointments when you enter, as it makes the conversation at the border easier." },
    { f: "How long does it take until opening day?", a: "Think in months. The company is the fastest part. Tax number, account, search for premises, building work and inspections follow one after the other. For food service, Florida first reviews the kitchen plans and inspects the business before it opens." },
    { f: "How do I begin with FIAON Global?", a: `Through “${handlung("angebot", "en")}” on this page. You state your plan, state and capital range and then see your fee as an amount. If we accept your assessment, formation begins with the payment.` },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/us-company-formation", "/en/business/knowledge/us-market-entry", "/en/business/knowledge/esta-business-travel-usa", "/en/business/knowledge/us-company-roadmap"],
  quellen: [
    QUELLEN.sba,
    QUELLEN_STAATEN_EN.florida[0],
    QUELLEN_STAATEN_EN.florida[1],
    QUELLEN.flSteuer,
    QUELLEN.flSales,
    QUELLEN.mdLbt,
    QUELLEN.mdCu,
    QUELLEN.dbpr,
    QUELLEN.ada,
    QUELLEN.famB,
    QUELLEN.famE,
    QUELLEN.i9,
    Q.ein,
  ],
};
