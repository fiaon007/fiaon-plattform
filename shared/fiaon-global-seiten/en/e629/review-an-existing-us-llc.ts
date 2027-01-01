// ═══════════════════════════════════════════════════════════════════════════
// GUIDE FG · 74 — “REVIEW AN EXISTING US LLC” (E-629, 23.12.2026)
// Englische Schwester von e629/bestehende-llc-pruefen.ts: gleicher Aufbau, gleiche Zahlen, gleiche Quellen, neu
// geschrieben in britischem Englisch. Herkunft der Belege und Abgrenzung stehen im deutschen Kopf.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { beleg, satz, weitererSatz } from "../../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../../ein-produkt";
import { QUELLEN_WISSEN_EN as Q, QUELLEN_STAATEN_EN, STAAT_EN, IRS_EN } from "../../fakten-en";

const S = "2026-12-23";
const P = EIN_PRODUKT.en;
/** The personal route for an existing company (language guide 2.6) — fixed wording. */
const UNTERLAGEN_ZUERST = weitererSatz("UNTERLAGEN-ZUERST", "en");
const FL = STAAT_EN.florida;
const WY = STAAT_EN.wyoming;
const DL = STAAT_EN.delaware;
/** Erster Buchstabe groß — für Tabellenzellen, die mit einem Wert aus fakten-en.ts beginnen. */
const gross = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Quellen dieses Beitrags mit englischen Titeln — dieselben Adressen wie im Deutschen (geprüft am 23.12.2026). */
const QUELLEN: Record<string, GlobalQuelle> = {
  transcript: { titel: "IRS — Get a business tax transcript", url: "https://www.irs.gov/businesses/get-a-business-tax-transcript" },
  verantwortlich: { titel: "IRS — Responsible parties and nominees", url: "https://www.irs.gov/businesses/small-businesses-self-employed/responsible-parties-and-nominees" },
  deAnteile: { titel: "Delaware Code, Title 6, Chapter 18, Subchapter VII — assignment of LLC interests", url: "https://delcode.delaware.gov/title6/c018/sc07/index.html" },
  fl0211: { titel: "Florida Statutes 2026, § 605.0211 — certificate of status", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0211" },
  doj: { titel: "US Department of Justice — Senate statement on shell companies (18 June 2009)", url: "https://www.justice.gov/file/235871/dl" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/review-an-existing-us-llc",
  sprache: "en",
  schwester: "/business/wissen/bestehende-llc-pruefen",
  art: "wissen",
  seo: {
    titel: "Review an existing US LLC before you buy — FIAON Global",
    beschreibung: "Review an existing US LLC: state register, registered agent, proof of EIN, Form 5472, change of owner and shelf companies, set out in eight steps.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 74",
  auge: "Knowledge · Existing LLC",
  h1: "Review an existing US LLC.",
  h1b: "And then take it over.",
  lead: "This page is for owners of a US LLC and for buyers who wish to take over an existing one. Both need the same review: what does the register show, what is outstanding with the US tax authority IRS, and who owns the company? You will read which document answers which question, and when a new formation is the more obvious route.",
  ziffern: [
    { wert: "$25,000", label: "may be imposed by the IRS for each missing Form 5472" },
    { wert: "8 documents", label: "show existence, tax position and ownership" },
    { wert: "14 August 2026", label: "start of the permanent BOI exemption for companies formed in the US" },
  ],
  blick: [
    ["Register", "Status, annual report or annual tax, and registered agent with the state"],
    ["Proof of EIN", "CP 575, Letter 147C or entity transcript from the IRS"],
    ["Outstanding filings", "Form 5472 with a pro forma Form 1120, year by year"],
    ["Ownership", "Operating agreement and assignment, not the register"],
    ["BOI reporting", "No longer applies to companies formed in the United States"],
    ["After the change", "New responsible party to the IRS on Form 8822-B within sixty days"],
    ["With FIAON Global", UNTERLAGEN_ZUERST],
  ],
  kurz: `You review an existing US LLC in three areas: with the state, with the IRS and as to ownership. The state shows whether the company is in good standing. Missing Forms 5472 are not visible there; the IRS may impose $25,000 for each form. When the owner changes, agreements, debts and missed filings remain with the company. The review therefore comes before the takeover.`,
  bloecke: [
    {
      typ: "tabelle", id: "status", h2: "Register status in three states",
      lead: "“Good standing” means that the company has met its obligations towards the state. “Delinquent” means in arrears; “dissolved” means closed by its owners or by the state. Each state uses its own terms and shows a different amount of detail. As at December 2026.",
      kopf: ["", "Delaware", "Florida", "Wyoming"],
      zeilen: [
        ["Where the status is shown", "The free search shows formation and registered agent, but no status. Only the certificate states it.", "Register search on sunbiz.org, with status", "Register search on wyobiz.wyo.gov, with status"],
        ["Terms used", "“Good standing”; lost while the annual tax is outstanding (§ 18-1107)", "“Active” or “Inactive”; “INACT/UA” means administratively dissolved", "“Active”; in arrears “Delinquent”; then “Inactive – Administratively Dissolved”"],
        ["Certificate", "Certificate of Good Standing: $50, long form $175", "Certificate of Status: $5", "Certificate of Good Standing: free of charge in electronic form"],
        ["Annual duty", `${gross(DL.jahrName)}: ${DL.jahr}; deadline: ${DL.jahrFrist}`, `${gross(FL.jahrName)}: ${FL.jahr}; deadline: ${FL.jahrFrist}`, `${gross(WY.jahrName)}: ${WY.jahr}; deadline: ${WY.jahrFrist}`],
        ["If late", gross(DL.jahrVerzug.replace("if late, ", "")), gross(FL.jahrVerzug), "Delinquent from the second day of the following month, dissolved sixty days after the due date"],
        ["Changing the registered agent", "$50", "$25", "$5"],
      ],
      fuss: [
        `Delaware: ${DL.jahrAlt}`,
        "The certificate of status in Florida states whether fees have been paid and the latest annual report has been filed (§ 605.0211).",
        "If the LLC has already been dissolved, the guide “Reinstate or dissolve a US LLC” applies.",
      ],
    },
    {
      typ: "tabelle", id: "unterlagen", h2: "Eight documents and what they prove",
      lead: "These documents show the condition of an LLC. If one of them is missing, that is a finding in itself and belongs on the list of open points.",
      kopf: ["Document", "What it proves", "What to look for"],
      zeilen: [
        ["Formation document", "Name, state and first registered agent", "The same spelling as in the register and at the IRS; later amendments"],
        ["Certificate from the state", "Existence and good standing on the date of issue", "Date of issue: an older certificate does not prove today’s position"],
        ["Operating agreement", "Members, interests, authority and rules on transfer", "All signatures; whether other members must consent to a sale"],
        ["CP 575, Letter 147C or entity transcript", "EIN, name and address held by the IRS", "The entity transcript also states whether the IRS records one or several members"],
        ["Form SS-4", "Details in the EIN application: activity and responsible party", "The IRS does not permit a nominee"],
        ["Form 5472 with Form 1120", "Report of transactions with the foreign owner, for each year", "Every year since formation, completed in full, with proof of dispatch"],
        ["Form 8821 and Form 2848", "Who receives information from the IRS or represents the LLC there", "Authorisations held by former service providers"],
        ["Account statements and agreements", "Current business, receivables and debts", "Change-of-owner clauses, personal liability, unpaid invoices"],
      ],
    },
    {
      typ: "text", id: "irs", h2: "Open points with the IRS",
      absaetze: [
        "The EIN is the company’s tax number; the first letter about it is called CP 575. If it is missing, the IRS names three routes: the entity transcript, a digital CP 575 in the business tax account, and Letter 147C, requested by telephone. A complete entity transcript also shows which returns the IRS expects from the company.",
        "If the LLC belongs solely to one foreign person, it reports its transactions with that person every year on Form 5472 with a pro forma Form 1120. According to the IRS instructions, this includes payments for the formation, acquisition and disposition of the company. A purchase may therefore be reportable as well.",
        "If the report or the records behind it are missing, the IRS states a penalty of $25,000. A substantially incomplete form counts as not filed. If the failure continues for more than ninety days after a notice from the IRS, a further $25,000 is added for each thirty days begun. The guide “Reinstate or dissolve a US LLC” explains how missing years are filed late.",
        "The tax account transcript shows whether something has been received. It lists the filing and processing of a return, payments, penalties and outstanding amounts. The company may request it free of charge, as may a person with a power of attorney. As a buyer, you ask the seller to present these transcripts.",
        "Beneficial ownership (BOI) reporting to the US authority FinCEN no longer applies to companies formed in the United States. A provisional exemption applied from 26 March 2025; since 14 August 2026 it has been permanent. Only companies under foreign law that have registered in a state must report. FinCEN warns of letters demanding a “Form 4022” or “Form 5102”: neither exists.",
      ],
    },
    {
      typ: "text", id: "inhaberwechsel", h2: "Change of owner: agreement and filings",
      absaetze: [
        "The register does not prove who owns an LLC. In Delaware, the formation document states only the name of the LLC and the registered agent (§ 18-201). Ownership follows from the operating agreement and from every assignment since formation. If a link in this chain is missing, it has to be supplied before the purchase.",
        "Acquiring an interest does not in itself make you a member. In Delaware, the operating agreement applies first; otherwise all members must consent. If the sole member voluntarily assigns all interests to one assignee, that person becomes a member (§ 18-704). In Florida and Wyoming too, a mere transfer gives a right to distributions only, not to management (§ 605.0502; W.S. § 17-29-502).",
        "After the change, the IRS has to be notified. If the responsible party changes, the company files Form 8822-B within sixty days. This means the individual who controls the company, not another company. If no confirmation arrives within sixty days, the IRS provides for a copy marked “Second Request”.",
        "Two further filings depend on the buyer. A foreign person who acquires at least 10 per cent of the voting rights triggers the BE-13 filing with the US statistics agency BEA. It is due within forty-five calendar days (15 CFR 801.7). Where the costs are $40 million or less, the short claim for exemption is sufficient. In Germany, you report the acquisition to the tax office under section 138 AO, together with your tax return.",
        "The tax classification may change as well. Unless it elects otherwise, an LLC with one member is disregarded for US tax purposes, while one with several members is a partnership. On the purchase of an interest in a partnership, the buyer may have to withhold 10 per cent of the amount realised (section 1446(f)). Whether a new EIN is needed also depends on the classification. A US certified public accountant (CPA) settles these points before you sign the purchase agreement.",
      ],
    },
    {
      typ: "text", id: "mantel", h2: "Shelf companies: buying a ready-made LLC",
      absaetze: [
        "A shelf company is a company that was formed in advance and has no business. What is sold is mainly its age. In 2009, the US Department of Justice told the Senate that such age is meant to lend credibility and credit that would not otherwise exist. The US authority FinCEN expects institutions to assess risks relating to shell companies and to monitor them on an ongoing basis.",
        "In law, a shelf company is not an empty shell. An LLC is a separate legal entity (6 Del. C. § 18-201), and its debts are its own (§ 18-303). The new owner takes over the company with everything that has arisen since formation. A purchase agreement may settle who bears this as between buyer and seller. Towards creditors and authorities, the company remains liable.",
      ],
      punkte: [
        "History: all former names, owners, accounts and agreements since formation, in writing from the seller.",
        "EIN: for whom it was requested, which activity the application states and which years have been reported.",
        "Indemnity: in the purchase agreement, the seller answers for the period before the handover.",
        "Purpose: a business reason for this particular company that goes beyond its age.",
      ],
    },
    {
      typ: "fuerwider", id: "vergleich", h2: "Take over or form anew",
      lead: "What matters is what depends on the existing company and what can be documented. A new formation does not settle missed duties of the old LLC; they remain open until they are met.",
      plus: {
        titel: "For a takeover",
        punkte: [
          "Agreements, merchant accounts or a trademark are in the company’s name and are to continue.",
          "Register, proof of EIN and filings are complete.",
          "The chain of owners is documented by operating agreement and assignments.",
          "Open points can be quantified before you sign.",
        ],
      },
      minus: {
        titel: "For a new formation",
        punkte: [
          "Filings are missing, and there are no records from which to complete them.",
          "Former owners, agreements or debts are not documented.",
          "The company never had any business; only its age is on sale.",
          `A new LLC costs ${DL.gruendung} with the state in Delaware, ${FL.gruendung} in Florida and ${WY.gruendung} in Wyoming.`,
        ],
      },
    },
    {
      typ: "etappen", id: "ablauf", h2: "Reviewing an existing LLC: eight steps",
      lead: "The first seven steps establish the position. Only the eighth changes anything. As a buyer, you complete all steps before signing.",
      etappen: [
        { titel: "Search the register", text: "Find the LLC in the register of its state. Record the name, number, date of formation, status, registered agent and latest annual filing, as far as the register shows them." },
        { titel: "Request a certificate", text: "Order a current certificate from the state. In Delaware, it is the proof of status, because the free search does not state it. If it is not issued, the reason is the next point to review." },
        { titel: "Compare the documents", text: "Compare the formation document, register and EIN letter word for word. Differences in name or address later lead to queries from institutions and authorities." },
        { titel: "Prove the EIN", text: "Produce CP 575 or Letter 147C, or request the entity transcript. Check which responsible party and which address have been reported to the IRS." },
        { titel: "List the filings by year", text: "For each year since formation, list what was due and what is documented: annual report or annual tax, Form 5472 with Form 1120 or, with several members, Form 1065." },
        { titel: "Prove ownership", text: "Arrange the operating agreement, resolutions and assignments by date. The result shows who owns the interests and who may represent the company." },
        { titel: "Review accounts and agreements", text: "List accounts, merchant accounts, agreements, insurance policies and receivables. Check which of them require consent or notice when the owner changes." },
        { titel: "Settle the route and switch", text: "It is now clear whether you take over, dissolve or form anew. A takeover is followed by the change of registered agent, Form 8822-B, new authorisations and a calendar of all deadlines." },
      ],
    },
    { typ: "paket", id: "mandat", h2: "Takeover or formation in one engagement", lead: `We take over an existing US company instead of forming a new one. ${UNTERLAGEN_ZUERST} We compare the register, formation document, EIN letter and operating agreement, file corrections with the state and redirect official correspondence. Your fee for the takeover is set out on your assessment page. For a new formation: ${P.karteLead}`, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "A certificate from the state says nothing about filings with the IRS. The two are reviewed separately.",
        `Missing Forms 5472 remain with the company after a change of owner; the penalty is ${IRS_EN.strafe5472}.`,
        "A lawyer reviews the purchase agreement, a US certified public accountant (CPA) the US tax consequences, and a tax adviser in your country of residence the consequences there.",
        beleg("eigentum", "en"),
        satz("S8", "en"),
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Related guides",
      lead: "Depending on the findings, these guides take you further.",
      eintraege: [
        { pfad: "/en/business/knowledge/reinstate-or-dissolve-us-llc", tag: "Dissolved or in arrears" },
        { pfad: "/en/business/knowledge/form-5472", tag: "Filing missing" },
        { pfad: "/en/business/knowledge/registered-agent-address", tag: "Change of agent" },
        { pfad: "/en/business/knowledge/llc-tax-returns", tag: "Tax return" },
      ],
    },
  ],
  fragen: [
    { f: "How do I check whether my US LLC is still active?", a: "Search for the LLC in the register of its state. Florida and Wyoming show the status there. In Delaware, the free search does not state it; there you order a Certificate of Good Standing for $50. In Wyoming, the certificate is free of charge in electronic form; in Florida, it costs $5 (as at December 2026)." },
    { f: "What does good standing mean for an LLC?", a: "“Good standing” means that the LLC has met its obligations towards the state, above all the annual report or annual tax. In Delaware, it loses this status once the annual tax is overdue and regains it on payment. The status says nothing about filings with the IRS." },
    { f: "I can no longer find the EIN letter — how do I prove the EIN?", a: "The IRS names three routes. You request the entity transcript, download a digital CP 575 in the business tax account, or ask for Letter 147C by telephone. The entity transcript also states whether the IRS records the LLC with one or several members. A new application for an EIN is not needed for this." },
    { f: "Who is liable if the LLC never filed Form 5472 in the past?", a: "The duty falls on the company, and it stays there after a sale. The IRS states a penalty of $25,000 for each missed form. A purchase agreement may oblige the seller to indemnify you; it changes nothing towards the IRS. A US certified public accountant (CPA) settles whether and how missing years are filed." },
    { f: "Do I still have to file a BOI report for an existing LLC?", a: "No, if the LLC was formed in the United States. FinCEN has permanently exempted domestic companies by a final rule, effective since 14 August 2026. Only companies under foreign law that have registered in a state must report. FinCEN charges no fee." },
    { f: "How do I report a new owner of the LLC?", a: "The transfer is recorded in a written assignment and in the amended operating agreement. If the responsible party changes, Form 8822-B goes to the IRS within sixty days. A foreign buyer also checks the BE-13 filing with the BEA; in Germany, section 138 AO applies as well. Accounts and registered agent are switched separately." },
    { f: "Is buying a shelf company worthwhile?", a: "Age alone is a weak reason. With the shelf company, you also take over debts, agreements and missed filings from the time before. A purchase is worth considering where the history is fully documented and there is a business reason for this particular company. A new LLC has no history." },
    { f: "Does FIAON Global take over an LLC formed by someone else?", a: `Yes. ${UNTERLAGEN_ZUERST} We compare the register, formation document, EIN letter and operating agreement. With your power of attorney, we file corrections and switch the registered agent and official correspondence. Outstanding tax filings rest with a US certified public accountant (CPA) from our partner network.` },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/applying-for-an-ein", "/en/business/knowledge/us-llc-german-resident", "/en/business/knowledge/us-llc-disadvantages", "/en/business/knowledge/checking-providers", "/en/business/knowledge/us-company-registers"],
  quellen: [
    Q.i5472,
    Q.ein,
    QUELLEN.transcript,
    QUELLEN.verantwortlich,
    Q.boiEnde,
    QUELLEN.deAnteile,
    QUELLEN_STAATEN_EN.delaware[0],
    QUELLEN.fl0211,
    QUELLEN_STAATEN_EN.wyoming[1],
    QUELLEN.doj,
  ],
};
