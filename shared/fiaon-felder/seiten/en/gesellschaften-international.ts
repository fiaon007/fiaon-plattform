import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "gesellschaften-international",
  seo: {
    titel: "Company abroad: UK, Estonia, Switzerland — FIAON Global",
    beschreibung: "Company formation abroad: Ltd, OÜ, Swiss GmbH or the Emirates. Share capital, presence and deadlines compared, with partners on the ground.",
  },
  held: {
    form: "geteilt", bild: "london", alt: "The towers of the City of London in evening light above the roofs of the old town.",
    bilder: [{ bild: "london", name: "United Kingdom", zeile: "Limited" }, { bild: "tallinn", name: "Estonia", zeile: "OÜ" }, { bild: "zuerich", name: "Switzerland", zeile: "GmbH" }, { bild: "dubai", name: "Emirates", zeile: "Free-zone or mainland" }],
    h1: "The country follows", h1b: "the business.",
    lead: "Not every project belongs in the US. Together with you we examine which location fits, and we carry out the formation with partners on the ground.",
    werkzeug: { titel: "Compare countries", zeile: "Purpose, capital, presence, deadlines" },
  },
  abschnitte: [
    {
      art: "vergleich", ton: "papier", h2: "Four legal forms side by side.", lead: "You can form a company in any of these countries. The differences show in the capital, in who may represent the company and in what falls due every year afterwards.",
      kopf: ["", "United Kingdom", "Estonia", "Switzerland", "Emirates"],
      zeilen: [
        ["Legal form", "Private limited company", "Osaühing (OÜ)", "GmbH", "Free-zone company (in a special economic zone) or mainland company (outside one)"],
        ["Share capital", "One share is enough", "€0.01 per shareholder", "CHF 20,000, fully paid in", "Depending on zone and activity"],
        ["Representation", "Director may live abroad", "Management from abroad, as a rule with a contact person in Estonia", "One authorised signatory resident in Switzerland", "Manager depending on the licence"],
        ["Address", "Registered office in the country", "Registered address, in the country or through the contact person", "Seat in a Swiss municipality", "Office or desk depending on the licence"],
        ["Every year", "Annual accounts and confirmation statement, the yearly check of the company’s details", "Annual report to the register", "Annual financial statements and tax return", "Licence and tax return"],
      ],
      fuss: "As at December 2026, according to the UK register Companies House, Estonia’s e-Residency programme, the Swiss Confederation’s SME portal and the government portal of the Emirates.",
    },
    { art: "werkzeug", ton: "tiefe", h2: "Which location is worth considering?", lead: "Choose your purpose and tick what is possible. The countries rearrange themselves by four criteria.", hinweis: "Your purpose counts three times. Capital, presence and deadlines count once each. If two countries tie, the one that meets more criteria comes first. Tax consequences are not included: they depend on where the company is managed from.", klartext: "The country comparison ranks five locations by purpose, capital, presence and annual effort, with the purpose counting three times: the US with an LLC, the United Kingdom with a limited company, Estonia with an OÜ, Switzerland with a GmbH and CHF 20,000 share capital, the Emirates with a free-zone or mainland company. For each country it names capital, representation, annual obligations and the first step." },
    {
      art: "text", ton: "nacht", auge: "The tax question", h2: "A letterbox is not enough.",
      absaetze: [
        "A company can be registered in Tallinn and still be liable to tax in Germany. Besides the registered seat, the German Corporation Tax Act asks about the place of management, that is, where the day-to-day decisions are made.",
        "Anyone who lives in Munich and alone determines the company’s affairs there is, as a rule, managing it from Munich. That is why the first question is who manages the company, from where and with what resources in the country.",
        "The answer comes from your tax adviser together with a colleague in the target country. We prepare the facts and align the formation with it.",
      ],
      seite: { titel: "Settled before the formation", punkte: ["Who decides in day-to-day business?", "Where does this person live?", "What premises, staff and contracts are there in the country?", "Where are the customers, where are the goods stored?", "Which reports does the country of residence require?"] },
    },
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "saeule", auge: "Your documents", h2: "From comparison to registered company.",
      lead: "Five documents accompany the engagement. You receive the first before a country is chosen.",
      vermerk: "Sample sheets with an invented business. Official fees as at December 2026.",
      punkte: [
        { titel: "Location comparison", text: "Two or three countries, measured against your requirements. With the reasons why a country drops out.", blatt: { titel: "Location comparison", unter: "Lumenwerk, learning software for businesses in the EU", teile: [{ t: "tabelle", kopf: ["Criterion", "Estonia", "Switzerland"], z: [["Customers in the EU", "Yes", "Partly"], ["Share capital tied up", "No", "CHF 20,000"], ["Representation in the country", "Contact person", "Resident person"], ["Administration each year", "Low", "Medium"]] }, { t: "zwischen", s: "Result" }, { t: "text", s: "Estonia meets all four requirements. Switzerland remains sensible as soon as staff work there." }] } },
        { titel: "Statement of facts for tax", text: "Two pages that your tax adviser and their colleague abroad can read together.", blatt: { titel: "Management and substance", unter: "Basis for the tax assessment", teile: [{ t: "liste", z: ["Management: one person, resident in Hamburg", "Decisions: product and contracts in Hamburg", "In the country: contact person, no staff"] }, { t: "ampel", z: [["Place of management", "rot"], ["Permanent establishment in Germany", "gelb"], ["VAT in the EU", "gelb"]] }, { t: "text", s: "Open points go to the tax advisers of both countries before registration." }] } },
        { titel: "Formation documents", text: "Articles, shares, representation. Drafted by the partner in the country, explained in plain English.", blatt: { titel: "Documents for registration", unter: "Osaühing, commercial register, Tallinn", teile: [{ t: "haken", z: [["Name checked and reserved", true], ["Articles in two languages", true], ["Shareholder’s digital ID card", true], ["Contact person named", true], ["Activity chosen under EMTAK", true]] }, { t: "tabelle", z: [["State fee for registration", "€265"], ["Filed", "Electronically"]] }] } },
        { titel: "Register extract", text: "Proof that the company exists and of who represents it.", blatt: { titel: "Extract from the register", unter: "Certified translation enclosed", teile: [{ t: "tabelle", z: [["Company name", "Lumenwerk OÜ"], ["Seat", "Tallinn"], ["Management board", "One person, acting alone"], ["Financial year", "Calendar year"]] }, { t: "stempel", s: "Registered" }] } },
        { titel: "The company’s calendar", text: "Reports, fees and returns in the country and at home, arranged by date.", blatt: { titel: "Obligations in the first year", unter: "Country and residence together", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Report in the country of residence", 1, 2], ["Estonian annual report", 1, 2], ["VAT", 1, 4], ["Renew the contact person", 4, 1]] }, { t: "text", s: "The annual report is due even if the company has not yet been active." }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "How the company comes into being.",
      schritte: [
        { titel: "Purpose and country", text: "We go through your project: customers, goods, staff, capital. Two or three countries remain, sometimes none." },
        { titel: "Tax assessment", text: "Your tax adviser and a colleague in the target country assess management, permanent establishment and reporting obligations. Only then do we proceed." },
        { titel: "Documents", text: "Identity document, proof of address and business plan from you. Articles, shares and representation from the partner in the country." },
        { titel: "Registration", text: "Identity verification, notary or digital signature, depending on the register. After that the extract is issued." },
        { titel: "Operation", text: "Prepare the documents for the account, have the tax numbers applied for, enter the deadlines. We remain your contact for all countries." },
      ],
    },
    { art: "bildband", bild: "pass", film: "pass", alt: "A pass road in the Alps with the last sun on the peaks.", satz: "In Switzerland your company needs someone who lives there.", zeile: "At least one authorised signatory must be resident. That is why the formation begins with the question of who takes on this role." },
    {
      art: "fakten", ton: "tiefe", h2: "What registers and tax offices require.",
      punkte: [
        { wert: "£100", label: "is what the UK register, Companies House, charges to register a limited company online", quelle: "GOV.UK, Companies House fees, as at September 2026", url: "https://www.gov.uk/government/publications/companies-house-fees/companies-house-fees" },
        { wert: "30 June", label: "is the last day for the annual report in Estonia if the financial year is the calendar year", quelle: "Centre of Registers and Information Systems, Estonia", url: "https://www.rik.ee/en/e-business-register/annual-report" },
        { wert: "20,000", label: "francs of share capital must be paid in full by a Swiss GmbH on formation", quelle: "SME Portal of the Swiss Confederation", url: "https://www.kmu.admin.ch/en/legal-form-limited-liability-company" },
        { wert: "9%", label: "corporate tax is levied by the Emirates on profits above 375,000 dirhams", quelle: "Government portal u.ae, as at October 2026", url: "https://u.ae/en/information-and-services/finance-and-investment/taxation/corporate-tax" },
      ],
    },
    {
      art: "rollen", ton: "nacht", h2: "Your contact and the partners in each country.", partner: "Partner licensed in the country",
      aufgaben: [["Describe project, customers and capital", "sie"], ["Compare countries and give reasons for exclusions", "fiaon"], ["Prepare the statement of facts for the tax advisers", "fiaon"], ["Assess the tax consequences", "partner", "Tax advisers"], ["Decide on the country", "sie"], ["Draft articles and formation documents", "partner"], ["Collect and check documents and have them translated", "fiaon"], ["Verify your identity, pay in the capital", "sie"], ["File the registration", "partner"], ["Prepare the account documents", "fiaon"], ["Keep the deadline calendar for all countries", "fiaon"]],
    },
    {
      art: "umfang", h2: "What is included, country by country.",
      text: "The location comparison is part of the engagement. Before anything is filed, the proposal states which costs arise in the country.",
      stufenArt: "wahl", stufen: [{ name: "United Kingdom or Estonia", text: "Comparison, documents, registration with the partner, deadline calendar." }, { name: "Switzerland", text: "In addition, coordination with notary and commercial register, and the search for a representative resident in the country." }, { name: "Emirates", text: "The scope depends on zone, licence and number of residence permits." }],
      enthalten: ["Location comparison with reasons", "Statement of facts for the tax advisers", "Coordination of the partners in the country", "Prepared documents for the account", "Deadline calendar for the first year"],
      nicht: ["State fees, notary and translations", "Share capital", "Tax advisers’ fees", "Contact person, address and representation in the country"],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions about forming abroad.",
      fragen: [
        { f: "Why not a US LLC straight away?", a: "For customers in the US, payments in dollars or a project with American capital, it is often the fitting route. If you sell mainly in the EU or need staff in Zurich, there is more to be said for a location there. That is why the comparison above includes the US." },
        { f: "What is e-Residency?", a: "A digital identity issued by the Estonian state. It allows a company to be formed and run electronically from abroad. It creates neither a right of residence nor a tax residence. You collect the card in person at a pick-up point." },
        { f: "As director of a limited company, do I have to live in the United Kingdom?", a: "No. The company does, however, need a registered office address in the country, and every director must have their identity verified with Companies House." },
        { f: "Can FIAON take on the representation in Switzerland?", a: "No. We help with the search for a suitable person or a fiduciary. Whoever takes on this task bears responsibility as an officer of the company and is entered in the commercial register." },
        { f: "Which reports are added at home?", a: "In Germany a shareholding in a foreign company must be notified to the tax office, as a rule with the tax return. In Switzerland it belongs in the schedule of securities. Your tax adviser clarifies the details." },
        { f: "Do you also look after companies in several countries?", a: "Yes. The deadline calendar takes in every further company, and you keep one point of contact. We provide annual administration country by country." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "nachfolge", "markteintritt-deutschland-schweiz"],
  schluss: { h2: "First the purpose, then the country.", text: "Tell us where your customers are and who is to run the company. We name the countries we would examine further.", bild: "atlantik" },
  quellen: [
    { titel: "GOV.UK, Appoint directors and company secretaries", url: "https://www.gov.uk/limited-company-formation/appoint-directors-and-company-secretaries" },
    { titel: "GOV.UK, Verifying your identity for Companies House", url: "https://www.gov.uk/guidance/verifying-your-identity-for-companies-house" },
    { titel: "GOV.UK, Prepare annual accounts for a private limited company", url: "https://www.gov.uk/prepare-file-annual-accounts-for-limited-company" },
    { titel: "e-Residency, Costs and fees", url: "https://learn.e-resident.gov.ee/hc/en-gb/articles/360000625118-Costs-fees" },
    { titel: "§ 1 KStG, place of management or registered seat in Germany", url: "https://www.gesetze-im-internet.de/kstg_1977/__1.html" },
    { titel: "§ 10 AO, place of management", url: "https://www.gesetze-im-internet.de/ao_1977/__10.html" },
  ],
};
export default s;
