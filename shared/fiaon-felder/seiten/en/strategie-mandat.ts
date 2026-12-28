import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "strategie-mandat",
  seo: {
    titel: "Strategy engagement for owners, three months — FIAON Global",
    beschreibung: "A strategy engagement for business owners: at most three projects, twelve weeks, two sessions a month. We plan with you, follow up and name what is open.",
  },
  held: {
    form: "weit", bild: "pass", film: "pass", alt: "Mountain pass road winding in hairpin bends towards the saddle in evening light.", lage: "50% 55%", lageHandy: "64% 55%",
    h1: "Three projects,", h1b: "twelve weeks.",
    lead: "The ideas have sat in a drawer for months; daily business is stronger. In the Strategy engagement we choose with you what counts and stay with it in a fixed rhythm for twelve weeks.",
    werkzeug: { titel: "Draw up your plan", zeile: "From your projects and hours" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Strategy means, first of all, leaving things out. Seven projects at once make seven projects begun. Three that are finished change a company.", dazu: "So we begin by choosing: three projects start, the others wait." },
    {
      art: "lagen", ton: "tiefe", form: "zeilen", auge: "Possible projects", h2: "What can change in one quarter.",
      punkte: [
        { titel: "Your customers pay sooner.", text: "Payment terms, interim payments, reminders. Not an exciting subject, but one that shows in the bank balance.", bild: "muenzen" },
        { titel: "It runs without you too.", text: "A second management level, clear authority, a holiday without phone calls. The precondition for almost everything else.", bild: "platz" },
        { titel: "The next market is being prepared.", text: "From the idea to a paper you can decide on: customers, costs, legal form, timetable.", bild: "autobahn" },
        { titel: "The offering becomes sharper.", text: "Fewer items, a better margin, a costing that everyone in sales understands.", bild: "regal" },
      ],
    },
    { art: "werkzeug", ton: "papier", h2: "Is there enough time for your projects?", lead: "Choose at most three projects and the hours you and your team really have each week. The plan does the sums.", hinweis: "Hours per project are assumptions for businesses with five to fifty employees. In the engagement we estimate them with you.", klartext: "There are eight projects to choose from, such as shortening payment terms, a second management level, recalculating what you charge or preparing a new market. The hours needed and the weekly hours available produce a plan over twelve weeks with six sessions. If time runs short, the plan names the missing hours." },
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "saal", auge: "The working file", h2: "A plan that is used every week.",
      lead: "Four sheets that change as progress is made. You will find them in your client area at any time.",
      vermerk: "Samples from an invented engagement. Neither the business nor the figures exist.",
      punkte: [
        { titel: "The selection", text: "Six ideas become three. The rest do not disappear; they go on the waiting list with a date.", blatt: { titel: "What we do and what we do not", unter: "Roofing materials wholesaler, 31 employees", teile: [{ t: "zwischen", s: "This quarter" }, { t: "haken", z: [["Payment terms down to thirty days", true], ["Appoint a second management level", true], ["Cut the product range by a fifth", true]] }, { t: "zwischen", s: "Waiting list" }, { t: "liste", z: ["New warehouse in Kassel, from July", "Online shop for tradespeople, from autumn", "Own delivery vehicles, not before 2028"] }, { t: "stempel", s: "Decided" }] } },
        { titel: "The twelve-week plan", text: "Each project with its weeks and hours. That shows in advance whether it is too much.", blatt: { titel: "Twelve weeks, three projects", unter: "Available: nine hours a week", teile: [{ t: "plan", spalten: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"], z: [["Payment terms", 1, 6], ["Management level", 1, 11], ["Product range", 6, 7]] }, { t: "tabelle", kopf: ["Project", "Hours"], z: [["Payment terms", "24"], ["Management level", "46"], ["Product range", "36"], ["Total", "106 of 108"]] }] } },
        { titel: "The minutes", text: "One page per session: where each project stands, what is still open and who takes it on.", blatt: { titel: "Session four of six", unter: "Length: just under an hour", teile: [{ t: "ampel", z: [["Payment terms", "gruen"], ["Management level", "gelb"], ["Product range", "gruen"]] }, { t: "zwischen", s: "Open" }, { t: "tabelle", z: [["Talk with Ms B. about heading purchasing", "Owner"], ["List of slow-moving items", "Warehouse"], ["Plan for the sell-off", "Sales"]] }, { t: "text", s: "Open for the second time: the talk about who heads purchasing. A date is now in the diary." }] } },
        { titel: "The measures", text: "One figure per project, from the start and from today. That shows you whether anything is moving.", blatt: { titel: "Is anything moving?", unter: "Week one compared with week ten", teile: [{ t: "kurve", p: [52, 51, 49, 46, 44, 41, 38, 36, 35, 34], von: "Week one", bis: "Week ten" }, { t: "text", s: "Days until payment, on average: 52 at the start, 34 today." }, { t: "tabelle", kopf: ["", "Start", "Today"], z: [["Items in stock", "4,180", "3,410"], ["Decisions landing with the owner", "11 a day", "4 a day"]] }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "From selection to final review.", lead: "Two sessions a month, always on the same weekday. In between you work, and so do we.",
      schritte: [
        { titel: "Selection", zeit: "Week one", text: "All ideas on the table; three stay. The basis is your business review or half a day with your figures. The first tasks begin that same week, such as the list of open items." },
        { titel: "Breaking down", zeit: "Week two", text: "In the first session we divide each project into three steps, and the steps into tasks. Each task has exactly one person responsible." },
        { titel: "Doing the work", zeit: "Until week ten", text: "Four sessions, one page of minutes each. Whatever stays open twice becomes the first item on the agenda." },
        { titel: "Making it stick", zeit: "Week eleven", text: "New processes are written down, responsibilities handed over. It should carry on without us." },
        { titel: "Taking stock", zeit: "Week twelve", text: "In the last session we compare the results with the figures from the start. After that the engagement ends, or we agree a new one." },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Report, workshop or engagement.", betont: 3, lead: "All three have their place. The question is what remains after the last meeting.",
      kopf: ["", "Report", "Workshop", "Strategy engagement"],
      zeilen: [
        ["Duration", "A few weeks", "One to two days", "Twelve weeks"],
        ["Result", "An analysis", "A shared direction", "Projects being put into practice"],
        ["Who does the work?", "Your team, alone", "Your team, alone", "Your team, in a fixed rhythm with us"],
        ["What happens when things stall", "Nothing", "Nothing", "It is named in the next session"],
        ["Good when", "One question needs settling", "The management team needs to find common ground", "Everyone knows what ought to be done, and it still does not happen"],
      ],
    },
    {
      art: "beispiel", ton: "nacht", h2: "A wholesaler puts things in order.", lead: "The roofing materials wholesaler from the sample sheets: full warehouses, a full diary, and an owner who personally approved every invoice above €500.",
      zahlen: [{ wert: "770", label: "fewer items in stock, which together brought in hardly any turnover" }, { wert: "7", label: "decisions a day that others now take" }, { wert: "€324,000", label: "more in the bank, because customers pay eighteen days sooner" }],
      text: ["The hardest part was the talk about the new head of purchasing. It was on the agenda three times before it took place."],
      vermerk: "Worked example with an invented company: €18,000 of turnover a day times eighteen days. Your result depends on your starting position and on how the work is carried out.",
    },
    {
      art: "rollen", ton: "tiefe", h2: "You carry it out, we keep the rhythm.", partner: "Tax adviser, lawyer",
      aufgaben: [["Put all open ideas on the table", "sie"], ["Rank the projects by effect and effort", "fiaon"], ["Choose three projects", "sie"], ["Set steps, hours and measures", "fiaon"], ["Prepare and run two sessions a month", "fiaon"], ["Provide the monthly figures", "sie"], ["Carry out the tasks in the business", "sie"], ["Prepare briefing papers, calculations and comparisons", "fiaon"], ["Check the tax consequences", "partner", "Tax adviser"], ["Check the legal consequences", "partner", "Lawyer"], ["Follow up and name what is open", "fiaon"], ["Take stock and write up the handover", "fiaon"]],
    },
    { art: "bildband", bild: "zettel", film: "zettel", alt: "A glass wall with blank notes in straight rows, four of them in a column of their own.", satz: "Every two weeks we ask how it went.", zeile: "In the plan, every task has a name and a date." },
    {
      art: "umfang", h2: "What the engagement includes.",
      text: "The engagement ends of its own accord after twelve weeks. A continuation is agreed afresh if both sides think it worthwhile.",
      enthalten: ["Selection of the projects with a waiting list, plus half a day with your figures if needed", "Twelve-week plan with hours and people responsible", "Six sessions with minutes", "Briefing papers, calculations and comparisons between the sessions", "Measures and a final review at the end", "All documents in your client area"],
      nicht: ["Projects beyond the three", "Work done by your team", "Tax and legal questions: those go to your tax adviser and your lawyer", "Travel costs for meetings at your premises"],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "When the answer is: not now.",
      punkte: [
        { titel: "When cash is acutely short", text: "If liquidity lasts only a few more weeks, you need an insolvency lawyer first." },
        { titel: "When shareholder questions are open", text: "As long as the owners do not agree, every project lacks firm ground. That should be settled first." },
        { titel: "When nobody has time", text: "A plan without hours is a wish list. We would rather begin later and do it properly." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Before you say yes.",
      fragen: [
        { f: "Do I need a business review first?", a: "It helps, but it is not a condition. Without one we begin with half a day on your figures and contracts. With one, the basis for the selection is already there." },
        { f: "How much of my time does it take?", a: "Two sessions a month of one hour each, plus the work on the projects. For three projects like those on the sample sheets it is around nine hours a week, shared between you and your team. If you only have four hours, it is better to begin with one project." },
        { f: "What if a big job gets in the way?", a: "Then we move things within the twelve weeks. If a whole month is lost, we pause the engagement once and carry on afterwards." },
        { f: "Who do I speak to?", a: "One point of contact, from the selection to the final review. That person knows your figures and does not have to start from scratch each time." },
        { f: "Do my managers take part as well?", a: "Gladly, as soon as they are responsible for a project. The first session is with you alone, so that everything can be said." },
      ],
    },
  ],
  verwandt: ["standortbestimmung", "finanzleitung-auf-zeit", "fahrplan-usa"],
  schluss: { h2: "What has been waiting too long?", text: "Bring your list, however long it is. In the conversation we look together at what fits into twelve weeks.", bild: "terrasse" },
};
export default s;
