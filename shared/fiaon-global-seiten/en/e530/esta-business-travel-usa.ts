// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KNOWLEDGE: ESTA BUSINESS TRAVEL — WHAT FOUNDERS MAY DO IN THE US (25.11.2026, E-530, FG · 63)
//
// Die englische Schwester von ../../e530/esta-geschaeftsreise-usa.ts. Hauptsuchwort EN „ESTA business travel“ (Titel,
// H1, Lead, erste H2); daneben „can I work on ESTA“, „ESTA permitted activities“, „B-1 visa requirements“, „ESTA fee
// 2026“, „ESTA validity“, „ESTA trade show“, „ESTA vs B-1“. Werkzeug: ESTA-Prüfer (werkzeuge/esta-b1-e2.ts) als zweiter
// Baustein.
//
// Britisches Englisch, inhaltlich gleich: dieselben Bausteine in derselben Reihenfolge, dieselben ids, gleich viele
// Absätze, Punkte, Zeilen, Fragen, Blick-Zeilen und Kennziffern; Quellen mit denselben Adressen in derselben Reihenfolge
// (englische Titel). Alle Zahlen aus ESTA_ZAHLEN — eine Quelle mit dem Werkzeug und der deutschen Seite. Geprüft am
// 25.11.2026 wie in der deutschen Fassung beschrieben.
//
// Wortwand EN: kein „up to“ („at most“), keine Frist mit Ziffer („ninety days“), kein „free“, „guarantee“, „advice“,
// „order“, „offer“, „mandate“, „stage“, „expert“, „specialist“, „recommend“, kein kleingeschriebenes „program“
// (amerikanisch; der Eigenname „Visa Waiver Program“ bleibt). Keine deutschen Zahl- oder Datumsformate.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../../fiaon-global-saetze";
import { ESTA_QUELLEN as Q, ESTA_ZAHLEN as Z, estaWort, isoVon } from "../../werkzeuge/esta-b1-e2";
import { datumText, usdText, zahlText } from "../../werkzeuge/kern";

const S = "2026-12-23";
const P = EIN_PRODUKT.en;
/** Step 1 of the fixed narrative — sentence and “your part” from the one source, never retyped. */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.en.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.en.teile;

const u = (n: number) => usdText(n, "en");
const w = (n: number) => estaWort(n, "en");
const dz = (n: number) => datumText(isoVon(n), "en");
const gross = (t: string) => `${t.charAt(0).toUpperCase()}${t.slice(1)}`;

const GEB = u(Z.gebuehr.wert);
const GEB_ALT = u(Z.gebuehrAlt.wert);
const GEB_SEIT = dz(Z.gebuehrSeit.wert);
const BEARB = u(Z.bearbeitung.wert);
const GENEHM = u(Z.genehmigung.wert);
const TAGE = w(Z.hoechstTage.wert);
const JAHRE = w(Z.gueltigJahre.wert);
const LAENDER = zahlText(Z.vwpLaender.wert, "en");
const SPERRE = dz(Z.sperreAb.wert);
const KUBA = dz(Z.kubaAb.wert);
const FAM = dz(Z.famFassung.wert);
const B1 = u(Z.b1Gebuehr.wert);
const E2 = u(Z.e2Gebuehr.wert);
const STAND = datumText(S, "en");

/** Sources — the same addresses as the German version and the tool, in the same sequence, with English titles. */
const QUELLEN: Record<string, GlobalQuelle> = {
  estaFaq: { titel: "U.S. Customs and Border Protection — official ESTA website, frequently asked questions (fee, validity, third-party websites)", url: Q.estaFaq.url },
  esta: { titel: "U.S. Customs and Border Protection — Electronic System for Travel Authorization (ESTA)", url: Q.esta.url },
  vwp: { titel: "U.S. Department of Homeland Security — Visa Waiver Program, participating countries", url: Q.vwp.url },
  vwpSperre: { titel: "U.S. Customs and Border Protection — excluded travel and dual nationals under the Visa Waiver Program", url: Q.vwpSperre.url },
  famB: { titel: "U.S. Department of State — 9 FAM 402.2, visitors for business and pleasure (B visas)", url: Q.famB.url },
  faktenblatt: { titel: "U.S. Department of State — Fact Sheet: U.S. Business Visas (B-1) and Allowable Uses", url: Q.faktenblatt.url },
  cfr4131: { titel: "22 CFR 41.31 — Temporary visitors for business or pleasure", url: Q.cfr4131.url },
  usc1187: { titel: "8 U.S. Code § 1187 — Visa Waiver Program", url: Q.usc1187.url },
  cfr2173: { titel: "8 CFR 217.3 — readmission after a side trip to Canada, Mexico or an adjacent island", url: Q.cfr2173.url },
  usaGov: { titel: "USA.gov — Visa Waiver Program and ESTA (passport validity)", url: Q.usaGov.url },
  cbpI94: { titel: "U.S. Customs and Border Protection — Form I-94 and the “Admit Until Date”", url: "https://www.cbp.gov/travel/international-visitors/i-94" },
  cbpGeraete: { titel: "U.S. Customs and Border Protection — border search of electronic devices", url: "https://www.cbp.gov/travel/cbp-search-authority/border-search-electronic-devices" },
  cfr2142: { titel: "8 CFR 214.2 — admission and extension for visitors (B-1/B-2)", url: Q.cfr2142.url },
  cfr221: { titel: "22 CFR 22.1 — schedule of fees of the US State Department", url: Q.cfr221.url },
  usc1806: { titel: "8 U.S. Code § 1806 — Visa Integrity Fee (Public Law 119-21)", url: Q.usc1806.url },
  cfr41102: { titel: "22 CFR 41.102 — personal appearance at the consulate", url: Q.cfr41102.url },
  famE: { titel: "U.S. Department of State — 9 FAM 402.9, treaty traders and investors (E visas)", url: Q.famE.url },
  uscisE2: { titel: "USCIS — E-2 Treaty Investors", url: Q.uscisE2.url },
  uscisL1: { titel: "USCIS — L-1A Intracompany Transferee Executive or Manager", url: Q.uscisL1.url },
};

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/esta-business-travel-usa",
  sprache: "en",
  schwester: "/business/wissen/esta-geschaeftsreise-usa",
  art: "wissen",
  seo: {
    titel: "ESTA business travel: what is allowed? — FIAON Global",
    beschreibung: `ESTA business travel to the US: which activities are allowed and when you need a B-1, E-2 or L-1 visa. Includes a checker and the official fee of ${GEB}.`,
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 63",
  auge: "Knowledge · Entering the US",
  h1: "ESTA business travel to the US.",
  h1b: "What founders may do, and when a visa is needed.",
  lead: "ESTA business travel is a short stay in the US without a visa: for meetings, negotiations, trade fairs or preparing a company formation. It is based on the Visa Waiver Program, in which Germany, Austria and Switzerland take part. ESTA does not cover work on site; if you run your US company there, you need a work visa such as E-2 or L-1. The checker classifies your activities and cites the official provision for each.",
  ziffern: [
    { wert: GEB, label: `Official ESTA fee since ${GEB_SEIT}, of which ${BEARB} for processing` },
    { wert: `${Z.gueltigJahre.wert} years`, label: "Validity of an ESTA from approval, at most until your passport expires" },
    { wert: B1, label: "Application fee for a B-1 visa at a US consulate" },
  ],
  blick: [
    ["What it is", "Travel without a visa under the Visa Waiver Program, with electronic authorisation (ESTA)"],
    ["Permitted", "Meetings, negotiations, trade fairs, conferences, preparing an investment"],
    ["Not permitted", "Work on site, running your own US company, salary from a US source"],
    ["Maximum stay", `${gross(TAGE)} days per stay, no extension`],
    ["Official fee", `${GEB}, only on esta.cbp.dhs.gov`],
    ["Validity", `${gross(JAHRE)} years or until your passport expires`],
    ["Responsible", "CBP at the border; the consulate for a visa"],
  ],
  kurz: `ESTA business travel to the US is permitted: with an approved ESTA, nationals of Germany, Austria and Switzerland travel without a visa for business visits of at most ${TAGE} days. The same activities are permitted as with a B-1 visa: meetings with business partners, negotiating contracts, trade fairs and conferences, preparing an investment. Work on site, running your own US company and a salary from a US source are not permitted. The official fee is ${GEB}; apply only on esta.cbp.dhs.gov.`,
  bloecke: [
    {
      typ: "text", id: "esta-geschaeftsreise", h2: "ESTA business travel: what the Visa Waiver Program permits",
      absaetze: [
        `The Visa Waiver Program allows nationals of ${LAENDER} countries to travel to the US for business or tourism without a visa, for at most ${TAGE} days at a time. Germany, Austria and Switzerland are among them (Department of Homeland Security). Before travelling, every traveller needs electronic authorisation through the Electronic System for Travel Authorization, ESTA for short. This also applies to children and to transit through the US.`,
        "Legally, you enter on ESTA as a B visitor: the statute admits only visitors for business or pleasure under the Visa Waiver Program (8 U.S.C. § 1187(a)(1)). ESTA is therefore subject to the limits of the B-1 visa for business travel; the US State Department describes it the same way. What “business” means is set by regulation: conferences, consultations and other legitimate activities of a commercial or professional nature, expressly not local employment or labour for hire (22 CFR 41.31(b)(1)).",
        "An approved ESTA is not a visa. It confirms that you may travel under the Visa Waiver Program. Admission itself is checked by an officer of the border authority, U.S. Customs and Border Protection (CBP), on arrival; the Visa Waiver Program does not provide for an appeal at that point (8 U.S.C. § 1187(b)). Good preparation matters all the more. A return or onward ticket is a requirement. Documents on the purpose of your trip help support what you tell the officer at the border; what to carry is set out in the section on arrival.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "ESTA checker: business visit or work visa?",
      lead: "Tick what you plan to do in the US. The checker classifies each activity under the US State Department manual (9 FAM 402.2) and states the route, the official fee and, if you already hold an ESTA, its calculated end as a calendar entry. You travel with a clear classification of your plans.",
      rechner: "esta-b1-e2",
      name: "ESTA checker: business visit, B-1 visa or work visa",
      beschreibung: "Classifies your planned activities in the US based on your details: business visit with ESTA or B-1, or a work visa such as E-2 or L-1, each with the official provision.",
    },
    {
      typ: "tabelle", id: "taetigkeiten", h2: "What ESTA permits: the activities at a glance",
      lead: `The classification follows the US State Department’s visa manual (Foreign Affairs Manual, 9 FAM 402.2, version of ${FAM}). ESTA is subject to the same limits as the B-1 visa.`,
      kopf: ["Activity", "Classification", "Provision"],
      zeilen: [
        ["Meetings with business partners, customers and suppliers", "business visit", "9 FAM 402.2-5(B)(3)"],
        ["Negotiating contracts; commercial transactions without employment, such as taking orders for goods manufactured abroad", "business visit", "9 FAM 402.2-5(B)(1), (B)(2)"],
        ["Attending trade fairs, conferences and seminars", "business visit", "9 FAM 402.2-5(B)(5)"],
        ["Independent research, for example into the market", "business visit", "9 FAM 402.2-5(B)(6)"],
        ["Taking part in court proceedings as a party", "business visit", "9 FAM 402.2-5(B)(4)"],
        ["Board of directors meeting of a US corporation", "business visit", "9 FAM 402.2-5(C)(3)"],
        ["Seeking and preparing an investment, including for a later E-2 visa", "business visit, without productive work and without actively managing the company", "9 FAM 402.2-5(C)(7)"],
        ["Staffing the stand of a foreign exhibitor at a trade fair", "ordinarily B-1; special case", "9 FAM 402.2-5(E)(7)"],
        ["Installing, servicing or repairing equipment purchased from abroad, or training US staff on it", "B-1 only under conditions; never building work", "9 FAM 402.2-5(E)(1)"],
        ["Running your own US company on site or working in its day-to-day business", "work visa needed, such as E-2 or L-1", "9 FAM 402.2-5(C)(7)"],
        ["Services for customers on site, building work, labour for hire", "work visa needed", "22 CFR 41.31(b)(1)"],
        ["Salary from a US source for work on site", "not permitted; reimbursement of costs only", "9 FAM 402.2-5(F)(1)"],
      ],
      fuss: ["The manual is addressed to consulates; at the border, CBP checks each case individually. A case of temporary employment that fits none of the listed cases is referred by the consulate to the State Department’s legal office for an opinion (9 FAM 402.2-5(A))."],
    },
    {
      typ: "text", id: "gruender", h2: "ESTA for founders: forming, preparing and visiting a US company",
      absaetze: [
        "You do not have to travel to the US to form a US company: filing with the state does not require you to be present in person. If you travel anyway, to get to know sites, partners and the market, the rules of a business visit apply.",
        "If you prepare a formation on site, you generally travel as a visitor. The manual makes clear that seeking an investment does not rule out a B visa, even if it is later to lead to an E-2 visa. This covers site visits, meetings with lawyers and accountants, and appointments with landlords, suppliers and banks. The same section draws the line: in B status, investors may neither perform productive work nor actively manage the company (9 FAM 402.2-5(C)(7)).",
        "The same applies after formation. You may visit your company, negotiate with customers and, as a member of the board of directors, attend its meetings if your company is a corporation (9 FAM 402.2-5(C)(3)). Running day-to-day business on site or carrying out contracts in the US yourself is not included. B-1 status rules out a salary from your US company for work in the US; reasonable costs of travel, accommodation and meals may be reimbursed (9 FAM 402.2-5(F)(1)).",
        "The manual names the standard behind this itself. It relies on the decision in Matter of Hira: an activity in the US fits a business visit if the principal place of business and the place where any profits accrue are abroad (9 FAM 402.2-5(A)). The more your work takes place in the US itself and generates income there, the closer you are to needing a work visa.",
      ],
    },
    {
      typ: "text", id: "grenzfaelle", h2: "Trade fair stand, installation, laptop: the borderline cases",
      absaetze: [
        "Attending a trade fair or conference is a business visit (9 FAM 402.2-5(B)(5)). For working on a stand, the manual names a separate case: employees of foreign exhibitors at international fairs are ordinarily classified as B-1, whereas employees of US exhibitors are not (9 FAM 402.2-5(E)(7)). Whether ESTA is enough for working on the stand is only checked by CBP at the border. If you want the case clarified in advance, you can apply for a B-1 visa; the consulate then reviews it before the trip.",
        "Installing, servicing and repairing equipment that a US customer has purchased from a company abroad is a B-1 case only under conditions. The contract of sale must require the seller to provide this service, you hold unique knowledge essential to it, and you receive no remuneration from a US source. Building or construction work is excluded, on site or in the plant; only supervising or training the workers is permitted (9 FAM 402.2-5(E)(1)). The regulation always counts building work as local employment (22 CFR 41.31(b)(1)).",
        "If work for your company at home continues during the trip, such as emails or ongoing tasks, the manual helps only indirectly: it does not address this case expressly. The manual explains most permitted cases by the fact that they are incidental to work principally performed outside the US (Matter of Hira). No express permission for laptop work follows from this. The purpose of your trip remains decisive; it must be a business visit or a holiday, not the work itself. If you want to work from the US for a longer period, even for a company abroad, clarify this in advance with an immigration lawyer.",
      ],
    },
    {
      typ: "text", id: "beantragen", h2: "Applying for ESTA: fee, validity and requirements",
      absaetze: [
        `You apply for the ESTA online at esta.cbp.dhs.gov, the website of the border authority CBP. Since the changeover on ${GEB_SEIT} it has cost ${GEB}; previously it was ${GEB_ALT}. The fee has two parts: every applicant pays ${BEARB} for processing, and ${GENEHM} is added on approval, of which ${u(Z.reiseFoerderung.wert)} goes to travel promotion and ${u(Z.staatsFonds.wert)} to the general fund of the US Treasury. If the application is refused, the charge remains ${BEARB}. Payment is made online when you apply. Public Law 119-21 sets minimum amounts for the processing part and the general fund part, so later adjustments are possible.`,
        `An approved ESTA is valid for ${JAHRE} years from approval, at most until your passport expires, and for several trips during that time. You need a new ESTA with a new passport, a new name, a new nationality or if an answer to the eligibility questions on the application changes. If the ESTA expires during your stay, this does not affect your departure. A side trip to Canada, Mexico or a nearby island such as the Bahamas does not restart the ${TAGE} days: CBP then readmits you only for the balance of your original admission (8 CFR 217.3(b)). According to CBP, completing the form takes ${w(Z.ausfuellMinuten.wert)} minutes on average. The authorities encourage you to apply as soon as your trip is planned, preferably before purchasing airline tickets.`,
      ],
      punkte: [
        "Passport of a participating country with a chip (electronic passport); children also need their own",
        "Return or onward ticket and arrival with an air or sea carrier that participates in the Visa Waiver Program",
        "Personal details, passport details, employer, a US contact and an email address, plus nine eligibility questions; the question about your social media presence is marked as optional",
        `No travel to Iran, Iraq, Libya, North Korea, Somalia, Sudan, Syria or Yemen since ${SPERRE}, or to Cuba since ${KUBA}, apart from a few exceptions`,
        "No dual nationality with Iran, Iraq, Sudan, Syria, North Korea or Cuba",
        `A stay of at most ${TAGE} days, including any side trip to a neighbouring country`,
      ],
    },
    {
      typ: "text", id: "einreise", h2: "On arrival: documents and questions at the border",
      absaetze: [
        "All travellers crossing the US border are subject to CBP inspection. Expect questions about the purpose, length and location of your stay, and answer briefly and in line with your trip: you are coming for meetings, a trade fair or to prepare an investment. CBP may also search your mobile phone, laptop and other electronic devices.",
        "CBP records your entry electronically on Form I-94. You can see the last day of your authorised stay (the “Admit Until Date”) on CBP’s I-94 website (i94.cbp.dhs.gov). Your passport must be valid at least for your entire stay. These documents help support what you tell the officer at the border:",
      ],
      punkte: [
        "Invitation or meeting confirmation from your US business partner",
        "Letter from your company on the purpose and length of the trip, stating that your salary continues to be paid from abroad",
        "Return or onward ticket and the address of your accommodation",
        "Programme or registration for the trade fair or conference",
      ],
    },
    {
      typ: "text", id: "vermittler", h2: "Spotting expensive ESTA intermediaries",
      absaetze: [
        "Anyone searching for the ESTA application finds many private providers alongside the official website. They submit the application on your behalf for a fee of their own. CBP points this out itself: CBP does not refund this fee, and CBP has no way of knowing whether the details passed on through such a website are accurate.",
        "If you applied through an intermediary, check the status with the application number on the official website. Otherwise, incorrect details may only come to light on arrival.",
      ],
      punkte: [
        "The official website is esta.cbp.dhs.gov; you file the application there yourself.",
        `The official fee is ${GEB} (as at ${STAND}). Any higher amount is a surcharge by the provider or a charge from your payment service.`,
        "CBP does not refund fees you have paid to an intermediary website.",
        "You check your status on the official website with your application number, passport number and date of birth.",
      ],
    },
    {
      typ: "text", id: "b1-visum", h2: "When ESTA is not enough: the B-1 visa",
      absaetze: [
        `A B-1 visa is the route where ESTA is ruled out: for a stay of more than ${TAGE} days, after travel to one of the excluded countries, as a dual national of one of those countries or after a refused ESTA. CBP also names the case where a ground of inadmissibility under the immigration statute might apply (INA § 212(a)), and travel for a purpose other than a short business visit or holiday.`,
        `You apply for the B-1 visa at a US consulate. The application fee is ${B1} (22 CFR 22.1). Further fees may be charged on issuance: depending on nationality, an issuance fee, and the “Visa Integrity Fee” provided for by Public Law 119-21 (8 U.S.C. § 1806). Whether and at what amount your consulate charges it is shown on its fee page; it does not apply to ESTA, as ESTA is not a visa. Applicants generally appear in person at the consulate (22 CFR 41.102). Since 1 October 2025, this has also applied to children under ${Z.gespraechAb.wert} and to people over ${Z.gespraechBis.wert} (US State Department notice of 18 September 2025). With a visa, CBP may admit you for at most ${w(Z.b1HoechstJahre.wert)} year; extensions of at most ${w(Z.b1VerlaengerungMonate.wert)} months each are possible (8 CFR 214.2(b)(1)). The visa does not widen the permitted activities: work remains excluded with a B-1 as well.`,
        "The Visa Waiver Program has disadvantages that CBP names itself: if you enter under it, you can neither extend nor change your status and have no appeal against a refusal at the border. Embassies and consulates give no reasons for a refused ESTA and cannot overturn it; they do, however, process an application for a visa.",
      ],
    },
    {
      typ: "tabelle", id: "vergleich", h2: "ESTA, B-1, E-2 and L-1 compared",
      lead: "The four routes differ above all in whether work on site is permitted and which authority handles the application.",
      kopf: ["Feature", "ESTA", "B-1 visa", "E-2 visa", "L-1A visa"],
      zeilen: [
        ["Purpose", "business visit or holiday", "business visit", "investor builds up and directs their enterprise", "executive or manager moves to a related US company"],
        ["Work on site", "no", "no", "yes, in their own enterprise", "yes, at the US company"],
        ["Stay", `at most ${TAGE} days per stay`, `admission for at most ${w(Z.b1HoechstJahre.wert)} year`, `at most ${w(Z.e2Jahre.wert)} years per admission, no limit on the number of extensions`, `new office at most ${w(Z.l1NeuJahre.wert)} year at first, at most ${w(Z.l1HoechstJahre.wert)} years in total`],
        ["Application", "online with CBP", "at a US consulate", "at a US consulate", "employer’s petition with USCIS (Form I-129), then a visa at the consulate"],
        ["Application fee (official)", GEB, B1, E2, "under the fee schedules of USCIS and the consulate"],
        ["Responsible", "CBP", "consulate; at the border CBP", "consulate; at the border CBP", "USCIS, then consulate; at the border CBP"],
      ],
      fuss: [`Sources: esta.cbp.dhs.gov (ESTA), 22 CFR 22.1 (fees B-1, E-2), 8 CFR 214.2(b)(1) (stay B-1), USCIS (E-2, L-1A). Further fees may be charged when a visa is issued. As at ${STAND}.`],
    },
    {
      typ: "text", id: "arbeitsvisum", h2: "Working in your own US company: E-2 or L-1",
      absaetze: [
        `The E-2 visa is intended for investors from treaty countries who build up and direct an enterprise in the US. Germany, Austria and Switzerland are treaty countries (9 FAM 402.9-10). It requires a substantial investment in a genuine enterprise, already made or actively in progress (USCIS). Each admission is valid for at most ${w(Z.e2Jahre.wert)} years; the number of extensions is not limited. The application fee at the consulate is ${E2} (22 CFR 22.1). The manual sets no fixed minimum amount.`,
        `The L-1A visa fits if your company abroad already exists, such as a GmbH, and has or forms a related US company. Executives and managers may move to the US company if they have worked for the company abroad for ${w(Z.l1BeschaeftigtJahre.wert)} continuous year within the last ${w(Z.l1VorJahre.wert)} years; for a new office, that year must have been in an executive or managerial role. The employer files the petition with USCIS on Form I-129. For a new office, the first admission is for at most ${w(Z.l1NeuJahre.wert)} year; at most ${w(Z.l1HoechstJahre.wert)} years are possible in total (USCIS).`,
        "Which visa fits depends on ownership, investment and your role in the company. An immigration lawyer clarifies this question before you sign contracts or hire staff. You file the visa application with the US consulate; at the border, CBP is responsible.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        GRUENDUNG.satz,
        "You do not travel to the US for the formation. Your trips there generally count as business visits as long as you do not manage the company on site.",
      ],
      punkte: [
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        "ESTA and visas: these applications are not part of your engagement. Lawyers from our partner network, each independently licensed, handle immigration law questions.",
        `${TEIL.bedingung}: ${satz("S3", "en")}`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "CBP is responsible for the ESTA and for admission, the US consulate for a visa. The checker classifies your trip based on your details and the US State Department manual.",
        "The US State Department manual (9 FAM) is addressed to consulates. Whether an activity is permitted depends on all the circumstances of your case; an immigration lawyer clarifies the individual case.",
        "ESTA and visas are not part of your engagement. FIAON does not provide legal services, including in immigration law.",
        `Rules and fees as at ${STAND}. Fees and requirements may change; the information on esta.cbp.dhs.gov and at the consulate on the day of your application is decisive.`,
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
        satz("S8", "en"),
      ],
    },
  ],
  fragen: [
    { f: "Can I travel to the US on business with ESTA?", a: `Yes. With ESTA you enter under the Visa Waiver Program for business or pleasure without a visa, for at most ${TAGE} days per stay. The same activities are permitted as with a B-1 visa: meetings with business partners, negotiating contracts, trade fairs, conferences and preparing an investment. Work on site and a salary from a US source are not permitted.` },
    { f: "Can I work in my own US company on ESTA?", a: "No. In B status, and therefore with ESTA, you may neither perform productive work nor actively manage your company (9 FAM 402.2-5(C)(7)). You may visit and negotiate and, as a member of your corporation’s board of directors, attend its meetings. If you want to run the company on site, you need a work visa, such as E-2 or L-1." },
    { f: "Can I travel on ESTA to prepare my US LLC?", a: "Yes, as a business visit: viewing sites and meeting lawyers, accountants or landlords is possible with ESTA; managing the company on site is not (9 FAM 402.2-5(C)(7)). You do not need to travel for the formation itself; filing with the state does not require you to be present in person." },
    { f: "How much does ESTA cost?", a: `Since ${GEB_SEIT}, the official fee has been ${GEB}: ${BEARB} for processing, plus ${GENEHM} on approval. If refused, you pay the processing fee of ${BEARB} and nothing more. Apply only on esta.cbp.dhs.gov; private websites charge a fee of their own that CBP does not refund.` },
    { f: "How long is an ESTA valid?", a: `${gross(JAHRE)} years from approval or until your passport expires, whichever comes first. During that time it covers several trips, each of at most ${TAGE} days. With a new passport, a new name or a new nationality you need a new ESTA. If it expires during your stay, this does not affect your departure.` },
    { f: "Can I work on my company’s stand at a trade fair on ESTA?", a: "It is not certain in advance. Attending a trade fair is a business visit. The manual ordinarily classifies working on the stand of a foreign exhibitor as B-1 (9 FAM 402.2-5(E)(7)); whether ESTA is enough for this is only checked by CBP at the border. If you want the case clarified in advance, you can apply for a B-1 visa. Employees of US exhibitors are not a B-1 case." },
    { f: "What is the difference between ESTA and a B-1 visa?", a: `Both permit the same business activities. ESTA is a travel authorisation under the Visa Waiver Program: applied for online, ${GEB}, at most ${TAGE} days per stay, no extension. You apply for the B-1 visa at a consulate; the application fee is ${B1}, and further fees may be charged on issuance. With it, CBP may admit you for at most ${w(Z.b1HoechstJahre.wert)} year. Neither permits work on site.` },
    { f: "What should I do if my ESTA is refused?", a: `You then pay only the processing fee of ${BEARB}. Embassies and consulates give no reasons for the refusal and cannot overturn it. The route to the US is then a visa: for a business trip, you apply for a B-1 visa at a US consulate.` },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/e2-visa-own-us-company", "/en/business/knowledge/us-market-entry", "/en/business/knowledge/subsidiary-or-branch", "/en/business/knowledge/e2-visa-investment-amount", "/en/business/e2-visa-business-plan", "/en/business/knowledge/posting-employees-to-the-us", "/en/business/knowledge/open-a-business-in-the-us"],
  quellen: [
    QUELLEN.estaFaq,
    QUELLEN.esta,
    QUELLEN.vwp,
    QUELLEN.vwpSperre,
    QUELLEN.famB,
    QUELLEN.faktenblatt,
    QUELLEN.cfr4131,
    QUELLEN.usc1187,
    QUELLEN.cfr2173,
    QUELLEN.usaGov,
    QUELLEN.cbpI94,
    QUELLEN.cbpGeraete,
    QUELLEN.cfr2142,
    QUELLEN.cfr221,
    QUELLEN.usc1806,
    QUELLEN.cfr41102,
    QUELLEN.famE,
    QUELLEN.uscisE2,
    QUELLEN.uscisL1,
  ],
};
