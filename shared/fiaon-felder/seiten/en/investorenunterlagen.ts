import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "investorenunterlagen",
  seo: {
    titel: "Documents for investors: deck and model — FIAON Global",
    beschreibung: "Documents for investors, all of a piece: pitch deck, financial model and data room. With the questions that follow the third slide, and the answers.",
  },
  held: {
    form: "weit", bild: "saal", film: "saal", alt: "Empty boardroom with a long table and a lit screen, the city at dusk beyond.", lage: "84% 55%", lageHandy: "50% 55%",
    h1: "Documents that", h1b: "withstand questioning.",
    lead: "A presentation, a financial model and a data room that tell the same story. We write them and work through the figures with you until every number has a source and every slide answers a question.",
    werkzeug: { titel: "View the slides", zeile: "Eight slides, before and after" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "tiefe", auge: "Situations", form: "zeilen", h2: "When you need these documents.",
      punkte: [
        { titel: "The first funding round", text: "There is a product, there are first customers and a plan in your head. Now it has to go on paper, in a way that a stranger understands.", bild: "loft" },
        { titel: "A silent partner", text: "A business acquaintance would like to take a stake. Among people who know each other, a clean calculation protects both sides.", bild: "zuzweit" },
        { titel: "Growth with new shareholders", text: "The business earns money and could be twice the size. Investors then ask different questions from a bank.", bild: "rohbau" },
        { titel: "A partner from the US", text: "There, a different sequence and different terms are expected. For this we write the documents in English from the outset.", bild: "stadt" },
      ],
    },
    {
      art: "text", ton: "nacht", auge: "How investors read", h2: "The same figures in every document.",
      absaetze: [
        "The presentation comes first. It has to make sense even to someone reading it on a phone between two meetings. Those who become curious open the financial model. Those who examine in earnest ask for the data room: the folder with all contracts, accounts and supporting documents.",
        "Trust can be lost at each of these points. If slide seven shows a different revenue figure from the model, the conversation often ends without a reason being given. That is why, with us, the three documents are built together, from one single calculation.",
      ],
      seite: { titel: "What you own afterwards", punkte: ["One presentation to deliver in person and one to send", "A financial model in which you change every assumption yourself", "An ordered data room with an index", "A cap table before and after the round", "Thirty follow-up questions with prepared answers"] },
    },
    { art: "werkzeug", ton: "tiefe", h2: "Eight slides. A question for each.", lead: "Leaf through eight slides from the presentation of an invented company. Switch between the first draft and the revised version, and read what an investor asks at this point.", hinweis: "Fahrwerk Software is invented, as are all the figures. The slides show how we work and are not an invitation to invest.", klartext: "Eight slides from an investor presentation: problem, solution, market, business model, progress to date, team, figures and funding need. Each slide comes with a typical follow-up question, such as who already pays for the solution today, how the market size is calculated or how long the money will last." },
    {
      art: "exponat", ton: "papier", auge: "Model and data room", form: "tisch", h2: "Behind the presentation.",
      lead: "The slides open the door. These sheets lie behind them and answer what is asked in the second meeting.",
      vermerk: "Sample sheets with invented details of an invented company.",
      punkte: [
        { titel: "Financial model", text: "The result at the top, the assumptions below. Each one states where it comes from.", blatt: { titel: "Three years, twelve assumptions", unter: "Fahrwerk Software, extract", teile: [{ t: "kurve", p: [32, 39, 46, 52, 59, 65, 71, 77, 83, 89, 95, 101], p2: [74, 82, 88, 93, 100, 106, 108, 109, 110, 111, 112, 113], von: "Q1 2027", bis: "Q4 2029" }, { t: "text", s: "Solid line: income per month. Dashed line: spending per month, both in thousands of euros." }, { t: "tabelle", kopf: ["Assumption", "Value", "Source"], z: [["New customers per month", "6", "Last nine months"], ["Monthly charge per customer", "€410", "Invoices"], ["Customers lost per year", "7%", "Customer list"]] }] } },
        { titel: "Cap table", text: "Who holds what today, and how the shares look after the round.", blatt: { titel: "Shares before and after the round", unter: "Assumption: €750,000 at a value of €3m before the round", teile: [{ t: "tabelle", kopf: ["", "Before", "After"], z: [["Founder A", "50%", "40%"], ["Founder B", "40%", "32%"], ["Employees", "10%", "8%"], ["New shareholders", "None", "20%"], ["Total", "100%", "100%"]] }, { t: "zwischen", s: "The calculation" }, { t: "text", s: "€750,000 divided by €3,750,000 is one fifth. All existing holdings fall to four fifths of what they were: 50% becomes 40%." }] } },
        { titel: "Data room index", text: "Seven folders, each with its status and its gap. Empty folders stay visible.", blatt: { titel: "What is in the data room", unter: "Status of the documents", teile: [{ t: "ampel", z: [["Company and register", "gruen"], ["Annual accounts and management figures", "gruen"], ["Customer contracts", "gelb"], ["Employment contracts", "gruen"], ["Rights to the software", "rot"], ["Data protection", "gelb"], ["Pending disputes", "gruen"]] }, { t: "text", s: "Open: two contract developers have not yet assigned their rights in writing. Your lawyer is preparing the declaration." }] } },
        { titel: "Use of funds", text: "What the money is intended for and which three goals it is meant to reach.", blatt: { titel: "Eighteen months, three goals", unter: "€750,000 at a requirement of €41,700 per month", teile: [{ t: "balken", z: [["Development", 46, "€345,000"], ["Sales", 32, "€240,000"], ["Operations", 14, "€105,000"], ["Reserve", 8, "€60,000"]] }, { t: "plan", spalten: ["M1–6", "M7–12", "M13–18"], z: [["Garage app", 1, 1], ["Second country", 2, 2], ["160 customers", 1, 3]] }] } },
        { titel: "Follow-up questions", text: "Thirty questions, ordered by sharpness. The uncomfortable ones first.", blatt: { titel: "Answers that hold", unter: "Extract: three of thirty", teile: [{ t: "zwischen", s: "Why does a large competitor not copy this?" }, { t: "text", s: "Two have tried. Both require the till system to be replaced; our product does not. Evidence: slide 2." }, { t: "zwischen", s: "What happens if Founder B leaves?" }, { t: "text", s: "The shares are tied in for four years, two of which have passed. Provision: articles of association, § 9." }, { t: "zwischen", s: "Why were there only two new customers in August?" }, { t: "text", s: "The garages close for their annual holiday. In September there were nine." }] } },
      ],
    },
    { art: "satz", ton: "nacht", text: "A presentation alone does not bring in capital. But it can end a conversation: with a market size that has no calculation, a plan that has no assumptions, a funding need that has no goal.", dazu: "We read your documents the way someone reads them who is putting in their own money." },
    {
      art: "weg", ton: "tiefe", form: "klebend", h2: "From the first conversation to the rehearsal.", lead: "Four phases over about six weeks. You are needed at the beginning and at the rehearsal; the work in between is ours.",
      schritte: [
        { titel: "Listen and take apart", zeit: "Week one", text: "You talk, we take notes. After that it is settled which three statements carry the case and which evidence for them is still missing.", bild: "zettel" },
        { titel: "Calculate", zeit: "Weeks two and three", text: "First the model, then the slides. Every assumption is given a source: your invoices, a survey, a named estimate.", bild: "leitungen" },
        { titel: "Write and design", zeit: "Weeks four and five", text: "Twelve slides, one idea per slide. Alongside them, the version for sending, which can be understood without a presenter.", bild: "druck" },
        { titel: "The rehearsal", zeit: "Week six", text: "You present, we ask questions. Whatever falters, we change before your first meeting.", bild: "sessel" },
      ],
    },
    {
      art: "beispiel", ton: "papier", h2: "“The market is huge” becomes a calculation.", lead: "The first draft cited a global market in billions. The second counts businesses you can telephone, and gets further that way.",
      zahlen: [{ wert: "38,000", label: "independent garages in the target area, according to the assumption in the model" }, { wert: "9,500", label: "of these with three to twelve vehicle lifts, for which the product is built" }, { wert: "€46.7m", label: "revenue per year if all 9,500 garages paid €410 a month" }],
      text: ["According to the plan, around 250 garages can be reached in three years, fewer than three in a hundred. That is the figure on the slide; the 46.7 million are in the financial model."],
      vermerk: "Worked example with an invented company and invented market figures: 9,500 times €410 times twelve months.",
    },
    {
      art: "vergleich", ton: "tiefe", h2: "A bank reads differently from an investor.", lead: "A company may need both, but not with the same documents.",
      kopf: ["", "Bank file", "Documents for investors"], betont: 2,
      zeilen: [
        ["The core question", "Will the money come back?", "What can this become?"],
        ["View of time", "Two years back, three ahead", "Twelve months back, three years ahead"],
        ["Most important figure", "Cover for the repayments", "Growth per euro invested"],
        ["Risks", "Secured", "Named, with a counter-plan"],
        ["What you give up", "Security", "Shares and a say"],
        ["Form", "Business plan with appendices", "Presentation, model, data room"],
      ],
    },
    { art: "bildband", bild: "tisch", film: "tisch", lage: "68% 50%", alt: "A sheet of paper and a pen on a dark table, nobody else in the room.", satz: "Your presentation is also read without you.", zeile: "That is why there are two versions: one to deliver in person, one to send." },
    {
      art: "rollen", ton: "tiefe", h2: "We write, your lawyer negotiates.", partner: "Your lawyer",
      aufgaben: [["Disclose the business, the goal and the figures to date", "sie"], ["Put statements and evidence in order", "fiaon"], ["Build the financial model with its assumptions", "fiaon"], ["Write the presentation in two versions", "fiaon"], ["Structure the data room and name the gaps", "fiaon"], ["Calculate the cap table before and after the round", "fiaon"], ["Prepare follow-up questions and rehearse the presentation", "fiaon"], ["Draft and negotiate the investment agreement", "partner"], ["Review rights and articles of association", "partner"], ["Approach and select investors", "sie"]],
    },
    {
      art: "umfang", h2: "What we prepare for you.",
      text: "You commission the work on the documents. We receive no share of the round and no stake in your company, which is why we can also speak in favour of a smaller round.",
      enthalten: ["Presentation for delivering in person and for sending", "Financial model over three years, editable by you", "Structure and index of the data room", "Cap table before and after the round", "Thirty follow-up questions with answers", "One rehearsal of the presentation"],
      nicht: ["Searching for and approaching investors", "Contracts and legal review; that is for your lawyer", "Setting the value of the company", "Securities prospectus or public offerings"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "What we deliberately do not do.",
      punkte: [
        { titel: "We do not bring investors", text: "We do not broker investments and accept no money for doing so. You choose whom to approach; we make sure you are prepared." },
        { titel: "We do not dress up a figure", text: "An assumption remains an assumption and is shown as such in the model. Anyone who checks the sums later should arrive at the same result." },
        { titel: "We write nothing for private savers", text: "Our documents are addressed to business partners and investors who carry out their own checks. Public offerings to private individuals need a different framework and a lawyer." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Questions about the documents.",
      fragen: [
        { f: "We already have a presentation. Do you revise as well?", a: "Yes. We begin with the financial model, because that is where it shows which slide does not hold up. Expect the idea to remain from the old version, and little of the text." },
        { f: "In which language are the documents written?", a: "German or English, depending on who is to read them. A second language version of the presentation is agreed in the proposal." },
        { f: "How many slides do we need?", a: "Twelve is a good number for the presentation in person. Everything else belongs in the appendix or in the data room. A slide nobody has a question about is cut." },
        { f: "Which figures do we need to bring?", a: "Invoices for the last twelve months, the running costs, the customer list and the articles of association. If something is missing, we enter it as an open assumption and say how it can be evidenced." },
        { f: "Do you sign a confidentiality agreement?", a: "Yes, before the first document. On completion you receive all files in editable form, and we delete our working copies on request." },
      ],
    },
  ],
  verwandt: ["firmenfinanzierung", "firmenkauf", "strategie-mandat"],
  schluss: { h2: "Show us your first draft.", text: "Half a page is enough. In the call we tell you which question would come first and what the answer needs.", bild: "saal" },
};
export default s;
