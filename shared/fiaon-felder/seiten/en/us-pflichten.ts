import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "us-pflichten",
  seo: {
    titel: "US LLC compliance: annual administration — FIAON Global",
    beschreibung: "Form 5472, annual report, Registered Agent: we keep the deadline calendar for your US LLC, submit the filings and place every proof in your file.",
  },
  held: {
    form: "horizont", bild: "nacht", alt: "High-rise buildings by the water at night, their lights reflected in the river.", lage: "50% 55%",
    h1: "Three authorities,", h1b: "one calendar.",
    lead: "The state, the IRS and your tax office at home expect filings every year, even without revenue. We keep the dates and submit the filings.",
    werkzeug: { titel: "Show deadlines", zeile: "Choose state and month of formation" },
  },
  abschnitte: [
    {
      art: "exponat", ton: "papier", form: "tisch", auge: "The file at year end", h2: "Five documents for a calm year.",
      lead: "Administration shows on paper: in the end, your company’s file holds proof for every obligation.",
      vermerk: "Sample sheets with an invented company. Fees and dates according to official sources, as at December 2026.",
      punkte: [
        { titel: "The deadline calendar", text: "Every obligation with its date, its authority and the person responsible.", blatt: { titel: "Deadlines 2027", unter: "Nordlicht Goods LLC, Delaware, formed in March 2025", teile: [{ t: "tabelle", kopf: ["Date", "Obligation", "Body"], z: [["15 April", "Form 5472 with Form 1120", "IRS"], ["1 June", "Annual tax for 2026", "Delaware"], ["March", "Registered Agent", "Delaware"], ["With the tax return", "Shareholding abroad", "Tax office"]] }, { t: "zwischen", s: "Responsible" }, { t: "text", s: "We look after the first three lines. The fourth is taken on by your tax adviser; we supply the documents." }] } },
        { titel: "The filing with the IRS", text: "Transactions between you and the company, prepared by a US accountant.", blatt: { titel: "Form 5472, year 2026", unter: "Summary of the reportable transactions", teile: [{ t: "tabelle", kopf: ["Transaction", "Amount"], z: [["Contribution by the owner", "US$12,000"], ["Withdrawals", "US$31,500"], ["Invoices paid", "US$4,280"], ["Loans", "None"]] }, { t: "haken", z: [["Form 1120 as cover sheet", true], ["Marked “Foreign-owned U.S. DE”", true], ["Signed by the owner", true]] }] } },
        { titel: "The proof", text: "What was filed, when and with which confirmation.", blatt: { titel: "Filing evidenced", unter: "Transmission to the IRS by fax", teile: [{ t: "zahl", w: "7 pages", l: "transmitted in full" }, { t: "tabelle", z: [["Sent on", "18 March 2027"], ["Recipient", "IRS, Ogden"], ["Confirmation", "In the file"]] }, { t: "stempel", s: "On time" }] } },
        { titel: "The post", text: "Letters to the Registered Agent, scanned and filed away.", blatt: { titel: "Incoming post of the company", unter: "Items received in the first quarter", teile: [{ t: "ampel", z: [["Notice about the annual tax", "gruen"], ["Advertising from a service provider", "gruen"], ["IRS query about the address", "gelb"]] }, { t: "zwischen", s: "On line three" }, { t: "text", s: "The IRS asks for confirmation of the postal address. Reply drafted, ready for signature." }] } },
        { titel: "The annual overview", text: "One page for you and your tax adviser at home.", blatt: { titel: "The year on one page", unter: "As at 31 December", teile: [{ t: "haken", z: [["Filing with the IRS", true], ["Delaware annual tax", true], ["Registered Agent renewed", true], ["Addresses checked", true], ["Documents to the tax adviser", true]] }, { t: "text", s: "Status in the register: good standing. Open items: none." }] } },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "Your company’s year.", lead: "Choose the state and the month of formation. The ring shows the dates; the centre names the next one.", hinweis: "Calculated for an LLC that was formed in the previous year or earlier and uses the calendar year. If an IRS date falls on a weekend or a public holiday, the next working day applies.", klartext: "The deadline ring shows the annual dates of a US LLC: Form 5472 with Form 1120 on 15 April, or Form 1065 on 15 March where there are several members. Florida requires the Annual Report between 1 January and 1 May, Delaware the annual tax on 1 June, Wyoming the Annual Report on the first day of the month of formation. Where there are accounts outside the US, the FBAR may be added on 15 April; where payments go to US contractors, Form 1099-NEC on 31 January." },
    { art: "satz", ton: "nacht", text: "Nobody misses a deadline on purpose. It is missed because the letter went to an address you no longer have, in a language that sounds like advertising.", dazu: "That is why the administration is half dates and half post." },
    {
      art: "fakten", ton: "tiefe", h2: "Why the dates matter.",
      punkte: [
        { wert: "US$25,000", label: "is what the IRS can assess for a missing or substantially incomplete Form 5472", quelle: "IRS, Instructions for Form 5472, December 2026", url: "https://www.irs.gov/instructions/i5472" },
        { wert: "October", label: "The extended deadline ends on the fifteenth, provided Form 7004 was filed by 15 April at the latest", quelle: "IRS, Instructions for Form 7004", url: "https://www.irs.gov/instructions/i7004" },
        { wert: "US$10,000", label: "in accounts outside the US: if the total is above that on a single day, the FBAR falls due for the LLC", quelle: "IRS, page on the FBAR, as at July 2026", url: "https://www.irs.gov/businesses/small-businesses-self-employed/report-of-foreign-bank-and-financial-accounts-fbar" },
        { wert: "Exempt", label: "Companies formed in the US have been exempt from reporting their owners to FinCEN since March 2025, and for good since August 2026", quelle: "FinCEN, Beneficial Ownership Information", url: "https://www.fincen.gov/boi" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "What your state requires.", lead: "Three states, three rules. The filing with the IRS comes on top in every case.",
      kopf: ["", "Delaware", "Florida", "Wyoming"],
      zeilen: [
        ["Annual obligation", "Annual Tax of the LLC", "Annual Report", "Annual Report with License Tax"],
        ["Date", "1 June for the previous year", "1 January to 1 May", "First day of the month of formation"],
        ["Amount to the state", "US$400, first due on 1 June 2027", "US$138.75", "At least US$60"],
        ["If late", "US$200 plus 1.5% a month", "A further US$400 after 1 May", "Dissolution after sixty days"],
        ["Registered Agent", "With an office in Delaware", "With an address in Florida", "With an address in Wyoming"],
      ],
      fuss: "Official amounts for LLCs, as at December 2026. Until the 2025 tax year the annual tax in Delaware was US$300. Sources at the end of the page.",
    },
    {
      art: "weg", ton: "nacht", form: "klebend", h2: "One year in four moves.", lead: "From you we need the figures and a signature once a year. In between, you hear from us when there is something to do.",
      schritte: [
        { titel: "Request the figures", zeit: "January", text: "You receive a short list: contributions, withdrawals, loans, invoices between you and the company. Account statements are enough as a basis.", bild: "tisch" },
        { titel: "Filing with the IRS", zeit: "February and March", text: "The US accountant prepares Form 5472 with Form 1120. You check and sign; we transmit it and file the proof.", bild: "mappe" },
        { titel: "Report to the state", zeit: "On the date set by the state", text: "We file the report or the annual tax, settle the state fee and then check the entry in the register.", bild: "atlantik" },
        { titel: "Close and outlook", zeit: "December", text: "Registered Agent, addresses and authorised representatives are confirmed. After that, the annual overview and the calendar for the next year are in your file.", bild: "etage" },
      ],
    },
    {
      art: "lagen", ton: "tiefe", form: "paar", auge: "Who it is for", h2: "Who hands the deadlines to us.",
      punkte: [
        { titel: "Clients in their second year", text: "In the first year, annual administration is part of the formation engagement. After that you decide afresh whether we carry on." },
        { titel: "Owners with no time for official post", text: "The business is running; the company is a means to an end. Forms from Ogden, Utah, should not get in the way." },
        { titel: "Tax advisers with US cases", text: "You look after the entrepreneur in Germany or Switzerland and pass the American side to us and the CPA." },
        { titel: "Holding companies with a US subsidiary", text: "The parent needs the same set of documents every year: register extract, filing, proof. In time for its own annual accounts." },
      ],
    },
    { art: "bildband", bild: "delaware", film: "delaware", alt: "Colonnaded hall of a government building, light falling in from above.", satz: "1 June.", zeile: "On this day the annual tax falls due in Delaware for every LLC, whether it has done business or not." },
    {
      art: "rollen", ton: "tiefe", h2: "Three roles, clearly separated.", partner: "US accountant (CPA)",
      aufgaben: [["Keep the deadline calendar and give notice before each date", "fiaon"], ["Compile the figures for the year", "sie"], ["Check the documents for completeness", "fiaon"], ["Prepare Form 5472 with Form 1120", "partner"], ["Apply for an extension with Form 7004, if needed", "partner"], ["Sign the filing", "sie"], ["Submit and file the proof", "fiaon"], ["Annual report or annual tax to the state", "fiaon"], ["Renew the Registered Agent, sort the post", "fiaon"], ["Report the shareholding in your country of residence, with your tax adviser", "sie"]],
    },
    {
      art: "umfang", h2: "One engagement for the whole year.",
      text: "The state fee is included. The administration ends after twelve months and continues only if you wish.",
      enthalten: ["Deadline calendar with notice before each date", "Annual report or annual tax including the state fee", "Registered Agent for one year", "Form 5472 with Form 1120 by the US accountant", "Digital file with all proofs"],
      nicht: ["Running bookkeeping for the company", "Income tax in the US, should the LLC earn profits there", "Tax return and reporting in your country of residence", "Catching up on earlier years"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Questions about annual administration.",
      fragen: [
        { f: "What is a Registered Agent?", a: "The point of receipt in the state that the law requires. Courts and authorities may serve documents there. Without a Registered Agent the LLC loses its good standing, and documents served reach nobody." },
        { f: "Do I have to pay tax in the US?", a: "Form 5472 is an information filing, not a tax return with a payment. Whether tax arises in the US or at home depends on where and how you do business. The US accountant and your tax adviser clarify that together." },
        { f: "What applies if the LLC has two owners?", a: "Then the IRS generally treats it as a partnership. Instead of Form 5472, Form 1065 is due, and as early as 15 March. The ring above shows the difference." },
        { f: "Does the administration renew by itself?", a: "No. In good time before the end we ask whether you wish to continue. If you do not reply, we remind you of the open obligations but do not act on them without an instruction." },
        { f: "Can I take on deadlines myself?", a: "Yes. You can file the annual report yourself and leave only the filing with the IRS to us. We agree the division of tasks in the call." },
        { f: "How long do you keep the documents?", a: "The file stays in your portal for the duration of the administration. After that you receive it complete as a download. Keep it for as long as audit periods are running in the US or at home." },
      ],
    },
  ],
  verwandt: ["us-gesellschaft-uebernehmen", "us-firmengruendung", "zahlungsverkehr"],
  schluss: { h2: "Hand over the calendar.", text: "Tell us the state and the year of formation. We tell you which date comes next and what must be in place for it.", bild: "atlantik" },
  quellen: [
    { titel: "IRS, Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
    { titel: "Delaware, Alternative Entity Tax", url: "https://corp.delaware.gov/alt-entitytaxinstructions/" },
    { titel: "Delaware, House Bill 400, annual tax from 2026", url: "https://legis.delaware.gov/BillDetail/143069" },
    { titel: "Florida Statutes 2026, § 605.0212, Annual Report", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0212" },
    { titel: "Florida Statutes 2026, § 605.0213, Fees", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0213" },
    { titel: "Wyoming Secretary of State, Frequently Asked Questions", url: "https://sos.wyo.gov/faqs.aspx?root=BUS" },
    { titel: "IRS, Instructions for Form 1065", url: "https://www.irs.gov/instructions/i1065" },
    { titel: "IRS, Instructions for Form 1099-NEC", url: "https://www.irs.gov/instructions/i1099mec" },
    { titel: "§ 138 AO, notification of gainful activity", url: "https://www.gesetze-im-internet.de/ao_1977/__138.html" },
  ],
};
export default s;
