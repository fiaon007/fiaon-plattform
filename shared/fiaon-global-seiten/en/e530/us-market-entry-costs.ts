// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KNOWLEDGE: US MARKET ENTRY COSTS — WITH CALCULATOR (25.11.2026, E-530, FG · 64)
//
// Die englische Schwester von ../../e530/markteintritt-usa-kosten.ts. Hauptsuchwort EN „US market entry costs“ (Titel, H1,
// Lead, Kurz, mehrere H2); daneben „cost of expanding to the US“, „US expansion budget“, „US employer payroll taxes“,
// „cost of a US subsidiary“, „US branch“.
//
// Britisches Englisch, nicht Wort für Wort übersetzt, inhaltlich identisch: dieselben Bausteine in derselben Reihenfolge,
// dieselben ids, gleich viele Absätze, Punkte, Zeilen, Fragen, Blick-Zeilen und Kennziffern; dieselben Quellen in derselben
// Reihenfolge. Alle Zahlen kommen aus dem Werkzeug (WERKZEUG.zahlen, Rechenwege, Rechenbeispiel) und aus MKK_ZAHLEN der
// deutschen Fassung — keine getippte Zahl Dritter, damit beide Sprachen und der Rechner gleich bleiben.
// Fachprüfung und Fundstellen: siehe Kopf der deutschen Fassung und des Werkzeugs (Stand 25.11.2026).
// Wortwand EN: kein „up to“ (Gutschrift „no more than 5.4%“), keine Ziffer vor months/days (Laufzeiten als Zahlwort), kein
// „% a year“, kein „recommend“, „advice“, „simple“, „quick“, „stage“, „order“, „you get“, kein „program“ (britisch:
// programme), „labour“ außer in Eigennamen (Department of Labor, Bureau of Labor Statistics).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../../fiaon-global-saetze";
import { ECEC_ANTEIL, ECEC_WEITERE, KALIFORNIEN_BETRAG, KALIFORNIEN_SATZ, KURS_DATUM, LAUFZEIT_WORT, WERKZEUG, futa, futaSatzNetto, medicare, socialSecurity } from "../../werkzeuge/kapitalbedarf-usa";
import { datumText, prozentText, usdText, zahlText } from "../../werkzeuge/kern";
import { verweis } from "../../e530-a2";
import { MKK_GEHAELTER, MKK_KURS_TIEF, MKK_QUELLEN, mkkBeispiel, mkkWege } from "../../e530/markteintritt-usa-kosten";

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
const k = (n: number) => zahlText(n, "en", 4);

const SS_MAX_2026 = socialSecurity(Z.ssGrenze2026.wert, Z.ssGrenze2026.wert);
const SS_MAX_2027 = socialSecurity(Z.ssGrenze2027.wert);
const FUTA_NETTO = futaSatzNetto();
const FUTA_JE_STELLE = futa(Z.futaGrenze.wert);
const abgaben = (g: number) => socialSecurity(g) + medicare(g) + futa(g);
const B = mkkBeispiel("en");
const B_TIEF = mkkBeispiel("en", { ...V, kurs: MKK_KURS_TIEF });
const WEGE = mkkWege("en");
const LAUFZEIT = LAUFZEIT_WORT.en[Number(V.laufzeit)];

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/us-market-entry-costs",
  sprache: "en",
  schwester: "/business/wissen/markteintritt-usa-kosten",
  art: "wissen",
  seo: {
    titel: "US market entry costs: budget calculator — FIAON Global",
    beschreibung: `US market entry costs: salaries with ${Z.ssGrenzeJahr.wert} employer payroll taxes, office, travel, marketing and buffer, as a monthly budget in $ and € in the calculator.`,
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 64",
  auge: "Knowledge · Costs and capital requirement",
  h1: "US market entry: costs and capital requirement.",
  h1b: "A monthly budget, in dollars and euros.",
  lead: `US market entry costs come down to three things: the route into the market, the staff, and how long the budget has to carry the costs before revenue covers them. The calculator combines salaries with the official employer payroll taxes for ${Z.ssGrenzeJahr.wert}, office, travel and marketing into a monthly budget and a capital requirement with buffer, in dollars and in euros.`,
  ziffern: [
    { wert: p(Z.ssSatz.wert), label: `Employer Social Security on the first ${u(Z.ssGrenze2027.wert)} of salary per position (${Z.ssGrenzeJahr.wert})` },
    { wert: p(Z.medicareSatz.wert), label: "Employer Medicare, without a limit" },
    { wert: u(FUTA_JE_STELLE), label: `FUTA per position per year after the full credit (${p(FUTA_NETTO)} on ${u(Z.futaGrenze.wert)})` },
  ],
  blick: [
    ["Main item with a team", "Staff: salary, employer payroll taxes and benefits such as health insurance"],
    [`Payroll taxes ${Z.ssGrenzeJahr.wert}`, `Social Security ${p(Z.ssSatz.wert)} on the first ${u(Z.ssGrenze2027.wert)}, Medicare ${p(Z.medicareSatz.wert)}, FUTA ${p(FUTA_NETTO)} on the first ${u(Z.futaGrenze.wert)}`],
    ["Three routes", "Export without a US company, lean LLC without staff, subsidiary with a team"],
    ["Period", "twelve, twenty-four or thirty-six months"],
    ["Exchange rate", `ECB reference rate of ${d(KURS_DATUM)}: €1 = $${k(Z.kurs.wert)}`],
    ["Legal basis", "Payroll taxes follow federal and state law; you agree your plan with your tax adviser"],
  ],
  kurz: `What a US market entry costs depends above all on staff. On top of gross salary, an employer pays Social Security of ${p(Z.ssSatz.wert)} on the first ${u(Z.ssGrenze2027.wert)} of salary per position in ${Z.ssGrenzeJahr.wert}, Medicare of ${p(Z.medicareSatz.wert)} without a limit and FUTA of ${p(FUTA_NETTO)} on the first ${u(Z.futaGrenze.wert)}, plus health insurance and state contributions. Office, travel, marketing, insurance, accounting and the company’s own costs come on top. In the calculator’s example, a subsidiary with two sales positions at ${u(Number(V.gehalt))} each and a ${p(Number(V.puffer))} buffer, the capital requirement over ${LAUFZEIT} comes to ${B.bedarfUsd}, or ${B.bedarfEur}. These amounts are assumptions you can change in the calculator.`,
  bloecke: [
    {
      typ: "text", id: "ueberblick", h2: "US market entry: the costs to plan for",
      absaetze: [
        "Forming a US company is a fixed item at the start. What determines the budget of a market entry are the running costs: salaries and payroll taxes, office, travel and marketing, month after month, until revenue in the United States carries them. Planning these costs for a fixed period in advance tells you your capital requirement before the first invoice from the United States arrives.",
        `As soon as you employ staff in the United States, staff determines the budget. On top of every gross salary, the employer pays federal payroll taxes, state contributions and, as a rule, benefits such as health insurance. The labour cost statistics of the Bureau of Labor Statistics (BLS) show how much this is: in June 2026, an hour worked in private industry cost employers ${u(Z.ececStunde.wert)} on average. Of this, ${u(Z.ececLeistungStunde.wert)} or ${p(Z.ececLeistungen.wert)} went on benefits such as paid leave, insurance, retirement plans and statutory contributions.`,
        "Three decisions come before any figure. First, the route into the market: export from Europe, a lean US company without staff, or a subsidiary with its own team. Second, the staff: how many positions, at what salary, from when. Third, the period: how long the budget should carry the costs until revenue covers them. Then there is the currency: the costs arise in dollars, while the plan is usually made in euros.",
        "Taxes on profits, the sales tax of the states, cost of goods, logistics and customs duties do not belong in this calculation. They depend on revenue and on the product, not on building a presence in the United States. If you ship goods to the United States, plan them separately with your tax adviser and your logistics provider.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Calculate the capital requirement for a US market entry",
      lead: `Choose the route into the market and enter positions, salaries, office, travel, marketing, insurance and accounting. The calculator applies the federal payroll taxes with the figures for ${Z.ssGrenzeJahr.wert}, converts travel and fees at your exchange rate and shows the monthly budget, the capital requirement with buffer and, on request, how far your funds go. Your plan then rests on figures you have set yourself.`,
      rechner: "kapitalbedarf-usa",
      name: "US market entry capital requirement calculator",
      beschreibung: `Calculates US market entry costs: staff with ${Z.ssGrenzeJahr.wert} employer payroll taxes, office, travel, marketing, company costs and buffer, per month and in total, in dollars and euros.`,
    },
    {
      typ: "tabelle", id: "kostenbloecke", h2: "US market entry costs: fixed figures and your estimates",
      lead: "The table separates what is officially fixed from what you estimate yourself. The calculator applies the fixed figures; you enter the estimates.",
      kopf: ["Cost block", "What it includes", "Set by", "In the calculator"],
      zeilen: [
        ["Salaries", "Gross salary per position; the BLS median figures per occupation give orientation", "The labour market and your contracts", "Your entry"],
        ["Federal payroll taxes", `Social Security ${p(Z.ssSatz.wert)} on the first ${u(Z.ssGrenze2027.wert)} (${Z.ssGrenzeJahr.wert}), Medicare ${p(Z.medicareSatz.wert)}, FUTA ${p(FUTA_NETTO)} on the first ${u(Z.futaGrenze.wert)}`, "Federal law; the IRS and the Social Security Administration", "applied automatically"],
        ["State contributions and benefits", "State unemployment insurance, workers’ compensation, health insurance, retirement plans", "The state, insurers and your commitments", "Your assumption as a percentage of salary"],
        ["Office", "Rent or co-working, phone, software, office insurance", "The market", "Your entry per month"],
        ["Travel", "Flights, hotel and expenses from Europe", "The market", "Your entry in euros"],
        ["Marketing and sales", "Advertising, trade fairs, agency, sales partners", "Your sales plan", "Your entry per month"],
        ["Insurance, accounting and legal", "General and product liability insurance, bookkeeping, tax returns, transfer pricing, contracts", "Insurers, US accountants and attorneys", "Your entry per year"],
        ["Company", "Formation, registered agent, the state’s annual fee, annual US filing", "The state, the IRS and providers", "FIAON Global fees or your entry"],
        ["Trade mark and contracts", `Filing with the US trade mark office ${u(Z.markeJeKlasse.wert)} per class, ${u(Z.markeFreitext.wert)} more per class for goods described in free text; applicants outside the United States need an attorney admitted in the United States`, "The USPTO and attorneys", "One-off costs"],
        ["Buffer", "Reserve for deviations in salaries, exchange rate and timing", "Your choice", `no buffer, ${p(10)}, ${p(20)} or ${p(30)}`],
      ],
      fuss: [
        `Sources: IRS Topics 751 and 759, Federal Register of 26 October 2026 (Social Security Administration), BLS, USPTO and 37 CFR 2.11; as at ${d(S)}.`,
        "Not in the table: taxes on profits, sales tax, cost of goods, logistics and customs duties.",
      ],
    },
    {
      typ: "text", id: "lohnnebenkosten", h2: "US employer payroll taxes: what the employer pays",
      absaetze: [
        `Social Security is the federal old-age, survivors and disability insurance. Employer and employee each pay ${p(Z.ssSatz.wert)} of salary, but only to the wage base (contribution and benefit base). It is ${u(Z.ssGrenze2026.wert)} in ${Z.ssGrenzeJahr.wert - 1} and rises to ${u(Z.ssGrenze2027.wert)} in ${Z.ssGrenzeJahr.wert}, according to the Social Security Administration in the Federal Register of 26 October 2026. Per position, the employer therefore pays no more than ${u(SS_MAX_2026)} in ${Z.ssGrenzeJahr.wert - 1} and no more than ${u(SS_MAX_2027)} in ${Z.ssGrenzeJahr.wert}.`,
        `For Medicare, employer and employee each pay ${p(Z.medicareSatz.wert)}, with no upper limit. On wages above ${u(Z.medicareZusatzAb.wert)} in a calendar year, the Additional Medicare Tax of ${p(Z.medicareZusatz.wert)} is added. It is borne by the employee alone; the employer only withholds it, and there is no employer share (IRS).`,
        `An exception applies to employees whom your company sends from Germany, Austria or Switzerland to the United States for a limited period. With a certificate of coverage, they remain in the social security system of their country, for no more than ${z(Z.entsendungJahre.wert)} years under the agreement with Germany. Social Security and Medicare then do not arise in the United States, but contributions in the home country do (IRS, Social Security Administration). The calculator applies the US payroll taxes to every position.`,
        `The federal unemployment tax (FUTA) is paid by the employer alone: ${p(Z.futaSatz.wert)} on the first ${u(Z.futaGrenze.wert)} per employee per year. For contributions to the state unemployment fund, the employer takes a credit of no more than ${p(Z.futaGutschrift.wert)}; what remains is ${p(FUTA_NETTO)}, or ${u(FUTA_JE_STELLE)} per position. If a state has not repaid federal advances to its unemployment fund, the credit is reduced. For ${Z.futaKuerzungJahr.wert} this applies to California at ${p(Z.futaKuerzungKalifornien.wert)}; FUTA there is ${p(KALIFORNIEN_SATZ)} or ${u(KALIFORNIEN_BETRAG)} per position (US Department of Labor). The reduction for ${Z.futaKuerzungJahr.wert + 1} is not fixed until 10 November ${Z.futaKuerzungJahr.wert + 1}; if California’s advance remains outstanding, it rises by at least ${k(Z.futaKuerzungSchritt.wert)} percentage points. FUTA is reported once a year on Form 940, due on 31 January.`,
        "State contributions come on top: state unemployment insurance with its own rate and wage base, and workers’ compensation insurance for workplace accidents under state law. Health insurance and retirement plans are benefits that the employer arranges with insurers and providers. The calculator combines these items in your assumption for other employer costs, as a percentage of gross salary.",
        `From an average of ${z(Z.acaSchwelle.wert)} full-time positions in the previous year, the federal employer shared responsibility provisions apply: if the employer then does not provide suitable health coverage for its full-time staff, it may owe a payment to the IRS. As an employer, the US company generally reports income tax withholding and payroll taxes each quarter on Form 941, furnishes Form W-2 to every employee and checks identity and work authorisation on Form I-9 at every hire (IRS Publication 15, USCIS).`,
      ],
    },
    {
      typ: "tabelle", id: "gehaelter", h2: `What US employees cost: salaries and payroll taxes ${Z.ssGrenzeJahr.wert}`,
      lead: `The table takes the BLS median annual salaries for positions that are often created first in a market entry and adds the employer payroll taxes for ${Z.ssGrenzeJahr.wert}. Health insurance, state contributions and other benefits come on top.`,
      kopf: ["Position (BLS occupation)", "Median in May 2025", `Social Security, Medicare, FUTA ${Z.ssGrenzeJahr.wert}`, "Employer cost without benefits"],
      zeilen: MKK_GEHAELTER.map((g) => [g.en, u(g.wert), u(abgaben(g.wert)), u(g.wert + abgaben(g.wert))]),
      fuss: [
        `Sources: BLS Occupational Outlook Handbook (median May 2025), IRS Topics 751 and 759, Federal Register of 26 October 2026; as at ${d(S)}.`,
        "The medians apply to the United States as a whole. Salaries differ by state, city, sector and experience; the BLS publishes wages by state and metropolitan area in its OEWS wage statistics. What counts are the terms you put to candidates.",
      ],
    },
    {
      typ: "text", id: "drei-wege", h2: "Export, LLC or subsidiary: three routes and their costs",
      absaetze: [
        "If you export without a US company, your company sells from Europe to US customers. No formation or annual state fees arise in the United States; the costs lie in travel, trade fairs, marketing and sales partners. Your company concludes the contracts with US customers itself. Even without a company of your own, a state can require you to collect its sales tax once your sales there exceed its threshold (Supreme Court, South Dakota v. Wayfair, 2018).",
        `The lean LLC is a US company of your own without staff in the United States. It becomes the contracting party for your US customers. Formation, the registered agent, the state’s annual fee and the annual filing with the US tax authority, the IRS, come on top of travel and marketing. If the LLC is wholly owned by a foreign person, it files Form 5472 with a pro forma Form 1120 every year, even without revenue. The IRS assesses a penalty of ${u(Z.strafe5472.wert)} for a missed filing.`,
        `The subsidiary with a team needs more budget than the other two routes, because salaries, payroll taxes and an office come on top. The shareholder is your GmbH, AG or holding company. The subsidiary also reports its transactions with the parent company every year on Form 5472 if foreign ownership is at least ${p(Z.beteiligung5472.wert)} or the LLC is wholly owned by your company. If an LLC is wholly owned by your GmbH or AG, the IRS treats it as part of that company for income tax unless it has elected corporate treatment on Form 8832; for employment taxes, the LLC is an employer in its own right. Anyone planning the cost of a US subsidiary therefore budgets for a payroll provider, bookkeeping and a US accountant from the first month.`,
        "If you want to set up a branch in the United States, you face the same question in another form: a subsidiary of your own or a branch of the GmbH. The branch saves forming a separate company. Your GmbH, however, then operates in the United States itself and is fully liable for the US business. The running costs for staff, office and sales are the same on both routes. If your GmbH registers in a state for this purpose, it reports its beneficial owners who are not US persons to FinCEN within thirty calendar days (BOI report); a company formed in the United States is exempt. Some companies first hire through a provider that acts as the employer in the United States (employer of record). Its fee comes on top of salary; in the calculator, enter it under other employer costs on the subsidiary route.",
      ],
    },
    {
      typ: "tabelle", id: "wege-vergleich", h2: "Three routes compared: costs in the calculator’s example",
      lead: `The same assumptions as in the calculator, with only the route changing: salaries and payroll taxes arise only for the subsidiary, office and company costs for the LLC and the subsidiary. Travel, marketing, insurance, accounting and one-off costs count on all three routes.`,
      kopf: ["Route", "Running costs per month", "One-off costs at the start", "First year without buffer", `Capital requirement with buffer over ${LAUFZEIT}`],
      zeilen: WEGE.map((w) => [w.weg, w.monat, w.start, w.summeJahr1, w.bedarf]),
      fuss: [
        `The calculator’s example: two positions at ${u(Number(V.gehalt))} each, exchange rate $${k(Number(V.kurs))} per euro, buffer ${p(Number(V.puffer))}, federal payroll taxes for ${Z.ssGrenzeJahr.wert}. The amounts are assumptions; enter your own figures in the calculator.`,
      ],
    },
    {
      typ: "text", id: "kurs-puffer", h2: "Exchange rate, buffer and period: planning the capital requirement",
      absaetze: [
        `Most market entry costs arise in dollars, while the budget is in euros. As its default, the calculator uses the European Central Bank reference rate of ${d(KURS_DATUM)}: €1 = $${k(Z.kurs.wert)}. It converts travel and fees in euros into dollars, and the capital requirement back into euros. You enter the rate yourself; what counts is the rate you plan with.`,
        `The calculator’s example shows how much the exchange rate matters. At $${k(Z.kurs.wert)} per euro, the capital requirement with buffer is ${B.bedarfEur}. If the rate falls by a tenth to $${k(MKK_KURS_TIEF)}, the same requirement rises to ${B_TIEF.bedarfEur}. Every dollar item becomes a ninth more expensive in euros; travel and fees that arise in euros stay the same.`,
        "There is no official size for the buffer. It covers what cannot be planned precisely in advance: higher salaries, a weaker euro, a hire that takes longer, or revenue that comes later. The calculator applies the chosen buffer to all costs and shows it as a separate amount; you choose its size yourself.",
        "The period sets how long the budget should last: twelve, twenty-four or thirty-six months. If you enter your own funds, the calculator works month by month and shows how many months they cover the planned costs. One-off costs count in the first month, and the company’s annual costs at the start of each planning year.",
      ],
    },
    {
      typ: "text", id: "anforderungen", h2: "Fixed fees and penalties in a US market entry",
      absaetze: [
        `Some duties in a market entry carry a fixed fee, others a fixed penalty. The annual Form 5472 costs the work of a US certified public accountant (CPA); missing it risks a penalty of ${u(Z.strafe5472.wert)} per company (IRS). Filing a trade mark with the US Patent and Trademark Office (USPTO) costs ${u(Z.markeJeKlasse.wert)} per class for an electronic application, plus ${u(Z.markeFreitext.wert)} per class if goods and services are described in free text rather than chosen from the Office’s list. Applicants based outside the United States must be represented by an attorney admitted in the United States (37 CFR 2.11); the attorney’s fee comes on top.`,
        "The first employee brings the duties of an employer: Form I-9 at every hire, income tax withholding and payroll taxes on Form 941 generally each quarter, Form 940 and Form W-2 each year. Plan for a payroll provider for this. Selling to US customers often brings the sales tax of the states, with its own registration and returns in each state. Anyone who wants to run the US company in the United States on a lasting basis needs a visa; its fees and the fee of an immigration attorney are not in the calculator.",
      ],
    },
    {
      typ: "text", id: "dach", h2: "US market entry from Germany, Austria and Switzerland: planning in euros or Swiss francs",
      absaetze: [
        "For business owners from Germany, Austria and Switzerland, the costs of the US business arise in dollars, while planning happens in euros or Swiss francs. The calculator shows every total in dollars and euros; if you plan in francs, convert the euro amount at the rate of your choice. You enter travel from Europe directly in euros.",
        "Tax liability in your country of residence continues alongside the US duties. If the US company is managed from Germany, Austria or Switzerland, it remains taxable there; in Germany, the formation or acquisition of a stake must be reported to the tax office under section 138 of the Fiscal Code (AO). How salaries, fees and recharges between your company and the US company are treated in both countries is something to settle with your tax adviser before the first costs arise.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        GRUENDUNG.satz,
        "The calculator lists our fees with the minimum success fee; your assessment page states the exact amount. Salaries, payroll, visas and trade mark filings are not part of your engagement; licensed lawyers and US accountants (CPAs) from our partner network handle payroll tax and employment law.",
      ],
      punkte: [
        PFLICHTENKALENDER,
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        `${TEIL.bedingung}: ${satz("S3", "en")}`,
      ],
    },
    // E-530 Korb A Teil 2 (25.11.2026): fixed anchor text to the page on legal requirements.
    verweis("markteintrittRecht", "en", "recht"),
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "The calculator works with your assumptions and the official rates. Payroll taxes follow federal and state law; agree your plan with your tax adviser.",
        `Salaries, office, travel, marketing, insurance, accounting and other employer costs are your assumptions. The calculator applies the ${Z.ssGrenzeJahr.wert} wage base to the federal payroll taxes in every planning year; pay rises and inflation are not included.`,
        "Check the exchange rate, salaries and wage base once more before you sign contracts. The Social Security Administration sets the base anew each year.",
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
        satz("S8", "en"),
        `Figures as at ${d(S)}, checked against the pages of the IRS, the Social Security Administration, the US Department of Labor, the BLS, the USPTO and the ECB. Wage bases, rates and exchange rates change. This page explains the fundamentals. Independently licensed tax advisers and lawyers handle your individual case.`,
      ],
    },
  ],
  fragen: [
    { f: "What does a US market entry cost in the first year?", a: `That depends above all on staff. In the calculator’s example, a subsidiary with two sales positions at ${u(Number(V.gehalt))} gross salary each, an office, travel and marketing, the first year comes to ${B.summeJahr1} without buffer. With the same assumptions, export without a US company comes to ${WEGE[0].summeJahr1} and a lean LLC without staff to ${WEGE[1].summeJahr1}. You choose the route and the amounts in the calculator yourself.` },
    { f: "How much does a US employer pay on top of salary?", a: `To the federal government in ${Z.ssGrenzeJahr.wert}: Social Security of ${p(Z.ssSatz.wert)} on the first ${u(Z.ssGrenze2027.wert)} of salary, Medicare of ${p(Z.medicareSatz.wert)} without a limit, and FUTA of ${u(FUTA_JE_STELLE)} per position after the full credit. State unemployment insurance, workers’ compensation and benefits such as health insurance and retirement plans come on top. Together, these items cost private industry ${u(ECEC_WEITERE)} per hour worked, or ${p(ECEC_ANTEIL)} of wages including paid leave and supplemental pay (BLS, June 2026).` },
    { f: `What is the Social Security wage base for ${Z.ssGrenzeJahr.wert}?`, a: `${u(Z.ssGrenze2027.wert)} of annual salary, after ${u(Z.ssGrenze2026.wert)} in ${Z.ssGrenzeJahr.wert - 1}. On salary below this limit, employer and employee each pay ${p(Z.ssSatz.wert)}, so no more than ${u(SS_MAX_2027)} per position. The Social Security Administration published the figure in the Federal Register on 26 October 2026; it sets the base anew each year.` },
    { f: "What does an employee cost in the United States?", a: `For wholesale and manufacturing sales representatives without technical products, the median annual salary in May 2025 was ${u(Z.blsVertrieb.wert)} (BLS). With Social Security, Medicare and FUTA for ${Z.ssGrenzeJahr.wert}, the position costs the employer ${u(Z.blsVertrieb.wert + abgaben(Z.blsVertrieb.wert))} a year. Health insurance, state contributions and other benefits come on top. The calculator works with your own figures.` },
    { f: "What does a US subsidiary cost to run?", a: `In the calculator’s example, a subsidiary with two sales positions, the first year comes to ${B.summeJahr1} without buffer. Salaries, payroll taxes and the office make up the largest part. Even without staff, these items fall due every year: the state’s annual fee, the registered agent, the company’s tax return (Form 1120 with Form 5472), the state returns, bookkeeping and insurance. Formation is a one-off cost on top. The calculator shows the items separately, per planning year.` },
    { f: "Which exchange rate should I use to plan a US market entry?", a: `One starting point is the ECB reference rate, $${k(Z.kurs.wert)} per euro on ${d(KURS_DATUM)}. If the rate falls by a tenth, every dollar item becomes a ninth more expensive in euros; amounts in euros stay the same. The calculator uses the rate you enter and shows the capital requirement in dollars and euros; you choose a buffer for exchange rate changes yourself.` },
    { f: "How large should the buffer for a US market entry be?", a: `There is no official size. The buffer covers deviations in salaries, exchange rate and timing. The calculator offers four options: no buffer, ${p(10)}, ${p(20)} or ${p(30)} on all costs, and shows the amount separately. If you enter your funds, you see whether they cover the costs with and without the buffer.` },
    { f: "Can I sell into the United States without forming a company there?", a: "Yes. With export, your company concludes the contracts with US customers itself; no formation or annual state fees arise in the United States. A state can still require you to collect its sales tax once your sales there exceed its threshold. To employ staff in the United States, you need a US company of your own, a branch of your company or a provider that employs them on your behalf (employer of record)." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/us-market-entry", "/en/business/knowledge/subsidiary-or-branch", "/en/business/us-subsidiary", "/en/business/knowledge/us-llc-annual-costs", "/en/business/industry-and-engineering", "/en/business/knowledge/open-a-business-in-the-us"],
  quellen: [
    ...WERKZEUG.quellen,
    MKK_QUELLEN.blsService,
    MKK_QUELLEN.blsSoftware,
    MKK_QUELLEN.blsMarketing,
    MKK_QUELLEN.p15,
    MKK_QUELLEN.i9,
    MKK_QUELLEN.wayfair,
    { titel: "German Fiscal Code (AO), section 138 — notifications", url: MKK_QUELLEN.ao138.url },
    MKK_QUELLEN.abkommen,
    MKK_QUELLEN.smllc,
    MKK_QUELLEN.boi,
  ],
};
