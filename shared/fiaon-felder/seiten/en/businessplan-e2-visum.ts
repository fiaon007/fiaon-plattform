import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "businessplan-e2-visum",
  geaendert: "2027-01-01", // E-700: headline
  seo: {
    titel: "Business plan for the E-2 visa — FIAON Global",
    beschreibung: "Business plan for the E-2 visa: five-year figures, proof of investment and hiring plan in English, coordinated with your US immigration attorney.",
  },
  held: {
    form: "akte", bild: "flugsteig", film: "flugsteig", alt: "Empty departure gate in the morning, a single suitcase in front of the glass front, an aircraft standing outside.", lage: "40% 60%",
    // E-700 (01.01.2027): sister of the German headline „Businessplan für Ihr E2 Visum“ — the search term in the headline.
    h1: "Business plan", h1b: "for your E-2 visa.",
    lead: "Anyone moving to the US as an entrepreneur on an E-2 visa has to show that the business is viable. We write the business plan and work out the figures; your US immigration attorney files the application.",
    werkzeug: { titel: "Check your documents", zeile: "What you have and what is missing" },
  },
  abschnitte: [
    { art: "satz", ton: "tiefe", text: "At the consulate, your plan is read by someone who knows neither you nor your sector and still has many files to get through that day. They are looking for three answers: Is the money already in the business? Can the business sustain itself? Does it create jobs?", dazu: "We build the structure around that. Each of the three answers comes first, the evidence behind it." },
    {
      art: "lagen", ton: "nacht", form: "streifen", auge: "By type of business", h2: "What the plan has to show.", lead: "The visa is not tied to any sector. What matters is that you build and direct the business.",
      punkte: [
        { titel: "Hospitality and retail", text: "High start-up costs, a visible investment, staff from opening day. The lease is the most important document.", bild: "gastraum" },
        { titel: "Trades and manufacturing", text: "Machinery documents the investment. What the plan has to explain in most detail is how you will find skilled staff locally.", bild: "halle" },
        { titel: "Agency and services", text: "Little equipment, a great deal of skill. What counts here is what is committed beyond laptop and office, such as staff and contracts.", bild: "loft" },
        { titel: "Taking over a business", text: "Revenue and staff are already there. The plan shows what you will do better and rests on real accounts.", bild: "schluessel" },
      ],
    },
    {
      art: "fakten", ton: "tiefe", h2: "What the application is measured against.",
      punkte: [
        { wert: "Five years", label: "Within this period the business should generate more than a bare living for the family. That is why the plan projects over five years.", quelle: "8 CFR 214.2(e), eCFR", url: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/subpart-A/section-214.2" },
        { wert: "50%", label: "of the shares, at the least, are held by the applicant, or the applicant demonstrably runs the business from a senior managing position.", quelle: "USCIS, E-2 Treaty Investors", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/e-2-treaty-investors" },
        { wert: "No figure", label: "The investment must be “substantial”; the regulation names no minimum sum. It is measured against what the business needs, and the money must be committed.", quelle: "8 CFR 214.2(e), eCFR", url: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/subpart-A/section-214.2" },
        { wert: "1956", label: "is the year in which the treaty with Germany, on which the E-2 visa rests, entered into force. The treaty with Switzerland has applied since 1855.", quelle: "U.S. Department of State, Treaty Countries", url: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/fees/treaty.html" },
      ],
    },
    { art: "werkzeug", ton: "nacht", h2: "Which documents do you already have?", lead: "Tick what is ready. The status shows which chapters of your plan are fully documented and what the others are waiting for.", hinweis: "The list shows a typical scope. Your immigration attorney clarifies which documents the consulate wants to see in your case.", klartext: "Ten documents lead to seven chapters: the business, the owner, the investment, the funds, market and location, five years in figures, and staff. The client supplies the passport, CV and certificates, the source of funds, invoices and proof of payment, and the lease. The attorney supplies an assessment and the consulate’s requirements; FIAON supplies the US company documents, the location data and the cost plan." },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "A plan that can be checked.",
      lead: "In English, with a list of exhibits, every figure traced back to a document.",
      vermerk: "Sample pages for an invented business. Names and amounts are made up.",
      punkte: [
        { titel: "The investment", text: "What has been paid or contractually committed, and what is still in the account.", blatt: { titel: "Investment Summary", unter: "Coffee roastery with café, Tampa, Florida", teile: [{ t: "zahl", w: "US$186,000", l: "Total requirement until opening" }, { t: "balken", z: [["Roaster, counter", 100, "74,000"], ["Fit-out", 82, "48,000"], ["Rent, deposit", 100, "21,000"], ["Stock", 40, "15,000"], ["Reserve", 0, "28,000"]] }, { t: "text", s: "Bars: already paid or contractually committed. Together US$140,360, which is 75 per cent of the requirement." }] } },
        { titel: "Five years in figures", text: "Revenue, result and owner’s salary, cautiously calculated and with reasons given.", blatt: { titel: "Five-Year Projection", unter: "Revenue and result before tax", teile: [{ t: "kurve", p: [238, 371, 464, 548, 612], p2: [-22, 31, 68, 97, 121], von: "Year one", bis: "Year five" }, { t: "tabelle", kopf: ["", "Year 1", "Year 3", "Year 5"], z: [["Revenue", "238", "464", "612"], ["Staff", "96", "168", "214"], ["Result", "−22", "68", "121"]] }, { t: "text", s: "Solid line: revenue. Dashed line: result. In thousands of US$. The owner’s pay is included in staff costs. From the second year there is profit on top of that." }] } },
        { titel: "The hiring plan", text: "Which position is created in which year, and what the owner does personally.", blatt: { titel: "Hiring Plan", unter: "Employees, not counting the owner", teile: [{ t: "plan", spalten: ["Y1", "Y2", "Y3", "Y4", "Y5"], z: [["Barista, two positions", 1, 5], ["Head roaster", 2, 4], ["Sales to restaurants", 3, 3], ["Shift supervisor", 4, 2]] }, { t: "zwischen", s: "The owner’s role" }, { t: "text", s: "Management, buying and quality. From the second year, the owner no longer works behind the counter." }] } },
        { titel: "The market at the location", text: "A catchment area you can check on foot, instead of figures for the whole of America.", blatt: { titel: "Market and Location", unter: "Two-mile radius", teile: [{ t: "tabelle", z: [["Households", "9,400"], ["Offices with more than 20 people", "61"], ["Cafés that roast their own coffee", "2"], ["Weekday footfall", "3,100"]] }, { t: "zwischen", s: "Conclusion" }, { t: "text", s: "Two cafés in the area roast their own coffee; neither supplies other businesses. The roastery fills that gap from the third year." }] } },
        { titel: "The list of exhibits", text: "The bridge to the application: the plan gives the letter, the exhibit holds the evidence.", blatt: { titel: "List of Exhibits", unter: "Matched to the statements in the plan", teile: [{ t: "haken", z: [["A Company documents", true], ["B Source of funds", true], ["C Invoices and proof of payment", true], ["D Lease", true], ["E CV and certificates", true], ["F Employment contracts", false]] }, { t: "text", s: "F follows after the first hire." }, { t: "stempel", s: "To the attorney" }] } },
      ],
    },
    {
      art: "text", ton: "nacht", auge: "Before we write", h2: "Four weaknesses we look for first.",
      absaetze: [
        "Weak plans show themselves in four places. First, the money is still sitting in the account instead of being tied up in rent, fit-out and equipment. Second, the figures rise by the same percentage year after year, and nobody says where the customers come from.",
        "Third, according to the plan, the owner does everything personally. The business then looks like a job and not like a company. Fourth, the CV does not match the sector, and nobody explains who brings the missing experience.",
        "We check these four points before the first chapter is written. If one of them cannot be resolved, we tell you while another route is still open.",
      ],
      seite: { titel: "Our first four questions", punkte: ["Which invoices have already been paid?", "Where will your customers come from in the first year?", "Who will be on the payroll in twelve months?", "What have you already done in this sector?"] },
    },
    {
      art: "weg", ton: "papier", form: "leiter", h2: "From the go-ahead to the interview.",
      schritte: [
        { titel: "Establish eligibility", zeit: "Beforehand", text: "A US immigration attorney checks whether the E-2 visa fits your situation. We begin only once the attorney has said yes." },
        { titel: "Company and account", zeit: "Month one", text: "Your US company is formed; the account comes next. All investments are paid from there, so that every payment can be documented." },
        { titel: "Organise the investment", zeit: "Month two", text: "Lease, equipment, fit-out. We keep the list, you make the payments, and the receipts go into the exhibits." },
        { titel: "Figures and text", zeit: "Month three", text: "Market, five-year projection, staff. You read every draft, because at the interview you answer the questions yourself." },
        { titel: "Cross-check with the attorney", zeit: "Month three", text: "The attorney compares the plan with the application. We clear away any contradictions between the two documents." },
        { titel: "Preparing for the interview", zeit: "Before the appointment", text: "We go through the figures with you until you can explain them without notes. The attorney prepares you for the procedure." },
      ],
    },
    { art: "bildband", bild: "florida", film: "florida", alt: "High-rise buildings beside calm water in Florida after sunset, palm trees on the left.", satz: "Over there, nobody knows you yet.", zeile: "That is why the plan describes both: the company and the person who runs it." },
    {
      art: "rollen", ton: "tiefe", h2: "Our plan, your attorney’s application.", lead: "The attorney works under their own licence and issues their own invoice. They represent you, not us.", partner: "US immigration attorney",
      aufgaben: [["Check eligibility for the visa", "partner"], ["Provide passport, CV and certificates", "sie"], ["Document the source of funds", "sie"], ["Form the US company, as a separate engagement", "fiaon"], ["Keep the list of investments with receipts", "fiaon"], ["Analyse market and location", "fiaon"], ["Calculate the five-year figures and give the reasons", "fiaon"], ["Write the business plan in English", "fiaon"], ["Complete and file the application", "partner"], ["Prepare you for the consulate", "partner"], ["Explain the figures at the interview", "sie"]],
    },
    {
      art: "umfang", h2: "What the business plan includes.",
      text: "We answer the attorney’s queries on the plan after delivery as well. Your proposal sets out the exact scope before you commit.",
      enthalten: ["Business plan in English", "Revenue, costs and result for five years", "Hiring plan with job descriptions", "List of exhibits", "Two revisions following your attorney’s comments", "A run-through of the figures before your appointment"],
      nicht: ["The US immigration attorney’s fee", "The consulate’s visa charges", "Formation of the US company", "Certified translations"],
    },
    {
      art: "grenzen", ton: "nacht", auge: "Our ground rules", h2: "What we tell you beforehand.",
      punkte: [
        { titel: "Plan and application are two different things", text: "We write the business plan. The application, the procedure and representation before the consulate rest with your immigration attorney." },
        { titel: "Only with an attorney", text: "Without a licensed US immigration attorney we do not accept the engagement. Plan and application have to fit together." },
        { titel: "Real figures only", text: "We write nothing that you cannot document. A gap is named and closed, not covered over." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions before the move.",
      fragen: [
        { f: "How much money do I have to invest?", a: "The regulation names no sum. The investment must be in proportion to the business and actually committed. A workshop needs more than an agency. What is sufficient in your case is for your attorney to assess." },
        { f: "May part of it be financed?", a: "That depends on what you are liable for. A loan for which only the business is answerable does not, as a rule, count as your investment. Speak to the attorney about it before you borrow anything." },
        { f: "Can my partner and children come too?", a: "Spouses and unmarried children under twenty-one can come with you, even if they hold a different nationality. The same attorney files the application. In the plan we take account of the living costs of the whole family." },
        { f: "I already have a plan in German. Is a translation enough?", a: "Usually not. A plan written for your bank answers different questions. We are glad to carry over figures and market knowledge; structure and evidence are built anew." },
        { f: "What if everything develops differently after arrival?", a: "Then we update the plan under a separate engagement. At a renewal, what counts is what the business has achieved. Keep accounts, payroll records and invoices well organised from the start." },
      ],
    },
  ],
  verwandt: ["us-firmengruendung", "firmenkauf", "mitarbeiter-usa"],
  schluss: { h2: "What would you like to build over there?", text: "Describe the business, the location and the budget to us. If no attorney is involved yet, we talk about that first.", bild: "flagge" },
  quellen: [
    { titel: "Code of Federal Regulations, 8 CFR 214.2(e), Treaty Investors", url: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/subpart-A/section-214.2" },
    { titel: "U.S. Citizenship and Immigration Services, E-2 Treaty Investors", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/e-2-treaty-investors" },
    { titel: "U.S. Department of State, Treaty Countries; all accessed 23 December 2026", url: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/fees/treaty.html" },
  ],
};
export default s;
