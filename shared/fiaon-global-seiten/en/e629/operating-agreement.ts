// ═══════════════════════════════════════════════════════════════════════════
// KNOWLEDGE FG · 72 — “OPERATING AGREEMENT” (E-629, 23.12.2026)
//
// Die englische Schwester von ../../e629/operating-agreement.ts — britisches Englisch, derselbe Aufbau, dieselben ids, dieselben
// Zahlen und dieselben Quellen in derselben Reihenfolge. Fundstellen und was bewusst fehlt: Kopf der deutschen Fassung.
// Der Vergleich mit der GmbH bleibt auch hier stehen: Die Leser kommen aus dem deutschsprachigen Raum.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { satz } from "../../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../../ein-produkt";
import { QUELLEN_WISSEN_EN as Q } from "../../fakten-en";

const S = "2026-12-23";
const P = EIN_PRODUKT.en;

/** Sources of this article — the same addresses as in the German version (opened on 23 December 2026). */
const QUELLEN: Record<string, GlobalQuelle> = {
  de: { titel: "Delaware Code, Title 6, Chapter 18 — Limited Liability Company Act", url: "https://delcode.delaware.gov/title6/c018/index.html" },
  fl: { titel: "Florida Statutes 2026, Chapter 605 — Limited Liability Companies", url: "https://www.flsenate.gov/Laws/Statutes/2026/Chapter605/All" },
  wy: { titel: "Wyoming Statutes, Title 17, Chapter 29 — Limited Liability Company Act", url: "https://wyoleg.gov/statutes/compress/title17.pdf" },
  ny: { titel: "New York Department of State — forming an LLC, with section 417 on the operating agreement", url: "https://dos.ny.gov/forming-limited-liability-company-new-york" },
  ca: { titel: "California Corporations Code § 17701.02 — definition of operating agreement", url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CORP&sectionNum=17701.02" },
  mo: { titel: "Missouri Revised Statutes § 347.081 — operating agreement", url: "https://revisor.mo.gov/main/OneSection.aspx?section=347.081" },
  me: { titel: "Maine Revised Statutes, Title 31, § 1531 — formation and LLC agreement", url: "https://legislature.maine.gov/statutes/31/title31sec1531.html" },
  bfh: { titel: "German Federal Fiscal Court — order of 18 May 2021, I B 75/20, classification of a US LLC, German text", url: "https://www.bundesfinanzhof.de/en/entscheidungen/entscheidungen-online/decision-detail/STRE202150148/" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/operating-agreement",
  sprache: "en",
  schwester: "/business/wissen/operating-agreement",
  art: "wissen",
  seo: {
    titel: "LLC operating agreement: rules and clauses — FIAON Global",
    beschreibung: "LLC operating agreement: where the law requires one, which clauses belong in it, what applies without it, and how to amend and store the document.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 72",
  auge: "Knowledge · Operating agreement",
  h1: "The operating agreement.",
  h1b: "The founding contract of your US LLC.",
  lead: "The operating agreement is the contract on which a US LLC runs. It settles who owns the company, who manages it, how profits are distributed and who continues it after a death. This page shows where the law requires an operating agreement, which clauses belong in it and what applies in Delaware, Florida and Wyoming if a provision is missing.",
  ziffern: [
    { wert: "7 states", label: "compared: requirement, form and statutory reference" },
    { wert: "12 clauses", label: "with content and typical gap" },
    { wert: "25%", label: "ownership: from this share, US institutions identify every owner" },
  ],
  blick: [
    ["What it is", "The contract of the LLC, even with only one member"],
    ["Must it be written?", "In New York; not in Delaware, Florida and Wyoming"],
    ["Filing", "None; the document stays with the company"],
    ["Notary", "Not required in Delaware, Florida and Wyoming"],
    ["Without a provision", "The state’s LLC act applies, and these acts differ"],
    ["Amendment", "Without a clause of its own, only with the consent of all members"],
    ["With FIAON Global", "Part of the formation documents we arrange"],
  ],
  kurz: "An operating agreement is the contract between an LLC and its members: it records ownership, management, distribution of profits and succession. It is not filed with the register. New York requires it in writing; Delaware, Florida and Wyoming do not. If a provision is missing there, the law of the state applies. In practice, even an LLC with one member needs the document because it shows who owns the company.",
  bloecke: [
    {
      typ: "text", id: "was", h2: "What an operating agreement covers",
      absaetze: [
        "The operating agreement governs the relationship of the members with each other and with their LLC. Delaware calls it a limited liability company agreement. In Delaware, Florida and Wyoming, a single member can also enter into a valid operating agreement.",
        "The formation document is a different one. It is called the certificate of formation in Delaware and the articles of organization in Florida and Wyoming, and it is filed with the state. Delaware only requires the name of the LLC and the registered agent with address. It does not say who owns the company. Only the operating agreement shows that.",
        "It also differs from the articles of association of a German GmbH. For the GmbH, the law requires a notary, minimum content and share capital (sections 2 and 3 GmbHG). An amendment needs three quarters of the votes cast and the notary again (section 53 GmbHG). The operating agreement does without these requirements. All the more depends on what the members write into it themselves.",
        "How long it needs to be depends on the number of members:",
      ],
      punkte: [
        "Single-member LLC: one member holds all interests. The document proves ownership and authority to sign and names a successor. It also shows that owner and company are separate persons.",
        "Multi-member LLC: several members share the LLC. Voting rights, distribution of profits, further contributions, exit and a way out of a deadlock are added.",
        "US tax: unless another choice is made, the single-member LLC is a disregarded entity and the multi-member LLC a partnership. The operating agreement should match this.",
      ],
    },
    {
      typ: "tabelle", id: "pflicht", h2: "Where an operating agreement is required",
      lead: "Every state has its own LLC act. FIAON Global forms companies in Delaware, Florida and Wyoming. The other four states show how much the rules differ.",
      kopf: ["State", "Does the law require it?", "Form", "Reference"],
      zeilen: [
        ["Delaware", "An agreement must exist: before, at or after filing", "Written, oral or implied", "6 Del. C. §§ 18-101, 18-201"],
        ["Florida", "No; without it the statute applies", "Written, oral or implied", "Fla. Stat. §§ 605.0102, 605.0105"],
        ["Wyoming", "No; without it the statute applies", "Written, oral or implied", "W.S. 17-29-102, 17-29-110"],
        ["New York", "Yes, no later than ninety days after the articles are filed", "Written only", "LLC Law § 417"],
        ["California", "No; but a written copy belongs to the records of the LLC", "Written, oral or implied", "Corp. Code §§ 17701.02, 17701.13"],
        ["Missouri", "Yes, the members adopt one", "Not specified there", "RSMo § 347.081"],
        ["Maine", "An agreement must exist: before, at or after filing", "Written, oral or implied", "31 M.R.S. §§ 1502, 1531"],
      ],
      fuss: [
        "New York: the statute names no consequence if the document is missing. It is not filed there either.",
        "Delaware and Maine: an implied agreement satisfies the statute. In a dispute, however, its content is hard to prove.",
      ],
    },
    {
      typ: "text", id: "wer", h2: "Who asks to see the operating agreement",
      absaetze: [
        "Even where the law does not require it in writing, several parties ask for the document. They want to know who owns the company and who signs for it.",
      ],
      punkte: [
        "US institutions when a business account is opened: they check that the company exists. They identify every owner from 25% and one person who controls the company (31 CFR 1020.220 and 1010.230).",
        "The US tax authority, the IRS: members of a multi-member LLC can use it to support their ITIN application. The extract shows the EIN of the LLC and the member’s interest (instructions for Form W-7).",
        "The US immigration authority and the consulate: for L-1 and E-2, it matters who owns the US company and who controls it.",
        "Tax offices in Germany: they examine whether the LLC resembles a corporation or a partnership. What counts is the law of the state and the actual agreement. In 2021 the Federal Fiscal Court evaluated the provisions of an operating agreement on management, liability, transfer, distributions and contributions for this purpose (I B 75/20).",
        "Buyers and new members: they read which consent a transfer requires.",
      ],
      nach: "The German classification does not follow US tax. A clause on transfer or distributions can therefore have tax consequences in Germany. Have the draft read by an independently licensed tax adviser before you sign.",
    },
    {
      typ: "tabelle", id: "klauseln", h2: "Operating agreement: clauses and typical gaps",
      lead: "These twelve points belong in a complete document. With a single member, voting and transfer can be kept shorter.",
      kopf: ["Clause", "What belongs in it", "Typical gap"],
      zeilen: [
        ["Company", "Name as in the register, state, date, purpose, registered agent", "The name differs from the register"],
        ["Members", "Name, address and percentage interest", "Interests are missing or do not total one hundred per cent"],
        ["Contributions", "Amount, date, cash or assets, further contributions", "Contribution and loan are not kept apart"],
        ["Management", "By the members or by named managers", "In Florida, the words “managing member” alone do not create management by managers"],
        ["Authority", "Who signs and when two signatures are needed", "No deputy for illness or travel"],
        ["Voting", "Weight of votes, majorities, unanimous decisions", "Two equal halves with no way out of a deadlock"],
        ["Profits", "Allocation, timing of distributions, reserves", "Allocation not stated; the statute then applies"],
        ["Tax", "US classification, responsibility for returns and records", "Wording for a partnership although there is only one member"],
        ["Transfer", "Consent, right of first refusal, valuation of the interests", "No procedure for the price"],
        ["Death and illness", "Successor by name, transfer of management", "No successor named"],
        ["Amendment", "Required majority, written form, number and date of the version", "Oral amendments are not excluded"],
        ["Dissolution", "Triggers, person responsible, order of payments", "Reference to the law of another state"],
      ],
      fuss: [
        "Not everything is negotiable: in Delaware, Florida and Wyoming, the duty of good faith remains even if the document says otherwise.",
      ],
    },
    {
      typ: "tabelle", id: "ohne", h2: "What applies without a provision of your own",
      lead: "If a clause is missing, the LLC act fills the gap. On management and profits, the three states arrive at different results.",
      kopf: ["Question", "Delaware", "Florida", "Wyoming"],
      zeilen: [
        ["Who manages?", "The members; more than half of the profit interests is sufficient", "The members; votes by profit interest", "The members with equal rights"],
        ["How are distributions made?", "By value of the contributions", "By value of the contributions", "In equal shares per member"],
        ["Who consents to an amendment?", "All members", "All members", "All members"],
        ["When does a transferee become a member?", "With the consent of all", "With the consent of all", "With the consent of all"],
        ["What applies if the last member dies?", "Dissolution unless succession is settled within ninety days", "Dissolution after ninety days without a member", "Dissolution after ninety days without a member"],
        ["What does the law say about records?", "List of members; electronic records are permitted", "Operating agreement and amendments at the principal office, tax and financial records for the last three years", "Members may inspect the records of the LLC"],
      ],
      fuss: [
        "Example: one member contributes $90,000, the other $10,000. If $20,000 is distributed, the first receives $18,000 in Delaware and Florida, and $10,000 in Wyoming. This only applies as long as nothing else has been agreed; in Wyoming, the allocation in the LLC’s US tax return can also count.",
      ],
    },
    {
      typ: "fuerwider", id: "nutzen", h2: "Written operating agreement: benefits and limits",
      lead: "A written document is worthwhile even where the law does not require one. There are things it does not do, however.",
      plus: {
        titel: "What the written version does",
        punkte: [
          "It proves ownership and authority to institutions, authorities and buyers.",
          "It replaces the rules of the statute with your own.",
          "It names who continues the LLC after death or illness.",
          "It gives the members a common yardstick in a dispute.",
        ],
      },
      minus: {
        titel: "What it does not do",
        punkte: [
          "It replaces neither registration nor the annual report to the state.",
          "It does not change the US tax classification; Form 8832 exists for that.",
          "For third parties who relied on the register, the filed document prevails in Florida and Wyoming.",
          "An outdated version proves the wrong interests.",
        ],
      },
    },
    {
      typ: "etappen", id: "ablauf", h2: "Operating agreement in seven steps",
      lead: "The right moment is around formation: the members then agree with each other, and the first parties ask for the document.",
      etappen: [
        { titel: "Settle the state", dauer: "Before formation", text: "It determines which LLC act applies and which rules your clauses replace." },
        { titel: "Collect the key facts", dauer: "Before formation", text: "Note members, interests, contributions, management and successor. Names and addresses appear in the document exactly as in the passport and the register." },
        { titel: "Close the gaps", dauer: "Before signature", text: "Go through the twelve clauses. On management, profits and succession, compare what the statute would otherwise provide." },
        { titel: "Clarify the tax effects", dauer: "Before signature", text: "A tax adviser in the country of residence reads the draft with a view to transfer, distributions, management and liability." },
        { titel: "Sign", dauer: "Upon registration", text: "All members sign and date the document, and the manager too if there is one. Under US federal law, an electronic signature is not invalid solely because of its form (15 U.S.C. § 7001)." },
        { titel: "Store it", dauer: "Permanently", text: "Keep the document with the formation document and the EIN notice, together with all earlier versions. Florida requires the current document and its amendments at the principal office of the LLC." },
        { titel: "Keep it current", dauer: "With every change", text: "Record new members, interests, managers or names in a numbered amendment. Everyone whose consent is needed signs it." },
      ],
    },
    {
      typ: "paket", id: "mandat", h2: "The operating agreement in our engagement",
      lead: `The operating agreement is one of the documents we arrange when forming a company in Delaware, Florida or Wyoming. You give us the details on ownership and management. ${P.karteLead}`,
      paket: "global_struktur",
    },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "This page explains the fundamentals. Clauses for several members, inheritance or investments are drafted by an independently licensed lawyer.",
        "State statutes change. In Delaware, amendments generally apply to existing LLCs as well (6 Del. C. § 18-1106). Review your document from time to time.",
        satz("S8", "en"),
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Related articles",
      lead: "The operating agreement sits between formation, account and tax. These articles continue from there.",
      eintraege: [
        { pfad: "/en/business/knowledge/form-a-us-llc", tag: "Formation" },
        { pfad: "/en/business/knowledge/llc-vs-gmbh", tag: "Legal form" },
        { pfad: "/en/business/knowledge/us-bank-account-documents", tag: "Documents" },
        { pfad: "/en/business/knowledge/us-llc-german-resident", tag: "Resident in Germany" },
      ],
    },
  ],
  fragen: [
    { f: "What is an operating agreement?", a: "It is the contract on which a US LLC runs. It states who owns the company, who manages it, how profits are distributed, who may take over interests and who continues the company after a death. The document stays with the company. In Delaware it is called a limited liability company agreement." },
    { f: "Is an operating agreement required by law?", a: "That depends on the state. New York requires a written operating agreement no later than ninety days after the articles are filed. Missouri also requires one. Delaware and Maine presuppose an agreement, which may also be oral or implied. Florida and Wyoming do not require one." },
    { f: "Does a single-member LLC need an operating agreement?", a: "In Delaware, Florida and Wyoming, the law does not prescribe a written version. In practice you need one: US institutions and authorities want to see who owns the LLC and who signs. The document also settles succession. Without it, an LLC that has no member is as a rule dissolved after ninety days." },
    { f: "Does an operating agreement have to be notarised?", a: "No, in Delaware, Florida and Wyoming the signature of the members is sufficient. That is the major difference from the GmbH, whose articles of association require notarial form. If an office abroad asks for a certified signature, this can be arranged separately." },
    { f: "Where is the operating agreement filed?", a: "Nowhere. With the state you file only the formation document, that is, the certificate of formation or the articles of organization. You keep the operating agreement with the company’s records and present it when an institution, an authority or a buyer asks for it." },
    { f: "What is the difference between an operating agreement and articles of organization?", a: "The articles of organization form the LLC, are filed with the state and contain only a few details. The operating agreement governs the inside: ownership, management, profits and succession. If the two conflict, the operating agreement prevails among the members in Florida and Wyoming." },
    { f: "How do I amend an operating agreement?", a: "With a written amendment. The operating agreement itself says which majority is needed. If it is silent, all members must consent in Delaware, Florida and Wyoming. Give every version a number and a date. If details in the formation document change as well, a filing with the state is added." },
    { f: "What happens without an operating agreement?", a: "The LLC act of the state then applies. In Delaware and Florida, distributions follow the value of the contributions; in Wyoming, every member receives an equal share. New members and amendments need the consent of all. Towards the outside world there is no proof of who owns the LLC." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/us-company-formation", "/en/business/us-business-bank-account", "/en/business/ein-itin", "/en/business/us-states"],
  quellen: [
    QUELLEN.de,
    QUELLEN.fl,
    QUELLEN.wy,
    QUELLEN.ny,
    QUELLEN.ca,
    QUELLEN.mo,
    QUELLEN.me,
    Q.smllc,
    Q.cdd,
    QUELLEN.bfh,
  ],
};
