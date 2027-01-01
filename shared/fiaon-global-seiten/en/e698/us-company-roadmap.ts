// ═══════════════════════════════════════════════════════════════════════════
// GUIDE FG · 75 — “START A US COMPANY IN 2027: THE ROADMAP” (E-698, 01.01.2027)
// Englische Schwester von e698/us-firma-fahrplan.ts: gleicher Aufbau, gleiche Zahlen, gleiche Quellen, neu geschrieben in britischem
// Englisch. Herkunft der Belege und Abgrenzung stehen im deutschen Kopf.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { handlung, satz, weitererSatz } from "../../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../../ein-produkt";
import { QUELLEN_WISSEN_EN as Q, QUELLEN_STAATEN_EN, STAAT_EN, IRS_EN } from "../../fakten-en";

const S = "2027-01-01";
const P = EIN_PRODUKT.en;
const FL = STAAT_EN.florida;
const WY = STAAT_EN.wyoming;
const DL = STAAT_EN.delaware;

const QUELLEN: Record<string, GlobalQuelle> = {
  p509: { titel: "IRS: Publication 509 (2027), Tax Calendars", url: "https://www.irs.gov/publications/p509" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/us-company-roadmap",
  sprache: "en",
  schwester: "/business/wissen/us-firma-fahrplan",
  art: "wissen",
  seo: {
    titel: "Start a US company in 2027: roadmap — FIAON Global",
    beschreibung: "Start a US company in 2027: what to do from January to December, what only you can do, what we take on and what forming in January saves in state fees.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 75",
  auge: "Knowledge · Roadmap 2027",
  h1: "Start a US company in 2027.",
  h1b: "Your roadmap to the first invoice.",
  lead: "You have decided that this is the year for a company of your own in the United States. This roadmap spreads the work over twelve months. For each step it says what only you can do and what we take off your hands. At the end you have a company that sends invoices and knows its obligations.",
  ziffern: [
    { wert: "4 months", label: "is what we plan from the idea to the first invoice" },
    { wert: DL.jahr, label: "annual tax saved in Delaware by filing in January rather than December" },
    { wert: "April 2028", label: "is when the first US filing is due if you form in 2027" },
  ],
  blick: [
    ["January", "Settle the plan, choose the state and the name"],
    ["February", "Filing with the state, application for the tax number EIN"],
    ["March", "Business account and ways to get paid"],
    ["April", "First invoice to a customer"],
    ["May to December", "Sell, collect receipts, prepare the annual filings"],
    ["State filing fee", `${WY.gruendung} in Wyoming, ${DL.gruendung} in Delaware, ${FL.gruendung} in Florida`],
  ],
  kurz: "If you start in January 2027, this plan has your US company sending its first invoice in April. The state registers the company, then the US tax authority IRS issues the tax number, then comes the account. That order cannot be swapped. January also saves money: in Delaware, a company registered in December owes the full annual tax for the old year.",
  bloecke: [
    {
      typ: "etappen", id: "fahrplan", h2: "The roadmap for 2027",
      lead: "The months assume a start in January. If you begin later, everything moves by the same distance. The times are planning figures; authorities and institutions set their own pace.",
      etappen: [
        { titel: "Settle the plan", dauer: "January", text: "Write down in three sentences what the company sells, to whom, and why it should sit in the United States for that. Those three sentences lead to the state and the legal form. We then check whether your preferred name is still available in the register." },
        { titel: "Register the company", dauer: "February", text: `The formation document goes to the state. Once the company is on the register, we apply for the EIN, its tax number. The IRS processes the application ${IRS_EN.einDauer}.` },
        { titel: "Prepare the account", dauer: "March", text: "With the formation document, the EIN letter and the operating agreement, the file for the business account is complete. We prepare the application, you submit it yourself. At the same time you set up how your customers pay." },
        { titel: "Send the first invoice", dauer: "April", text: "The invoice carries the company name exactly as it stands in the register. US customers often ask for a tax form first. Have it ready before you send the quote." },
        { titel: "Build the business", dauer: "May to September", text: "Now selling is what counts. Set aside one fixed hour a month for receipts and statements. If you sell goods, check in the summer whether sales tax is due in any state." },
        { titel: "Close the year", dauer: "October to December", text: "Speak to your tax adviser at home in the autumn and have the US filing prepared. By December, statements, invoices and a list of your contributions are in one folder." },
      ],
    },
    {
      typ: "tabelle", id: "aufgaben", h2: "What you do and what we do",
      lead: "Much of a company formation is administration nobody will thank you for. That work sits with us. What stays with you is what only you can know or sign.",
      kopf: ["Period", "Your task", "Our task"],
      zeilen: [
        ["January", "Complete the assessment on our site, describe the plan, choose the state", "Check the details, compare the name with the register, state the fee in writing"],
        ["February", "Pay the invoice, then upload your passport and sign the documents", "Register the company, provide the registered agent, apply for the EIN"],
        ["March", "Submit the account application yourself and answer personal queries", "Prepare the application and documents in full"],
        ["April", "Write the quote, win the customer, send the invoice", "Prepare the tax form for US customers"],
        ["May to September", "Sell and file your receipts", "Receive official post, keep the deadlines in the compliance calendar"],
        ["October to December", "Go through the figures with your tax adviser at home", "Prepare the annual report to the state and the first US filing"],
      ],
    },
    {
      typ: "tabelle", id: "stichtag", h2: "Forming in January or in December",
      lead: "Many founders want to register before the old year ends. Without a solid reason we consider that a mistake. The table compares a company registered on 15 December 2026 with one registered on 15 January 2027.",
      kopf: ["", "Registered in December 2026", "Registered in January 2027"],
      zeilen: [
        ["Delaware", `Full annual tax for 2026: ${DL.jahr}, due on 1 June 2027`, `First annual tax for 2027: ${DL.jahr}, due on 1 June 2028`],
        ["Florida", `First annual report already due by 1 May 2027: ${FL.jahr}`, `First annual report due by 1 May 2028: ${FL.jahr}`],
        ["Wyoming", `First annual report on 1 December 2027: ${WY.jahr}`, `First annual report on 1 January 2028: ${WY.jahr}`],
        ["IRS, Form 5472", "First filing for 2026 on 15 April 2027, if money went to the company or paid for its formation in December", "First filing for 2027 in April 2028"],
      ],
      fuss: [
        "Delaware does not charge the annual tax pro rata. Sixteen days in December cost as much as a whole year.",
        "Form 5472 applies to an LLC with a single owner who is not resident in the US. Contributions and formation costs count as reportable transactions.",
        "As at 1 January 2027.",
      ],
    },
    {
      typ: "text", id: "dezember", h2: "When December is right all the same",
      absaetze: [
        "A signed contract is a good reason. If your customer requires the US company to be able to deliver on 2 January, it has to be registered in December. The $400 in Delaware is then money well spent.",
        "There is also a middle way: some states accept the documents in December and register the company with effect from 1 January. In Florida the application has a date field for this, the effective date.",
        "The wish to finish something before the old year is out is not reason enough. It does not give the company an extra year of business. It gives it an extra filing.",
      ],
    },
    {
      typ: "tabelle", id: "beispiel", h2: "An example with figures",
      lead: "A worked example: a web developer from Hamburg forms an LLC in Florida on 18 January 2027. Her first US customer orders a website for $4,000 in April. This is what the state of Florida asks of her:",
      kopf: ["Date", "Event", "Amount"],
      zeilen: [
        ["18 January 2027", "Registration of the LLC with registered agent", FL.gruendung],
        ["February 2027", "EIN application to the IRS", "$0"],
        ["12 April 2027", "First invoice to the US customer", "+ $4,000"],
        ["1 January to 1 May 2028", "First annual report in Florida", FL.jahr],
      ],
      fuss: [
        "State fees to May 2028 in total: $263.75. Registered agent, bookkeeping and tax adviser come on top.",
        "The founder continues to pay tax on her profit in Germany if she lives there and runs the company from there.",
      ],
    },
    {
      typ: "text", id: "warten", h2: "What can wait in January",
      absaetze: [
        "You rarely need an office in the US to begin with. A business address is enough as long as nobody works on site. A second company is almost always too early at this point as well: every LLC has its own deadlines and its own costs.",
        "The perfect logo can wait too. A customer who places an order answers more questions about your business than any design.",
        "The conversation with your tax adviser should not wait. Where the company is run decides where its profit is taxed. That question belongs before the registration.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        "We take on the right-hand column of the table. You begin with the assessment on our website and see your fee first.",
        satz("S3", "en"),
        "The first year includes the registered agent, the US business address, the compliance calendar, the first annual report to the state with its fee, and the first annual US filing.",
      ],
      punkte: [
        "At the start, payment of your invoice is enough, followed by your passport. We ask for everything else step by step.",
        weitererSatz("UEBERGANG-ITIN", "en"),
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you should know",
      punkte: [
        "The months in this roadmap are planning figures from our own work. A public holiday, a query or a missing document can lengthen any step.",
        satz("S10", "en"),
        satz("S8", "en"),
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "The individual steps",
      lead: "Each step of the roadmap has its own guide.",
      eintraege: [
        { pfad: "/en/business/knowledge/choosing-a-state", tag: "January" },
        { pfad: "/en/business/knowledge/check-an-llc-name", tag: "January" },
        { pfad: "/en/business/knowledge/applying-for-an-ein", tag: "February" },
        { pfad: "/en/business/knowledge/us-bank-account-documents", tag: "March" },
      ],
    },
  ],
  fragen: [
    { f: "How long does it take to start a US company in 2027?", a: `Plan around four months from the first conversation to the first invoice. The registration itself is the shortest part. The tax number and the account take longer. The IRS processes the EIN application ${IRS_EN.einDauer}.` },
    { f: "What does registration with the state cost?", a: `${WY.gruendung} in Wyoming, ${DL.gruendung} in Delaware and ${FL.gruendung} in Florida (as at 1 January 2027). Annual charges follow: ${DL.jahr} annual tax in Delaware, ${FL.jahr} for the annual report in Florida and ${WY.jahr} in Wyoming.` },
    { f: "Is it better to form a company in January or December?", a: `Without an urgent contract, in January. In Delaware, registering in December costs the full annual tax of ${DL.jahr} for a year that is almost over. A US filing with Form 5472 may also fall due for those few days.` },
    { f: "Do I have to fly to the US in 2027 for my US company?", a: "No. Registration, operating agreement and the application for the tax number are handled in writing. Whether an institution asks for a meeting in person for the account is for that institution to say. You need a suitable visa to work on site." },
    { f: "Can I send invoices before the EIN arrives?", a: "The company exists once it is registered and can enter into contracts. In practice that helps little: without an EIN there is no business account, and US customers ask for the tax number before they pay. Plan the first invoice for the time after that." },
    { f: "Which taxes does my US company pay in the first year?", a: "That depends on the legal form, the activity and where you live. Unless it elects otherwise, an LLC with one owner is not a separate taxpayer in the US, and its figures flow through to the owner. Your tax liability at home remains. Settle both with your tax adviser before registration." },
    { f: "What happens if I only start in the summer?", a: "The roadmap moves, and the fees hardly change. In Delaware you pay the same annual tax for 2027 as with a start in January, because it is not charged pro rata. Only from October is it worth asking whether to wait until January." },
    { f: "How do I begin with FIAON Global?", a: `Through “${handlung("angebot", "en")}” on this page. You state your plan, the state and your capital range. You then see your fee as an amount. If we accept your assessment, the invoice follows and after that your passport. The formation begins once payment is in.` },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/form-a-us-llc", "/en/business/knowledge/us-llc-annual-costs", "/en/business/knowledge/us-llc-year-end-records", "/en/business/costs"],
  quellen: [
    QUELLEN_STAATEN_EN.delaware[0],
    QUELLEN_STAATEN_EN.delaware[1],
    QUELLEN_STAATEN_EN.delaware[2],
    QUELLEN_STAATEN_EN.florida[0],
    QUELLEN_STAATEN_EN.florida[1],
    QUELLEN_STAATEN_EN.wyoming[0],
    Q.ein,
    Q.i5472,
    QUELLEN.p509,
  ],
};
