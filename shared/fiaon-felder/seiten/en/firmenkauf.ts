import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "firmenkauf",
  seo: {
    titel: "Buying a company: search, review, financing — FIAON Global",
    beschreibung: "Buying a business instead of starting from scratch: we search for suitable companies, review figures and risks, and prepare purchase sum and financing.",
  },
  held: {
    form: "horizont", bild: "steg", film: "steg", alt: "A lit footbridge connects two brick buildings at dusk.",
    h1: "Take over a business", h1b: "that holds up.",
    lead: "Customers, staff and machines are already there. Together with you we find the right company, read what its figures say and work out whether it earns what you would pay for it.",
    werkzeug: { titel: "Work out the purchase sum", zeile: "Own funds, bank, seller" },
  },
  abschnitte: [
    {
      art: "text", ton: "tiefe", auge: "Instead of starting up", h2: "You take over more than a balance sheet.",
      absaetze: ["Whoever founds a company starts with a blank sheet. Whoever takes one over is handed a written one: customers who keep coming back, people who know how things are done, contracts nobody reads any more, and habits that are written down nowhere.", "That is the advantage and, at the same time, the task. A business you take over earns money from the first day. It also brings with it everything the previous owner left undone.", "That is why we negotiate only once everything has been checked and worked out."],
      seite: { titel: "What passes with the keys", punkte: ["Employment relationships with all their rights", "Orders in hand and warranty obligations", "Tenancy, leasing and supply contracts", "The reputation, for better and for worse", "Knowledge, for as long as the people stay"] },
    },
    {
      art: "lagen", ton: "nacht", auge: "Who it is for", form: "streifen", h2: "Every buyer starts from a different point.",
      punkte: [
        { titel: "The master craftsman already in the firm", text: "You know every customer, but not yet a balance sheet. We translate the figures and prepare the conversation with the owner that nobody else starts.", bild: "enge" },
        { titel: "The business that wants to grow", text: "A second site, a missing trade, a team with experience. What matters is whether the two firms fit each other.", bild: "rohbau" },
        { titel: "The professional with a plan", text: "Twenty years in industry, funds of your own, the wish for something of your own. Here the work begins with the search profile.", bild: "schluessel" },
        { titel: "The company from abroad", text: "An acquisition in Germany or Switzerland replaces the laborious work of building up locally. We look after the registers, the language and local customs.", bild: "zuerich" },
      ],
    },
    {
      art: "fakten", ton: "tiefe", auge: "Liability by law", h2: "What the new owner answers for.",
      punkte: [
        { wert: "§ 25 HGB", label: "Whoever continues a commercial business under its previous name is liable for its existing debts. A different agreement is effective against creditors only if it has been entered in the commercial register and published, or notified to them.", quelle: "German Commercial Code (Handelsgesetzbuch), as at December 2026", url: "https://www.gesetze-im-internet.de/hgb/__25.html" },
        { wert: "§ 75 AO", label: "For business taxes arising since the start of the previous year, the acquirer is liable with the assets taken over if the business passes as a whole.", quelle: "Fiscal Code of Germany (Abgabenordnung), as at December 2026", url: "https://www.gesetze-im-internet.de/ao_1977/__75.html" },
        { wert: "§ 613a BGB", label: "The employment relationships pass to the new owner with all rights and obligations.", quelle: "German Civil Code (Bürgerliches Gesetzbuch), as at December 2026", url: "https://www.gesetze-im-internet.de/bgb/__613a.html" },
      ],
    },
    {
      art: "werkzeug", ton: "nacht", h2: "Does the business earn what it costs?",
      lead: "Spread the purchase sum across three sources and set how long repayment runs. Year by year you see whether the earnings are enough.",
      hinweis: "The calculation uses equal repayments and leaves out interest; the financing institution will tell you what that comes to. The result is a test calculation based on your assumptions. No data is sent.",
      klartext: "The calculator divides the purchase sum into own funds, a bank loan and a seller’s loan, and sets the yearly repayment against the earnings of the business, including for a weak year. This shows whether the structure holds up or whether the term, the funds or the purchase sum have to change.",
    },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Four sheets before you say yes.",
      lead: "Every acquisition produces folders full of documents. We condense them to what you really have to judge.",
      vermerk: "Sample sheets with invented companies.",
      punkte: [
        { titel: "The search profile", text: "What we search with. The more exact it is, the fewer meetings take up your time for nothing.", blatt: { titel: "Search profile", unter: "Buyer: engineer, 41, first acquisition", teile: [{ t: "tabelle", z: [["Sector", "Metalworking, plant engineering"], ["Region", "Within an hour’s drive of Ulm"], ["Employees", "Ten to thirty"], ["Own funds", "€160,000"], ["Handover period", "At least six months"]] }, { t: "zwischen", s: "Rules out" }, { t: "liste", z: ["Trading only, no production of its own", "Accounts more than two years old", "Owner leaves on the day of handover"] }] } },
        { titel: "The comparison", text: "Three businesses, the same questions. Here the largest is not the best.", blatt: { titel: "Three businesses compared", unter: "After the first read-through", teile: [{ t: "tabelle", kopf: ["", "A", "B", "C"], z: [["Turnover", "€1.9m", "€3.4m", "€1.2m"], ["Adjusted earnings","€130,000", "€142,000", "€96,000"], ["Largest customer", "14%", "52%", "21%"], ["Seller asks", "€524,000", "€790,000", "€310,000"]] }, { t: "ampel", z: [["Business A", "gruen"], ["Business B", "rot"], ["Business C", "gelb"]] }] } },
        { titel: "The review report", text: "What we found, what it means and what it changes about the purchase sum.", blatt: { titel: "Review of business A", unter: "Six areas", teile: [{ t: "ampel", z: [["Accounts and taxes", "gruen"], ["Customers and orders", "gruen"], ["Staff", "gelb"], ["Machinery", "gelb"], ["Lease", "gruen"], ["Warranty", "gelb"]] }, { t: "zwischen", s: "Effect on the purchase sum" }, { t: "tabelle", z: [["Press, replacement by 2028", "−€35,000"], ["Untaken holiday", "−€9,000"]] }] } },
        { titel: "The financing", text: "Where the money comes from and how the business pays it back. The document you take to the bank.", blatt: { titel: "Funds and repayment", unter: "Purchase sum after the review: €480,000", teile: [{ t: "balken", z: [["Own funds", 20, "€96,000"], ["Bank", 60, "€288,000"], ["Seller", 20, "€96,000"]] }, { t: "tabelle", kopf: ["Repayment a year", ""], z: [["Bank, ten years", "€28,800"], ["Seller, five years", "€19,200"], ["Together", "€48,000"]] }, { t: "text", s: "Adjusted earnings: €130,000. That leaves room for interest, taxes and reserves." }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "From search profile to takeover.",
      schritte: [
        { titel: "Search profile", zeit: "What fits", text: "Sector, region, size, your own funds and the question of what you yourself can bring to it." },
        { titel: "Selection", zeit: "Who is worth a look", text: "Business sale platforms, direct approaches and the network of our partners. You see a short list, not a long one." },
        { titel: "Review", zeit: "What adds up", text: "Accounts, customers, staff, contracts, owner. Every open question goes to the other side in writing." },
        { titel: "Structure", zeit: "What holds up", text: "Purchase sum, instalments and funds put together so that the business can service them even in a weak year." },
        { titel: "Taking over", zeit: "How it begins", text: "Your lawyer writes the contract; we write the plan for the first hundred days." },
      ],
    },
    { art: "satz", ton: "papier", text: "The most important figure is in no sales brochure: what is left when the previous owner leaves, the largest customer hesitates and the old press has to be replaced?", dazu: "If the business still holds up then, you have found the right company." },
    {
      art: "beispiel", ton: "tiefe", h2: "Business B was bigger. Business A holds up.", lead: "An engineer is torn between two metalworking firms. The larger one turns over almost twice as much, more than half of it with a single customer.",
      zahlen: [{ wert: "€82,000", label: "is left at business A after repayment in each of the first five years, for interest, taxes and reserves" }, { wert: "€63,000", label: "would be left at business B, as long as the large customer stays" }, { wert: "€79,000", label: "is missing there every year in the same period, once that customer leaves and repayment carries on" }],
      vermerk: "Worked example with invented companies. Business A: purchase sum €480,000, earnings €130,000. Business B: purchase sum €790,000, earnings €142,000. For both, one fifth own funds, three fifths from the bank over ten years and one fifth as a seller’s loan over five years. The assumption is that all of business B’s earnings go when the large customer does.",
    },
    {
      art: "rollen", ton: "nacht", h2: "We review, your lawyer drafts the contract.", partner: "Your lawyer",
      aufgaben: [["Set the search profile and your own funds", "sie"], ["Search for suitable businesses and approach them", "fiaon"], ["Adjust and compare the accounts", "fiaon"], ["Assess customers, staff and machinery", "fiaon"], ["Check owner and company in the registers", "fiaon"], ["Propose purchase sum and structure", "fiaon"], ["Prepare the documents for the bank", "fiaon"], ["Settle liability, warranties and rights of withdrawal", "partner"], ["Draft the purchase agreement", "partner"], ["Talk to the owner about the handover period", "sie"], ["Sign or decline", "sie"]],
    },
    {
      art: "umfang", h2: "Support through to your first day as owner.",
      text: "If you decide against a company after the review, our work ends at that point. A no at the right moment is part of the service. If you would like to keep searching, we agree that afresh.",
      stufen: [{ name: "Search and review", text: "Search profile, selection, review report for the shortlist, structure of the purchase sum." }, { name: "Completion", text: "Negotiation, the meeting with the bank and the handover through to your first day as owner." }],
      enthalten: ["Search via sale platforms and direct approaches", "Review report with traffic light and effect on the purchase sum", "Documents for the meeting with your bank", "Support during the negotiation", "Plan for the first hundred days"],
      nicht: ["Purchase agreement: that is for your lawyer", "Tax structuring: that is for your tax adviser", "Technical surveys of machinery and buildings", "Notary and register costs"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "What we do not take on.",
      punkte: [
        { titel: "No investments", text: "We support people and companies who want to run a business. We do not arrange shareholdings as an investment." },
        { titel: "One side only", text: "If the seller is already sitting at our table, we tell you. We do not represent both sides at once in one transaction." },
        { titel: "No verdict without documents", text: "If an owner refuses access to the accounts, our review ends there. That, too, tells you something." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Before you take over a business.",
      fragen: [
        { f: "How much money of my own do I need?", a: "There is no fixed threshold. The more funds of your own, the calmer the instalments and the better the conversation with the bank. The tool above shows how each split affects the business." },
        { f: "What is a seller’s loan?", a: "The previous owner leaves part of the purchase sum outstanding and receives it in instalments. That eases your financing and shows that the owner, too, believes in the business. The lawyer settles the security for it." },
        { f: "Shares or only the business: what is the difference?", a: "With the shares you acquire the company together with its past. If you acquire only machines, customers and contracts, part of that past stays with the seller, but every contract has to be transferred. Which form fits is a matter for your lawyer and your tax adviser, working from our review." },
        { f: "I have already found a company. Can you come in at that point?", a: "Yes. Then the search falls away and we begin with the review. If all you need is a look at the other side, the service “Checking business partners” may be enough." },
        { f: "What happens after I take over?", a: "The plan for the first hundred days names whom you speak to first, which contracts are coming up and which figures you want to see every week. If you wish, we stay alongside you afterwards with an interim finance lead." },
      ],
    },
  ],
  verwandt: ["geschaeftspartner-pruefen", "nachfolge", "firmenfinanzierung"],
  schluss: { h2: "Do you already have a business in view?", text: "With a name or without: in the call we clarify what you are looking for, what you bring to it and what size fits.", bild: "steg" },
};
export default s;
