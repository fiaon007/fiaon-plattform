import type { FeldSeite } from "../../typen";

const GRW = "https://www.bundeswirtschaftsministerium.de/Redaktion/DE/Downloads/G/koordinierungsrahmen-der-grw-ab-januar-2026.pdf?__blob=publicationFile&v=1";
const s: FeldSeite = {
  slug: "foerdermittel",
  seo: {
    titel: "Checking business grants in Germany — FIAON Global",
    beschreibung: "Business grants in Germany: which programmes fit your project, when the application must be filed and what evidence is required afterwards.",
  },
  held: {
    form: "spalte", bild: "halle", film: "halle", alt: "Bright, empty production hall with a single new machine.", lage: "42% 50%",
    h1: "First the application,", h1b: "then the contract.",
    lead: "A purchase contract signed too early can cost you the entire grant. We check which programmes fit your project and put the steps in the right sequence.",
    werkzeug: { titel: "Grant check", zeile: "Project, federal state, size, progress" },
  },
  abschnitte: [
    {
      art: "text", ton: "tiefe", auge: "The most important rule", h2: "A signature on the wrong day.",
      absaetze: [
        "A business finds the right machine; the supplier holds the quotation until Friday. The owner signs. On Monday someone mentions a grant. For this machine it is then usually too late, however good the project may be.",
        "In most programmes the start is the first binding contract, not the delivery and not the invoice. Planning, soil surveys and permits may as a rule be commissioned beforehand.",
        "Some bodies require only that the application has been filed, others the finished decision notice. That difference is the first thing we clarify.",
      ],
      seite: { titel: "Does it count as the start?", punkte: ["Purchase contract for a machine: yes", "Job awarded to a tradesperson: yes", "Breaking ground: yes", "Lease contract: depends on the programme", "Quotation, planning, permit: usually no"] },
    },
    { art: "werkzeug", ton: "nacht", h2: "What is open to your project.", lead: "Four details are enough for a first selection; where a fixed rate applies, the costs also show you the amount. Each programme comes with the reason and the official source.", hinweis: "As at December 2026, checked against the websites of the bodies responsible. For company size, turnover and balance sheet total count alongside the number of employees. The selection is not complete, and programmes change. The decision notice on an application is issued by the body responsible.", klartext: "The grant check asks for the project, the federal state, the company size and the progress made. The most important rule: in most programmes the application must be filed before the first binding contract. For the BAFA energy programmes you also have to wait for the decision notice before you sign the contract. One exception is the tax-based research allowance, which can also be applied for when a project is under way or already completed." },
    {
      art: "fakten", ton: "papier", h2: "Where the programmes stand today.",
      punkte: [
        { wert: "25%", label: "of the investment is the federal rate for small companies on efficient motors, pumps, fans and compressed air; for medium-sized companies it is 20%. Each measure must come to at least €2,000.", quelle: "BAFA, Energy and Resource Efficiency, Module 1, as at December 2026", url: "https://www.bafa.de/DE/Energie/Energieeffizienz/Energieeffizienz_und_Prozesswaerme/Modul1_Querschnittstechnologien/modul1_querschnittstechnologien_node.html" },
        { wert: "35%", label: "is the rate of the tax-based research allowance for small and medium-sized companies on application; in all other cases it is 25%. The application to the tax office remains possible for four years after the financial year.", quelle: "Certification Body for Research Allowance, as at December 2026", url: "https://www.bescheinigung-forschungszulage.de/neu-hier" },
        { wert: "14 states", label: "award investment grants from the Joint Task for improving regional economic structures, many of them only in selected regions. The application must have been received before work begins.", quelle: "GRW coordination framework from January 2026", url: GRW },
        { wert: "Pause", label: "at the Central Innovation Programme for SMEs: since 7 July 2026 no new applications have been accepted, except in ongoing calls with partner countries. Resumption is intended for early 2027.", quelle: "ZIM, announcement of 7 July 2026", url: "https://www.zim.de/ZIM/Redaktion/DE/Meldungen/2026/3/2026-07-07-befristeter-antragsstopp.html" },
      ],
    },
    {
      art: "lagen", ton: "tiefe", form: "paar", h2: "Which projects are worth checking.",
      punkte: [
        { titel: "New machines, a larger hall", text: "Location and company size are decisive. The same investment can be funded on one side of a district boundary and not on the other.", bild: "rohbau" },
        { titel: "Old equipment, a\u00a0high electricity bill", text: "Compressed air, pumps, drives: those who replace existing equipment with efficient systems find clear rates and clear technical requirements at federal level.", bild: "leitungen" },
        { titel: "Development of your own", text: "A joiner who tries out a new joint can be doing research too. What matters is whether the outcome was uncertain and the effort has been documented.", bild: "werkstatt" },
        { titel: "Takeover and fresh start", text: "When a business is founded or handed on, the subject is less grants than promotional loans. The route to them runs through your own bank.", bild: "schluessel" },
      ],
    },
    { art: "satz", ton: "nacht", text: "Grants come with deadlines, evidence and an audit at the end.", dazu: "If you know this beforehand, no letter from the funding body will surprise you later." },
    {
      art: "exponat", ton: "papier", form: "stapel", h2: "What your folder holds at the end.",
      lead: "Five sheets accompany a project from the first check to the last piece of evidence.",
      vermerk: "Sample sheets with an invented business: a joinery, 24 employees, a new compressed-air system and a development of its own.",
      punkte: [
        { titel: "Result of the check", text: "Which programmes fit, which do not, and why. A no is in there too, with its reasons.", blatt: { titel: "Two programmes fit", unter: "Check of 11 January 2027", teile: [{ t: "tabelle", kopf: ["Programme", "Result"], z: [["Efficient compressed air, Module 1", "Fits"], ["Research allowance", "Fits"], ["Promotional loan through your own bank", "Possible"], ["Regional grant", "Ruled out"]] }, { t: "text", s: "The regional grant is ruled out: the site lies outside the assisted areas." }, { t: "zwischen", s: "Our suggestion" }, { t: "text", s: "Apply for the compressed air first and sign the contract only after the decision notice. The development carries on; here the start does no harm." }] } },
        { titel: "Timetable with standstill period", text: "The longest bar shows the weeks in which nothing may be signed. The sheet hangs in the office next to the calendar.", blatt: { titel: "When you may sign", unter: "Compressed-air system, January to June 2027", teile: [{ t: "plan", spalten: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], z: [["Gather quotations", 1, 1], ["File the application", 2, 1], ["Sign nothing", 1, 3], ["Decision notice", 3, 1], ["Contract, installation", 4, 2], ["Evidence", 6, 1]] }, { t: "text", s: "The decision notice in March is an assumption. If it moves, the contract and the installation move with it." }] } },
        { titel: "Cost plan", text: "Rarely is everything eligible. The plan separates what may be claimed from what you bear alone.", blatt: { titel: "What may be claimed", unter: "Compressed-air system, quotation 2 of 3", teile: [{ t: "tabelle", kopf: ["Item", "Amount", "Eligible"], z: [["Compressor", "€58,000", "Yes"], ["Control system", "€14,000", "Yes"], ["Fitting", "€8,000", "Yes"], ["New floor covering", "€6,500", "No"]] }, { t: "tabelle", z: [["Eligible", "€80,000"], ["Rate, small company", "25%"], ["Grant, as calculated", "€20,000"], ["Your own share", "€66,500"]] }] } },
        { titel: "Application", text: "Project, benefit, costs, timetable, in the language of the body that reads it. You check every statement before it goes out.", blatt: { titel: "Checked before sending", unter: "Five statements every funding body checks", teile: [{ t: "haken", z: [["Size of the company including shareholdings", true], ["Project not yet started", true], ["Three quotations enclosed", true], ["Other funding declared", true], ["Authority to sign as per the register extract", true]] }, { t: "text", s: "All statements come from the records of the business. The owner confirmed each one individually on 2 February." }, { t: "stempel", s: "Complete" }] } },
        { titel: "Evidence", text: "After installation the body wants to know what the money was used for. By then the folder is already sorted.", blatt: { titel: "Use of the money evidenced", unter: "Submitted in June 2027, ahead of the deadline", teile: [{ t: "tabelle", kopf: ["Document", "Amount", "Paid"], z: [["Compressor invoice", "€58,000", "12 May"], ["Control system invoice", "€14,000", "12 May"], ["Fitting invoice", "€8,000", "3 June"]] }, { t: "haken", z: [["Photographs of the old system", true], ["Commissioning", true], ["Proof of disposal", true]] }, { t: "text", s: "Keep: all documents in the original, for as long as the decision notice requires." }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "From the check to the evidence.", lead: "There are usually several months between the first quotation and the payment. Plan your financing so that the grant comes last.",
      schritte: [
        { titel: "Check", zeit: "Two weeks", text: "Project, location, size and funding already received. After that it is settled what fits." },
        { titel: "Apply", zeit: "Two to four weeks", text: "Quotations, cost plan and description. You confirm the details and submit." },
        { titel: "Wait", zeit: "The body sets the duration", text: "During this time we prepare answers to queries and make sure that no contract comes into being too early." },
        { titel: "Carry out", zeit: "To your plan", text: "Contracts may now be signed. We report changes to the project before they happen." },
        { titel: "Provide evidence", zeit: "After completion", text: "Invoices, payments, photographs. In most programmes the grant is paid only after that." },
      ],
    },
    {
      art: "vergleich", ton: "tiefe", h2: "Three kinds of funding.", lead: "They differ in when the money arrives and whether you pay it back.",
      kopf: ["", "Grant", "Promotional loan", "Research allowance"],
      zeilen: [
        ["Repayment", "No, if all conditions are met", "Yes, over a long term", "No"],
        ["Apply to", "Federal government, state or their funding body", "Your own bank", "Certification body, then the tax office"],
        ["Timing", "Before the first contract", "Before the project begins", "Also possible afterwards"],
        ["Money arrives", "Usually after the evidence", "On drawdown", "With the tax assessment"],
        ["Suitable for", "Investment, energy, location", "Larger projects, takeovers", "Development of your own"],
      ],
    },
    { art: "bildband", bild: "tisch", film: "tisch", lage: "68% 50%", alt: "A blank sheet and a pen on a dark table top, crossed by the shadow of a window.", satz: "The quotation is here. Leave the pen where it is for now.", zeile: "Your timetable names the right day to sign." },
    {
      art: "beispiel", ton: "papier", h2: "What comes together for a joinery firm.", lead: "A new compressed-air system and a joint for soundproof doors developed in-house. For the system, the decision notice must arrive before the contract is signed; for the development, it need not.",
      zahlen: [{ wert: "€20,000", label: "grant for the compressed air: 25% of €80,000 in eligible costs" }, { wert: "€50,400", label: "research allowance: 35% of €144,000, that is €120,000 in staff costs and a flat 20% for overheads" }, { wert: "€70,400", label: "together, on costs of €200,000" }],
      text: ["The contract for the compressed air was signed only after the decision notice. The development had been running since January, and with the research allowance that does no harm."],
      vermerk: "Worked example with an invented business, using the rates of December 2026. It assumes that both bodies accept the costs and that the small company applies for the higher research allowance.",
    },
    {
      art: "rollen", ton: "nacht", h2: "We write, you\u00a0check and sign.", partner: "Your tax adviser",
      aufgaben: [["Describe the project and the timing you want", "sie"], ["Search for programmes and check the conditions", "fiaon"], ["Determine company size including shareholdings", "fiaon"], ["Confirm figures and staff costs", "partner"], ["Write the cost plan and the description", "fiaon"], ["Check the details and sign the application", "sie"], ["Prepare answers to queries from the funding body", "fiaon"], ["Claim the research allowance in the tax return", "partner"], ["Monitor deadlines and evidence", "fiaon"]],
    },
    {
      art: "umfang", h2: "What the check and the application cover.",
      text: "The scope is fixed beforehand and does not depend on the decision notice. If no programme fits, the work ends after the check.",
      stufen: [{ name: "Check", text: "Suitable programmes with conditions, deadlines, calculated amount and a clear sequence of steps." }, { name: "Application", text: "Per programme: cost plan, description, documents, queries from the body and the list for the evidence." }],
      enthalten: ["Check at federal, state and regional level", "Written result with sources", "Timetable with standstill period", "Cross-check against funding already received", "One call about the result"],
      nicht: ["Approval of the application", "Tax return and annual accounts; these are for your tax adviser", "Technical surveys and energy audits", "Support programmes outside Germany"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "What you should know before applying.",
      punkte: [
        { titel: "False statements are a criminal offence", text: "Subsidy fraud begins with recklessly incorrect statements (§ 264 Strafgesetzbuch, the German Criminal Code). That is why we write only what is evidenced, and you confirm every figure." },
        { titel: "There is no entitlement to many grants", text: "Budgets can be exhausted, programmes can pause. Your project should therefore pay its way without funding as well." },
        { titel: "Not everything can be combined", text: "There are rarely two grants for the same costs. We check which combination is permitted and which single programme yields more." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions about grants.",
      fragen: [
        { f: "I have already signed. Is everything lost?", a: "For most grants relating to exactly this contract: yes. The research allowance remains open if the project includes development of your own. And a second, clearly separate phase of the project can allow applications of its own." },
        { f: "What is a small company for the purposes of funding?", a: "Fewer than fifty employees and no more than ten million euros in annual turnover or balance sheet total. Shareholdings are counted in; this is easily overlooked and can bring the application down." },
        { f: "When does the money arrive?", a: "With a grant, as a rule after completion and evidence. So you pay first. We work out in the timetable how that goes without a cash squeeze." },
        { f: "Are there grants in Austria or Switzerland too?", a: "Yes, but under rules of their own. Our service covers programmes for sites in Germany. For other countries we name the public body responsible." },
        { f: "Can we file the application ourselves?", a: "Yes, at any time. You can commission the check alone and then submit by yourselves. The result is written so that this is possible." },
      ],
    },
  ],
  verwandt: ["firmenfinanzierung", "ki-im-unternehmen", "standortbestimmung"],
  schluss: { h2: "Before you sign: a call.", text: "Tell us the project, the location and the day on which the contract is to be signed. In the initial call we tell you whether a check is worthwhile.", bild: "halle" },
};
export default s;
