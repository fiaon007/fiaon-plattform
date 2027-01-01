// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KNOWLEDGE: DELAWARE FRANCHISE TAX — WITH CALCULATOR (25.11.2026, E-530, FG · 58)
//
// Die englische Schwester von ../../e530/delaware-franchise-tax.ts. Hauptsuchwort EN „Delaware franchise tax“ (Titel, H1,
// Lead, Kurz, mehrere H2); daneben „Delaware franchise tax calculator“, „Delaware franchise tax LLC“, „due date“,
// „assumed par value capital method“, „authorised shares method“, „annual report“.
//
// Britisches Englisch, nicht Wort für Wort übersetzt, inhaltlich identisch: dieselben Bausteine in derselben Reihenfolge,
// dieselben ids, gleich viele Absätze, Punkte, Zeilen, Etappen, Fragen, Blick-Zeilen und Kennziffern; dieselben Quellen in
// derselben Reihenfolge. Alle Zahlen kommen aus dem Werkzeug (WERKZEUG.zahlen und seine Rechenfunktionen) und aus
// DFT_ZAHLEN der deutschen Fassung — keine getippte Zahl Dritter, damit beide Sprachen und der Rechner gleich bleiben.
// Fachprüfung und Fundstellen: siehe Kopf der deutschen Fassung (Stand 25.11.2026), auch zu § 391(a)(8) (Strafe der Foreign
// Corporation: Gesetz 200 $, Seite der Division 250 $ — beide Stimmen genannt) und zur Vorjahres-Grundlage der Vorauszahlungen.
// Wortwand EN: kein „up to“ (Stufen als „or fewer“ / „above … to …“), kein „interest“ neben einer Zahl (der Aufschlag heißt
// „1.5% a month“), keine Ziffer vor days/months, kein „recommend“, „advice“, „simple“, „order“, „stage“, „you receive/get“.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../../fiaon-global-saetze";
import { WERKZEUG, llcSteuer, nennwertKapital, steuerNachAktien, steuerNachKapital } from "../../werkzeuge/delaware-franchise-tax";
import { datumText, prozentText, usdGenau, usdText, zahlText } from "../../werkzeuge/kern";
import { DFT_HB400, DFT_QUELLEN, DFT_ZAHLEN } from "../../e530/delaware-franchise-tax";

const S = "2026-12-23";
const P = EIN_PRODUKT.en;
/** Step 1 of the fixed narrative — sentence and “your part” from the one source (E-510). */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.en.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.en.teile;
/** “Compliance calendar …” from the list of what the engagement includes in the first year — imported, never retyped. */
const PFLICHTENKALENDER = P.enthalten.find((x) => x.startsWith("Compliance calendar"))!;

// ── Figures from the tool (one source for calculator and text) ─────────────
const Z = WERKZEUG.zahlen;
const V = WERKZEUG.vorgabe;
const u = (n: number) => usdText(n, "en");
const z = (n: number) => zahlText(n, "en");
const p = (n: number) => prozentText(n, "en");
const d = (iso: string) => datumText(iso, "en");

const LLC_ALT = llcSteuer(Z.llcNeuAbJahr.wert - 1);
const LLC_NEU = llcSteuer(Z.llcNeuAbJahr.wert);
const LLC_ERST = `${Z.llcNeuAbJahr.wert + 1}-06-01`;
const BERICHT = Z.bericht.wert;
const STRAFE = Z.verzugStrafe.wert;
const MONAT = p(Z.verzugProzentMonat.wert);
/** The example corporation the calculator shows on loading (WERKZEUG.vorgabe). */
const START = { aktien: Number(V.aktien), nennwert: Number(V.nennwert), ausgegeben: Number(V.ausgegeben), vermoegen: Number(V.vermoegen) };
const START_AKTIEN_STEUER = steuerNachAktien(START.aktien);
const START_BLOECKE = Math.ceil((START.aktien - Z.aktienStufe2Bis.wert) / Z.aktienBlock.wert);
const START_KAP = nennwertKapital([{ aktien: START.aktien, nennwert: START.nennwert }], START.vermoegen, START.ausgegeben)!;
const START_KAP_STEUER = steuerNachKapital(START_KAP.kapitalMikro).steuer;
/** The Division’s official example of the second method (frtaxcalc). */
const AMT = { aktien1: 1_000_000, par1: 1, aktien2: 250_000, par2: 5, vermoegen: 1_000_000, ausgegeben: 485_000 };
const AMT_KAP = nennwertKapital([{ aktien: AMT.aktien1, nennwert: AMT.par1 }, { aktien: AMT.aktien2, nennwert: AMT.par2 }], AMT.vermoegen, AMT.ausgegeben)!;
const AMT_ANGENOMMEN_MIKRO = Math.round(AMT_KAP.angenommen * 1e6);
const AMT_TEIL1 = (AMT.aktien1 * AMT_ANGENOMMEN_MIKRO) / 1e6;
const AMT_TEIL2 = AMT.aktien2 * AMT.par2;
const AMT_STEUER = steuerNachKapital(AMT_KAP.kapitalMikro);
const AMT_NACH_AKTIEN = steuerNachAktien(AMT.aktien1 + AMT.aktien2);

const VERZUG = `${u(STRAFE)} penalty plus ${MONAT} a month on tax and penalty`;

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/delaware-franchise-tax",
  sprache: "en",
  schwester: "/business/wissen/delaware-franchise-tax",
  art: "wissen",
  seo: {
    titel: "Delaware franchise tax calculator 2026 — FIAON Global",
    beschreibung: `Delaware franchise tax 2026 calculator: both methods for corporations, why the bill often looks high, the ${u(LLC_NEU)} LLC tax, due dates and penalties.`,
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 58",
  auge: "Knowledge · Delaware taxes",
  h1: "Delaware franchise tax.",
  h1b: "Both methods, due dates and penalties.",
  lead: `The Delaware franchise tax is the annual tax that Delaware charges corporations and LLCs formed in the state. It does not depend on profit or revenue. Since tax year ${Z.llcNeuAbJahr.wert}, an LLC pays a flat ${u(LLC_NEU)}. A corporation pays the lower amount from two calculation methods and files an annual report for ${u(BERICHT)}. The calculator shows both methods side by side, the due date as a calendar date and the consequences of paying late.`,
  ziffern: [
    { wert: u(LLC_NEU), label: `Annual tax for an LLC from tax year ${Z.llcNeuAbJahr.wert}, due on 1 June of the following year` },
    { wert: `${u(Z.aktienMindest.wert)} – ${u(Z.hoechst.wert)}`, label: "Franchise tax for a corporation per year, excluding large corporate filers" },
    { wert: "1 March", label: "Due date for the corporation’s annual report and tax for the previous year" },
  ],
  blick: [
    ["What it is", "Delaware’s annual tax on companies formed in the state, not a tax on profit"],
    ["LLC, LP, GP", `${u(LLC_NEU)} from tax year ${Z.llcNeuAbJahr.wert}, due on 1 June; no annual report`],
    ["Corporation", `The lower of two methods, ${u(Z.aktienMindest.wert)} to ${u(Z.hoechst.wert)}; annual report ${u(BERICHT)}`],
    ["Due", "Corporations on 1 March, LLCs on 1 June, each for the previous year"],
    ["If late", VERZUG],
    ["Responsible", "The Division of Corporations assesses the tax"],
  ],
  kurz: `The Delaware franchise tax is the State of Delaware’s annual tax on companies formed there. Since tax year ${Z.llcNeuAbJahr.wert}, an LLC pays a flat ${u(LLC_NEU)}, due on 1 June of the following year, with no annual report. A corporation pays the lower amount from two methods: the authorised shares method (${u(Z.aktienMindest.wert)} to ${u(Z.hoechst.wert)}) or the assumed par value capital method (${u(Z.kapitalJeMillion.wert)} per million or part of a million, minimum ${u(Z.kapitalMindest.wert)}). The annual report costs ${u(BERICHT)} on top; both are due on 1 March. Together with the annual report, the minimum for a full year is ${u(Z.aktienMindest.wert + BERICHT)}. Paying late adds a ${u(STRAFE)} penalty and ${MONAT} a month.`,
  bloecke: [
    {
      typ: "text", id: "ueberblick", h2: "Delaware franchise tax: what it is and who pays it",
      absaetze: [
        "For a corporation, the Delaware franchise tax is, in law, a charge for the right to exist as a corporation under Delaware law (8 Del. C. § 501); LLCs pay a separate annual tax (6 Del. C. § 18-1107). It has nothing to do with profit or revenue. It is charged for every tax year in which the company is active in the records of the Division of Corporations on any day between 1 January and 31 December. A company with no business at all pays it too.",
        "What a company pays depends on its legal form. A corporation (Inc.) pays a tax based on its shares or on its assumed capital and files an annual report every year. An LLC, a limited partnership (LP) and a general partnership (GP) pay a flat amount with no annual report. In everyday use both charges are called franchise tax; the statute calls the LLC charge the “annual tax”, and the Division refers to it as the “alternative entity tax”.",
        `Only a few corporations are exempt, chiefly non-profit corporations that are tax-exempt under section 501(c) of the US Internal Revenue Code (8 Del. C. § 501(b)). They pay no franchise tax but file the annual report for ${u(DFT_ZAHLEN.befreitBericht.wert)}. A corporation formed under the law of another state or country that is merely registered in Delaware (a foreign corporation, 8 Del. C. § 371(a)) pays no franchise tax under this chapter. It files an annual report by 30 June for ${u(DFT_ZAHLEN.auslandBericht.wert)} (§ 391(a)(8)).`,
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Calculate the Delaware franchise tax",
      lead: "Choose the legal form and the tax year. For a corporation, enter the figures from the certificate of incorporation and the balance sheet. The calculator shows both methods side by side and marks the one that applies. The result is a guide based on your details; the Division of Corporations assesses the tax.",
      rechner: "delaware-franchise-tax",
      name: "Delaware franchise tax calculator",
      beschreibung: "Calculates a corporation’s Delaware franchise tax under both methods, with the annual report, due date and estimated payments, and an LLC’s annual tax.",
    },
    {
      typ: "tabelle", id: "betraege", h2: `Delaware franchise tax ${Z.llcNeuAbJahr.wert}: amounts and due dates`,
      lead: "The overview shows what Delaware charges for each legal form. Each amount due relates to the tax year just ended.",
      kopf: ["Legal form", "Tax per year", "Annual report", "Due on", "If late"],
      zeilen: [
        ["Corporation, authorised shares method", `${u(Z.aktienMindest.wert)} for ${z(Z.aktienMindestBis.wert)} shares or fewer, ${u(Z.aktienStufe2.wert)} for ${z(Z.aktienMindestBis.wert + 1)} to ${z(Z.aktienStufe2Bis.wert)} shares, ${u(Z.aktienJeBlock.wert)} for each further ${z(Z.aktienBlock.wert)} shares or part of that number; maximum ${u(Z.hoechst.wert)}`, u(BERICHT), "1 March", VERZUG],
        ["Corporation, assumed par value capital method", `${u(Z.kapitalJeMillion.wert)} per million of capital or part of a million, minimum ${u(Z.kapitalMindest.wert)}; maximum ${u(Z.hoechst.wert)}`, u(BERICHT), "1 March", VERZUG],
        ["Large corporate filer", u(Z.grossFiler.wert), u(BERICHT), "1 March", VERZUG],
        ["LLC, LP, GP (formed or registered in Delaware)", `${u(LLC_NEU)} from tax year ${Z.llcNeuAbJahr.wert}; ${u(LLC_ALT)} for tax year ${Z.llcNeuAbJahr.wert - 1} and earlier`, "none", "1 June", VERZUG],
        ["Foreign corporation (registered in Delaware)", "no franchise tax", u(DFT_ZAHLEN.auslandBericht.wert), "30 June", `${u(DFT_ZAHLEN.auslandStrafe.wert)} penalty (8 Del. C. § 391(a)(8)); the Division’s page states ${u(DFT_ZAHLEN.auslandStrafeDivision.wert)}`],
      ],
      fuss: [
        "Sources: Division of Corporations (Franchise Taxes, How to Calculate Franchise Taxes, Alternative Entity Tax), 8 Del. C. §§ 391(a)(8) and 502 to 504, 6 Del. C. § 18-1107 and House Bill 400 (85 Del. Laws c. 273); figures as at 23 December 2026.",
        `A corporation that did not exist for the whole year pays a prorated tax (8 Del. C. § 503(d)). The LLC annual tax is never prorated. A GP pays it if it has filed a statement of partnership existence (6 Del. C. § 15-1208(a)). A large corporate filer is only a listed corporation with revenue or assets of at least ${u(Z.grossSchwelle.wert)}, and with revenue and assets of at least ${u(Z.grossSchwelleJe.wert)} each (§ 503(c)).`,
      ],
    },
    {
      typ: "text", id: "zwei-wege", h2: "Authorised shares method and assumed par value capital method",
      absaetze: [
        `A corporation pays the lower of two amounts (8 Del. C. § 503(a)). The first is the authorised shares method. It depends solely on the number of authorised shares in the certificate of incorporation, all classes together (§ 503(g)). For ${z(Z.aktienMindestBis.wert)} shares or fewer the tax is ${u(Z.aktienMindest.wert)}; for ${z(Z.aktienMindestBis.wert + 1)} to ${z(Z.aktienStufe2Bis.wert)} shares it is ${u(Z.aktienStufe2.wert)}. Each further ${z(Z.aktienBlock.wert)} shares, or part of that number, adds ${u(Z.aktienJeBlock.wert)}. The Division gives two worked examples: ${z(10_005)} authorised shares give ${u(steuerNachAktien(10_005))}, and ${z(100_000)} shares give ${u(steuerNachAktien(100_000))}. Issued shares play no part in this method.`,
        `The second is the assumed par value capital method. It asks what assets stand behind the shares. The corporation divides its total gross assets by the number of all issued shares to arrive at an assumed par value per share (assumed par). The authorised shares are multiplied by this value. Shares whose own par value is higher count at their own par value. The result, the assumed par value capital, is taxed at ${u(Z.kapitalJeMillion.wert)} per million or part of a million, with a minimum of ${u(Z.kapitalMindest.wert)}. Both methods are capped at ${u(Z.hoechst.wert)}; a large corporate filer pays ${u(Z.grossFiler.wert)} instead of this maximum.`,
        "Total gross assets means the total assets the corporation reports to the US tax authority, the IRS, on Form 1120, Schedule L, for the financial year ending in the tax year (8 Del. C. § 503(i)). The figure is net of allowances for bad debts, depreciation and amortisation; goodwill counts at the value shown in the corporation’s accounts. A corporation using this method states its issued shares, including treasury shares, and its total gross assets in the annual report. Without these figures, the authorised shares method applies (§ 503(b)).",
        `Shares without par value count at ${u(Z.ohneNennwertJeAktie.wert)} per share under the second method. The tax on that is ${u(Z.ohneNennwertMindest.wert)} for ${u(Z.ohneNennwertMindestBis.wert)} or less, ${u(Z.ohneNennwertStufe2.wert)} above that to ${u(Z.ohneNennwertStufe2Bis.wert)}, and ${u(Z.ohneNennwertJeBlock.wert)} for each further million or part of one; the minimum tax for this method remains ${u(Z.kapitalMindest.wert)}. For such shares, the Division states that the authorised shares method always gives the lower amount.`,
        "If a corporation has several classes of shares, such as common and preferred, the authorised shares method counts the shares of all classes together (§ 503(g)). Under the assumed par value capital method, each class counts at the higher of the assumed par and its own par value, and the parts are added up (§ 503(a)(2)). The calculator on this page works with a single par value. If all classes have the same par value, enter the total of all authorised shares.",
        "For any period in which a corporation has not carried on any of the activities for which it was incorporated, the statute provides for half the rate. The corporation states this in its annual report; the Secretary of State may require a supplemental affidavit (§ 503(f)). The calculator does not take this special case into account.",
      ],
    },
    {
      typ: "etappen", id: "nennwert-schritte", h2: "Assumed par value capital method: the official example",
      lead: `The Division of Corporations works through the second method for a corporation with two classes of shares: ${z(AMT.aktien1)} shares at ${u(AMT.par1)} par value, ${z(AMT.aktien2)} shares at ${u(AMT.par2)} par value, ${z(AMT.ausgegeben)} issued shares and ${u(AMT.vermoegen)} in gross assets.`,
      etappen: [
        { titel: "Find the assumed par", text: `Gross assets divided by issued shares, to six decimal places: ${u(AMT.vermoegen)} ÷ ${z(AMT.ausgegeben)} = ${usdGenau(AMT_KAP.angenommen, "en")} per share.` },
        { titel: "Shares with a lower par value", text: `Authorised shares whose par value is below the assumed par count at the assumed par: ${z(AMT.aktien1)} × ${usdGenau(AMT_KAP.angenommen, "en")} = ${u(AMT_TEIL1)}.` },
        { titel: "Shares with a higher par value", text: `Authorised shares whose par value is above the assumed par count at their own par value: ${z(AMT.aktien2)} × ${u(AMT.par2)} = ${u(AMT_TEIL2)}.` },
        { titel: "Add up the total", text: `The total is the assumed par value capital: ${u(AMT_TEIL1)} + ${u(AMT_TEIL2)} = ${u(AMT_KAP.kapitalMikro / 1e6)}.` },
        { titel: "Calculate the tax", text: `Above one million, each part of a million counts as a whole million: ${z(AMT_STEUER.millionen)} × ${u(Z.kapitalJeMillion.wert)} = ${u(AMT_STEUER.steuer)}. Under the authorised shares method, ${z(AMT.aktien1 + AMT.aktien2)} shares would give ${u(AMT_NACH_AKTIEN)}; ${u(Math.min(AMT_STEUER.steuer, AMT_NACH_AKTIEN))} applies.` },
      ],
    },
    {
      typ: "text", id: "hohe-rechnung", h2: "Why the Delaware franchise tax bill often looks so high",
      absaetze: [
        `A notice for ${u(START_AKTIEN_STEUER)} sent to a young corporation with hardly any assets is not a misprint. The Division of Corporations says so itself on its calculation page: the annual assessment is based on the authorised shares. The lower method only applies once the annual report states the issued shares and the gross assets (8 Del. C. § 503(b)). If a corporation does not file a complete report, the Secretary of State assesses the tax under the authorised shares method (§ 502(c)).`,
        `An example using the figures the calculator shows when it loads: a corporation authorised ${z(START.aktien)} shares at a par value of ${usdGenau(START.nennwert, "en")} when it was incorporated. Under the authorised shares method that gives ${u(Z.aktienStufe2.wert)} for the first ${z(Z.aktienStufe2Bis.wert)} and ${z(START_BLOECKE)} × ${u(Z.aktienJeBlock.wert)} for the rest, ${u(START_AKTIEN_STEUER)} in total. If the corporation has issued ${z(START.ausgegeben)} shares and holds ${u(START.vermoegen)} in gross assets, the assumed par is ${usdGenau(START_KAP.angenommen, "en")} per share. The assumed capital is then ${u(START_KAP.kapitalMikro / 1e6)}, less than one million: the tax is ${u(START_KAP_STEUER)}.`,
        `With ${u(BERICHT)} for the annual report, ${u(START_KAP_STEUER + BERICHT)} is due on 1 March, not ${u(START_AKTIEN_STEUER + BERICHT)}. The condition is a complete annual report with both figures. A corporation that has already paid under the authorised shares method can file the report with both figures, including as an amended annual report, and apply for a reduction or refund (§ 502(c)). The application can be made until 1 March of the second year after the tax year (§ 505(a)) and goes to the Secretary of State.`,
        "The number of authorised shares can be reduced by amending the certificate of incorporation (certificate of amendment). If the number changes during the year, Delaware splits the tax between the periods before and after the change (§ 503(e)). Whether such an amendment suits your corporation, for example with regard to investors and employee share options, is a matter for your lawyer and your tax adviser.",
      ],
    },
    {
      typ: "text", id: "llc", h2: `Delaware franchise tax for an LLC: ${u(LLC_NEU)} annual tax`,
      absaetze: [
        `An LLC has nothing to calculate. Every LLC formed in Delaware pays a flat annual tax, as does every LLC from another state that is registered in Delaware (6 Del. C. § 18-1107(b)). For tax year ${Z.llcNeuAbJahr.wert - 1} it was ${u(LLC_ALT)}. House Bill 400, signed on ${d(DFT_HB400)}, raised it to ${u(LLC_NEU)} from tax year ${Z.llcNeuAbJahr.wert}. In the normal course, the first ${u(LLC_NEU)} payment therefore falls due on ${d(LLC_ERST)}; if the LLC is cancelled in ${Z.llcNeuAbJahr.wert}, the amount for ${Z.llcNeuAbJahr.wert} is payable before cancellation. Limited partnerships and general partnerships pay the same amount.`,
        "Delaware does not require an annual report from an LLC. The tax is not prorated: an LLC formed in December pays the full amount for that year. The state sends the tax statement to the LLC’s registered agent at least sixty days before 1 June (§ 18-1107(d)). If the LLC is to be cancelled, the full annual tax for the year of cancellation must be paid first (§ 18-1107(c)).",
        `If the tax remains unpaid, a ${VERZUG} is added. The LLC ceases to be in good standing: the state issues no certificate of good standing and accepts no filings for it. It cannot bring proceedings in the Delaware courts but can defend itself; its contracts remain valid (§ 18-1107(h), (k), (l), (m)). After three years without payment, the certificate of formation is cancelled (§ 18-1108(a)). Revival is possible on payment of a ${u(DFT_ZAHLEN.revivalLlc.wert)} fee and the outstanding tax with penalties (§ 18-1109).`,
        "An LLC that the IRS classifies as a corporation still remains an LLC under Delaware law. It pays the flat annual tax, not franchise tax based on shares.",
      ],
    },
    {
      typ: "text", id: "jahresbericht", h2: "Annual report: the corporation’s yearly filing",
      absaetze: [
        `Every corporation files its annual franchise tax report for the previous year by 1 March, together with the tax. Delaware accepts it online only. The fee is ${u(BERICHT)}, or ${u(DFT_ZAHLEN.befreitBericht.wert)} for an exempt corporation. Signing in to the portal requires the company’s business entity file number. A US employer identification number (EIN) is not needed for the report, according to the Division of Corporations’ answers on franchise tax.`,
        "Under 8 Del. C. § 502(a), the report states: the address of the registered office in Delaware and the registered agent; the nature of the business (now a required entry); the address of the principal place of business; the names and addresses of all directors and the name and address of the officer who signs the report; and the number and par value of the authorised shares in each class. A corporation using the assumed capital method adds its issued shares and gross assets.",
        "Two points matter for founders outside the US. The principal place of business may be abroad; the statute expressly refers to a state or foreign country. It may not, however, be the registered agent’s address (§ 502(a)(4)). And an officer or director who knowingly makes a false statement in the report commits perjury under the statute (§ 502(b)).",
        "The Secretary of State issues a certificate of good standing only if the tax has been paid and a complete annual report is on file (§ 502(f)).",
      ],
    },
    {
      typ: "tabelle", id: "termine", h2: "Delaware franchise tax due dates for 2027",
      lead: `The tax due always relates to the calendar year just ended. These dates apply to tax year ${Z.llcNeuAbJahr.wert}; the estimated payments already relate to tax year ${Z.llcNeuAbJahr.wert + 1}.`,
      kopf: ["Date", "Who", "What"],
      zeilen: [
        [d("2027-03-01"), "Corporation", `Annual report and franchise tax for tax year ${Z.llcNeuAbJahr.wert}`],
        [d(LLC_ERST), "LLC, LP, GP", `Annual tax for tax year ${Z.llcNeuAbJahr.wert}: ${u(LLC_NEU)} for the first time`],
        [d("2027-06-01"), `Corporation whose tax for the previous year was ${u(Z.vorauszahlungAb.wert)} or more`, `First estimated payment towards tax year ${Z.llcNeuAbJahr.wert + 1}: ${p(Z.vorausErste.wert)} of the previous year’s tax`],
        [d("2027-06-30"), "Foreign corporation", `Annual report with a ${u(DFT_ZAHLEN.auslandBericht.wert)} fee`],
        [d("2027-09-01"), "Corporation making estimated payments", `Second estimated payment: ${p(Z.vorausZweite.wert)} of the previous year’s tax`],
        [d("2027-12-01"), "Corporation making estimated payments", `Third estimated payment: ${p(Z.vorausDritte.wert)} of the previous year’s tax`],
        [d("2028-03-01"), "Corporation", `Annual report and balance of the tax for tax year ${Z.llcNeuAbJahr.wert + 1}`],
      ],
      fuss: [
        "Sources: Division of Corporations (Franchise Taxes, Quarterly Estimated Taxes, Alternative Entity Tax) and 8 Del. C. § 504; as at 23 December 2026.",
        "The Division requires payment to be received on or before the due date.",
      ],
    },
    {
      typ: "text", id: "zahlen", h2: "How to pay the Delaware franchise tax: portal, payment and estimated payments",
      absaetze: [
        "The Division sends notices of the annual report and tax due to the corporation’s registered agent in December. Anyone who changes registered agent or does not read the agent’s post will not see the notice; the due date stays the same.",
        `If a corporation’s tax for the previous year was ${u(Z.vorauszahlungAb.wert)} or more, it makes estimated payments during the current year: ${p(Z.vorausErste.wert)} by 1 June, ${p(Z.vorausZweite.wert)} each by 1 September and 1 December, and the balance with the annual report on 1 March. The basis is the previous year’s tax (8 Del. C. § 504(e)); the balance on 1 March brings the total to the final tax. Estimated payments carry the same consequences for late payment as the tax itself (§ 504(f)). The calculator assumes that the previous year’s tax was the same and spreads the calculated tax across these dates as a guide. In the first year after incorporation, and if shares or assets change from one year to the next, whether estimated payments are due and how much they are will differ.`,
        "Payment is made online only, through the Division’s portal, available daily between 8.00 am and 11.45 pm Eastern Time. The process has three steps:",
      ],
      punkte: [
        "Sign in to the Division’s portal with the company’s business entity file number; an EIN is not needed.",
        "A corporation enters the annual report details: registered agent, nature of business, principal place of business, directors, signing officer, authorised shares; for the second method also issued shares and gross assets.",
        `Pay the tax and fee by credit card or by direct debit from a US bank account (ACH); amounts over ${u(DFT_ZAHLEN.achAb.wert)} by ACH only. The annual report only counts as filed once payment has been received.`,
      ],
      nach: "The Division warns of deceptive letters designed to look like official bills. Any correspondence that does not come from the state or from the company’s registered agent should be treated with suspicion.",
    },
    {
      typ: "text", id: "verzug", h2: "Late payment: penalty, monthly charge and a void charter",
      absaetze: [
        `If no complete annual report is on file by 1 March, a ${u(STRAFE)} penalty is added (8 Del. C. § 502(c)). According to the Division, the report only counts as filed once payment has been received; its page states the penalty for filing and payment together. Unpaid tax attracts ${MONAT} for each month or part of a month (§ 504(c)); the Division applies this charge to tax and penalty.`,
        "If the tax or a complete annual report remains outstanding for one year, the corporation’s charter becomes void and all powers conferred by law become inoperative (§ 510). By 30 November, the Secretary of State notifies each corporation in default that its charter will become void unless tax and report are filed by 1 March of the following year. By 30 June, the Secretary reports the corporations in default to the Governor, who repeals their charters by proclamation (§ 511).",
        `A void corporation can be revived. The state fee is ${u(DFT_ZAHLEN.revivalCorp.wert)}, plus the outstanding tax (Division fee schedule, August 2026). A corporation that is to be revived or dissolved first files the annual report and pays all tax due; the Division asks companies to contact its franchise tax section before submitting the filing.`,
        "The end of a company also has a tax date. The tax continues to accrue until the state has accepted a document ending the company’s existence, such as a certificate of dissolution or a certificate of merger. An LLC pays the full annual tax for every year or part year on the register; a corporation pays a prorated amount in its final year (8 Del. C. § 503(d)).",
      ],
    },
    {
      typ: "text", id: "dach", h2: "Delaware franchise tax for founders from Germany, Austria and Switzerland",
      absaetze: [
        `For Delaware, it is the company that counts, not where its owners live. An LLC owned by founders from Germany, Austria or Switzerland pays the same ${u(LLC_NEU)} as an LLC with owners in the United States; a corporation uses the same two methods. The tax is assessed and paid in US dollars.`,
        "Notices go to the registered agent in Delaware, not to your address in Europe. What matters, therefore, is that the registered agent forwards the post and that the dates are fixed in your calendar: 1 March for a corporation, 1 June for an LLC. In a corporation’s annual report, the principal place of business may be an address in Europe; an EIN is not needed for the report.",
        "The franchise tax is a tax of the State of Delaware. Obligations to the IRS come on top, for an LLC with a foreign owner for example Form 5472 with Form 1120, as does tax liability in your country of residence. How the payment to Delaware is treated there is a question for your tax adviser.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        GRUENDUNG.satz,
        "For an LLC in Delaware, the annual tax due on 1 June is part of your company’s compliance calendar. Licensed tax advisers from our partner network handle tax questions about a corporation and about your country of residence.",
      ],
      punkte: [
        PFLICHTENKALENDER,
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        `${TEIL.bedingung}: The LLC’s annual tax is due for every calendar year in which it is on the register. If the formation takes effect in January, the tax begins with the new year.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "The calculator gives a guide based on your details, not an assessment. The Division of Corporations assesses the tax; your annual report and the Division’s notice are what count. Please discuss tax questions with your tax adviser.",
        "The calculator works with a single par value for all authorised shares, without the half rate under § 503(f) and without apportionment in the year of incorporation or after a change in shares. Estimated payments are based on the previous year’s tax; the calculator assumes it was the same.",
        "Save the receipt after every payment. Delaware issues a certificate of good standing once the tax has been paid.",
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
        satz("S8", "en"),
        "Figures as at 23 December 2026, checked against the Division of Corporations’ pages and the Delaware Code. Delaware may change amounts and deadlines. This page explains the fundamentals. Independently licensed tax advisers and lawyers handle your individual case.",
      ],
    },
  ],
  fragen: [
    { f: "How much is the Delaware franchise tax for an LLC?", a: `Since tax year ${Z.llcNeuAbJahr.wert}, every LLC in Delaware pays ${u(LLC_NEU)} a year, due on 1 June of the following year and, in the normal course, for the first time on ${d(LLC_ERST)}; an LLC being cancelled pays the tax for the year of cancellation beforehand. For tax year ${Z.llcNeuAbJahr.wert - 1} it was ${u(LLC_ALT)}. The amount is fixed: revenue, profit and the number of owners make no difference. Delaware does not require an annual report from an LLC.` },
    { f: "When is the Delaware franchise tax due?", a: `A corporation files its annual report and pays the tax by 1 March for the previous year. An LLC, LP or GP pays by 1 June. If a corporation’s tax for the previous year was ${u(Z.vorauszahlungAb.wert)} or more, estimated payments fall due on 1 June, 1 September and 1 December; the balance follows on 1 March.` },
    { f: "Why is my corporation’s Delaware franchise tax so high?", a: `The assessment is based on the authorised shares. With ${z(START.aktien)} authorised shares, that method gives ${u(START_AKTIEN_STEUER)}. If the annual report states issued shares and gross assets, the lower method applies: with ${z(START.ausgegeben)} issued shares and ${u(START.vermoegen)} in assets, the tax is ${u(START_KAP_STEUER)}. The Division of Corporations assesses the tax.` },
    { f: "What happens if I do not pay the Delaware franchise tax?", a: `A ${u(STRAFE)} penalty is added, plus ${MONAT} for each month or part of a month on tax and penalty, and the company ceases to be in good standing. A corporation’s charter becomes void after one year without tax or report. An LLC’s certificate of formation is cancelled after three years without payment. Revival is possible on payment of a fee and the arrears.` },
    { f: "Do I have to pay the Delaware franchise tax with no revenue?", a: "Yes. The tax is linked to registration, not to business activity: it is charged if the company is active on the register on any day of the year. For a corporation, the statute provides for half the rate for periods without any business activity (8 Del. C. § 503(f)). Having no revenue is not enough on its own; what counts is whether the corporation carried on any of the activities for which it was incorporated." },
    { f: "Can I reclaim Delaware franchise tax I have overpaid?", a: "Yes. A corporation can apply to the Secretary of State for a reduction or refund until 1 March of the second year after the tax year if tax, penalty or charge was wrongly assessed or paid (8 Del. C. § 505(a)). The Division accepts a dedicated refund request form for this." },
    { f: "How do I pay the Delaware franchise tax?", a: `Online through the Division of Corporations’ portal, daily between 8.00 am and 11.45 pm Eastern Time. Signing in requires the company’s business entity file number; an EIN is not needed. Payment is by credit card or by direct debit from a US bank account (ACH); amounts over ${u(DFT_ZAHLEN.achAb.wert)} by ACH only. A corporation files its annual report in the same step.` },
    { f: "Does the Delaware tax stop if I no longer use the company?", a: "No. The tax continues until the state has accepted a document ending the company’s existence, such as a certificate of dissolution for a corporation or a certificate of cancellation for an LLC. An LLC pays the full annual tax for the current year before cancellation. A corporation first files the annual report and pays all tax due." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/delaware", "/en/business/knowledge/llc-vs-corporation", "/en/business/knowledge/reinstate-or-dissolve-us-llc", "/en/business/knowledge/us-llc-deadlines", "/en/business/knowledge/us-state-changes-2027"],
  quellen: [
    ...WERKZEUG.quellen,
    DFT_QUELLEN.llcGesetz,
    DFT_QUELLEN.vorauszahlung,
    DFT_QUELLEN.frtax,
    DFT_QUELLEN.faq,
    DFT_QUELLEN.gebuehren,
    DFT_QUELLEN.auslandGesetz,
    DFT_QUELLEN.hb400Gesetz,
  ],
};
