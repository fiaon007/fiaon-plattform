import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "fahrplan-usa",
  seo: {
    titel: "US market entry: a twelve-month roadmap — FIAON Global",
    beschreibung: "US market entry as a written roadmap: customers, customs, insurance, sales, costs and who is responsible, month by month for the first twelve months.",
  },
  held: {
    form: "horizont", bild: "hafen", film: "hafen", alt: "Container port in the morning haze seen from above, cranes and rows of containers along the quay.", lage: "50% 60%",
    h1: "Twelve months", h1b: "to America.",
    lead: "A written plan for your start in the US: who your customers are, what is due at the border, which insurance you need and what the first year costs.",
    werkzeug: { titel: "View the timeline", zeile: "By your type of business" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "nacht", form: "streifen", auge: "The starting point", h2: "Four questions before the first container.", lead: "Even a very good product can come to a halt at any one of them. The roadmap answers them in order.",
      punkte: [
        { titel: "Who pays for it?", text: "The US is fifty markets. We narrow down region, sector and company size until the result is a list of names.", bild: "stadt" },
        { titel: "What is left over?", text: "Duty, freight, retailer mark-up, insurance, returns. From what the product sells for on the shelf, we work back to your margin.", bild: "muenzen" },
        { titel: "Who is liable?", text: "Product liability follows its own rules in the US. Before any goods are shipped, it is settled which company sells and which policy protects it.", bild: "eingang" },
        { titel: "Who is on the ground?", text: "Warehouse, service, sales, a contact in the right time zone. For every task the plan names a person or a partner.", bild: "miami" },
      ],
    },
    {
      art: "fakten", ton: "papier", h2: "What surprises newcomers.",
      punkte: [
        { wert: "US$800", label: "Below this threshold, shipments used to enter without duty. The exemption has been suspended for most imports since 2025, and indefinitely since June 2026.", quelle: "Federal Register, 24 June 2026", url: "https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other" },
        { wert: "US$100,000", label: "in taxable sales to customers in Florida in the previous year: above that, sellers with no base in the state also remit sales tax there. Other states have their own thresholds.", quelle: "Florida Department of Revenue", url: "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx" },
        { wert: "2,400", label: "companies were surveyed for 2026 by the German Chamber of Commerce and Industry (DIHK). Of those with US business, half are cutting or postponing investment there.", quelle: "DIHK, Going International 2026", url: "https://www.dihk.de/resource/blob/172214/3ca837426223e746bef65829de46f22c/going-international-2026-sonderauswertung-us-geschaeft-data.pdf" },
      ],
    },
    { art: "satz", ton: "nacht", text: "Delays arise because one task is waiting for another and nobody has written it down. No tax number, no account. No classification, no duty rate. No standard, no insurance.", dazu: "A roadmap turns forty separate topics into one sequence that everyone in the business understands." },
    { art: "werkzeug", ton: "tiefe", h2: "What is waiting for what?", lead: "Choose your type of business and the month in which you want to start. The timeline shows which task sets the date and where there is slack.", hinweis: "The duration of each task is an assumption. In the roadmap we replace it with the information given by the bodies involved.", klartext: "The timeline arranges the tasks of a market entry by their dependencies. In online retail the date is set by company, tax number, account and shop; for machinery by certification to US standards; for services by the search for the first customers; for software by the route through company, account and payment processing." },
    {
      art: "exponat", ton: "papier", form: "tisch", auge: "The roadmap", h2: "Five sheets you work with.",
      lead: "The plan hangs on the wall of the people who carry it out.",
      vermerk: "Sample sheets with invented details. All amounts are examples.",
      punkte: [
        { titel: "Twelve months on one page", text: "Every task with its start, duration and predecessor.", blatt: { titel: "The roadmap at a glance", unter: "Manufacturer of laboratory equipment, starting in North Carolina", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Company, account", 1, 1], ["Classification, duty", 1, 1], ["Certification to standard", 1, 3], ["Distribution partner", 2, 2], ["Warehouse, spare parts", 3, 1], ["First delivery", 4, 1]] }, { t: "zwischen", s: "Sets the date" }, { t: "text", s: "Certification to the US standard. Every month it starts earlier brings the first delivery forward." }] } },
        { titel: "From the shelf back to the margin", text: "One costing per product, with everything that lies in between.", blatt: { titel: "What is left of US$1,900", unter: "Benchtop unit, sold through specialised retailers", teile: [{ t: "tabelle", kopf: ["Item", "US$"], z: [["Sold at retail for", "1,900"], ["Retailer’s mark-up", "−570"], ["Duty and import", "−128"], ["Freight and storage", "−94"], ["Liability cover, pro rata", "−31"], ["Service and returns", "−57"], ["Proceeds before production", "1,020"]] }, { t: "text", s: "Below US$1,650 on the shelf, the unit no longer pays its way through specialised retailers." }] } },
        { titel: "Three routes to the customer", text: "Distribution partner, your own team or a marketplace, decided on figures instead of preferences.", blatt: { titel: "Which route pays its way, and when", unter: "Contribution in the first year, index", teile: [{ t: "balken", z: [["Specialised retailers", 74, "Month 7"], ["Own sales team", 41, "Month 11"], ["Marketplace", 58, "Month 5"]] }, { t: "zwischen", s: "Proposal for the start" }, { t: "text", s: "Two specialised retailers in the South-East, plus the marketplace for consumables only. Own sales team from the second year." }, { t: "liste", z: ["Protected territory for twelve months at most", "Agree a minimum purchase volume per quarter"] }] } },
        { titel: "The first-year budget", text: "What leaves the account and when, including a reserve.", blatt: { titel: "Costs in the first year", unter: "Monthly outflow and income", teile: [{ t: "kurve", p: [8, 19, 34, 47, 55, 61, 66, 70, 73, 76, 78, 80], p2: [0, 0, 0, 0, 0, 3, 11, 22, 36, 52, 69, 88], von: "Month one", bis: "Month twelve" }, { t: "text", s: "Solid line: spending, cumulative. Dashed line: income, cumulative. They meet in the twelfth month." }, { t: "zahl", w: "US$148,000", l: "Requirement until the lines cross, including reserve" }] } },
        { titel: "Who, by when", text: "A list with names. Tasks without an owner are at the top.", blatt: { titel: "Responsible", unter: "The next sixty days", teile: [{ t: "haken", z: [["Customs tariff numbers applied for", true], ["Company registered", true], ["Testing laboratory instructed", false], ["Quotes for liability cover received", false], ["Ten retailers approached", false]] }, { t: "tabelle", kopf: ["Open", "Who"], z: [["Manual in English", "Engineering"], ["Spare parts list", "Service"], ["Warranty wording", "US attorney"]] }, { t: "stempel", s: "Signed off" }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "Six weeks to the finished plan.",
      schritte: [
        { titel: "Intake", zeit: "Week one", text: "You give us the product list, the costing and two years of figures. We ask wherever an item is missing that does not exist in Europe." },
        { titel: "Narrow the market", zeit: "Week two", text: "Region, sector, competitors, what comparable products usually sell for. The result is a list of thirty possible customers or retailers." },
        { titel: "Border and liability", zeit: "Week three", text: "Classification with a customs broker, standards, insurance needs. Every piece of information is filed in writing." },
        { titel: "Calculate", zeit: "Week four", text: "Costing per product, budget for twelve months, one cautious and one mid-range assumption." },
        { titel: "Put in order", zeit: "Week five", text: "Tasks, predecessors, owners. We strike out whatever is not needed in the first year." },
        { titel: "Hand over", zeit: "Week six", text: "We go through the roadmap with everyone who will carry it out. After that it is yours." },
      ],
    },
    { art: "bildband", bild: "atlantik", alt: "The Atlantic from a great height, the curved line of the atmosphere on the horizon.", satz: "Fifty states. Begin with one.", zeile: "One state, one customer group, one sales channel. What holds there will carry the next steps too." },
    {
      art: "vergleich", ton: "papier", h2: "Three ways of selling in the US.", betont: 2,
      kopf: ["", "Direct from Europe", "Your own US company", "Through a distribution partner"],
      zeilen: [
        ["Suitable for", "First tests and one-off items", "Ongoing sales to business customers", "Goods that need explaining and servicing"],
        ["The customer contracts with", "Your business in Europe", "Your US company", "The partner"],
        ["Liability", "Reaches back to the parent company", "Rests first with the US company", "Shared, depending on the contract"],
        ["Import", "Often with the recipient, which prompts queries", "In your hands", "With the partner"],
        ["Customer data and amounts charged", "With you", "With you", "With the partner"],
        ["Effort in the first year", "Low", "Medium", "Medium, but you give up margin"],
      ],
    },
    {
      art: "rollen", ton: "tiefe", h2: "Many hands, one sequence.", partner: "Customs broker, US attorney, insurance broker",
      aufgaben: [["Provide the product list and two years of figures", "sie"], ["Choose the target region and customer group", "sie"], ["Narrow the market and list possible customers", "fiaon"], ["Classify the goods and confirm duty rates", "partner"], ["Work back from the shelf to your margin", "fiaon"], ["Review liability questions and contracts", "partner"], ["Describe the insurance needs and collect quotes", "fiaon"], ["Place the policies", "partner"], ["Draw up the budget and timeline", "fiaon"], ["Present the roadmap in your company", "fiaon"], ["Sign off the budget and set the start date", "sie"]],
    },
    {
      art: "umfang", h2: "One plan, handed\u00a0over complete.",
      text: "If you then form your US company with us, we carry over every detail from the roadmap. You tell us nothing twice.",
      enthalten: ["Timeline with tasks, predecessors and owners", "Costing for three products", "Budget for twelve months on two assumptions", "List of thirty possible customers or retailers", "Review session with your team"],
      nicht: ["Customs charges and binding rulings from the authorities", "Contracts and legal questions; these go to a US attorney", "Testing and certification by standards bodies", "Carrying out the tasks"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "What the plan leaves open.",
      punkte: [
        { titel: "Duty rates change", text: "The roadmap states the rate as at the day of the enquiry, with the date beside it. Before every larger shipment it is requested afresh." },
        { titel: "Revenue remains an assumption", text: "We calculate cautiously and show the volume at which the step pays its way. Your team does the selling." },
        { titel: "Others grant the authorisations", text: "Food, medical devices, electrical appliances: here the authorities and testing laboratories set the pace. We build their time into the plan." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions about the roadmap.",
      fragen: [
        { f: "Do we need a US company to start?", a: "For a test with a few shipments, usually not. Once regular orders come in from business customers, a warehouse is set up or staff join, there is a strong case for one. The roadmap names the month in which it is needed." },
        { f: "Is it still worthwhile with the tariffs?", a: "The costing per product shows that. For some goods the margin disappears; for others the duty can be absorbed in what the customer pays, because hardly anyone makes the product locally. Either is a useful result." },
        { f: "We are a business of twelve people. Is that too small?", a: "No. Small businesses need the plan all the more, because the same person handles sales, shipping and bookkeeping. We make sure that three tasks never depend on that person at the same time." },
        { f: "Which documents do we give you?", a: "A product list with costing, the last two sets of annual accounts and, if you have them, enquiries received from the US so far. Those enquiries in particular say a great deal about where you should begin." },
        { f: "Do you also support the implementation?", a: "If you wish, as part of a Strategy engagement. You can equally carry out the roadmap with your own team. It is written for exactly that." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "mitarbeiter-usa", "us-marke"],
  schluss: { h2: "Which state would be your first?", text: "Bring one product and one figure. After thirty minutes you will know whether a roadmap is the right place to start.", bild: "florida" },
  quellen: [
    { titel: "Federal Register, Suspension of the de minimis exemption for low-value shipments, 24 June 2026", url: "https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other" },
    { titel: "Florida Department of Revenue, Sales and Use Tax, accessed 23 December 2026", url: "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx" },
    { titel: "DIHK, Going International 2026, special analysis of US business", url: "https://www.dihk.de/resource/blob/172214/3ca837426223e746bef65829de46f22c/going-international-2026-sonderauswertung-us-geschaeft-data.pdf" },
  ],
};
export default s;
