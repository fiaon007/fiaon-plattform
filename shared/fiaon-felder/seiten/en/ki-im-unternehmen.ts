import type { FeldSeite } from "../../typen";

const BITKOM = "https://www.bitkom.org/Presse/Presseinformation/Erstmals-nutzt-Mehrheit-Unternehmen-KI";
const KIVO = "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02024R1689-20260727";
const s: FeldSeite = {
  slug: "ki-im-unternehmen",
  seo: {
    titel: "AI in your company: calls, receipts, quotes — FIAON Global",
    beschreibung: "AI for your business: calls, emails, receipts and quotes. We find the recurring work in your firm, set up the AI and put data protection in order.",
  },
  held: {
    form: "mitte", bild: "empfang", film: "empfang", alt: "An empty reception desk in the evening; the telephone is lit.", lage: "60% 50%", lageHandy: "66% 50%",
    h1: "The telephone rings.", h1b: "The AI answers.",
    lead: "It says that it is an AI, understands the request, enters the appointment and fetches a person as soon as one is needed. We set this up for your business and keep it running.",
    werkzeug: { titel: "Work out the hours", zeile: "Plus a conversation to click through" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "nacht", auge: "Where the AI starts", form: "zeilen", h2: "Four tasks that come back every day.",
      punkte: [
        { titel: "Calls", text: "Opening hours, appointments, how far a job has got. The AI also answers after closing time and files every conversation as a short note.", bild: "dach" },
        { titel: "Emails and messages", text: "It sorts what comes in and writes a draft. Nothing goes out unless you approve it or have allowed it beforehand.", bild: "briefkasten" },
        { titel: "Receipts", text: "Read the invoice, record amount and date, assign it to the right file. Whatever is unclear ends up on a list instead of in the wrong drawer.", bild: "belege" },
        { titel: "Quotes", text: "An enquiry and your own templates become a first draft. Costing and signature stay with you.", bild: "mappe" },
      ],
    },
    {
      art: "werkzeug", ton: "tiefe", h2: "How much of your work repeats itself?",
      lead: "Three figures from an ordinary week and your own estimate are enough. Below them you can read along with a conversation and give the answers yourself.",
      hinweis: "Assumptions: four minutes per call, three per receipt, thirty-five per quote. The hours show how much work recurs. How much of it an AI takes on only becomes clear in the week we spend counting in your business. The sample conversation follows a fixed script: no AI runs on this page and nothing is sent.",
      klartext: "From calls, receipts and quotes per week and your own estimate, the calculator works out how many hours of recurring work arise each month. The sample conversation shows how an AI identifies itself on the telephone, moves an appointment, takes down an enquiry and hands over to a person.",
    },
    {
      art: "exponat", ton: "nacht", auge: "The groundwork", form: "stapel", bild: "tisch", h2: "What you receive before the AI speaks.",
      lead: "An AI is as good as its instructions. So four sheets come first, which everybody in your firm understands. The fifth follows every month.",
      vermerk: "Sample sheets with invented details.",
      punkte: [
        { titel: "The stocktake", text: "For one week we keep count: who calls, why, and how much of it repeats itself.", blatt: { titel: "Why people call you", unter: "Sample Joinery, one week, 78 calls", teile: [{ t: "balken", z: [["Appointment", 38, "30"], ["Information", 24, "19"], ["New enquiry", 19, "15"], ["Complaint", 10, "8"], ["Personal", 8, "6"]] }, { t: "text", s: "Appointments, information and new enquiries follow a pattern. Complaints always go to a person." }] } },
        { titel: "The call script", text: "What the AI says, what it asks, what it never says. In your tone, approved by you.", blatt: { titel: "How your AI answers", unter: "Version 3, approved by the owner", teile: [{ t: "text", s: "“Hello, this is the AI assistant at Sample Joinery. What can I do for you?”" }, { t: "zwischen", s: "Always asks" }, { t: "liste", z: ["Name and telephone number", "Where the work is to be done", "Preferred dates"] }, { t: "zwischen", s: "Never says" }, { t: "liste", z: ["Amounts without a checked template", "Commitments on complaints"] }] } },
        { titel: "The handover", text: "When a person takes over, who that is and what they already know at that moment.", blatt: { titel: "When a person takes over", unter: "Handover rules", teile: [{ t: "tabelle", kopf: ["Situation", "Goes to"], z: [["Caller asks for it", "Office"], ["Complaint", "Master joiner"], ["Not understood twice", "Office"], ["Emergency on site", "On-call duty"]] }, { t: "text", s: "On picking up, the member of staff reads the note of the conversation so far. Nobody has to explain their request twice." }] } },
        { titel: "The data protection sheet", text: "Which data goes where, how long it stays and what that is based on.", blatt: { titel: "Data protection, checked before launch", unter: "Signed off by the person responsible in your firm", teile: [{ t: "haken", z: [["AI identifies itself in the first sentence", true], ["Data processing agreement concluded", true], ["No recording without consent", true], ["Deletion of notes defined", true], ["Privacy notice on the website updated", false]] }, { t: "stempel", s: "Before launch" }] } },
        { titel: "The monthly report", text: "What the AI handled, what it passed on and where it got things wrong. That leads to the next version of the script.", blatt: { titel: "The first month", unter: "In day-to-day operation, 312 calls", teile: [{ t: "tabelle", z: [["Appointments entered", "118"], ["Information given", "74"], ["Enquiries taken", "61"], ["Handed to a person", "59"]] }, { t: "kurve", p: [74, 79, 84, 87], p2: [30, 24, 19, 14], von: "Week one", bis: "Week four" }, { t: "text", s: "Solid line: completed conversations. Dashed line: follow-up questions. Both per week, in per cent." }] } },
      ],
    },
    { art: "satz", ton: "papier", text: "An AI is not a member of staff. It never tires, but neither does it bear any responsibility. So it is settled beforehand what it may do and what stays with your people.", dazu: "In our own office AI works alongside us every day, in correspondence and in filing. What we set up for you, we know from our own daily work." },
    {
      art: "vergleich", ton: "tiefe", h2: "What the AI takes on. What stays with you.", betont: 2,
      kopf: ["", "The AI", "A person"],
      zeilen: [
        ["On the telephone", "Answers, asks questions, enters appointments", "Settles disputes, consoles, negotiates"],
        ["In the post", "Sorts, summarises, drafts", "Approves and signs"],
        ["With receipts", "Reads amount, date, supplier", "Judges what is unclear"],
        ["With a quote", "Fills in your template", "Costs it and commits"],
        ["With staff", "Reminds you of deadlines", "Hires and holds the conversations"],
        ["When it gets it wrong", "Stops and hands over", "Corrects it and changes the rule"],
      ],
    },
    {
      art: "weg", ton: "nacht", form: "leiter", h2: "Begin small, then extend.",
      schritte: [
        { titel: "Listen", zeit: "The check", text: "For one week we count calls, messages and receipts. At the end it is settled which one task goes to the AI first. Sometimes it is none." },
        { titel: "Set up", zeit: "The preparation", text: "Script, handover and data protection, then the connection to calendar, telephone and inbox. Your team calls in and tries to throw the AI off balance." },
        { titel: "Run alongside", zeit: "The trial", text: "At first the AI takes only the calls nobody else picks up: at lunchtime, in the evening, when the line is engaged. We read all the notes and change the script wherever it gets stuck." },
        { titel: "Operate", zeit: "Day to day", text: "Once a month we go through the mistakes and change the rules. New tasks are added once the old ones run reliably." },
      ],
    },
    {
      art: "fakten", ton: "papier", h2: "Where German companies stand today.",
      punkte: [
        { wert: "57%", label: "of companies with more than nineteen employees use AI. A year ago it was 36%.", quelle: "Bitkom, survey of 603 companies, 14 September 2026", url: BITKOM },
        { wert: "85%", label: "of companies without AI give as their reason that they lack the technical knowledge to introduce it.", quelle: "Bitkom, 14 September 2026", url: BITKOM },
        { wert: "66%", label: "of companies without AI give legal hurdles and uncertainties as a reason.", quelle: "Bitkom, 14 September 2026", url: BITKOM },
      ],
    },
    {
      art: "text", ton: "tiefe", auge: "Law and data protection", h2: "What the law requires.",
      absaetze: ["Anyone speaking to an AI must be told so. Article 50 of the EU Artificial Intelligence Act requires it, applicable since 2 August 2026. Your AI therefore says so in the first sentence of each conversation.", "Anyone who has customer data processed by a service provider needs a contract with that provider under Article 28 of the General Data Protection Regulation. It is in place before the first number is diverted.", "And anyone who records a conversation needs the caller’s consent. Without it there is only a written note, just as your own reception would make one."],
      seite: { titel: "Settled before the first call", punkte: ["Who in your firm is responsible for data protection", "Where the data is processed", "When notes are deleted", "What has to be added to your privacy notice", "How every caller reaches a person"] },
    },
    { art: "bildband", bild: "etage", film: "etage", alt: "A tower block in the evening; on one floor the lights are on.", satz: "The last call of the day often comes when everybody has gone.", zeile: "The trial begins with calls like these, because nobody answers them today." },
    {
      art: "rollen", ton: "tiefe", h2: "Who instructs the AI.", partner: "Your data protection lead",
      aufgaben: [["Show typical enquiries and templates", "sie"], ["Count for one week and evaluate", "fiaon"], ["Write the script", "fiaon"], ["Approve the script", "sie"], ["Connect calendar, telephone and inbox", "fiaon"], ["Check and approve the data protection sheet", "partner"], ["Run the trial with the team", "fiaon"], ["Name the contacts for handovers", "sie"], ["Evaluate and readjust every month", "fiaon"]],
    },
    {
      art: "umfang", h2: "First the check, then the set-up.",
      text: "If the check shows that an AI is not yet worthwhile in your business, our work together ends there. The report is yours to keep.",
      stufen: [{ name: "Check", text: "One week of counting, evaluation, a proposal for the first task." }, { name: "Set-up", text: "Script, connection, data protection documents, a trial with your team." }, { name: "Operation", text: "Ongoing, with a monthly evaluation, upkeep of the rules and one point of contact." }],
      enthalten: ["Stocktake of the recurring work", "Call script in your tone", "Rules for the handover to your staff", "Data processing agreement", "Briefing for your team"],
      nicht: ["Call minutes and charges of the telephone providers", "A new telephone system or stock control system", "Legal review: that is for your lawyer or data protection officer"],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "The limits we set for the AI.",
      punkte: [
        { titel: "No deception", text: "Our AI never passes itself off as a person. Anyone who asks receives a clear answer and, on request, a member of staff." },
        { titel: "No marketing calls", text: "Incoming and arranged calls, yes. Automated telephone advertising without consent is something we do not set up." },
        { titel: "No judgements about people", text: "Sifting job applications, measuring performance, grading ability to pay: we leave these to people." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Questions about AI in your business.",
      fragen: [
        { f: "Do callers notice that they are speaking to an AI?", a: "Yes, because it says so in its first sentence. After that, what counts is whether the request is understood. Anyone who would rather speak to a person says so and is put through or called back." },
        { f: "What happens if it misunderstands something?", a: "It asks once more. If it still does not understand, it hands over with a note. We go through every mistake in the monthly report and change the rule behind it." },
        { f: "Do I have to change my telephone or my software?", a: "As a rule, no. Call diversion and access to the calendar are enough to begin with. Whether your stock control system can be connected is settled by the check." },
        { f: "Will my staff lose their jobs?", a: "That is for you to determine, not the AI. In small businesses it is first about calls nobody picks up today, and about evenings on which someone sorts receipts." },
        { f: "Which languages does it speak?", a: "German and English. We set up and check both ourselves. For further languages we need someone in your firm who can judge the conversations." },
        { f: "Does what is created belong to us?", a: "Script, rules, notes and evaluations belong to you. If you end the engagement, you receive all of it in readable form and we delete our copy." },
      ],
    },
  ],
  verwandt: ["website-us-nummer", "kosten-check", "strategie-mandat"],
  schluss: { h2: "The first conversation is with a person.", text: "Tell us what comes back every day in your business. After that we both know whether a check is worthwhile.", bild: "empfang" },
  quellen: [{ titel: "Regulation (EU) 2024/1689 (Artificial Intelligence Act), Article 50, version of 27 July 2026", url: KIVO }, { titel: "Regulation (EU) 2016/679 (GDPR), Article 28, on EUR\u2011Lex", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng" }, { titel: "§ 201 Strafgesetzbuch (German Criminal Code), violation of the privacy of the spoken word", url: "https://www.gesetze-im-internet.de/stgb/__201.html" }],
};
export default s;
