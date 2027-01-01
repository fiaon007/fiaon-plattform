// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KNOWLEDGE: US LLC DEADLINES — WITH DEADLINE PLANNER (25.11.2026, E-530, FG · 57)
//
// Die englische Schwester von ../../e530/us-llc-fristen.ts. Hauptsuchwort EN „US LLC deadlines“ (Titel, H1, Lead, Kurz,
// erste H2), Zielgruppe Eigentümer aus dem Ausland; daneben „US deadlines 2027“, „LLC annual report due date“, „FBAR deadline“, „Form 7004 extension“,
// „Delaware LLC annual tax due date“. Werkzeug: werkzeuge/fristen-planer.ts (dasselbe Modul, englische Texte).
//
// Britisches Englisch, inhaltlich identisch: dieselben Bausteine in derselben Reihenfolge, dieselben ids, gleich viele
// Absätze, Punkte, Zeilen, Etappen, Fragen, Blick-Zeilen und Kennziffern; Quellen mit denselben Adressen in derselben
// Reihenfolge. Jede Zahl Dritter kommt aus WERKZEUG.zahlen (geprüft am 25.11.2026, Einzelheiten im Kopf des Werkzeugs).
// Wortwand EN: kein „up to“, kein „recommend“, keine Frist mit Ziffer vor days/weeks/months (Zahlwort oder Datum), kein
// „interest“ neben „1.5%“, keine amerikanische Schreibung („licence tax“, nicht „license“), keine deutschen Zahlformate.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";
import { SAETZE_BETRAEGE, SCHRITTE_KOPF, satz } from "../../../fiaon-global-saetze";
import { prozentText, usdText } from "../../werkzeuge/kern";
import { WERKZEUG, floridaBericht } from "../../werkzeuge/fristen-planer";

const S = "2026-12-23";
const P = EIN_PRODUKT.en;
const TEIL = SCHRITTE_KOPF.en.teile;
/** From the list “included in the first year” (agreement, clauses 2 and 3) — never retyped. */
const PFLICHTENKALENDER = P.enthalten.find((x) => x.startsWith("Compliance calendar"))!;
const ERSTE_US_MELDUNG = P.enthalten.find((x) => x.startsWith("The first annual US filing"))!;
const klein = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

/** Third-party figures from the tool (one source). */
const z = (k: string): number => WERKZEUG.zahlen[k].wert;
const u = (n: number) => usdText(n, "en");
const p = (n: number) => prozentText(n, "en");
const STRAFE_5472 = u(z("strafe5472"));
const FBAR_SCHWELLE = u(z("fbarSchwelle"));
const DE_LLC = u(z("deLlcNeu"));
const DE_LLC_ALT = u(z("deLlcAlt"));
const DE_BERICHT = u(z("deBericht"));
const DE_MINDEST = u(z("deCorpMindest"));
const DE_KAPITAL = u(z("deKapitalMindest"));
const DE_VERZUG = `a ${u(z("deVerzug"))} penalty plus ${p(z("deVerzugProzent"))} a month on tax and penalty`;
const FL_LLC = u(floridaBericht(false));
const FL_CORP = u(floridaBericht(true));
const FL_ZUSCHLAG = u(z("flZuschlag"));
const WY_MINDEST = u(z("wyMindest"));
const WY_ANTEIL = p(z("wyAnteil") * 100);
const VORAUS = u(z("vorausSchwelle"));
const NEC = u(z("necSchwelle"));
const NEC27 = u(z("necSchwelle2027"));
const STRAFE_1065 = u(z("strafe1065"));
const STRAFE_1065_NEU = u(z("strafe1065Neu"));
const STRAFE_1065_JAHR = z("strafe1065NeuJahr");
/** Clause on the Form 1065 penalty: old and new amount, by the year the return is due. */
const STRAFE_1065_TEXT = `${STRAFE_1065} for returns due in ${STRAFE_1065_JAHR - 1}, ${STRAFE_1065_NEU} for returns due in ${STRAFE_1065_JAHR} (Rev. Proc. 2025-32)`;
const ANTEIL_5472 = p(z("anteil5472"));
const JAHRESBETREUUNG = SAETZE_BETRAEGE.en.jahresbetreuung;

/** Sources of this article, retrieved on 23 December 2026 — the tool’s first, in its order (same addresses as in German). */
const QUELLEN: GlobalQuelle[] = [
  { titel: "IRS — Instructions for Form 5472 (Rev. 12/2026)", url: "https://www.irs.gov/instructions/i5472" },
  { titel: "IRS — Instructions for Form 1120 (2025)", url: "https://www.irs.gov/instructions/i1120" },
  { titel: "IRS — Instructions for Form 7004 (Rev. 12/2025)", url: "https://www.irs.gov/instructions/i7004" },
  { titel: "IRS — Instructions for Form 1065 (2025)", url: "https://www.irs.gov/instructions/i1065" },
  { titel: "IRS — Internal Revenue Bulletin 2025-45, Rev. Proc. 2025-32", url: "https://www.irs.gov/irb/2025-45_IRB" },
  { titel: "IRS — Instructions for Forms 8804, 8805 and 8813 (12/2026)", url: "https://www.irs.gov/instructions/i8804" },
  { titel: "IRS — Instructions for Form 1040-NR (2025)", url: "https://www.irs.gov/instructions/i1040nr" },
  { titel: "IRS — Instructions for Form 1120-F (2025)", url: "https://www.irs.gov/instructions/i1120f" },
  { titel: "IRS — Report of Foreign Bank and Financial Accounts (FBAR)", url: "https://www.irs.gov/businesses/small-businesses-self-employed/report-of-foreign-bank-and-financial-accounts-fbar" },
  { titel: "IRS — Instructions for Forms 1099-MISC and 1099-NEC (12/2026)", url: "https://www.irs.gov/instructions/i1099mec" },
  { titel: "IRS — Rev. Proc. 2026-35, Inflation Adjusted Items for 2027", url: "https://www.irs.gov/pub/irs-drop/rp-26-35.pdf" },
  { titel: "IRS — Publication 509 (2027), Tax Calendars", url: "https://www.irs.gov/publications/p509" },
  { titel: "IRS — General Instructions for Forms W-2 and W-3 (2026)", url: "https://www.irs.gov/instructions/iw2w3" },
  { titel: "IRS — About Form 8822-B", url: "https://www.irs.gov/forms-pubs/about-form-8822-b" },
  { titel: "FinCEN — Beneficial Ownership Information Reporting", url: "https://www.fincen.gov/boi" },
  { titel: "Delaware Division of Corporations — Franchise Taxes", url: "https://corp.delaware.gov/paytaxes/" },
  { titel: "Delaware Division of Corporations — Alternative Entity Tax", url: "https://corp.delaware.gov/alt-entitytaxinstructions/" },
  { titel: "Delaware Division of Corporations — How to Calculate Franchise Taxes", url: "https://corp.delaware.gov/frtaxcalc/" },
  { titel: "Delaware Code, Title 6, Chapter 18, Subchapter XI — Annual Tax (section 18-1107)", url: "https://delcode.delaware.gov/title6/c018/sc11/index.html" },
  { titel: "Delaware General Assembly — House Bill 400 (signed on 21 May 2026)", url: "https://legis.delaware.gov/BillDetail/143069" },
  { titel: "Delaware General Assembly — House Bill 400, Session Law Chapter 273 (Sections 23 and 45)", url: "https://legis.delaware.gov/json/BillDetail/GenerateHtmlDocumentSessionLaw?sessionLawId=143069&docTypeId=13&sessionLawName=chp273" },
  { titel: "Florida Statutes 2026, section 605.0212 — LLC annual report", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0212" },
  { titel: "Florida Statutes 2026, section 605.0213 — LLC fees", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0213" },
  { titel: "Florida Statutes 2026, section 605.0714 — administrative dissolution (LLC)", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0714" },
  { titel: "Florida Statutes 2026, section 607.1622 — corporation annual report", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.1622" },
  { titel: "Florida Statutes 2026, section 607.0122 — corporation fees", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.0122" },
  { titel: "Florida Statutes 2026, section 607.193 — supplemental corporate fee and late charge", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.193" },
  { titel: "Florida Statutes 2026, section 607.1420 — administrative dissolution (corporation)", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.1420" },
  { titel: "Florida Department of Revenue — Corporate Income Tax", url: "https://floridarevenue.com/taxes/taxesfees/Pages/corporate.aspx" },
  { titel: "Wyoming Secretary of State — Annual Report", url: "https://wyobiz.wyo.gov/Business/AnnualReport.aspx" },
  { titel: "Wyoming Secretary of State — Business FAQ", url: "https://sos.wyo.gov/faqs.aspx?root=BUS" },
  { titel: "FinCEN — Report Foreign Bank and Financial Accounts (FBAR)", url: "https://www.fincen.gov/report-foreign-bank-and-financial-accounts" },
];

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/us-llc-deadlines",
  sprache: "en",
  schwester: "/business/wissen/us-llc-fristen",
  art: "wissen",
  seo: {
    titel: "US LLC deadlines for foreign owners: planner — FIAON Global",
    beschreibung: "US LLC deadlines for foreign owners: Form 5472, 1065, 1120, annual reports, franchise tax, FBAR. The planner builds your three-year calendar (.ics).",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 57",
  auge: "Knowledge · Deadlines",
  h1: "US LLC deadlines.",
  h1b: "Federal, state and account deadlines in one calendar.",
  lead: "US LLC deadlines come from three places: the US tax authority (IRS), the state of formation and, where the company holds accounts outside the US, the federal agency FinCEN. This page sets out each deadline with its official source. The deadline planner turns your state, entity type and date of formation into a deadline calendar for three calendar years, with a calendar file to import.",
  ziffern: [
    { wert: "15 April", label: "Form 5472, Form 1120 and the FBAR for a calendar-year company" },
    { wert: STRAFE_5472, label: "IRS penalty for each missing Form 5472" },
    { wert: FBAR_SCHWELLE, label: "FBAR filing once accounts outside the US exceed this amount combined" },
  ],
  blick: [
    ["Federal (IRS)", "Form 5472 with pro forma 1120, Form 1065 or Form 1120, depending on the entity type"],
    ["State", "Delaware 1 June (LLC) or 1 March (corporation), Florida 1 May, Wyoming in the month of formation"],
    ["Accounts outside the US", `FBAR above ${FBAR_SCHWELLE} combined; 15 April, automatically extended to 15 October`],
    ["Extension", "Form 7004: six more months for the return, not for payment"],
    ["Penalties", `${STRAFE_5472} for each missing Form 5472; in Florida a ${FL_ZUSCHLAG} late charge after 1 May`],
    ["Tool", "Deadline planner for three calendar years with a calendar file (.ics)"],
  ],
  kurz: `For a calendar-year company, a single-member LLC with a foreign owner files Form 5472 with a pro forma Form 1120 on 15 April, a multi-member LLC files Form 1065 on 15 March and a corporation files Form 1120 on 15 April. Form 7004 extends the time to file by six months. The state adds its own deadline: in Delaware the LLC annual tax of ${DE_LLC} on 1 June, in Florida the annual report by 1 May, in Wyoming on the first day of the month of formation. With accounts outside the US above ${FBAR_SCHWELLE}, the FBAR follows on 15 April.`,
  bloecke: [
    {
      typ: "text", id: "ueberblick", h2: "US LLC deadlines: three authorities, one calendar",
      absaetze: [
        "A US LLC has deadlines with three authorities. The US tax authority, the IRS, generally requires a federal return every year, even without revenue. The state of formation requires an annual report, an annual tax or both. If the company holds accounts outside the US, it also files the FBAR with FinCEN, an agency of the US Treasury. Paying employees or contractors in the US brings further filings.",
        "Which deadlines apply depends on three details: the entity type and its tax treatment, the state and the date of formation. A single-member LLC with a foreign owner files a different return from a multi-member LLC or a corporation. The date of formation sets the first tax year and, in Wyoming, the month of the annual report.",
        "This page sets out the deadlines for a company whose tax year is the calendar year. That is the usual case for founders from Germany, Austria and Switzerland: according to the IRS, a single-member LLC with a foreign owner uses the owner’s US tax year and, if the owner has none, the calendar year. Which forms each structure files is explained on the page on US LLC tax returns. This page is about the dates.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Deadline planner: your dates with a calendar file",
      lead: "Enter the state, entity type and date of formation, and choose the first year. The planner shows every deadline in the three calendar years with its date, authority and note. You import the dates as a calendar file (.ics), each with a reminder one week before. The result is a guide; agree the dates with your tax adviser.",
      rechner: "fristen-planer",
      name: "Deadline planner for US LLCs and corporations",
      beschreibung: "Turns the state, entity type and date of formation into the deadlines of a US LLC or corporation for three calendar years, with a calendar file (.ics).",
    },
    {
      typ: "tabelle", id: "kalender", h2: "Deadline calendar: the dates in a year",
      lead: "The recurring dates for a calendar-year company, sorted by date. The deadline planner shows which of them apply to your company.",
      kopf: ["Date", "Deadline", "Who", "Note"],
      zeilen: [
        ["31 January", "Form 1099-NEC for payments in the previous year", `Companies that paid a US contractor ${NEC} or more`, `Threshold for payments in 2026; for payments in 2027 it is ${NEC27}`],
        ["31 January", "Form 940, Forms W-2 and W-3, Form 941 for Q4", "Companies with employees in the US", "W-2 also to each employee"],
        ["1 March", "Delaware: annual report and franchise tax", "Corporations in Delaware", `Annual report ${DE_BERICHT}, tax of at least ${DE_MINDEST}`],
        ["15 March", "Form 1065 with Schedule K-1; Forms 8804 and 8805", "Multi-member LLCs; Forms 8804 and 8805 with a US trade or business", "Form 7004: 15 September; with books kept outside the US and Puerto Rico, 15 June without a request"],
        ["15 April", "Form 5472 with pro forma Form 1120", "Single-member LLCs with a foreign owner", "Form 7004: 15 October"],
        ["15 April", "Form 1120, with Form 5472 where required", "Corporations", "Form 7004: 15 October; the tax remains due on 15 April"],
        ["15 April", "FBAR (FinCEN Form 114)", `Companies with accounts outside the US above ${FBAR_SCHWELLE}`, "automatically extended to 15 October"],
        ["15 April, 15 June, 15 September, 15 December", "Corporation estimated tax; Form 8813", "Corporations; multi-member LLCs with a US trade or business", `Corporation if the expected tax is ${VORAUS} or more`],
        ["30 April, 31 July, 31 October", "Form 941 for Q1 to Q3", "Companies with employees in the US", "last day of the month after the quarter"],
        ["1 May", "Florida: annual report; corporations also Form F-1120", "Companies in Florida", `possible from 1 January; afterwards a ${FL_ZUSCHLAG} late charge, without a report dissolution on the fourth Friday in September`],
        ["1 June", "Delaware: LLC annual tax", "LLCs in Delaware", `${DE_LLC}; if late, ${u(z("deVerzug"))} and ${p(z("deVerzugProzent"))} a month`],
        ["15 June", "Form 1040-NR or Form 1120-F for the owners", "Owners of an LLC with a US trade or business: individuals without US wages, corporations without an office in the US", "with US wages or a US office: 15 April"],
        ["First day of the month of formation", "Wyoming: annual report with licence tax", "Companies in Wyoming", `at least ${WY_MINDEST}; dissolution after sixty days of delay`],
      ],
      fuss: [
        "Sources: IRS instructions for Forms 5472, 1120, 7004, 1065, 8804 and 1040-NR, IRS Publication 509, FinCEN, Division of Corporations (Delaware), Florida Statutes 2026, Florida Department of Revenue, Wyoming Secretary of State; as at 23 December 2026.",
        "If an IRS deadline falls on a Saturday, Sunday or legal holiday in Washington, D.C., the next business day applies.",
      ],
    },
    {
      typ: "text", id: "bund", h2: "Federal deadlines of the IRS: Form 5472, 1120 and 1065",
      absaetze: [
        `For tax purposes, a single-member LLC with a foreign owner is not a separate taxpayer. For IRS reporting, however, it counts as a corporation: for every year with reportable transactions it files Form 5472 with a pro forma Form 1120. A contribution already counts, for example when the owner pays a fee for the company, so in practice this applies almost every year. The filing is due on the fifteenth day of the fourth month after the tax year, so on 15 April with a calendar year. The instructions require a fax to 855-887-7737 or post to a dedicated IRS address in Ogden; electronic filing is not possible. Where the filing is missing, the IRS assesses ${STRAFE_5472} per form. If it is still missing more than ninety days after an IRS notice, a further ${STRAFE_5472} is added for each period of thirty days or part of one.`,
        `A corporation files Form 1120, also on 15 April. This includes an LLC that has elected corporate tax treatment on Form 8832. If a foreign shareholder holds at least ${ANTEIL_5472} and there were reportable transactions with that shareholder, Form 5472 is attached. If the corporation expects a tax of ${VORAUS} or more, it pays estimated tax during the year in four instalments: on the fifteenth day of the fourth, sixth, ninth and twelfth months.`,
        `For tax purposes, a multi-member LLC is a partnership. It files Form 1065 with a Schedule K-1 for each partner, due on the fifteenth day of the third month, so on 15 March. For a late return, the IRS assesses a penalty for each partner and each month or part of a month, for a maximum of twelve months: ${STRAFE_1065_TEXT}. If the LLC has income from a US trade or business, it withholds tax on the foreign partners’ share: in instalments with Form 8813 on 15 April, 15 June, 15 September and 15 December, and in the annual filing on Forms 8804 and 8805 on 15 March. If it keeps its books outside the US and Puerto Rico, 15 June applies to Form 1065 and to Forms 8804 and 8805 without a request; the return then carries a statement to that effect.`,
        "With income from a US trade or business, owners who are individuals file Form 1040-NR themselves. Without US wages subject to withholding it is due on the fifteenth day of the sixth month, so on 15 June with a calendar year; with US wages, on 15 April. If an owner is a corporation, such as a GmbH, it files Form 1120-F instead of Form 1040-NR: on 15 June without an office in the US, on 15 April with one. Whether there is income from a US trade or business depends on the facts, such as staff, an office or a warehouse in the US. Agree this with your tax adviser.",
      ],
    },
    {
      typ: "text", id: "verlaengerung", h2: "Extension with Form 7004: what it extends",
      absaetze: [
        "Form 7004 generally extends the time to file Form 1120, Form 1065 and the pro forma 1120 with Form 5472 by six months: from 15 April to 15 October and from 15 March to 15 September. The request must be filed no later than the regular due date. A single-member LLC with a foreign owner writes “Foreign-owned U.S. DE” on the request and sends it to the same fax number or address as the filing itself. A multi-member LLC that keeps its books outside the US already has until 15 June; Form 7004 then extends this to 15 September.",
        "The extension covers the return only. Any tax is payable by the original due date; Form 7004 does not extend the time to pay. The FBAR needs no request, as it is automatically extended to 15 October. Form 7004 does not extend the annual report and annual tax in Delaware, Florida and Wyoming; for the F-1120 in Florida there is a separate request (Form F-7004).",
        "If an IRS deadline falls on a Saturday, Sunday or legal holiday in Washington, D.C., filing on the next business day counts as timely. For tax year 2025, Form 1065 was therefore timely until 16 March 2026, as 15 March was a Sunday. The deadline planner shows the statutory date and marks weekends for IRS due dates. Filing by the statutory date is timely in every case.",
      ],
    },
    {
      typ: "text", id: "staaten", h2: "Annual report and franchise tax: Delaware, Florida, Wyoming",
      absaetze: [
        `Delaware: an LLC pays a fixed annual tax, due on 1 June for the previous year. Since tax year 2026 it has been ${DE_LLC} (House Bill 400); for tax year 2025 it was ${DE_LLC_ALT}, due on 1 June 2026. Delaware does not prorate it, so the full amount is due for the year of formation too. Delaware does not require an annual report from the LLC. A corporation files its annual report (${DE_BERICHT}) by 1 March and pays the franchise tax, at least ${DE_MINDEST} under the authorised shares method or ${DE_KAPITAL} under the assumed par value capital method. If late, ${DE_VERZUG} are added.`,
        `Florida: LLCs and corporations file an annual report every year between 1 January and 1 May, for the first time in the year after the year in which the formation took effect. The effective date is shown in the register of the Florida Department of State; if the formation document names no other date, it is the day of filing. The fee is ${FL_LLC} for an LLC and ${FL_CORP} for a corporation; after 1 May, a ${FL_ZUSCHLAG} late charge is added. If the report is still missing on the third Friday in September, the state dissolves the company on the fourth Friday in September. A corporation also files the F-1120 tax return with the Florida Department of Revenue every year, even if no tax is due; with a calendar year it is due on 1 May. If an LLC is owned by a corporation, such as a GmbH, that corporation files the F-1120, even if the LLC is its only link to Florida.`,
        `Wyoming: the annual report is due each year on the first day of the month in which the company was formed. A formation on 16 March 2026 leads to the first report on 1 March 2027. With the report, the company pays the licence tax: ${WY_MINDEST} or ${WY_ANTEIL} of the assets located in Wyoming, whichever is greater. From the second day of the following month it is delinquent; if the report is more than sixty days late, the state dissolves the company.`,
        "Other states have their own dates and fees. If the company is also registered in a second state, for example because its office is there, that state’s deadlines apply as well; in Florida, a company from another state that is registered there also files the annual report.",
      ],
    },
    {
      typ: "text", id: "fbar", h2: "FBAR deadline: accounts outside the US",
      absaetze: [
        `Under US law, a US company is a US person. The IRS names the LLC expressly: if it holds accounts outside the US and their combined value exceeded ${FBAR_SCHWELLE} at any time during the calendar year, it reports these accounts on the FBAR (FinCEN Form 114). What counts is the highest combined balance of all accounts, even on a single day. Whether an account produces income makes no difference.`,
        "The FBAR is due on 15 April for the previous year and is automatically extended to 15 October; no request is needed. It is filed electronically through FinCEN’s BSA E-Filing System, not with the tax return to the IRS. Anyone transferring company funds to an account in Europe should therefore check the highest balance each year.",
      ],
    },
    {
      typ: "text", id: "weitere", h2: "Further deadlines: contractors, employees, changes",
      absaetze: [
        `If the company pays a US person who is not its employee the threshold amount or more in a year for services, it reports this on Form 1099-NEC by 31 January of the following year. Payments to corporations generally do not count, payments to attorneys do. The threshold amount is ${NEC} for payments in 2026 and ${NEC27} for payments in 2027; after that, the IRS adjusts it for inflation. For 2026 the deadline is 1 February 2027, because 31 January falls on a Sunday. Payments to foreign recipients for services in the US follow a different route (Form 1042-S).`,
        "Employees in the US bring payroll filings: Form 941 for each quarter on the last day of the following month, so on 30 April, 31 July, 31 October and 31 January. Form 940 and the W-2 for each employee are due on 31 January, as are the W-2 forms with Form W-3 to the Social Security Administration (SSA). For the 2026 W-2 forms, the IRS gives 1 February 2027, as 31 January is a Sunday. If the withheld tax has been deposited in full and on time, Forms 940 and 941 may be filed by the tenth day of the following month. Deposits of withheld tax follow their own dates (IRS Publication 15).",
        "If the responsible party for the EIN changes, the company reports this on Form 8822-B within sixty days. The same form also records a new business address.",
        "One deadline no longer applies: the BOI report to FinCEN. Companies formed in the United States have been exempt since 26 March 2025; the final rule has applied since 14 August 2026. Only foreign companies registered in a US state still have to report.",
      ],
    },
    {
      typ: "etappen", id: "erstes-jahr", h2: "The first year: from formation to the first filing",
      lead: "Example: a single-member LLC with an owner from Germany, formed in Delaware on 16 March 2026, with a business account in Europe.",
      etappen: [
        { titel: "Formation", dauer: "16 March 2026", text: "The formation document takes effect. Tax year 2026 begins, and so does the state’s annual tax. Even the contribution made on formation is reportable on Form 5472." },
        { titel: "Recording transactions", dauer: "ongoing", text: "Contributions, distributions, loans and payments between owner and company belong in Form 5472. Recording them during the year prepares the April filing." },
        { titel: "Federal filing", dauer: "15 April 2027", text: "Form 5472 with pro forma Form 1120 for tax year 2026, by fax or post. If more time is needed, Form 7004 is filed no later than this day; 15 October 2027 then applies." },
        { titel: "FBAR", dauer: "15 April 2027", text: `If the combined balance of the accounts outside the US exceeded ${FBAR_SCHWELLE} in 2026, the company reports them to FinCEN. The deadline is automatically extended to 15 October 2027.` },
        { titel: "Delaware annual tax", dauer: "1 June 2027", text: `${DE_LLC} annual tax for tax year 2026, even though the company was only formed in March.` },
        { titel: "Following years", dauer: "every year", text: "The same dates recur for the previous year in each case. The deadline planner puts them in your calendar for three years." },
      ],
    },
    {
      typ: "text", id: "verpasst", h2: "Missed a deadline: penalties and the way back",
      absaetze: [
        `The consequences of a missed deadline differ. For Form 5472 the IRS assesses ${STRAFE_5472} per form; for Form 1065, for each partner and each month or part of a month, ${STRAFE_1065_TEXT}. Delaware charges ${DE_VERZUG}. Florida adds a ${FL_ZUSCHLAG} late charge after 1 May; if the report is still missing on the third Friday in September, the state dissolves the company on the fourth Friday in September. In Wyoming the state dissolves the company if the report is more than sixty days late.`,
        "If you have missed a deadline, file as soon as possible. For Form 1065 the instructions provide that if the company receives a penalty notice after filing, it may send an explanation, and the IRS checks whether there is reasonable cause. A dissolved company can be reinstated on application, in Wyoming only within two years of dissolution; the routes are described on the page on reinstating a US LLC under “Read on”.",
        "The safeguard is a calendar with every date, set up on the day of formation, with a reminder before each deadline. The deadline planner above provides both as a calendar file, with a reminder one week before. For filings prepared by your tax adviser, allow several weeks more.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        `Included in the first year of your engagement: ${klein(PFLICHTENKALENDER)}, and ${klein(ERSTE_US_MELDUNG)}, prepared by a US accountant (CPA) from our partner network.`,
        `From the second year your company incurs running costs: state fee, registered agent and the annual US filing. On request, annual administration covers these for ${JAHRESBETREUUNG} a year; it does not renew automatically.`,
      ],
      punkte: [
        `${TEIL.ihrTeil}: You report contributions, distributions and new accounts; your tax return at home rests with your tax adviser.`,
        `${TEIL.bedingung}: In Florida, 1 May 2027 is a Saturday. Plan the annual report for Friday, 30 April 2027, at the latest.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "The deadline planner calculates for a company whose tax year is the calendar year, with the rules that applied on 23 December 2026. What counts is what the IRS, FinCEN and the state publish; you will find it in the sources.",
        "Not in the plan: state deadlines for payroll and sales tax, the deadlines of a second state, filings on payments to foreign recipients (Form 1042-S), and filings in your country of residence.",
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
        `${satz("S8", "en")} ${satz("S10", "en")}`,
        "The regulations are stated as at 23 December 2026. Rules, fees and thresholds may change. This page explains the fundamentals. Independently licensed tax advisers and lawyers handle your individual case.",
      ],
    },
  ],
  fragen: [
    { f: "Which deadlines does a US LLC have each year?", a: `Usually at least two: a federal filing with the IRS and a state deadline. For a calendar-year company, the federal filing is due on 15 April for a single-member LLC with a foreign owner (Form 5472) and on 15 March for a multi-member LLC (Form 1065). The state follows with an annual report or annual tax, in Delaware on 1 June. Accounts outside the US above ${FBAR_SCHWELLE} add the FBAR, and employees add the payroll filings.` },
    { f: "Which US deadlines fall in 2027?", a: "For tax year 2026, if it is the calendar year: on 1 March 2027 the annual report and franchise tax of a Delaware corporation, on 15 March 2027 Form 1065, on 15 April 2027 Form 5472 with pro forma Form 1120 or Form 1120, and the FBAR, on 1 June 2027 the annual tax of a Delaware LLC. Form 7004 extends the federal returns to 15 September or 15 October 2027. In Florida the annual report is due by 1 May 2027, in Wyoming on the first day of the month of formation." },
    { f: "Does Form 7004 also extend the FBAR deadline?", a: "No. Form 7004 applies to tax returns such as Form 1120, Form 1065 and the pro forma 1120 with Form 5472. The FBAR is a report to FinCEN and is automatically extended from 15 April to 15 October without a request. Neither extends the deadlines of Delaware, Florida and Wyoming." },
    { f: "Does my LLC have to file for the year of formation?", a: "Yes. The first federal filing covers the year of formation, even if the company was formed in December; for Form 5472, the contribution made on formation is already reportable. In Delaware, the LLC annual tax for the year of formation is due in full. Florida and Wyoming require the first annual report in the year after formation." },
    { f: "When is the first annual report due after formation?", a: "That depends on the state. In Florida, between 1 January and 1 May of the year after the year in which the formation took effect. In Wyoming, on the first day of the month of formation in the following year, so on 1 March for a formation in March. Delaware requires no annual report from an LLC, only the annual tax on 1 June; a corporation files one by 1 March." },
    { f: "What applies if a US deadline falls on a weekend?", a: "For IRS deadlines, the next business day that is not a holiday in Washington, D.C. then applies. For tax year 2025, Form 1065 was therefore timely until 16 March 2026. FinCEN and the states have their own rules; the deadline planner always shows the statutory date." },
    { f: "Does the BOI report still belong in the deadline calendar?", a: "Not for companies formed in the United States. FinCEN exempted them from reporting on 26 March 2025; the final rule has applied since 14 August 2026. Only foreign companies registered in a US state still have to report." },
    { f: "How do I get the US deadlines into my calendar?", a: "The FIAON Global deadline planner turns your state, entity type and date of formation into the dates for three calendar years. With the calendar file (.ics) you import them into your calendar, for example Outlook, Apple Calendar or Google Calendar, each with a reminder one week before." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/llc-tax-returns", "/en/business/knowledge/form-5472", "/en/business/us-compliance", "/en/business/knowledge/reinstate-or-dissolve-us-llc", "/en/business/knowledge/us-llc-year-end-records", "/en/business/knowledge/us-state-changes-2027"],
  quellen: QUELLEN,
};
