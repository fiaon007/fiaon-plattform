// ═══════════════════════════════════════════════════════════════════════════
// GUIDE FG · 77 — “GERMAN E-INVOICING IN 2027 AND YOUR US COMPANY” (E-698, 01.01.2027)
// Englische Schwester von e698/e-rechnung-us-firma.ts: gleicher Aufbau, gleiche Zahlen, gleiche Quellen, neu geschrieben in britischem
// Englisch. Herkunft der Belege und Abgrenzung stehen im deutschen Kopf.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { satz } from "../../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../../ein-produkt";

const S = "2027-01-01";
const P = EIN_PRODUKT.en;
const UST = (n: string) => `https://www.gesetze-im-internet.de/ustg_1980/__${n}.html`;

const QUELLEN: Record<string, GlobalQuelle> = {
  ustg14: { titel: "Section 14 German VAT Act (UStG): issuing invoices", url: UST("14") },
  ustg27: { titel: "Section 27 German VAT Act (UStG): transitional rules, subsection 38", url: UST("27") },
  ustg3a: { titel: "Section 3a German VAT Act (UStG): place of supply of services", url: UST("3a") },
  ustg13b: { titel: "Section 13b German VAT Act (UStG): recipient liable for the tax", url: UST("13b") },
  ustg14a: { titel: "Section 14a German VAT Act (UStG): additional duties for invoices", url: UST("14a") },
  ustg19: { titel: "Section 19 German VAT Act (UStG): small businesses", url: UST("19") },
  ustdv33: { titel: "Section 33 German VAT Implementing Regulation (UStDV): invoices for small amounts", url: "https://www.gesetze-im-internet.de/ustdv_1980/__33.html" },
  ustdv34a: { titel: "Section 34a German VAT Implementing Regulation (UStDV): invoices of small businesses", url: "https://www.gesetze-im-internet.de/ustdv_1980/__34a.html" },
  ao10: { titel: "Section 10 German Fiscal Code (AO): place of management", url: "https://www.gesetze-im-internet.de/ao_1977/__10.html" },
  bmf: { titel: "German Federal Ministry of Finance: letter of 15 October 2024 on e-invoicing (Lower Saxony State Tax Office)", url: "https://lstn.niedersachsen.de/download/214737/BMF-Schreiben_vom_15._Oktober_2024.pdf" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/german-e-invoicing-us-company",
  sprache: "en",
  schwester: "/business/wissen/e-rechnung-us-firma",
  art: "wissen",
  seo: {
    titel: "German e-invoicing and your US company — FIAON Global",
    beschreibung: "German e-invoicing from 2027: when your US company is affected, what applies to customers in the US and how long PDF and paper are still allowed.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 77",
  auge: "Knowledge · Invoices",
  h1: "E-invoicing and your US company.",
  h1b: "What has applied in Germany since 1 January 2027.",
  lead: "Since 1 January 2027, larger businesses in Germany have had to send each other e-invoices. Your customers in the US are not affected. Your US company may well be, namely if you run it from Germany. This page shows how to tell.",
  ziffern: [
    { wert: "€800,000", label: "turnover in 2026 separates the duty from 2027 from the duty from 2028" },
    { wert: "2028", label: "is when the transition ends for smaller businesses too" },
    { wert: "€250", label: "gross: invoices of this amount or less remain exempt" },
  ],
  blick: [
    ["Duty to send an e-invoice", "When both sides are businesses and established in Germany"],
    ["Invoice to a US customer", "No e-invoice needed, a PDF is enough if the customer agrees"],
    ["US company run from Germany", "Usually counts as established there, so German rules apply"],
    ["2026 turnover above €800,000", "E-invoice since 1 January 2027"],
    ["2026 turnover of €800,000 or less", "Paper or PDF allowed for supplies until the end of 2027"],
    ["Being able to receive them", "A duty for every business in Germany since 2025"],
  ],
  kurz: "In Germany an e-invoice is mandatory when seller and buyer are both businesses and both established there. An invoice to a customer in the US therefore needs no special format. For a US LLC, what counts is where it is run from. If you manage the company from Germany, its place of management is there and for VAT it usually counts as established in Germany. The transitional periods until the end of 2027 then apply as well.",
  bloecke: [
    {
      typ: "text", id: "was", h2: "What an e-invoice is",
      absaetze: [
        "An e-invoice is a file that software can read without anyone retyping it. A PDF attached to an email is not one, even though it is digital. Since 2025 the law has called paper and PDF “other invoices”.",
        "Two formats are common in Germany. XRechnung consists of data only. ZUGFeRD from version 2.0.1 combines the data with a readable PDF, although the small profiles MINIMUM and BASIC-WL are not sufficient. Most invoicing software produces both.",
      ],
    },
    {
      typ: "tabelle", id: "faelle", h2: "Six cases with a US connection",
      lead: "Find your row. All of them are about invoices between businesses.",
      kopf: ["Who invoices", "Whom", "E-invoice needed?"],
      zeilen: [
        ["Your GmbH in Germany", "Customer in the US", "No. Paper or, if the customer agrees, PDF"],
        ["Your GmbH in Germany", "Customer in Germany", "Yes, with the transitional periods"],
        ["US LLC run from Germany", "Customer in Germany", "Usually yes, with the transitional periods"],
        ["US LLC run from Germany", "Customer in the US", "No"],
        ["US LLC run from the US", "Customer in Germany", "No, the customer usually owes the VAT"],
        ["Your US LLC", "Your own GmbH", "As with any other customer: what counts is where the LLC is run from"],
      ],
      fuss: [
        "Basis: section 14(2) UStG and the letter of the German Federal Ministry of Finance of 15 October 2024, paragraphs 14 to 17.",
        "These rules apply to Germany. Austria and Switzerland have their own rules for invoices.",
      ],
    },
    {
      typ: "text", id: "schreibtisch", h2: "Why the desk counts for more than the certificate",
      absaetze: [
        "Many owners think: my company is in Delaware, so German e-invoicing is none of my business. That is convenient and mostly wrong.",
        "The German VAT Act treats a business as established there as soon as its place of management is in Germany. Under section 10 of the Fiscal Code, that is the centre of top-level business management. It means the place where the important decisions are taken. If you take them alone at your desk in Dortmund, the place of management is Dortmund.",
        "It is different if a managing director lives in Miami and really does run the company there. A letterbox or a registered agent changes nothing, because nobody takes decisions there.",
      ],
    },
    {
      typ: "tabelle", id: "fristen", h2: "What applies from when",
      kopf: ["Supply made in", "Who", "Allowed"],
      zeilen: [
        ["2025 and 2026", "Everyone", "Paper, or PDF with consent, if the invoice went out by 31 December 2026"],
        ["2027", "2026 turnover above €800,000", "E-invoice only"],
        ["2027", "2026 turnover of €800,000 or less", "Paper, or PDF with consent"],
        ["From 2028", "Everyone", "E-invoice only"],
        ["No end date", "Invoices of €250 gross or less", "Paper or PDF"],
        ["No end date", "Small businesses (Kleinunternehmer) as issuers", "Paper or PDF"],
      ],
      fuss: [
        "Are you still writing an invoice for December in January? By its wording, the relief for 2026 ended with the year. An e-invoice puts you on the safe side.",
        "Basis: section 27(38) UStG, sections 33 and 34a UStDV. What counts is the total turnover of the business that issues the invoice.",
        "As at 1 January 2027.",
      ],
    },
    {
      typ: "text", id: "beispiel", h2: "An example with figures",
      absaetze: [
        "A worked example: a software developer lives in Dortmund and runs his Wyoming LLC from there. In 2026 the company turned over €210,000. On 20 January 2027 he invoices a customer in Stuttgart for €4,800 net.",
        "His LLC is run in Dortmund and the customer sits in Stuttgart. Both are established in Germany, so an e-invoice is mandatory in principle. Because turnover was below €800,000, he may still send a PDF in 2027 if the customer agrees. From January 2028 that is over.",
        "Ten days later he invoices a customer in Austin for $6,500. He needs no German format for that, neither in 2027 nor afterwards. The invoice shows the exact name of the LLC, its address and the payment details.",
      ],
    },
    {
      typ: "text", id: "umsatzsteuer", h2: "VAT is a second question",
      absaetze: [
        "The format of an invoice says nothing about whether VAT belongs on it. For services to businesses, the place of supply is usually where the customer is established (section 3a(2) UStG). If your GmbH writes software for a business in Texas, no German VAT is normally due.",
        "If the service comes from a company established abroad, the German business customer owes the tax (section 13b UStG). The invoice then carries the words “Steuerschuldnerschaft des Leistungsempfängers”, the German term for reverse charge. If your LLC counts as established in Germany, it charges German VAT itself.",
        "Your tax adviser should record this classification in writing once. One wrong sentence on a hundred invoices costs more than the conversation beforehand.",
      ],
    },
    {
      typ: "etappen", id: "januar", h2: "What to do in January",
      etappen: [
        { titel: "Add up your 2026 turnover", text: "Compare the total with €800,000. It decides whether the PDF is over for customers in Germany in 2027 or only in 2028." },
        { titel: "Write down where the US company is run", text: "Record who takes the decisions and in which place. Half a page is enough. It is exactly what your tax adviser needs." },
        { titel: "Split the customer list", text: "Customers in Germany go on one list, customers abroad on the other. Only the first list is about e-invoicing." },
        { titel: "Write a test invoice", text: "Create an XRechnung or ZUGFeRD file in your invoicing software and send it to yourself. If it opens, receiving will work too." },
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        "We form your US company and set it up so that your invoices are right from the start: exact company name, US address, tax number and a business account for which we prepare the application in full. For your US customers we prepare the tax form they will ask for.",
        "The question of management and VAT is one for your tax adviser. We hand over the company's documents so that they do not have to start from nothing. The first step is the assessment on our website.",
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you should know",
      punkte: [
        "This page explains the law as it stood on 1 January 2027. Whether your company counts as established in Germany depends on the individual case.",
        satz("S10", "en"),
        satz("S8", "en"),
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "More on US companies with an owner in Germany",
      eintraege: [
        { pfad: "/en/business/knowledge/us-llc-german-resident", tag: "Tax" },
        { pfad: "/en/business/knowledge/w-8ben-e-form", tag: "US customers" },
        { pfad: "/en/business/knowledge/us-sales-tax", tag: "Goods" },
        { pfad: "/en/business/knowledge/us-llc-year-end-records", tag: "January" },
      ],
    },
  ],
  fragen: [
    { f: "Do I have to send US customers an e-invoice?", a: "No. The duty only applies when both sides are established in Germany. For customers in the US, an invoice on paper is enough, or a PDF if the customer agrees. Consent needs no particular form and can also be tacit." },
    { f: "Does e-invoicing apply to a US LLC?", a: "Yes, if the LLC is established in Germany and sells to businesses there. It is established there as soon as its place of management is in Germany. If you run the company alone from your desk in Germany, that is usually the case." },
    { f: "Can I still send invoices as PDFs in 2027?", a: "Yes, if your total turnover in 2026 was €800,000 or less and the recipient agrees. This covers supplies you make during 2027. For supplies made in 2026 the transition ended on 31 December 2026, so an invoice you write for them only now is safest as an e-invoice. If your turnover was higher, e-invoices to customers in Germany have been mandatory since 1 January 2027." },
    { f: "Does the turnover of my US company count towards the €800,000?", a: "What matters is the total turnover of the business that issues the invoice, calculated under section 19 UStG. Whether the LLC and a German company count as one business depends on how the LLC is classified. If you are close to the limit, have your tax adviser check it." },
    { f: "Does my company have to be able to receive e-invoices?", a: "Every business in Germany has had to since 1 January 2025, small businesses included. An ordinary email inbox is enough. To read and store them you need software that opens XRechnung and ZUGFeRD." },
    { f: "What has to be on an invoice from a US LLC?", a: "Name and address of the LLC exactly as in the register, the customer, date, a consecutive number, the service and the amount. For customers in Germany, the details required by section 14 UStG are added, including the VAT or the reason why none is shown." },
    { f: "Is there a duty to send e-invoices in the US as well?", a: "There is no nationwide duty between businesses like the one in Germany. US customers expect a clean PDF, a payment term and often a tax form such as W-8BEN-E or W-9. Ask large customers about their supplier portal in advance." },
    { f: "Does a US company help me to avoid e-invoicing?", a: "No, and it would be a poor reason to form one. German VAT law usually treats an LLC that you run from Germany like a domestic company. Form one because you want to sell in the United States." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/us-llc-german-resident", "/en/business/knowledge/llc-vs-gmbh", "/en/business/knowledge/us-company-roadmap", "/en/business/knowledge/us-llc-year-end-records"],
  quellen: [
    QUELLEN.ustg14,
    QUELLEN.ustg27,
    QUELLEN.ao10,
    QUELLEN.bmf,
    QUELLEN.ustdv33,
    QUELLEN.ustdv34a,
    QUELLEN.ustg3a,
    QUELLEN.ustg13b,
    QUELLEN.ustg14a,
    QUELLEN.ustg19,
  ],
};
