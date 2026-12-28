import type { FeldSeite } from "../../typen";

const s: FeldSeite = {
  slug: "erstgespraech",
  seo: {
    titel: "Arrange an initial call, thirty minutes — FIAON Global",
    beschreibung: "The initial call with FIAON Global: choose your subject, see the agenda, arrange a time. Thirty minutes, free of charge, with a clear assessment.",
  },
  held: {
    form: "spalte", bild: "sessel", film: "sessel", alt: "Two leather armchairs at a round table in front of a tall window, the city below in the morning light.", lage: "70% 60%",
    h1: "Thirty minutes,", h1b: "well prepared.",
    lead: "You tell us in advance what it is about, and we come with an agenda and our questions. By the end you know what the next step would be, with us or without us.",
    werkzeug: { titel: "Choose your subject", zeile: "And see the agenda" },
  },
  abschnitte: [
    {
      art: "werkzeug", ton: "papier", auge: "Your agenda", h2: "What would you like to discuss?", lead: "Choose a subject and see the outline of your call, with the documents you should have to hand.",
      hinweis: "You can copy the list, print it and keep it next to the telephone during the call.",
      klartext: "There are seven subjects to choose from: forming a US company; capital and business credit cards in the US; entering a new market; preparing financing at home; succession, sale or acquisition; checking a business partner; establishing where your company stands. Each comes with an agenda for thirty minutes: twenty for your situation and our questions, ten for our assessment and the next step.",
    },
    { art: "satz", ton: "nacht", text: "The initial call is not a presentation about us. Two thirds of the time belongs to you.", dazu: "We need to know your situation before we can say anything about it." },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "Before, during and after the call.",
      schritte: [
        { titel: "You choose the time.", zeit: "Beforehand", text: "Online, from the times that are still open. You receive a confirmation, and we call you at the agreed time, by video if you prefer." },
        { titel: "You write three sentences.", zeit: "Beforehand", text: "Where things stand, what should change, what is in the way. Nothing more is needed." },
        { titel: "We listen and ask questions.", zeit: "Twenty minutes", text: "Including about what is uncomfortable: arrears, disputes among the shareholders, pending proceedings. It stays between us." },
        { titel: "We give our assessment.", zeit: "Ten minutes", text: "Go ahead, postpone or leave it, with our reasons. If you need to see a lawyer or a tax adviser first, this is where you hear it." },
        { titel: "You have it in writing.", zeit: "Afterwards", text: "A short summary and, if you wish, a proposal with a fixed fee." },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "paar", auge: "Our tone", h2: "What you will not hear from us.",
      punkte: [
        { titel: "“You have to decide now.”", text: "A business decision can stand a night’s sleep. Our proposal carries a date, and it holds until then." },
        { titel: "“We will manage that whatever happens.”", text: "Nobody can know that in the first call. We tell you what speaks for your plan and what speaks against it." },
        { titel: "“You do not need a tax adviser for that.”", text: "You do. On a cross-border project your tax adviser belongs at the table, and we supply what they need from us." },
        { titel: "“I will send you a link about that.”", text: "We answer questions during the call. Documents follow afterwards, if they are of use to you." },
      ],
    },
    {
      art: "text", ton: "papier", auge: "Across the table", h2: "Who you will speak to.",
      absaetze: [
        "Florentine Lombardi or Justin Schwarzott takes the initial call. Which of them it is depends on your subject and your appointment.",
        "Either of them can tell you at the end whether we would accept the engagement. You are not passed on to tell the same story a second time.",
      ],
      seite: { titel: "Good to know", punkte: ["By telephone or video", "In German or English", "Your tax adviser is welcome to join", "Confidential, even if no engagement follows"] },
    },
    { art: "bildband", bild: "tisch", film: "tisch", lage: "68% 50%", alt: "A blank sheet of paper and a pen on a dark slate surface, with the shadow pattern of a window falling across it.", satz: "Where do things stand? What should change? What is in the way?", zeile: "Three sentences on one sheet. That is where we begin." },
    {
      art: "fragen", ton: "tiefe", h2: "Before the appointment.",
      fragen: [
        { f: "Does the initial call cost anything?", a: "No. The first thirty minutes are free of charge. A fee arises only once you instruct us in writing." },
        { f: "Do I have to disclose figures?", a: "Rough figures are enough: turnover, number of employees, the size of the project. We need exact documents only once an engagement comes of it." },
        { f: "What if I cannot keep the appointment?", a: "You move it using the link in the confirmation. A short telephone call will do as well." },
        { f: "My subject is not on the list.", a: "Arrange a call all the same and add three sentences about it. If it is not something for us, we let you know beforehand." },
      ],
    },
  ],
  verwandt: ["so-arbeiten-wir", "ueber-uns", "standortbestimmung"],
  schluss: { h2: "The seat opposite is empty.", text: "Choose a time that suits you. We will come prepared.", bild: "sessel" },
};
export default s;
