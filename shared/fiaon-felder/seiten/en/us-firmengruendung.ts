import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "us-firmengruendung",
  geaendert: "2027-01-01", // E-700: title, headline, introduction and the section for founders from Germany
  seo: {
    // E-700 (01.01.2027): the ONE main page for “set up a company in the USA” (German sister: „Firma in den USA gründen“). The search term leads
    // the title, the headline and the first sentence; neighbouring pages link here with exactly this wording (e530-a2.ts, ANKER).
    titel: "Set up a company in the USA: LLC, state, EIN — FIAON Global",
    beschreibung: "Set up a company in the USA without travelling or US residence: choose the state, file the LLC, operating agreement, EIN and address. One engagement.",
  },
  handlung: "angebot",
  held: {
    form: "weit", bild: "staatshaus", film: "staatshaus", alt: "Historic government building of a US state in red brick at sunrise, the flag flying from its white tower.", lage: "60% 40%", lageHandy: "86% 40%",
    h1: "Set up your company", h1b: "in the USA.",
    lead: "You set up a company in the USA without travelling and without US residence. You choose the state and the name; we file your LLC, gather every document and apply for the tax numbers.",
    werkzeug: { titel: "Choose your state", zeile: "Three states, for and against" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Your US company comes into being at an authority you never have to visit. We file the formation there for you, with complete documents.", dazu: "No residence, no minimum capital, no notary appointment. Instead: deadlines, forms and office hours in another time zone." },
    { art: "werkzeug", ton: "tiefe", h2: "Delaware, Florida or Wyoming.", lead: "The state sets the fees and the deadlines. It also shapes how banks assess your company. Two answers are enough to see the differences.", hinweis: "State fees in US dollars, as at December 2026. The choice is yours: you choose between all three on your assessment page.", klartext: "Delaware: US$110 formation fee, US$400 annual tax due on 1 June, with the express service generally registered after one to two working days, familiar to banks and investors. Florida: US$125 formation fee, US$138.75 annual report by 1 May, registration at present often after about two weeks, the natural choice for business in Florida. Wyoming: US$100 formation fee, at least US$60 a year, often registered the same day, members are not listed in the public register." },
    {
      art: "exponat", ton: "nacht", form: "stapel", bild: "tisch", auge: "The formation file", h2: "The documents of your new company.",
      lead: "Banks, payment services and contracting parties in the US ask for the same papers. They are in your client area as soon as they have been issued.",
      vermerk: "Sample sheets with an invented company. The structure follows the documents of your engagement.",
      punkte: [
        { titel: "The certificate of formation", text: "The Certificate of Formation, called Articles of Organization in Florida and Wyoming. With it, the state registers your company.", blatt: { titel: "Certificate of Formation", unter: "State of Delaware, Limited Liability Company", teile: [{ t: "tabelle", z: [["Name", "Example Harbor LLC"], ["State", "Delaware"], ["Registered agent", "Named"], ["Filed", "12 January 2026"], ["File number", "0000000"]] }, { t: "text", s: "The name of the limited liability company is Example Harbor LLC." }, { t: "stempel", s: "Filed" }] } },
        { titel: "The operating agreement", text: "The company agreement: who decides, who is entitled to the profit, what applies when a member leaves. The bank usually asks for it too.", blatt: { titel: "Operating Agreement", unter: "Example Harbor LLC", teile: [{ t: "liste", z: ["Member: 100% with the owner", "Management: by the member", "Contribution: US$10,000", "Distributions: by resolution", "Liability: limited to the company’s assets", "Dissolution: by written resolution"] }, { t: "text", s: "Ten articles and a schedule, in English. The partner attorney answers legal questions about it." }] } },
        { titel: "The EIN tax number", text: "Your company’s identification number at the US tax authority. Without it, no business account. We file the application on Form SS\u20114 and follow it through.", blatt: { titel: "Employer Identification Number", unter: "Internal Revenue Service", teile: [{ t: "zahl", w: "00-0000000", l: "The company’s EIN, sample" }, { t: "haken", z: [["Form SS-4 prepared", true], ["Signed by the owner", true], ["Filed", true], ["Letter from the authority received", true]] }] } },
        { titel: "Agent, address, telephone", text: "Every state requires an address for service within the state, the registered agent. To this we add your US business address and a US telephone number.", blatt: { titel: "Your US office", unter: "Included in the first year", teile: [{ t: "tabelle", z: [["Registered agent", "Active"], ["US business address", "Active"], ["US telephone number", "+1 000 000 0000"], ["Incoming post", "2 letters, scanned"]] }, { t: "zwischen", s: "Most recently received" }, { t: "liste", z: ["Letter from the tax authority", "Confirmation from the state"] }] } },
        { titel: "The compliance calendar", text: "Every deadline with its date and the person responsible. If you keep to them, you pay no late fees.", blatt: { titel: "Your first deadlines", unter: "Delaware, formed on 12 January 2026", teile: [{ t: "tabelle", kopf: ["Date", "Task", "Responsible"], z: [["15 April 2027", "Form 5472 and 1120", "US accountant"], ["1 June 2027", "Annual tax", "FIAON"], ["With your tax return", "Report the shareholding", "You"]] }, { t: "text", s: "All three dates concern the year 2026. After that, Form 5472 and the annual tax (US$400) fall due every year." }] } },
      ],
    },
    {
      art: "lagen", ton: "tiefe", form: "streifen", h2: "What entrepreneurs use their US company for.",
      punkte: [
        { titel: "Selling in the US", text: "Large US customers prefer to contract with a US company. Invoices in dollars, liability in the US, a contracting party in the same jurisdiction.", bild: "hafen" },
        { titel: "Online retail", text: "Marketplaces, payment services and warehousing partners often work with a US company and its EIN without detours.", bild: "pakete" },
        { titel: "Services and software", text: "Projects and licences run through the company, separate from the European business and its risks.", bild: "loft" },
        { titel: "Taking on financing", text: "Capital that a US company raises itself requires an orderly formation and complete documents.", bild: "stadt" },
        { titel: "Holding stakes", text: "Stakes in US businesses can be brought together in one company, with clear rules in the operating agreement.", bild: "lift" },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "klebend", h2: "From the name to the tax number.", lead: "You see each status in your client area. Questions are answered by one person who has known your project from the start.",
      schritte: [
        { titel: "Assessment and agreement", zeit: "At the start", text: "You start your assessment, read the full agreement and sign online. We begin once your payment has arrived.", bild: "mappe" },
        { titel: "Name and passport", zeit: "Your details", text: "You give us three preferred names and upload your passport. We check in the state register whether the first name can still be taken.", bild: "reisepass" },
        { titel: "Filing with the state", zeit: "At the state", text: "We file the formation through our partners in the US, state fee included. Delaware has an express service, Florida does not.", bild: "schalter" },
        { titel: "Operating agreement and address", zeit: "After registration", text: "You receive the operating agreement, registered agent, US business address and telephone number. Every document arrives ready for your signature.", bild: "siegel" },
        { titel: "EIN, and ITIN if needed", zeit: "At the tax authority", text: "We apply for the company’s tax number. Your personal tax number follows after our ITIN check, if you need one. Once the EIN is there, we prepare the application for the business account.", bild: "archiv" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "The LLC beside the GmbH.", lead: "The two can be run side by side: the GmbH for Europe, the LLC for the US.", betont: 2,
      kopf: ["", "German GmbH", "US LLC"],
      zeilen: [
        ["Minimum capital", "€25,000", "None"],
        ["Notary", "Required", "Not required"],
        ["Liability", "The company’s assets", "The company’s assets"],
        ["Company agreement", "Articles of association, notarised", "Operating agreement, freely drafted"],
        ["Register", "Commercial register with list of shareholders", "State register, in some states without the members"],
        ["Ongoing obligations", "Annual accounts, disclosure", "Annual report to the state, Form 5472 to the tax authority"],
        ["Tax", "In Germany", "As a rule where the company is actually managed"],
      ],
      fuss: "The outlines of both forms. Your individual case is settled by tax advisers and lawyers who hold their own licences.",
    },
    {
      // E-700: sister of the German section „Als Deutscher eine Firma in den USA gründen“. Only facts that /en/business/from-germany states with sources; the link leads there.
      art: "text", ton: "nacht", auge: "From Germany", h2: "Setting up a US company as a German.",
      absaetze: [
        "As a German, you form your US company without US residence and without US citizenship. The member is you or your German company; a trip to the United States is not necessary.",
        "At home, three points are added. If you manage the company from Germany, it is generally liable to tax there. You report your interest to the tax office with your tax return. And the tax office classifies your LLC by a comparison with German legal forms, which depends on the operating agreement.",
      ],
      seite: { titel: "To settle in Germany", punkte: ["Place of management (§ 10 AO)", "Notification of your interest (§ 138 AO)", "The comparison of legal forms, before the operating agreement is drafted"] },
      mehr: { text: "A US company from Germany: tax and filings", ziel: "/en/business/from-germany" },
    },
    {
      art: "rollen", ton: "tiefe", h2: "Four tasks for you. We organise the rest.", partner: "Partner attorney, US accountant",
      aufgaben: [["Choose state and name", "sie"], ["Upload passport", "sie"], ["Check the name in the register", "fiaon"], ["File the company, bear the state fee", "fiaon"], ["Present the operating agreement", "fiaon"], ["Set up registered agent, address and telephone", "fiaon"], ["File Form SS-4 for the EIN", "fiaon"], ["Prepare the business account application", "fiaon"], ["Sign the documents and the account application", "sie"], ["Settle legal questions on the formation", "partner", "Partner attorney"], ["Submit the first annual US filing", "partner", "US accountant"], ["Report the company to the tax office, with your tax adviser", "sie"], ["Monitor the deadlines of the first year", "fiaon"]],
    },
    { art: "bildband", bild: "florida", film: "florida", alt: "Skyline of a coastal city in Florida at dusk, palm trees on the shore.", satz: "The business account is in your company’s name.", zeile: "We prepare the application, you submit it. FIAON receives no authority over the account and acquires no shares." },
    {
      art: "fakten", ton: "nacht", h2: "Official figures for context.",
      punkte: [
        { wert: "15 April", label: "Deadline for Form 5472 with Form 1120 when the financial year is the calendar year. The filing is due even without revenue, as soon as money moves between you and the LLC. Even the formation costs count.", quelle: "IRS, Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
        { wert: "US$25,000", label: "Penalty if Form 5472 is missing or incomplete. That is why the deadline is in your calendar.", quelle: "IRS, Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
        { wert: "US$0", label: "is what the US tax authority charges for issuing the EIN. Anyone who bills an official fee for it does not pass it on.", quelle: "IRS, Employer Identification Number", url: "https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number" },
      ],
    },
    {
      art: "umfang", h2: "Formation and first year in one engagement.",
      text: "Your assessment page sets out services, fee and the full agreement before you sign.",
      stufen: [{ name: "Formation and first year", text: "State fee, registered agent, address and telephone are included." }, { name: "Annual administration", text: "From the second year, on request. It does not renew automatically." }],
      enthalten: ["Filing with the state, including the state fee", "Operating agreement and formation documents", "Applications for the EIN and, after the ITIN check, the ITIN", "Registered agent, US business address and US telephone number", "Application for a business account, prepared in full", "First annual US filing by a US accountant (CPA)", "Compliance calendar and first annual report to the state"],
      nicht: ["Fees and interest charged by banks and card providers", "Taxes in the US and in your country of residence", "Priority handling, on request", "A second registration in a further state"],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "What a US company does not change.",
      punkte: [
        { titel: "Your tax liability", text: "If you manage the company from home, it is generally liable to tax there. In Germany you report the formation to the tax office under §\u00a0138\u00a0AO." },
        { titel: "Your right of residence", text: "An LLC is not a visa. Anyone who wants to work in the US for their own company needs a suitable status, such as E-2." },
        { titel: "Your business idea", text: "The engagement is meant for projects with real activity. We clarify in the initial call whether it suits yours." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Questions about formation.",
      fragen: [
        { f: "Do I have to travel to the US for the formation?", a: "No, neither for the formation nor for the company’s tax number. Some banks accept account applications online, others require an appointment in person. We prepare both with you." },
        { f: "How long does registration take?", a: "That is set by the state: Wyoming online generally the same day, Delaware with the express service generally after one to two working days, Florida at present often after about two weeks. The EIN follows once the tax authority has processed the application." },
        { f: "What is the difference between an LLC and a corporation?", a: "The LLC is lean and can be drafted freely; it suits trade, services and holding stakes in other companies. The corporation has a board and shares and is often expected by investors. Our engagement provides for the LLC." },
        { f: "Can I change the state later?", a: "It is possible, but it takes effort: depending on the state, the company is moved or formed anew. That is why the choice comes first, and we go through it with you." },
        { f: "I already have an LLC. Can FIAON take it over?", a: "Yes. We check its condition, catch up on what was missed and look after it from then on. There is a separate service for this: “Take over an existing US company”." },
        { f: "Am I listed as owner in the public register?", a: "In Wyoming and Delaware the certificate of formation does not, as a rule, name the members. Florida publishes the persons who manage the company. You identify yourself to the bank and the tax authority in every case." },
      ],
    },
  ],
  verwandt: ["firmenkarten-kapital", "us-pflichten", "us-marke"],
  schluss: { h2: "Perhaps you already have the name.", text: "Start your assessment. It sets out the state, the services, the fee and the full agreement.", bild: "einfahrt" },
};
export default s;
