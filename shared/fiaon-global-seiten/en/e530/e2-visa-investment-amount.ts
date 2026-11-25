// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KNOWLEDGE: E-2 VISA INVESTMENT AMOUNT — WITH CALCULATOR (25.11.2026, E-530, FG · 63)
//
// Die englische Schwester von ../../e530/e2-visum-investitionssumme.ts. Hauptsuchwort EN „E-2 visa investment amount“
// (Titel, Beschreibung, Lead, erste H2, Werkzeug-H2); daneben „E-2 visa minimum investment“, „substantial investment“,
// „proportionality test“, „marginal enterprise“, „irrevocably committed“, „E-2 visa costs“.
//
// Britisches Englisch, nicht Wort für Wort übersetzt, inhaltlich identisch: dieselben Bausteine in derselben Reihenfolge,
// dieselben ids, gleich viele Absätze, Punkte, Zeilen, Etappen, Fragen, Blick-Zeilen und Kennziffern; dieselben Quellen in
// derselben Reihenfolge. Alle Zahlen kommen aus dem Werkzeug (WERKZEUG.zahlen und seine Rechenfunktionen) und aus
// E2I_ZAHLEN / E2I_VERTRAG der deutschen Fassung — keine getippte Zahl Dritter.
// Fachprüfung und Fundstellen: siehe Kopf der deutschen Fassung (Stand 25.11.2026, 9 FAM 402.9 CT:VISA-2190).
// Wortwand EN: kein „up to“, kein „unsecured“ (→ „on your personal signature alone“), kein „stage“, kein „expert“ oder
// „specialist“ (→ „professionals in the field“), kein „price“ (→ „purchase cost“), kein „available“/„ready“ neben Geld,
// keine Ziffer vor days/months, kein „recommend“, „advice“, „guarantee“.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../../fiaon-global-saetze";
import { E2I_FAM_FASSUNG, GROSS_ANTEIL, WERKZEUG, anrechenbar, anteilProzent } from "../../werkzeuge/e2-investition";
import { datumText, prozentText, usdMio, usdText, zahlText } from "../../werkzeuge/kern";
import { E2I_QUELLEN, E2I_VERTRAG, E2I_ZAHLEN } from "../../e530/e2-visum-investitionssumme";

const S = "2026-11-25";
const P = EIN_PRODUKT.en;
/** Step 1 of the fixed narrative — sentence and “your part” from the one source (E-510). */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.en.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.en.teile;

// ── Figures from the tool (one source for calculator and text) ─────────────
const Z = WERKZEUG.zahlen;
const V = WERKZEUG.vorgabe;
const u = (n: number) => usdText(n, "en");
const z = (n: number) => zahlText(n, "en");
const p = (n: number) => prozentText(n, "en");
const d = (iso: string) => datumText(iso, "en");
const mio = (n: number) => usdMio(n, "en");
const w = (n: number) => (n === 5 ? "five" : n === 3 ? "three" : z(n));

const VOLL = Z.vollerAnteil.wert;
const JAHRE = w(Z.marginalJahre.wert);
const PLAN = w(Z.planJahre.wert);
const KONTROLLE = z(Z.kontrolleProzent.wert);
const EIGENTUM = z(E2I_ZAHLEN.eigentumVertragsstaat.wert);
const WOHNSITZ = w(E2I_ZAHLEN.wohnsitzJahre.wert);
/** The example the calculator shows on loading (WERKZEUG.vorgabe). */
const START = { kosten: Number(V.kosten), ausgegeben: Number(V.ausgegeben), gebunden: Number(V.gebunden), darlehen: Number(V["darlehen-firma"]), konto: Number(V.konto) };
const START_INVEST = anrechenbar(START.ausgegeben, START.gebunden, START.darlehen);
const START_ANTEIL = anteilProzent(START_INVEST, START.kosten);
const START_LUECKE = START.kosten - START_INVEST;
const BEISPIEL_50K = 50_000;
/** Worked examples (table “beispiele”) — the same inputs as the German page, calculated with the tool’s functions. */
const BSP_KLEIN = 20_000;
const BSP_KAUF = { kosten: 400_000, ausgegeben: 250_000, gebunden: 50_000, darlehen: 100_000 };
const KAUF_INVEST = anrechenbar(BSP_KAUF.ausgegeben, BSP_KAUF.gebunden, BSP_KAUF.darlehen);
const FASSUNG = d(E2I_FAM_FASSUNG);

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/e2-visa-investment-amount",
  sprache: "en",
  schwester: "/business/wissen/e2-visum-investitionssumme",
  art: "wissen",
  seo: {
    titel: "E-2 visa investment amount 2026: calculator — FIAON Global",
    beschreibung: "E-2 visa investment amount: no fixed minimum; what counts is your share of the total cost. Calculator for your share, marginality and documents.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 63",
  auge: "Knowledge · US investor visa",
  h1: "The E-2 visa investment amount.",
  h1b: "What is enough, what counts and what the consulate checks.",
  lead: "There is no fixed minimum E-2 visa investment amount: the investment must be substantial in relation to the total cost of your business. It is assessed under the US State Department’s manual through the proportionality test, together with risk, irrevocable commitment and whether the business is more than marginal. The calculator on this page works out your share and lists the documents. The US consulate decides.",
  ziffern: [
    { wert: "None", label: "fixed minimum amount for the E-2 visa (9 FAM 402.9-6(D))" },
    { wert: p(VOLL), label: `share of the cost that the manual calls substantial, for example with start-up costs of ${u(Z.beispielStartkosten.wert)}` },
    { wert: mio(Z.beispielGrossInvest.wert), label: `investment in a business costing ${mio(Z.beispielGrossKosten.wert)} that may be substantial on its sheer magnitude` },
  ],
  blick: [
    ["Minimum amount", "None; what counts is the ratio to the total cost"],
    ["Proportionality test", "An inverted sliding scale: the lower the cost, the higher your share"],
    ["What counts", "Your own funds at risk, spent or irrevocably committed"],
    ["What does not count", "Loans secured by the business; money sitting uncommitted in an account; a mere intention"],
    ["Marginality", `More than a minimal living for the family or a significant economic contribution, generally within ${JAHRE} years`],
    ["Who decides", "The US consulate; for an application inside the US, the immigration authority USCIS"],
  ],
  kurz: `There is no fixed investment amount for the E-2 visa. The US State Department’s manual (9 FAM 402.9-6(D)) measures the investment against the total cost of the business: if you fund ${p(VOLL)} of the cost yourself, you meet the proportionality test; the more expensive the business, the smaller the share may be. Only your own funds at risk that are spent or irrevocably committed count. Loans secured by the business and money sitting uncommitted in an account do not. The business must also be more than marginal. The US consulate decides.`,
  bloecke: [
    {
      typ: "text", id: "mindestsumme", h2: "E-2 visa investment amount: no fixed minimum",
      absaetze: [
        "Many guides quote fixed amounts. The statute, the regulation and the US State Department’s manual contain no such figure. The manual says so expressly: no set dollar figure constitutes a minimum investment for the E-2 visa (9 FAM 402.9-6(D)). Neither the State Department’s regulation (22 CFR 41.51(b)(9)) nor the rules of the immigration authority USCIS (8 CFR 214.2(e)) set a lower limit.",
        "Under the regulation, an investment is substantial if it meets three criteria. It is substantial in proportion to the total cost, meaning the cost of purchasing an existing business or creating a new one of the type in question. It is sufficient to show your financial commitment to the business. And it is large enough to make it likely that you will develop and direct the business (22 CFR 41.51(b)(9)).",
        "The manual also states the purpose. The rules on the amount and type of funds are meant to weed out risky undertakings; the investor must be unquestionably committed to the business. That is why your own funds and loans secured by your own assets count above all. How much is enough depends on the nature of the business and its prospects. The consulate decides case by case.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Check your E-2 visa investment amount: share, marginality, documents",
      lead: "Enter the total cost of your enterprise and your own funds. The calculator separates what counts from what does not, works out your share of the total cost and shows whether the business is more than marginal on your plan. It also lists the documents from the State Department’s manual. The result is a guide based on your details; the US consulate decides on the visa.",
      rechner: "e2-investition",
      name: "E-2 visa investment amount calculator",
      beschreibung: "Calculates the qualifying investment for the E-2 visa and its share of the total cost, checks marginality and lists the documents under 9 FAM 402.9.",
    },
    {
      typ: "etappen", id: "rechenweg", h2: "Calculating the investment amount in four steps",
      lead: "This is how the State Department’s manual approaches it, and how the calculator works. The example uses the figures the calculator shows on loading.",
      etappen: [
        { titel: "Determine the total cost", text: `For a new business, the actual cost of becoming operational counts: what has already been acquired, plus cost estimates for everything still needed. For a purchase, the purchase cost counts, normally the fair market value. In the example, it is ${u(START.kosten)}.` },
        { titel: "Gather your own funds", text: `This covers what has already been spent on the business and what is irrevocably committed, for example in an escrow account. In the example, ${u(START.ausgegeben)} has been spent and ${u(START.gebunden)} committed.` },
        { titel: "Deduct what does not count", text: `Loans secured by the assets of the business drop out. Money sitting uncommitted in an account does not count in the first place. In the example, ${u(START.darlehen)} of loans drop out, and the ${u(START.konto)} in the account is left out. ${u(START_INVEST)} counts.` },
        { titel: "Check the share and marginality", text: `${u(START_INVEST)} of ${u(START.kosten)} is ${p(START_ANTEIL)}; other funds cover ${u(START_LUECKE)}. There is no fixed threshold. The consulate also checks whether the business generates more than a minimal living for your family.` },
      ],
    },
    {
      typ: "tabelle", id: "was-zaehlt", h2: "What counts towards the E-2 investment, and what does not",
      lead: "For each type of funds, the manual states whether it counts towards the investment (9 FAM 402.9-6(B) and (C)).",
      kopf: ["Funds", "Counts", "Condition under the manual"],
      zeilen: [
        ["Savings, gifts, inheritance, contest winnings", "yes", "From a legitimate source, in your possession and under your control; the funds may also come from within the US"],
        ["Loans secured by your personal assets", "yes", "For example a second mortgage on your home; you bear the risk"],
        ["Loans on your personal signature alone", "yes", "You bear the risk if the business fails"],
        ["Loans secured by the assets of the business", "no", "Not even with additional personal collateral; the risk is missing"],
        ["Money sitting uncommitted in an account", "no", "Not committed; a mere intention is not enough either"],
        ["Escrow until the visa is issued", "yes", "If the funds are irrevocably committed and released once the visa is issued"],
        ["Equipment and inventory", "yes", "At the amount spent, if used for the business and not for personal purposes"],
        ["Machinery shipped to the US", "yes", "If it is used in an ongoing commercial enterprise"],
        ["Rent and leasing", "partly", "Only the payment for one month; a year’s rent only if paid in advance"],
        ["Patents, copyrights and other intangible property", "yes", "To the extent their value can reasonably be determined, for example through current contracts or valuations by professionals in the field"],
        ["An inherited business", "no", "Inheriting a business is not in itself an investment"],
        ["Undeveloped land, shares without control", "no", "Not an operating business but a holding for appreciation in value"],
      ],
      fuss: [
        `Source: 9 FAM 402.9-6(B) and (C), version of ${FASSUNG}; 22 CFR 41.51(b)(7). As at ${d(S)}.`,
        "The manual does not expressly classify operating funds held in the business account for fixed expenses; it only says that uncommitted money is not enough. How they are treated in a given case is a matter for an immigration lawyer.",
      ],
    },
    {
      typ: "text", id: "proportionalitaet", h2: "The proportionality test: an inverted sliding scale",
      absaetze: [
        `The proportionality test weighs two figures against each other: the qualifying funds you have invested and the cost of the business. If they are the same, you have invested ${p(VOLL)} of the funds needed; the manual calls such an investment substantial. Most cases involve lower percentages. The manual describes the test as an inverted sliding scale: the lower the cost of the business, the higher your share must be. A highly expensive business requires a lower share.`,
        `There are expressly no fixed percentage thresholds. The manual names only two reference points. For start-up costs of ${u(Z.beispielStartkosten.wert)}, an investment of ${p(VOLL)} of the cost would normally qualify. At the other extreme, an investment of ${mio(Z.beispielGrossInvest.wert)} in a business costing ${mio(Z.beispielGrossKosten.wert)} may be substantial on its sheer magnitude; that is ${p(GROSS_ANTEIL)}. Everything in between is weighed by the consulate case by case, in light of the nature of the business and its prospects. Percentages that circulate as fixed thresholds appear in no official source.`,
        "What counts as cost depends on the enterprise. For an existing business, it is generally the purchase cost, normally the fair market value. For a new business, it is the actual cost of becoming operational: the assets you have already acquired, plus estimates for everything still needed. The cost can be evidenced through invoices and contracts for equipment and inventory, appraisals of the market value of land, buildings and machinery, accounting audits and records submitted to government authorities (9 FAM 402.9-6(D)).",
        "The cost depends on the nature of the business. A car manufacturer can easily cost many millions of dollars, a service business such as a consultancy relatively little. On its own, the level of cost does not decide the visa if all other requirements are met. A small business therefore mainly requires a high share of your own funds, and it must be more than marginal. With a low cost in particular, the other two criteria also matter: whether the amount shows your financial commitment and is large enough for you to develop and direct the business (22 CFR 41.51(b)(9)).",
        "Once the investment has been recognised as substantial, the manual says this point generally does not need to be assessed again. The exception is a change in ownership, usually because another company acquires the shares (9 FAM 402.9-6(D)).",
      ],
    },
    {
      typ: "tabelle", id: "beispiele", h2: "Worked examples: investment amount and share of the total cost",
      lead: "This is how the calculator works out five enterprises. Two of them are the manual’s examples; the others show how loans secured by the business and a low cost change the result.",
      kopf: ["Enterprise", "Total cost", "Qualifying", "Share", "Assessment"],
      zeilen: [
        ["Small new business", u(BSP_KLEIN), u(BSP_KLEIN), p(anteilProzent(BSP_KLEIN, BSP_KLEIN)), "Substantial in proportion; the consulate also checks commitment and magnitude"],
        ["New business (the manual’s example)", u(Z.beispielStartkosten.wert), u(Z.beispielStartkosten.wert), p(anteilProzent(Z.beispielStartkosten.wert, Z.beispielStartkosten.wert)), "Would normally qualify"],
        ["New business (the calculator’s example)", u(START.kosten), `${u(START_INVEST)}; ${u(START.darlehen)} of loans secured by the business deducted, ${u(START.konto)} in the account not counted`, p(START_ANTEIL), "Case by case: there is no fixed threshold"],
        ["Purchase with loans", u(BSP_KAUF.kosten), `${u(KAUF_INVEST)}; ${u(BSP_KAUF.darlehen)} of loans secured by the business deducted`, p(anteilProzent(KAUF_INVEST, BSP_KAUF.kosten)), "Case by case: there is no fixed threshold"],
        ["Purchase (the manual’s example)", mio(Z.beispielGrossKosten.wert), mio(Z.beispielGrossInvest.wert), p(GROSS_ANTEIL), "May be substantial on its sheer magnitude"],
      ],
      fuss: [
        `Source of the manual’s two examples: 9 FAM 402.9-6(D), version of ${FASSUNG}; as at ${d(S)}.`,
        "Worked examples, not thresholds. No official source sets amounts for individual sectors; the US consulate decides case by case.",
      ],
    },
    {
      typ: "text", id: "risiko-bindung", h2: "At risk and irrevocably committed",
      absaetze: [
        "Under the manual, investing means placing funds at risk in the commercial sense, in the hope of generating a return. The funds must be subject to partial or total loss if business fortunes reverse. That is why non-profit organisations cannot qualify for E-2 investor status. And that is why loans secured by the assets of the business do not count: they lack your own risk, even if you also pledge personal assets as collateral (9 FAM 402.9-6(B)).",
        "An applicant who is still investing must have firmly committed the funds, and the commitment must be real and irrevocable. A purchase conditional on the issue of the visa can still be irrevocable: if the funds are held in escrow and released once the visa is issued. The regulation expressly names escrow as one of the legal mechanisms for such a commitment (22 CFR 41.51(b)(7)). A mere intention to invest, money sitting uncommitted in an account and prospective arrangements without a present commitment are not enough.",
        "An applicant who is still investing must also be close to the start of actual business operations. Signing contracts that may be broken, or scouting for locations, is not enough. The source of the funds must be legitimate; the consulate may request whatever documentation it needs. The funds may also come from within the US. They must belong to you and be under your control.",
      ],
    },
    {
      typ: "text", id: "marginal", h2: "More than a minimal living: the marginality test",
      absaetze: [
        "A substantial amount alone is not enough; the business must also not be marginal. A marginal business is one that does not have the present or future capacity to generate enough income to provide more than a minimal living for you and your family (9 FAM 402.9-6(E), 22 CFR 41.51(b)(10)).",
        `There is a second route. A business that has the present or future capacity to make a significant economic contribution is not marginal, even if it does not reach that income. The projected future capacity should generally be realisable within ${JAHRE} years from the start of normal business activity. The period therefore starts with normal operations, not with formation.`,
        `This is evidenced with figures. For a new business, the manual’s document list names financial projections for the next ${PLAN} years, supported by a thorough business plan, together with payroll and salary records if there are employees. For an existing business, it names tax returns, financial statements, the payroll register and Forms W-2 and W-4. Neither the manual nor the regulation sets a minimum number of jobs. Financial statements based solely on your own information that nobody has verified are normally insufficient (9 FAM 402.9-6(D)). If an application is refused over the investment, it is worth going through the points on this page: are the funds irrevocably committed, have loans secured by the business been left out, is the source fully documented, and does the plan show more than a minimal living?`,
      ],
    },
    {
      typ: "tabelle", id: "unterlagen", h2: "Documents for the investment amount: the manual’s list",
      lead: "The manual contains a list of suggested evidence (9 FAM 402.9-11(B)). It is expressly a guide and not a list of required documents; the consulate may request further documents.",
      kopf: ["Evidence", "New business", "Purchase of an existing business"],
      zeilen: [
        ["Cost of the business", "Trade association statistics, chamber of commerce estimates, market surveys on start-up costs", "Tax valuation, market appraisal"],
        ["Investment made", "List of equipment and inventory, invoices, proof of payment, first month’s rent or a year’s rent in advance, lease, wire transfer receipts, first business account statements", "Escrow agreement and escrow account statement, signed purchase agreement, closing and settlement papers, loan documents, financial reports, tax returns"],
        ["Source of funds", "Statement of net worth by a certified accountant, records of property or businesses sold, statements crediting the proceeds, audited financial statements", "The same evidence"],
        ["More than marginal", `Financial projections for ${PLAN} years with a thorough business plan; payroll register if there are employees`, "US corporate tax returns, latest financial statement, payroll register, Forms W-2 and W-4"],
        ["Operating business", "Occupational licence and business permits, invoices from suppliers, business transaction records, promotional literature, utility and telephone bills", "The same evidence"],
        ["Nationality and ownership", "Passport, birth certificate or citizenship certificate, share certificates and share register, partnership or joint venture agreement", "The same evidence"],
      ],
      fuss: [`Source: 9 FAM 402.9-11(B), version of ${FASSUNG}; as at ${d(S)}. The manual asks applicants to tab and index their documents and to highlight the key figures in financial statements.`],
    },
    {
      typ: "text", id: "dach", h2: "E-2 visa from Germany, Austria and Switzerland: what applies to the amount",
      absaetze: [
        `All three countries appear on the State Department’s official list of treaty countries, each for E-2: Germany since ${d(E2I_VERTRAG.deutschland)}, Austria since ${d(E2I_VERTRAG.oesterreich)} and Switzerland since ${d(E2I_VERTRAG.schweiz)} (9 FAM 402.9-10). Neither the manual nor the regulation sets country-specific amounts for the investment; the same rules apply.`,
        `Nationality is what counts, not the place of formation. If a company invests, such as a German GmbH, the nationality of its owners counts; at least ${EIGENTUM} per cent of the business must be owned by nationals of the treaty country (9 FAM 402.9-6(F)). The statute names one exception: anyone who acquired the nationality through a financial investment and has never held E status must, at some point before applying, have been domiciled in that country for a continuous period of at least ${WOHNSITZ} years (8 U.S.C. § 1101(a)(15)(E)). As the investor, you direct the business, normally with at least ${KONTROLLE} per cent ownership or through operational control; a managerial position without real control is not enough (9 FAM 402.9-4(B)).`,
        "The costs of a US business arise in US dollars, so the calculator works in dollars. Savings from your home country count like any other legitimate source if you document the path of the funds in full. Machinery that a business ships from Europe to the US to start or enlarge a plant can count towards the investment if it is used in an ongoing commercial enterprise (9 FAM 402.9-6(B)).",
      ],
    },
    {
      typ: "text", id: "kosten", h2: "E-2 visa costs on top of the investment amount",
      absaetze: [
        `For the application at the consulate, the State Department’s schedule of fees sets an application fee of ${u(E2I_ZAHLEN.antragsgebuehr.wert)} for an E visa (22 CFR 22.1, item 21(c)). Depending on nationality, an issuance fee based on reciprocity may be added (item 23). Further statutory fees are possible. You agree the fee of an immigration lawyer with the lawyer directly.`,
        "There are also the company’s running costs: state fees, the registered agent and the annual filings with the US tax authority, the IRS. The manual does not expressly say whether the consulate attributes such costs to the investment, so do not enter them in the calculator as an investment; plan them as expenses in your business plan instead. Nor does the manual say whether legal fees and application fees count towards the investment; they do not belong in the calculator either.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        GRUENDUNG.satz,
        "Ownership and control are set out in your company’s operating agreement; both belong in the file for the E-2 visa. You take responsibility for the investment itself and the visa application together with an immigration lawyer.",
      ],
      punkte: [
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        "Visa: the application is not part of your engagement. Immigration law matters rest with partner lawyers, acting in their own professional capacity.",
        `${TEIL.bedingung}: ${satz("S3", "en")} The US authority alone decides on the visa.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "The calculator gives a guide based on your details, not a commitment. The US consulate alone decides on the visa, or USCIS for an application inside the US; the border authority, CBP, decides on admission.",
        "The calculator assumes one investor and one business. It does not assess joint investments by several owners, the value of intangible property or operating funds in the business account.",
        "The visa application is not part of your engagement. FIAON does not provide legal services, including in immigration law. The investment amount and the individual case rest with partner lawyers for immigration law, who act in their own professional capacity.",
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
        satz("S8", "en"),
        `Regulations as at ${d(S)}, checked against 9 FAM 402.9 (version of ${FASSUNG}), 22 CFR 41.51 and 22 CFR 22.1. Rules and fees may change. This page explains the basics and does not replace a legal or tax review of your case.`,
      ],
    },
  ],
  fragen: [
    { f: "Is there a minimum investment for the E-2 visa?", a: "No. The US State Department’s manual says expressly that no set dollar figure constitutes a minimum investment (9 FAM 402.9-6(D)). What counts is the proportionality test: your qualifying funds in relation to the total cost of the business. The lower the cost, the higher your share must be. The US consulate decides." },
    { f: `Is ${u(BEISPIEL_50K)} enough for an E-2 visa?`, a: `That depends on the total cost, not on the amount alone. If the business costs ${u(BEISPIEL_50K)} to become operational and you fund that cost in full yourself, your share is ${p(anteilProzent(BEISPIEL_50K, BEISPIEL_50K))}. The consulate then checks two things: whether the amount shows your financial commitment and is large enough for you to develop and direct the business (22 CFR 41.51(b)(9)), and whether the business generates more than a minimal living for your family or makes a significant economic contribution.` },
    { f: "Does a loan count as an E-2 investment?", a: "Yes, if you bear the risk yourself. Loans secured by your own personal assets, such as a second mortgage on your home, and loans on your personal signature alone count. Loans secured by the assets of the business do not count, not even with additional personal collateral (9 FAM 402.9-6(B))." },
    { f: "Does money in the business account count towards the E-2 investment?", a: "Money sitting uncommitted in an account that could be withdrawn at any time is not enough under the manual. It counts once it has been spent on the business or irrevocably committed, for example in an escrow account that releases the funds when the visa is issued. The manual does not expressly say how the consulate treats operating funds for fixed expenses." },
    { f: "Does the investment have to be spent before the visa?", a: "Not in full. It is enough to be in the process of investing: the funds are irrevocably committed and business operations are about to start. A purchase conditional on the visa can qualify if the funds are held in escrow and released once the visa is issued. A mere intention or signed contracts alone are not enough." },
    { f: "What does marginal mean for the E-2 visa?", a: `A marginal business is one that does not have the present or future capacity to generate more than a minimal living for you and your family. It is not marginal if it can generate more income or make a significant economic contribution, generally within ${JAHRE} years from the start of normal business activity (22 CFR 41.51(b)(10)).` },
    { f: "Which costs make up the total cost of the business?", a: "For a new business, the actual cost of becoming operational: what you have already acquired, plus estimates for everything still needed. For a purchase, generally the purchase cost, normally the fair market value. This is evidenced through invoices, contracts, appraisals, trade association statistics or chamber of commerce estimates." },
    { f: "Is the investment amount assessed again on renewal?", a: "Generally not. Once the consulate has recognised the investment as substantial, the State Department’s manual says this point generally does not need to be assessed again. The exception is a change in ownership, for example when another company acquires the shares (9 FAM 402.9-6(D))." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/e2-visa-own-us-company", "/en/business/knowledge/us-market-entry", "/en/business/knowledge/esta-business-travel-usa", "/en/business/knowledge/us-market-entry-costs"],
  quellen: [
    ...WERKZEUG.quellen,
    E2I_QUELLEN.cfr214,
    E2I_QUELLEN.uscisE2,
    { titel: "8 U.S. Code § 1101(a)(15)(E) — treaty trader and treaty investor", url: E2I_QUELLEN.usc1101.url },
    { titel: "22 CFR 22.1 — schedule of fees of the U.S. Department of State", url: E2I_QUELLEN.cfr221.url },
  ],
};
