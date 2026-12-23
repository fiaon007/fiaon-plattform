// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — EXTENSION OF THE PAGES CLOSE TO PAGE ONE (23.12.2026, E-629)
// English sister of ../../e629/ausbau.ts: same blocks, same order, same ids. British English, figures from fakten-en.ts.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock, GlobalQuelle } from "../../typen";
import { STAAT_EN, MARKT_EN } from "../../fakten-en";

type Frage = { f: string; a: string };
const FL = STAAT_EN.florida; const DE = STAAT_EN.delaware; const WY = STAAT_EN.wyoming;

export const QUELLE_CFR7701_EN: GlobalQuelle = { titel: "26 CFR § 301.7701-2 — Classification of foreign legal forms", url: "https://www.law.cornell.edu/cfr/text/26/301.7701-2" };

// ── Die beiden PDF-Checklisten als Baustein (eine Quelle, mehrere Seiten) ─────
export const CHECKLISTE_GRUENDUNG_EN: GlobalBlock = { typ: "checkliste", id: "checkliste", h2: "Checklist to take away: US formation 2027", lead: "All steps, documents and deadlines on two pages, to print and tick off.", welche: "us-gruendung" };
export const CHECKLISTE_5472_EN: GlobalBlock = { typ: "checkliste", id: "sammelliste", h2: "Information list to take away: Form 5472", lead: "What to keep over the year, on two pages with fields to fill in.", welche: "form-5472" };

// ── /en/business/us-company-formation ───────────────────────────────────────
export const GRUENDUNG_BLOECKE_EN: GlobalBlock[] = [
  {
    typ: "tabelle", id: "staatenvergleich", h2: "Choosing the state: Delaware, Florida, Wyoming",
    lead: "A US company is always formed in one state. That state sets the fees, the deadlines and the processing time.",
    kopf: ["", "Delaware", "Florida", "Wyoming"],
    zeilen: [
      ["State formation fee", DE.gruendung, FL.gruendung, WY.gruendung],
      ["Payable to the state each year", `${DE.jahr}, ${DE.jahrName}`, `${FL.jahr}, ${FL.jahrName}`, `${WY.jahr}, annual report`],
      ["Deadline", DE.jahrFrist, "1 January to 1 May", WY.jahrFrist],
      ["Registration", "with express service, usually one or two business days", "often around two weeks (as at October 2026)", "often on the same day, otherwise around three business days (as at October 2026)"],
      ["Suitable for", "shareholdings, investors, contracts with large US partners", "customers, projects and appointments in Florida", "a lean company with low recurring state fees"],
    ],
    fuss: ["If you have an office, a warehouse or employees in another state, the company is registered there as well."],
  },
  {
    typ: "karten", id: "vertiefen", h2: "All states and costs in detail", spalten: 3,
    karten: [
      { tag: "All states", titel: "Pros and cons by state", text: "Map, fees, taxes and deadlines for every state and the capital.", pfad: "/en/business/us-states" },
      { tag: "Decision", titel: "Choosing a state", text: "Which questions settle the choice, and when a second state is added.", pfad: "/en/business/knowledge/choosing-a-state" },
      { tag: "Guide", titel: "Forming an LLC yourself", text: "The route step by step, with forms and official offices.", pfad: "/en/business/knowledge/form-a-us-llc" },
    ],
  },
  {
    typ: "tabelle", id: "drei-jahre", h2: "What a company in the US costs over three years",
    lead: "The table shows third-party costs only: state, registered agent and US accountant. Our own fee is stated at the top of this page.",
    kopf: ["Item", "Year 1", "Year 2", "Year 3"],
    zeilen: [
      ["Delaware, state fees", DE.gruendung, DE.jahr, DE.jahr],
      ["Florida, state fees", FL.gruendung, FL.jahr, FL.jahr],
      ["Wyoming, state fees", WY.gruendung, WY.jahr, WY.jahr],
      ["Registered agent", MARKT_EN.agent.replace(" a year", ""), MARKT_EN.agent.replace(" a year", ""), MARKT_EN.agent.replace(" a year", "")],
      ["US accountant for Form 5472", "from the following year", MARKT_EN.cpa5472.replace(" a year", ""), MARKT_EN.cpa5472.replace(" a year", "")],
      ["Tax number (EIN)", "no IRS fee", "not applicable", "not applicable"],
    ],
    fuss: [
      "State fees according to the official fee schedules. Registered agent and US accountant are customary market ranges, not official figures.",
      "With FIAON Global, the state fee, the registered agent and the first annual US filing are included in the first year.",
    ],
  },
  CHECKLISTE_GRUENDUNG_EN,
  {
    typ: "text", id: "us-gmbh", h2: "A “US GmbH”: what the term means",
    absaetze: [
      "There is no German GmbH in the United States. Anyone looking for a “US GmbH” or an “American GmbH” usually means the LLC. It, too, is liable only with its own assets. It requires neither minimum capital nor an appointment with a notary.",
      "The company name therefore carries “LLC” and not “GmbH”. The operating agreement takes the place of the articles of association, and a certificate from the state takes the place of the commercial register extract; depending on the state it is called a certificate of good standing or a certificate of status. Management lies with a manager or with the shareholders themselves, the members.",
    ],
  },
];

export const GRUENDUNG_FRAGEN_EN: Frage[] = [
  { f: "How much capital do I need to start a company in the US?", a: `The LLC requires no minimum capital. On formation, ${WY.gruendung} (Wyoming), ${DE.gruendung} (Delaware) or ${FL.gruendung} (Florida) goes to the state. Every further year, the state charges ${WY.jahr} (Wyoming), ${DE.jahr} (Delaware) or ${FL.jahr} (Florida). The registered agent and a US accountant are added.` },
  { f: "What is a US GmbH?", a: "The term is used informally for the LLC. A GmbH under German law cannot be formed in the United States. The LLC likewise limits liability to the assets of the company, but needs neither a notary nor minimum capital." },
  { f: "Do I need a visa to start a company in the US?", a: "Not for the formation. Anyone who wants to work in the United States for their own company needs a status that allows it, for example the E-2 visa. The company alone gives no right of residence." },
];

// ── /en/business/knowledge/applying-for-an-itin ─────────────────────────────
export const ITIN_BLOECKE_EN: GlobalBlock[] = [
  {
    typ: "tabelle", id: "form-w7", h2: "Form W-7 line by line",
    lead: "The form has one page. The most important fields according to the IRS instructions:",
    kopf: ["Field", "What goes in"],
    zeilen: [
      ["Application type", "New application or renewal. For a renewal, the previous ITIN and the name used at the time go in line 6f."],
      ["Reason a to h", "At least one box. “b” is for foreign persons filing a US tax return, “h” for an exception with its exact designation, such as “Exception 1a-Partnership Income”."],
      ["Line 1a", "The name exactly as in the passport and as it will appear on the US tax return"],
      ["Line 2", "The mailing address. The notice and your originals are returned there."],
      ["Line 3", "The residential address abroad, even if it is the same as line 2"],
      ["Line 4", "The date of birth as month, day, year, together with the place of birth"],
      ["Lines 6a and 6b", "Citizenship written out in full and the tax number of your country of residence"],
      ["Line 6d", "Passport with number, issuing country, expiry date and date of entry. Without any previous entry, write “Never entered the United States”."],
      ["Signature", "Original, by the applicant in person"],
    ],
    fuss: ["No field stays empty: whatever does not apply is marked “N/A”."],
  },
  {
    typ: "tabelle", id: "ausnahmen", h2: "The five exceptions: an ITIN without a tax return",
    lead: "If an exception applies, you may submit the application at any time and without a US tax return. The withholding or reporting must fall in the current tax year.",
    kopf: ["Exception", "For whom", "Evidence for the application"],
    zeilen: [
      ["1 · Passive income", "Partners in a partnership with US income; recipients of rent, royalties, dividends or pensions", "Extract of the partnership or LLC agreement with the EIN and your name, or a letter from the withholding agent"],
      ["2 · Other income", "Fees and wages with a treaty benefit, scholarships, gambling winnings", "Letter or contract from the payer; with a treaty benefit, also Form 8233 or W-8BEN"],
      ["3 · Mortgage", "Owners of US property with a mortgage loan", "Contract of sale or comparable evidence of the loan"],
      ["4 · Sale of US property", "Seller and buyer where a foreign person sells and tax is withheld", "Form 8288, 8288-A or 8288-B and the sales contract or settlement statement"],
      ["5 · T.D. 9363", "Representatives of a foreign corporation with an electronic filing duty", "Letter from the employer on company letterhead"],
    ],
    fuss: ["Based on the IRS instructions for Form W-7. A US accountant checks which exception applies before the application."],
  },
  {
    typ: "text", id: "aus-deutschland", h2: "Applying for an ITIN from abroad: where the application goes",
    absaetze: [
      "You do not have to travel to the United States for the application. Form W-7 goes by post with all attachments to: Internal Revenue Service, ITIN Operation, P.O. Box 149342, Austin, TX 78714-9342. For courier services the IRS gives a separate address: ITIN Operation, Mail Stop 6090-AUSC, 3651 S. Interregional, Hwy 35, Austin, TX 78741-0000.",
      "The certified copy of the passport comes from the authority that issued it and carries that authority’s stamp. According to the IRS, an embassy or consulate may also provide such a copy; the service differs by country. Certifying acceptance agents also work outside the United States.",
      "Anyone travelling to the United States anyway can have the passport verified at selected IRS offices, the Taxpayer Assistance Centers. The appointment is arranged by telephone in advance, and the passport is returned immediately.",
    ],
    nach: "You can request an extension of time to file the tax return without an ITIN.",
  },
];

export const ITIN_FRAGEN_EN: Frage[] = [
  { f: "Where do I apply for an ITIN from abroad?", a: "By post at the ITIN office of the IRS in Austin, Texas, or through a certifying acceptance agent who verifies your passport and submits the application. A trip to the United States is not necessary." },
  { f: "Which documents belong to an ITIN application?", a: "Form W-7 with an original signature, the US tax return or evidence of an exception, and the passport as an original or as a copy from the issuing authority. The passport alone is sufficient as evidence of identity and citizenship." },
  { f: "What is the difference between an ITIN and an EIN?", a: "The ITIN belongs to a person, the EIN to a company. An LLC needs an EIN; its shareholder needs an ITIN only with a tax reason of their own." },
];

// ── /en/business/knowledge/llc-vs-gmbh ──────────────────────────────────────
export const LLC_GMBH_BLOECKE_EN: GlobalBlock[] = [
  {
    typ: "tabelle", id: "entsprechungen", h2: "German and American legal forms",
    lead: "No legal form has an exact counterpart in the other country. These come closest to each other:",
    kopf: ["Germany", "US", "Main difference"],
    zeilen: [
      ["GmbH", "LLC", "LLC without a notary or minimum capital, agreement freely structured"],
      ["UG (a small GmbH)", "LLC", "LLC without a duty to build a reserve"],
      ["AG", "Corporation", "corporation without statutory minimum capital, run by a board of directors"],
      ["KG", "Limited partnership (LP)", "both with at least one fully liable partner"],
      ["OHG", "General partnership", "both with personal liability of every partner"],
      ["Einzelunternehmen", "Sole proprietorship", "both without a legal personality of their own"],
    ],
  },
  {
    typ: "text", id: "einordnung-usa", h2: "How the US classifies a German GmbH",
    absaetze: [
      "For US tax, the name of the legal form does not count. The US regulation keeps a list of foreign forms that are always treated as corporations. For Germany it names only the Aktiengesellschaft. The GmbH is not on it.",
      "A GmbH can therefore choose on Form 8832 how the United States treats it: as a corporation or as a pass-through entity. Without a choice, a GmbH in which no shareholder is personally liable is treated as a corporation. The choice takes effect only in the United States; in Germany the GmbH remains a corporate entity.",
      "Conversely, the German tax office classifies an LLC by comparison with German legal forms (Typenvergleich), as a partnership or as a corporate entity depending on its agreement. The two countries can reach different results. This question belongs with a tax adviser before formation.",
    ],
  },
  {
    typ: "fuerwider", id: "abwaegung", h2: "An LLC for the US business: pros and cons",
    lead: "From the point of view of a business that already runs a GmbH:",
    plus: { titel: "Pros", punkte: [
      "Registration without a notary and without minimum capital",
      "Liability of the US business kept apart from the business in Germany",
      "US customers and platforms have a contracting party on site",
      "Operating agreement can be amended without notarisation",
    ] },
    minus: { titel: "Cons", punkte: [
      "Annual filing with the IRS on Form 5472, even without revenue",
      "Recurring costs for the state, the registered agent and a US accountant",
      "Additional report in Germany under section 138 AO",
      "Tax classification to be settled in two countries",
    ] },
  },
];

export const LLC_GMBH_FRAGEN_EN: Frage[] = [
  { f: "What is the US equivalent of a GmbH?", a: "The LLC comes closest to it. Both limit liability to the assets of the company, and both have members rather than stockholders. The LLC is formed without a notary and without minimum capital." },
  { f: "Is a GmbH a corporation in the US?", a: "For tax purposes generally yes, unless it chooses otherwise. On Form 8832 a GmbH can elect to be treated by the United States as a pass-through entity. The Aktiengesellschaft does not have this choice." },
  { f: "Can a GmbH sell in the US without a US company?", a: "Yes, a GmbH can also sell across the border. The GmbH itself is then liable under its US contracts. A warehouse, an office or employees in the United States create tax and reporting duties there; a branch or an LLC then comes into consideration." },
];

// ── /en/business/florida ────────────────────────────────────────────────────
export const FLORIDA_BLOECKE_EN: GlobalBlock[] = [
  {
    typ: "etappen", id: "schritte", h2: "Forming a Florida LLC: the six steps",
    lead: "The responsible office is the Division of Corporations. Its public register is called Sunbiz.",
    etappen: [
      { titel: "Check the name", text: "The name must be distinguishable from every name in the register and carry “LLC”, “L.L.C.” or “Limited Liability Company”." },
      { titel: "Name a registered agent", text: "The registered agent has a street address in Florida and accepts the role in writing. A post office box is not sufficient." },
      { titel: "File the Articles of Organization", text: `The form states the name, principal office, mailing address and registered agent. The fee is ${FL.gruendung}.` },
      { titel: "Sign the operating agreement", text: "The agreement stays with the company; it is not filed. Institutions often ask for it." },
      { titel: "Apply for the EIN", text: "You apply for the company’s tax number at the IRS with Form SS-4 once the company is registered." },
      { titel: "Note the annual report", text: `The first annual report is due in the year after formation, between 1 January and 1 May. It costs ${FL.jahr}.` },
    ],
  },
  {
    typ: "tabelle", id: "delaware-oder-florida", h2: "Delaware or Florida: a direct comparison",
    lead: "Both states are popular with founders from Europe. They serve different purposes.",
    kopf: ["Criterion", "Florida", "Delaware"],
    zeilen: [
      ["Formation fee", FL.gruendung, DE.gruendung],
      ["Payable to the state each year", FL.jahr, DE.jahr],
      ["Annual report of an LLC", "yes, with the name and address of a person in charge", "no, only the flat annual tax"],
      ["Registration", "often around two weeks (as at October 2026), no express service", "with express service, usually one or two business days"],
      ["Local business", "suitable if customers, office or warehouse are in Florida", "additional registration in Florida required"],
      ["Investors", "possible, less often requested", "the state American investors are used to"],
    ],
    fuss: ["A Delaware LLC with an office or warehouse in Florida is registered there as well and pays in both states."],
  },
];

export const FLORIDA_FRAGEN_EN: Frage[] = [
  { f: "Delaware or Florida — which is the better fit?", a: "Florida fits if your business takes place there. Delaware fits if American investors are to come in or the company holds shareholdings. Anyone who operates in Florida and forms in Delaware registers twice." },
  { f: "Can I form a Florida LLC online?", a: "Yes. The Division of Corporations accepts the Articles of Organization online. A trip to Florida is not necessary for this." },
];

// ── /en/business/knowledge/reinstate-or-dissolve-us-llc ─────────────────────
export const AUFLOESEN_BLOECKE_EN: GlobalBlock[] = [
  {
    typ: "tabelle", id: "kosten", h2: "Dissolving an LLC: what it costs",
    lead: "The state fee is joined by the years still open and the final return to the IRS.",
    kopf: ["Item", "Florida", "Wyoming", "Delaware"],
    zeilen: [
      ["Dissolution at the state", "$25", "$60", "$220"],
      ["Outstanding annual fees", `${FL.jahr} per open year, plus $400 if late`, `${WY.jahr} per open year`, `${DE.jahr} per open year, plus $200 and interest if late`],
      ["Current year", "no pro rata amount", "no pro rata amount", "the full annual tax falls due on cancellation"],
      ["Final return with Form 5472", MARKT_EN.cpa5472.replace(" a year", ""), MARKT_EN.cpa5472.replace(" a year", ""), MARKT_EN.cpa5472.replace(" a year", "")],
      ["Closing the EIN account", "no fee, by letter", "no fee, by letter", "no fee, by letter"],
    ],
    fuss: ["State fees according to statute and fee schedule. The amount for the final return is a customary market range per tax year."],
  },
  {
    typ: "fuerwider", id: "behalten-oder-aufloesen", h2: "Keep the LLC or dissolve it: weighing it up",
    plus: { titel: "Reasons to keep it", punkte: [
      "An account, a merchant account or contracts run in the name of the LLC",
      "Business in the United States is planned for the foreseeable future",
      "The company has a payment record that you continue to use",
      "All filings with the state and the IRS are current",
    ] },
    minus: { titel: "Reasons to dissolve it", punkte: [
      "No business for more than a year and no plan for any",
      "Recurring costs without anything in return",
      "Form 5472 remains a duty every year, even without revenue",
      "The state has already dissolved the LLC of its own accord",
    ] },
  },
];

export const AUFLOESEN_FRAGEN_EN: Frage[] = [
  { f: "Can I dissolve my LLC from abroad?", a: "Yes. The documents go to the state and to the IRS; a trip to the United States is not necessary. Keep a mailing address until the IRS has closed the EIN account." },
  { f: "What happens if I simply stop running my LLC?", a: "After some time the state dissolves it of its own accord. The filings with the IRS remain open all the same, and for every missing Form 5472 the IRS can assess $25,000. An orderly dissolution ends the duties towards the state and the IRS." },
];
