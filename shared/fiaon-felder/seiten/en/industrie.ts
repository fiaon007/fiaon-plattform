import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "industrie",
  seo: {
    titel: "Industry and engineering in the US — FIAON Global",
    beschreibung: "When a US company of your own pays its way for machine builders: service, spare parts, liability and local staff, with a break-even calculator.",
  },
  held: {
    form: "horizont", bild: "zahnrad", film: "zahnrad", alt: "A large ground gear wheel in a dark hall, a cold light running along its teeth.", lage: "70% 50%",
    h1: "Your machine", h1b: "stands in Ohio.",
    lead: "And tonight it stands still: who will be there tomorrow morning? Above a certain number of installations, the answer pays for itself.",
    werkzeug: { titel: "Calculate the break-even point", zeile: "Send people over or be there" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "The first machine is sold by your sales team. The second is sold by your service.", dazu: "American customers ask about spare parts, on-call cover and a contracting party in their own country. Often before the demonstration." },
    {
      art: "lagen", ton: "papier", auge: "More than an address", form: "paar", h2: "What a site of your own changes.",
      punkte: [
        { titel: "The contract", text: "Your customer contracts with an American company, in US dollars, under the law of a state. Many purchasing departments know no other way." },
        { titel: "The liability", text: "A company of your own can separate the risks of the US business from the parent. How far that goes is a matter for a US attorney." },
        { titel: "The spare parts", text: "A store in the country turns five days into one. In return, money sits on the shelf, and that needs planning." },
        { titel: "The staff", text: "A technician from Ohio needs no visa. What that technician needs is an employer with registration, payroll and insurance." },
      ],
    },
    {
      art: "werkzeug", ton: "tiefe", h2: "When does a site of your own pay off?", lead: "Two lines: one rises with every call-out you send from Europe, the other starts high and stays flat. Where they meet, your calculation changes.",
      hinweis: "Model calculation based on your assumptions. A call-out by your own people in the country is set at €1,400. Downtime at the customer, customs duties and taxes are not included.",
      klartext: "The number of machines in the US, the call-outs per machine, the cost of each call-out from Europe and the annual cost of a site of your own produce the break-even point: the number of machines above which your own people in the country cost less than sending engineers from Europe.",
    },
    {
      art: "exponat", ton: "papier", form: "stapel", bild: "halle", h2: "The paper for your management.", lead: "Four sheets on which a decision about a US site can be taken.", vermerk: "Samples from an invented company.",
      punkte: [
        { titel: "The installed base", text: "Where are your machines, how old are they, what does servicing them cost today?", blatt: { titel: "Machines in the US", unter: "Packaging lines, as at November", teile: [{ t: "balken", z: [["Ohio", 100, "9"], ["Texas", 67, "6"], ["Georgia", 44, "4"], ["Others", 56, "5"]] }, { t: "tabelle", z: [["Call-outs per year", "58"], ["Cost per call-out", "€7,900"], ["Total", "€458,200"]] }] } },
        { titel: "The three routes", text: "Keep sending engineers, a service partner or a company of your own. Each route with its costs and consequences.", blatt: { titel: "Three routes compared", unter: "Costs in the third year", teile: [{ t: "tabelle", kopf: ["Route", "Per year"], z: [["Sending engineers", "€510,000"], ["Service partner", "€430,000"], ["Company of your own", "€395,000"]] }, { t: "text", s: "The service partner needs less lead time but will soon know your customers." }] } },
        { titel: "The set-up", text: "The sequence for the first year, with everything that waits on something else.", blatt: { titel: "First year", unter: "Four quarters", teile: [{ t: "plan", spalten: ["I", "II", "III", "IV"], z: [["Company", 1, 1], ["Insurance", 1, 1], ["First technician", 2, 2], ["Parts store", 2, 1], ["Second technician", 4, 1]] }, { t: "text", s: "No insurance, no first call-out." }] } },
        { titel: "The risks", text: "What can go wrong, how likely it is and who looks after it.", blatt: { titel: "Open points", unter: "Before the decision", teile: [{ t: "ampel", z: [["US product liability in the policy", "rot"], ["Duty on spare parts", "gelb"], ["Technician found", "gelb"], ["Consent of your bank", "gruen"]] }, { t: "stempel", s: "For submission" }] } },
      ],
    },
    {
      art: "beispiel", ton: "tiefe", h2: "Twenty-four installations, fifty-eight flights.", lead: "The company from the sample sheets sent technicians from Swabia for years. Then it did the sums.",
      zahlen: [{ wert: "€458,200", label: "is what fifty-eight call-outs from Europe cost per year" }, { wert: "€381,200", label: "is what the same work costs with two technicians in the country" }, { wert: "20", label: "machines: from here on, a site of your own costs less" }],
      text: ["In the end a customer in Texas tipped the balance. That customer would only take the third installation if someone could come on the same day."],
      vermerk: "Worked example with an invented company: site €300,000 per year, €1,400 per local call-out, €7,900 per call-out from Europe, around 2.4 call-outs per machine.",
    },
    { art: "bildband", bild: "halle", film: "halle", alt: "A bright, almost empty machine hall with a single milling machine.", satz: "You sell a machine once. It has to be available every day.", zeile: "That determines what you need over there. And what you do not need yet." },
    {
      art: "weg", ton: "papier", form: "leiter", h2: "From installed base to decision.",
      schritte: [
        { titel: "Count", zeit: "Week one", text: "Every machine, every call-out, every travel cost of the last two years. This usually sits in three different lists." },
        { titel: "Ask", zeit: "Weeks two and three", text: "Conversations with five of your US customers: what do they lack, and what would they do differently if you had a site?" },
        { titel: "Calculate", zeit: "Week four", text: "Three routes, three years, with posts, store, insurance and duty on parts." },
        { titel: "Present", zeit: "Weeks five and six", text: "One paper for management, advisory board and bank. With one proposal, not five." },
        { titel: "Build", zeit: "After the decision", text: "Company, account, insurance, first hire. In that sequence." },
      ],
    },
    {
      art: "rollen", ton: "nacht", h2: "Who is involved in the set-up.", partner: "US attorney, CPA, insurance broker",
      aufgaben: [["Supply the lists of machines and call-outs", "sie"], ["Analyse the installed base and interview customers", "fiaon"], ["Calculate and present three routes", "fiaon"], ["Decide on the site", "sie"], ["Review the delivery terms for the US", "partner"], ["Adjust the product liability policy", "partner"], ["File and set up the company", "fiaon"], ["Handle payroll taxes and filings", "partner"], ["Select the technicians", "sie"], ["Prepare the financing for store and set-up", "fiaon"]],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Asked in the design office.",
      fragen: [
        { f: "Are our fitters even allowed to enter the country for service work?", a: "For work under a contract of sale there are rules that permit more than other kinds of entry, but with conditions. An immigration attorney checks this before the trip, not the technician at the border desk." },
        { f: "Is a commercial agent enough?", a: "For sales sometimes, for service no. In the calculation we set the agent alongside as a route of its own, with the agent’s commission and with what an agent cannot provide." },
        { f: "Do we have to manufacture straight away?", a: "No. The usual sequence is service, parts store, final assembly, production. Each level stands on its own, and you can stay at any of them." },
        { f: "How do we finance the set-up?", a: "From current business, through your bank or through the US company. Which mix holds up depends on your figures and is set out in the paper." },
      ],
    },
  ],
  verwandt: ["fahrplan-usa", "mitarbeiter-usa", "firmenfinanzierung"],
  schluss: { h2: "How many of your machines are over there?", text: "Give us the number and last year’s flights. During the call they turn into a first calculation.", bild: "zahnrad" },
};
export default s;
