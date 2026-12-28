import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "markteintritt-deutschland-schweiz",
  seo: {
    titel: "Market entry: Germany and Switzerland — FIAON Global",
    beschreibung: "Market entry in Germany and Switzerland for companies from the US and the UK: legal form, register, tax number, staff and sales, put in order.",
  },
  held: {
    form: "weit", bild: "frankfurt", film: "frankfurt", alt: "Empty office floor at blue hour, the towers of Frankfurt am Main behind the glass front.", lage: "50% 50%", lageHandy: "70% 50%",
    h1: "Your company,", h1b: "at home here.",
    lead: "For companies from the US and the UK that want to sell, hire and invoice in Germany or Switzerland. We put the route in order, from the notary’s appointment to the first contract.",
    werkzeug: { titel: "Compare legal forms", zeile: "By plans, country and team" },
  },
  abschnitte: [
    {
      art: "text", ton: "papier", h2: "Some things run in a different sequence here.",
      absaetze: [
        "In Delaware a company exists within a few days, and the account follows. In Germany the route begins with the notary, leads via an account holding the paid-in capital to the commercial register, and from there to the tax office. Anyone who knows the sequence does not lose a month.",
        "Then there are expectations that nobody spells out. Business customers look at your VAT number, legal notice (Impressum) and address before they set up a new supplier. Some of this is required by law, some of it is habit. Applicants read the employment contract sentence by sentence.",
        "We translate in both directions: we explain to your team in Austin or Manchester why a step is needed, and to the offices here who you are.",
      ],
      seite: { titel: "What business partners here check first", punkte: ["Entry in the commercial register", "Legal notice and privacy notice", "VAT number on the invoice", "A contact with a German telephone number", "Contract and documents in German"] },
    },
    {
      art: "lagen", ton: "nacht", form: "paar", h2: "Who market entry is worthwhile for.",
      punkte: [
        { titel: "You already have customers here.", text: "Orders come in online or from a trade fair. Now the first corporate group requires a supplier established in the country." },
        { titel: "You want to hire someone.", text: "A head of sales in Munich or Zurich needs an employer that pays wage tax and insurance contributions here." },
        { titel: "Your distribution partner is no longer enough.", text: "They opened the market, but know every customer better than you do. With a company of your own, you move closer." },
        { titel: "You need a base in the EU.", text: "Since Brexit this has applied to British suppliers in particular: goods, data and authorisations often require an address in the Union." },
      ],
    },
    {
      art: "fakten", ton: "papier", h2: "What is required here.",
      punkte: [
        { wert: "Half", label: "paid in is enough to register a German GmbH: at least €12,500 of the €25,000 share capital.", quelle: "§§ 5 and 7 GmbHG", url: "https://www.gesetze-im-internet.de/gmbhg/BJNR004770892.html" },
        { wert: "In full", label: "is how the share capital of a Swiss GmbH must be paid in as early as formation, at least CHF 20,000.", quelle: "Swiss Confederation, SME Portal", url: "https://www.kmu.admin.ch/en/llc-responsibility-share-capital-establishment" },
        { wert: "One", label: "person resident in Switzerland must be able to represent the Swiss company.", quelle: "Arts. 814 and 718, Swiss Code of Obligations", url: "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/en" },
        { wert: "Worldwide", label: "turnover is what counts: from CHF 100,000 a year, foreign companies supplying in Switzerland generally become liable for VAT. Exceptions apply to certain services.", quelle: "Swiss Federal Tax Administration", url: "https://www.estv.admin.ch/en/vat-liability-foreign-companies" },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "Which form will carry your plans?", lead: "Choose country, plans and team size. The comparison ranks the options and gives one reason for and one against each.", hinweis: "The comparison shows the commercial side; the weighting is our assessment. Your individual case is a matter for a local lawyer and tax adviser.", klartext: "The comparison covers commercial agency, branch, German GmbH, and Swiss GmbH and AG. An agency suits first tests; a company of your own suits a permanent team and large contracts. A German GmbH requires €25,000 in share capital, a Swiss GmbH 20,000 francs, a Swiss AG 100,000 francs." },
    {
      art: "exponat", ton: "nacht", form: "stapel", bild: "tisch", h2: "The entry plan, sheet by sheet.",
      lead: "Bilingual, so that your head office and your partners here open the same page.",
      vermerk: "Sample sheets with an invented company and invented figures.",
      punkte: [
        { titel: "The decision on the legal form", text: "Three options side by side, with the reasoning your board wants to read.", blatt: { titel: "GmbH, branch or agency", unter: "Example: software firm from Austin, six employees planned", teile: [{ t: "tabelle", kopf: ["", "GmbH", "Branch", "Agency"], z: [["Head office liable", "No", "Yes", "Yes"], ["Capital", "€25,000", "None", "None"], ["Notary", "Yes", "Yes", "No"], ["Appeal to applicants", "Strong", "Medium", "Low"], ["Running effort", "Higher", "Medium", "Low"]] }, { t: "zwischen", s: "Reasoning" }, { t: "text", s: "Six hires and two corporate groups as target customers speak for the GmbH. An agency does not hire anyone for you." }, { t: "stempel", s: "Chosen: GmbH" }] } },
        { titel: "Costs of the first twelve months", text: "What the first year costs, item by item, for the location you choose.", blatt: { titel: "Budget for the first year", unter: "Frankfurt location, in euros", teile: [{ t: "balken", z: [["Staff", 100, "412,000"], ["Office", 9, "38,000"], ["Notary, lawyer", 3, "9,500"], ["Bookkeeping", 4, "14,400"], ["Sales", 15, "61,000"]] }, { t: "zahl", w: "€534,900", l: "Total requirement in the first year, excluding share capital" }, { t: "text", s: "Staff accounts for more than three quarters. Every position is tied to a revenue target." }] } },
        { titel: "The map of the offices", text: "Which office comes when, and what it wants to see.", blatt: { titel: "From office to office", unter: "Sequence for a GmbH", teile: [{ t: "plan", spalten: ["Jan", "Feb", "Mar", "Apr"], z: [["Apostille, translation", 1, 1], ["Notary and account", 2, 1], ["Commercial register", 2, 2], ["Trade office", 3, 1], ["Tax office", 3, 2], ["Social insurance", 4, 1]] }, { t: "text", s: "With a foreign parent company, the tax office often has questions. A lease and a first customer contract help." }] } },
        { titel: "The first twenty conversations", text: "Arranged by sector, each company with a reason for the first conversation.", blatt: { titel: "Target customers, Rhine-Main", unter: "Selected by sector and need", teile: [{ t: "tabelle", kopf: ["Sector", "Firms", "Reason"], z: [["Mechanical engineering", "7", "Change of system"], ["Logistics", "6", "New site"], ["Retail", "4", "US supplier"], ["Associations", "3", "Guest talk"]] }, { t: "haken", z: [["Covering letter in German", true], ["Conversation guide", true], ["Appointments for the first week", false]] }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "klebend", h2: "How your company sets up here.", lead: "Using the example of a German GmbH with a parent company in the US.",
      schritte: [
        { titel: "Plans and form", zeit: "Month one", text: "With you we settle aim, budget and legal form, and ask lawyer and tax adviser for their assessment.", bild: "zettel" },
        { titel: "The parent company’s documents", zeit: "Month one", text: "Register extract, power of attorney and proof of who may sign for the company, each with an apostille (the international certification) and a translation. Everything that follows waits for these papers, so they come first.", bild: "siegel" },
        { titel: "Notary and capital", zeit: "Month two", text: "The notary records the deed, and the account of the company in formation receives the share capital. An authorised representative can attend on your behalf.", bild: "praegung" },
        { titel: "Register and offices", zeit: "Month three", text: "Entry in the register, trade registration, the tax office’s questionnaire. We keep the deadlines and answer queries where they are commercial in nature.", bild: "archiv" },
        { titel: "First contract", zeit: "Month four", text: "Invoice template, contracts in German, a list of the first people to talk to. From here on, your sales team does the talking.", bild: "empfang" },
      ],
    },
    { art: "bildband", bild: "zuerich", film: "zuerich", alt: "Zurich in the early morning, the river between church towers and mountains.", lage: "50% 60%", satz: "Two countries, two legal systems.", zeile: "Switzerland is not part of the EU. If you begin in both countries, plan each one separately." },
    {
      art: "rollen", ton: "tiefe", h2: "Steer from abroad, be represented here.", lead: "Notary, lawyer and tax adviser work under their own licence and issue their own invoices. We hold the process together.", partner: "Notary, lawyer, tax adviser",
      aufgaben: [["Set the aim, budget and time frame", "sie"], ["Compare legal forms from the commercial side", "fiaon"], ["Review the legal form for law and tax", "partner", "Lawyer, tax adviser"], ["Gather the parent company’s documents", "sie"], ["Arrange apostilles and translations", "fiaon"], ["Appoint the managing directors", "sie"], ["Draft and notarise the articles of association", "partner", "Lawyer, notary"], ["Prepare the account documents", "fiaon"], ["File the tax office’s questionnaire", "partner", "Tax adviser"], ["Select target customers and open conversations", "fiaon"], ["Weekly status in German and English", "fiaon"]],
    },
    {
      art: "umfang", h2: "The entry plan for one country.",
      text: "If you are planning Germany and Switzerland at the same time, we agree the second part in writing before work begins.",
      enthalten: ["Comparison of legal forms with reasoning", "Schedule with all offices and documents", "Budget for twelve months", "Selection of twenty target customers", "Support for the formation through to registration", "Reports in German and English"],
      nicht: ["Charges of notary, register and public offices", "Fees of lawyer and tax adviser", "Share capital", "Recruitment and ongoing payroll"],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "What is not part of our work.",
      punkte: [
        { titel: "No managing director on paper only", text: "We do not provide anyone who only lends their name. Whoever represents your company also works for it." },
        { titel: "Residence and work permits", text: "If you wish to move here yourself, an immigration lawyer takes on that part. We coordinate the schedule with them." },
        { titel: "Regulated sectors", text: "Financial services, medicines, temporary staffing: here the licence comes before the formation." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "What founders from abroad want to know.",
      fragen: [
        { f: "Do I have to travel to Germany to see the notary?", a: "In many cases, no. A notarised power of attorney with apostille is enough for an authorised representative to attend in your place. The notary confirms beforehand what is possible in your case." },
        { f: "Can my US company be the sole shareholder?", a: "Yes. An LLC or corporation can hold all the shares in a GmbH. The notary and the institution will then want to see the whole chain, down to the natural person at the end." },
        { f: "Germany or Switzerland?", a: "Germany, if your customers are in the EU. Switzerland, if your target sector is there, for example pharmaceuticals, commodity trading or wealth management. Both are possible, in that case with two companies." },
        { f: "How long does it take until the first employee?", a: "For a GmbH, allow three to four months once the parent company’s documents are to hand. Urgent hires can run through a licensed employer of record until then." },
        { f: "In which language do we work together?", a: "In English or German, as you prefer. Contracts and submissions to German offices are written in German, and you receive an English reading version alongside." },
      ],
    },
  ],
  verwandt: ["gesellschaften-international", "geschaeftspartner-pruefen", "website-us-nummer"],
  schluss: { h2: "Which country comes first?", text: "A call in English or German, thirty minutes. Afterwards you know which legal form to consider and what to do first.", bild: "frankfurt" },
  quellen: [
    { titel: "GmbH-Gesetz (German Limited Liability Companies Act), §§ 5 and 7", url: "https://www.gesetze-im-internet.de/gmbhg/BJNR004770892.html" },
    { titel: "Handelsgesetzbuch (German Commercial Code), § 13e, branches of foreign corporations", url: "https://www.gesetze-im-internet.de/hgb/__13e.html" },
    { titel: "Swiss Code of Obligations, Arts. 621, 632, 718, 773, 814 and 931", url: "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/en" },
    { titel: "Swiss Federal Act on Private International Law, Art. 160", url: "https://www.fedlex.admin.ch/eli/cc/1988/1776_1776_1776/en" },
    { titel: "Swiss Confederation, SME Portal, GmbH", url: "https://www.kmu.admin.ch/en/llc-responsibility-share-capital-establishment" },
    { titel: "Swiss Confederation, SME Portal, AG", url: "https://www.kmu.admin.ch/en/legal-form-the-limited-company" },
    { titel: "Swiss Federal Tax Administration, tax liability of foreign companies; all accessed 23 December 2026", url: "https://www.estv.admin.ch/en/vat-liability-foreign-companies" },
  ],
};
export default s;
