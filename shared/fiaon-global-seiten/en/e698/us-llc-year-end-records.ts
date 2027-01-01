// ═══════════════════════════════════════════════════════════════════════════
// GUIDE FG · 76 — “YEAR END WITH YOUR US LLC: RECORDS TO COLLECT IN JANUARY” (E-698, 01.01.2027)
// Englische Schwester von e698/us-llc-jahresunterlagen.ts: gleicher Aufbau, gleiche Zahlen, gleiche Quellen, neu geschrieben in britischem
// Englisch. Herkunft der Belege und Abgrenzung stehen im deutschen Kopf.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { handlung, satz } from "../../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../../ein-produkt";
import { QUELLEN_WISSEN_EN as Q, QUELLEN_IRS_EN, QUELLEN_STAATEN_EN, STAAT_EN, IRS_EN } from "../../fakten-en";

const S = "2027-01-01";
const P = EIN_PRODUKT.en;

const QUELLEN: Record<string, GlobalQuelle> = {
  p509: { titel: "IRS: Publication 509 (2027), Tax Calendars", url: "https://www.irs.gov/publications/p509" },
  kurse: { titel: "IRS: Yearly average currency exchange rates", url: "https://www.irs.gov/individuals/international-taxpayers/yearly-average-currency-exchange-rates" },
  ao149: { titel: "Section 149 German Fiscal Code (AO): filing of tax returns", url: "https://www.gesetze-im-internet.de/ao_1977/__149.html" },
  ao108: { titel: "Section 108 German Fiscal Code (AO): time limits and dates", url: "https://www.gesetze-im-internet.de/ao_1977/__108.html" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/us-llc-year-end-records",
  sprache: "en",
  schwester: "/business/wissen/us-llc-jahresunterlagen",
  art: "wissen",
  seo: {
    titel: "US LLC: year-end records to collect — FIAON Global",
    beschreibung: "The records of your US LLC that belong in one folder in January 2027, with a worked example, conversion into dollars and a timetable to 15 April 2027.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 76",
  auge: "Knowledge · Year end",
  h1: "Year end with your US LLC.",
  h1b: "What belongs in the folder in January.",
  lead: "The US filing for your LLC is due on 15 April 2027. How much work it takes is decided in January. You have the year's bank statements to hand and still remember what the transfer in March was for. This page lists every record and works through an example.",
  ziffern: [
    { wert: "15 April 2027", label: "is when Form 5472 for 2026 is due, a Thursday" },
    { wert: "$25,000", label: "per form is the IRS penalty, which also applies to missing records" },
    { wert: "9", label: "records belong in the folder, and almost all of them are online" },
  ],
  blick: [
    ["Who it is for", "An LLC with a single owner who is not resident in the US"],
    ["What it is about", "Money between the company and its owner in 2026"],
    ["Most important record", "All statements of the business account from January to December 2026"],
    ["Filing", "Form 5472 with a shortened Form 1120, on paper or by fax"],
    ["More time", "Form 7004 by 15 April 2027, then the date is 15 October 2027"],
    ["Tax return in Germany", "2 August 2027 if you file it yourself"],
  ],
  kurz: "In January, collect every 2026 bank statement of your LLC and mark each payment between you and the company. Those are the amounts Form 5472 asks for: contributions, withdrawals and costs you paid privately for the company. Sales to unrelated customers do not belong there. The filing goes to the US tax authority IRS by 15 April 2027.",
  bloecke: [
    {
      typ: "tabelle", id: "unterlagen", h2: "The records for 2026",
      lead: "Nine records, almost all of which you will find on screen in January. Leave out whatever does not apply to your company.",
      kopf: ["Record", "What it is for", "Where to find it"],
      zeilen: [
        ["Bank statements January to December 2026", "The basis for everything else", "Online access to the business account, one PDF per month"],
        ["List of your contributions", "Part V of Form 5472", "From the statements: every payment from you to the LLC"],
        ["List of your withdrawals", "Part V of Form 5472", "From the statements: every payment from the LLC to you"],
        ["Company costs paid privately", "Also count as a transaction between you and the LLC", "Your private card statement, for example state fee or registered agent"],
        ["Contracts between you and the LLC", "Evidence for loans, rent or remuneration", "Your own files"],
        ["EIN letter from the IRS", "Name and tax number must match exactly", "Formation documents, letter CP 575 or 147C"],
        ["Last filing", "Carry over last year's figures and spelling", "Copy of Form 5472 with fax report or proof of posting"],
        ["Sales invoices", "For your tax return at home", "Invoicing software or sales platform"],
        ["Payments to US contractors", "Check whether Form 1099-NEC is due", "Statements and contracts, this deadline is 1 February 2027"],
      ],
    },
    {
      typ: "text", id: "irrtum", h2: "The most common mistake: turnover",
      absaetze: [
        "In January many owners start by gathering their invoices, and then the form puzzles them. Form 5472 does not ask about your sales to customers at all. The IRS wants to see what moved between the company and the person behind it.",
        "That is why an LLC without a single customer still has to file once you have sent it money or paid the state fee privately. The thought “my company did nothing” can therefore become expensive.",
      ],
    },
    {
      typ: "tabelle", id: "beispiel", h2: "An example with figures",
      lead: "A worked example: a graphic designer from Cologne has run an LLC in Delaware since 2025. Her statements for 2026 show five items. Three of them belong in the filing.",
      kopf: ["Item in 2026", "Amount", "In Form 5472?"],
      zeilen: [
        ["Contribution from her private account in February", "€3,000", "Yes, as a contribution"],
        ["Delaware annual tax for 2025, paid with a private card", "$300", "Yes, she covered a company cost"],
        ["Fees from three customers", "$42,000", "No, unrelated third parties"],
        ["Software and advertising", "$6,400", "No, unrelated third parties"],
        ["Transfers to herself", "$18,500", "Yes, as a withdrawal"],
      ],
      fuss: [
        "The contribution in euros is converted into dollars. At the IRS yearly average for 2025 (0.886) it would be €3,000 ÷ 0.886 = $3,386. The IRS had not yet published the average for 2026 on 1 January 2027.",
        "The IRS also accepts other published rates if you use the same method throughout. Note the rate next to the amount.",
      ],
    },
    {
      typ: "etappen", id: "zeitplan", h2: "From January to 15 April 2027",
      etappen: [
        { titel: "Download and mark the statements", dauer: "by 15 January", text: "Download all twelve months as PDFs. Mark every payment between you and the company in one colour. Do not put this off: if you change institution, the old access is often closed after a short time." },
        { titel: "Clear up the gaps", dauer: "by 31 January", text: "Every unclear payment now gets one sentence. In January you still know that the $240 was a flight change. In April you will be guessing." },
        { titel: "Hand over the figures", dauer: "February", text: "The folder goes to whoever prepares your filing. Come in February and there is time for queries. US tax offices are busiest shortly before the date in April." },
        { titel: "Check and sign the filing", dauer: "March", text: "Compare name, address and EIN with the letter from the IRS. An LLC with several owners is due earlier: Form 1065 must be filed by 15 March 2027." },
        { titel: "File and keep the proof", dauer: "15 April at the latest", text: "The filing goes to the IRS by fax or post. Keep the fax report or proof of posting. It is your evidence that you were on time." },
      ],
    },
    {
      typ: "tabelle", id: "staat", h2: "What else falls due in the new year",
      lead: "The filing with the IRS does not replace any obligation to the state. They are two different recipients.",
      kopf: ["State", "What is due", "Date in 2027"],
      zeilen: [
        ["Delaware", `Annual tax for 2026: ${STAAT_EN.delaware.jahr}, for 2025 it was still $300`, "1 June"],
        ["Florida", `Annual report: ${STAAT_EN.florida.jahr}`, "1 January to 1 May; 1 May is a Saturday, so plan for Friday 30 April"],
        ["Wyoming", `Annual report: ${STAAT_EN.wyoming.jahr}`, "First day of the month in which the LLC was formed"],
      ],
      fuss: ["As at 1 January 2027."],
    },
    {
      typ: "text", id: "deutschland", h2: "The German tax return needs the same folder",
      absaetze: [
        "If you live in Germany, your tax office wants to see figures too. Without a tax adviser, the return for 2026 is due by 2 August 2027. The period of seven months ends on 31 July, but that is a Saturday.",
        "Here it is profit that counts, so you do need the invoices and expenses after all. Put both in the same folder and keep them apart: one section for the IRS, one for the German tax office. Nobody then has to ask you twice.",
        "If you only formed the LLC in 2026, notification of the holding under section 138 of the German Fiscal Code also goes with the tax return. Raise it with your tax adviser.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        "If you form your company with us, the first annual US filing is included. In January we tell you which statements we need, draw up the list of contributions and withdrawals and prepare the filing. You check it and sign.",
        "If you formed your LLC elsewhere, we first look at it as a whole: register, tax number, outstanding filings. Where years are missing, we catch up on them with you. Both begin with the assessment on our website.",
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you should know",
      punkte: [
        `Form 5472 is due on ${IRS_EN.frist5472}. You must file for the extension before the first deadline expires.`,
        "This page describes an LLC with one owner and a calendar year. If your LLC has several owners or is taxed as a corporation, other forms apply.",
        satz("S10", "en"),
        satz("S8", "en"),
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "If questions come up while you collect",
      eintraege: [
        { pfad: "/en/business/knowledge/form-5472", tag: "Form" },
        { pfad: "/en/business/knowledge/us-llc-deadlines", tag: "Deadlines" },
        { pfad: "/en/business/knowledge/reinstate-or-dissolve-us-llc", tag: "Missed years" },
        { pfad: "/en/business/knowledge/us-llc-german-resident", tag: "Germany" },
      ],
    },
  ],
  fragen: [
    { f: "When is Form 5472 for 2026 due?", a: "On Thursday 15 April 2027, if the tax year of your LLC is the calendar year. Form 7004 extends the deadline to 15 October 2027. The request for the extension must itself reach the IRS by 15 April." },
    { f: "Do I have to file Form 5472 without any turnover?", a: "Usually yes. What matters is whether money moved between you and the LLC. That includes contributions, withdrawals and fees you paid privately for the company. Sales to customers have no bearing on the obligation." },
    { f: "Which bank statements do I need?", a: "Every statement of the business account from January to December 2026, including months without movement. Add the private statements that show company costs. Download the statements as PDFs; a screenshot of the transaction list may not be enough." },
    { f: "Which exchange rate do I use to convert euros into dollars?", a: "The IRS has no official rate and accepts any published rate that you use consistently. Its own table of yearly averages is the usual choice. For 2025 it shows 0.886 euros to the dollar. The figure for 2026 was still missing on 1 January 2027." },
    { f: "What happens if I forget the filing?", a: `The IRS can impose ${IRS_EN.strafe5472}. If the filing is still missing more than ninety days after a notice from the authority, further amounts are added. Catch up on missed years of your own accord, with a written explanation.` },
    { f: "Can I file Form 5472 online?", a: "An LLC with a foreign owner files the form on paper or by fax, together with a shortened Form 1120. Keep the fax report or proof of posting. Do not rely on the IRS confirming receipt." },
    { f: "How long do I have to keep the records?", a: "Keep everything for at least eight years, which also covers the German retention period for accounting records. The IRS requires the records behind Form 5472 to be available for as long as the filing can be examined. Digital copies in two places are enough day to day." },
    { f: "I formed my LLC elsewhere. Will FIAON Global take on the filing?", a: `Yes, after looking at the company as a whole. We check register, EIN and earlier filings and then tell you what is missing. Begin through “${handlung("angebot", "en")}” and state where and in which year your LLC was formed.` },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/form-5472", "/en/business/knowledge/us-llc-deadlines", "/en/business/knowledge/review-an-existing-us-llc", "/en/business/knowledge/us-company-roadmap"],
  quellen: [
    Q.i5472,
    QUELLEN_IRS_EN[5],
    QUELLEN.p509,
    QUELLEN.kurse,
    QUELLEN_STAATEN_EN.delaware[1],
    QUELLEN_STAATEN_EN.florida[1],
    QUELLEN_STAATEN_EN.wyoming[0],
    QUELLEN.ao149,
    QUELLEN.ao108,
    Q.ao138,
  ],
};
