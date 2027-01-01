// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KNOWLEDGE: US LLC ANNUAL COSTS — WITH A CALCULATOR FOR YEARS 1 TO 3 (25.11.2026, E-530, FG · 65)
//
// Die englische Schwester von ../../e530/us-llc-laufende-kosten.ts. Hauptsuchwort EN „US LLC annual costs“ (Titel, H1, Lead,
// Kurz, erste H2); daneben „LLC annual fees by state“, „registered agent cost per year“, „Form 5472 cost“, „Delaware/
// Wyoming/Florida LLC annual cost“, „California $800 LLC tax“, „forming an LLC in December“.
//
// Britisches Englisch, nicht Wort für Wort übersetzt, inhaltlich identisch: dieselben Bausteine in derselben Reihenfolge,
// dieselben ids, gleich viele Absätze, Punkte, Zeilen, Etappen, Fragen, Blick-Zeilen und Kennziffern; dieselben Quellen in
// derselben Reihenfolge. Alle Zahlen kommen aus dem Werkzeug (LJK_ZAHLEN und seine Rechenfunktionen) und aus
// LJK_SEITE_ZAHLEN der deutschen Fassung — keine getippte Zahl Dritter. Fachprüfung und Fundstellen: Kopf der deutschen
// Fassung und von werkzeuge/llc-jahreskosten.ts (Stand 25.11.2026).
// Wortwand EN: kein „up to“, kein „interest“ neben einer Zahl, keine Ziffer vor days/months, kein „recommend“, „advice“,
// „simple“, „free“, „price“, „cheap“, „discount“, „tier“, „order“, „stage“, „you get“; Eigennamen der Staaten wie „Articles
// of Organization“, „State Business License“ und „License Tax“ bleiben in der amtlichen Schreibung.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";
import { SAETZE_BETRAEGE, SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../../fiaon-global-saetze";
import { WERKZEUG, LJK_KURS_DATUM, LJK_STAAT_NAME, LJK_STAND, LJK_ZAHLEN, CA_ERST, caErsteSteuer, flBericht, irsFaelligkeit } from "../../werkzeuge/llc-jahreskosten";
import { datumText, eurText, prozentText, usdText } from "../../werkzeuge/kern";
import { LJK_BOI_AB, LJK_HB400, LJK_SEITE_QUELLEN, LJK_SEITE_ZAHLEN, ljkBeispiel, ljkGruendung, ljkSumme } from "../../e530/us-llc-laufende-kosten";

/** Date of the last change in substance (E-641, California); first published on 23 December 2026. */
const S = "2026-12-24";
const ERSCHIENEN = "2026-12-23";
const P = EIN_PRODUKT.en;
/** Step 1 of the fixed narrative — sentence and “your part” from the one source (E-510). */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.en.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.en.teile;
/** “Compliance calendar …” from the list of what the engagement includes in the first year — imported, never retyped. */
const PFLICHTENKALENDER = P.enthalten.find((x) => x.startsWith("Compliance calendar"))!;

/** English titles for the page’s own sources (same addresses and order as the German page). */
const QUELLEN_EN: Record<keyof typeof LJK_SEITE_QUELLEN, GlobalQuelle> = {
  flAgent: { titel: "Florida Statutes 2026, § 605.0113 — Registered agent", url: LJK_SEITE_QUELLEN.flAgent.url },
  deAgent: { titel: "Delaware Code, Title 6, Chapter 18, Subchapter I — Registered office and registered agent (§ 18-104)", url: LJK_SEITE_QUELLEN.deAgent.url },
  ein: { titel: "IRS — Employer Identification Number", url: LJK_SEITE_QUELLEN.ein.url },
  boi: { titel: "FinCEN — Beneficial Ownership Information", url: LJK_SEITE_QUELLEN.boi.url },
  ao138: { titel: "German Fiscal Code (AO), section 138 — notification of business activities", url: LJK_SEITE_QUELLEN.ao138.url },
};

// ── Figures from the tool (one source for calculator and text) ─────────────
const Z = LJK_ZAHLEN;
const SZ = LJK_SEITE_ZAHLEN;
const V = WERKZEUG.vorgabe;
const u = (n: number) => usdText(n, "en");
const p = (n: number) => prozentText(n, "en");
const d = (iso: string) => datumText(iso, "en");
const e = (n: number) => eurText(n, "en");
const k4 = (n: number) => n.toLocaleString("en-GB", { minimumFractionDigits: 4, maximumFractionDigits: 4 });

const BSP = {
  delaware: ljkBeispiel("delaware"), wyoming: ljkBeispiel("wyoming"), florida: ljkBeispiel("florida"),
  nevada: ljkBeispiel("nevada"), texas: ljkBeispiel("texas"), kalifornien: ljkBeispiel("kalifornien"),
};
const DEL = BSP.delaware;
const J0 = DEL.j0;
const AGENT = Number(V.agent);
const CPA = Number(V.steuerberater);
const UMSATZ = Number(V.umsatz);
const WY_GRENZE = Math.round(Z.wyMindest.wert / Z.wySatz.wert);
const LAUFEND = DEL.summen[1];
const DREI = ljkSumme(DEL.summen);
const DREI_STAAT = ljkSumme(DEL.staatSummen);
const EURO_LAUFEND = Math.round(LAUFEND / Z.kurs.wert);
const DE_ERST = `${J0 + 1}-06-01`;

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/us-llc-annual-costs",
  sprache: "en",
  schwester: "/business/wissen/us-llc-laufende-kosten",
  art: "wissen",
  seo: {
    titel: "US LLC annual costs: calculator for years 1–3 — FIAON Global",
    beschreibung: "US LLC annual costs: state fees in six states, registered agent and Form 5472. Calculator for years 1 to 3 in dollars and euros.",
  },
  stand: S,
  erschienen: ERSCHIENEN,
  kennung: "FG · 65",
  auge: "Knowledge · Running costs",
  h1: "US LLC annual costs.",
  h1b: "Years 1 to 3, six states compared.",
  lead: `The annual costs of a US LLC depend mainly on three obligations, not on revenue: the state’s annual fee or tax, the registered agent and the annual US filing, Form 5472 with Form 1120. Only Texas and California charge more above certain revenue levels. For a Delaware LLC in our example, that comes to ${u(LAUFEND)} a year from the second year. The calculator shows years 1 to 3 for six states in dollars and euros, with every due date as a calendar date.`,
  ziffern: [
    { wert: `${u(Z.wyMindest.wert)} – ${u(Z.caSteuer.wert)}`, label: `minimum state charge per year from the second year, from Wyoming to California; in Texas ${u(0)} at or below the revenue threshold` },
    { wert: u(LAUFEND), label: "running costs per year in the Delaware example: state, registered agent and Form 5472" },
    { wert: u(Z.irsStrafe.wert), label: "IRS penalty for each missed Form 5472" },
  ],
  blick: [
    ["To the state", `Wyoming at least ${u(Z.wyMindest.wert)} · Florida ${u(flBericht())} · Nevada ${u(Z.nvListe.wert + Z.nvLizenz.wert)} · Delaware ${u(Z.deSteuerNeu.wert)} · California at least ${u(Z.caSteuer.wert)}, or ${u(Z.caSteuerErst.wert)} for a first tax year beginning in ${CA_ERST.en}`],
    ["Texas", `no franchise tax on revenue at or below ${u(Z.txSchwelle.wert)}, but a Public Information Report every year`],
    ["Registered agent", `published fees of ${u(Z.raMin.wert)} to ${u(Z.raMax.wert)} a year`],
    ["Form 5472 with 1120", `published fees of ${u(Z.cpaMin.wert)} to ${u(Z.cpaMax.wert)}; due on 15 April`],
    ["Even without revenue", "state fee, registered agent and US filing apply every year"],
    ["Responsible", "Fees and taxes are set by the states and the IRS"],
  ],
  kurz: `A US LLC has three fixed cost items every year, even without revenue: the state’s annual fee or tax (Wyoming at least ${u(Z.wyMindest.wert)}, Florida ${u(flBericht())}, Nevada ${u(Z.nvListe.wert + Z.nvLizenz.wert)}, Delaware ${u(Z.deSteuerNeu.wert)}, California at least ${u(Z.caSteuer.wert)}, or ${u(Z.caSteuerErst.wert)} for a first tax year beginning in ${CA_ERST.en}), the registered agent (published fees of ${u(Z.raMin.wert)} to ${u(Z.raMax.wert)}) and the US filing, Form 5472 with Form 1120, prepared by a US tax accountant (published fees of ${u(Z.cpaMin.wert)} to ${u(Z.cpaMax.wert)}). In the Delaware example, that is ${u(LAUFEND)} a year from the second year. Depending on your needs, a US address, bookkeeping and a tax accountant in your country of residence are extra.`,
  bloecke: [
    {
      typ: "text", id: "drei-posten", h2: "US LLC annual costs: three items, every year",
      absaetze: [
        "A US LLC incurs running costs for as long as it is on the state register, even if it does no business and has no revenue. Three items are mandatory. The state charges an annual fee or an annual tax, usually together with an annual report. In the six states on this page, every LLC needs a registered agent with an address in the state of formation, who accepts post from authorities and courts on its behalf. And the US tax authority, the IRS, expects Form 5472 with a Form 1120 every year from an LLC with one owner outside the United States, normally prepared by a US tax accountant.",
        `This page builds on the overview of formation costs and looks ahead: what does the company cost in its first, second and third year, and on which day does each amount fall due? The state fees come from the states’ own fee schedules and statutes, as at ${d(LJK_STAND)}. Registered agents and tax accountants have no official amounts; this page shows the published fees of several providers, each with a date and a source.`,
        `A US business address, a telephone number and bookkeeping are not mandatory items. They depend on how you use the company; in the calculator, you enter them as other costs. Two items cost nothing: the IRS issues the company’s tax number (EIN) without a fee, and since March 2025 an LLC formed in the United States no longer reports its beneficial owners to FinCEN; this became final on ${d(LJK_BOI_AB)}.`,
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Calculate your US LLC’s annual costs: years 1 to 3",
      lead: "Choose the state and the date of formation, and enter the fees of your registered agent and your US tax accountant. The calculator assigns each amount to the calendar year in which it falls due, converts it into euros and provides the dates as a calendar file. The result is an indication based on your details; fees and taxes are set by the state and the IRS.",
      rechner: "llc-jahreskosten",
      name: "Calculator for the annual costs of a US LLC",
      beschreibung: "Calculates the running costs of a US LLC for years 1 to 3 in six states, in dollars and euros, with due dates and a calendar file.",
    },
    {
      typ: "tabelle", id: "staaten", h2: "LLC running costs: six states compared",
      lead: `What each state charges for formation and every year after. The last column shows three years with the calculator’s example values: formation on ${d(String(V.gruendung))}, registered agent ${u(AGENT)} and Form 5472 for ${u(CPA)} a year.`,
      kopf: ["State", "Formation", "Each year to the state", "Due", "Three years in the example"],
      zeilen: [
        [LJK_STAAT_NAME.delaware.en, u(ljkGruendung(BSP.delaware)), `${u(Z.deSteuerNeu.wert)} annual tax, no annual report`, "1 June for the previous year", u(ljkSumme(BSP.delaware.summen))],
        [LJK_STAAT_NAME.wyoming.en, u(ljkGruendung(BSP.wyoming)), `${u(Z.wyMindest.wert)} or ${p(Z.wySatz.wert * 100)} of assets in Wyoming`, "first day of the month of formation", u(ljkSumme(BSP.wyoming.summen))],
        [LJK_STAAT_NAME.florida.en, u(ljkGruendung(BSP.florida)), `${u(flBericht())} annual report`, "1 January to 1 May", u(ljkSumme(BSP.florida.summen))],
        [LJK_STAAT_NAME.nevada.en, u(ljkGruendung(BSP.nevada)), `${u(Z.nvListe.wert + Z.nvLizenz.wert)} annual list and business licence`, "last day of the month of formation", u(ljkSumme(BSP.nevada.summen))],
        [LJK_STAAT_NAME.texas.en, u(ljkGruendung(BSP.texas)), `${u(0)} on revenue at or below ${u(Z.txSchwelle.wert)}; Public Information Report`, "15 May", u(ljkSumme(BSP.texas.summen))],
        [LJK_STAAT_NAME.kalifornien.en, u(ljkGruendung(BSP.kalifornien)), `${u(Z.caSteuer.wert)} annual tax, or ${u(Z.caSteuerErst.wert)} for a first tax year beginning in ${CA_ERST.en}; ${u(Z.caSoi.wert)} Statement of Information every two years`, "15 April; the first by the fifteenth day of the fourth month from filing", u(ljkSumme(BSP.kalifornien.summen))],
      ],
      fuss: [
        `Sources: Delaware Division of Corporations, Wyoming and Nevada Secretary of State, Florida Statutes, Texas Secretary of State and Comptroller, California Franchise Tax Board and Secretary of State; as at ${d(LJK_STAND)}. Excluding card and processing charges of the online portals.`,
        `Three years in the example: all amounts falling due in the calendar years ${J0} to ${J0 + 2}, including registered agent and Form 5472; Texas and California with ${u(UMSATZ)} revenue, California with ${u(caErsteSteuer(J0))} annual tax for the first tax year ${J0}. California also charges the LLC fee on California income of ${u(Z.caStufe1.wert)} or more; in Texas, the franchise tax above the revenue threshold depends on the margin.`,
      ],
    },
    {
      typ: "text", id: "delaware-wyoming-florida", h2: "Delaware, Wyoming, Florida: what falls due each year",
      absaetze: [
        `Delaware charges every LLC a flat annual tax of ${u(Z.deSteuerNeu.wert)} from tax year ${Z.deNeuAbJahr.wert}; for tax year ${Z.deNeuAbJahr.wert - 1} it was ${u(Z.deSteuerAlt.wert)}. The increase comes from House Bill 400, signed on ${d(LJK_HB400)}. The tax is due on 1 June for the previous year, at the new amount for the first time on ${d(`${Z.deNeuAbJahr.wert + 1}-06-01`)}. Delaware requires no annual report from an LLC, and the tax is not apportioned. If late, a ${u(Z.deVerzug.wert)} penalty plus ${p(Z.deVerzugProzent.wert)} a month on tax and penalty is added. Formation costs ${u(Z.deGruendung.wert)} in state fees.`,
        `Wyoming requires an annual report with License Tax every year. The tax is ${u(Z.wyMindest.wert)} or two-tenths of one mill on the dollar (${p(Z.wySatz.wert * 100)}) of the assets located and employed in Wyoming, whichever is higher. An LLC without an office, stock or equipment in Wyoming therefore pays ${u(Z.wyMindest.wert)}; the amount only rises above ${u(WY_GRENZE)} of assets there. The report is due on the first day of the month in which the LLC was formed, every year after formation. If it is sixty days overdue, the state dissolves the LLC. Formation costs ${u(Z.wyGruendung.wert)}.`,
        `Florida requires an annual report every year for ${u(flBericht())}: a ${u(Z.flBericht.wert)} fee and a ${u(Z.flZusatz.wert)} supplemental fee. It is due between 1 January and 1 May, for the first time in the year after formation. After 1 May, ${u(Z.flZuschlag.wert)} is added; an LLC that does not file at all risks dissolution. Formation costs ${u(Z.flArticles.wert + Z.flAgent.wert)}: ${u(Z.flArticles.wert)} for the Articles of Organization and ${u(Z.flAgent.wert)} for designating the registered agent. If the LLC is owned by a corporation, such as a German GmbH, that corporation files its own Florida return (Form F-1120), even if its only activity there is holding the LLC; the fee for this is extra.`,
        "In all three states, the law requires a registered agent with an address in the state, continuously and not only at formation. Anyone without an address there appoints a provider. That is the second fixed cost each year.",
      ],
    },
    {
      typ: "text", id: "nevada-texas-kalifornien", h2: "Nevada, Texas, California: what matters",
      absaetze: [
        `Nevada requires the initial list for ${u(Z.nvListe.wert)} and the State Business License for ${u(Z.nvLizenz.wert)} at formation; together with the Articles of Organization for ${u(Z.nvArticles.wert)}, that makes ${u(ljkGruendung(BSP.nevada))}. After that, the annual list and business licence are due every year by the last day of the month of formation, together ${u(Z.nvListe.wert + Z.nvLizenz.wert)}. If late, ${u(Z.nvListeVerzug.wert)} for the list and ${u(Z.nvLizenzVerzug.wert)} for the licence are added.`,
        `Texas levies a franchise tax, including on LLCs. On revenue at or below ${u(Z.txSchwelle.wert)}, no tax is due for the ${Z.txSchwelleVon.wert} and ${Z.txSchwelleBis.wert} reports, that is, those due on 15 May of those years; the threshold was previously ${u(SZ.txAlteSchwelle.wert)}. Since report year 2024, an LLC below the threshold no longer files a No Tax Due Report, but it does file a Public Information Report by 15 May every year, the first in the year after formation. Without it, the LLC can lose its right to transact business in Texas. Formation costs ${u(Z.txGruendung.wert)}.`,
        `California charges every LLC that is organised, registered or doing business there an annual tax of ${u(Z.caSteuer.wert)}. It applies even without revenue, until the LLC is cancelled. For the first tax year it is ${u(Z.caSteuerErst.wert)} if that year begins in ${CA_ERST.en} (Senate Bill 122). If it began in ${Z.caErstVon.wert - 1}, the full ${u(Z.caSteuer.wert)} applies; the earlier first-year exemption applied only to tax years beginning in ${SZ.caBefreitVon.wert} to ${SZ.caBefreitBis.wert}. The first payment is due on the fifteenth day of the fourth month from the date of filing, counting the month of filing as the first (filed on 18 June, due on 15 September). After that, it is due on 15 April each year. With California income of ${u(Z.caStufe1.wert)} or more in the tax year, the LLC fee is added: ${u(Z.caGebuehr1.wert)}, ${u(Z.caGebuehr2.wert)}, ${u(Z.caGebuehr3.wert)} or ${u(Z.caGebuehr4.wert)}, depending on the amount. The Statement of Information costs ${u(Z.caSoi.wert)} and is due within ninety days of filing, then every two years; if it is missing, the state imposes a ${u(Z.caSoiStrafe.wert)} penalty.`,
        `Important for founders with an LLC from Delaware, Wyoming or Florida: an LLC from another state that does business in California or is registered there also pays California’s annual tax. As a general rule, an LLC that does business in a second state registers there too (foreign qualification) and pays fees there as well, for example ${u(SZ.flAusland.wert + Z.flAgent.wert)} for authority in Florida (application and designation of the registered agent), ${u(SZ.wyAusland.wert)} in Wyoming and ${u(SZ.nvAusland.wert + Z.nvListe.wert + Z.nvLizenz.wert)} in Nevada including the initial list and business licence, followed by that state’s annual fees.`,
      ],
    },
    {
      typ: "text", id: "registered-agent", h2: "Registered agent: what it costs per year",
      absaetze: [
        "The registered agent is where authorities, courts and the state send their post to the LLC, with an address in the state of formation. It is required by law, in Delaware under 6 Del. C. § 18-104, in Florida under section 605.0113 of the Florida Statutes. Founders outside the United States appoint a provider for this; any change is notified to the state.",
        `Published fees on ${d(LJK_STAND)} ranged from ${u(Z.raMin.wert)} a year (one provider for Delaware) through ${u(Z.raMitte.wert)} to ${u(Z.raMax.wert)}. Two of the providers checked charge ${u(Z.raErstesJahr.wert)} in the first year and the full amount after that. For a comparison over several years, the fee from the second year is therefore what counts. The calculator uses ${u(AGENT)} as an example.`,
        "Forwarding matters more than the fee. Notices about the annual tax, the annual report and deadlines go to the registered agent, not to your address in Europe. If nobody reads or forwards this post, the due date stays the same.",
      ],
    },
    {
      typ: "text", id: "form-5472", h2: "Form 5472 and Form 1120: the cost of the annual US filing",
      absaetze: [
        "An LLC with a single owner outside the United States is treated by the IRS as a disregarded entity. It therefore files no income tax return of its own. It does, however, report its transactions with its owner every year: Form 5472, filed with a Form 1120 that shows only the name, address and a few items (pro forma). According to the IRS, reportable transactions include amounts paid or received in connection with formation, as well as contributions to and distributions from the company.",
        `The filing is due by the Form 1120 deadline, which for a tax year equal to the calendar year is 15 April of the following year; if that day falls on a weekend or public holiday, the next business day applies. Form 7004 extends the deadline if it is filed by the original due date. This filing cannot be made electronically, only by fax or post. For each missed Form 5472, the IRS can impose a ${u(Z.irsStrafe.wert)} penalty; if the failure continues more than ninety days after an IRS notice, a further ${u(Z.irsStrafe.wert)} is added for each further thirty-day period or part of one.`,
        `Published fees for this filing on ${d(LJK_STAND)} were ${u(Z.cpaMin.wert)} and ${u(Z.cpaMax.wert)} as flat fees, with a third provider quoting ${u(Z.cpaMitte.wert)} as a starting fee. All apply to the current year and an LLC with one owner. Missed years, bookkeeping and state returns are not included. Other returns and deadlines apply to an LLC with several owners.`,
      ],
    },
    {
      typ: "etappen", id: "jahr-1-bis-3", h2: "Year 1, year 2, year 3: when each amount falls due",
      lead: `Using the calculator’s example: a Delaware LLC formed on ${d(String(V.gruendung))}, registered agent ${u(AGENT)} and US tax accountant ${u(CPA)} a year.`,
      etappen: [
        { titel: "Formation", text: `On filing, you pay the state ${u(Z.deGruendung.wert)} for the certificate of formation and the registered agent its first annual fee. Year 1 therefore costs ${u(DEL.summen[0])}.` },
        { titel: "First year", text: `No annual tax falls due in the year of formation: the LLC pays the tax for ${J0} on ${d(DE_ERST)}. During this year, the transactions arise that later go into the first US filing, such as contributions and fees paid.` },
        { titel: "Second year", text: `Form 5472 with Form 1120 for ${J0} is due on ${d(irsFaelligkeit(J0))}; that day is a Saturday, so the deadline moves to the next business day. The ${u(Z.deSteuerNeu.wert)} annual tax follows on ${d(DE_ERST)}, plus the registered agent: ${u(LAUFEND)} in total, around ${e(EURO_LAUFEND)} at the reference rate.` },
        { titel: "Third year", text: `The same items for the previous year: ${u(DEL.summen[2])}. Over three years, that is ${u(DREI)}, of which ${u(DREI_STAAT)} goes to the state.` },
      ],
    },
    {
      typ: "text", id: "dezember", h2: "Forming in December: why the timing can cost money",
      absaetze: [
        `In Delaware, the annual tax applies to every year in which the LLC is on the register, and it is not apportioned. An LLC formed on ${d("2027-12-15")} pays the full ${u(Z.deSteuerNeu.wert)} on ${d("2028-06-01")} for just over two weeks in 2027, and another ${u(Z.deSteuerNeu.wert)} on ${d("2029-06-01")} for 2028. An LLC formed in January pays its first annual tax a year later.`,
        `In California, the first annual tax is due on the fifteenth day of the fourth month from filing, counting the month of filing. For a filing in October, November or December, that day falls in the following year, and the tax for the new year follows on 15 April of the same year: two annual tax payments in one calendar year. For an LLC formed in late ${Z.caErstVon.wert - 1}, that is ${u(Z.caSteuer.wert)} twice; for an LLC formed in late ${Z.caErstVon.wert}, it is ${u(Z.caSteuerErst.wert)} and ${u(Z.caSteuer.wert)}. There is one exception for the second half of December: if the first tax year lasts fifteen days or less and the LLC does no business in California during that time, no tax is due for that year (Revenue and Taxation Code § 17946).`,
        "In Florida, the first annual report is due between 1 January and 1 May of the year after formation; an LLC formed in December therefore files it a few months after registration. In Wyoming and Nevada, the due date follows the month of formation, and the amount does not depend on the timing. Whether a later formation date suits your plans depends on your contracts and your tax position; please agree this with your tax accountant.",
      ],
    },
    {
      typ: "text", id: "wohnsitzland", h2: "Living in Europe: euro exchange rate and costs at home",
      absaetze: [
        `All fees of the states, the registered agent and the US tax accountant are charged in US dollars. What they cost in euros depends on the exchange rate on the day of payment. The calculator uses the European Central Bank’s reference rate of ${d(LJK_KURS_DATUM)} by default: €1 = $${k4(Z.kurs.wert)}. If you work with a different rate, enter it yourself; the dollar amounts do not change.`,
        "There are also costs in your country of residence that no US authority sets, above all the tax accountant who includes the LLC in your tax returns. In Germany, the formation of a company abroad must also be notified to the tax office (section 138(2) of the German Fiscal Code). Austria and Switzerland have their own rules; if you work in Swiss francs, convert the euro total at your own rate. These costs depend on your tax accountant’s fees; the calculator includes them if you enter them as other costs.",
        "How the fees paid to US states and the registered agent are treated in your country of residence is not answered by any fee schedule. Please agree this with your tax accountant, if possible before you choose the state.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        GRUENDUNG.satz,
        `From the second year, you may continue with annual administration for ${SAETZE_BETRAEGE.en.jahresbetreuung} a year. It includes the state fee, registered agent, US address, US telephone number and Form 5472; it does not renew automatically.`,
      ],
      punkte: [
        PFLICHTENKALENDER,
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        `${TEIL.bedingung}: ${satz("S3", "en")} Fees and taxes are set by the state and the IRS.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "The calculator gives an indication based on your details, not an assessment. Fees and taxes are set by the states and the IRS; their notices are what count. Please discuss tax questions with your tax accountant.",
        "The registered agent and US tax accountant figures are published fees of several providers with a date, not official amounts. The calculator works for an LLC with one owner outside the United States, without portal charges and without taxes on profit.",
        "An LLC without business continues to cost money until it is cancelled with the state. If you no longer need the LLC, plan the cancellation and the final US filing together with your tax accountant.",
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
        satz("S8", "en"),
        `Figures as at ${d(LJK_STAND)}, checked against the pages of the Secretaries of State, the state tax authorities and the IRS. States may change fees and deadlines. This page explains the fundamentals. Independently licensed tax advisers and lawyers handle your individual case.`,
      ],
    },
  ],
  fragen: [
    { f: "What are the annual costs of a US LLC?", a: `Three items fall due every year: the state’s fee or tax (Wyoming at least ${u(Z.wyMindest.wert)}, Florida ${u(flBericht())}, Nevada ${u(Z.nvListe.wert + Z.nvLizenz.wert)}, Delaware ${u(Z.deSteuerNeu.wert)}, California at least ${u(Z.caSteuer.wert)}, or ${u(Z.caSteuerErst.wert)} for a first tax year beginning in ${CA_ERST.en}), the registered agent (published ${u(Z.raMin.wert)} to ${u(Z.raMax.wert)}) and Form 5472 with Form 1120 by a US tax accountant (published ${u(Z.cpaMin.wert)} to ${u(Z.cpaMax.wert)}). In the Delaware example, that is ${u(LAUFEND)} a year.` },
    { f: "What does a US LLC cost per year without revenue?", a: `Almost the same as with revenue. The state fee, registered agent and US filing apply for as long as the LLC is on the register. Only two of the states compared charge more with revenue: Texas levies a franchise tax on revenue above ${u(Z.txSchwelle.wert)}, and California charges an LLC fee on income of ${u(Z.caStufe1.wert)} or more.` },
    { f: "When do the annual costs of a US LLC end?", a: `Only when the LLC is cancelled with the state. California charges the ${u(Z.caSteuer.wert)} every year until the LLC is cancelled, and the other states also require their reports and fees for as long as the LLC is on the register. A dormant company therefore still costs money. If you no longer need the LLC, dissolve it formally rather than letting fees and surcharges build up.` },
    { f: "How much does a registered agent cost per year for an LLC?", a: `Published fees on ${d(LJK_STAND)} ranged from ${u(Z.raMin.wert)} to ${u(Z.raMax.wert)} a year; some providers charge ${u(Z.raErstesJahr.wert)} in the first year and more after that. A registered agent is mandatory in the six states on this page. It accepts post from authorities and courts for the LLC and forwards it.` },
    { f: "What does the annual Form 5472 with Form 1120 filing cost?", a: `Published fees of US tax accountants on ${d(LJK_STAND)} were ${u(Z.cpaMin.wert)} to ${u(Z.cpaMax.wert)} for the current year and one owner. Missed years take more work and are not included. If the filing is not made, the IRS can impose a ${u(Z.irsStrafe.wert)} penalty per form.` },
    { f: `Does a Delaware LLC have to pay California’s ${u(Z.caSteuer.wert)} annual tax?`, a: `Yes, if it does business in California or is registered there. The Franchise Tax Board charges the ${u(Z.caSteuer.wert)} annual tax to every LLC that is organised, registered or doing business in California, even without revenue. If the LLC’s first tax year begins in ${CA_ERST.en}, the tax for that year is ${u(Z.caSteuerErst.wert)}. The Delaware annual tax continues to apply alongside it.` },
    { f: "Why can forming an LLC in December cost more?", a: `Because some states charge the annual fee for the whole year of formation. In Delaware, an LLC formed in December pays the full ${u(Z.deSteuerNeu.wert)} for that year, due on 1 June of the following year. In California, a filing in October or later means two annual tax payments in the following year: ${u(Z.caSteuer.wert)} each if the LLC was formed in late ${Z.caErstVon.wert - 1}, or ${u(Z.caSteuerErst.wert)} and ${u(Z.caSteuer.wert)} if it was formed in late ${Z.caErstVon.wert}. In Wyoming and Nevada, only the due date follows the month of formation.` },
    { f: "What happens if an LLC does not pay its annual fee?", a: `Surcharges are added: in Delaware ${u(Z.deVerzug.wert)} plus ${p(Z.deVerzugProzent.wert)} a month, in Florida ${u(Z.flZuschlag.wert)} after 1 May, in Nevada ${u(Z.nvListeVerzug.wert)} and ${u(Z.nvLizenzVerzug.wert)}. If the report stays outstanding, the LLC risks dissolution; Wyoming dissolves the LLC after sixty days without a report. Reinstatement carries its own fee on top of all outstanding taxes, fees and surcharges: ${u(SZ.deRevival.wert)} in Delaware, ${u(SZ.wyWieder.wert)} in Wyoming and ${u(SZ.flWieder.wert)} in Florida. Wyoming allows it only within two years.` },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/costs", "/en/business/knowledge/registered-agent-address", "/en/business/knowledge/form-5472", "/en/business/knowledge/delaware-franchise-tax", "/en/business/knowledge/us-company-roadmap", "/en/business/knowledge/us-state-changes-2027"],
  quellen: [
    ...WERKZEUG.quellen,
    QUELLEN_EN.flAgent,
    QUELLEN_EN.deAgent,
    QUELLEN_EN.ein,
    QUELLEN_EN.boi,
    QUELLEN_EN.ao138,
  ],
};
