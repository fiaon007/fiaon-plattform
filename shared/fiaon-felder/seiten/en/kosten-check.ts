import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "kosten-check",
  seo: {
    titel: "Business cost review: running costs checked — FIAON Global",
    beschreibung: "Business cost review: energy, telephone, insurance, payment fees and software. We read your contracts and invoices and show where a change is possible.",
  },
  held: {
    form: "spalte", bild: "leitungen", film: "leitungen", alt: "Pipes and valves in a plant room.",
    h1: "Costs that nobody", h1b: "looks at any more.",
    lead: "Electricity, telephone, insurance policies, card fees, software: much keeps running because it once ran. We read every invoice and set out for you what can stay and what cannot.",
    werkzeug: { titel: "Set your cost blocks", zeile: "Five sliders, one ranking" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "tiefe", form: "streifen", auge: "The cause", h2: "Costs grow where nobody is responsible.",
      lead: "A new supplier is negotiated; a running contract is simply debited. Four places where something builds up over the years.",
      punkte: [
        { titel: "After the move", text: "The old line keeps running, the new meter sits on the default supply tariff, and the two invoices go to different people.", bild: "eingang" },
        { titel: "After growth", text: "One site becomes three. Each has its own contract for telephone, till and maintenance; none knows the terms of the others.", bild: "halle" },
        { titel: "After someone leaves", text: "Whoever leaves the company takes their knowledge with them. The login, the telephone number and the licence remain and are billed monthly.", bild: "loft" },
        { titel: "After a claim", text: "One policy was added, then another. Today two contracts cover the same risk, and another risk is covered by none.", bild: "etage" },
      ],
    },
    {
      art: "werkzeug", ton: "nacht", h2: "Where we would look first.",
      lead: "Set your annual costs roughly and say how long ago you last compared. The pipes show where most of the money flows.",
      hinweis: "The ranking follows from the annual sum and the age of each contract. The assumed difference is your own assumption, not a result and not a statement about your business. No details are sent.",
      klartext: "The tool asks about five cost blocks: energy, telephone and internet, insurance, payment fees, software and maintenance. The annual sum and the date of the last comparison produce a ranking of where a review is most worthwhile.",
    },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "A folder of invoices becomes four sheets.",
      lead: "Nothing more is needed to act: a list, an assessment, a calendar and the letters to match.",
      vermerk: "Sample sheets; all details are invented.",
      punkte: [
        { titel: "The list of contracts", text: "Every running contract with its cost, term and purpose. Often this is the first time such a list exists.", blatt: { titel: "All running contracts", unter: "Sample bakery, three branches", teile: [{ t: "tabelle", kopf: ["Contract", "Per year", "Ends"], z: [["Electricity, three meters", "€64,000", "12/2027"], ["Insurance, seven policies", "€18,600", "01/2027"], ["Card payments, five terminals", "€14,300", "Open-ended"], ["Software and maintenance, thirteen", "€7,200", "Monthly"], ["Telephone, nine lines", "€5,900", "Monthly"]] }, { t: "zahl", w: "€110,000", l: "running costs in the blocks examined" }] } },
        { titel: "The assessment", text: "Green stays, amber is negotiated, red goes. Each colour comes with its reasons.", blatt: { titel: "What can stay", unter: "Assessment by contract", teile: [{ t: "ampel", z: [["Electricity, main site", "gruen"], ["Business liability insurance", "gruen"], ["Card terminals, terms", "gelb"], ["Two lines without a user", "rot"], ["Maintenance for an oven already sold", "rot"], ["Second electronics policy", "rot"]] }, { t: "text", s: "The electricity contract is well negotiated and stays as it is. That, too, is a result." }] } },
        { titel: "The deadline calendar", text: "When each contract can be changed. After this, none renews unnoticed.", blatt: { titel: "When something can be changed", unter: "The next twelve months", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Telephone", 1, 1], ["Card terminals", 1, 2], ["Policies", 3, 1], ["Maintenance", 2, 1], ["Electricity", 4, 1]] }, { t: "liste", z: ["Telephone: can be ended monthly since March", "Policies: main renewal date in January, notice deadline in autumn", "Electricity: new tender in the fourth quarter"] }] } },
        { titel: "The letters", text: "Finished drafts addressed to the providers. You read, sign and send.", blatt: { titel: "Ready for signature", unter: "Six letters to five providers", teile: [{ t: "haken", z: [["Request for new terms, card terminals", true], ["Notice of termination, two telephone lines", true], ["Notice of termination, oven maintenance contract", true], ["Enquiry about the duplicate policy, through the broker", true], ["Cancellation of three software logins", false]] }, { t: "text", s: "Each letter states the contract number, the deadline and the confirmation requested." }, { t: "stempel", s: "For approval" }] } },
      ],
    },
    {
      art: "fakten", ton: "nacht", h2: "Three rules that open up running contracts.",
      punkte: [
        { wert: "One month", label: "of notice is enough for telephone and internet contracts once the initial term is over and the contract continues by tacit renewal.", quelle: "§ 56(3) Telekommunikationsgesetz, as at December 2026", url: "https://www.gesetze-im-internet.de/tkg_2021/__56.html" },
        { wert: "Three years", label: "As a rule, an insurance contract does not bind the business for longer. It can be terminated at the end of the third and every following year, with three months’ notice. For large risks the contract may provide otherwise.", quelle: "§ 11(4) Versicherungsvertragsgesetz, as at December 2026", url: "https://www.gesetze-im-internet.de/vvg_2008/__11.html" },
        { wert: "0.3%", label: "of the transaction value is the most banks may charge one another for consumer credit cards; for debit cards it is 0.2 per cent. Your provider sets the rest of the fee.", quelle: "Regulation (EU) 2015/751, summary on EUR\u2011Lex", url: "https://eur-lex.europa.eu/summary/EN/24040603_1" },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "A box goes in, a ranking comes out.",
      schritte: [
        { titel: "Hand over", zeit: "At the start", text: "You send us the invoices of the last twelve months, just as they are. Sorting is part of our work." },
        { titel: "Match", zeit: "In the first week", text: "Every invoice is matched to its contract, every contract to a purpose and a person in the business. Whatever cannot be matched already stands out here." },
        { titel: "Compare", zeit: "In the second week", text: "We set your terms against those that providers quote in writing today to a business of your size. Insurance policies are looked at by a licensed broker." },
        { titel: "Present", zeit: "At the end", text: "One hour, four sheets, one ranking. You say yes or no to each item, and only your yes sets anything in motion." },
      ],
    },
    {
      art: "beispiel", ton: "papier", h2: "A bakery, three branches, one forgotten oven.",
      lead: "The oven had been sold; its maintenance contract had not. Added to that were two lines with no telephone attached, three card terminals from a branch that had closed, and a duplicate policy.",
      zahlen: [{ wert: "€110,000", label: "running costs in five blocks, thirty-seven contracts" }, { wert: "4", label: "contracts of no use at all to the business" }, { wert: "€9,840", label: "a year fall away with these four contracts" }],
      text: ["The largest item, electricity, stayed unchanged: the contract had been well negotiated."],
      vermerk: "Worked example with an invented company: maintenance €4,720, policy €2,300, card terminals €1,680, lines €1,140. Another business gives a different picture, including one with no change at all.",
    },
    {
      art: "vergleich", ton: "tiefe", auge: "In detail", h2: "Five blocks, five different questions.",
      kopf: ["Cost block", "What we read", "What we look for", "Who acts afterwards"],
      zeilen: [
        ["Energy", "Annual statement, meters, term", "Default supply after a move or the end of a contract", "You, with our side-by-side comparison"],
        ["Telephone and internet", "Line items for each connection", "Lines and SIM cards without a user", "You, with a finished letter"],
        ["Insurance", "Policies, sums insured, excess", "Duplicate cover and open gaps", "A licensed broker"],
        ["Payment fees", "Statement by card type and terminal", "Standing charges, minimum turnover, old terminals", "You, with our enquiry to the provider"],
        ["Software and maintenance", "Licences, logins, inspection intervals", "Logins of former employees, equipment already sold", "You or your IT administrator"],
      ],
    },
    { art: "bildband", bild: "leitungen", film: "leitungen", alt: "Valves and pipes in warm light.", lage: "30% 60%", satz: "Some valves are open only because nobody ever turned them off.", zeile: "That is why the review begins with the question of what a contract is still for today." },
    {
      art: "rollen", ton: "tiefe", h2: "Your effort: one box and one hour.", partner: "Licensed broker",
      aufgaben: [["Hand over the invoices of the last twelve months", "sie"], ["Match invoices to contracts", "fiaon"], ["Draw up the list of contracts with their terms", "fiaon"], ["Request comparison quotes for energy, telephone and card payments", "fiaon"], ["Look through the policies for gaps and duplicates", "partner"], ["Give reasons for the assessment of each contract", "fiaon"], ["Prepare the letters to the providers", "fiaon"], ["Say yes or no to each contract", "sie"], ["Enter the deadlines for the next twelve months", "fiaon"]],
    },
    {
      art: "umfang", h2: "Five cost blocks, one report.",
      text: "We work without a share of any saving. That lets us call a good contract good, and we have no need to find what is not there.",
      enthalten: ["Review of the invoices from twelve months", "List of contracts, assessment and deadline calendar", "Drafts of the letters to your providers", "One meeting in which we go through every item"],
      nicht: ["Arranging insurance: that is for a licensed broker", "Technical alterations, for instance to heating or meters", "Negotiations on wages, rent or the purchase of goods"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "What we make clear beforehand.",
      punkte: [
        { titel: "No figure in advance", text: "Before the review nobody knows the result. So we name no sum until we have read your invoices." },
        { titel: "Cover comes first", text: "A policy goes only if its risk is covered elsewhere. The broker confirms that in writing before you give notice." },
        { titel: "Your providers remain yours", text: "We do nothing behind your back. Every enquiry goes out with your knowledge and in your name." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions before the review.",
      fragen: [
        { f: "Do I have to sort the invoices first?", a: "No. A box, a folder or access to your document archive is enough. If anything is missing, we tell you what the gap is and which provider will send a copy." },
        { f: "Are you paid by the providers you name?", a: "No. We are paid for the review, and by nobody else. The broker settles with the insurers under the broker’s own rules and discloses this." },
        { f: "Is this worthwhile for a small business?", a: "If your running costs across the five blocks come to a low five-figure sum in total, we talk beforehand about whether the effort is in proportion. Often a list that you keep yourself is then enough." },
        { f: "What about staff, rent and materials?", a: "These costs depend on the way your company works. They belong in a business review, not in a review of contracts." },
        { f: "How often should this be repeated?", a: "With the deadline calendar, usually not as a whole. You see each contract in good time before it renews and then take up only that one." },
      ],
    },
  ],
  verwandt: ["finanzleitung-auf-zeit", "standortbestimmung", "ki-im-unternehmen"],
  schluss: { h2: "A box of invoices is enough to begin.", text: "Tell us which contracts you have gone longest without reading. That is where we start.", bild: "archiv" },
};
export default s;
