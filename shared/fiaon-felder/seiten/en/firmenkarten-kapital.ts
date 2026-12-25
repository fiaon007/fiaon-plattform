import type { FeldSeite } from "../../typen";
import { GLOBAL_KAPITAL_FREI } from "../../../fiaon-global";

const s: FeldSeite = {
  slug: "firmenkarten-kapital",
  seo: {
    titel: "US financing and business credit cards — FIAON Global",
    beschreibung: "Financing for your US company: choose a capital range, applications prepared in full, support until the financing offer. Business credit cards on request.",
  },
  handlung: "angebot",
  held: {
    form: "mitte", bild: "stadt", film: "stadt", alt: "View down a street canyon of high-rise buildings to the sea, morning light.",
    h1: "Capital for your", h1b: "US company.",
    lead: "You choose the range, from US$50,000 to US$1,000,000. We prepare every application in full and support your company on its way to financing.",
    werkzeug: { titel: "Plan the use of funds", zeile: "Choose the capital range, see the items" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "An institution does not read intentions. It reads documents: whether they are complete, whether they fit together and whether someone answers its queries.", dazu: "Exactly these three things are our part of the work." },
    {
      art: "lagen", ton: "tiefe", auge: "Before the application", form: "zeilen", h2: "What an institution looks at.",
      punkte: [
        { titel: "Revenue and cash flows", text: "Regular receipts weigh more than a single large month. We set out where the money comes from and when.", bild: "muenzen" },
        { titel: "Connection to the US", text: "Customers, suppliers, a warehouse or contracts in the US. A business that an outsider can follow is the basis of every application.", bild: "hafen" },
        { titel: "Payment history", text: "Length and punctuality. A young company builds it with small obligations paid on time.", bild: "archiv" },
        { titel: "The owner", text: "As a rule the owner is personally liable, and their creditworthiness is taken into account. We prepare you for this before the application.", bild: "saal" },
      ],
    },
    { art: "werkzeug", ton: "nacht", h2: "Your range, your use of funds.", lead: "The capital range is the goal of your engagement, and an institution first asks what it is intended for. Choose range and focus, and you will see the first page of your file.", hinweis: "The split is a starting point for the conversation. Your file states the use that belongs to your project, with one piece of evidence per item.", klartext: "You choose a capital range between US$50,000 and US$1,000,000 and a focus: goods, staff, sales or balanced. The tool divides the range into four items, namely goods and storage, staff, sales and reserve, and names for each item the evidence an institution wants to read." },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "The file on the institution’s desk.",
      lead: "Whoever opens it should understand after a few minutes what your company does and what it needs capital for.",
      vermerk: "Sample sheets: the company is invented, and so are the figures.",
      punkte: [
        { titel: "The project", text: "One page: business, market, use of funds.", blatt: { titel: "Project and use of funds", unter: "Example Harbor LLC, Delaware", teile: [{ t: "zahl", w: "US$250,000", l: "chosen capital range" }, { t: "balken", z: [["Stock", 78, "120,000"], ["Staff", 46, "70,000"], ["Sales", 26, "40,000"], ["Reserve", 13, "20,000"]] }, { t: "text", s: "Amounts in US dollars. The use follows the roadmap for the first twelve months." }] } },
        { titel: "The company", text: "Formation, management, tax number.", blatt: { titel: "The company", unter: "Evidence in the annex", teile: [{ t: "haken", z: [["Certificate of formation", true], ["Operating agreement", true], ["EIN letter", true], ["Owner’s identity document", true], ["Evidence of the US address", true]] }, { t: "tabelle", z: [["Owner", "One person, 100%"], ["Sector", "Wholesale"], ["Customers in", "Florida, Texas, Georgia"]] }] } },
        { titel: "The figures", text: "Revenue, cash flows, forecast.", blatt: { titel: "Revenue and cash flows", unter: "History and forecast", teile: [{ t: "kurve", p: [12, 18, 22, 31, 38, 52, 61, 74], p2: [10, 15, 19, 24, 30, 38, 45, 52], von: "Today", bis: "In two years" }, { t: "text", s: "Solid: income. Dashed: outgoings including the instalment." }, { t: "tabelle", z: [["Reserve in the weakest month", "US$18,400"], ["Forecast with a third less revenue", "Holds"]] }] } },
        { titel: "The reading note", text: "Which queries will come, and our answers.", blatt: { titel: "Expected queries", unter: "Prepared before they come", teile: [{ t: "liste", z: ["Why a US company instead of the existing business?", "Who are the three largest customers?", "What happens if a delivery fails?", "Where does the owner’s contribution come from?", "Who keeps the books?"] }, { t: "stempel", s: "Answered" }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "Four steps to the institution’s financing offer.",
      schritte: [
        { titel: "Choose the range", zeit: "Your choice", text: "You determine how much your company is to raise and what for. From US$1 million, we accompany you in person in Miami." },
        { titel: "Check your details", zeit: "Our obligation", text: "We verify your identity and screen your details against the sanctions lists. Clause 8 of your agreement lays down both." },
        { titel: "Prepare the applications", zeit: "Our work", text: "Company papers, figures, project, evidence: we bring everything into one version in which no document contradicts another." },
        { titel: "Weigh the financing offer", zeit: "Your signature", text: "Your company submits the application and chooses which offer it accepts. It concludes the loan agreement in its own name." },
      ],
    },
    { art: "bildband", bild: "terrasse", film: "terrasse", alt: "Empty terrace above a coastal city in Florida, the sea beyond.", satz: "From US$1 million, we sit beside you in Miami.", zeile: "Appointments, documents, interpreting in the meeting: your contact accompanies you in person." },
    {
      art: "text", ton: "papier", auge: "The refund", h2: "If the disbursement does not arrive, we pay you back.",
      absaetze: ["If the financing has not been disbursed within eight weeks of your engagement, we refund everything you have paid to us. Clause 4 of your agreement sets this out, with every condition.", "Waiting times at authorities and for your documents do not count. The refund follows within fourteen days of the end of that period. You keep your company; if you wish, we dissolve it and bear the costs of doing so."],
      seite: { titel: "In brief", punkte: ["Period: eight weeks from conclusion of the agreement", "Refund: everything you have paid to us", "The company remains yours", "Applies to the financing, not to account and cards"] },
    },
    {
      art: "vergleich", ton: "tiefe", h2: "Financing and business credit card.", lead: "Two instruments for different tasks. On request we prepare credit card applications at the same time.",
      kopf: ["", "Financing", "Business credit card"], betont: 1,
      zeilen: [
        ["What for", "Stock, machinery, staff, growth", "Running expenses, travel, advertising"],
        ["Range", "Chosen by you", "Set by the issuer"],
        ["Repayment", "In instalments under the loan agreement", "With the statement"],
        ["Liability", "As a rule the owner is personally liable", "As a rule the owner is personally liable"],
        ["Our part", "Applications, support, queries", "Application prepared in full"],
        ["Refund under clause 4", "Yes", "No"],
      ],
      fuss: "Institution and issuer set costs and interest themselves; you bear them. We prepare each card application individually.",
    },
    {
      art: "rollen", ton: "nacht", h2: "We prepare, your company applies.", partner: "US accountant",
      aufgaben: [["Choose the capital range", "sie"], ["Describe the use of the money", "sie"], ["Bring the company’s documents together", "fiaon"], ["Prepare figures and forecast", "fiaon"], ["Confirm tax evidence", "partner"], ["Prepare the applications in full", "fiaon"], ["Submit the application in the company’s name", "sie"], ["Answer the institution’s queries", "fiaon"], ["Conclude the loan agreement", "sie"], ["From the eighteenth month, examine refinancing or an increase", "fiaon"]],
    },
    {
      art: "umfang", h2: "What the support covers.",
      text: "Scope and fee are set out in your personal proposal before you sign. On request we also prepare credit card applications.",
      enthalten: ["Financing applications prepared in full", "Credit card applications prepared on request", "Answers to the institution’s queries", "Support in person in Miami from US$1 million"],
      nicht: ["Costs and interest of the loan", "Issuers’ fees", "Taxes"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "What we are and are not.",
      punkte: [
        { titel: "A business consultancy", text: "FIAON Global is the business consultancy of FIAON LTD, London. We prepare and support; we neither lend nor broker loans." },
        { titel: "No authority over your money", text: "We receive no access to your account and never accept money on your behalf. Disbursement goes to your company." },
        { titel: "With clear liability", text: "Whoever is liable answers with their own assets. We go through this with you before every application, so that you know what it means." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions about US financing.",
      fragen: [
        { f: "Do I need a US company first for the financing?", a: "Yes. The company submits the application, not you as a private individual. Formation and financing therefore run in one engagement, with one agreement. If you already have an LLC, we first check its condition." },
        { f: "Which documents do you need from me?", a: "At the start, your passport and a description of the project. What is needed after that depends on the chosen range; your portal shows each point individually." },
        { f: "Am I personally liable?", a: "With young companies, as a rule yes. This applies to the financing and to business credit cards. How far the liability extends is set out in the institution’s contract." },
        { f: "Can I change the range later?", a: "Before you sign, at any time. After that it is the agreed goal of the engagement. Whether a larger range is an option later is something we discuss with you as part of annual administration." },
        { f: "Is the financing disbursed in dollars or in euros?", a: "In US dollars, to the company. How you pay euro expenses from it while exchanging less often is something we arrange on request in the service “Payments and currency”." },
        // Wortgleich mit der Startseite (shared/fiaon-global.ts) — scripts/pruef-global-seiten.ts vergleicht.
        { f: GLOBAL_KAPITAL_FREI.en.frage, a: GLOBAL_KAPITAL_FREI.en.antwort },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "zahlungsverkehr", "investorenunterlagen"],
  schluss: { h2: "Which range suits your project?", text: "Choose it yourself in the proposal, or talk it through with us beforehand.", bild: "stadt" },
};
export default s;
