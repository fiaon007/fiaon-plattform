// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — PRESS AND MEDIA (25.11.2026, E-532) · FG · 55
// English sister of /business/presse — same blocks, same anchors. The press line is NOT in the text; the template
// sets it exactly once per page in the trust band (guide 6.1 and 6.3). The definition sentence (guide 9.4) is the
// short profile — the same wording as in the data block and /llms.txt.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "../../typen";
import { satz, weitererSatz } from "../../../fiaon-global-saetze";
import { globalEnPfad } from "../../../fiaon-global-pfade";
import { FIAON_FIRMA as F, hotlinesText, hotlinesSatz } from "../../../fiaon-firma";
// E-530 Korb A Teil 2 (25.11.2026): the founder’s name as a link to his page (A3) — card in “More about FIAON Global”.
import { gruenderKarte } from "../../e530-a2";
// E-637 (23.12.2026): press kit for editors and podcasts — same blocks as the German page.
import { PRESSE_DATEIEN } from "../../../fiaon-presse-dateien";

const STAND = "2026-11-25";
const DEFINITION = weitererSatz("DEFINITION", "en");

export const SEITE: GlobalSeite = {
  pfad: "/en/business/press",
  sprache: "en",
  schwester: "/business/presse",
  art: "partner",
  seo: {
    titel: "FIAON press: interviews, facts, images — FIAON Global",
    beschreibung: "Press kit of FIAON Global: Justin Schwarzott as an interview guest, topics for articles and podcasts, facts about the company, data and images.",
  },
  stand: "2026-12-23", // E-629: gegengelesen, Zahlen 2027
  erschienen: STAND,
  kennung: "FG · 55",
  auge: "FIAON Global · Press",
  h1: "Press and media.",
  h1b: "Facts for your reporting.",
  lead: `For editors and podcasts: ${F.director} as an interview guest, topics and opening questions, the verifiable facts and images to download.`,
  ziffern: [
    { wert: F.companyNo, label: "Companies House (England and Wales)" },
    { wert: "DE · EN", label: "Enquiries in German and English" },
    { wert: "London", label: `Registered office of ${F.name}` },
  ],
  blick: [
    ["Company", `${F.name}, London — FIAON Global is its business consultancy for US companies`],
    ["Register", `Companies House (England and Wales), No. ${F.companyNo}, incorporated on 3 July 2026`],
    ["Founder", `${F.director}, Director of ${F.name}`],
    ["Registered office", `${F.strasse}, ${F.ortZeile}, ${F.land}`],
    ["Press contact", `${F.email}, subject “Press”`],
    ["Phone", `${hotlinesText("en")}, weekdays`],
    ["Languages", "German and English"],
  ],
  kurz: DEFINITION,
  bloecke: [
    {
      typ: "karten", id: "vorstellung", h2: `Introducing ${F.director}`, spalten: 3,
      lead: "Three ready-made texts to use: for the introduction, the episode notes and the article.",
      karten: [
        { tag: "One sentence", titel: "For the introduction", text: `${F.director} is the founder and director of ${F.name} in London and, with FIAON Global, brings business owners from German-speaking countries to the United States with a company of their own.` },
        { tag: "Short", titel: "For the episode notes", text: `${F.director} founded ${F.name} in London in July 2026. With FIAON Global he supports business owners from German-speaking countries, from choosing the state to the ongoing administration of their US company. He is responsible for the comparison of all 50 US states and the calculators on fiaon.com.` },
        { tag: "In full", titel: "For the article", text: `${F.director} is the founder and director of ${F.name}, which has been on the British register since 3 July 2026 (Companies House, No. ${F.companyNo}). Under the brand FIAON Global, his team forms and administers US companies for business owners from German-speaking countries. He is responsible for the guides and calculators on fiaon.com, where every fee and every deadline names its official source. In November 2026 he explained in a daily newspaper from what point a US company of your own pays off.` },
      ],
    },
    {
      typ: "karten", id: "themen", h2: "Topics for a conversation", spalten: 2,
      lead: `What ${F.director} talks about, in German or English, by video, by phone or in person.`,
      karten: [
        { tag: "Strategy", titel: "When a US company of your own pays off", text: "And when exporting from home remains the better choice." },
        { tag: "Location", titel: "The Delaware myth", text: "What an LLC costs each year in the individual states and why the best-known state rarely has the lowest running costs." },
        { tag: "Obligations", titel: "The deadlines founders miss", text: "Form 5472, franchise tax and sales tax, explained in plain words." },
        { tag: "Tariffs", titel: "What exporters settle now", text: "Delivery terms, customs costs and contracts with US retailers." },
        { tag: "Building", titel: "A young company with its own AI", text: "Which work the software takes on and where people have the final say." },
        { tag: "Your topic", titel: "Something else?", text: `Send us the question your audience is asking: ${F.email}, subject “Press”.` },
      ],
    },
    {
      typ: "text", id: "einstieg", h2: "Six questions to start with",
      absaetze: ["If you are covering the subject for the first time, these questions lead straight to the core:"],
      punkte: [
        "Does a business need its own company to sell in the United States?",
        "How do you recognise the right state?",
        "What does a US company cost in its second year, once the novelty has worn off?",
        "Which filing is forgotten most often, and what happens then?",
        "What do the tariffs change in an ordinary supply contract?",
        "Which tasks does a young company hand to AI today?",
      ],
    },
    {
      typ: "text", id: "kurzprofil", h2: "FIAON Global in a few sentences",
      absaetze: [
        DEFINITION,
        `${F.name} is a private limited company under the law of England and Wales with its registered office in London. The Director is the founder, ${F.director}.`,
        "We work in German and in English, for companies, founders and private individuals building a US company.",
      ],
    },
    {
      typ: "tabelle", id: "fakten", h2: "Facts for editors",
      lead: "The details about the company — verifiable in the register and in the documents every client receives before signing.",
      kopf: ["Item", "Detail"],
      zeilen: [
        ["Name", `FIAON Global — the business consultancy of ${F.name} for US companies`],
        ["Legal form", "Private limited company, England and Wales"],
        ["Register", `Companies House, No. ${F.companyNo}, incorporated on 3 July 2026`],
        ["Registered office", `${F.strasse}, ${F.ortZeile}, ${F.land}`],
        ["Management", `${F.director} (Director), founder`],
        ["Activity", "Formation of US companies, ongoing administration and support on the way to financing"],
        ["Legal and tax", "Independently licensed partner lawyers and US certified public accountants (CPAs)"],
        ["Payment", `Clients pay by invoice and bank transfer to ${F.name}; no subscription, no direct debit.`],
      ],
    },
    {
      typ: "karten", id: "material", h2: "Images and data to download", spalten: 2,
      lead: "Free to use when reporting on FIAON Global and Justin Schwarzott. We send a current photograph on request.",
      karten: [
        { tag: "Portrait", titel: `${F.director}, 800 × 800 pixels`, text: "JPG. This portrait was created with AI; please label it as such.", pfad: PRESSE_DATEIEN.portraet },
        { tag: "Wordmark", titel: "FIAON Global, navy on white", text: "PNG for web and print.", pfad: PRESSE_DATEIEN.logoHell },
        { tag: "Wordmark", titel: "FIAON Global, white on navy", text: "PNG for dark backgrounds.", pfad: PRESSE_DATEIEN.logoDunkel },
        { tag: "Map and data", titel: "LLC fees in every US state", text: "Map, table and embed code with source.", pfad: "/en/business/us-states#verwenden" },
      ],
    },
    {
      typ: "text", id: "anfragen", h2: "How to reach us",
      absaetze: [
        `Send press enquiries to ${F.email} with the subject “Press” — ideally with your topic and your deadline. ${F.director} takes time for interviews and podcasts in person.`,
        `Phone: ${hotlinesSatz("en")} (weekdays, German and English). Post: ${F.name}, ${F.strasse}, ${F.ortZeile}, ${F.land}.`,
      ],
    },
    {
      typ: "hinweis", id: "hinweise", h2: "Notes for reporting",
      punkte: [
        `FIAON is spelt F-I-A-O-N. The web address is fiaon.com, and the contracting party is ${F.name} in London.`,
        "FIAON Global is neither a bank nor a law firm. The company forms US companies and prepares its clients’ applications; it neither lends nor brokers loans. Legal and tax matters rest with independently licensed partner lawyers and US certified public accountants (CPAs).",
        "We name clients only with their written consent.",
      ],
    },
    {
      typ: "karten", id: "mehr", h2: "More about FIAON Global", spalten: 3,
      karten: [
        { tag: "Profile", titel: "What is FIAON Global?", text: "The business consultancy, its responsibilities and the facts, with sources.", pfad: globalEnPfad("/business/was-ist-fiaon-global") },
        { tag: "Client experience", titel: "The engagement from the inside", text: "Initial call, contract, invoice, portal and one dedicated contact.", pfad: globalEnPfad("/business/erfahrungen") },
        { tag: "Contracting party", titel: "Contracting party and partners", text: `${F.name} in London and who is responsible for what.`, pfad: globalEnPfad("/business/partner") },
        gruenderKarte("en"),
      ],
    },
  ],
  fragen: [
    { f: "What is FIAON Global?", a: DEFINITION },
    { f: "Who is behind FIAON?", a: `${F.name}, registered office ${F.strasse}, ${F.ortZeile}, registered with Companies House (England and Wales) under No. ${F.companyNo}. The Director is the founder, ${F.director}.` },
    { f: "How do I reach FIAON with a press enquiry?", a: `By email to ${F.email} with the subject “Press”, or by phone on weekdays on ${hotlinesSatz("en")}. We reply in writing, in German or English.` },
    { f: `Can I invite ${F.director} to a podcast or an interview?`, a: `Yes. Write to ${F.email} with the subject “Press” and tell us the format, the topic and your preferred date. He speaks German and English.` },
    { f: "Is FIAON a bank?", a: `No. ${satz("S8", "en")}` },
  ],
  weiter: ["/business/was-ist-fiaon-global", "/business/erfahrungen", "/business/referenzen", "/business/partner", "/business/ueber-uns"].map(globalEnPfad),
  quellen: [
    { titel: `Companies House (England and Wales): ${F.name}, No. ${F.companyNo}`, url: `https://find-and-update.company-information.service.gov.uk/company/${F.companyNo}` },
  ],
  schluss: { a: "Your enquiry. ", b: "Our answer, in writing.", text: `Write to ${F.email} — subject “Press”.` },
  prio: 0.5,
};
