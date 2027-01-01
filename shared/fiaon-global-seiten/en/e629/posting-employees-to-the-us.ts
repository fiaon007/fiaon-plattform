// ═══════════════════════════════════════════════════════════════════════════
// KNOWLEDGE FG · 71 — “POSTING EMPLOYEES TO THE US” (E-629, 23.12.2026)
//
// Die englische Schwester von ../../e629/mitarbeiter-usa-entsenden.ts — britisches Englisch, derselbe Aufbau, dieselben ids,
// dieselben Zahlen und dieselben Quellen in derselben Reihenfolge. Herkunft der Zahlen und was bewusst fehlt: Kopf der deutschen
// Fassung. Im Englischen heißt das Mandat „engagement“, die verbundene Gesellschaft „sister company“ (Wortwand: kein „affiliate“).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";

const S = "2026-12-23";
const P = EIN_PRODUKT.en;

/** Sources of this article — the same addresses as in the German version (opened on 23 December 2026). */
const QUELLEN: Record<string, GlobalQuelle> = {
  l1a: { titel: "USCIS — L-1A Intracompany Transferee Executive or Manager", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/l-1a-intracompany-transferee-executive-or-manager" },
  cfr214: { titel: "8 CFR 214.2 — requirements for B-1, H-1B and L-1", url: "https://www.law.cornell.edu/cfr/text/8/214.2" },
  g1055: { titel: "USCIS — Fee Schedule G-1055, edition of 30 November 2026", url: "https://www.uscis.gov/g-1055" },
  cfr221: { titel: "22 CFR 22.1 — visa fees of the U.S. Department of State", url: "https://www.law.cornell.edu/cfr/text/22/22.1" },
  cfr4151: { titel: "22 CFR 41.51 — E-2 visa, including employees", url: "https://www.law.cornell.edu/cfr/text/22/41.51" },
  h1b: { titel: "USCIS — H-1B FAQ, version of 28 July 2026", url: "https://www.uscis.gov/newsroom/alerts/h-1b-faq" },
  dvka: { titel: "GKV-Spitzenverband, DVKA — posting to the USA, German text", url: "https://www.dvka.de/de/arbeitgeber-erwerbstaetige/laenderspezifische-informationen/abkommenstaaten/usa/entsendung.html" },
  ris: { titel: "RIS — Austria–US social security agreement, Article 7, German text", url: "https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR12111326/NOR12111326.html" },
  bsv: { titel: "Swiss Federal Social Insurance Office — leaflet Switzerland–USA, German text", url: "https://www.bsv.admin.ch/fileservice/sdweb-docs-prod-bsvmigch-files/files/2025/07/16/839b7197-4e0b-42f3-903e-bb04bcd3976a.pdf" },
  dba: { titel: "IRS — Germany–US double taxation treaty, Article 15", url: "https://www.irs.gov/pub/irs-trty/germany.pdf" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/posting-employees-to-the-us",
  sprache: "en",
  schwester: "/business/wissen/mitarbeiter-usa-entsenden",
  art: "wissen",
  seo: {
    titel: "Posting employees to the US: visas and costs — FIAON Global",
    beschreibung: "Posting employees to the US: L-1, E-2 and B-1 visas compared, social security certificates, the 183-day rule, current fees and the process in eight steps.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 71",
  auge: "Knowledge · Posting staff",
  h1: "Posting employees to the US.",
  h1b: "Visa, social security, payroll tax, contract.",
  lead: "This page shows how to send an employee from Germany, Austria or Switzerland to work in the US for a limited period. Four checks run side by side: visa, social security, payroll tax and employment contract. Each follows its own rules. You will read which visas are suitable, what the US company has to do as an employer and which fees the authorities charge.",
  ziffern: [
    { wert: "5 years", label: "longest posting under all three social security agreements" },
    { wert: "$1,495", label: "filing fees for an L-1 petition by a small employer, excluding the visa" },
    { wert: "7 years", label: "maximum stay for executives and managers on L-1A" },
  ],
  blick: [
    ["Visa", "L-1 for related companies, E-2 for businesses owned from treaty countries"],
    ["L-1 requirement", "One year of employment with the company during the last three years"],
    ["B-1 and ESTA", "For meetings and trade fairs, not for ongoing work"],
    ["Social security", "Certificate of Coverage instead of the A1, five years at most"],
    ["Payroll tax", "183-day rule; it does not apply if the US company bears the salary"],
    ["Contract", "Written supplementary agreement before departure"],
    ["L-1 fees", "$1,495 for small employers, otherwise $2,485, plus $205 for the visa"],
  ],
  kurz: "To post an employee to the US, you need a work visa, usually L-1 or E-2, a certificate of social security coverage in the home country and a supplementary agreement to the employment contract. The L-1 visa requires a related US company and one year of employment with the business. Under the agreements, the employee stays insured at home for five years at most. If the US company bears the salary, the US may tax it from the first working day.",
  bloecke: [
    {
      typ: "fuerwider", id: "wege", h2: "Posting or local employment",
      lead: "With a posting, the employment contract in the home country continues and the assignment in the US is limited from the outset. With local employment, the employee signs a contract with the US company and moves fully into the US system. Both routes require permission to work.",
      plus: {
        titel: "Reasons for a posting",
        punkte: [
          "The employee stays in the pension system of the home country.",
          "With the certificate, no US social security taxes are due for either side.",
          "Duration and return are settled before departure.",
          "Knowledge from the parent company reaches the US company directly.",
        ],
      },
      minus: {
        titel: "Reasons for local employment",
        punkte: [
          "The role is permanent or is meant to run for longer than five years.",
          "Pay, contributions and employment law sit in one place: with the US company.",
          "US citizens and Green Card holders need no visa.",
          "For pension entitlement, the agreements add together insurance periods from both countries.",
        ],
      },
    },
    {
      typ: "tabelle", id: "visa", h2: "L-1, E-2, B-1 and H-1B compared",
      lead: "Four visas are possible for employees. For businesses with their own US company, L-1 and E-2 are the usual routes.",
      kopf: ["Visa", "For whom", "Requirement", "Duration"],
      zeilen: [
        ["L-1A", "Managing directors, executives and managers", "Related US company; one year of employment abroad during the last three years", "Three years, one year for a new office; seven years at most"],
        ["L-1B", "Employees with specialised knowledge of the company’s products or procedures", "As for L-1A, plus evidence of that knowledge", "Three years, one year for a new office; five years at most"],
        ["E-2 for employees", "Managers and employees whose qualifications are essential to the business", "US business owned at least half by nationals of a treaty country; employee of the same nationality", "Two years per entry, extensions without a fixed limit"],
        ["B-1", "Business travellers", "Meetings, negotiations, conferences; no ongoing work in the US", "One to six months, as a rule one year in total at most"],
        ["H-1B", "Employees in occupations that require a university degree", "Registration in March, annual cap, selection by wage level", "Three years, six years at most"],
      ],
      fuss: [
        "Germany, Austria and Switzerland are treaty countries for the E-2 visa. Trips with an ESTA last ninety days at most and have the same limits on activity as B-1.",
        "H-1B, as at 23 December 2026: the cap for fiscal year 2027 has been reached. A proclamation of 18 September 2026 extends the $100,000 payment for new petitions on behalf of people outside the US. In June 2026 a federal court set aside the implementation of the first proclamation. USCIS publishes the current position.",
      ],
    },
    {
      typ: "text", id: "l1", h2: "L-1 visa: related companies and the new office",
      absaetze: [
        "The L-1 visa is made for transfers within a business. The US company files the petition on Form I-129 with the immigration authority, USCIS. Only after approval does the employee apply for the visa at the US consulate. The year of employment must be continuous, abroad and within the last three years.",
        "The two companies must be related: as parent and subsidiary, as a branch or as sister companies. They are also sister companies if the same person owns and controls both, for example a GmbH and a US LLC. The operating agreement shows who owns the LLC. The business must also be continuously active in the US and in at least one other country; an office or an agent alone does not meet this test.",
        "If the US company has been active for less than one year, it counts as a new office. The first approval then runs for one year. For the extension, the company shows what has been built up in that year: ongoing business, staff with payroll records, its finances and the employee’s duties. The first petition for a new office includes this evidence:",
      ],
      punkte: [
        "Business premises have already been secured.",
        "L-1A: within one year the office will support a management position. The evidence covers the structure and aims of the office, the size of the investment and the financial strength of the foreign company.",
        "L-1B: the US company can pay the employee and begin operating.",
        "Owners and major shareholders also show that their assignment is temporary and that they will return abroad afterwards.",
      ],
      nach: "The spouse receives L-2S status and may work in the US. Unmarried children under twenty-one enter on L-2. If an L-1B employee is to work mainly at the site of an unrelated business, narrower limits apply.",
    },
    {
      typ: "tabelle", id: "sozialversicherung", h2: "Certificate of Coverage: social security at home",
      lead: "The A1 certificate applies to postings within Europe, not to the US. There, the Certificate of Coverage shows that the employee remains insured in the home country. The US has concluded agreements on this with all three countries.",
      kopf: ["", "Germany", "Austria", "Switzerland"],
      zeilen: [
        ["Insurance continues in", "Statutory pension insurance", "Pension insurance", "Old-age, survivors’ and disability insurance (AHV/IV)"],
        ["Longest duration", "Five years", "Five years", "Five years"],
        ["Certificate", "D/USA 101", "Certificate under the agreement", "Posting certificate"],
        ["Issued by", "Statutory health insurer, otherwise DVKA; electronic application", "Competent health insurance institution", "AHV compensation office, application via ALPS"],
        ["Longer assignment", "Exemption agreement, ideally requested four months beforehand", "Exception agreed between the authorities of both countries", "Extension to six and a half years in total at most"],
      ],
      fuss: [
        "Without a certificate, US social security taxes are due: 7.65% of the salary each for employer and employee. The 6.2% share for Social Security stops at an annual salary of $192,300 in 2027 (IRS, Topic 751).",
        "Germany: a planned duration of more than five years leads to US law from the first day. The other branches of social insurance are governed by section 4 SGB IV, not by the agreement.",
        "Germany: if a posted employee falls ill, the employer provides the benefits first. The health insurer reimburses no more than the cost that would have arisen in Germany (section 17 SGB V).",
      ],
    },
    {
      typ: "text", id: "lohnsteuer", h2: "Payroll tax and the US company as employer",
      absaetze: [
        "With a posting, the parent company remains the employer; the US company is the place of work and files the L-1 petition. As soon as it pays wages itself, it becomes an employer under US law. It then needs a tax number (EIN), checks permission to work on Form I-9, withholds income tax on the basis of Form W-4 and reports the annual salary on Form W-2.",
        "Registrations in the state where the work is done come on top. Florida, for example, levies a contribution to unemployment insurance: for new employers, 2.7% on the first $7,000 of annual salary per employee. If the place of work is not in the state of formation, the company as a rule also registers there as a foreign company.",
        "In principle, the US may tax pay for work done in the US. Article 15 of the double taxation treaties with all three countries makes an exception for short assignments. Three conditions must be met at the same time:",
      ],
      punkte: [
        "The stay in the US remains within the 183-day limit. The treaty with Germany counts per calendar year; the treaties with Austria and Switzerland count in any period of twelve months.",
        "The salary comes from an employer that is not resident in the US, or is paid on its behalf.",
        "No US permanent establishment of that employer bears the salary.",
      ],
      nach: "If the US company bears the salary, the exception does not apply, even to short assignments. Who pays also matters for social security: the German agreement requires work on the account of the posting employer. As a rule, Germany only exempts US pay if the employee proves that the US has taxed it or waived the tax (section 50d(8) EStG). Some US states do not apply the treaties.",
    },
    {
      typ: "tabelle", id: "kosten", h2: "What the authorities charge for petition and visa",
      lead: "The amounts are as at 23 December 2026. A small employer is one with no more than twenty-five full-time equivalent employees in the US, related companies included.",
      kopf: ["Fee", "Small employer", "Other employers"],
      zeilen: [
        ["Form I-129 for L-1", "$695", "$1,385 on paper, $1,335 online"],
        ["Asylum Program Fee", "$300", "$600"],
        ["Fraud Prevention and Detection Fee, on the first L-1 petition", "$500", "$500"],
        ["Total for a first L-1 petition on paper", "$1,495", "$2,485"],
        ["Expedited processing (Form I-907), optional", "$2,965", "$2,965"],
        ["Visa at the consulate: L or H", "$205", "$205"],
        ["Visa at the consulate: E-2", "$315", "$315"],
        ["Visa at the consulate: B-1", "$185", "$185"],
        ["ESTA", "$40.62", "$40.62"],
      ],
      hervor: 3,
      fuss: [
        "With Form I-907, USCIS processes an L-1 petition in fifteen business days.",
        "Employers with at least fifty employees in the US, more than half of whom hold H-1B or L-1 status, pay an additional $4,500 for L-1.",
        "A statute of 2025 provides for a further fee of at least $250 when a visa is issued (8 U.S.C. § 1806). The consulate states at the time of application whether it is already being charged.",
        "Fees for a lawyer and a tax adviser come on top.",
      ],
    },
    {
      typ: "etappen", id: "ablauf", h2: "A posting in eight steps",
      lead: "There is a reason for the order: duration and payment of the salary affect visa, social security and tax at the same time.",
      etappen: [
        { titel: "Define the assignment", dauer: "Before anything else", text: "Set out role, place, start, duration and return. Decide which company bears the salary." },
        { titel: "Prepare the US company", dauer: "Before the visa petition", text: "The company is registered, has an EIN and an operating agreement that shows ownership and control. For a new office, the premises are secured." },
        { titel: "Choose the visa", dauer: "With an immigration lawyer", text: "Related companies and one year of employment point to L-1. If the US business belongs to nationals of a treaty country, E-2 is also an option." },
        { titel: "Apply for the certificate", dauer: "Before the first working day", text: "The employer applies for the certificate of social security coverage in the home country. The US company keeps a copy for IRS audits." },
        { titel: "Supplement the contract", dauer: "Before departure", text: "For more than four weeks abroad, section 2 NachwG in Germany requires in writing: country, duration, currency, allowances and return. Rules on tax, health insurance and an early end also make sense." },
        { titel: "File the petition", dauer: "Once all evidence is available", text: "For L-1, the US company files Form I-129 with USCIS. From abroad, the employee applies for an E-2 visa directly at the consulate." },
        { titel: "Visa and entry", dauer: "After approval", text: "The consulate examines the employee and the documents. On entry, the border authority sets how long the employee may stay." },
        { titel: "Record pay and days", dauer: "From the first working day", text: "Keep a calendar of all days spent in the US. If the US company pays a salary, Form I-9, Form W-4 and the state registrations are added." },
      ],
    },
    {
      typ: "paket", id: "mandat", h2: "The US company for your posting",
      lead: `We form the US company in Delaware, Florida or Wyoming, apply for the EIN and arrange the operating agreement. The visa petition and payroll are not part of the engagement. ${P.karteLead}`,
      paket: "global_struktur",
    },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "FIAON Global is not a law firm. Immigration law, employment law and tax are handled by independently licensed partner lawyers and tax advisers.",
        "USCIS and the consulate are responsible for the visa, the border authority for entry. Book removals and housing only once the visa has been issued.",
        "Visa fees and rules changed several times in 2026. Check the fee schedule on the day of filing.",
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Related articles",
      lead: "Before a posting come the legal form, the tax number and the question of whether an owner goes to the US in person.",
      eintraege: [
        { pfad: "/en/business/knowledge/e2-visa-own-us-company", tag: "Visa for owners" },
        { pfad: "/en/business/knowledge/subsidiary-or-branch", tag: "Legal form" },
        { pfad: "/en/business/knowledge/us-market-entry", tag: "Market entry" },
        { pfad: "/en/business/knowledge/applying-for-an-ein", tag: "EIN" },
      ],
    },
  ],
  fragen: [
    { f: "How do I post an employee to the US?", a: "You settle role, duration and payment of the salary, choose the right visa and apply for the certificate of social security coverage in the home country. A written supplementary agreement to the employment contract is added. For an L-1 visa you need a related US company that files the petition with USCIS." },
    { f: "Which visa does an employee need for the US?", a: "For managers and staff with specialised knowledge from your own business it is usually L-1A or L-1B. If at least half of the US business belongs to nationals of a treaty country, E-2 is an option; the employee then needs the same nationality. B-1 only covers business trips. H-1B is tied to an annual selection." },
    { f: "Is the A1 certificate valid in the US?", a: "No. For the US there are separate certificates under each social security agreement, known there as a Certificate of Coverage. In Germany the document is called D/USA 101 and comes from the statutory health insurer or the DVKA. In Austria the health insurance institution issues it, in Switzerland the AHV compensation office." },
    { f: "How long can a posting to the US last?", a: "For social security, five years at most unless an exception has been agreed. The visa has limits of its own: seven years at most with L-1A and five years with L-1B. A new office starts with one year. The shorter limit applies in each case." },
    { f: "Can an employee work in the US on an ESTA or B-1?", a: "The employee may hold meetings, negotiate contracts and attend conferences there. Ongoing work for the US company is not permitted on this basis. Construction also counts as work; the exception is supervising or training others who do it. Installing and servicing equipment that the US customer bought abroad is possible on a B-1 under certain conditions. With an ESTA the stay ends after ninety days at most." },
    { f: "How much does an L-1 visa cost?", a: "A small employer pays $1,495 for the first petition: $695 for Form I-129, $300 Asylum Program Fee and $500 Fraud Fee. For larger employers it is $2,485 on paper. The visa at the consulate costs $205. Expedited processing for $2,965 is optional (as at December 2026)." },
    { f: "Can I transfer myself on an L-1 as the owner?", a: "Yes, US law does not exclude owners and major shareholders. You do have to show in addition that your assignment is temporary and that you will return abroad afterwards. The foreign company must remain active in the meantime. Anyone who wants to run their own US business permanently usually looks at the E-2 visa." },
    { f: "Where does a posted employee pay income tax?", a: "In principle, the US may tax pay for work done in the US. Within the 183-day limit it stays with the home country if no US employer and no US permanent establishment bears the salary. If the US company bears the salary, this exception does not apply. An independently licensed tax adviser handles the individual case." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/us-subsidiary", "/en/business/us-company-formation", "/en/business/us-compliance", "/en/business/from-germany", "/en/business/industry-and-engineering", "/en/business/e2-visa-business-plan"],
  quellen: [
    QUELLEN.l1a,
    QUELLEN.cfr214,
    QUELLEN.g1055,
    QUELLEN.cfr221,
    QUELLEN.cfr4151,
    QUELLEN.h1b,
    QUELLEN.dvka,
    QUELLEN.ris,
    QUELLEN.bsv,
    QUELLEN.dba,
  ],
};
