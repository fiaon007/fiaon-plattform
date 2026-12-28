import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "standortbestimmung",
  seo: {
    titel: "Business review for company owners — FIAON Global",
    beschreibung: "A business review for owners: figures, customers, leadership, processes and risks examined in eight areas. One report with three next steps.",
  },
  held: {
    form: "weit", bild: "theodolit", film: "theodolit", alt: "Surveying instrument on a mountain ridge above a valley in morning mist.", lage: "20% 40%", lageHandy: "83% 40%",
    h1: "Where does your", h1b: "company stand?",
    lead: "Eight areas, two sets of annual accounts, two conversations. After that you know what carries the business, what holds it back and which three steps matter next.",
    werkzeug: { titel: "Begin the self-test", zeile: "Eight questions, one profile" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "In day-to-day business every owner sees what is burning today. A business review shows what would be burning in twelve months and still goes unnoticed.", dazu: "It is a good way into larger projects: market entry, financing, succession. If you know your starting point, planning takes less time." },
    {
      art: "lagen", ton: "papier", form: "paar", h2: "When a business review helps.",
      punkte: [
        { titel: "The company is growing, the bank balance is not.", text: "More orders tie up more money. The business review shows where it sits and how it comes back." },
        { titel: "A large project is coming up.", text: "A new market, a new production hall, a new company. Before the step is taken, what counts is how much the business can carry." },
        { titel: "A handover is drawing closer.", text: "Buyers and successors ask the same questions. If you know them two years in advance, you negotiate better prepared." },
        { titel: "You would like a second pair of eyes.", text: "Nobody in the business tells the owner everything. From outside, some things are obvious that nobody inside says aloud." },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "Eight questions for the owner.", lead: "Answer as things are today. With each answer, the profile of your company comes into sharper focus.", hinweis: "The self-test runs on your device only. It is no substitute for a look at your figures; it shows where we would look first.", klartext: "The self-test covers eight areas: liquidity, earnings, customers, offering, leadership, processes, contracts, outlook. The result is a profile showing the strongest and the weakest area." },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "What ends up on your desk.",
      lead: "A report you can show your bank, your tax adviser or your family: twelve pages that can be read in one evening.",
      vermerk: "Sample sheets with invented figures.",
      punkte: [
        { titel: "The profile", text: "Eight areas with an assessment, and below them the conclusion in two sentences.", blatt: { titel: "Your company in eight areas", unter: "Sample business, 24 employees", teile: [{ t: "balken", z: [["Liquidity", 58, "medium"], ["Earnings", 71, "stable"], ["Customers", 34, "weak"], ["Offering", 82, "strong"], ["Leadership", 46, "medium"], ["Processes", 63, "stable"], ["Contracts", 39, "weak"], ["Outlook", 55, "medium"]] }, { t: "text", s: "The offering carries the business. Dependence on two customers is the greatest risk." }] } },
        { titel: "The figures, explained", text: "Two sets of accounts, condensed into one curve and three key figures.", blatt: { titel: "What your figures say", unter: "Accounts for 2024 and 2025", teile: [{ t: "kurve", p: [40, 52, 47, 61, 58, 72], p2: [30, 33, 41, 44, 52, 55], von: "January 2024", bis: "December 2025" }, { t: "text", s: "Solid line: income. Dashed line: outgoings." }, { t: "tabelle", kopf: ["", "2024", "2025"], z: [["Gross profit per employee", "€68,000", "€72,000"], ["Share of the largest customer", "31%", "38%"], ["Days until payment", "46", "57"]] }] } },
        { titel: "The risks", text: "What can happen, how serious it is and how long your money would then last.", blatt: { titel: "Five risks, by weight", unter: "Assessed by likelihood and consequences", teile: [{ t: "ampel", z: [["Loss of the largest customer", "rot"], ["Knowledge sits with two people", "rot"], ["Lease ends in 2027", "gelb"], ["Customers pay later than agreed", "gelb"], ["Insurance cover", "gruen"]] }, { t: "zwischen", s: "Test calculation" }, { t: "text", s: "If the largest customer goes, liquidity lasts another four months. Two measures turn that into eleven." }] } },
        { titel: "Three next steps", text: "With a sequence, people responsible and a date.", blatt: { titel: "The three next steps", unter: "For the coming ninety days", teile: [{ t: "plan", spalten: ["January", "February", "March"], z: [["New payment terms", 1, 1], ["Second major customer", 1, 3], ["Deputy in place", 2, 2]] }, { t: "haken", z: [["Responsible: owner, accounts, sales", true], ["First check-in date agreed", true], ["Budget approved", false]] }, { t: "stempel", s: "Discussed" }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "klebend", h2: "How your report is made.", lead: "Your effort over four weeks: an opening conversation, one folder of documents and a results meeting.",
      schritte: [
        { titel: "Opening conversation with you", zeit: "Week one", text: "We talk about what is on your mind and what you still plan to do with the company. You receive a list of the documents, most of which your tax adviser usually holds already.", bild: "sessel" },
        { titel: "Figures and contracts", zeit: "Week two", text: "We read the accounts, the open items and the most important contracts. Anything that stands out we note as a question and settle with you in writing.", bild: "mappe" },
        { titel: "Conversations in-house", zeit: "Week three", text: "If you wish, we speak to two or three people who carry the business. Some information is in no document.", bild: "zuzweit" },
        { titel: "Result and sequence", zeit: "Week four", text: "We go through the report with you and agree on three steps and their sequence. After that you can carry on alone or with us.", bild: "zettel" },
      ],
    },
    {
      art: "beispiel", ton: "tiefe", h2: "A metal fabricator waits for its money.", lead: "24 employees, books full of work, and a squeeze on the bank balance every quarter. The cause lay in a place nobody in the business was looking at.",
      zahlen: [{ wert: "57", label: "days passed before invoices were paid; thirty had been agreed" }, { wert: "€212,000", label: "therefore sat permanently with customers instead of in the bank" }, { wert: "3", label: "measures in the first step: new payment terms, interim payments from the start of work, a weekly reminder list" }],
      vermerk: "Worked example with an invented company. Money tied up: €7,850 of turnover a day, twenty-seven days late.",
    },
    { art: "bildband", bild: "saal", film: "saal", alt: "A long conference table with empty chairs, the city behind it in the evening.", satz: "Every statement is backed by evidence.", zeile: "For each finding, the report names the figure or the document it comes from." },
    {
      art: "rollen", ton: "tiefe", h2: "What you contribute and what we take on.", partner: "Your tax adviser",
      aufgaben: [["Hold two conversations with us", "sie"], ["Grant authority to request information", "sie"], ["Provide annual accounts and open items", "partner"], ["Sort and evaluate the documents", "fiaon"], ["Assess customers, contracts and risks", "fiaon"], ["Calculate liquidity for twelve months", "fiaon"], ["Write the report and back it with evidence", "fiaon"], ["Propose three steps with dates", "fiaon"], ["Set the sequence", "sie"]],
    },
    {
      art: "umfang", h2: "What the business review includes.",
      text: "The scope is fixed before we begin. If you go on to a Strategy engagement afterwards, it starts with the finished report instead of a fresh survey.",
      enthalten: ["Opening conversation and a list of the documents", "Evaluation of two sets of annual accounts, open items and the three most important contracts", "On request, conversations with two or three people in-house", "Open questions from the evaluation, settled in writing", "Report with eight areas, risks, three steps and liquidity for twelve months", "Results meeting with everyone you would like to have present"],
      nicht: ["An audit by a statutory auditor", "Tax or legal assessment: that is for your tax adviser and your lawyer", "Carrying out the steps"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Questions before we begin.",
      fragen: [
        { f: "Which documents do you need?", a: "The last two sets of annual accounts, the current management accounts, a list of open items and the three most important contracts. Most of it is with your tax adviser; with your authority we request it from there." },
        { f: "Will my employees find out?", a: "Only if you want them to. The conversations in-house are an option, not a condition. You can begin without them and add them later." },
        { f: "Is this a company valuation?", a: "No. We do not work out what a buyer would pay. If a sale is planned, the valuation belongs to the service Succession and company sale; the business review is a good basis for it." },
        { f: "We are making a loss. Is it too late?", a: "The earlier you look, the more options there are. If the conversation shows that insolvency threatens, we say so plainly and name the next step: an insolvency lawyer. That part is not ours to take on." },
        { f: "What happens after the four weeks?", a: "You have the report and the sequence and can carry on alone. If you would like support with putting it into practice, the Strategy engagement is the right framework." },
      ],
    },
  ],
  verwandt: ["strategie-mandat", "finanzleitung-auf-zeit", "nachfolge"],
  schluss: { h2: "A clear view before you go further.", text: "Tell us in thirty minutes what you have in mind. After that it is clear whether a business review is the right place to begin.", bild: "theodolit" },
};
export default s;
