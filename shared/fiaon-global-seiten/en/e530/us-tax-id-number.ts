// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KNOWLEDGE: US TAX ID NUMBER (TIN) — EIN, ITIN OR SSN (25.11.2026, E-530, FG · 60)
//
// Die englische Schwester von ../../e530/us-steuernummer.ts. Hauptsuchwort EN „US tax ID number“ (Titel, H1, Lead,
// Kurz); daneben „US TIN“, „which tax ID do I need“, „EIN vs ITIN vs SSN“, „EIN prefix list“, „validate EIN“.
// Britisches Englisch, inhaltlich identisch: dieselben Bausteine in derselben Reihenfolge, dieselben ids, gleich viele
// Absätze, Punkte, Zeilen, Fragen, Blick-Zeilen und Kennziffern; Quellen mit denselben Adressen in derselben
// Reihenfolge; dasselbe Werkzeug (rechner „us-steuernummer“). KEINE EIN-Dauer und keine andere Bearbeitungszeit.
// Belege: wie in der deutschen Fassung, geprüft am 25.11.2026 (Fundstellen im Kopf von werkzeuge/us-steuernummer.ts);
// nach den Prüfer-Befunden (25.11.2026) dazu W-8BEN-E (Zeile 8/9b), Form 5472, About Form W-9, TIN Matching.
// Wortwand EN: kein „up to“, kein „free“, kein „simple/easy“, kein „recommend“, kein „advice“, keine Frist mit Ziffer,
// kein „expert“, kein „offer“, kein Bankname; Austria und Switzerland nie im selben Satz wie account, card, financing.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../../fiaon-global-saetze";
import { VORWAHLEN, WERKZEUG } from "../../werkzeuge/us-steuernummer";

const S = "2026-11-25";
const P = EIN_PRODUKT.en;
/** Steps 1 and 2 of the fixed narrative (language guide 2.3) — from the one source, never retyped. */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.en.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const UNTERLAGEN = schritt(2);
/** The names of the fixed parts of a step: “Your part”, “Condition” (language guide 2.1). */
const TEIL = SCHRITTE_KOPF.en.teile;
/** Two digits with a leading zero, as the IRS writes the prefixes. */
const zwei = (n: number) => String(n).padStart(2, "0");

/** Further sources (besides the tool’s sources) — the same addresses as in the German version. */
const QUELLEN: Record<string, GlobalQuelle> = {
  einAntrag: { titel: "IRS — Get an Employer Identification Number", url: "https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number" },
  llc: { titel: "IRS — Limited Liability Company (LLC)", url: "https://www.irs.gov/businesses/small-businesses-self-employed/limited-liability-company-llc" },
  arbeit: { titel: "SSA — POMS RM 10211.420, Employment Authorization for Non-immigrants", url: "https://secure.ssa.gov/POMS.NSF/lnx/0110211420" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/us-tax-id-number",
  sprache: "en",
  schwester: "/business/wissen/us-steuernummer",
  art: "wissen",
  seo: {
    titel: "US tax ID number (TIN): EIN, ITIN or SSN? — FIAON Global",
    // E-530 Korb A Teil 2 (25.11.2026): description from the overall review (appendix 5.1.4); the title keeps “(TIN)”.
    beschreibung: "Which US tax ID do you need: an EIN for the company, an ITIN for yourself or an SSN? Four questions, the matching application and the official routes.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 60",
  auge: "Knowledge · US tax numbers",
  h1: "The US tax ID number.",
  h1b: "EIN, ITIN or SSN — which one you need.",
  lead: "The US tax ID number is what the IRS, the US tax authority, calls a Taxpayer Identification Number, or TIN. An American tax number or US taxpayer ID means the same. For founders it comes in three forms: the EIN for the company, the ITIN for individuals who cannot obtain a Social Security number, and the SSN itself. Which one fits depends on who holds the number and what it is for. The checker on this page leads to the right number and compares an EIN prefix with the official list.",
  ziffern: [
    { wert: "5 types", label: "of tax number are used by the IRS: SSN, EIN, ITIN, ATIN and PTIN" },
    { wert: "9 digits", label: "in an EIN, an ITIN and an SSN; the ITIN always begins with a 9" },
    { wert: "83 prefixes", label: "are listed by the IRS as valid EIN prefixes (IRS page as at 4 November 2026)" },
  ],
  blick: [
    ["Umbrella term", "The IRS Taxpayer Identification Number (TIN)"],
    ["For your company", "EIN, applied for on Form SS-4"],
    ["For you, without work authorisation", "ITIN on Form W-7, only with a tax purpose"],
    ["For you, with work authorisation", "SSN on Form SS-5 with the SSA"],
    ["Fee", "The IRS never charges a fee for an EIN"],
    ["Who decides", "The IRS on the EIN and the ITIN, the SSA on the SSN"],
  ],
  kurz: "Which US tax ID number you need depends on who holds it. Your US company needs an EIN, applied for on Form SS-4. For you personally: if you are authorised to work in the US, it is the SSN, applied for on Form SS-5 with the Social Security Administration (SSA). Otherwise it is the ITIN, applied for on Form W-7 and only with a tax purpose. Your company’s EIN does not require an ITIN: without an SSN or ITIN, line 7b of Form SS-4 reads “foreign” or “N/A”.",
  bloecke: [
    {
      typ: "text", id: "tin", h2: "US tax ID number: what the IRS means by a TIN",
      absaetze: [
        "There is no single US tax number for every purpose. The IRS speaks of the Taxpayer Identification Number (TIN), a number it uses to administer the tax laws. It recognises five types. The Social Security Number (SSN) is issued by the Social Security Administration (SSA). The IRS issues all the others itself: the Employer Identification Number (EIN), the Individual Taxpayer Identification Number (ITIN), the ATIN for pending adoptions and the PTIN for paid preparers of tax returns.",
        "A TIN is requested on tax returns, statements and other tax documents. The IRS gives as examples your own return and a claim to benefits under a double taxation treaty. It must also appear on a withholding certificate when the beneficial owner claims such benefits; on Forms W-8BEN and W-8BEN-E, the IRS instructions also accept the tax number of the country of residence for this. Income from marketable securities is the exception.",
        "For founders from Germany, Austria and Switzerland, three of these numbers matter. The EIN belongs to the company. The ITIN and the SSN belong to individuals, and no one holds both at the same time. The ATIN and the PTIN cover special cases and play no part in forming a company.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Which US tax ID number do I need? The checker",
      lead: "Four questions lead to the right number, the form and the route the IRS provides for your case. Under “Check the format of a number”, you compare an EIN prefix with the official list or check the structure of an ITIN or SSN. The result is an assessment; the authority decides.",
      rechner: "us-steuernummer",
      name: "US tax ID number checker: EIN, ITIN or SSN",
      beschreibung: "Works out the US tax ID number that fits your details (EIN, ITIN or SSN), the form and the route, and checks the format of an EIN prefix, an ITIN and an SSN.",
    },
    {
      typ: "tabelle", id: "vergleich", h2: "EIN, ITIN and SSN compared",
      lead: "The three numbers differ by holder, authority and requirement. The table follows the information published by the IRS and the SSA.",
      kopf: ["", "EIN", "ITIN", "SSN"],
      zeilen: [
        ["For whom", "Companies, sole proprietors, trusts and estates", "Individuals with a tax purpose who cannot obtain an SSN", "US citizens and those admitted for employment or permanent residence"],
        ["Issued by", "IRS", "IRS", "Social Security Administration (SSA)"],
        ["Form", "SS-4", "W-7, usually with a US tax return", "SS-5"],
        ["Format", "12-3456789; the first two digits are the prefix", "like an SSN, always beginning with 9", "NNN-NN-NNNN"],
        ["Requirement", "For US companies: formed with the state first; otherwise a US tax reason", "A federal tax purpose", "As a rule, work authorisation or permanent residence"],
        ["Routes", "Online, telephone (only without a principal place of business in the US), fax, post", "By post or in person, also through Acceptance Agents", "Application to the SSA"],
        ["Fee", "None at the IRS", "None at a Taxpayer Assistance Center; Acceptance Agents charge their own fees", "Form SS-5 by telephone or at an SSA office carries no fee, according to the IRS"],
        ["Work", "Says nothing about work authorisation", "An ITIN does not authorise work", "Follows work authorisation but does not create it"],
        ["Expiry", "—", "After three tax years without a return, on the following 31 December", "—"],
      ],
      fuss: [
        "Sources: IRS (Taxpayer Identification Numbers, Instructions for Form SS-4, ITIN, Instructions for Form W-7, How to renew an ITIN) and SSA (POMS); as at 25 November 2026.",
        "Anyone who can obtain an SSN does not apply for an ITIN. According to the instructions for Form W-7, you can obtain an SSN if you are a US citizen or have been admitted to the US for employment or permanent residence.",
      ],
    },
    {
      typ: "text", id: "ausland", h2: "Do you need a US tax number at all? Forms W-8BEN and W-8BEN-E",
      absaetze: [
        "Your tax number from Germany, Austria or Switzerland is not a US tax number. The IRS calls it a foreign TIN. On Form W-8BEN, the certificate of foreign status for US withholding, it has a line of its own: line 5 asks for an SSN or ITIN, line 6a for the tax number of your country of residence. For certain treaty benefits, the IRS instructions accept either the US number on line 5 or the foreign number on line 6. If you receive income from the US as an individual, such as royalties, you therefore do not necessarily need an ITIN for this form. It goes to the payer who requests it, not to the IRS.",
        "Companies use Form W-8BEN-E. There, too, the IRS instructions accept the tax number of the country of residence on line 9b for the treaty rate; an EIN on line 8 is required only without it. The details are in our article on that form.",
        "You do need a US tax number, by contrast, as soon as you must file a US tax return yourself, which calls for the ITIN, or as soon as your US company has been formed, which calls for the EIN. For certain income from actively traded securities, the IRS instructions require no tax number at all to claim the treaty rate.",
      ],
    },
    {
      typ: "text", id: "ein", h2: "EIN: your company’s tax number",
      absaetze: [
        "The EIN identifies a business, not an individual. The IRS assigns it to sole proprietors, corporations, partnerships, trusts, estates and other entities. Every LLC and every corporation needs one. For income tax purposes, an LLC with one member is attributed to its owner (a disregarded entity). Yet if it is wholly owned by a foreign person, it still files Form 5472 for every year with reportable transactions, in practice almost every year, in its own name and under its own EIN. On the application it ticks “Other” on line 9a and writes “Foreign-owned U.S. disregarded entity-Form 5472”.",
        "An LLC with several members is treated as a partnership unless it elects otherwise, and ticks “Partnership” on line 9a. A corporation ticks “Corporation” and enters the number of its return, usually Form 1120. Anyone electing another tax classification on Form 8832 states this on the application. You apply for the EIN only once the state has registered the company.",
        "The application names the responsible party, that is, the individual who ultimately owns or controls the company. If this person has neither an SSN nor an ITIN and cannot obtain one, line 7b reads “foreign” or “N/A”. Your company’s EIN therefore does not require an ITIN. How to complete the other lines of Form SS-4 is shown in our article “Get an EIN without an SSN”.",
        "A company outside the US, such as a German GmbH, may also need an EIN: for a US tax return, for employees in the US or for withholding on payments to non-residents. For Form W-8BEN-E, by contrast, it does not necessarily need an EIN: the tax number of its country of residence on line 9b is enough to claim the treaty rate. If it applies for the number only for such treaty benefits, it ticks “Other” on line 10 and writes, for example, “For W-8BEN Purposes Only”. Lines 11 to 17 then read “N/A”. If a filing obligation arises later, the company keeps using the same EIN.",
      ],
    },
    {
      typ: "tabelle", id: "wege", h2: "Applying for a US tax ID number: form and route for each number",
      lead: "Each of the three numbers has its own form and its own route. For the EIN and the ITIN there is a separate article with all the details; the checker above shows the fax numbers and addresses for your case.",
      kopf: ["Number", "Form", "Submitting", "In detail"],
      zeilen: [
        ["EIN", "Form SS-4", "Online only for US companies with their principal place of business in the US and an SSN or ITIN of the responsible party; otherwise by fax or post, and by telephone without a principal place of business in the US", "Article “Get an EIN without an SSN”"],
        ["ITIN", "Form W-7 with a tax return or evidence of the exception", "By post to the IRS in Austin, in person at a Taxpayer Assistance Center (US only) or through an Acceptance Agent", "Article “Apply for an ITIN from Germany”"],
        ["SSN", "Form SS-5", "With the SSA, with evidence of identity, age and immigration status", "Section on the SSN on this page"],
      ],
      fuss: [
        "Based on the Instructions for Form SS-4 (December 2025 revision), the IRS pages on the EIN and the ITIN and the instructions for Form W-7; as at 25 November 2026. This table gives no processing time; that is set by the authority.",
        "Use only one route to an EIN for each company; the IRS issues one EIN per responsible party per day. The IRS never charges a fee for an EIN.",
      ],
    },
    {
      typ: "text", id: "itin", h2: "ITIN: your personal tax number without an SSN",
      absaetze: [
        "The IRS issues the ITIN to individuals who need a US tax number for federal tax purposes but cannot obtain an SSN. You have such a purpose if you are required to file a US tax return, claim a refund on a return, can be claimed as a spouse or dependant for an allowable benefit, or must give a tax number for another federal tax purpose. Anyone with US work authorisation or a green card does not need an ITIN; they can obtain an SSN.",
        "A common case among founders: you are a member of an LLC with several members that conducts business in the US. You then generally file a US return yourself and need an ITIN for it. The sole member of an LLC, by contrast, does not need one for the company’s EIN.",
        "You apply on Form W-7, as a rule together with the tax return, such as Form 1040-NR. Without a return, it is possible only if one of the exceptions in the instructions for Form W-7 applies. The passport is the only document that is sufficient on its own, for certain dependants only with a US date of entry. You can submit by post, in person at a Taxpayer Assistance Center in the US at no fee, or through an Acceptance Agent, also abroad; Acceptance Agents charge their own fees. How to complete Form W-7 step by step is shown in our article “Apply for an ITIN from Germany”.",
        "The ITIN serves tax purposes only. It does not authorise work, does not change immigration status and is not identification outside the federal tax system. If it is not used on a federal tax return for three consecutive tax years, it expires on the following 31 December. You can renew it on Form W-7 as soon as it is to appear on a return again. Information returns filed by others, such as Form 1099, may still show an expired ITIN.",
      ],
    },
    {
      typ: "text", id: "ssn", h2: "SSN: the number that comes with work authorisation",
      absaetze: [
        "The SSN is issued by the Social Security Administration (SSA), not by the IRS. You apply on Form SS-5 and provide evidence of identity, age and your immigration status. The SSA generally assigns an SSN to a non-citizen only with work authorisation; whether work authorisation exists is decided by the Department of Homeland Security (DHS). Without it, the SSA assigns an SSN only where a federal or state law requires one for a public benefit to which the person is already entitled.",
        "Under these rules, an account application or a card application is not a reason for an SSN. For founders who live in Europe and manage the company from there, the SSN is therefore rarely the number that fits.",
        "Anyone who obtains an SSN after holding an ITIN stops using the ITIN and tells the IRS the SSN. The IRS then combines all records under the SSN. While an SSN application is pending, do not apply for an ITIN. If the SSA refuses, enclose its letter of denial with the application on Form W-7.",
      ],
    },
    {
      typ: "tabelle", id: "format", h2: "Structure of the US tax ID number: the IRS list of EIN prefixes",
      lead: "The first two digits of an EIN show which IRS campus assigned the number or whether it was applied for online. The IRS publishes a list for this. A prefix that is missing from it is, according to that list, not a valid EIN prefix.",
      kopf: ["IRS campus or location", "Valid prefixes"],
      zeilen: VORWAHLEN.map((v) => [v.ort.en, v.liste.map(zwei).join(", ")]),
      fuss: [
        "Source: IRS, “How EINs are assigned and valid EIN prefixes”, page as at 4 November 2026. Not on the list: 00, 07, 08, 09, 17, 18, 19, 28, 29, 49, 69, 70, 78, 79, 89, 96 and 97.",
        "An ITIN and an SSN have nine digits in the format NNN-NN-NNNN. The ITIN always begins with a 9. Under the SSA’s rules, an SSN never begins with 000, 666 or 900 to 999, never has 00 in the middle and never ends in 0000.",
      ],
    },
    {
      typ: "text", id: "pruefen", h2: "How to check an EIN: what the format shows",
      absaetze: [
        "A valid prefix only shows that the number is structured like an EIN. It does not say whether the IRS has assigned it or to which company it belongs. For your own EIN, the IRS names three confirmations: an entity transcript, the digital CP 575 notice in the Business Tax Account or, on request by telephone, Letter 147C.",
        "A number beginning with 9 is not an SSN. If it appears in an individual’s SSN or ITIN field, it is an ITIN or a typing error; in the format NN-NNNNNNN it may also be a sole proprietor’s EIN, because an EIN can begin with 9: the IRS lists the prefixes 90 to 95, 98 and 99 as valid.",
        "You obtain a contracting party’s EIN from the party itself: US persons give their tax number on Form W-9 when a payer has to file an information return with the IRS. The IRS checks whether name and number match through its TIN Matching service. It is open only to payers and their authorised agents who file information returns such as Form 1099. The format check above does not replace this match.",
        "On the forms of your US contracting parties, the company gives its EIN and you personally give your SSN or ITIN. Never use the EIN in place of your personal number; the instructions for Form SS-4 say so expressly.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        `${GRUENDUNG.satz} ${UNTERLAGEN.satz}`,
        "We clarify with you which number your case needs before the first application. We present Form SS-4 to you ready for your signature.",
      ],
      punkte: [
        `${TEIL.ihrTeil}: ${UNTERLAGEN.ihrTeil}`,
        `${TEIL.bedingung}: ${satz("S3", "en")}`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "The IRS decides on the EIN and the ITIN, the Social Security Administration on the SSN, and the Department of Homeland Security on work authorisation. The checker on this page gives an assessment based on your details, not a commitment.",
        "The format check does not confirm any number. Only the IRS can confirm whether an EIN has been assigned and to whom it belongs.",
        "The IRS charges no fee for an EIN. Costs arise only if you engage a service provider to apply.",
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
        satz("S10", "en"),
        satz("S8", "en"),
        "Information as at 25 November 2026. Forms, numbers and addresses of the authorities may change. This page explains the fundamentals and does not replace a tax or legal review of your case; discuss tax questions with your tax adviser.",
      ],
    },
  ],
  fragen: [
    { f: "What is a US tax ID number?", a: "The IRS umbrella term is Taxpayer Identification Number (TIN). There are five types: SSN, EIN, ITIN, ATIN and PTIN. The Social Security Administration issues the SSN; the IRS issues all the others. For founders, what matters is the company’s EIN and, depending on the case, the individual’s ITIN or SSN." },
    { f: "Which US tax ID number does my LLC need?", a: "The EIN. Every LLC needs one, including an LLC with a single foreign member: it files Form 5472 for every year with reportable transactions in its own name and under its own EIN. You apply for the EIN on Form SS-4 once the state has registered the LLC." },
    { f: "Is an EIN the same as a TIN?", a: "The EIN is one of five types of TIN, namely the number for businesses. The IRS also calls it a federal tax identification number. Individuals use their SSN or ITIN instead of an EIN; the EIN must never replace them." },
    { f: "Can you have an ITIN and an SSN at the same time?", a: "No. Anyone who can obtain an SSN does not apply for an ITIN. If you later receive an SSN, stop using the ITIN and tell the IRS your SSN. The IRS then combines your records under the SSN." },
    { f: "How can I tell whether an EIN is valid?", a: "Only partly from the format. The first two digits must appear on the IRS list of valid EIN prefixes; 07 or 96, for example, do not. Only the IRS can confirm whether the number has been assigned and to whom, for your own EIN for example with Letter 147C." },
    { f: "How can I find out a US company’s EIN?", a: "From the contracting party itself: US persons give their tax number on Form W-9. The IRS checks whether name and number match through its TIN Matching service, which is open only to payers who file information returns such as Form 1099. The prefix only shows whether the format fits." },
    { f: "Is my German tax ID a US tax number?", a: "No. It is a foreign tax number (foreign TIN). On Form W-8BEN it has its own line, 6a; the US number belongs on line 5. For certain treaty benefits, the IRS instructions accept one or the other." },
    { f: "Do I need an ITIN for Form W-8BEN?", a: "Not necessarily. For certain treaty benefits, the IRS instructions accept the tax number of your country of residence on line 6a instead of an SSN or ITIN on line 5. You need an ITIN if you must file a US tax return; you then apply on Form W-7." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/applying-for-an-ein", "/en/business/knowledge/applying-for-an-itin", "/en/business/ein-itin", "/en/business/knowledge/w-8ben-e-form"],
  quellen: [
    ...WERKZEUG.quellen,
    QUELLEN.einAntrag,
    QUELLEN.llc,
    QUELLEN.arbeit,
  ],
};
