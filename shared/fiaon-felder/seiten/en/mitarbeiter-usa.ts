import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "mitarbeiter-usa",
  seo: {
    titel: "Hiring staff in the US: employer costs — FIAON Global",
    beschreibung: "Hiring staff in the US: calculate employer costs, choose the route, keep the deadlines. We organise your first hire through licensed providers.",
  },
  held: {
    form: "spalte", bild: "loft", film: "loft", alt: "Brick-walled office with tall windows, the skyline of an American city beyond.", lage: "40% 50%",
    h1: "Your first colleague", h1b: "in America.",
    lead: "Hiring in the US means registrations at two levels, deadlines from the first working day and insurance that differs by state. We put everything in order before the job offer goes out.",
    werkzeug: { titel: "Calculate the costs", zeile: "Salary, contributions, insurance" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "nacht", form: "zeilen", auge: "Four options", h2: "Who do you hire first?",
      punkte: [
        { titel: "Someone in sales.", text: "They know the sector, live in the target region and work from home. An office comes later.", bild: "stadt" },
        { titel: "Someone for service.", text: "Your machines stand in three states. A technician on the ground saves every flight and keeps the customers.", bild: "halle" },
        { titel: "The head of the site.", text: "They negotiate with landlords, suppliers and banks. Here experience counts for more than the salary.", bild: "saal" },
        { titel: "A colleague from head office.", text: "They bring knowledge with them but need a visa. An immigration attorney files the application; we build that time into the plan.", bild: "flugsteig" },
      ],
    },
    {
      art: "text", ton: "tiefe", auge: "Employment in the US", h2: "Much is more flexible. Some things are stricter.",
      absaetze: [
        "In most states, either side can end an employment relationship without a long notice period. Paid holiday and sick pay are rarely in the statute; they are in the job offer. If you want to win good people, that is where you settle them.",
        "Record-keeping is stricter. The right to work is verified on a dedicated form, every hire is reported to the state, every hour of overtime is paid according to fixed rules. Mistakes often come to light only when someone leaves the company.",
      ],
      seite: { titel: "What a good job offer contains", punkte: ["Annual salary, paid every two weeks", "Contribution to health insurance", "Paid days of holiday", "Retirement plan with an employer contribution", "Place of work, including when working from home"] },
    },
    {
      art: "fakten", ton: "papier", h2: "What no employer can avoid.",
      punkte: [
        { wert: "7.65%", label: "of wages is what the employer pays for Social Security and Medicare. The larger part ends in 2027 at annual wages of US$192,300.", quelle: "Social Security Administration", url: "https://www.ssa.gov/oact/cola/cbb.html" },
        { wert: "US$7,000", label: "per person per year is the base for federal unemployment insurance. After the credit for state contributions, 0.6 per cent generally remains.", quelle: "Internal Revenue Service, Topic 759", url: "https://www.irs.gov/taxtopics/tc759" },
        { wert: "Three", label: "business days after the first working day: by then Section 2 of Form I-9 must be completed.", quelle: "U.S. Citizenship and Immigration Services", url: "https://www.uscis.gov/i-9-central/completing-form-i-9/completing-section-2-employer-review-and-attestation" },
        { wert: "Twenty", label: "days is the most that federal law allows for reporting a new hire. Some states require it sooner.", quelle: "Administration for Children and Families", url: "https://acf.gov/css/employers/employer-responsibilities/new-hire-reporting" },
      ],
    },
    { art: "werkzeug", ton: "nacht", h2: "What a position really costs.", lead: "The salary is the largest part, not the whole. Move the sliders; the statutory contributions are calculated with the values for 2027.", hinweis: "Payroll taxes according to the Social Security Administration and the Internal Revenue Service, Florida according to its Department of Revenue. Everything else is an assumption that you set yourself.", klartext: "In 2027 employers in the US pay 6.2 per cent for Social Security on wages as far as the limit of US$192,300, and 1.45 per cent for Medicare on the whole wage. Added to that are federal unemployment insurance on the first US$7,000, state unemployment insurance, workers’ compensation insurance and, depending on what you offer, health insurance and a retirement plan." },
    {
      art: "vergleich", ton: "papier", h2: "Three routes to the first hire.", betont: 1,
      kopf: ["", "Employer of record", "Your own US company", "Independent contractor"],
      zeilen: [
        ["Who is the employer?", "The provider; you give the instructions", "Your company", "No one; it is a contract for services"],
        ["Suitable for", "One or two positions, a market test", "Several positions, an office of your own", "Clearly defined projects"],
        ["US company needed", "No", "Yes, with tax number", "No"],
        ["Registrations", "With the provider", "Federal and state", "None as an employer"],
        ["Running costs", "A monthly surcharge", "Payroll and insurance", "The contractor’s fee only"],
        ["What we watch for", "The provider’s licence in the state", "Every deadline from day one", "Misclassification: someone who works like an employee often is one"],
      ],
    },
    {
      art: "exponat", ton: "nacht", form: "stapel", bild: "loft", h2: "The personnel file, before anyone starts.",
      lead: "Four documents that must be ready on the first working day. We put them together with the employer of record.",
      vermerk: "Samples with an invented person and invented amounts.",
      punkte: [
        { titel: "The job profile for the US market", text: "A German job title says little over there. We describe role, salary range and location the way they are read there.", blatt: { titel: "Regional Sales Manager", unter: "Based in Miami, travel in the South-East", teile: [{ t: "tabelle", z: [["Base salary", "US$92,000"], ["Target bonus", "US$18,000"], ["Reports to", "Sales, Stuttgart"], ["Start", "1 April"]] }, { t: "zwischen", s: "Tasks in the first six months" }, { t: "liste", z: ["Visit twelve specialised retailers", "Prepare two framework agreements", "Staff the trade fair stand in Chicago"] }, { t: "text", s: "Comparable positions in the Miami area range from US$84,000 to US$101,000." }] } },
        { titel: "The job offer letter", text: "A US offer letter is shorter than a German employment contract. That makes it all the more important that every sentence is exact.", blatt: { titel: "Offer letter, key points", unter: "For sign-off by the US attorney", teile: [{ t: "haken", z: [["Salary and pay days", true], ["Termination under Florida law", true], ["Health insurance from the first month", true], ["Confidentiality and inventions", true], ["Non-compete clause", false]] }, { t: "text", s: "Open: non-compete clauses are treated differently from state to state. The attorney decides on the wording." }] } },
        { titel: "The calendar for the first thirty days", text: "What must be done on the first day, in the first week and by the end of the month.", blatt: { titel: "From the first working day", unter: "Federal deadlines", teile: [{ t: "plan", spalten: ["Day 1", "Day 4", "Wk 2", "Wk 3"], z: [["Form I-9, Section 1", 1, 1], ["Form I-9, Section 2", 1, 2], ["Form W-4", 1, 1], ["Report to the state", 1, 4], ["First payroll run", 3, 1]] }, { t: "text", s: "The employer examines the identity documents itself and retains the form. It is submitted only on request." }] } },
        { titel: "Costs over the course of the year", text: "Unemployment insurance is due only on the first dollars earned, which means in January. With high salaries, Social Security also ends later in the year.", blatt: { titel: "Employer costs per month", unter: "Salary US$92,000, Florida, excluding bonus", teile: [{ t: "balken", z: [["January", 100, "9,123"], ["February to December", 97, "8,892 each"]] }, { t: "tabelle", kopf: ["Item", "US$ per year"], z: [["Salary", "92,000"], ["Social Security, Medicare", "7,038"], ["Unemployment insurance", "231"], ["Health insurance", "7,200"], ["Workers’ compensation", "460"], ["Total", "106,929"]] }] } },
      ],
    },
    {
      art: "weg", ton: "papier", form: "linie", h2: "From the decision to the first working day.",
      schritte: [
        { titel: "Define the position", zeit: "Week one", text: "Role, state, salary range. The state determines contributions and insurance, which is why it comes first." },
        { titel: "Settle the route", zeit: "Week two", text: "Employer of record or your own company. We ask licensed providers for quotes and set them side by side." },
        { titel: "Register", zeit: "Weeks three to five", text: "Payroll tax account with the state, workers’ compensation, payroll. With an employer of record, most of this step falls away." },
        { titel: "Send the job offer", zeit: "Week six", text: "A US attorney signs off the letter. You sign, and the candidate accepts." },
        { titel: "First day", zeit: "After that", text: "Forms, access, contacts. After the first payroll run, we go through the payslip with you once." },
      ],
    },
    { art: "bildband", bild: "stadt", film: "stadt", alt: "Street canyon between glass façades, the sea at the far end.", satz: "Those who have someone over there get called back over there.", zeile: "One person in the right time zone changes more than any advertisement." },
    {
      art: "rollen", ton: "tiefe", h2: "You do the hiring.", lead: "Payroll, employment law and insurance rest with providers licensed in the state concerned.", partner: "Employer of record, US attorney",
      aufgaben: [["Name the position, salary range and state", "sie"], ["Hold the interviews and make the choice", "sie"], ["Write the job profile for the US market", "fiaon"], ["Compare the quotes from employers of record", "fiaon"], ["Calculate employer costs for the first year", "fiaon"], ["Review the job offer letter", "partner"], ["Register as an employer with the state", "partner"], ["Set up workers’ compensation and health insurance", "partner"], ["Run payroll and remit contributions", "partner"], ["Keep the deadline calendar for the first three months", "fiaon"], ["Direct the work and set targets", "sie"]],
    },
    {
      art: "umfang", h2: "Coordination for each hire.",
      text: "Further positions in the same state involve less work. We reflect that in your proposal.",
      enthalten: ["Job profile in English", "Cost calculation for the first year", "Comparison of licensed employers of record", "Deadline calendar for three months", "Review of the first payslip"],
      nicht: ["Salary, contributions and insurance", "Charges of the employer of record", "The US attorney’s fee", "The search for candidates", "Visas for seconded staff"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Clear limits.",
      punkte: [
        { titel: "We are not an employer of record", text: "The employer is the licensed provider or your own company. We coordinate and keep the sequence in view." },
        { titel: "Employment law stays with the attorney", text: "Termination, protection against discrimination, overtime: each state has its own law on these, and one wrong line can prove costly." },
        { titel: "No detours around contributions", text: "Anyone who works like an employee is carried on the books as an employee. We do not act on requests to the contrary." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions before the first hire.",
      fragen: [
        { f: "Can we hire without a US company?", a: "Yes, through a provider that acts as the employer of record. It registers, runs payroll and remits the contributions. For one or two positions that is often the calmer route." },
        { f: "Do we have to pay for health insurance?", a: "Small employers are not obliged to under federal law. In many occupations it is expected, and without it you will find it harder to hire. Include the contribution in your figures from the start." },
        { f: "What applies if the person lives in another state?", a: "As a rule, what matters is where the work is done. A person working from home in Texas triggers registrations in Texas, even if your company is based in Florida." },
        { f: "Can we second someone from Europe?", a: "It is possible, with the appropriate visa. That is a matter for a US immigration attorney. Allow considerably more time for it than for a local hire." },
        { f: "How does an employment relationship end?", a: "Often without a statutory notice period, but never without rules. In some states the final pay is due on the same day. Before any termination, your attorney is part of the conversation." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "fahrplan-usa", "us-pflichten"],
  schluss: { h2: "Which position would you like to fill?", text: "Tell us the role and the state. On the call we work through the costs and choose the route.", bild: "miami" },
  quellen: [
    { titel: "Social Security Administration, Contribution and Benefit Base 2027", url: "https://www.ssa.gov/oact/cola/cbb.html" },
    { titel: "Internal Revenue Service, Topic 759, Form 940", url: "https://www.irs.gov/taxtopics/tc759" },
    { titel: "Florida Department of Revenue, Reemployment Tax", url: "https://floridarevenue.com/taxes/taxesfees/Pages/rt_rate.aspx" },
    { titel: "Florida Division of Workers’ Compensation, Coverage Requirements", url: "https://www.myfloridacfo.com/division/wc/employer/coverage-requirements" },
    { titel: "USCIS, Form I-9, Section 2", url: "https://www.uscis.gov/i-9-central/completing-form-i-9/completing-section-2-employer-review-and-attestation" },
    { titel: "Administration for Children and Families, New Hire Reporting; all accessed 23 December 2026", url: "https://acf.gov/css/employers/employer-responsibilities/new-hire-reporting" },
  ],
};
export default s;
