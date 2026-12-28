import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "fuer-steuerberater",
  seo: {
    titel: "For tax advisers: your clients’ US plans — FIAON Global",
    beschreibung: "For tax advisers and lawyers: your client is planning a US company. We organise formation, deadlines and documents. The engagement stays with you.",
  },
  held: {
    form: "weit", bild: "bibliothek", film: "bibliothek", alt: "A two-storey library at dusk, a single lamp lit on the long table.", lage: "50% 60%",
    h1: "Your client wants", h1b: "to go to the US.",
    lead: "And you are expected to say by Friday what that means. We take on the company, address, deadlines and documents in the US; the tax engagement stays with you.",
    werkzeug: { titel: "Divide up the work", zeile: "Four cases, three desks" },
  },
  abschnitte: [
    {
      art: "werkzeug", ton: "papier", h2: "Who does what?", lead: "Four cases from everyday practice. Choose one and see what lands on your desk, what lands on ours and what goes to the US.",
      hinweis: "A general overview, not a statement on any individual case. The tax and legal assessment stays with you and with the partners in the US.",
      klartext: "Case one: a GmbH forms a subsidiary in the US. Case two: a sole trader forms an LLC. Case three: a client hires a first employee in the US. Case four: a client already has an LLC and no documents for it. For each case the tasks of the tax adviser, FIAON Global and the US accountant (CPA) are set out, together with the documents you receive from us.",
    },
    { art: "satz", ton: "nacht", text: "The most difficult cases are those where the company already exists. Formed online, on a Sunday, for ninety-nine dollars.", dazu: "We help then too: we establish what exists, what is missing and by when it has to be made good." },
    {
      art: "exponat", ton: "tiefe", form: "stapel", h2: "What goes into your file.", lead: "Four documents per company. Summarised in German, with the original enclosed.", vermerk: "Samples from an invented case.",
      punkte: [
        { titel: "The company data sheet", text: "Everything you need for the notification to the tax office and for your master data, on one page.", blatt: { titel: "Company data sheet", unter: "Subsidiary in Delaware", teile: [{ t: "tabelle", z: [["Legal form", "LLC"], ["Formed", "4 September 2026"], ["Shareholding", "100%"], ["Contribution", "US$25,000"], ["EIN tax number", "On file"], ["US classification", "Please clarify with the CPA"]] }, { t: "stempel", s: "One item open" }] } },
        { titel: "The registration", text: "Certificate of Formation and Operating Agreement, with a reading guide for each section.", blatt: { titel: "Reading guide", unter: "To the Operating Agreement", teile: [{ t: "liste", z: ["Section 2: Purpose of the company", "Section 4: Contributions", "Section 6: Distributions", "Section 9: Authority to act"] }, { t: "text", s: "Section 6 can matter for the classification at home. Please take a look." }] } },
        { titel: "The deadline calendar", text: "State and federal tax authority in one calendar. If your client agrees, the reminders go to you as well.", blatt: { titel: "Deadlines 2027", unter: "Delaware, formed in September 2026", teile: [{ t: "tabelle", z: [["15 April", "Form 5472 with Form 1120"], ["1 June", "Annual tax for 2026"], ["Before expiry", "Registered Agent"]] }, { t: "text", s: "Extension to 15 October with Form 7004, filed by 15 April at the latest." }] } },
        { titel: "The figures", text: "The year’s contributions, withdrawals and intercompany charges, prepared for your US colleague and for your annual accounts.", blatt: { titel: "Transactions with the parent", unter: "September to December", teile: [{ t: "tabelle", kopf: ["Transaction", "US$"], z: [["Contribution", "25,000"], ["Licence to the parent", "4,800"], ["Formation costs, advanced", "3,100"], ["Total", "32,900"]] }, { t: "text", s: "A supporting document is enclosed for each transaction." }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "paar", auge: "Working together", h2: "What you can rely on.",
      punkte: [
        { titel: "We do not poach your clients.", text: "We do not take on ongoing bookkeeping, annual accounts or tax returns. If your client asks for them, we refer them to you." },
        { titel: "We note what you need.", text: "You tell us once how you would like documents: file name, language, date. From then on, that is how they arrive." },
        { titel: "No money passes between us.", text: "If you name a client to us, we pay nothing for it and ask for nothing. That keeps your judgement independent." },
        { titel: "Confidential, even from you.", text: "We speak to you about a case once your client has given us written permission. Before that, only in general terms." },
      ],
    },
    {
      art: "text", ton: "papier", h2: "What the profession requires.",
      absaetze: [
        "Tax advisers practise their profession independently, on their own responsibility, conscientiously and in confidence. A share of fees or any other benefit in return for referring work is not permitted. Comparable rules apply to lawyers, with a few regulated exceptions.",
        "That is why our cooperation is kept plain: your client instructs you, your client instructs us. All that stands in between is the client’s written permission for us to talk to each other.",
      ],
      seite: { titel: "Who is engaged for what", punkte: ["You: tax and law at home", "FIAON Global: company, deadlines, documents", "US accountant (CPA): filings in the US"] },
    },
    {
      art: "weg", ton: "tiefe", form: "linie", h2: "From your client’s call to the file.",
      schritte: [
        { titel: "You call us", zeit: "Day one", text: "Five minutes are enough, and no names yet. What is it about, and what has already been settled?" },
        { titel: "The three of us talk", zeit: "First week", text: "You, your client and us, once your client has agreed in writing. You say what has to be settled first from a tax point of view." },
        { titel: "You give the go-ahead", zeit: "Your pace", text: "We file nothing before you say yes. If your review takes three weeks, we wait three weeks." },
        { titel: "We set things up", zeit: "Afterwards", text: "Registration, address, tax number. You receive each certificate at the same time as your client." },
        { titel: "We keep track", zeit: "Every year", text: "A reminder before each US deadline, a record for your file after each filing." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Before you bring us in.",
      fragen: [
        { f: "Do you take on the tax classification of the LLC?", a: "No, that stays with you. Whether an LLC counts at home as a corporation or as a partnership depends on how it is set up. We supply the text of the agreement and answer questions about the process in the US." },
        { f: "Which US accountant do you work with?", a: "With licensed CPAs whom your client instructs directly. If you have a contact of your own, we work with that person." },
        { f: "May I call you without a specific case?", a: "Yes. We are glad to answer a general question about deadlines or procedures on the telephone, and nothing has to follow from it." },
        { f: "My client already has an LLC and a letter from the IRS.", a: "Send us the letter with your client’s permission. We establish which filing is missing and agree the sequence with you and your US colleague." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "us-pflichten", "us-gesellschaft-uebernehmen"],
  schluss: { h2: "Do you have a case like this right now?", text: "Talk to us before the client forms a company alone one Sunday.", bild: "bibliothek" },
  quellen: [
    { titel: "§ 57 StBerG, general professional duties", url: "https://www.gesetze-im-internet.de/stberg/__57.html" },
    { titel: "§ 9 StBerG, remuneration", url: "https://www.gesetze-im-internet.de/stberg/__9.html" },
    { titel: "§ 49b BRAO, remuneration", url: "https://www.gesetze-im-internet.de/brao/__49b.html" },
    { titel: "Fiscal Code of Germany (Abgabenordnung), § 138: notification of foreign shareholdings", url: "https://www.gesetze-im-internet.de/ao_1977/__138.html" },
    { titel: "IRS, Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
  ],
};
export default s;
