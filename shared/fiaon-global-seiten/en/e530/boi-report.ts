// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KNOWLEDGE: BOI REPORT — WHO STILL FILES WITH FINCEN IN 2026 (25.11.2026, E-530, FG · 59)
//
// Die englische Schwester von ../../e530/boi-meldung.ts. Hauptsuchwort EN „BOI report“ (Titel, H1, Lead, Kurz, erste
// H2); daneben „BOI report deadline“, „BOI reporting requirements 2026“, „BOI report foreign company“, „FinCEN BOI scam“,
// „BOI report Wyoming LLC“. Werkzeug: BOI-Prüfer (werkzeuge/boi-meldung.ts) als zweiter Baustein.
//
// Britisches Englisch, inhaltlich gleich: dieselben Bausteine in derselben Reihenfolge, dieselben ids, gleich viele
// Absätze, Punkte, Zeilen, Fragen, Blick-Zeilen und Kennziffern; Quellen mit denselben Adressen in derselben Reihenfolge
// (englische Titel). Alle Zahlen aus BOI_ZAHLEN — eine Quelle mit dem Werkzeug und der deutschen Seite. Geprüft am
// 25.11.2026 wie in der deutschen Fassung beschrieben (FinCEN, Federal Register, eCFR, U.S. Code, NY Department of State).
//
// Wortwand EN: kein „up to“ („at most“), keine Frist mit Ziffer („thirty calendar days“), kein „free“ („no fee“), kein
// „advice“, „order“, „offer“, „mandate“, „stage“, „expert“, „recommend“, „program“ (amerikanisch) — Entscheidung bei FinCEN,
// in New York beim Department of State. Keine deutschen Zahl- oder Datumsformate.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";
import { QUELLEN_WISSEN_EN as QW } from "../../fakten-en";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../../fiaon-global-saetze";
import { BOI_ZAHLEN as Z, isoVon } from "../../werkzeuge/boi-meldung";
import { datumText, prozentText, usdText, zahlText } from "../../werkzeuge/kern";

const S = "2026-12-23";
const P = EIN_PRODUKT.en;
/** Step 1 of the fixed narrative — sentence and “your part” from the one source, never retyped. */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.en.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.en.teile;

const u = (n: number) => usdText(n, "en");
const z = (n: number) => zahlText(n, "en");
const p = (n: number) => prozentText(n, "en");
/** Date from a number YYYYMMDD: “14 August 2026”. */
const dz = (n: number) => datumText(isoVon(n), "en");

const IN_KRAFT = dz(Z.regelInKraft.wert);
const ERLASSEN = dz(Z.regelErlassen.wert);
const IFR = dz(Z.stichtagIfr.wert);
const ALT_FRIST = dz(Z.altFrist.wert);
const NY_AB = dz(Z.nyAb.wert);
const NY_ALT = dz(Z.nyAltFrist.wert);
const ANTEIL = p(Z.anteil.wert);
const STICHTAG_ANTRAG = dz(Z.antragstellerAb.wert);
/** Proposed changes to the CDD rule: Federal Register 2026-23614, 91 FR 74514, published 19 November 2026 (not in force). */
const CDD_VORSCHLAG = datumText("2026-11-19", "en");

/** Sources — the same addresses as the German version, in the same sequence, with English titles. */
const QUELLEN: Record<string, GlobalQuelle> = {
  boi: { titel: "FinCEN — Beneficial Ownership Information Reporting (alert of 11 August 2026)", url: "https://www.fincen.gov/boi" },
  regel: { titel: "Federal Register 2026-16576 — final rule on BOI reporting, 91 FR 52508 (14 August 2026)", url: "https://www.federalregister.gov/documents/2026/08/14/2026-16576/beneficial-ownership-information-reporting-requirement-revision" },
  presse: QW.boiEnde,
  fragen: { titel: "FinCEN — Final Rule: Questions and Answers (August 2026)", url: "https://www.fincen.gov/system/files/2026-08/QAs_BOIFinalRule.pdf" },
  cfr: { titel: "eCFR — 31 CFR 1010.380, reports of beneficial ownership information", url: "https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-C/section-1010.380" },
  ifr: { titel: "Federal Register 2025-05199 — interim final rule, 90 FR 13688 (26 March 2025)", url: "https://www.federalregister.gov/documents/2025/03/26/2025-05199/beneficial-ownership-information-reporting-requirement-revision-and-deadline-extension" },
  faq: { titel: "FinCEN — Beneficial Ownership Information FAQs (fee B.4, FinCEN ID M.6)", url: "https://www.fincen.gov/boi-faqs" },
  strafe: { titel: "eCFR — 31 CFR 1010.821, penalty adjustment for inflation", url: "https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-H/section-1010.821" },
  gesetz: { titel: "31 U.S. Code § 5336 — Corporate Transparency Act, reporting and penalties", url: "https://www.law.cornell.edu/uscode/text/31/5336" },
  usPerson: { titel: "26 U.S. Code § 7701 — definition of US person and residence", url: "https://www.law.cornell.edu/uscode/text/26/7701" },
  betrug: { titel: "FinCEN — Recognizing Imposter Scams", url: "https://www.fincen.gov/resources/scams" },
  ny: { titel: "New York Department of State — Beneficial Ownership Disclosure, frequently asked questions", url: "https://dos.ny.gov/beneficial-ownership-disclosure-frequently-asked-questions" },
  cddVorschlag: { titel: "Federal Register 2026-23614 — proposed changes to the customer due diligence rule, 91 FR 74514 (19 November 2026)", url: "https://www.federalregister.gov/documents/2026/11/19/2026-23614/customer-due-diligence-requirements-for-covered-financial-institutions" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/boi-report",
  sprache: "en",
  schwester: "/business/wissen/boi-meldung",
  art: "wissen",
  seo: {
    titel: "BOI report for LLCs: does yours still file? — FIAON Global",
    beschreibung: `BOI report for your LLC: US companies have been permanently exempt since ${IN_KRAFT}. The checker shows who still files, the deadline and scam signs.`,
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 59",
  auge: "Knowledge · Reporting to FinCEN",
  h1: "The BOI report for your LLC.",
  h1b: "Who still files with FinCEN.",
  lead: `An LLC’s BOI report (beneficial ownership information report) discloses its beneficial owners to FinCEN, a US Treasury agency. For companies formed in a US state, the requirement has not applied since ${IFR} and was permanently abolished with effect from ${IN_KRAFT}. Only a foreign company that registers itself in a US state still has to file, such as the branch of a German GmbH. The checker below shows whether your company files and gives any deadline as a calendar date.`,
  ziffern: [
    { wert: IN_KRAFT, label: `Since this date, companies formed in the US have been permanently exempt; on an interim basis since ${IFR}` },
    { wert: ANTEIL, label: "Ownership share from which an individual counts as a beneficial owner, alongside substantial control" },
    { wert: NY_ALT, label: "New York deadline for foreign LLCs authorised before 2026" },
  ],
  blick: [
    ["What it is", "Report of a company’s beneficial owners to FinCEN under the Corporate Transparency Act"],
    ["US LLC and Inc.", `Exempt since ${IFR}, permanently since ${IN_KRAFT}, even with owners abroad`],
    ["Who still files", "Companies formed under foreign law that are registered in a US state"],
    ["Deadline", "Thirty calendar days from registration"],
    ["FinCEN fee", "None; payment requests in FinCEN’s name are fraudulent"],
    ["New York", `A separate filing only for LLCs formed under foreign law, ${u(Z.nyGebuehr.wert)} per filing`],
    ["Responsible", "FinCEN; in New York, the Department of State"],
  ],
  kurz: `No. An LLC or corporation formed in Delaware, Florida, Wyoming or any other US state no longer files a BOI report, even if all owners live in Germany, Austria or Switzerland. It has been exempt since FinCEN’s interim rule of ${IFR}, and permanently so since the final rule took effect on ${IN_KRAFT}. A company formed under foreign law that registers in a US state still has to file. It reports its beneficial owners who are not US persons within thirty calendar days. FinCEN charges no fee for the filing.`,
  bloecke: [
    {
      typ: "text", id: "stand", h2: "BOI report for LLCs: the position in December 2026",
      absaetze: [
        `From 2024, the Corporate Transparency Act required most companies in the US to report their beneficial owners to the Financial Crimes Enforcement Network (FinCEN), an agency of the US Treasury. After court proceedings and an interim rule of ${IFR}, FinCEN issued the final rule on ${ERLASSEN}. It is published in the Federal Register (91 FR 52508) and has applied since ${IN_KRAFT}.`,
        `FinCEN’s interim rule of ${IFR} had already exempted companies formed in the US; the final rule makes this permanent. Every company created by a filing with the secretary of state of a US state is exempt: LLCs, corporations and other forms. Only a company formed under the law of another country that has registered in a US state still has to report (31 CFR 1010.380(c)). Even that company no longer includes beneficial owners or company applicants who are US persons.`,
        `For founders from Germany, Austria and Switzerland, this means your US LLC files nothing with FinCEN, even if all of its shares are held abroad. Articles that set a deadline or penalties for every LLC describe the position before ${IFR}. Your company is no longer a reporting company, so the duty to update an earlier report also falls away. FinCEN states that it intends, in a single sweep, to delete information about individuals who submitted an identity document that it reasonably believes was provided by a US person, such as a US passport or US driving licence. FinCEN does not say explicitly whether information reported with a foreign passport will also be deleted.`,
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "BOI checker: does your company have to file?",
      lead: "Select where your company was formed and whether it is registered in a US state. Based on your details, the checker shows the duty, the deadline as a date with a calendar file and the New York rule. It is based on FinCEN’s final rule.",
      rechner: "boi-meldung",
      name: "BOI checker for LLCs, corporations and branches",
      beschreibung: "Checks, based on your details, whether your company has to file a BOI report with FinCEN, and shows the deadline as a date and the New York filing.",
    },
    {
      typ: "text", id: "auslaendisch", h2: "BOI report for foreign companies: deadline and content",
      absaetze: [
        `A foreign company becomes a reporting company through its own registration in a US state, known in state law as “foreign qualification”. The typical case is the branch of a GmbH or AG. The initial report is due within thirty calendar days. The period starts on the earlier of two dates: receipt of notice that the registration is effective, or the first public notice by the state, for example in its register (31 CFR 1010.380(a)(1)(i)). For registrations before ${IFR}, the single deadline was ${ALT_FRIST}.`,
        "The report goes to FinCEN through the BOI E-Filing System, either as an online form or as a completed PDF that you upload; FinCEN charges no fee for it. There is no annual report to FinCEN. Without an EIN, the company states its foreign tax number and the issuing country. If reported information changes, an updated report follows within thirty calendar days. The company corrects an error within thirty calendar days of becoming aware of it. If an exemption starts to apply after the initial report, the company reports that too; if an exemption ceases to apply, a period of thirty calendar days also begins.",
      ],
      punkte: [
        "On the company: name and trade names, US address, country of formation, state of first registration, EIN or foreign tax number",
        "On each beneficial owner who is not a US person: name, date of birth, residential address, number and image of a valid identity document; a foreign passport counts if there is no US document",
        `On company applicants who are not US persons: no more than two individuals who filed the registration or directed that filing; for a registration before ${STICHTAG_ANTRAG}, this information is not required`,
        "The report does not include US persons, either as beneficial owners or as company applicants",
      ],
    },
    {
      typ: "text", id: "berechtigte", h2: "Beneficial owners, US persons and exemptions",
      absaetze: [
        `A beneficial owner is any individual who directly or indirectly owns or controls at least ${ANTEIL} of the ownership interests or exercises substantial control (31 CFR 1010.380(d)). Substantial control applies, for example, to a senior officer, to anyone who can appoint or remove senior officers or a majority of the board, and to anyone who directs important decisions of the company. Companies and trusts are not beneficial owners themselves; the report names the individuals behind them.`,
        "A US person is a US citizen or a US resident. Residents are Green Card holders and anyone who meets the IRS substantial presence test (26 U.S.C. § 7701(a)(30) and (b)). A visa alone, such as an E-2, does not make you a US person; a longer stay in the US can. US persons are exempt from reporting: as beneficial owners since the interim rule, and as company applicants since the final rule. For a branch whose shareholders live in Germany, Austria or Switzerland, this usually changes nothing: it reports these individuals.",
        `The rule lists exemptions. For businesses from abroad, the “large operating company” matters above all: more than ${z(Z.grossMitarbeiter.wert)} full-time employees in the US, an office in the US and a US tax return filed for the previous year showing more than ${u(Z.grossUmsatz.wert)} in US-source revenue. All three conditions must be met; without that tax return, the exemption does not apply, so a new branch usually does not yet qualify. Further exemptions cover, for example, banks, insurers and issuers registered with the US securities regulator.`,
      ],
    },
    {
      typ: "text", id: "fincen-id", h2: "FinCEN ID: the duty that remains for individuals who are not US persons",
      absaetze: [
        "A FinCEN ID (FinCEN identifier) is a personal identifying number that FinCEN issues on application. A reporting company can enter it instead of an individual’s details. Some founders applied for one when filing earlier reports for their LLC.",
        "Since the final rule, US persons no longer need to update the details of their FinCEN ID. For individuals who are not US persons, the duty remains (31 CFR 1010.380(b)(4)(iii)). Any change, such as a new address or a new passport, is added through the FinCEN ID application within thirty calendar days. An inaccuracy is corrected within thirty calendar days of becoming known. FinCEN’s reasoning is that this information may be needed again in future.",
        "A FinCEN ID that is no longer needed cannot currently be deactivated; FinCEN states that it is assessing such an option (FAQ M.6). Founders who are not US persons and hold a FinCEN ID therefore still have this duty, even though their own US LLC no longer files.",
      ],
    },
    {
      typ: "text", id: "new-york", h2: "BOI report in New York: a separate filing for foreign LLCs",
      absaetze: [
        `Separately from FinCEN, the State of New York has required its own filing since ${NY_AB} (New York LLC Law §§ 1106 to 1108). It applies only to LLCs formed under the law of another country and authorised to do business in New York. The rule does not cover an AG, or a GmbH authorised in New York as a corporation. LLCs from New York and from other US states are also exempt, including your LLC from Wyoming, Delaware or Florida.`,
        `For an LLC authorised before ${NY_AB}, ${NY_ALT} is the last day for the first filing; otherwise the deadline is thirty days from the application for authority. The filing is made every year: either the beneficial owners or a statement that an exemption applies (attestation of exemption). Each filing carries a fee of ${u(Z.nyGebuehr.wert)}. According to the state, the information is not public.`,
        `A company more than thirty days late is shown as “past due” in the public register, and as “delinquent” after more than two years. The Attorney General may impose a fine of at most ${u(Z.nyBussgeld.wert)} a day. If no filing follows within thirty days of a notice from the Department of State, the company is shown as “suspended” and may not do business in New York.`,
      ],
    },
    {
      typ: "text", id: "betrug", h2: "BOI scams: recognising fake FinCEN letters",
      absaetze: [
        "Since reporting began, fraudsters have sent letters and emails in FinCEN’s name. They threaten penalties and demand a fee for filing, often through a link or a QR code. FinCEN warns against this explicitly on its website. For a company formed in the US, any demand to file a BOI report is now wrong for another reason as well: the company no longer files at all.",
      ],
      punkte: [
        "FinCEN charges no fee for a BOI report and sends no requests for payment.",
        "FinCEN has no “Form 4022” or “Form 5102”; letters referring to them are fraudulent.",
        "There is no authority called the “US Business Regulations Dept.”.",
        "FinCEN never makes first contact about penalties by email or telephone and does not request payment by telephone, post or website.",
        "Do not open links or scan QR codes in suspicious letters; you can check whether a message is genuine through the contact form on fincen.gov.",
        "Report fraud in FinCEN’s name to the US Treasury’s Office of Inspector General and to the Federal Trade Commission (FTC).",
      ],
    },
    {
      typ: "tabelle", id: "was-bleibt", h2: "What still applies to your US LLC",
      lead: "The end of the BOI report only concerns the filing with FinCEN. These duties of a US LLC with an owner abroad continue.",
      kopf: ["Duty", "Required by", "When"],
      zeilen: [
        ["Form 5472 with Form 1120 (LLC with one foreign owner)", "The IRS, the US tax authority", "every year, as soon as there are transactions between the LLC and its owner"],
        ["Annual report or annual tax", "The state of formation", "every year, date depending on the state"],
        ["Registered agent with an address in the state", "The state of formation", "ongoing"],
        ["Notification of the shareholding (in Germany under section 138 AO)", "The tax office in your country of residence", "with the tax return"],
        ["Details of the beneficial owners", "The institution, when the account is opened (31 CFR 1010.230)", "when the account is opened"],
      ],
      fuss: [`The BOI report and the information given to an institution are two separate duties: the rule under which institutions identify the beneficial owners of their customers (customer due diligence) continues to apply. FinCEN proposed changes to this rule on ${CDD_VORSCHLAG}; they are not yet in force. Details on Form 5472 and the deadlines are on the page about US compliance.`],
    },
    {
      typ: "text", id: "strafen", h2: "BOI report penalties: who they still affect",
      absaetze: [
        "The penalties under the Corporate Transparency Act still exist, but they now only concern reports by foreign reporting companies. Liability can extend to the company itself, to anyone who causes a violation and to the company’s senior officers, even if they are US persons themselves (31 CFR 1010.380(g)). Companies formed in the US are exempt from reporting; for them, there is no report that could be late. A violation requires wilfully providing false information or wilfully failing to report in full (31 U.S.C. § 5336(h)).",
        `The statute sets a civil penalty of at most ${u(Z.strafeGesetz.wert)} for each day the violation continues. Adjusted for inflation, the maximum is ${u(Z.strafeTag.wert)} a day for penalties assessed on or after ${dz(Z.strafeAb.wert)} (31 CFR 1010.821). Criminal penalties are a fine of at most ${u(Z.strafeGeld.wert)}, imprisonment of at most two years, or both. Anyone who voluntarily and promptly corrects an inaccurate report, and no later than ninety days after filing it, is protected from penalties under the statute, unless they intended to evade the reporting duty and knew of the error. The rule also requires the correction within thirty calendar days of the error becoming known.`,
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        GRUENDUNG.satz,
        "Such an LLC does not file a BOI report. Its compliance calendar lists the filings that remain, such as Form 5472 and the annual report to the state.",
      ],
      punkte: [
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        "Branch of a GmbH or AG: its registration and its BOI report are not part of the engagement.",
        `${TEIL.bedingung}: ${satz("S3", "en")}`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "If you receive a letter about a BOI report, first compare it with the information at fincen.gov/boi. For an LLC formed in the US, any such demand is wrong: send no data and no money.",
        "Whether a foreign company falls under an exemption depends on the details of the rule. That question belongs with a US lawyer before registration.",
        "FinCEN has not yet fully updated its guidance pages for the rules of 2025 and 2026; the final rule in the Federal Register is decisive. Rules as at December 2026. Rules and fees may change. This page explains the fundamentals. Independently licensed tax advisers and lawyers handle your individual case.",
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
        satz("S8", "en"),
      ],
    },
  ],
  fragen: [
    { f: "Does my Wyoming LLC have to file a BOI report?", a: `No. An LLC formed in Wyoming is a company formed in the US. It has been exempt from reporting to FinCEN since ${IFR}, and permanently so since ${IN_KRAFT}. That also applies if it registers in another state as a “foreign LLC”: there, “foreign” means formed outside that state, which for your LLC is another US state. The same applies to an LLC from Delaware or Florida.` },
    { f: "What is the BOI report deadline for a foreign company?", a: `Thirty calendar days after it receives notice that its registration in a US state is effective, or after the state first gives public notice of the registration, whichever is earlier. For registrations before ${IFR}, the deadline was ${ALT_FRIST}. If information changes, the company files an update within thirty calendar days.` },
    { f: "How much does it cost to file a BOI report with FinCEN?", a: "FinCEN charges no fee for the report and sends no requests for payment. Letters or emails in FinCEN’s name that demand a fee, a penalty or a payment through a link are fraudulent. FinCEN has no “Form 4022” or “Form 5102”." },
    { f: "I filed for my LLC, or never did. Do I need to do anything now?", a: `No. An LLC formed in the US has had no duty to report since ${IFR}. You do not need to withdraw or update an earlier report, or file a missing one. FinCEN states that it intends to delete information provided by US persons. If you hold a FinCEN ID and are not a US person, you still add any changes to it within thirty calendar days.` },
    { f: "Does the exemption apply if all owners of the LLC live in Germany?", a: "Yes. What counts is where the company was formed, not where its owners live. An LLC from a US state is exempt even if its sole member lives in Germany, Austria or Switzerland. Other duties remain, such as Form 5472 with Form 1120 to the IRS and the annual report to the state." },
    { f: "What applies to a GmbH with a US subsidiary or a US branch?", a: "The US subsidiary, such as an LLC or Inc., is a US company and does not file. If, by contrast, the GmbH registers itself in a US state, for example for a branch, it becomes a reporting company. It files within thirty calendar days and names all beneficial owners who are not US persons. An exemption may apply, such as “large operating company”, though a new branch usually does not yet qualify." },
    { f: "What does New York require of foreign LLCs?", a: `Since ${NY_AB}, LLCs formed under the law of another country and authorised in New York report their beneficial owners to the Department of State. For an LLC authorised before 2026, ${NY_ALT} is the last day for the first filing; all others file within thirty days of the application for authority. The fee is ${u(Z.nyGebuehr.wert)} per filing, and the filing is annual. The rule does not cover an AG or a GmbH authorised as a corporation, nor LLCs from US states.` },
    { f: "Is the BOI report the same as the beneficial ownership information a bank asks for?", a: `No. The BOI report goes to the authority FinCEN and no longer applies to US companies. Separately, a US institution identifies the beneficial owners of a company when it opens an account, under the customer due diligence rule (31 CFR 1010.230): each individual with at least ${ANTEIL} and one individual with substantial control. This duty of the institution continues.` },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/subsidiary-or-branch", "/en/business/knowledge/form-a-us-llc", "/en/business/us-compliance", "/en/business/knowledge/us-llc-deadlines"],
  quellen: [
    QUELLEN.boi,
    QUELLEN.regel,
    QUELLEN.presse,
    QUELLEN.fragen,
    QUELLEN.cfr,
    QUELLEN.ifr,
    QUELLEN.faq,
    QUELLEN.strafe,
    QUELLEN.gesetz,
    QUELLEN.usPerson,
    QUELLEN.betrug,
    QUELLEN.ny,
    QW.cdd,
    QUELLEN.cddVorschlag,
    QW.i5472,
    QW.ao138,
  ],
};
