import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "us-gesellschaft-uebernehmen",
  seo: {
    titel: "Existing US LLC: review and put in order — FIAON Global",
    beschreibung: "An existing US LLC with overdue filings? We find out where it stands with the state and the IRS, file what is missing and keep every deadline after that.",
  },
  held: {
    form: "spalte", bild: "archiv", film: "archiv", alt: "Archive hall with tall cabinets of drawers, one drawer of index cards standing open.", lage: "60% 60%",
    h1: "Your LLC,", h1b: "back in order.",
    lead: "You formed your US company yourself, or through a service that no longer answers. We find out what is outstanding with the state and the US tax authority (IRS), catch up on it and look after the company from then on.",
    werkzeug: { titel: "Check its condition", zeile: "What is open and what comes first" },
  },
  abschnitte: [
    {
      art: "fakten", ton: "nacht", h2: "What a neglected LLC sets in motion.",
      punkte: [
        { wert: "US$25,000", label: "can be assessed by the IRS per missing Form 5472 and year, even without revenue", quelle: "IRS, Instructions for Form 5472, December 2026", url: "https://www.irs.gov/instructions/i5472" },
        { wert: "4th Friday", label: "in September is the cut-off date: Florida dissolves companies without an annual report", quelle: "Florida Statutes 2026, § 605.0714", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0714" },
        { wert: "Two", label: "years after dissolution, the possibility of reinstating the LLC ends in Wyoming", quelle: "Wyoming Secretary of State, as at December 2026", url: "https://sos.wyo.gov/faqs.aspx?root=BUS" },
        { wert: "US$220", label: "is the cost of restoring an LLC in Delaware (Certificate of Revival), plus the outstanding annual taxes with penalty and interest", quelle: "Delaware, fee schedule August 2026", url: "https://corpfiles.delaware.gov/Fee_Schedule/AugustFee2026.pdf" },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "What condition is your company in?", lead: "Tick what you have to hand. The result shows the sequence in which we would work through the open points.", hinweis: "Your entries stay on your device. Only the state register and the information from the IRS show the binding position.", klartext: "The condition check asks for the state, the status in the register, open years with the IRS and five points: EIN confirmation, operating agreement, registered agent, address on file with the IRS and last annual report. The result is a traffic light with a sorted list of the next steps." },
    { art: "satz", ton: "nacht", text: "An LLC that nobody looks after does not take care of itself. The state dissolves it, but the filings to the IRS remain outstanding, year after year.", dazu: "Putting it in order therefore means two things: restoring the status with the state and submitting the outstanding filings to the IRS." },
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "mappe", h2: "A file without gaps.",
      lead: "At the end your company has an orderly file that institutions, tax advisers and later buyers can work with.",
      vermerk: "Sample sheets with an invented company and invented details.",
      punkte: [
        { titel: "Condition report", text: "What the register says, what the IRS knows, what you have to hand. Every gap with its consequence and the way to close it.", blatt: { titel: "Condition of the company", unter: "Seeblick Trading LLC, Florida, formed 2023", teile: [{ t: "ampel", z: [["Status in the register", "rot"], ["Registered agent", "gelb"], ["Filings to the IRS", "rot"], ["EIN confirmation", "gruen"], ["Operating agreement", "gelb"], ["Address on file with the IRS", "rot"]] }, { t: "zwischen", s: "Finding" }, { t: "text", s: "Administratively dissolved because the annual report was missing. Reinstatement remains open. Nobody else has taken the name yet." }] } },
        { titel: "Application to the state", text: "Reinstatement or annual report, depending on the finding. The new registered agent accepts the appointment in writing.", blatt: { titel: "Reinstatement applied for", unter: "Division of Corporations, Florida", teile: [{ t: "haken", z: [["Name and principal office of the company", true], ["New registered agent, acceptance signed", true], ["Annual reports 2024, 2025, 2026", true], ["Fees remitted", true]] }, { t: "tabelle", z: [["Reinstatement", "US$100.00"], ["Three annual reports", "US$416.25"], ["Total to the state", "US$516.25"]] }, { t: "stempel", s: "Active" }] } },
        { titel: "Filings to the IRS", text: "For each open year, one Form 5472 with Form 1120 and a written explanation, prepared by a US accountant.", blatt: { titel: "Open years, filed late", unter: "Form 5472 with pro forma Form 1120", teile: [{ t: "tabelle", kopf: ["Year", "Transaction", "Status"], z: [["2023", "Contribution on formation", "Filed"], ["2024", "Distribution", "Filed"], ["2025", "Loan, repayment", "Filed"]] }, { t: "zwischen", s: "Explanation for the omission" }, { t: "text", s: "The company was not aware of the obligation, met it promptly once it was pointed out and sets out the facts in writing." }] } },
        { titel: "New address, new responsibility", text: "The IRS writes to the address it has on file. With Form 8822-B we report the new one.", blatt: { titel: "Change at the IRS", unter: "Form 8822-B", teile: [{ t: "tabelle", kopf: ["Field", "Previously", "New"], z: [["Mailing address", "Former service", "Miami, FL"], ["Responsible party", "Unknown", "Owner"], ["Telephone", "None", "US number"]] }, { t: "text", s: "The IRS must be told of a change of responsible party within sixty days." }] } },
        { titel: "Calendar from now on", text: "The deadline calendar begins with the takeover. Every line has a date and a person responsible.", blatt: { titel: "The next twelve months", unter: "Administration from 1 July 2026", teile: [{ t: "tabelle", kopf: ["Date", "Task", "Responsible"], z: [["15 January 2027", "Figures for 2026", "You"], ["15 April 2027", "Form 5472 and 1120", "US accountant"], ["1 May 2027", "Florida annual report", "FIAON"], ["1 July 2027", "Registered agent", "FIAON"]] }, { t: "text", s: "You supply the figures once a year. We keep track of all the other dates." }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "zeilen", auge: "Four starting points", h2: "How an LLC gets forgotten.",
      punkte: [
        { titel: "Formed online.", text: "One form, one fee, one certificate as a PDF. It said nothing about the filing to the IRS, and in the second year no reminder came.", bild: "loft" },
        { titel: "The service no longer replies.", text: "The former provider was registered agent and postal address in one. With it, the letters from the authorities and the documents have gone.", bild: "briefkasten" },
        { titel: "A project that lies dormant.", text: "The LLC was meant for a project that never began. The obligations have been running since the first day, even without a single invoice.", bild: "ruhe" },
        { titel: "Inherited or acquired along the way.", text: "A business was taken over, and among the papers there turned out to be a US subsidiary that nobody had been running.", bild: "schluessel" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Reinstate, hand over or dissolve.", lead: "Not every LLC is worth the effort. First we clarify with you whether you still need the company.", betont: 1,
      kopf: ["", "Reinstate", "Hand over", "Dissolve"],
      zeilen: [
        ["Fits when", "Accounts, contracts or a trade mark are in the company’s name", "The LLC is active and only the administration changes", "The purpose has ceased"],
        ["With the state", "Application, all missing reports, outstanding fees", "Change of registered agent", "File the dissolution, pay outstanding fees and taxes"],
        ["With the IRS", "File the missing years, change the address", "Change address and responsible party", "File the missing years and the final return, have the EIN deactivated"],
        ["At home", "Ask your tax adviser whether the shareholding has been reported", "No change", "Report the end of the shareholding"],
        ["Afterwards", "Annual administration with deadline calendar", "Annual administration with deadline calendar", "Keep the file for as long as time limits run"],
      ],
      fuss: "Dissolution in the register does not settle the filings to the IRS. They remain outstanding until they have been filed.",
    },
    {
      art: "weg", ton: "nacht", form: "leiter", h2: "From register extract to deadline calendar.",
      schritte: [
        { titel: "Establish the position", zeit: "First", text: "Register extract, list of missing reports, information from the IRS under your authorisation. After that you know which routes are open and what the state requires." },
        { titel: "Choose the route", zeit: "With you", text: "You choose one of the three routes. One proposal sets out the state fees and our fee before we file anything." },
        { titel: "File with the state", zeit: "After your go-ahead", text: "New registered agent, missing reports, application for reinstatement. In Florida it takes effect back to the day of dissolution." },
        { titel: "File late with the IRS", zeit: "In parallel", text: "The US accountant prepares the missing filings, each with its explanation. They are filed on paper or by fax; there is no electronic filing for these companies." },
        { titel: "Add to the calendar", zeit: "From then on", text: "Your company is given a complete file and a calendar. We contact you before every deadline." },
      ],
    },
    {
      art: "beispiel", ton: "tiefe", h2: "A Florida LLC, three years without a filing.", lead: "Formed in 2023 for an online shop, with no report and no filing since. The owner now needs the company for a contract with a US retailer.",
      zahlen: [{ wert: "US$516.25", label: "to the state: reinstatement and the annual reports for 2024, 2025 and 2026" }, { wert: "3", label: "filings to the IRS for 2023, 2024 and 2025, each with its explanation" }, { wert: "US$0", label: "late charge: in Florida it does not apply when the missing report was the reason for the dissolution" }],
      vermerk: "Worked example with an invented company. Fees under Florida Statutes 2026, §§ 605.0213, 605.0715 and 607.193: US$100 for reinstatement, three times US$138.75 for annual reports. The example says nothing about possible IRS penalties.",
    },
    { art: "bildband", bild: "eingang", alt: "Entrance of an office building of steel and glass.", satz: "Good standing.", zeile: "This is the status of a company that has filed its reports and paid the state what is due. The state confirms it with a Certificate of Good Standing, Florida with a Certificate of Status." },
    {
      art: "rollen", ton: "tiefe", h2: "Who closes the gaps.", partner: "US accountant (CPA)",
      aufgaben: [["Hand over existing documents and official post", "sie"], ["Grant authorisation for the register and the IRS", "sie"], ["Establish status and missing reports in the register", "fiaon"], ["Ask the IRS about open years", "fiaon"], ["Name a new registered agent", "fiaon"], ["File reports and reinstatement", "fiaon"], ["Change address and responsible party with Form 8822-B", "fiaon"], ["Prepare Form 5472 with Form 1120 for each open year", "partner"], ["Draft the explanation for the omission", "partner"], ["Confirm and sign the facts in the explanation", "sie"], ["Build the file and keep the deadline calendar", "fiaon"]],
    },
    {
      art: "umfang", h2: "Takeover and administration.",
      text: "You receive your proposal once we know where the company stands. If a plain handover is enough, it says so too.",
      stufen: [{ name: "Takeover", text: "Condition report, applications to the state, changes at the IRS, complete file." }, { name: "Annual administration afterwards", text: "State fee, registered agent and the annual US filing. Does not renew automatically." }],
      enthalten: ["Condition report with traffic light and sequence", "Change of registered agent", "Reinstatement or missing annual reports", "Form 8822-B to the IRS", "Digital file and deadline calendar"],
      nicht: ["Fees and taxes in arrears to the state", "The US accountant’s filings for earlier years, with a proposal of their own", "Penalties imposed by the authorities", "Tax return in your country of residence"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "What must be settled beforehand.",
      punkte: [
        { titel: "The company belongs to you", text: "We work for owners and authorised representatives. You prove your right to the LLC with the formation documents or the operating agreement." },
        { titel: "The IRS sets penalties", text: "An explanation can avert or reduce a penalty. The authority examines in each individual case whether to accept it." },
        { titel: "Pending proceedings go to an attorney", text: "If there is already a penalty notice, a lawsuit or an audit, a partner attorney takes on the case. We supply the file." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions about the takeover.",
      fragen: [
        { f: "My LLC never had any revenue. Do I still have to file?", a: "Yes, as soon as there was a transaction between you and the company in the year. The contribution on formation already counts. That is why a Form 5472 is almost always due for the first year." },
        { f: "The LLC has been struck from the register. Is a new one worthwhile?", a: "That depends on what is in the old one’s name. If it holds accounts, contracts or a trade mark, there is much to be said for reinstatement. If it holds none of these, a clean close followed by a new formation can be the shorter route. In both cases the outstanding filings still have to be submitted." },
        { f: "I have lost the EIN. What now?", a: "The IRS issues a confirmation of the existing number when the responsible party requests it. Applying for a second EIN would be the wrong step: the open years are tied to the first." },
        { f: "The previous service will not release the documents.", a: "Most of it can be had without the service: certificate of formation and reports are in the register, and the IRS confirms the EIN. Only an individually drafted operating agreement may have to be drawn up again." },
        { f: "Do you also check LLCs with several members?", a: "Yes. Instead of Form 5472, a partnership return on Form 1065 is generally due in that case. We state scope and fee after looking through the documents." },
      ],
    },
  ],
  verwandt: ["us-pflichten", "us-firmengruendung", "us-marke"],
  schluss: { h2: "Bring the documents you have.", text: "Even if it is only the name and the year of formation: in the call we look into the register together and tell you the first step.", bild: "archiv" },
  quellen: [
    { titel: "IRS, Delinquent International Information Return Submission Procedures", url: "https://www.irs.gov/individuals/international-taxpayers/delinquent-international-information-return-submission-procedures" },
    { titel: "Florida Statutes 2026, § 605.0715, Reinstatement", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0715" },
    { titel: "Florida Statutes 2026, § 605.0213, Fees", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0213" },
    { titel: "Florida Statutes 2026, § 607.193, supplemental fee and late charge", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.193" },
    { titel: "IRS, Form 8822-B", url: "https://www.irs.gov/forms-pubs/about-form-8822-b" },
  ],
};
export default s;
