import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "geschaeftspartner-pruefen",
  seo: {
    titel: "Checking business partners before you sign — FIAON Global",
    beschreibung: "Business partner checks before you pay, deliver or sign: registers, owners, figures, sanctions lists. A written report with a traffic light.",
  },
  held: {
    form: "akte", bild: "etage", film: "etage", alt: "High-rise at night, only one floor lit.", lage: "60% 50%",
    h1: "Know who you are", h1b: "signing with.",
    lead: "We check your counterparty before money moves: registers, owners, figures, sanctions lists, history. You receive a report with a traffic light and clear conditions for the contract.",
    werkzeug: { titel: "Find the scope of the check", zeile: "Four details about your transaction" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "A register extract proves that a company exists. Who is behind it, how much it owes and what became of the same people’s last company is recorded elsewhere. That is where we look.", dazu: "An open question can be settled before you sign. Afterwards it easily turns into a dispute." },
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "tisch", h2: "The report you receive.",
      lead: "Five parts, each with its source and date. The first page is enough for your decision; the rest backs it up.",
      vermerk: "Sample report with an invented company. Structure and depth correspond to the in-depth check.",
      punkte: [
        { titel: "The result on one page", text: "Six areas with a traffic light, and beneath them the overall position in a few sentences. Amber means that a question is still open, and the report names it.", blatt: { titel: "Result of the check", unter: "Nordhafen Handels GmbH, as at 15 December 2026", teile: [{ t: "ampel", z: [["Register and legal form", "gruen"], ["Owners and shareholdings", "gelb"], ["Figures and liabilities", "gelb"], ["Sanctions lists", "gruen"], ["People and history", "rot"], ["Press and proceedings", "gruen"]] }, { t: "zwischen", s: "Overall position" }, { t: "text", s: "Pay the €180,000 in advance only through an escrow account. The managing director previously ran two companies. Both ended in insolvency." }, { t: "stempel", s: "Subject to conditions" }] } },
        { titel: "Register and owners", text: "Who may sign, who holds shares and who stands at the end of the chain. Where there is a link abroad, we also read the other country’s register, as far as it is public.", blatt: { titel: "Who is behind the company", unter: "Commercial register and Estonian register, retrieved on 14 December 2026", teile: [{ t: "tabelle", kopf: ["Shareholder", "Share", "Registered office"], z: [["Nordhafen Holding UG", "60%", "Hamburg"], ["M. Sample", "25%", "Kiel"], ["Baltic Trade OÜ", "15%", "Tallinn"]] }, { t: "zwischen", s: "Changes since 2024" }, { t: "liste", z: ["Managing director changed", "Registered office moved from Kiel to Hamburg", "Share capital unchanged at €25,000"] }, { t: "text", s: "Still open: the Estonian register does not show who ultimately owns Baltic Trade OÜ." }] } },
        { titel: "Figures and liabilities", text: "What the published accounts show, read over five years. Accounts that appear late tell you something too.", blatt: { titel: "The figures over time", unter: "Company register, retrieved on 14 December 2026", teile: [{ t: "kurve", p: [22, 26, 31, 24, 12], p2: [18, 21, 27, 33, 38], von: "2021", bis: "2025" }, { t: "text", s: "Solid line: equity. Dashed line: current liabilities. Since 2024 the liabilities have been higher than the equity." }, { t: "tabelle", z: [["2023 accounts published", "Eleven months late"], ["Equity ratio", "9%"], ["Receivables from shareholders", "€310,000"]] }] } },
        { titel: "People and history", text: "Earlier companies of the people in charge, insolvency notices, published proceedings. Only what is lawfully accessible.", blatt: { titel: "Earlier companies", unter: "Commercial register, retrieved on 15 December 2026", teile: [{ t: "plan", spalten: ["2015", "2018", "2021", "2024"], z: [["Hansa Kontor GmbH", 1, 2], ["Kontor Nord UG", 2, 2], ["Nordhafen Handels GmbH", 4, 1]] }, { t: "liste", z: ["Hansa Kontor GmbH: insolvency, struck off", "Kontor Nord UG: insolvency petition dismissed for lack of assets", "Nordhafen Handels GmbH: active, managing director since 2024"] }, { t: "text", s: "All three companies: same sector, same region." }] } },
        { titel: "Questions and conditions", text: "The part you work with: which questions you ask, which documents you request and under which conditions the transaction is acceptable.", blatt: { titel: "Before you sign", unter: "Based on parts 2 to 4, as at 15 December 2026", teile: [{ t: "haken", z: [["Escrow account for €180,000", false], ["Current trial balance", false], ["Proof of the beneficial owner", false], ["Proof of insurance for the goods", true], ["Two part deliveries instead of one", false]] }, { t: "text", s: "Your lawyer reviews the wording of the contract. Our conditions serve as a template for the commercial side." }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "zeilen", h2: "When a check is worthwhile.",
      punkte: [
        { titel: "You pay in advance.", text: "Machines from abroad, goods from overseas, a deposit for a building project. Once the money has gone, court is often the only route left.", bild: "container" },
        { titel: "You deliver on account.", text: "A new customer with a large volume and long payment terms. Before the first delivery, we check in its accounts how much financial headroom it has.", bild: "rampe" },
        { titel: "You take a stake.", text: "A share, a loan, a joint company. What counts here are the owners, legacy liabilities and the history of the people.", bild: "zuzweit" },
        { titel: "You commit for years.", text: "Lease, licence, distribution rights, franchise. The longer the commitment, the more it matters who is at the other end.", bild: "gastraum" },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "Which check does your transaction need?", lead: "Four details. Then you see what we would read for this case, and which question you can already ask today.", hinweis: "The selection runs only on your device. No details are sent.", klartext: "The scope of the check depends on the type of transaction, the size of the amount, the country of the counterparty and warning signs. For shareholdings, larger advance payments, leases or licences lasting for years and large amounts the in-depth check is appropriate. For regular deliveries and smaller amounts the short check is often enough." },
    {
      art: "weg", ton: "papier", form: "linie", h2: "From the reason to the decision.",
      schritte: [
        { titel: "Clarify the reason", zeit: "Day one", text: "You name the company, the transaction and the amount. We record the legitimate reason in writing; without it we do not check individuals." },
        { titel: "Read the sources", zeit: "Week one", text: "Registers, accounts, official notices, sanctions lists, press. Every finding is filed with its source and date." },
        { titel: "Close the gaps", zeit: "Week two", text: "In the in-depth check we ask the counterparty itself, if you wish. An answer that fails to arrive is in the report as well." },
        { titel: "Discuss the report", zeit: "At the end", text: "We go through the result with you and translate it into conditions for your contract." },
      ],
    },
    {
      art: "vergleich", ton: "nacht", h2: "Short or in-depth.", betont: 2,
      kopf: ["", "Short check", "In-depth check"],
      zeilen: [
        ["Suitable for", "Regular delivery, new customer, smaller amounts", "Advance payment, shareholding, buying a company, a lease or licence lasting for years"],
        ["Register and representation", "Country where the company is based", "All countries involved, including the chain of owners"],
        ["Accounts", "The last two", "Five years over time"],
        ["Sanctions lists", "Company and management", "Owners and shareholdings in addition"],
        ["People", "Current roles", "Earlier companies and official notices"],
        ["Queries to the counterparty", "No", "Yes, at your request"],
        ["Turnaround", "As a rule five working days", "As a rule fifteen working days"],
      ],
    },
    {
      art: "rollen", ton: "tiefe", h2: "You name the company, we check it.", partner: "Your lawyer",
      aufgaben: [["Name the company, the transaction and the amount", "sie"], ["Document the legitimate reason", "fiaon"], ["Retrieve the register entries in the countries involved", "fiaon"], ["Analyse the accounts over time", "fiaon"], ["Screen against the sanctions lists of the EU, the US and the United Kingdom", "fiaon"], ["Trace earlier companies of the people in charge", "fiaon"], ["Write the report with traffic light, sources and conditions", "fiaon"], ["Discuss the result with you", "fiaon"], ["Write the conditions into the contract", "partner"], ["Sign, renegotiate or decline", "sie"]],
    },
    {
      art: "umfang", h2: "Two checks, depending on the reason.",
      text: "Which of the two checks it will be is settled before we begin. Our fee is the same whatever the result. That keeps the judgement independent.",
      stufenArt: "wahl", stufen: [{ name: "Short check", text: "One company, one country, a report of four to six pages, discussion." }, { name: "In-depth check", text: "Chain of owners, people, queries, several countries if needed, discussion." }],
      enthalten: ["Register extracts from the countries involved", "Report with traffic light, sources and date of retrieval", "Questions and conditions for your contract", "Discussion of the result"],
      nicht: ["Review of the contract wording; that is for your lawyer", "Assessing the amount asked in an acquisition", "Ongoing monitoring after the report"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Where the check ends.",
      punkte: [
        { titel: "Lawful sources only", text: "We read public registers, publications and information we are entitled to. No covert enquiries, no private data." },
        { titel: "Only with a reason", text: "We check companies and the people in charge of them when a specific transaction is pending. We do not check private individuals without that connection." },
        { titel: "A snapshot with a date", text: "The report shows the position on the day of retrieval. What happens afterwards, or is published nowhere, it cannot show." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions before the check.",
      fragen: [
        { f: "Does the other side find out about the check?", a: "In the short check we do not contact them. In the in-depth check we put queries to them only if you agree. You can also announce the check yourself and ask for documents at the same time." },
        { f: "Is it permitted to check a managing director?", a: "Yes, provided there is a legitimate reason and only permissible sources are used. We record the reason in writing before we begin, and we store only what is needed for it." },
        { f: "Which countries do you cover?", a: "In Germany, Switzerland and the United Kingdom we retrieve the registers ourselves, in the US from the individual states. For other countries we tell you before we begin what is publicly available there." },
        { f: "What happens when a light is red?", a: "Red does not automatically mean no. If there is a condition under which the transaction is acceptable, the report names it, such as an escrow account or payment in instalments. Whether you accept that remains your choice." },
        { f: "How current is the information?", a: "Every source is shown with its date of retrieval. If more than a month passes before you sign, the registers can be retrieved again. We would agree that separately." },
      ],
    },
  ],
  verwandt: ["firmenkauf", "standortbestimmung", "fahrplan-usa"],
  schluss: { h2: "Before the signature is the right moment.", text: "Tell us the company and the transaction. In the call we clarify which scope fits.", bild: "etage" },
};
export default s;
