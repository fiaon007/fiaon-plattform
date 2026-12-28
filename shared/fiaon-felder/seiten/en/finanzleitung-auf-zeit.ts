import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "finanzleitung-auf-zeit",
  seo: {
    titel: "Interim finance lead for SMEs — FIAON Global",
    beschreibung: "Interim finance lead or advisory board: every month a clear view of figures, liquidity and decisions. Six months, with a handover to your office.",
  },
  held: {
    form: "horizont", bild: "bruecke", film: "bruecke", alt: "A ship’s bridge at dusk, its displays lit, with the sea beyond.", lage: "50% 45%",
    h1: "Someone who", h1b: "does the sums with you.",
    lead: "Once a month it is on the table: where things stand, what is coming and what needs deciding. For companies without a finance lead of their own.",
    werkzeug: { titel: "Liquidity cockpit", zeile: "Look thirteen weeks ahead" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Any till shows yesterday’s turnover. Only a forecast shows the bank balance in nine weeks.", dazu: "Yet that balance determines whether you can take up an opportunity or have to turn it down." },
    { art: "werkzeug", ton: "tiefe", h2: "Your bank balance, week by week.", lead: "Set what comes in and goes out each week. Then let one large invoice fall due and see when things become tight.", hinweis: "The cockpit calculates with identical weeks. In the engagement we work with your open items, wages, tax dates and contracts. What you enter stays on this device.", klartext: "The liquidity cockpit shows the bank balance over thirteen weeks. The inputs are the balance, weekly income and outgoings, the delay before the first payment arrives and one large one-off invoice. The results are the lowest point, the week in which it occurs, and the effect of part payments and earlier receipts." },
    {
      art: "lagen", ton: "papier", form: "zeilen", h2: "When nobody is looking after the figures.",
      punkte: [
        { titel: "The business has grown, the office has not", text: "Eight people became thirty. The figures still arrive once a year, from the tax adviser, looking back.", bild: "enge" },
        { titel: "A big decision is coming up", text: "A second site, a new production line, an acquisition. Someone has to do the sums before everyone is in favour.", bild: "rohbau" },
        { titel: "The post is vacant", text: "The head of finance and administration has left; the successor arrives in autumn. Until then somebody has to take care of the figures.", bild: "platz" },
        { titel: "You want to be challenged", text: "Deciding alone is tiring. An advisory board asks the questions nobody in the business asks any more.", bild: "sessel" },
      ],
    },
    {
      art: "exponat", ton: "tiefe", form: "stapel", h2: "One month’s pack.",
      lead: "Five sheets, arranged the same way every month. After two rounds you find every figure without searching.",
      vermerk: "Sample sheets with an invented company: a wholesaler, 32 employees, the month of March.",
      punkte: [
        { titel: "The monthly sheet", text: "Four key figures against the plan, three traffic lights, one sentence. Anyone who reads only one page reads this one.", blatt: { titel: "March on one page", unter: "Wholesaler, as at 14 April 2027", teile: [{ t: "tabelle", kopf: ["", "March", "Plan"], z: [["Turnover", "€412,000", "€395,000"], ["Gross margin", "31%", "33%"], ["Profit", "€14,200", "€19,000"], ["Unpaid invoices", "€288,000", "€240,000"]] }, { t: "ampel", z: [["Liquidity", "gelb"], ["Earnings", "gelb"], ["Orders", "gruen"]] }, { t: "text", s: "More turnover, less profit: two major customers are receiving rebates that were not in the plan." }] } },
        { titel: "The forecast", text: "The bank balance for the next thirteen weeks, once as things stand and once with our proposal.", blatt: { titel: "Week nine will be tight", unter: "Bank balance to mid-July", teile: [{ t: "kurve", p: [140, 126, 118, 131, 104, 96, 82, 51, 19, 44, 63, 78, 92], p2: [140, 126, 118, 131, 104, 96, 97, 81, 64, 74, 78, 83, 92], von: "Week 1", bis: "Week 13" }, { t: "text", s: "Solid line: no change. Dashed line: goods purchased in two parts." }, { t: "tabelle", z: [["Lowest balance without the change", "€19,000"], ["Lowest balance with the change", "€64,000"]] }] } },
        { titel: "The unpaid invoices", text: "Who owes you money, since when, and who makes the call. Often the most effective sheet in the pack.", blatt: { titel: "€288,000 still to come in", unter: "Sorted by age", teile: [{ t: "balken", z: [["Not yet due", 54, "€156,000"], ["One month past terms", 25, "€71,000"], ["Two months", 14, "€41,000"], ["Longer", 7, "€20,000"]] }, { t: "zwischen", s: "Who calls" }, { t: "tabelle", z: [["Three largest customers", "Managing director"], ["All others", "Sales office, on Tuesdays"]] }] } },
        { titel: "The decision paper", text: "Several routes, each one costed, with our proposal. The decision is taken in the meeting, and by you.", blatt: { titel: "A second delivery van: yes, but how?", unter: "Paper for 15 April", teile: [{ t: "tabelle", kopf: ["Route", "Per month", "Commitment"], z: [["New, financed", "€890", "Five years"], ["Used, paid outright", "€310", "None"], ["Haulier", "€1,150", "Monthly"]] }, { t: "zwischen", s: "Proposal" }, { t: "text", s: "Haulier until September, then recalculate. The bank balance in week nine does not allow for a down payment." }] } },
        { titel: "The minutes", text: "Decision, name, date. Next month the meeting begins with this sheet.", blatt: { titel: "What was decided", unter: "Meeting of 15 April 2027", teile: [{ t: "haken", z: [["Goods purchased in two parts", true], ["Rebate for customer 7 ended", true], ["New payment terms: twenty days", true], ["Calls to three debtors", false]] }, { t: "tabelle", kopf: ["Task", "Who", "By"], z: [["Calls", "Owner", "20 April"], ["New invoice template", "Office", "22 April"], ["Paper for the bank", "FIAON", "27 April"]] }, { t: "stempel", s: "Decided" }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "What a month looks like.", lead: "The routine repeats; the questions do not. Two fixed meetings, and we can be reached in between.",
      schritte: [
        { titel: "Figures arrive", zeit: "By the tenth working day", text: "Management accounts, bank balances, unpaid invoices. If anything is missing, we collect it from your accounts department." },
        { titel: "We do the sums", zeit: "Two days later", text: "Comparison with the plan, a new forecast over thirteen weeks, three points that stand out." },
        { titel: "First meeting", zeit: "Mid-month", text: "Ninety minutes for the whole pack. It ends with decisions that carry a name and a date." },
        { titel: "Acting on it", zeit: "Third week", text: "A conversation with a supplier, a paper for your bank, new payment terms. We prepare; you take the lead." },
        { titel: "Second meeting", zeit: "Before month end", text: "Brief and by telephone: what has been done, what is stuck, what belongs in the next pack?" },
      ],
    },
    {
      art: "text", ton: "papier", auge: "Your choice", h2: "Finance lead or advisory board?",
      absaetze: [
        "Both roles begin with the same figures. After that their paths part. The finance lead works alongside you: building the forecast, preparing meetings and making sure that decisions are carried out.",
        "The advisory board keeps its distance. It reads the pack, asks uncomfortable questions and says what it would check in your place. It suits companies where the accounting function is in place and a sounding board is missing.",
        "The two can be combined: first the finance lead and, after half a year, the advisory board, as soon as someone in-house produces the pack themselves.",
      ],
      seite: { titel: "How to tell which role is right", punkte: ["Nobody can state today what the bank balance will be in nine weeks: finance lead", "The forecast exists, but nobody challenges it: advisory board", "Your bank asks more questions than it used to: finance lead", "Several shareholders, differing opinions: advisory board"] },
    },
    { art: "bildband", bild: "steg", film: "steg", alt: "Glazed walkway between a brick building and a new building in the evening.", satz: "Your office learns as we go, then carries on by itself.", zeile: "From the fourth month it helps produce the pack; in the sixth it produces it alone." },
    {
      art: "fakten", ton: "tiefe", auge: "For managing directors", h2: "What German law expects of you.",
      punkte: [
        { wert: "Continuously", label: "managing directors must watch for developments that could endanger the company’s survival, and take countermeasures. That applies to a small GmbH as well.", quelle: "§ 1 StaRUG", url: "https://www.gesetze-im-internet.de/starug/__1.html" },
        { wert: "Half", label: "of the share capital lost? Then the management must call a shareholders’ meeting without delay. Those who draw up accounts only once a year notice late.", quelle: "§ 49(3) GmbH-Gesetz", url: "https://www.gesetze-im-internet.de/gmbhg/__49.html" },
        { wert: "Three weeks", label: "at most remain, once the company can no longer pay its debts, to file for insolvency. A forecast shows the shortfall while there is still time to act.", quelle: "§ 15a Insolvenzordnung", url: "https://www.gesetze-im-internet.de/inso/__15a.html" },
      ],
    },
    {
      art: "vergleich", ton: "nacht", h2: "Hire, go interim or carry on as you are?", betont: 2,
      kopf: ["", "Your own hire", "Interim", "Tax adviser only"],
      zeilen: [
        ["Start", "After months of searching", "With the next month-end close", "Already in place"],
        ["View", "Daily, looking ahead", "Monthly, looking ahead", "Mostly looking back"],
        ["Commitment", "Employment contract", "Six months", "Ongoing engagement"],
        ["Cost", "Salary and on-costs", "A fixed sum each month", "Under the statutory fee schedule"],
        ["Worthwhile", "From about a hundred employees", "From about ten employees", "From day one"],
      ],
      fuss: "The tax adviser stays in every case. A finance lead replaces neither bookkeeping nor the tax return.",
    },
    {
      art: "rollen", ton: "tiefe", auge: "The division of work", h2: "Who leads, who calculates, who keeps the books.", partner: "Your tax adviser",
      aufgaben: [["Ongoing bookkeeping and management accounts", "partner"], ["Provide bank balances and open items", "sie"], ["Produce the monthly sheet and the forecast", "fiaon"], ["Explain variances, cost out proposals", "fiaon"], ["Decide", "sie"], ["Follow up on decisions", "fiaon"], ["Prepare meetings with the bank and suppliers", "fiaon"], ["Hold the meetings and sign the contracts", "sie"], ["Annual accounts and tax return", "partner"], ["Train your office and hand over the pack", "fiaon"]],
    },
    {
      art: "umfang", h2: "The engagement ends by itself.",
      text: "After six months the engagement is complete, unless you expressly wish to continue it. What we do in that time depends on the role.",
      stufenArt: "wahl", stufen: [{ name: "As finance lead", text: "We produce the pack, prepare your meetings and train your office. The lists below describe this role." }, { name: "As advisory board", text: "Your own office produces the pack. We read it, speak to you twice a month and ask the uncomfortable questions." }],
      enthalten: ["Monthly pack of five sheets", "Forecast over thirteen weeks, renewed every month", "Two meetings a month", "Decision papers with the calculation", "Preparation for meetings with the bank and suppliers", "Training for your office, with templates and an annual calendar"],
      nicht: ["Bookkeeping, payroll and tax return", "Signing authority and access to bank accounts", "Appointment as a company director", "Documents for financing: that is the service Bank file and business financing"],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "So that there are no misunderstandings.",
      punkte: [
        { titel: "You stay at the helm", text: "We calculate, propose and remind. You take every decision and release every payment." },
        { titel: "In a crisis, see a lawyer first", text: "If the company is about to become unable to pay its debts, you need an insolvency lawyer, and on the same day. Statutory deadlines apply, and this engagement is then not the right one." },
        { titel: "No figures, no meeting", text: "If the management accounts do not arrive, we postpone the meeting. Talking about guesses costs you time and money." },
      ],
    },
    {
      art: "fragen", ton: "papier", h2: "What to settle before the first month.",
      fragen: [
        { f: "From what size is this worthwhile?", a: "Usually from about ten employees, or as soon as several large payments coincide in a month. Below that, a business review is often enough: a report with three next steps, which you take yourself." },
        { f: "How much time do I need for it?", a: "Two meetings, together a good two hours a month. Your office puts the documents together; after the third month that takes barely an hour." },
        { f: "What will my tax adviser say?", a: "As a rule it lightens the load. We use the management accounts your tax adviser produces, put our queries together in one go and supply clean documents at year end. If you wish, your tax adviser sits at the table in the first meeting." },
        { f: "Do you come on site as well?", a: "Where possible, the first meeting takes place at your premises, because a business is better understood once you have walked the shop floor. After that a video call is usually enough." },
        { f: "What remains when you leave?", a: "A pack your office produces itself, the templates for it and a calendar with all the dates of the year. Two months later we ask how it is going." },
      ],
    },
  ],
  verwandt: ["standortbestimmung", "strategie-mandat", "firmenfinanzierung"],
  schluss: { h2: "Where will your bank balance be in nine weeks?", text: "If you do not know the answer, that is a good starting point for a call. Bring your latest management accounts.", bild: "bruecke" },
};
export default s;
