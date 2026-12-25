import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "standortbestimmung",
  seo: {
    titel: "Business review for company owners — FIAON Global",
    beschreibung: "A business review for owners: figures, customers, leadership, processes and risks examined in eight areas. One report with three next steps.",
  },
  held: {
    form: "mitte", bild: "theodolit", film: "theodolit", alt: "Surveying instrument on a mountain ridge above a valley in morning mist.", lage: "72% 40%",
    h1: "Where does your", h1b: "company stand?",
    lead: "Eight areas, two sets of annual accounts, one detailed conversation. After that you know what carries the business, what holds it back and which three steps matter next.",
    werkzeug: { titel: "Begin the self-test", zeile: "Eight questions, one profile" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "In day-to-day business every owner sees what is burning today. A business review shows what would be burning in twelve months and still goes unnoticed.", dazu: "It is the way into every larger project: market entry, financing, succession. If you know your starting point, planning takes less time." },
    {
      art: "lagen", ton: "papier", form: "paar", h2: "Four good reasons.",
      punkte: [
        { titel: "The company is growing, the bank balance is not.", text: "More orders tie up more money. The business review shows where it sits and how it comes back." },
        { titel: "A large project is coming up.", text: "A new market, a new production hall, a new company. Before the step is taken, what counts is how much the business can carry." },
        { titel: "A handover is drawing closer.", text: "Buyers and successors ask the same questions. If you know them two years in advance, you negotiate from a different position." },
        { titel: "You would like a second pair of eyes.", text: "Nobody in the business tells the owner everything. From outside, some things are obvious that nobody inside says aloud." },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "Eight questions for the owner.", lead: "Answer as things are today. With each answer, the profile of your company comes into sharper focus.", hinweis: "The self-test runs on your device only. It is no substitute for a look at your figures; it shows where we would look first.", klartext: "The self-test covers eight areas: liquidity, earnings, customers, offering, leadership, processes, contracts and risks, outlook. The result is a profile showing the strongest and the weakest area." },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "What ends up on your desk.",
      lead: "A report you can show your bank, your tax adviser or your family. No slide marathon: twelve pages that can be read in one evening.",
      vermerk: "Sample sheets with invented figures.",
      punkte: [
        { titel: "The profile", text: "Eight areas, each with an assessment and the reasons for it.", blatt: { titel: "Your company in eight areas", unter: "Sample business, 24 employees", teile: [{ t: "balken", z: [["Liquidity", 58, "medium"], ["Earnings", 71, "stable"], ["Customers", 34, "weak"], ["Offering", 82, "strong"], ["Leadership", 46, "medium"], ["Processes", 63, "stable"], ["Contracts", 39, "weak"], ["Outlook", 55, "medium"]] }, { t: "text", s: "The offering carries the business. Dependence on two customers is the greatest risk." }] } },
        { titel: "The figures, explained", text: "Two sets of accounts, translated into five statements.", blatt: { titel: "What your figures say", unter: "Accounts for 2024 and 2025", teile: [{ t: "kurve", p: [40, 52, 47, 61, 58, 72], p2: [30, 33, 41, 44, 52, 55], von: "January 2024", bis: "December 2025" }, { t: "text", s: "Solid line: income. Dashed line: outgoings." }, { t: "tabelle", kopf: ["", "2024", "2025"], z: [["Gross profit per employee", "€88,000", "€94,000"], ["Largest customer’s share of turnover", "31%", "38%"], ["Days until payment", "46", "57"]] }] } },
        { titel: "The risks", text: "What can happen, what it would cost, what protects against it.", blatt: { titel: "Five risks, by weight", unter: "Likelihood and consequence", teile: [{ t: "ampel", z: [["Loss of the largest customer", "rot"], ["Knowledge sits with two people", "rot"], ["Lease ends in 2027", "gelb"], ["Payment terms are getting longer", "gelb"], ["Insurance cover", "gruen"]] }, { t: "zwischen", s: "Test calculation" }, { t: "text", s: "If the largest customer goes, liquidity lasts another four months. Two measures turn that into eleven." }] } },
        { titel: "Three next steps", text: "Not thirty. With a sequence, people responsible and a date.", blatt: { titel: "The three next steps", unter: "For the coming ninety days", teile: [{ t: "plan", spalten: ["January", "February", "March"], z: [["New payment terms", 1, 1], ["Second major customer", 1, 3], ["Deputy in place", 2, 2]] }, { t: "haken", z: [["Responsible: owner, accounts, sales", true], ["First check-in date agreed", true], ["Budget approved", false]] }, { t: "stempel", s: "Discussed" }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "klebend", h2: "Four weeks, four meetings.", lead: "Your effort: two conversations, one folder of documents, one afternoon for the result.",
      schritte: [
        { titel: "Opening conversation with you", zeit: "Week one", text: "We talk about what is on your mind and what you still plan to do with the company. You receive a list of the documents, most of which your tax adviser usually holds already.", bild: "terrasse" },
        { titel: "Figures and contracts", zeit: "Week two", text: "We read the accounts, the open items and the most important contracts. Anything that stands out we note as a question, not as a verdict.", bild: "mappe" },
        { titel: "Conversations in-house", zeit: "Week three", text: "If you wish, we speak to two or three people who carry the business. Some information is in no document.", bild: "loft" },
        { titel: "Result and sequence", zeit: "Week four", text: "We present the report, go through it with you and agree on three steps. After that you can carry on alone or with us.", bild: "saal" },
      ],
    },
    {
      art: "beispiel", ton: "tiefe", h2: "A metal fabricator waits for its money.", lead: "24 employees, books full of work, and a squeeze on the bank balance every quarter. The cause lay in a place nobody in the business was looking at.",
      zahlen: [{ wert: "57", label: "days passed before invoices were paid; thirty had been agreed" }, { wert: "€212,000", label: "therefore sat permanently with customers instead of in the bank" }, { wert: "3", label: "steps: new payment terms, interim payments from the start of work, a weekly reminder list" }],
      vermerk: "Worked example with an invented company. Money tied up: €7,850 of turnover a day, twenty-seven days late.",
    },
    { art: "bildband", bild: "zuerich", film: "zuerich", alt: "River and old town in morning light, with snow-covered mountains behind.", satz: "Twelve pages in place of twelve opinions.", zeile: "Every statement in the report names the figure or the document it rests on." },
    {
      art: "rollen", ton: "tiefe", h2: "What you contribute.", partner: "Your tax adviser",
      aufgaben: [["Hold two conversations with us", "sie"], ["Grant authority to request information", "sie"], ["Provide annual accounts and open items", "partner"], ["Sort and evaluate the documents", "fiaon"], ["Assess customers, contracts and risks", "fiaon"], ["Calculate liquidity for twelve months", "fiaon"], ["Write the report and back it with evidence", "fiaon"], ["Propose three steps with dates", "fiaon"], ["Set the sequence", "sie"]],
    },
    {
      art: "umfang", h2: "The whole business review in one engagement.",
      text: "The scope is fixed before we begin. If you go on to a Strategy engagement afterwards, it starts with the finished report instead of a fresh survey.",
      enthalten: ["Evaluation of two sets of annual accounts", "Open questions from the evaluation, settled in writing", "Report with eight areas, risks and three steps", "Results meeting with everyone you would like to have present"],
      nicht: ["An audit under the rules of a statutory auditor", "Tax or legal assessment: that is for your tax adviser and your lawyer", "Carrying out the steps"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Questions before we begin.",
      fragen: [
        { f: "Which documents do you need?", a: "The last two sets of annual accounts, the current management accounts, a list of open items and the three most important contracts. Most of it is with your tax adviser; with your authority we collect it from there." },
        { f: "Will my employees find out?", a: "Only if you want them to. The conversations in-house are an option, not a condition. You can begin without them and add them later." },
        { f: "Is this a company valuation?", a: "No. We do not work out what a buyer would pay. If a sale is planned, the valuation belongs to the service Succession and company sale; the business review is a good basis for it." },
        { f: "We are making a loss. Is it too late?", a: "The earlier you act, the more routes there are. If the conversation shows that insolvency threatens, we say so plainly and name the next step: an insolvency lawyer. That part is not ours to take on." },
        { f: "What happens after the four weeks?", a: "You have the report and the sequence and can carry on alone. If you would like support with putting it into practice, the Strategy engagement is the right framework." },
      ],
    },
  ],
  verwandt: ["strategie-mandat", "finanzleitung-auf-zeit", "nachfolge"],
  schluss: { h2: "A clear view before you go further.", text: "Tell us in thirty minutes what you have in mind. After that we both know whether a business review is the right place to begin.", bild: "pass" },
};
export default s;
