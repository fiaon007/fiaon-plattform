// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KNOWLEDGE: THE W-8BEN-E FORM (25.11.2026, E-530, FG · 61)
//
// Die englische Schwester von ../../e530/w-8ben-e-formular.ts. Hauptsuchwort EN „W-8BEN-E form“ (Titel vorn, H1, erster
// Satz des Leads, eine H2); daneben “how to fill out W-8BEN-E”, “W-8BEN vs W-8BEN-E”, “W-8BEN-E line 14b”.
// Britisches Englisch, inhaltlich identisch: dieselben Bausteine in derselben Reihenfolge, dieselben ids, gleich viele
// Absätze, Punkte, Zeilen, Fragen, Blick-Zeilen und Kennziffern; Quellen mit denselben Adressen in derselben Reihenfolge.
// Alle Zahlen und Regeln wie in der deutschen Fassung am 25.11.2026 an den amtlichen Texten geprüft (IRS Instructions for
// Forms W-8BEN-E und W-8BEN, Rev. 10/2021; Form W-9, Rev. March 2024; IRS Tax Treaty Tables 1 und 4; Publication 515
// (2026); 26 CFR § 301.7701-2 und -3; Abkommenstexte bei der IRS; IRS-Warnung zu gefälschten W-8BEN).
// Wortwand EN: kein „0%“ (Satz 0 = “exempt”), kein “up to”, keine Ziffer vor days/months, kein “recommend”, kein “advice”,
// kein “free”, britische Schreibung (“licence”, “organisation”), keine deutschen Datumsformate. Formular-Wortlaut mit
// “organization” steht nur auf der deutschen Seite (die EN-Wand prüft amerikanische Schreibung); hier kurze Zeilennamen.
// Nachprüfung 25.11.2026 wie DE: 26 CFR § 1.894-1(d)(1), § 1.1472-1(c)(1)(iv)(A)(4)/(B)(1), Teil XVIII, Zeile 9b/9c, 14b.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";
import { QUELLEN_WISSEN_EN as QW } from "../../fakten-en";
import { SCHRITTE_KOPF, SECHS_SCHRITTE } from "../../../fiaon-global-saetze";
import { W8_ZAHLEN as Z } from "../../werkzeuge/w8-w9-formular";
import { prozentText } from "../../werkzeuge/kern";

const S = "2026-12-23";
const P = EIN_PRODUKT.en;
/** “Your part” and “Condition” and steps 1 and 2 of the fixed narrative (language guide 2.1, 2.2). */
const TEIL = SCHRITTE_KOPF.en.teile;
const GRUENDUNG = SECHS_SCHRITTE.en.find((x) => x.nr === 1)!;
const UNTERLAGEN = SECHS_SCHRITTE.en.find((x) => x.nr === 2)!;
/** Who handles tax questions — the same wording as on the country pages. */
const STEUERFRAGEN = "Licensed tax advisers from our partner network handle tax questions";

/** Rates from IRS Table 1 (via the tool, one source): a rate of 0 reads “exempt”. */
const p = (n: number) => prozentText(n, "en");
const satzText = (n: number) => (n === 0 ? "exempt" : p(n));

/** Quellen dieses Beitrags — dieselben Adressen wie in der deutschen Fassung, englische Titel. */
const QUELLEN: Record<string, GlobalQuelle> = {
  w8bene: { titel: "IRS — Instructions for Form W-8BEN-E (Rev. 10/2021)", url: "https://www.irs.gov/instructions/iw8bene" },
  fw8bene: { titel: "IRS — Form W-8BEN-E (Rev. 10/2021)", url: "https://www.irs.gov/pub/irs-pdf/fw8bene.pdf" },
  aboutW8bene: { titel: "IRS — About Form W-8BEN-E: current revision", url: "https://www.irs.gov/forms-pubs/about-form-w-8-ben-e" },
  w8ben: { titel: "IRS — Instructions for Form W-8BEN (Rev. 10/2021)", url: "https://www.irs.gov/instructions/iw8ben" },
  fw8ben: { titel: "IRS — Form W-8BEN (Rev. 10/2021)", url: "https://www.irs.gov/pub/irs-pdf/fw8ben.pdf" },
  w9: { titel: "IRS — Form W-9 (Rev. March 2024) with instructions", url: "https://www.irs.gov/pub/irs-pdf/fw9.pdf" },
  w9anfrage: { titel: "IRS — Instructions for the Requester of Form W-9 (Rev. 03/2024)", url: "https://www.irs.gov/instructions/iw9" },
  tabellen: { titel: "IRS — Tax Treaty Tables (page updated on 23 February 2026)", url: "https://www.irs.gov/individuals/international-taxpayers/tax-treaty-tables" },
  tabelle1: { titel: "IRS — Tax Treaty Table 1: Tax rates on income other than personal service income (Rev. May 2023)", url: "https://www.irs.gov/pub/irs-lbi/tax-treaty-table-1.pdf" },
  tabelle4: { titel: "IRS — Tax Treaty Table 4: Limitation on Benefits", url: "https://www.irs.gov/pub/irs-lbi/Tax_Treaty_Table_4.pdf" },
  p515: { titel: "IRS — Publication 515 (2026): Withholding of tax on nonresident aliens and foreign entities", url: "https://www.irs.gov/publications/p515" },
  cfr2: { titel: "26 CFR § 301.7701-2 — Business entities; definitions (eCFR)", url: "https://www.ecfr.gov/current/title-26/section-301.7701-2" },
  cfr3: { titel: "26 CFR § 301.7701-3 — Classification of certain business entities, default rules (eCFR)", url: "https://www.ecfr.gov/current/title-26/section-301.7701-3" },
  cfr894: { titel: "26 CFR § 1.894-1 — Income affected by treaties, para. (d): fiscally transparent entities (eCFR)", url: "https://www.ecfr.gov/current/title-26/section-1.894-1" },
  cfr1472: { titel: "26 CFR § 1.1472-1 — Withholding on NFFEs, definition of passive income (eCFR)", url: "https://www.ecfr.gov/current/title-26/section-1.1472-1" },
  dbaDe: { titel: "United States–Germany income tax convention of 1989, text published by the IRS", url: "https://www.irs.gov/pub/irs-trty/germany.pdf" },
  dbaAt: { titel: "United States–Austria income tax convention, text published by the IRS", url: "https://www.irs.gov/pub/irs-trty/austria.pdf" },
  dbaCh: { titel: "United States–Switzerland income tax convention, text published by the IRS", url: "https://www.irs.gov/pub/irs-trty/swiss.pdf" },
  betrug: { titel: "IRS — Fake Form W-8BEN used in IRS tax scams", url: "https://www.irs.gov/privacy-disclosure/fake-form-w-8ben-used-in-irs-tax-scams" },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/w-8ben-e-form",
  sprache: "en",
  schwester: "/business/wissen/w-8ben-e-formular",
  art: "wissen",
  seo: {
    titel: "W-8BEN-E form: line-by-line guide and checker — FIAON Global",
    beschreibung: "W-8BEN-E form explained line by line, treaty withholding rates for Germany, Austria and Switzerland, plus a form finder for W-8BEN, W-8BEN-E or W-9.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 61",
  auge: "Knowledge · US tax forms",
  h1: "The W-8BEN-E form.",
  h1b: "Line by line, with a form finder.",
  lead: "The W-8BEN-E form is what a US customer, payment service or financial institution asks a company in Germany, Austria or Switzerland to complete once it needs to know the company’s tax status. The form shows that the company is not a US person and claims the reduced rate under a double taxation treaty. This page explains every important line according to the official IRS instructions. The form finder shows whether a W-8BEN, a W-8BEN-E or a W-9 applies in your case.",
  ziffern: [
    { wert: p(Z.gesetzlich.wert), label: "US withholding tax on certain US-source income (FDAP) if no valid form is in place" },
    { wert: p(Z.dividendeDe.wert), label: "Rate on dividends under the treaties with Germany, Austria and Switzerland (IRS Table 1)" },
    { wert: String(Z.gueltigJahre.wert), label: "calendar years after the year of signing for which the form generally remains valid" },
  ],
  blick: [
    ["Who provides it", "Companies outside the US, such as a GmbH, UG or AG, that receive payments from the US"],
    ["Other forms", "Individuals: W-8BEN · partnerships: W-8IMY · US persons and many US LLCs: W-9"],
    ["Recipient", "The payer (withholding agent), never the IRS"],
    ["Without the form", `${p(Z.gesetzlich.wert)} on certain US-source income, depending on the payment ${p(Z.backup.wert)} backup withholding instead`],
    ["Validity", "Until the end of the third calendar year after signing"],
    ["Revision", "Form and instructions 10/2021, the current revision according to the IRS (as at 25 November 2026)"],
  ],
  kurz: "A company outside the US completes the W-8BEN-E form when a US payer asks about its status. Part I covers the name, the country of incorporation, the classification as a corporation and the FATCA status, for example active NFFE. Part III claims the treaty: the country of residence and a limitation on benefits test. The form is signed in Part XXX, with the date in the format MM-DD-YYYY. It goes to the payer, not to the IRS, and remains valid until the end of the third following calendar year.",
  bloecke: [
    {
      typ: "text", id: "was-ist", h2: "What the W-8BEN-E form is",
      absaetze: [
        "The official title of Form W-8BEN-E is “Certificate of Status of Beneficial Owner for United States Tax Withholding and Reporting (Entities)”. Foreign companies use it to document their status for two sets of US tax rules: chapter 3 governs withholding tax on US-source income, and chapter 4 (FATCA) governs the documentation and reporting of payments and financial accounts. The form and its instructions are in the 10/2021 revision, which the IRS lists as current.",
        `Foreign persons pay ${p(Z.gesetzlich.wert)} US tax on the gross amount of certain US-source income. The instructions list interest, dividends, rents, royalties, compensation for services and other periodic income (FDAP). The payer withholds the tax and is called the withholding agent on the form. With a valid W-8BEN-E, the payer may treat your company as a foreign beneficial owner and apply the lower rate of a treaty. Without the form, the payer may withhold ${p(Z.gesetzlich.wert)} or apply backup withholding of ${p(Z.backup.wert)}.`,
        "The form should be in place before the payment is made. US customers may therefore ask for it with the first order, even for services your company performs entirely abroad. For fees, what counts is where the service is performed, not where the payer is based: services performed outside the US are not US-source income (IRS Publication 515). In that case the form mainly shows that the payment does not go to a US person.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "W-8BEN, W-8BEN-E or W-9: the form finder",
      lead: "Choose who receives the payment, where you are tax resident and what the payment is for. The finder shows the form, the key lines for your case, the rate according to the IRS table and the expiry date as a calendar entry. The result is guidance; discuss your individual case with your tax adviser.",
      rechner: "w8-w9-formular",
      name: "Form finder for W-8BEN, W-8BEN-E and W-9",
      beschreibung: "Shows from a few details whether a W-8BEN, W-8BEN-E, W-8IMY or W-9 applies, with line-by-line help, the rate from the IRS treaty table and the expiry date.",
    },
    {
      typ: "tabelle", id: "welches-formular", h2: "W-8BEN, W-8BEN-E, W-8IMY or W-9: who provides which form",
      lead: "What counts is who receives the payment as beneficial owner and how US tax rules classify that person. The law of your own country plays no part in this.",
      kopf: ["Recipient of the payment", "Form", "Who signs"],
      zeilen: [
        ["Individual resident in Germany, Austria or Switzerland, including a sole trader", "W-8BEN", "you"],
        ["GmbH, UG or AG", "W-8BEN-E", "an authorised representative of the company"],
        ["Partnership (GbR, OHG, OG, KG)", "generally W-8IMY, plus a W-8BEN or W-8BEN-E from each partner", "the partnership and each partner"],
        ["Single-member US LLC without an election", "the owner’s W-8BEN or W-8BEN-E", "the owner, not the LLC"],
        ["Multi-member US LLC or US LLC taxed as a corporation", "W-9", "the LLC itself"],
        ["US citizen, green card holder or anyone meeting the substantial presence test", "W-9", "you, even if you live abroad"],
        ["Income from a US trade or business", "W-8ECI; to claim treaty benefits for business profits without a US permanent establishment, W-8BEN-E with line 15; for personal services performed in the US, Form 8233 or W-4", "the recipient"],
      ],
      fuss: [
        "Sources: IRS instructions for Forms W-8BEN-E and W-8BEN (Rev. 10/2021), Form W-9 (Rev. 03/2024), 26 CFR § 301.7701-2 and -3. Exceptions according to the IRS: a partnership that is itself liable to tax as a resident of its country (hybrid entity) provides a W-8BEN-E to claim treaty benefits. A partnership may also use the W-8BEN-E solely to document its FATCA status to a financial institution, or to identify itself as the payee to a payment service (participating payee, section 6050W).",
      ],
    },
    {
      typ: "tabelle", id: "zeilen", h2: "Completing the W-8BEN-E form: the key lines",
      lead: "The example is a German GmbH with no permanent establishment in the US whose income is mainly not passive; a US customer pays it royalties for software it has developed itself and markets with its own staff. The first column gives each line with its label on the form. The form has thirty parts. In this example the GmbH completes four of them: Part I, Part III, its status in Part XXV and the signature in Part XXX.",
      kopf: ["Line (label on the form)", "What to enter", "What to watch"],
      zeilen: [
        ["1 Name of the beneficial owner", "The company’s name as shown in the commercial register, for example “Muster GmbH”", "If your GmbH is the sole owner of a US LLC, the GmbH goes here, not the LLC"],
        ["2 Country of incorporation", "“Germany”, “Austria” or “Switzerland”", "The country under whose law the company was formed"],
        ["3 Name of disregarded entity receiving the payment", "usually blank", "Only if the LLC has its own GIIN; otherwise the LLC’s name goes on line 10"],
        ["4 Chapter 3 Status (entity type)", "“Corporation”", "Classification under US tax rules: a GmbH or UG without an election, an AG always"],
        ["5 Chapter 4 Status (FATCA status)", "“Active NFFE”", "If at least half of the income or of the assets is passive, “Passive NFFE” and Part XXVI"],
        ["6 Permanent residence address", "Registered office of the company", "No P.O. box, no in-care-of address other than the registered address"],
        ["8 U.S. taxpayer identification number (TIN)", "EIN, if you have one", "Required for the treaty rate only without a tax number on line 9b"],
        ["9b Foreign TIN", "The company’s tax number in its country of residence", "Needed for the treaty rate if line 8 is left blank; never a shareholder’s number"],
        ["10 Reference number(s)", "optional", "This is where the name of a US LLC goes if the payment is made in its name"],
        ["14a The beneficial owner is a resident of …", "“Germany”", "Only if you claim a rate under the treaty"],
        ["14b … limitation on benefits", "one test ticked", `Usually the active trade or business test or the ownership and base erosion test; Art. ${Z.lobDe.wert} (Germany), Art. ${Z.lobAt.wert} (Austria), Art. ${Z.lobCh.wert} (Switzerland)`],
        ["15 Special rates and conditions", "blank in the example", "Needed, for example, for dividends at an ownership-based rate or business profits without a permanent establishment"],
        ["Part XXV Active NFFE", "line 39 ticked", `Less than ${p(Z.passivGrenze.wert)} passive income in the prior year and less than ${p(Z.passivGrenze.wert)} passive assets`],
        ["Part XXX Certification", "signature, name, date", "Date in the format MM-DD-YYYY; tick the box confirming capacity to sign"],
      ],
      fuss: [
        "Source: IRS, Instructions for Form W-8BEN-E (Rev. 10/2021) and Form W-8BEN-E (Rev. 10-2021). Complete line 7 (mailing address) only if it differs; line 9a (GIIN) concerns only financial institutions and certain direct reporting entities. Line 9c (FTIN not legally required) concerns companies that document a financial account at a US office of a financial institution and are not legally required to have a tax number in their country.",
      ],
    },
    {
      typ: "text", id: "teil-drei", h2: "Part III: treaty rate, limitation on benefits and line 15",
      absaetze: [
        `You only need Part III if your company claims a rate lower than ${p(Z.gesetzlich.wert)} for a payment. On line 14a you name the country in which the company is resident for treaty purposes and tick the box. By ticking the box on line 14b you confirm two things: your company derives the income itself, and it meets the limitation on benefits (LOB) article of the treaty.`,
        `The limitation on benefits is meant to prevent residents of third countries from using a treaty that was not intended for them. The treaties with Germany, Austria and Switzerland contain it, according to IRS Table 4 in Art. ${Z.lobDe.wert}, Art. ${Z.lobAt.wert} and Art. ${Z.lobCh.wert}. Line 14b of the form offers eleven boxes; you tick the test your company meets. For a company with its own business operations, mainly two are relevant, both summarised by the IRS in its instructions. The “active trade or business test” generally requires an active business in the country of residence to which the income is connected. Under the “ownership and base erosion test”, generally more than half of the vote and value of the shares is owned by individuals, governments, tax-exempt entities or listed companies resident in the same country, and less than half of the gross income is paid to persons who do not meet that condition. The wording of the article itself is what counts; your tax adviser can confirm which test your company meets.`,
        `Line 15 stays blank if the rate already follows from line 14. It is needed where a rate depends on conditions that line 14 does not cover. The IRS names dividends at an ownership-based rate, royalties with different rates by type and business profits without a permanent establishment in the US. For the treaty with Germany, the instructions show the exemption of dividends under Art. 10(3): a direct holding of at least ${p(Z.mutterAnteilDe.wert)} of the voting power for the twelve-month period ending on the date entitlement to the dividend is determined, and the conditions of Art. ${Z.lobDe.wert}(2)(f)(aa) and (bb) and (4). The rate box then shows a zero.`,
      ],
    },
    {
      typ: "tabelle", id: "quellensteuer", h2: "US withholding tax under the treaties: Germany, Austria, Switzerland",
      lead: "The rates come from the official IRS Table 1 in the May 2023 revision; the IRS last updated the page with the tables on 23 February 2026. They apply to income that is not attributable to a permanent establishment in the US.",
      kopf: ["Income", "Germany", "Austria", "Switzerland"],
      zeilen: [
        ["Without a treaty (statutory rate)", p(Z.gesetzlich.wert), p(Z.gesetzlich.wert), p(Z.gesetzlich.wert)],
        ["Dividends, general (Art. 10(2))", satzText(Z.dividendeDe.wert), satzText(Z.dividendeAt.wert), satzText(Z.dividendeCh.wert)],
        [`Dividends to companies holding directly at least ${p(Z.direktAnteilDe.wert)} of the voting stock`, satzText(Z.direktDe.wert), satzText(Z.direktAt.wert), satzText(Z.direktCh.wert)],
        [`Dividends to a parent company holding directly at least ${p(Z.mutterAnteilDe.wert)} for twelve months`, `${satzText(Z.mutterSatzDe.wert)}, subject to conditions (Art. 10(3))`, satzText(Z.direktAt.wert), satzText(Z.direktCh.wert)],
        ["Interest, general (Art. 11(1))", satzText(Z.zinsenDe.wert), satzText(Z.zinsenAt.wert), satzText(Z.zinsenCh.wert)],
        ["Royalties for patents, know-how, copyright and software (Art. 12)", satzText(Z.lizenzDe.wert), satzText(Z.lizenzAt.wert), satzText(Z.lizenzCh.wert)],
        ["Royalties for film and television", satzText(Z.filmDe.wert), satzText(Z.filmAt.wert), "not applicable according to the IRS table (n/a)"],
      ],
      fuss: [
        `Source: IRS, Tax Treaty Table 1 (Rev. May 2023), columns 1, 6, 7 and 10 to 12 with footnotes b, jj, oo, ss and tt. Special rules apply to dividends from REITs and regulated investment companies (RICs). For contingent interest that is not portfolio interest, the table gives a withholding rate of ${p(Z.bedingteZinsen.wert)} for all three countries; for Germany, the same footnote refers to the dividends article of the treaty. For interest and royalties paid to recipients in Austria, ${p(Z.drittstaatAt.wert)} applies if the income is attributable to a permanent establishment in a third country, the tax paid there is less than ${p(Z.drittstaatGrenzeAt.wert)} of the Austrian tax and the income is not derived from an active business there. The table generally treats software as copyright.`,
        "According to the IRS, the table is not a complete guide to every requirement; the treaty and its technical explanation are what count. The rate only concerns withholding in the US, not tax in your own country.",
      ],
    },
    {
      typ: "text", id: "fatca", h2: "Chapter 4: active NFFE or passive NFFE",
      absaetze: [
        "On line 5 your company states its chapter 4 (FATCA) status. A company that is not a financial institution is called an NFFE (non-financial foreign entity) on the form. There are two main options for it: active NFFE or passive NFFE. Your company needs a status if it receives a payment that falls under chapter 4, or if a financial institution documents a financial account of the company.",
        `An active NFFE is a company whose gross income in the prior year was less than ${p(Z.passivGrenze.wert)} passive and whose assets produce passive income to the extent of less than ${p(Z.passivGrenze.wert)}; assets are measured as a weighted quarterly average. Passive income includes dividends, interest, rents and royalties. Rents and royalties derived in the active conduct of a business carried on at least partly by the company’s own employees do not count (Treas. Reg. § 1.1472-1(c)(1)(iv)(A)(4)), nor do interest and dividends from related companies to the extent they come from those companies’ non-passive income (§ 1.1472-1(c)(1)(iv)(B)(1)). A company that stays within these limits ticks line 39 in Part XXV.`,
        "A passive NFFE is a company that does not document any other status, for example because its income comes mainly from interest, rents or portfolio holdings. It ticks line 40a in Part XXVI, plus 40b if it has no substantial US owners, or 40c with the name, address and tax number of each US owner in Part XXIX. The form also provides further statuses, for example for newly formed companies not yet operating a business (Part XIX) or for holding companies, treasury centres and captive finance companies within a non-financial corporate structure (Part XVIII); each has its own requirements.",
      ],
    },
    {
      typ: "text", id: "us-llc", h2: "W-8BEN-E and W-9 for your own US LLC",
      absaetze: [
        "With your own US LLC, the form depends on how US tax rules classify the LLC. Without an election, a single-member LLC is disregarded for tax purposes (disregarded entity) and a multi-member LLC is a partnership (26 CFR § 301.7701-3). With Form 8832, the LLC can elect to be taxed as a corporation.",
        "If you or your GmbH are the sole owner, the LLC does not provide a form; its owner does: you as an individual provide a W-8BEN, your GmbH a W-8BEN-E. Line 1 shows your name or your GmbH’s, never the name of the LLC. If the payment is made in the LLC’s name, give its name as a reference, on line 7 of the W-8BEN or line 10 of the W-8BEN-E. Form W-9 states that a foreign owner provides a W-8 even if the owner has a US tax number; if the owner is a US citizen or green card holder, they provide a W-9 in their own name. The owner can only claim the treaty rate on payments to the LLC if their country of residence also treats the LLC as fiscally transparent (Treas. Reg. § 1.894-1(d)). If that country classifies the LLC as a company, the treaty rate does not apply to these payments; have your tax adviser confirm the classification.",
        "A multi-member LLC, or an LLC taxed as a corporation, is itself a US person. It provides a W-9 with its EIN and ticks “LLC” on line 3a with the code P or C. If it makes payments to members abroad, it collects their W-8BEN or W-8BEN-E. If an LLC treated as a partnership has income from a US trade or business, it withholds tax for foreign members itself (section 1446).",
      ],
    },
    {
      typ: "text", id: "gueltigkeit", h2: "Validity, changes and signature",
      absaetze: [
        "A W-8BEN-E is valid from the date of signing until the last day of the third following calendar year. The IRS gives the example of a form dated 30 September 2014 that remains valid until 31 December 2017. Under certain conditions a form remains valid indefinitely as long as circumstances do not change. If any information changes, for example through a move to another country or a new status, you notify the payer within thirty days and provide a new form.",
        "The form must be signed by an authorised representative of the company, who confirms with a box that they have the capacity to sign. If an agent signs, the power of attorney is attached, for example on Form 2848. An electronic signature is permitted if the payer accepts it; according to the IRS, simply typing a name is not an electronic signature. The date is in US format, month-day-year (MM-DD-YYYY): 25 November 2026 becomes 11-25-2026.",
        "The form goes to the payer or to the person requesting it, never to the IRS. If you receive several types of income from the same payer for which you claim different benefits, the payer may ask for a separate form for each type; as a rule each payer needs its own copy.",
      ],
    },
    {
      typ: "text", id: "fehler", h2: "Mistakes that make a W-8BEN-E unusable",
      absaetze: ["These points from the IRS instructions lead to an incorrect or incomplete form:"],
      punkte: [
        "The wrong form: a W-8BEN-E for an individual (correct: W-8BEN), for a partnership receiving US-source income (generally correct: W-8IMY) or for a multi-member US LLC (correct: W-9).",
        "The LLC’s name on line 1 although the LLC is disregarded for tax purposes.",
        "A P.O. box or an in-care-of address on line 6.",
        "Part III left blank although a treaty rate is meant to apply, or no box ticked on line 14b.",
        "A status ticked on line 5 but the matching part missing, for example Part XXV.",
        "The date in European format instead of MM-DD-YYYY, or a name merely typed instead of signed.",
        "No new form within thirty days after a change.",
      ],
      nach: "An email in the name of the IRS asking for a W-8BEN with a passport number, PIN or passcodes is a scam, according to the IRS. The genuine form does not ask for this information and only goes to the payer. The IRS asks you to forward such emails unchanged to phishing@irs.gov.",
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        `${GRUENDUNG.satz} ${UNTERLAGEN.satz}`,
        "The EIN and the formation documents supply the details US customers ask for on tax forms.",
      ],
      punkte: [
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil} ${UNTERLAGEN.ihrTeil}`,
        `Tax forms: ${STEUERFRAGEN}.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "This page and the form finder explain the forms according to the IRS instructions (as at 25 November 2026). They do not replace a tax review of your case. The payer applies the rate; have your tax adviser confirm how your income is classified.",
        "Treaty rates only concern withholding in the US. Tax liability in your country of residence remains; whether and how that country credits the US tax depends on its law and the treaty.",
        `${STEUERFRAGEN}. Forms, instructions and rates may change; the version published by the IRS on the day you sign is what counts.`,
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
      ],
    },
  ],
  fragen: [
    { f: "Who needs to complete Form W-8BEN-E?", a: "A company outside the US that receives a payment from US sources or that a financial institution asks about its status. For a GmbH, UG or AG from Germany, Austria or Switzerland it is the right form. Individuals use the W-8BEN, partnerships generally the W-8IMY and US persons the W-9." },
    { f: "What is the difference between W-8BEN and W-8BEN-E?", a: "The W-8BEN is for individuals, the W-8BEN-E for entities. The W-8BEN has one page and three parts; the W-8BEN-E has thirty parts because it also asks for the company’s FATCA status. If you are the sole owner of a US LLC, you provide a W-8BEN as an individual, rather than the LLC providing a W-8BEN-E." },
    { f: "Do I need a US tax number for the W-8BEN-E?", a: "Not always. The instructions require an EIN on line 8, for example, if your company claims a treaty rate without giving a tax number from its country of residence on line 9b, or if it is a partner in a US partnership with a US trade or business. No US tax number is needed for the treaty rate on dividends and interest from actively traded securities." },
    { f: "Do I send the W-8BEN-E to the IRS?", a: `No. The form goes to the payer or to whoever requests it, such as your US customer or a payment service. The IRS does not receive it. Provide it before the first payment; otherwise the payer may withhold ${p(Z.gesetzlich.wert)}.` },
    { f: "How long is a W-8BEN-E valid?", a: "Generally until the end of the third calendar year after signing: a form dated 25 November 2026 is valid until 31 December 2029. If any information changes, provide a new form within thirty days. Under certain conditions a form remains valid without an expiry date." },
    { f: "Whose name goes on the W-8BEN-E if my GmbH owns a US LLC?", a: "Your GmbH’s name on line 1, not the LLC’s: without an election, a single-member LLC is disregarded for US tax purposes. You enter the LLC’s name as a reference on line 10. Line 3 stays blank as long as the LLC has no GIIN of its own. If the LLC elects to be taxed as a corporation, it provides a W-9 with its own EIN." },
    { f: "Is my GmbH an active NFFE or a passive NFFE?", a: `It is an active NFFE if less than ${p(Z.passivGrenze.wert)} of its gross income in the prior year was passive and less than ${p(Z.passivGrenze.wert)} of its assets produce passive income. Royalties from an active business run at least partly by its own employees are not passive. For a holding company, dividends paid by operating subsidiaries out of their active income are not passive either, so it may be an active NFFE or use Part XVIII. Your tax adviser can confirm the status.` },
    { f: "Which tax number goes on line 9b of the W-8BEN-E?", a: "The tax number that your country of residence issued to your company for tax purposes (foreign TIN), never a shareholder’s number. According to the IRS, it is sufficient for the treaty rate if line 8 has no EIN. The EU VAT identification number serves VAT purposes; check with your tax adviser which number your tax authority uses as the company’s tax number." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/amazon-stripe-paypal-us-llc", "/en/business/knowledge/us-llc-tax", "/en/business/knowledge/us-llc-german-resident", "/en/business/knowledge/us-tax-id-number", "/en/business/software-and-agencies", "/en/business/knowledge/german-e-invoicing-us-company"],
  quellen: [
    QUELLEN.w8bene,
    QUELLEN.fw8bene,
    QUELLEN.aboutW8bene,
    QUELLEN.w8ben,
    QUELLEN.fw8ben,
    QUELLEN.w9,
    QUELLEN.w9anfrage,
    QUELLEN.tabellen,
    QUELLEN.tabelle1,
    QUELLEN.tabelle4,
    QUELLEN.p515,
    QUELLEN.cfr2,
    QUELLEN.cfr3,
    QUELLEN.cfr894,
    QUELLEN.cfr1472,
    QUELLEN.dbaDe,
    QW.dba,
    QUELLEN.dbaAt,
    QUELLEN.dbaCh,
    QUELLEN.betrug,
  ],
};
