// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KNOWLEDGE: US SALES TAX — WITH NEXUS CHECKER (25.11.2026, E-530, FG · 62)
//
// Die englische Schwester von ../../e530/sales-tax-usa.ts. Hauptsuchwort EN „US sales tax“ (Titel, H1, Lead, Kurz,
// mehrere H2); daneben „sales tax nexus“ / „economic nexus thresholds by state“, „sales tax rates by state“, „Amazon sales
// tax“ / „FBA inventory nexus“, „register for sales tax“, „use tax“, „states without sales tax“, „no federal sales tax“.
//
// Britisches Englisch, nicht Wort für Wort übersetzt, inhaltlich identisch: dieselben Bausteine in derselben Reihenfolge,
// dieselben ids, gleich viele Absätze, Punkte, Zeilen, Etappen, Fragen, Blick-Zeilen und Kennziffern; dieselben Quellen in
// derselben Reihenfolge (ST_QUELLEN_LISTE der deutschen Fassung). Alle Zahlen kommen aus dem Werkzeug (WERKZEUG.zahlen,
// STAATEN und seine Textfunktionen) und aus ST_ZAHLEN / ST_SATZ / ST_DATEN der deutschen Fassung — keine getippte Zahl
// Dritter.
// Fachprüfung und Fundstellen: siehe Kopf der deutschen Fassung und des Werkzeugs (Stand 25.11.2026).
// Wortwand EN: kein „up to“, „free“, „tax-free“, „simple“, „easy“, „recommend“, „advice“, „stage“, „order“, „you get“,
// „subscription“, „fast“; keine Ziffer vor days/months (Fristen als Zahlwort); britische Schreibung (licence, fulfilment).
// „safe harbor“ bleibt als Fachwort von Texas in Anführungszeichen.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite } from "../../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../../fiaon-global";
import { EIN_PRODUKT } from "../../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../../fiaon-global-saetze";
import {
  WERKZEUG, STAATEN, NUR_MARKTPLATZ_FREI, NUR_MARKTPLATZ_PFLICHT, OHNE_STEUERBAR,
  marktplatzText, schwelleText, zeitraumText,
} from "../../werkzeuge/sales-tax-nexus";
import { datumText, prozentText, usdText, zahlText } from "../../werkzeuge/kern";
import {
  ST_BEHOERDE, ST_DATEN, ST_QUELLEN_LISTE, ST_SATZ, ST_SATZ_MAX, ST_SATZ_MIN, ST_ZAHLEN, satzText,
} from "../../e530/sales-tax-usa";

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
const u = (n: number) => usdText(n, "en");
const z = (n: number) => zahlText(n, "en");
const p = (n: number) => prozentText(n, "en");
const sz = (n: number) => satzText(n, "en");
const d = (iso: string) => datumText(iso, "en");
const liste = (n: string[]) => (n.length <= 1 ? n.join("") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);
const namen = (l: readonly { name: { en: string } }[]) => liste(l.map((s) => s.name.en));
const NIEDRIG = Z.flUmsatz.wert;
const HOCH = Z.caUmsatz.wert;
const MIT_NIEDRIG = STAATEN.filter((s) => Z[s.umsatz].wert === NIEDRIG);
const MIT_HOCH = STAATEN.filter((s) => Z[s.umsatz].wert === HOCH).map((s) => s.name.en);
const MIT_ZAHL = STAATEN.filter((s) => s.verkaeufe?.verknuepfung === "oder").map((s) => s.name.en);
const ZAEHLT = STAATEN.filter((s) => s.marktplatz === "ja").map((s) => s.name.en);
const ZAEHLT_NICHT = STAATEN.filter((s) => s.marktplatz === "nein").map((s) => s.name.en);
const OFFEN = STAATEN.filter((s) => s.marktplatz === "offen").map((s) => s.name.en);
const ZAHL_GRENZE = Z.gaVerkaeufe.wert;
const NY_ZAHL = Z.nyVerkaeufe.wert;
const NY_UMSATZ = Z.nyUmsatz.wert;
const TX_SCHWELLE = Z.txUmsatz.wert;
const W = ST_ZAHLEN;

export const SEITE: GlobalSeite = {
  pfad: "/en/business/knowledge/us-sales-tax",
  sprache: "en",
  schwester: "/business/wissen/sales-tax-usa",
  art: "wissen",
  seo: {
    titel: "US sales tax: nexus thresholds by state — FIAON Global",
    beschreibung: `US sales tax by state: thresholds and rates in ${z(STAATEN.length)} states with official sources, marketplace sales and inventory — the checker rates each state.`,
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 62",
  auge: "Knowledge · US taxes",
  h1: "US sales tax.",
  h1b: "Which states require registration, and at what threshold.",
  lead: `US sales tax is the tax that the states levy on sales to end customers; there is no federal sales tax in the US. Since the Supreme Court’s Wayfair decision of 2018, a state may also require sellers with no presence there to collect it once their sales or number of transactions in the state exceed a threshold. The checker on this page compares your figures with the official thresholds of ${z(STAATEN.length)} states and gives a traffic-light rating for each state.`,
  ziffern: [
    { wert: u(NIEDRIG), label: `Sales threshold in ${z(MIT_NIEDRIG.length)} of the ${z(STAATEN.length)} states on this page, mostly per calendar year` },
    { wert: u(HOCH), label: `Sales threshold in ${liste(MIT_HOCH)}` },
    { wert: d(ST_DATEN.wayfair), label: "Wayfair decision: states may require collection even without a physical presence" },
  ],
  blick: [
    ["What it is", "A tax levied by the states and local governments on sales to end customers; no federal tax"],
    ["Who collects", "The seller; for marketplace sales, in many states the marketplace"],
    ["From when", `Above the state’s threshold, ${u(NIEDRIG)} a year in most states on this page`],
    ["Inventory in the state", "A physical presence under the rules of many states; exceptions for marketplace warehouses, for example in Texas"],
    ["No sales tax", "Delaware, Montana, New Hampshire, Oregon; in Alaska only local governments"],
    ["Responsible", "The tax authority of the state concerned"],
  ],
  kurz: `US sales tax is the tax the states levy on sales to end customers; there is no federal sales tax. Since the Wayfair decision of 2018, states may also require a seller with no presence there to collect it once the seller exceeds a threshold. In ${z(MIT_NIEDRIG.length)} of the ${z(STAATEN.length)} states on this page, the threshold is ${u(NIEDRIG)} in sales a year; in ${liste(MIT_HOCH)} it is ${u(HOCH)}, and some states also accept ${z(ZAHL_GRENZE)} transactions as the test. Whether marketplace sales count depends on the state. Under the rules of many states, inventory in the state is a physical presence, with exceptions for marketplace warehouses.`,
  bloecke: [
    {
      typ: "text", id: "ueberblick", h2: "US sales tax: what it is and who levies it",
      absaetze: [
        `Sales tax is a tax levied by the states on sales to end customers (retail sales). There is no federal sales tax in the US, as Germany Trade & Invest notes in its overview of ${d(ST_DATEN.gtai)}. The seller adds the tax at the point of sale and pays it over to the state. If the seller does not collect it, the buyer in the state owes the same tax at the same rate as use tax; this is how the Supreme Court describes it in the Wayfair decision. Because, in the Court’s words, consumer compliance with use tax is notoriously low, the states require sellers to collect the tax.`,
        `Each state sets its own rates, and in many states taxes levied by counties, cities or special districts come on top. Florida’s general rate is ${p(W.flSatz.wert)}; many counties add a tax of their own (discretionary sales surtax). California states a statewide rate of ${p(W.caSatz.wert)}, with district taxes added in most areas. For deliveries from outside the state, the local tax follows the place of delivery: Florida refers to the surtax of the county the goods are delivered to, Georgia and Tennessee to the rate at the place of delivery.`,
        `Delaware, Montana, New Hampshire, Oregon and Alaska levy no general state sales tax. Instead, Delaware taxes the seller’s gross receipts (gross receipts tax). In Alaska, local governments levy the tax; for remote sellers delivering into the local governments that have joined the Alaska Remote Seller Sales Tax Commission, a statewide threshold of ${u(W.alaskaUmsatz.wert)} in gross sales a year applies.`,
        `For sellers from Germany, Austria and Switzerland, the difference from VAT matters. Sales tax applies to the sale to the end customer, not at every level of the supply chain. Michigan gives the example of a pure wholesaler: it exceeds the threshold but does not have to register, because none of its sales is subject to sales tax. Other states take a different view: ${namen(OHNE_STEUERBAR)} require registration even if none of the sales is taxable.`,
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Check your sales tax nexus: a rating for each state",
      lead: "Choose one to three states and enter your annual sales and number of transactions, in each case the highest figure for the previous year, the current year and the last twelve months. Then add the share sold through marketplaces, whether you sell only to resellers and in which states goods are held in a warehouse. The checker compares your figures with each state’s official threshold. The result is an assessment based on your details: whether and from when you register is governed by the state; agree this with your tax adviser.",
      rechner: "sales-tax-nexus",
      name: "US sales tax nexus checker",
      beschreibung: `Compares sales and number of transactions with the official sales tax threshold of ${z(STAATEN.length)} US states, with marketplace share and inventory, and gives a rating for each state.`,
    },
    {
      typ: "tabelle", id: "schwellen", h2: "Sales tax thresholds and rates by state",
      lead: "The table shows the threshold above which a seller with no physical presence in the state must collect sales tax, the period over which the state measures it, whether marketplace sales count towards the seller’s own threshold, and the statewide tax rate.",
      kopf: ["State", "Threshold", "Period", "Marketplace sales", "Statewide rate", "Source"],
      zeilen: STAATEN.map((s) => [s.name.en, schwelleText(s, "en"), zeitraumText(s, "en"), marktplatzText(s, "en"), sz(ST_SATZ[s.key].wert), ST_BEHOERDE[s.key]]),
      fuss: [
        "Sources: the websites and publications of the state tax authorities, listed individually under “Sources” at the end of the page; figures as at 25 November 2026.",
        "“Not clearly addressed” means that the authority does not clearly say whether marketplace sales count towards the seller’s threshold. The other states with a sales tax set their own thresholds; this table lists only the states whose threshold is documented on the authority’s website.",
        `Statewide rate as stated by the tax authority, excluding the county, city and district taxes that come on top in many places; the actual tax depends on the place of delivery. Virginia states ${sz(ST_SATZ.va.wert)} for all places outside the regions with a higher rate. South Dakota reduced its rate with effect from ${d(ST_DATEN.sdSatzAb)}; according to the authority, the reduction ends on ${d(ST_DATEN.sdSatzBis)}.`,
      ],
    },
    {
      typ: "text", id: "wayfair", h2: "Economic nexus: what the 2018 Wayfair decision changed",
      absaetze: [
        "Nexus is the connection with a state that entitles it to require a seller to collect its sales tax. For a long time, that meant physical presence. Under the decisions in National Bellas Hess (1967) and Quill (1992), a state could not require collection from a seller with no physical presence there, such as employees or real estate, who delivered only by mail or common carrier.",
        `On ${d(ST_DATEN.wayfair)}, the Supreme Court overturned that rule in South Dakota v. Wayfair by five votes to four (585 U.S. 162). The Court called the physical presence rule “unsound and incorrect”. South Dakota required collection from sellers who deliver goods or services worth more than ${u(W.wayfairUmsatz.wert)} into the state each year or carry out at least ${z(W.wayfairGeschaefte.wert)} separate transactions there. For the Court, that quantity of business was enough to establish the necessary connection with the state. This connection through sales or transactions has since been known as economic nexus.`,
        `The states have since introduced thresholds of their own, and several have dropped the transaction test again: South Dakota from ${d(ST_DATEN.sdOhneZahl)}, Indiana from ${d(ST_DATEN.inOhneZahl)} and Illinois from ${d(ST_DATEN.ilOhneZahl)}. North Carolina, Washington and Massachusetts likewise state only a sales threshold. ${liste(MIT_ZAHL)} still also accept ${z(ZAHL_GRENZE)} transactions as the test. New York requires both at once: more than ${u(NY_UMSATZ)} and more than ${z(NY_ZAHL)} transactions.`,
      ],
    },
    {
      typ: "text", id: "marktplatz", h2: "Amazon and sales tax: do marketplace sales count towards the threshold?",
      absaetze: [
        "Many states require marketplaces such as Amazon to collect sales tax on their sellers’ sales (marketplace facilitator). Florida requires the marketplace to certify to its sellers that it collects the tax; the seller then does not collect the tax on those sales and leaves them out of its own return. For its own shop, the seller remains responsible once it reaches the threshold.",
        `Whether marketplace sales count towards the seller’s threshold differs by state. ${liste(ZAEHLT)} include them. ${liste(ZAEHLT_NICHT)} leave out the sales on which the marketplace collects the tax. For ${liste(OFFEN)}, the authority does not clearly address the point; the checker shows both readings there.`,
        `Two states work through an example themselves. California describes a seller with ${u(200_000)} in marketplace sales and ${u(299_500)} from its own shop: at ${u(499_500)} it is just below the threshold, and one further sale of ${u(900)} takes it over, so it must register (Regulation 1684.5). Texas describes a seller with ${u(300_000)} each from its website and from marketplaces: at ${u(600_000)}, the exception for smaller remote sellers (the “safe harbor”, as Texas calls it) no longer applies.`,
        `And if you sell only through marketplaces? ${namen(NUR_MARKTPLATZ_FREI)} then generally do not require a registration of your own if the marketplace collects the tax. ${namen(NUR_MARKTPLATZ_PFLICHT)} still require registration above the threshold: New Jersey with the option of filing no ongoing returns (non-reporting status), South Dakota possibly without returns (non-filing status).`,
      ],
    },
    {
      typ: "text", id: "lager", h2: "Inventory in the US and fulfilment: physical presence",
      absaetze: [
        "The thresholds apply to sellers with no physical presence in the state. Anyone who holds goods there has such a presence under the rules of many states, regardless of sales. Ohio expressly names a warehouse or similar facility in the state, whether operated by the seller or by any other person. New Jersey counts inventory stored in the state as physical presence, regardless of who owns the facility. Massachusetts lists inventory as an example of a seller with a presence in the state.",
        `Texas names a warehouse or other location operated by the seller directly or through an agent as a reason for being engaged in business in the state; California names a warehouse or storage place used directly or through an agent. On the wording used by Ohio and New Jersey, this can also apply to goods held in a marketplace’s warehouse, for example with fulfilment by Amazon (FBA). Texas makes an exception: a remote seller whose goods are only temporarily stored in a marketplace provider’s Texas facility, where the provider has certified that it will assume the seller’s duties, needs no permit below ${u(TX_SCHWELLE)} in sales; above that, it must obtain a permit. California describes a seller with leased warehouse space in the state that makes all its sales through a marketplace: it does not need to register itself. Whether an exception applies in your case is something to clarify with your tax adviser.`,
        "If goods move between warehouses in different states, a presence can arise in several states at once. A list of the states in which your goods were stored during the year is therefore useful. The checker takes several warehouse states at once and rates a state with a warehouse red, even if sales there are low; for the exceptions in Texas and California, it shows amber.",
      ],
    },
    {
      typ: "etappen", id: "anmelden", h2: "Registering for sales tax: what happens once you exceed the threshold",
      lead: "Once a threshold is reached, the process is the same in most states. Each state sets its own deadlines.",
      etappen: [
        { titel: "Record sales by state", text: "Keep track of sales and number of transactions for each state, separating your own shop from marketplaces. Michigan counts a sale once, even if it covers several items." },
        { titel: "Apply the state’s period", text: "Each state measures differently: California, Ohio and many others use the current or previous calendar year, Texas the previous twelve calendar months, New York the four previous sales tax quarters running from March to February. Illinois checks the previous twelve months every quarter, and since 2026 by sales alone." },
        { titel: "Register by the start date", text: "Washington requires collection from the first day of the month that starts at least thirty days after the threshold is met; North Carolina after at least sixty days, Colorado after at least ninety. Tennessee requires it from the first day of the third month following the month in which the threshold is met, Michigan from 1 January of the following year. Pennsylvania measures the calendar year and requires collection from 1 April of the following year. New York requires registration within thirty days." },
        { titel: "Collect tax at the place of delivery", text: `From the start date, you add the tax to sales into the state. In many states, local taxes based on the place of delivery come on top: in Florida, the surtax of the county the goods are delivered to; in Georgia, the local tax at the place of delivery. Texas instead lets remote sellers elect a single local use tax rate (${sz(W.txOrtSatz.wert)} in 2026; the Comptroller sets it anew each year) after notifying the Comptroller on Form 01-799.` },
        { titel: "File and pay over", text: "You file returns at the intervals the state sets and pay over the tax collected. Florida requires remote sellers to register, file and pay electronically." },
        { titel: "Keep monitoring", text: "The obligation can end again, but not overnight. In Michigan, it continues until a whole calendar year has passed below both tests. Illinois requires the threshold to be determined afresh every quarter." },
      ],
    },
    {
      typ: "text", id: "dach", h2: "US sales tax for sellers from Germany, Austria and Switzerland",
      absaetze: [
        "The thresholds look at deliveries into the state, not at where the seller is based. Michigan says so expressly: a non-US seller that meets the threshold must register and pay the tax. Massachusetts explains how foreign entities register: online with an EIN, otherwise with the authority’s help by telephone. How a seller from Europe that delivers into a state without a US company of its own is treated in detail is a matter for that state. Clarify this with your tax adviser before the first threshold is reached.",
        "A US company does not change the thresholds: they apply to the seller that delivers into the state, whether it is a GmbH, an AG or an LLC. California adds together the sales of related persons, such as a GmbH and its subsidiary LLC. If the LLC holds goods in a state, it has a physical presence there under the rules of many states. A seller supplying resellers in the US keeps their evidence of resale; Michigan requires such records even from a pure wholesaler that does not have to register.",
        "Sales tax is a state tax and has nothing to do with the company’s return to the US tax authority, the IRS. A single-member LLC with a foreign owner still reports its transactions with that owner on Form 5472 with Form 1120. Tax liability in your country of residence remains; how the US sales are to be declared there is a matter for your tax adviser.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "What FIAON Global handles",
      absaetze: [
        GRUENDUNG.satz,
        "Sales tax registrations and the ongoing returns are not part of your engagement; your US certified public accountant (CPA) handles them. You can use the checker on this page beforehand to get an overview yourself.",
      ],
      punkte: [
        PFLICHTENKALENDER,
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        `${TEIL.bedingung}: ${satz("S3", "en")} The tax authority of the state concerned is responsible for sales tax.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "What you need to know",
      punkte: [
        "The checker compares your details with the published thresholds. Whether and from when you register is governed by the law of the state concerned. Discuss tax questions with your tax adviser.",
        `The checker covers ${z(STAATEN.length)} states and uses your highest annual figure as a cautious approximation of each state’s period. It does not take account of digital products, services or sales by related companies.`,
        "Keep a list for each state: sales, number of transactions, marketplace or own shop, goods in a warehouse. You can then see every quarter whether you are approaching a threshold.",
        GLOBAL_PFLICHTHINWEIS.en[0],
        GLOBAL_PFLICHTHINWEIS.en[1],
        satz("S8", "en"),
        "Thresholds and rates as at 25 November 2026, checked against the state tax authorities’ websites. States change thresholds, rates and deadlines. This page explains the fundamentals. Independently licensed tax advisers and lawyers handle your individual case.",
      ],
    },
  ],
  fragen: [
    { f: "At what level of sales do I have to collect US sales tax?", a: `Each state sets this itself. In ${z(MIT_NIEDRIG.length)} of the ${z(STAATEN.length)} states compared, the threshold is ${u(NIEDRIG)} in sales a year; in ${liste(MIT_HOCH)} it is ${u(HOCH)}, and New York also requires more than ${z(NY_ZAHL)} transactions. ${liste(MIT_ZAHL)} also accept ${z(ZAHL_GRENZE)} transactions as the test. With a warehouse in the state, the threshold is often not decisive under the rules of many states.` },
    { f: "Do all US states charge sales tax?", a: `No. Delaware, Montana, New Hampshire and Oregon levy no general sales tax. Instead, Delaware taxes the seller’s gross receipts (gross receipts tax). In Alaska the state levies no sales tax, but local governments do; for remote sellers, a statewide threshold of ${u(W.alaskaUmsatz.wert)} in gross sales a year applies there.` },
    { f: "What is the sales tax rate in the US?", a: `There is no single rate, and there is no federal sales tax either. Each state sets its own rates, and taxes levied by counties and cities often come on top. Among the states compared, the statewide rate ranges from ${sz(ST_SATZ_MIN.wert)} in ${ST_SATZ_MIN.s.name.en} to ${sz(ST_SATZ_MAX.wert)} in ${ST_SATZ_MAX.s.name.en}; the table on the “US sales tax” page lists each one. Florida’s general rate is ${p(W.flSatz.wert)}, and many counties add a tax of their own. The local tax usually follows the place of delivery.` },
    { f: "Do Amazon sales count towards the sales tax threshold?", a: `That differs from state to state. ${liste(ZAEHLT)} count marketplace sales. ${liste(ZAEHLT_NICHT)} leave out the sales on which the marketplace collects the tax. The tax on those sales is then collected by the marketplace.` },
    { f: "Does an Amazon FBA warehouse create sales tax nexus?", a: "It can. Under the rules of many states, goods in a warehouse in the state count as a physical presence, even if someone else runs the warehouse: Ohio refers to a warehouse whoever operates it, New Jersey to inventory regardless of who owns the facility. The sales threshold is then often not decisive; Texas, however, still applies it to goods held in a marketplace’s warehouse. Whether your FBA goods fall under this is something to clarify with your tax adviser." },
    { f: "What is the difference between sales tax and use tax?", a: "The seller collects sales tax at the point of sale and pays it over to the state. If the seller does not collect it, the buyer in the state owes the same tax at the same rate as use tax. This is how the Supreme Court describes it in the Wayfair decision. Because consumers rarely pay use tax, the states require sellers to collect the tax." },
    { f: "Do I have to collect US sales tax as a seller based in Germany?", a: "That depends not on where you are based but on your deliveries into each state. If you exceed a state’s threshold, it generally requires you to collect the tax, whether you sell as a GmbH, an AG or an LLC; Michigan expressly includes sellers outside the US. A warehouse in the state can be enough even without reaching the threshold. How you are treated without a US company is governed by the state; clarify this with your tax adviser." },
    { f: "When do I have to register after exceeding the sales tax threshold?", a: "Each state sets its own start date. Washington requires collection from the first day of the month that starts at least thirty days after the threshold is met, North Carolina after at least sixty days, Colorado after at least ninety. Michigan requires it from 1 January of the following year, and New York requires registration within thirty days." },
  ],
  paket: "global_struktur",
  weiter: ["/en/business/knowledge/amazon-stripe-paypal-us-llc", "/en/business/e-commerce", "/en/business/knowledge/us-market-entry", "/en/business/knowledge/us-llc-tax", "/en/business/retail-and-e-commerce", "/en/business/knowledge/german-e-invoicing-us-company", "/en/business/knowledge/open-a-business-in-the-us"],
  quellen: ST_QUELLEN_LISTE,
};
