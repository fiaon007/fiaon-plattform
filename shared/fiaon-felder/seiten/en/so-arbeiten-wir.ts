import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "so-arbeiten-wir",
  seo: {
    titel: "How we work: engagement, deadline, fee — FIAON Global",
    beschreibung: "How we work at FIAON Global: five steps from the initial call to handover, one point of contact and a fee set out in the contract before work begins.",
  },
  held: {
    form: "mitte", bild: "treppe", film: "treppe", alt: "View from below into a curved stone staircase turning towards a round skylight.", lage: "50% 50%",
    h1: "Five steps,", h1b: "one pair of hands.",
    lead: "Every engagement with us follows the same sequence. Before each step you know what happens, whose move it is and what will be on your desk at the end.",
    werkzeug: { titel: "Walk through an engagement", zeile: "Five steps for your project" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "First comes a question: what should be different a year from now?", dazu: "The brief follows from the answer. Sometimes it also follows that none is needed. Then we say so." },
    {
      art: "werkzeug", ton: "papier", h2: "This is what your engagement looks like.", lead: "Choose what it is about. The line shows who works at which step and what you hold in your hands afterwards.",
      hinweis: "The times are a guide, taken from our service pages. What is binding is what your contract says.",
      klartext: "Four kinds of engagement: forming a company, producing a document, a review with a report, ongoing support. Each passes through five steps: call, proposal, contract, work, handover. Each step has a task for FIAON, a task for you and a result.",
    },
    {
      art: "weg", ton: "nacht", form: "klebend", bild: "sessel", h2: "From the question to the handover.",
      schritte: [
        { titel: "The call", zeit: "Thirty minutes", text: "You describe the situation, we ask questions. At the end there is an assessment: go ahead, postpone or leave it.", bild: "sessel" },
        { titel: "The proposal", zeit: "Afterwards, in writing", text: "Brief, result, timescale and fee on one page. With it, a list of what is not included.", bild: "tisch" },
        { titel: "The contract", zeit: "When you say yes", text: "You read it in full online and sign it there. Your contracting party is FIAON LTD in London.", bild: "mappe" },
        { titel: "The work", zeit: "According to plan", text: "One person leads your engagement and calls before you do. You see the status in your client area.", bild: "etage" },
        { titel: "The handover", zeit: "At the end", text: "All documents as files, sorted and explained. You can carry on working without us. That is intentional.", bild: "archiv" },
      ],
    },
    {
      art: "exponat", ton: "tiefe", form: "tisch", auge: "In black and white", h2: "Three sheets every engagement has.", vermerk: "Samples from an invented engagement.",
      punkte: [
        { titel: "The brief", text: "One page, in language your bookkeeper understands too.", blatt: { titel: "Brief", unter: "Tool merchant, 14 employees", teile: [{ t: "zwischen", s: "You receive" }, { t: "liste", z: ["Report on eight areas", "Overview with traffic light", "Three next steps"] }, { t: "zwischen", s: "Not included" }, { t: "liste", z: ["Tax questions", "Carrying out the steps"] }, { t: "tabelle", z: [["Start", "11 January"], ["Handover", "8 February"]] }, { t: "stempel", s: "Agreed" }] } },
        { titel: "The status", text: "What is done, what is under way, what is waiting on whom.", blatt: { titel: "Status on 25 January", unter: "Week two of four", teile: [{ t: "haken", z: [["Opening conversation", true], ["Figures for the last three years", true], ["Lease for hall two", false], ["Conversation with the workshop manager", false]] }, { t: "zwischen", s: "Whose move" }, { t: "tabelle", z: [["Send the lease", "You"], ["Workshop appointment", "FIAON"]] }, { t: "text", s: "If the lease is still missing on Friday, we call you." }] } },
        { titel: "The handover", text: "What is finished, where it is kept and what comes next.", blatt: { titel: "Handover", unter: "8 February", teile: [{ t: "tabelle", kopf: ["File", "Pages"], z: [["Report", "31"], ["Overview", "1"], ["Calculation model", "6"]] }, { t: "zwischen", s: "Afterwards" }, { t: "liste", z: ["Recalculate ten jobs, by the end of March", "Enter the deadlines of the leases", "Conversation about succession, in the summer"] }, { t: "stempel", s: "Handed over" }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "paar", auge: "Our principles", h2: "What you can measure us by.",
      punkte: [
        { titel: "One person leads.", text: "You explain your situation once. Whoever takes on your engagement stays until the handover." },
        { titel: "The fee is fixed beforehand.", text: "It is in the proposal before you say yes. If work is added, we ask first, in writing." },
        { titel: "Bad news first.", text: "If something is stuck, you hear of it the same day. With the reason and with a suggestion." },
        { titel: "Law and tax with licensed partners.", text: "These questions are answered by partners who hold their own licence, under a separate agreement with you. We bring the documents." },
      ],
    },
    {
      art: "rollen", ton: "papier", auge: "The division of work", h2: "Who is in charge of what.", partner: "Lawyers, tax advisers, US accountants",
      aufgaben: [["Set the goal", "sie"], ["Put brief and result in writing", "fiaon"], ["Provide the documents", "sie"], ["Keep the deadlines and send reminders", "fiaon"], ["Draw up reports, plans and applications", "fiaon"], ["Answer legal questions", "partner"], ["Assess the tax consequences", "partner"], ["Decide and sign", "sie"], ["Hand over the files and explain them", "fiaon"]],
    },
    { art: "bildband", bild: "lift", alt: "Tower blocks of an American city centre in morning light, with narrow shadows between them.", satz: "The mark of good work: it carries on without the person who did it.", zeile: "That is why every file belongs to you at the end." },
    {
      art: "fragen", ton: "tiefe", h2: "About the process.",
      fragen: [
        { f: "When do I pay?", a: "On conclusion of the contract, unless your proposal states otherwise. For ongoing engagements monthly; for formation and financing in the parts set out in your proposal." },
        { f: "Can I change something in the middle of an engagement?", a: "Yes. We write down what changes, what it costs and whether the date moves. Only once you have agreed do we work to it." },
        { f: "Where are my documents kept?", a: "In your client area. There you see the status, upload files and later find everything we have handed over." },
        { f: "What if I have a question that is not part of the brief?", a: "Ask. If it can be answered in five minutes, we answer it. If it is more, we tell you who the right person for it is." },
      ],
    },
  ],
  verwandt: ["erstgespraech", "standortbestimmung", "us-firmengruendung"],
  schluss: { h2: "What should be different in a year?", text: "We begin with this question. Thirty minutes are enough for a first answer.", bild: "sessel" },
};
export default s;
