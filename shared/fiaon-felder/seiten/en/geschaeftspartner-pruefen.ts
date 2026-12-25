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
    { art: "satz", ton: "nacht", text: "A register extract proves that a company exists. Who stands behind it, to whom it owes money and what became of the last company of the same people is recorded elsewhere. That is where we read.", dazu: "After the signature, an open question becomes a dispute. The best moment lies before it." },
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "tisch", h2: "The report you receive.",
      lead: "Five parts, each with its source and date of retrieval. The first page is enough for your decision; the rest substantiates it.",
      vermerk: "Sample report with an invented company. Structure and depth correspond to the in-depth check.",
      punkte: [
        { titel: "The result on one page", text: "Six areas with a traffic light, and beneath them one sentence on the overall position. Amber means: there is an open question, and it is in the report.", blatt: { titel: "Result of the check", unter: "Nordhafen Handels GmbH, reason: advance payment of €180,000", teile: [{ t: "ampel", z: [["Register and legal form", "gruen"], ["Owners and shareholdings", "gelb"], ["Figures and payment record", "gelb"], ["Sanctions lists", "gruen"], ["People and history", "rot"], ["Press and proceedings", "gruen"]] }, { t: "zwischen", s: "Overall position" }, { t: "text", s: "Advance payment only through an escrow account. The managing director previously ran two companies; both were struck off after insolvency." }, { t: "stempel", s: "Subject to conditions" }] } },
        { titel: "Register and owners", text: "Who signs, who holds shares, who stands at the end of the chain. Where there is a link abroad, in the United Kingdom and Switzerland as well.", blatt: { titel: "Who is behind the company", unter: "Registers as at the day of retrieval", teile: [{ t: "tabelle", kopf: ["Shareholder", "Share", "Registered office"], z: [["Nordhafen Holding UG", "60%", "Hamburg"], ["M. Sample", "25%", "Kiel"], ["Baltic Trade OÜ", "15%", "Tallinn"]] }, { t: "zwischen", s: "Changes in the last two years" }, { t: "liste", z: ["Managing director changed", "Registered office moved from Kiel to Hamburg", "Share capital unchanged at €25,000"] }, { t: "text", s: "Open: who beneficially owns Baltic Trade OÜ is not entered in the Estonian register." }] } },
        { titel: "Figures and payment record", text: "What the published accounts reveal, read over time. Accounts that appear late are a statement as well.", blatt: { titel: "The figures over time", unter: "Published annual accounts", teile: [{ t: "kurve", p: [22, 26, 31, 24, 12], p2: [18, 21, 27, 33, 38], von: "2021", bis: "2025" }, { t: "text", s: "Solid line: equity. Dashed line: current liabilities. Since 2023 the debts have exceeded the equity." }, { t: "tabelle", z: [["2024 accounts published", "Eleven months late"], ["Equity ratio", "9%"], ["Receivables from shareholders", "€310,000"]] }] } },
        { titel: "People and history", text: "Earlier companies of the people acting, insolvency notices, published proceedings. Only what is lawfully accessible.", blatt: { titel: "What came before", unter: "Earlier companies of the managing director", teile: [{ t: "plan", spalten: ["2015", "2018", "2021", "2024"], z: [["Hansa Kontor GmbH", 1, 2], ["Kontor Nord UG", 2, 2], ["Nordhafen Handels GmbH", 4, 1]] }, { t: "liste", z: ["Hansa Kontor GmbH: insolvency, struck off", "Kontor Nord UG: insolvency petition dismissed for lack of assets", "Nordhafen Handels GmbH: active"] }, { t: "text", s: "Same sector, same area, same suppliers." }] } },
        { titel: "Questions and conditions", text: "The part you work with: which questions you ask, which documents you request and under which conditions the transaction is acceptable.", blatt: { titel: "Before you sign", unter: "For your next conversation", teile: [{ t: "haken", z: [["Escrow account for €180,000", false], ["Current trial balance", false], ["Proof of the beneficial owner", false], ["Proof of insurance for the goods", true], ["Delivery in two parts instead of one", false]] }, { t: "text", s: "Your lawyer reviews the wording of the contract. Our conditions serve as a template for the commercial side." }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "zeilen", h2: "Four reasons for a check.",
      punkte: [
        { titel: "You pay in advance.", text: "Machines from abroad, goods from overseas, a deposit for a building project. After the transfer, only the courts remain.", bild: "hafen" },
        { titel: "You deliver on account.", text: "A new customer with a large volume and long payment terms. Before the first delivery, the report shows how this customer pays others.", bild: "halle" },
        { titel: "You take a stake.", text: "A share, a loan, a joint company. What counts here are the owners, legacy liabilities and the history of the people.", bild: "saal" },
        { titel: "You commit for years.", text: "Lease, licence, distribution rights, franchise. The longer the commitment, the more it matters who is at the other end.", bild: "steg" },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "Which check does your transaction need?", lead: "Four details. Then you see what we would read for this case, and which questions you can already ask today.", hinweis: "The selection runs only on your device. No details are sent.", klartext: "The scope of the check depends on the type of transaction, the size of the amount, the country of the counterparty and warning signs. For advance payments, shareholdings and large amounts the in-depth check is appropriate; for regular deliveries the short check is often enough." },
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
        ["Suitable for", "Delivery, lease, new customer", "Advance payment, shareholding, buying a company, long-term commitment"],
        ["Register and representation", "Country where the company is based", "All countries involved, including the chain of owners"],
        ["Accounts", "The last two", "Five years over time"],
        ["Sanctions lists", "Company and management", "Owners and shareholdings in addition"],
        ["People", "Current roles", "Earlier companies and official notices"],
        ["Queries to the counterparty", "No", "Yes, at your request"],
        ["Turnaround", "As a rule five working days", "As a rule fifteen working days"],
      ],
    },
    {
      art: "rollen", ton: "tiefe", h2: "You give the name. We read the rest.", partner: "Your lawyer",
      aufgaben: [["Name the company, the transaction and the amount", "sie"], ["Document the legitimate reason", "fiaon"], ["Retrieve registers in Germany, Switzerland and the United Kingdom", "fiaon"], ["Analyse the accounts over time", "fiaon"], ["Screen against the sanctions lists of the EU, the US and the United Kingdom", "fiaon"], ["Trace earlier companies of the people acting", "fiaon"], ["Write the report with traffic light, sources and conditions", "fiaon"], ["Discuss the result with you", "fiaon"], ["Write the conditions into the contract", "partner"], ["Sign, renegotiate or decline", "sie"]],
    },
    {
      art: "umfang", h2: "Two checks, depending on the reason.",
      text: "Which of the two checks it will be is settled before we begin. Our fee does not depend on the result, so that the report does not either.",
      stufenArt: "wahl", stufen: [{ name: "Short check", text: "One company, one country, a report of four to six pages." }, { name: "In-depth check", text: "Several countries, chain of owners, people, queries, discussion." }],
      enthalten: ["Register extracts from the countries involved", "Report with traffic light, sources and date of retrieval", "List of questions for your next conversation", "Discussion of the result"],
      nicht: ["Review of the contract wording; that is for your lawyer", "Assessing the amount asked in an acquisition", "Ongoing monitoring after the report"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Where the check ends.",
      punkte: [
        { titel: "Lawful sources only", text: "We read public registers, publications and information we are entitled to. No covert enquiries, no private data." },
        { titel: "Only with a reason", text: "We check companies and the people acting for them when a specific transaction is pending. We do not check private individuals without that connection." },
        { titel: "A snapshot with a date", text: "The report reflects the day of retrieval. What happens afterwards, or is published nowhere, it cannot show." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions before the check.",
      fragen: [
        { f: "Does the other side find out about the check?", a: "Not with the short check. In the in-depth check we put queries to them only if you agree. You can also announce the check: those who are serious then often produce documents of their own accord." },
        { f: "Is it permitted to check a managing director?", a: "Yes, provided there is a legitimate reason and only permissible sources are used. We record the reason in writing before we begin, and we store only what is needed for it." },
        { f: "Which countries do you cover?", a: "Germany, Switzerland and the United Kingdom through our own work, the US through the registers of the states. For other countries we tell you before we begin what can be inspected publicly there." },
        { f: "What happens when a light is red?", a: "Red does not necessarily mean no. The report names the condition under which the transaction would be acceptable, such as an escrow account or payment in instalments. Whether you accept that remains your choice." },
        { f: "How current is the information?", a: "Every source carries its date of retrieval. If more than a month lies between report and signature, we retrieve the registers again on request." },
      ],
    },
  ],
  verwandt: ["firmenkauf", "standortbestimmung", "fahrplan-usa"],
  schluss: { h2: "Before the signature is the right moment.", text: "Tell us the company and the transaction. In the call we clarify which scope fits.", bild: "etage" },
};
export default s;
