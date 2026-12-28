import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "firmenfinanzierung",
  seo: {
    titel: "Bank file for business financing — FIAON Global",
    beschreibung: "A bank file for your business financing: business plan, three-year financial plan, debt service and evidence, plus preparation for your bank meeting.",
  },
  held: {
    form: "akte", bild: "mappe", film: "mappe", alt: "Leather folder with neatly ordered documents on a dark wooden table.", lage: "40% 50%",
    h1: "Figures that carry", h1b: "a conversation.",
    lead: "Business plan, three-year financial plan, the calculation of your instalments and all evidence in one file. We prepare it and rehearse the meeting at your bank with you.",
    werkzeug: { titel: "Check your bank file", zeile: "Eight documents, one calculation" },
  },
  abschnitte: [
    { art: "satz", ton: "tiefe", text: "A good project rarely fails because of the idea. It stalls because a sheet is missing in the third folder, two figures contradict each other and nobody at the table can explain why.", dazu: "A complete file answers the questions before they are asked." },
    {
      art: "lagen", ton: "nacht", form: "streifen", h2: "What do you need the money for?", lead: "That determines what your bank wants to know. The structure of the file follows the project.",
      punkte: [
        { titel: "Machine or plant", text: "The focus is on utilisation, useful life and the contribution to profit. Alongside: two quotes and an installation plan.", bild: "halle" },
        { titel: "Building or site", text: "A long term, a large amount. Building costs, permits and the question of what happens if you move in later than planned.", bild: "rohbau" },
        { titel: "Stock and orders", text: "Here the rhythm counts: when do you tie up money, and when does it come back? The cash-flow plan is the most important sheet.", bild: "lager" },
        { titel: "Buying a company", text: "The surplus of the business you acquire has to carry the instalments, and that is exactly what the planning shows. For this we bring both firms together in one calculation.", bild: "steg" },
      ],
    },
    {
      art: "text", ton: "tiefe", h2: "What happens at the bank after the meeting.",
      absaetze: [
        "The person you speak to at the branch does not assess your project alone. After the meeting they write a credit paper, and a second department reads it without ever having met you. What is in your file appears there in their words. What is missing appears there as an open question.",
        "That is why we write for two readers. The first page convinces at the table. The others hold up when someone goes through them with a calculator on a Tuesday afternoon.",
        "A file that satisfies both shortens one thing above all: the weeks in which documents are sent in one at a time.",
      ],
      seite: { titel: "Where files get stuck", punkte: ["The management accounts are more than three months old.", "Plan and annual accounts work with different revenue figures.", "Private drawings are missing from the calculation.", "There is only one scenario, the good one.", "Current lease agreements only surface in the meeting."] },
    },
    { art: "werkzeug", ton: "nacht", h2: "How complete is your bank file?", lead: "Tick what you already have and set three figures. The result shows what will be asked first and whether your surplus carries the instalments.", hinweis: "All entries stay on your device. The calculation gives a rough indication and does not replace planning with your complete figures.", klartext: "A bank file contains eight documents: annual accounts, current management accounts, a description of the project, evidence of costs, a financial plan, an overview of current contracts, a schedule of assets and the company documents. Instalment cover is the surplus available for the year divided by all instalments due in a year." },
    {
      art: "exponat", ton: "papier", form: "stapel", h2: "Five sheets from a finished file.",
      lead: "Every figure appears in one place only and is taken from there. That way plan, calculation and conversation agree.",
      vermerk: "Sample sheets with an invented company: metal fabrication, 18 employees, acquisition of a machining centre.",
      punkte: [
        { titel: "The project on one page", text: "What you intend to do, what it costs, where the money comes from. Everyone at the table reads this page, often the only one they read before the meeting.", blatt: { titel: "A machining centre for large parts", unter: "Sample metal fabrication business, investment 2027", teile: [{ t: "zahl", w: "€420,000", l: "Total cost of the project" }, { t: "tabelle", kopf: ["Where the money comes from", "Amount", "Share in %"], z: [["Own funds", "€84,000", "20"], ["Promotional loan via own bank", "€200,000", "48"], ["Loan from own bank", "€136,000", "32"]] }, { t: "zwischen", s: "Effect" }, { t: "text", s: "Three orders a year that currently go to subcontractors stay in-house. Gross profit rises by €118,000." }] } },
        { titel: "Debt service", text: "This is what the bank calls a year’s interest and repayments. Is the surplus enough for them? The calculation fits on half a page and is the first one to be checked.", blatt: { titel: "What is available for instalments", unter: "Based on the 2025 accounts", teile: [{ t: "tabelle", z: [["Net profit for the year", "€96,000"], ["+ Depreciation", "€74,000"], ["+ Interest paid", "€8,000"], ["− Drawings and taxes", "€58,000"], ["Available per year", "€120,000"]] }, { t: "tabelle", z: [["Instalments on existing contracts", "€38,400"], ["Instalments for the project", "€58,800"], ["Together", "€97,200"]] }, { t: "text", s: "€120,000 divided by €97,200 gives 1.23. The surplus covers all instalments; the additional gross profit is not yet included." }] } },
        { titel: "The three-year plan", text: "Revenue, profit and account balance, month by month. With a second scenario in case things move more slowly than expected.", blatt: { titel: "Account balance in two scenarios", unter: "January 2027 to December 2029", teile: [{ t: "kurve", p: [62, 48, 31, 44, 58, 71, 79, 96, 118], p2: [62, 41, 14, 18, 27, 33, 42, 51, 66], von: "January 2027", bis: "December 2029" }, { t: "text", s: "Solid: plan. Dashed: orders arrive six months later." }, { t: "tabelle", kopf: ["In € thousand", "2027", "2028", "2029"], z: [["Revenue", "2,140", "2,390", "2,510"], ["Profit", "81", "128", "151"], ["Lowest balance, dashed", "14", "18", "42"]] }] } },
        { titel: "Collateral and evidence", text: "What the company holds, with value, ownership and proof. Gaps are stated openly, with the date on which the item will follow.", blatt: { titel: "What we submit", unter: "List of enclosures", teile: [{ t: "haken", z: [["1 Annual accounts 2024 and 2025", true], ["2 Management accounts to November 2026", true], ["3 Two quotes for the machining centre", true], ["4 Articles of association and register extract", true], ["5 Overview of all current contracts", true], ["6 Valuation of the building, due on 15 January", false]] }, { t: "zwischen", s: "Existing assets" }, { t: "tabelle", z: [["Building, unencumbered", "€310,000"], ["Machinery, residual value", "€142,000"]] }] } },
        { titel: "The meeting, prepared", text: "Twelve questions to be expected, each with an answer and its place in the file. Two of them are uncomfortable; those are the ones we rehearse.", blatt: { titel: "Your answers for the meeting", unter: "Extract: three of twelve questions", teile: [{ t: "zwischen", s: "Why did profit fall in 2024?" }, { t: "text", s: "Relocation of the paint shop, a one-off €41,000. Evidence: enclosure 1, page 2." }, { t: "zwischen", s: "What if the orders arrive six months later?" }, { t: "text", s: "The account stays in credit, lowest balance €14,000. Calculation: sheet 3, second scenario." }, { t: "zwischen", s: "Who stands in for you if you are ill?" }, { t: "text", s: "The works manager has held full signing authority (Prokura) since March. Evidence: enclosure 4." }, { t: "stempel", s: "Rehearsed" }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "From the drawer to the meeting.",
      schritte: [
        { titel: "Sharpen the project", zeit: "First week", text: "A conversation about purpose, amount and timing. It ends with one sentence that explains the project, and a list of what your tax adviser can supply." },
        { titel: "Bring the figures together", zeit: "Second week", text: "We reconcile annual accounts, management accounts and current contracts. We resolve contradictions with you before anyone else notices them." },
        { titel: "Plan and calculate", zeit: "Third week", text: "Thirty-six months, two scenarios, one debt service calculation. Every assumption is stated alongside and can be changed." },
        { titel: "Write the file", zeit: "Fourth week", text: "Figures become pages that people want to read. You receive a draft, delete and add, and then the final version stands." },
        { titel: "Rehearse the meeting", zeit: "Before the meeting", text: "We sit on the other side of the table and ask what will be asked. Afterwards you know every figure and the page it is on." },
      ],
    },
    {
      art: "vergleich", ton: "nacht", h2: "Loose documents or one file.", betont: 2,
      kopf: ["", "Submitted one by one", "As a bank file"],
      zeilen: [
        ["First impression", "An email with nine attachments", "One page that explains the project"],
        ["Contradictions", "Are noticed on reading", "Are resolved beforehand"],
        ["Debt service", "The bank calculates it on its own assumptions", "Is included, on your assumptions"],
        ["Adverse scenario", "Is asked about", "Is calculated and explained"],
        ["Follow-up requests", "Several rounds", "As a rule, one"],
        ["Second institution", "Everything from the beginning", "The same file, readdressed"],
      ],
    },
    {
      art: "fakten", ton: "tiefe", h2: "Why preparation pays off right now.",
      punkte: [
        { wert: "35.9%", label: "of the small and medium-sized companies that negotiated loans rated the banks’ behaviour as restrictive in the third quarter of 2026.", quelle: "KfW-ifo-Kredithürde (credit constraint indicator), third quarter 2026", url: "https://www.kfw.de/PDF/Download-Center/Konzernthemen/Research/PDF-Dokumente-KfW-ifo-Kredithuerde/KfW-ifo-Kredith%C3%BCrde-Q3-2026.pdf" },
        { wert: "€1.5m", label: "Above this sum an institution must have the borrower’s financial circumstances disclosed to it, in particular through annual accounts. A second threshold is one tenth of its core capital.", quelle: "§ 18 Kreditwesengesetz (German Banking Act), as at December 2026", url: "https://www.gesetze-im-internet.de/kredwg/__18.html" },
        { wert: "In advance", label: "of the project, a promotional loan must have been applied for, and through your own bank. That is why the file is written before you commit to a purchase.", quelle: "KfW, ERP-Förderkredit KMU (ERP promotional loan for SMEs), as at December 2026", url: "https://www.kfw.de/inlandsfoerderung/Unternehmen/Gr%C3%BCndung-und-Nachfolge/F%C3%B6rderprodukte/ERP-F%C3%B6rderkredit-KMU-(365-366)/" },
      ],
    },
    { art: "bildband", bild: "frankfurt", film: "frankfurt", alt: "High-rise buildings by the river at dusk, a few windows lit.", satz: "The best answer is already in the file.", zeile: "For every question that can be expected, it names the sheet and the evidence." },
    {
      art: "rollen", ton: "tiefe", auge: "With your tax adviser", h2: "Who supplies what.", partner: "Your tax adviser",
      aufgaben: [["State the project, amount and timing", "sie"], ["Provide two sets of annual accounts", "partner"], ["Prepare current management accounts", "partner"], ["List current contracts and instalments", "sie"], ["Reconcile the documents, resolve contradictions", "fiaon"], ["Calculate the financial plan in two scenarios", "fiaon"], ["Document the debt service", "fiaon"], ["Write the business plan and summary page", "fiaon"], ["Prepare twelve questions with answers", "fiaon"], ["Rehearse the meeting with you", "fiaon"], ["Hold the meeting at your bank", "sie"]],
    },
    {
      art: "umfang", h2: "What the bank file includes.",
      text: "The engagement covers one file for one project, however the meeting turns out. You can present the same file to several institutions.",
      enthalten: ["Business plan with summary page", "Financial plan over thirty-six months, two scenarios", "Debt service calculation", "List and check of all enclosures", "Meeting preparation with twelve questions", "One revision after the first meeting"],
      nicht: ["Granting or arranging loans", "Annual accounts and day-to-day bookkeeping; these stay with your tax adviser", "Valuations of property or machinery", "Grant applications; these belong to our service Grants in Germany"],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions about the bank file.",
      fragen: [
        { f: "Which companies is the bank file suited to?", a: "Companies that have been generating revenue for at least two years and can present annual accounts. For a start-up the questions are different; we discuss that in the initial call." },
        { f: "Do you speak to the bank yourselves?", a: "No. You hold the meeting, because your bank wants to speak to the owner and not to a representative. We make sure that you can explain every figure." },
        { f: "My tax adviser has already prepared a forecast. Do I still need you?", a: "Then we start from there. A forecast is half of the file. We add the second scenario, the explanation of the project and the preparation for follow-up questions." },
        { f: "What happens if the calculation does not work out?", a: "Then you know before the meeting. We show which levers there are: more funds of your own, a longer term, a smaller first step. Sometimes waiting is the better choice, and we say that too." },
        { f: "Does the file also work for leasing or promotional loans?", a: "Yes. Promotional loans generally run through your own bank, and the documents are largely the same. For leasing we shorten the file to what is read there." },
      ],
    },
  ],
  verwandt: ["foerdermittel", "finanzleitung-auf-zeit", "investorenunterlagen"],
  schluss: { h2: "Put your project on the table.", text: "In the initial call three details are enough: what for, how much, by when. After that we tell you what belongs in your file.", bild: "mappe" },
};
export default s;
