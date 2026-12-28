import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "software",
  seo: {
    titel: "Software and agencies: customers in the US — FIAON Global",
    beschreibung: "What a US customer’s procurement team asks software firms and agencies: tax form, contract, insurance, data protection. With a self-test.",
  },
  held: {
    form: "weit", bild: "rechner", film: "rechner", alt: "A dark aisle in a data centre with fine blue lights, a bright door at the far end.", lage: "0% 50%", lageHandy: "50% 50%",
    h1: "Procurement", h1b: "still has questions.",
    lead: "The demo went well, the team in Austin wants to start. Then a file with forty lines arrives, and the answers are missing.",
    werkzeug: { titel: "Open the questionnaire", zeile: "Nine questions from US procurement" },
  },
  abschnitte: [
    {
      art: "werkzeug", ton: "papier", auge: "The self-test", h2: "Could you answer today?", lead: "Nine lines from the form with which companies in the US take on new suppliers. Answer as things stand today.",
      hinweis: "The form is a reconstruction. Every company has its own, and the subjects resemble one another.",
      klartext: "Nine subjects: tax form W-9 or W-8, an account in US dollars, liability insurance with cover in the US, a master agreement under the law of a state, evidence of information security, a data processing agreement, availability during US hours, an address in the US and invoices carrying a PO number. For each subject it says what is meant and who helps with it.",
    },
    { art: "satz", ton: "nacht", text: "Your American customer wants to know whether someone will still pick up the telephone tomorrow.", dazu: "A company in the country, a contract in their language and a number with their area code give them the answer." },
    {
      art: "fakten", ton: "tiefe", auge: "W-9 and W-8BEN-E", h2: "Which tax form applies to you?",
      punkte: [
        { wert: "W-9", label: "With this form a US payee gives its customer its US tax number. Usual when your US company issues the invoice and is taxed there as a corporation.", quelle: "IRS, Form W-9", url: "https://www.irs.gov/forms-pubs/about-form-w-9" },
        { wert: "W-8BEN-E", label: "With this form a foreign company documents its status for US withholding tax. Usual when you invoice from Europe. If an LLC belongs solely to your company, it is usually your company that provides the Form W-8, not the LLC.", quelle: "IRS, Form W-8BEN-E", url: "https://www.irs.gov/forms-pubs/about-form-w-8-ben-e" },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "zeilen", h2: "Reasons for a first conversation.",
      punkte: [
        { titel: "The first large US customer asks for a contract.", text: "With a company in the US, by the end of the month please. We tell you what is feasible by then and what is not.", bild: "siegel" },
        { titel: "Investors ask for a Delaware company.", text: "Before your company moves to Delaware, tax at home has to be on the table. Presentation, model and data room follow after that.", bild: "delaware" },
        { titel: "Sales is to be based in New York.", text: "One person, one contract, one registration in the state. Payroll, insurance and filings come with it.", bild: "nacht" },
        { titel: "Income in dollars, salaries in euros.", text: "The exchange costs you every month. Part of that falls away when you pay dollar costs directly from your dollar income.", bild: "muenzen" },
        { titel: "The agency grows, the cash does not keep pace.", text: "Look thirteen weeks ahead before the next hire is signed.", bild: "loft" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Invoice from Europe or from the US?", betont: 2,
      kopf: ["", "Your business invoices directly", "Your US company invoices"],
      zeilen: [
        ["Tax form", "W-8BEN-E", "W-9 or the parent’s W-8, depending on taxation"],
        ["Contracting party for the customer", "Abroad", "In their own country"],
        ["Payment", "International transfer", "Domestic payment in US dollars"],
        ["Effort for you", "Low", "Bookkeeping, filings, intercompany charging with the parent"],
        ["Liability", "Falls on the European business", "Starts with the US company"],
        ["Suits you when", "Individual projects are running", "Several customers or a master agreement are coming up"],
      ],
      fuss: "A US accountant (CPA) settles which form applies. Where the profit is taxed depends on where the work is done and where decisions are made. The CPA reviews that with your tax adviser.",
    },
    { art: "bildband", bild: "atlantik", film: "atlantik", alt: "The dark blue Atlantic between Europe and America, seen from the edge of space.", satz: "Six hours lie between Hamburg and Boston.", zeile: "You can see them as an obstacle. Or as a night shift that fixes bugs while the customer sleeps." },
    {
      art: "exponat", ton: "tiefe", form: "tisch", h2: "The file for procurement.", lead: "Put together once, it is on hand for every further US customer.", vermerk: "Samples from an invented software company.",
      punkte: [
        { titel: "The vendor sheet", text: "Everything procurement types into its system.", blatt: { titel: "Vendor Sheet", unter: "Kelp Systems Inc., Delaware", teile: [{ t: "tabelle", z: [["Tax form", "W-9, attached"], ["Payment terms", "Net 30"], ["Currency", "USD"], ["Insurance", "Certificate attached"], ["Support hours", "8 am to 6 pm ET"]] }, { t: "stempel", s: "Complete" }] } },
        { titel: "The security answers", text: "Thirty recurring questions, answered properly once.", blatt: { titel: "Security Answers", unter: "Extract", teile: [{ t: "haken", z: [["Multi-factor sign-in", true], ["Encrypted backups", true], ["List of sub-processors", true], ["Third-party audit report", false]] }, { t: "text", s: "Audit report planned for the autumn. Until then, a self-assessment with evidence." }] } },
        { titel: "The contract framework", text: "A Master Services Agreement, written by the US attorney, understood by you.", blatt: { titel: "Reading guide to the MSA", unter: "Five places that can cost money", teile: [{ t: "liste", z: ["Cap on liability", "Rights in the source code", "Indemnity against third-party claims", "Termination without cause", "Jurisdiction"] }, { t: "text", s: "For each place: what is usual and where you can give way." }] } },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Before the first US contract.",
      fragen: [
        { f: "LLC or corporation?", a: "For selling to US customers an LLC is often enough. If you want to raise venture capital, investors usually expect a corporation in Delaware. Settle this before formation: a change is possible, but laborious." },
        { f: "Is our privacy policy under European law enough?", a: "Procurement needs more than that: a data processing agreement and answers on security. A lawyer handles the legal review, and we compile the documents with you." },
        { f: "Do we need a SOC 2 report?", a: "Large customers ask for one, smaller ones are often content with a self-assessment. The report is produced by a licensed auditor. We help you judge from which customer onwards it is worth having." },
        { f: "There are four of us. Is that too early?", a: "With one paying customer in the US it is not too early. Without a single one it usually is. In that case we talk about your first customer conversations rather than about a company." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "website-us-nummer", "investorenunterlagen"],
  schluss: { h2: "Is the questionnaire already in your inbox?", text: "Bring it along. We go through the lines together, and afterwards you know what is missing.", bild: "rechner" },
  quellen: [
    { titel: "IRS, About Form W-9", url: "https://www.irs.gov/forms-pubs/about-form-w-9" },
    { titel: "IRS, Form W-9 (March 2024), page 3: LLC with a foreign owner", url: "https://www.irs.gov/pub/irs-pdf/fw9.pdf" },
    { titel: "IRS, About Form W-8BEN-E", url: "https://www.irs.gov/forms-pubs/about-form-w-8-ben-e" },
  ],
};
export default s;
