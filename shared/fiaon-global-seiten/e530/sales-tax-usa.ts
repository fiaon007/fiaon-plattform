// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: SALES TAX USA — MIT NEXUS-PRÜFER (25.11.2026, E-530, FG · 62)
//
// Hauptsuchwort „Sales Tax USA“ (Titel, H1, Lead, Kurz, mehrere H2); daneben „Umsatzsteuer USA“ (Lead, H2, wie GTAI, IHK
// und die Nachbarseiten), „sales tax usa bundesstaaten“ (Tabelle mit Schwellen und Sätzen), „us sales tax nexus“ /
// „economic nexus“ (H2, Wayfair, Prüfer; „Nexus“ im Titel sprengt 580 px), „amazon us sales tax“ (Marktplatz, FBA-Lager), „sales tax anmelden“ (Ablauf),
// „use tax“, „welche Staaten haben keine sales tax“ und „Händler aus Deutschland“ (Fragen).
// Thema Nr. 9 aus E-530 recherche/themen.md. Werkzeug: werkzeuge/sales-tax-nexus.ts (Ampel je Staat, 18 Staaten).
// Abgrenzung: /business/wissen/amazon-stripe-paypal-llc (FG · 49) erklärt, was die Plattformen prüfen, und streift die
// Sales Tax („Sales Tax: Marktplatz und eigener Shop“); hier steht die Steuer selbst im Detail, die Marktplatz-H2 fragt
// deshalb, ob Marktplatz-Verkäufe für die Schwelle zählen. Weiterlesen: die Amazon-Seite (Nachbarseite),
// /business/onlinehandel, markteintritt-usa, us-llc-steuern — vier bestehende Seiten. Für die Einbau-Runde: aus dem
// Sales-Tax-Absatz von amazon-stripe-paypal-llc, aus onlinehandel und aus markteintritt-usa je einen Link hierher setzen.
//
// Geprüft am 25.11.2026 an den amtlichen Texten (selbst abgerufen; Einzelheiten der 18 Staaten im Kopf des Werkzeugs):
//   · Supreme Court, South Dakota v. Wayfair, Inc., 585 U.S. 162 (21.06.2018), Syllabus und Opinion: Kennedy mit Thomas,
//     Ginsburg, Alito, Gorsuch; Gegenstimme Roberts mit Breyer, Sotomayor, Kagan (fünf zu vier); South Dakota S.B. 106:
//     mehr als 100.000 $ oder 200 einzelne Geschäfte im Jahr; „the physical presence rule of Quill is unsound and
//     incorrect“; Bellas Hess 386 U.S. 753 (1967) und Quill 504 U.S. 298 (1992) aufgehoben; zahlt der Verkäufer nicht,
//     schuldet der Käufer im Staat die use tax zum selben Satz; „Consumer compliance rates are notoriously low“. Das
//     Urteil ERLAUBT den Staaten, die Erhebung zu verlangen; die Pflicht selbst kommt aus dem Recht des Staats.
//   · Germany Trade & Invest, „USA: Umsatzsteuer – ein Überblick“ (13.04.2026): „Eine bundeseinheitliche Umsatzsteuer
//     existiert in den USA nicht“; die Staaten erheben eine Sales and Use Tax.
//   · Landesweite Sätze (Spalte der Tabelle), je auf der Seite der Behörde: Kalifornien 7,25 % („statewide“), Colorado
//     2,9 % (Sales Tax Guide), Florida 6 %, Georgia 4 % („statewide rate“), Illinois 6,25 % (general merchandise),
//     Indiana 7 % (Remote Seller FAQs), Massachusetts 6,25 %, Michigan 6 %, New Jersey 6,625 % (seit 01.01.2018), New York
//     4 % („state rate“), North Carolina 4,75 % („General 4.75% State Rate“), Ohio 5,75 %, Pennsylvania 6 % (dazu 1 %
//     Allegheny, 2 % Philadelphia — nicht übernommen), South Dakota 4,2 % (seit 01.07.2023, Senkung endet laut Behörde zum
//     30.06.2027), Tennessee 7 %, Texas 6,25 %, Virginia 5,3 % („everywhere else“; Regionen mit 6 %, 6,3 %, 7 %),
//     Washington 6,5 %. Ohne örtliche Steuern.
//   · Florida DOR „Florida Sales and Use Tax“: allgemeiner Satz 6 %; viele Countys erheben eine discretionary sales surtax.
//     TIP 21A01-03: Surtax bei Lieferung in ein County mit Surtax; Registrierung, Erklärung und Zahlung elektronisch.
//   · CDTFA „California City & County Sales & Use Tax Rates“: „The statewide tax rate is 7.25%“; in den meisten Gebieten
//     zusätzliche district taxes. CDTFA Wayfair-FAQ: „warehouse or storage place“, direkt oder über einen Vertreter.
//     CDTFA Wayfair: Schwelle gilt für „the retailer and all persons related to the retailer“. Regulation 1684.5,
//     Beispiel 7: gemietete Lagerfläche, alle Verkäufe über einen Marktplatz → keine Registrierung.
//   · Texas Comptroller 94-108 „Engaged in Business“ (12/2020): Lager oder Lagerort, selbst oder über einen Vertreter.
//     Texas FAQ: Ware vorübergehend im Lager eines Marktplatzes unter 500.000 $ → keine Genehmigung, wenn der Marktplatz
//     bestätigt, die Pflichten des Verkäufers zu übernehmen; „single local use tax rate“ nur für Fernverkäufer, derzeit
//     1,75 %, Wahl per Formular 01-799.
//   · Illinois DOR Bulletin FY 2026-12 (Dezember 2025): Grenze von 200 Verkäufen ab 01.01.2026 entfallen; die
//     vierteljährliche Prüfung über zwölf Monate galt schon vorher.
//   · Indiana DOR Remote Seller FAQs: Grenze von 200 Verkäufen ab 01.01.2024 entfallen; Registrierung auch ohne steuerbare
//     Verkäufe. South Dakota DOR: ab 01.07.2023; Registrierung auch ohne steuerbare Verkäufe und bei reinem
//     Marktplatz-Verkauf (unter Umständen non-filing status).
//   · Michigan Treasury: auch ein Verkäufer außerhalb der USA muss sich über der Schwelle registrieren; der reine
//     Großhändler bewahrt die Nachweise des Wiederverkaufs auf. Massachusetts DOR: ausländische Gesellschaft mit EIN
//     registriert sich online (MassTaxConnect), sonst mit Hilfe der Behörde am Telefon.
//   · Pennsylvania DOR „Online Retailers“: gemessen wird das Kalenderjahr, erhoben vom 1. April bis 31. März.
//   · Georgia SUT-2019-02: örtliche Steuer nach dem Lieferort. Tennessee Manual 12/2023: Tennessee-Satz der Stadt oder des
//     Countys, in das geliefert wird; erst ab dem ersten Tag des dritten Monats nach dem Monat der Schwelle.
//   · Fristen: Washington DOR (erster Tag des Monats, der mindestens dreißig Tage nach Erreichen beginnt), NCDOR (mindestens
//     sechzig Tage), Colorado DOR (mindestens neunzig Tage), Michigan Treasury (1. Januar des Folgejahres; Pflicht bis ein
//     ganzes Kalenderjahr unter beiden Grenzen), New York DTF (Registrierung binnen dreißig Tagen), Massachusetts DOR.
//   · Keine allgemeine Sales Tax: Oregon DOR („Oregon doesn't have a general sales or use/transaction tax“), Delaware
//     Division of Revenue („does not impose a state or local sales tax, but does impose a gross receipts tax on the seller“),
//     New Hampshire DRA („no general sales tax on goods purchased in New Hampshire“), Montana DOR („Montana does not have a
//     general-use sales tax“), ARSSTC („The State of Alaska does not have a sales tax“; landesweite Schwelle 100.000 $).
// Zahlen: Alles, was das Werkzeug kennt, kommt aus seinen Exporten (STAATEN, schwelleText …, nie getippt); die übrigen
// Zahlen dieser Seite stehen einmal in ST_ZAHLEN / ST_SATZ (die englische Schwester liest sie von hier).
// Nicht übernommen (amtlich nicht selbst belegt): Zahl der Staaten mit Sales Tax insgesamt, Sätze der übrigen Staaten,
// Arizona (Seite gesperrt), Erstattung der Sales Tax für Touristen, Folgen im Wohnsitzland, Einfuhrabgaben, das gemeinsame
// Registrierungssystem der Streamlined-Staaten (SSTRS; Seite nennt keine Schwellen je Staat).
// Wortwand: kein „steuerfrei“, kein „einfach“, kein „Preis“, kein „Paket“, kein „empfohlen“, keine Ziffer vor Tagen oder
// Monaten (Fristen als Zahlwort), kein „bis zu“, kein „sofort“, kein „schnell“, keine Superlative.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../fiaon-global-saetze";
import {
  WERKZEUG, STAATEN, ST_QUELLEN as WQ, NUR_MARKTPLATZ_FREI, NUR_MARKTPLATZ_PFLICHT, OHNE_STEUERBAR,
  marktplatzText, schwelleText, zeitraumText,
} from "../werkzeuge/sales-tax-nexus";
import { datumText, prozentText, usdText, zahlText } from "../werkzeuge/kern";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;
/** Schritt 1 der festen Erzählung — Satz und „Ihr Teil“ wortgleich aus der einen Quelle (E-510). */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.de.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.de.teile;
/** Der Punkt „Pflichtenkalender …“ aus der Liste dessen, was das Mandat im ersten Jahr enthält — importiert, nie getippt. */
const PFLICHTENKALENDER = P.enthalten.find((x) => x.startsWith("Pflichtenkalender"))!;

/** Weitere Quellen dieser Seite (die Quellen der 18 Staaten kommen aus WERKZEUG.quellen). */
export const ST_SEITE_QUELLEN = {
  wayfair: { titel: "Supreme Court of the United States — South Dakota v. Wayfair, Inc., 585 U.S. 162 (2018)", url: "https://www.supremecourt.gov/opinions/17pdf/585us1r58_pok0.pdf" },
  gtai: { titel: "Germany Trade & Invest — USA: Umsatzsteuer, ein Überblick", url: "https://www.gtai.de/de/trade/usa/recht/ueberblick-umsatzsteuer-1986608" },
  flSatz: { titel: "Florida Department of Revenue — Florida Sales and Use Tax", url: "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx" },
  caSatz: { titel: "California Department of Tax and Fee Administration — California City & County Sales & Use Tax Rates", url: "https://cdtfa.ca.gov/taxes-and-fees/sales-use-tax-rates.htm" },
  caFaq: { titel: "California Department of Tax and Fee Administration — Wayfair, Frequently Asked Questions", url: "https://cdtfa.ca.gov/industry/wayfair/frequently-asked-questions.htm" },
  txLager: { titel: "Texas Comptroller of Public Accounts — Engaged in Business (94-108)", url: "https://comptroller.texas.gov/taxes/publications/94-108.php" },
  ilBulletin: { titel: "Illinois Department of Revenue — Bulletin FY 2026-12, Destination-Based Retailers’ Occupation Tax Changes", url: "https://tax.illinois.gov/research/publications/bulletins/fy-2026-12.html" },
  coSatz: { titel: "Colorado Department of Revenue — Sales Tax Guide", url: "https://tax.colorado.gov/sales-tax-guide" },
  gaSatz: { titel: "Georgia Department of Revenue — Sales and Use Tax Rates", url: "https://dor.georgia.gov/taxes/business-taxes/sales-use-tax/tax-rates" },
  ilSatz: { titel: "Illinois Department of Revenue — Retailers’ Occupation and Use Tax Rates", url: "https://tax.illinois.gov/questionsandanswers/answer.139.html" },
  maSatz: { titel: "Massachusetts Department of Revenue — Sales and Use Tax", url: "https://www.mass.gov/guides/sales-and-use-tax" },
  miSatz: { titel: "Michigan Department of Treasury — Sales and Use Taxes", url: "https://www.michigan.gov/taxes/business-taxes/sales-use-tax" },
  njSatz: { titel: "New Jersey Division of Taxation — Sales Tax Rates and Boundaries", url: "https://www.nj.gov/treasury/taxation/salestax.shtml" },
  nySatz: { titel: "New York State Department of Taxation and Finance — Sales and Use Tax Rates", url: "https://www.tax.ny.gov/bus/st/rates.htm" },
  ncSatz: { titel: "North Carolina Department of Revenue — Sales and Use Tax Rates", url: "https://www.ncdor.gov/taxes-forms/sales-and-use-tax/sales-and-use-tax-rates" },
  ohSatz: { titel: "Ohio Department of Taxation — Sales and Use Tax", url: "https://tax.ohio.gov/business/sales-and-use-tax" },
  paSatz: { titel: "Pennsylvania Department of Revenue — Sales, Use and Hotel Occupancy Tax", url: "https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/sales-use-and-hotel-occupancy-tax" },
  tnSatz: { titel: "Tennessee Department of Revenue — Sales and Use Tax", url: "https://www.tn.gov/revenue/taxes/sales-and-use-tax.html" },
  txSatz: { titel: "Texas Comptroller of Public Accounts — Sales and Use Tax", url: "https://comptroller.texas.gov/taxes/sales/" },
  vaSatz: { titel: "Virginia Tax — Retail Sales and Use Tax", url: "https://www.tax.virginia.gov/retail-sales-and-use-tax" },
  waSatz: { titel: "Washington State Department of Revenue — Retail Sales Tax", url: "https://dor.wa.gov/taxes-rates/retail-sales-tax" },
  oregon: { titel: "Oregon Department of Revenue — Sales Tax in Oregon", url: "https://www.oregon.gov/dor/programs/businesses/pages/sales-tax.aspx" },
  delaware: { titel: "Delaware Division of Revenue — Gross Receipts Taxes", url: "https://revenue.delaware.gov/business-tax-forms/doing-business-in-delaware/step-4-gross-receipts-taxes/" },
  newHampshire: { titel: "New Hampshire Department of Revenue Administration — Does New Hampshire have a sales tax?", url: "https://www.revenue.nh.gov/faq/does-new-hampshire-have-sales-tax" },
  montana: { titel: "Montana Department of Revenue — Sales Tax Guidance for Montana Business and Residents", url: "https://revenue.mt.gov/taxes/general-sales-tax" },
  alaska: { titel: "Alaska Remote Seller Sales Tax Commission — FAQs for Sellers", url: "https://arsstc.org/faqs-for-sellers/" },
} as const satisfies Record<string, GlobalQuelle>;
const SQ = ST_SEITE_QUELLEN;
/** Alle Quellen der Seite in fester Reihenfolge — die englische Schwester nimmt dieselbe Liste. */
export const ST_QUELLEN_LISTE: GlobalQuelle[] = [...WERKZEUG.quellen, ...Object.values(SQ)];

/** Zahlen und Daten Dritter, die das Werkzeug nicht kennt — je mit Quelle und Tag der Prüfung. */
export const ST_ZAHLEN = {
  wayfairUmsatz: { wert: 100_000, quelle: SQ.wayfair.url, stand: S },
  wayfairGeschaefte: { wert: 200, quelle: SQ.wayfair.url, stand: S },
  flSatz: { wert: 6, quelle: SQ.flSatz.url, stand: S },
  caSatz: { wert: 7.25, quelle: SQ.caSatz.url, stand: S },
  alaskaUmsatz: { wert: 100_000, quelle: SQ.alaska.url, stand: S },
  /** Texas: einheitlicher örtlicher Satz für Fernverkäufer (single local use tax rate). */
  txOrtSatz: { wert: 1.75, quelle: WQ.tx.url, stand: S },
} as const;
const W = ST_ZAHLEN;
/** Landesweiter Satz je Staat laut Steuerbehörde, ohne örtliche Steuern — Spalte „Landesweiter Satz“ der Tabelle. */
export const ST_SATZ: Record<string, { wert: number; quelle: string; stand: string }> = {
  ca: W.caSatz,
  co: { wert: 2.9, quelle: SQ.coSatz.url, stand: S },
  fl: W.flSatz,
  ga: { wert: 4, quelle: SQ.gaSatz.url, stand: S },
  il: { wert: 6.25, quelle: SQ.ilSatz.url, stand: S },
  in: { wert: 7, quelle: WQ.in.url, stand: S },
  ma: { wert: 6.25, quelle: SQ.maSatz.url, stand: S },
  mi: { wert: 6, quelle: SQ.miSatz.url, stand: S },
  nj: { wert: 6.625, quelle: SQ.njSatz.url, stand: S },
  ny: { wert: 4, quelle: SQ.nySatz.url, stand: S },
  nc: { wert: 4.75, quelle: SQ.ncSatz.url, stand: S },
  oh: { wert: 5.75, quelle: SQ.ohSatz.url, stand: S },
  pa: { wert: 6, quelle: SQ.paSatz.url, stand: S },
  sd: { wert: 4.2, quelle: WQ.sd.url, stand: S },
  tn: { wert: 7, quelle: SQ.tnSatz.url, stand: S },
  tx: { wert: 6.25, quelle: SQ.txSatz.url, stand: S },
  va: { wert: 5.3, quelle: SQ.vaSatz.url, stand: S },
  wa: { wert: 6.5, quelle: SQ.waSatz.url, stand: S },
};
/** Daten Dritter: Urteil, Wegfall der Grenze nach Zahl der Verkäufe, Satz in South Dakota, Bericht von GTAI. */
export const ST_DATEN = {
  wayfair: "2018-06-21",
  sdOhneZahl: "2023-07-01",
  inOhneZahl: "2024-01-01",
  ilOhneZahl: "2026-01-01",
  sdSatzAb: "2023-07-01",
  sdSatzBis: "2027-06-30",
  gtai: "2026-04-13",
} as const;
/** Die Steuerbehörde je Staat (Eigenname, in beiden Sprachen gleich) — Spalte „Quelle“ der Tabelle. */
export const ST_BEHOERDE: Record<string, string> = {
  ca: "CDTFA (Wayfair), Regulation 1684.5", co: "Colorado Department of Revenue", fl: "Florida Department of Revenue, TIP 21A01-03",
  ga: "Georgia Department of Revenue, SUT-2019-02", il: "Illinois Department of Revenue, PIO-104", in: "Indiana Department of Revenue",
  ma: "Massachusetts Department of Revenue", mi: "Michigan Department of Treasury", nj: "New Jersey Division of Taxation",
  ny: "New York State Department of Taxation and Finance", nc: "North Carolina Department of Revenue", oh: "Ohio Department of Taxation, ST 2001-01",
  pa: "Pennsylvania Department of Revenue", sd: "South Dakota Department of Revenue", tn: "Tennessee Department of Revenue",
  tx: "Texas Comptroller", va: "Virginia Tax", wa: "Washington State Department of Revenue",
};
/** Ein Steuersatz mit bis zu drei Nachkommastellen (New Jersey: 6,625 %). */
export const satzText = (n: number, sp: "de" | "en"): string => (sp === "en" ? `${zahlText(n, "en", 3)}%` : `${zahlText(n, "de", 3)} %`);
/** Niedrigster und höchster landesweiter Satz der Staaten dieser Seite. */
const SAETZE = STAATEN.map((s) => ({ s, wert: ST_SATZ[s.key].wert }));
export const ST_SATZ_MIN = SAETZE.reduce((a, b) => (b.wert < a.wert ? b : a));
export const ST_SATZ_MAX = SAETZE.reduce((a, b) => (b.wert > a.wert ? b : a));

// ── Zahlen aus dem Werkzeug (eine Quelle für Rechner und Text) ─────────────
const Z = WERKZEUG.zahlen;
const u = (n: number) => usdText(n, "de");
const z = (n: number) => zahlText(n, "de");
const p = (n: number) => prozentText(n, "de");
const sz = (n: number) => satzText(n, "de");
const d = (iso: string) => datumText(iso, "de");
const liste = (n: string[]) => (n.length <= 1 ? n.join("") : `${n.slice(0, -1).join(", ")} und ${n[n.length - 1]}`);
const namen = (l: readonly { name: { de: string } }[]) => liste(l.map((s) => s.name.de));
const NIEDRIG = Z.flUmsatz.wert;
const HOCH = Z.caUmsatz.wert;
const MIT_NIEDRIG = STAATEN.filter((s) => Z[s.umsatz].wert === NIEDRIG);
const MIT_HOCH = STAATEN.filter((s) => Z[s.umsatz].wert === HOCH).map((s) => s.name.de);
const MIT_ZAHL = STAATEN.filter((s) => s.verkaeufe?.verknuepfung === "oder").map((s) => s.name.de);
const ZAEHLT = STAATEN.filter((s) => s.marktplatz === "ja").map((s) => s.name.de);
const ZAEHLT_NICHT = STAATEN.filter((s) => s.marktplatz === "nein").map((s) => s.name.de);
const OFFEN = STAATEN.filter((s) => s.marktplatz === "offen").map((s) => s.name.de);
const ZAHL_GRENZE = Z.gaVerkaeufe.wert;
const NY_ZAHL = Z.nyVerkaeufe.wert;
const NY_UMSATZ = Z.nyUmsatz.wert;
const TX_SCHWELLE = Z.txUmsatz.wert;

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/sales-tax-usa",
  art: "wissen",
  seo: {
    titel: "Sales Tax USA: Schwellen je Bundesstaat — FIAON Global",
    beschreibung: `Sales Tax in den USA: Schwellen und Sätze von ${z(STAATEN.length)} Bundesstaaten mit amtlicher Quelle, Marktplatz und Lager — der Prüfer zeigt Ihre Ampel je Staat.`,
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 62",
  auge: "Wissen · Steuern in den USA",
  h1: "Sales Tax USA.",
  h1b: "Ab welcher Schwelle welcher Staat die Anmeldung verlangt.",
  lead: `Die Sales Tax in den USA ist die Umsatzsteuer der Bundesstaaten auf Verkäufe an Endkunden; eine Umsatzsteuer des Bundes gibt es dort nicht. Seit dem Wayfair-Urteil des Supreme Court von 2018 darf ein Staat sie auch von Händlern ohne Präsenz vor Ort verlangen, wenn deren Umsatz oder Zahl der Verkäufe dort eine Schwelle überschreitet. Der Prüfer auf dieser Seite vergleicht Ihre Zahlen mit den amtlichen Schwellen von ${z(STAATEN.length)} Staaten und zeigt eine Ampel je Staat.`,
  ziffern: [
    { wert: u(NIEDRIG), label: `Umsatzschwelle in ${z(MIT_NIEDRIG.length)} der ${z(STAATEN.length)} Staaten dieser Seite, meist im Kalenderjahr` },
    { wert: u(HOCH), label: `Umsatzschwelle in ${liste(MIT_HOCH)}` },
    { wert: d(ST_DATEN.wayfair), label: "Wayfair-Urteil: Staaten dürfen die Erhebung auch ohne physische Präsenz verlangen" },
  ],
  blick: [
    ["Was es ist", "Umsatzsteuer der Bundesstaaten und Gemeinden auf Verkäufe an Endkunden; keine Steuer des Bundes"],
    ["Wer erhebt", "Der Verkäufer; bei Verkäufen über Marktplätze in vielen Staaten der Marktplatz"],
    ["Ab wann", `Über der Schwelle des Staats, in den meisten Staaten dieser Seite ${u(NIEDRIG)} im Jahr`],
    ["Lager im Staat", "Physische Präsenz nach den Regeln vieler Staaten; Ausnahmen für Marktplatz-Lager, etwa in Texas"],
    ["Ohne Sales Tax", "Delaware, Montana, New Hampshire, Oregon; in Alaska nur die Gemeinden"],
    ["Zuständig", "Die Steuerbehörde des jeweiligen Staats"],
  ],
  kurz: `Die Sales Tax ist die Umsatzsteuer der US-Bundesstaaten auf Verkäufe an Endkunden; eine Umsatzsteuer des Bundes gibt es nicht. Seit dem Wayfair-Urteil von 2018 dürfen die Staaten die Erhebung auch von Händlern ohne Präsenz im Staat verlangen, sobald diese dort eine Schwelle überschreiten. In ${z(MIT_NIEDRIG.length)} der ${z(STAATEN.length)} Staaten dieser Seite liegt sie bei ${u(NIEDRIG)} Umsatz im Jahr, in ${liste(MIT_HOCH)} bei ${u(HOCH)}; einige Staaten lassen auch ${z(ZAHL_GRENZE)} Verkäufe genügen. Verkäufe über Marktplätze zählen je nach Staat mit oder nicht. Ein Lager im Staat ist nach den Regeln vieler Staaten eine physische Präsenz, mit Ausnahmen für Lager von Marktplätzen.`,
  bloecke: [
    {
      typ: "text", id: "ueberblick", h2: "Sales Tax USA: die Umsatzsteuer der Bundesstaaten",
      absaetze: [
        `Die Sales Tax ist eine Steuer der Bundesstaaten auf Verkäufe an Endkunden (retail sales). Eine bundesweite Umsatzsteuer gibt es in den USA nicht; so beschreibt es Germany Trade & Invest in ihrem Überblick vom ${d(ST_DATEN.gtai)}. Der Verkäufer schlägt die Sales Tax beim Verkauf auf und führt sie an den Staat ab. Erhebt er sie nicht, schuldet der Käufer im Staat dieselbe Steuer zum selben Satz als Use Tax; so beschreibt es der Supreme Court im Wayfair-Urteil. Weil Privatkunden diese Use Tax nach den Worten des Gerichts nur selten zahlen, verlangen die Staaten die Erhebung vom Verkäufer.`,
        `Jeder Staat setzt seine Sätze selbst fest, und in vielen Staaten kommen Steuern von Countys, Städten oder besonderen Bezirken hinzu. Florida erhebt allgemein ${p(W.flSatz.wert)}; viele Countys schlagen eine eigene Steuer darauf (discretionary sales surtax). Kalifornien nennt einen landesweiten Satz von ${p(W.caSatz.wert)}, in den meisten Gebieten kommen district taxes hinzu. Bei Lieferungen von außerhalb richtet sich die örtliche Steuer nach dem Lieferort: Florida nennt die Steuer des Countys, in das geliefert wird, Georgia und Tennessee den Satz am Ort der Lieferung.`,
        `Keine allgemeine Sales Tax des Staats erheben Delaware, Montana, New Hampshire, Oregon und Alaska. Delaware besteuert stattdessen die Bruttoeinnahmen des Verkäufers (gross receipts tax). In Alaska erheben Gemeinden die Steuer; für Fernverkäufer in die Gemeinden, die sich der Alaska Remote Seller Sales Tax Commission angeschlossen haben, gilt eine landesweite Schwelle von ${u(W.alaskaUmsatz.wert)} Bruttoumsatz im Jahr.`,
        `Für Händler aus Deutschland, Österreich und der Schweiz ist der Unterschied zur Mehrwertsteuer wichtig. Die Sales Tax setzt beim Verkauf an den Endkunden an, nicht auf jeder Handelsstufe. Michigan nennt als Beispiel einen reinen Großhändler: Er überschreitet die Schwelle, muss sich aber nicht registrieren, weil keiner seiner Verkäufe der Sales Tax unterliegt. Andere Staaten sehen das anders: ${namen(OHNE_STEUERBAR)} verlangen die Registrierung auch, wenn keiner der Verkäufe steuerbar ist.`,
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Sales Tax Nexus prüfen: Ihre Ampel je Bundesstaat",
      lead: "Wählen Sie ein bis drei Staaten und tragen Sie Umsatz und Zahl der Verkäufe im Jahr ein, jeweils den höchsten Wert aus Vorjahr, laufendem Jahr und den letzten zwölf Monaten. Dazu kommen der Anteil über Marktplätze, ob Sie nur an Wiederverkäufer verkaufen und in welchen Staaten Ware in einem Lager liegt. Der Prüfer vergleicht Ihre Zahlen mit der amtlichen Schwelle jedes Staats. Das Ergebnis ist eine Einschätzung nach Ihren Angaben: Ob und ab wann Sie sich registrieren, regelt der Staat; stimmen Sie das mit Ihrem Steuerberater ab.",
      rechner: "sales-tax-nexus",
      name: "Sales-Tax-Nexus-Prüfer USA",
      beschreibung: `Vergleicht Umsatz und Zahl der Verkäufe mit der amtlichen Sales-Tax-Schwelle von ${z(STAATEN.length)} US-Bundesstaaten, mit Marktplatz-Anteil und Lager, und zeigt eine Ampel je Staat.`,
    },
    {
      typ: "tabelle", id: "schwellen", h2: "Sales-Tax-Schwellen und Steuersätze der Bundesstaaten",
      lead: "Die Tabelle nennt die Schwelle, ab der ein Händler ohne physische Präsenz im Staat die Sales Tax erheben muss, den Zeitraum, in dem der Staat misst, ob Verkäufe über Marktplätze für die Schwelle des Händlers zählen, und den landesweiten Steuersatz.",
      kopf: ["Staat", "Schwelle", "Zeitraum", "Marktplatz-Verkäufe", "Landesweiter Satz", "Quelle"],
      zeilen: STAATEN.map((s) => [s.name.de, schwelleText(s, "de"), zeitraumText(s, "de"), marktplatzText(s, "de"), sz(ST_SATZ[s.key].wert), ST_BEHOERDE[s.key]]),
      fuss: [
        "Quellen: die Seiten und Veröffentlichungen der Steuerbehörden der Staaten, einzeln unter „Quellen“ am Ende der Seite; Stand 25. November 2026.",
        "„Nicht eindeutig geregelt“ heißt: Die Behörde sagt nicht klar, ob Verkäufe über Marktplätze für die Schwelle des Händlers zählen. Die übrigen Staaten mit Sales Tax setzen eigene Schwellen; hier stehen nur die Staaten, deren Schwelle auf der Seite der Behörde belegt ist.",
        `Landesweiter Satz laut Steuerbehörde, ohne die Steuern von Countys, Städten und Bezirken, die vielerorts hinzukommen; die tatsächliche Steuer richtet sich nach dem Lieferort. Virginia nennt ${sz(ST_SATZ.va.wert)} für alle Orte außerhalb der Regionen mit höherem Satz. South Dakota hat seinen Satz zum ${d(ST_DATEN.sdSatzAb)} gesenkt; die Senkung endet laut Behörde zum ${d(ST_DATEN.sdSatzBis)}.`,
      ],
    },
    {
      typ: "text", id: "wayfair", h2: "Economic Nexus: was das Wayfair-Urteil 2018 geändert hat",
      absaetze: [
        "Nexus heißt die Verbindung zu einem Staat, die ihn berechtigt, von einem Händler die Erhebung seiner Sales Tax zu verlangen. Lange galt dafür die physische Präsenz. Nach den Urteilen National Bellas Hess (1967) und Quill (1992) durfte ein Staat die Erhebung nicht von einem Händler verlangen, der dort keine physische Präsenz hatte, etwa weder Mitarbeiter noch Grundbesitz, und nur per Post oder Spedition lieferte.",
        `Am ${d(ST_DATEN.wayfair)} hob der Supreme Court diese Regel im Fall South Dakota v. Wayfair mit fünf zu vier Stimmen auf (585 U.S. 162). Die Regel der physischen Präsenz nannte das Gericht „unsound and incorrect“. South Dakota verlangte die Erhebung von Händlern, die im Jahr Waren oder Leistungen für mehr als ${u(W.wayfairUmsatz.wert)} in den Staat liefern oder mindestens ${z(W.wayfairGeschaefte.wert)} einzelne Geschäfte dorthin abwickeln. Diese Menge an Geschäft genügte dem Gericht für den nötigen Bezug zum Staat. Seither heißt dieser Bezug über Umsatz oder Zahl der Verkäufe economic nexus.`,
        `Die Staaten haben seitdem eigene Schwellen eingeführt, und mehrere haben die Grenze nach Zahl der Verkäufe wieder gestrichen: South Dakota zum ${d(ST_DATEN.sdOhneZahl)}, Indiana zum ${d(ST_DATEN.inOhneZahl)} und Illinois zum ${d(ST_DATEN.ilOhneZahl)}. North Carolina, Washington und Massachusetts nennen ebenfalls nur eine Umsatzschwelle. ${liste(MIT_ZAHL)} lassen weiterhin auch ${z(ZAHL_GRENZE)} Verkäufe genügen. New York verlangt beides zugleich: mehr als ${u(NY_UMSATZ)} und mehr als ${z(NY_ZAHL)} Verkäufe.`,
      ],
    },
    {
      typ: "text", id: "marktplatz", h2: "Amazon und Sales Tax: zählen Marktplatz-Verkäufe für die Schwelle?",
      absaetze: [
        "Viele Staaten verpflichten Marktplätze wie Amazon, die Sales Tax auf die Verkäufe ihrer Händler zu erheben (marketplace facilitator). Florida verlangt, dass der Marktplatz seinen Händlern die Erhebung bestätigt; der Händler erhebt die Steuer auf diese Verkäufe dann nicht selbst und lässt sie aus seiner Erklärung heraus. Für den eigenen Shop bleibt der Händler selbst zuständig, sobald er die Schwelle erreicht.",
        `Ob die Marktplatz-Verkäufe für die Schwelle des Händlers zählen, regelt jeder Staat anders. ${liste(ZAEHLT)} rechnen sie mit ein. ${liste(ZAEHLT_NICHT)} zählen die Verkäufe nicht mit, auf die der Marktplatz die Steuer erhebt. Bei ${liste(OFFEN)} regelt die Behörde es nicht eindeutig; der Prüfer zeigt dort beide Lesarten.`,
        `Zwei Staaten rechnen es selbst vor. Kalifornien nennt einen Händler mit ${u(200_000)} Verkäufen über einen Marktplatz und ${u(299_500)} aus dem eigenen Shop: Mit ${u(499_500)} liegt er knapp unter der Schwelle, ein weiterer Verkauf über ${u(900)} bringt ihn darüber, und er muss sich registrieren (Regulation 1684.5). Texas nennt einen Händler mit je ${u(300_000)} aus Website und Marktplätzen: Mit ${u(600_000)} greift die Ausnahme für kleinere Fernverkäufer (safe harbor) nicht mehr.`,
        `Und wer nur über Marktplätze verkauft? ${namen(NUR_MARKTPLATZ_FREI)} verlangen dann in der Regel keine eigene Registrierung, wenn der Marktplatz die Steuer erhebt. ${namen(NUR_MARKTPLATZ_PFLICHT)} verlangen über der Schwelle trotzdem eine Registrierung: New Jersey mit der Möglichkeit, keine laufenden Erklärungen abzugeben (non-reporting), South Dakota unter Umständen ohne Erklärungen (non-filing status).`,
      ],
    },
    {
      typ: "text", id: "lager", h2: "Lager in den USA und Fulfillment: physische Präsenz",
      absaetze: [
        "Die Schwellen gelten für Händler ohne physische Präsenz im Staat. Wer dort Ware lagert, hat nach den Regeln vieler Staaten eine solche Präsenz, und zwar unabhängig vom Umsatz. Ohio nennt ausdrücklich ein Lager oder eine ähnliche Einrichtung im Staat, gleich ob der Händler sie selbst betreibt oder ein anderer. New Jersey zählt Lagerbestand im Staat zur physischen Präsenz, unabhängig davon, wem das Lager gehört. Massachusetts nennt Lagerbestand als Beispiel für einen Händler mit Präsenz im Staat.",
        `Texas nennt als Grund für eine Geschäftstätigkeit im Staat ein Lager oder einen anderen Ort, den der Händler selbst oder über einen Vertreter betreibt; Kalifornien ein Lager oder einen Lagerplatz (warehouse or storage place), direkt oder über einen Vertreter genutzt. Nach dem Wortlaut von Ohio und New Jersey kann das auch Ware im Lager eines Marktplatzes betreffen, etwa beim Versand durch Amazon (FBA). Texas macht eine Ausnahme: Liegt Ware eines Fernverkäufers nur vorübergehend im Lager eines Marktplatzes, der bestätigt hat, die Pflichten des Verkäufers zu übernehmen, braucht er unter ${u(TX_SCHWELLE)} Umsatz keine Genehmigung; darüber muss er sich registrieren. Kalifornien nennt einen Händler mit gemieteter Lagerfläche im Staat, der alle Verkäufe über einen Marktplatz abwickelt: Er braucht keine eigene Registrierung. Ob eine Ausnahme in Ihrem Fall greift, klären Sie mit Ihrem Steuerberater.`,
        "Wandert Ware zwischen Lagern in verschiedenen Staaten, kann eine Präsenz in mehreren Staaten zugleich entstehen. Hilfreich ist deshalb eine Liste, in welchen Staaten Ihre Ware im Jahr gelagert war. Der Prüfer nimmt mehrere Lager-Staaten auf einmal auf und markiert einen Staat mit Lager rot, auch wenn die Umsätze dort gering sind; für die Ausnahmen in Texas und Kalifornien zeigt er Gelb.",
      ],
    },
    {
      typ: "etappen", id: "anmelden", h2: "Sales Tax anmelden: der Ablauf nach Überschreiten der Schwelle",
      lead: "Ist eine Schwelle erreicht, folgt in den meisten Staaten derselbe Ablauf. Die Fristen setzt jeder Staat selbst.",
      etappen: [
        { titel: "Verkäufe je Staat erfassen", text: "Halten Sie Umsatz und Zahl der Verkäufe je Staat fest, getrennt nach eigenem Shop und Marktplätzen. Michigan zählt einen Verkaufsvorgang einmal, auch wenn er mehrere Artikel umfasst." },
        { titel: "Zeitraum des Staats anwenden", text: "Jeder Staat misst anders: Kalifornien, Ohio und viele andere das laufende oder das vorangegangene Kalenderjahr, Texas die vorangegangenen zwölf Kalendermonate, New York die vier vorangegangenen Steuerquartale von März bis Februar. Illinois prüft vierteljährlich die vorangegangenen zwölf Monate, seit 2026 nur noch nach dem Umsatz." },
        { titel: "Registrieren bis zum Stichtag", text: "Washington verlangt die Erhebung ab dem ersten Tag des Monats, der mindestens dreißig Tage nach Erreichen der Schwelle beginnt; North Carolina nach mindestens sechzig, Colorado nach mindestens neunzig Tagen. Tennessee verlangt sie ab dem ersten Tag des dritten Monats nach dem Monat der Schwelle, Michigan ab dem 1. Januar des Folgejahres. Pennsylvania misst das Kalenderjahr und verlangt die Erhebung ab dem 1. April des Folgejahres. New York verlangt die Registrierung binnen dreißig Tagen." },
        { titel: "Steuer am Lieferort erheben", text: `Ab dem Stichtag schlagen Sie die Steuer auf die Verkäufe in den Staat auf. Dazu kommen in vielen Staaten örtliche Steuern, die sich nach dem Lieferort richten: in Florida die Steuer des Countys, in das geliefert wird, in Georgia die örtliche Steuer am Lieferort. Texas erlaubt Fernverkäufern stattdessen einen einheitlichen örtlichen Satz (single local use tax rate, ${sz(W.txOrtSatz.wert)} im Jahr 2026; die Behörde legt ihn jedes Jahr neu fest), nach Meldung an die Behörde mit Formular 01-799.` },
        { titel: "Erklären und abführen", text: "Sie geben die Erklärungen in dem Rhythmus ab, den der Staat festlegt, und führen die erhobene Steuer ab. Florida verlangt von Fernverkäufern Registrierung, Erklärung und Zahlung auf elektronischem Weg." },
        { titel: "Weiter beobachten", text: "Die Pflicht kann wieder entfallen, aber nicht von heute auf morgen. In Michigan besteht sie fort, bis ein ganzes Kalenderjahr unter beiden Grenzen vergangen ist. Illinois verlangt, die Schwelle in jedem Quartal neu zu bestimmen." },
      ],
    },
    {
      typ: "text", id: "dach", h2: "Sales Tax für Händler aus Deutschland, Österreich und der Schweiz",
      absaetze: [
        "Die Schwellen fragen nach den Lieferungen in den Staat, nicht nach dem Sitz des Händlers. Michigan sagt es ausdrücklich: Auch ein Verkäufer außerhalb der USA, der die Schwelle erreicht, muss sich registrieren und die Steuer abführen. Massachusetts nennt den Weg für ausländische Gesellschaften: Registrierung online mit einer EIN, sonst mit Hilfe der Behörde am Telefon. Wie ein Händler aus Europa im Einzelnen behandelt wird, der ohne eigene US-Gesellschaft in einen Staat liefert, regelt dieser Staat selbst. Klären Sie das mit Ihrem Steuerberater, bevor die erste Schwelle erreicht ist.",
        "Eine US-Gesellschaft ändert an den Schwellen nichts: Sie gelten für den Verkäufer, der in den Staat liefert, gleich ob er eine GmbH, eine AG oder eine LLC ist. Kalifornien zählt dabei die Verkäufe verbundener Personen zusammen, etwa einer GmbH und ihrer Tochter-LLC. Lagert die LLC Ware in einem Staat, hat sie dort nach den Regeln vieler Staaten eine physische Präsenz. Wer an Wiederverkäufer in den USA liefert, bewahrt deren Nachweise für den Wiederverkauf auf; Michigan verlangt solche Unterlagen auch vom reinen Großhändler, der sich nicht registrieren muss.",
        "Die Sales Tax ist eine Steuer der Staaten und hat mit der Steuererklärung der Gesellschaft bei der US-Steuerbehörde IRS nichts zu tun. Eine Single-Member-LLC mit einem ausländischen Eigentümer meldet ihre Geschäfte mit ihm weiterhin auf Form 5472 mit Form 1120. Im Wohnsitzland bleibt die Steuerpflicht bestehen; wie die Umsätze in den USA dort zu erklären sind, ist Sache Ihres Steuerberaters.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        GRUENDUNG.satz,
        "Registrierungen für die Sales Tax und die laufenden Erklärungen sind nicht Teil Ihres Mandats; sie übernimmt Ihr US-Steuerberater (CPA). Mit dem Prüfer auf dieser Seite verschaffen Sie sich vorab selbst einen Überblick.",
      ],
      punkte: [
        PFLICHTENKALENDER,
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        `${TEIL.bedingung}: ${satz("S3", "de")} Zuständig für die Sales Tax ist die Steuerbehörde des jeweiligen Staats.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Der Prüfer vergleicht Ihre Angaben mit den veröffentlichten Schwellen. Ob und ab wann Sie sich registrieren, regelt das Gesetz des jeweiligen Staats. Steuerfragen stimmen Sie mit Ihrem Steuerberater ab.",
        `Der Prüfer kennt ${z(STAATEN.length)} Staaten und nimmt Ihren höchsten Jahreswert als vorsichtige Näherung für den Zeitraum des Staats. Digitale Produkte, Leistungen und Verkäufe verbundener Unternehmen berücksichtigt er nicht.`,
        "Führen Sie für jeden Staat eine Liste: Umsatz, Zahl der Verkäufe, Marktplatz oder eigener Shop, Ware im Lager. So sehen Sie jedes Quartal, ob Sie sich einer Schwelle nähern.",
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
        satz("S8", "de"),
        "Stand der Schwellen und Sätze: 25. November 2026, abgeglichen mit den Seiten der Steuerbehörden. Die Staaten ändern Schwellen, Sätze und Fristen. Diese Seite erklärt die Grundlagen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung.",
      ],
    },
  ],
  fragen: [
    { f: "Ab welchem Umsatz muss ich in den USA Sales Tax erheben?", a: `Das legt jeder Bundesstaat selbst fest. In ${z(MIT_NIEDRIG.length)} der ${z(STAATEN.length)} verglichenen Staaten liegt die Schwelle bei ${u(NIEDRIG)} Umsatz im Jahr, in ${liste(MIT_HOCH)} bei ${u(HOCH)}; New York verlangt zusätzlich mehr als ${z(NY_ZAHL)} Verkäufe. ${liste(MIT_ZAHL)} lassen auch ${z(ZAHL_GRENZE)} Verkäufe genügen. Mit einem Lager im Staat ist die Schwelle nach den Regeln vieler Staaten oft nicht maßgeblich.` },
    { f: "Welche US-Bundesstaaten haben keine Sales Tax?", a: `Delaware, Montana, New Hampshire und Oregon erheben keine allgemeine Sales Tax. Delaware besteuert stattdessen die Bruttoeinnahmen des Verkäufers (gross receipts tax). In Alaska erhebt der Staat keine Sales Tax, wohl aber Gemeinden; für Fernverkäufer gilt dort eine landesweite Schwelle von ${u(W.alaskaUmsatz.wert)} Bruttoumsatz im Jahr.` },
    { f: "Wie hoch ist die Sales Tax in den USA?", a: `Einen einheitlichen Satz gibt es nicht, und eine Umsatzsteuer des Bundes gibt es auch nicht. Jeder Staat setzt eigene Sätze fest, dazu kommen oft Steuern von Countys und Städten. Unter den verglichenen Staaten reicht der landesweite Satz von ${sz(ST_SATZ_MIN.wert)} in ${ST_SATZ_MIN.s.name.de} bis ${sz(ST_SATZ_MAX.wert)} in ${ST_SATZ_MAX.s.name.de}; die Tabelle auf der Seite „Sales Tax USA“ nennt jeden. Florida erhebt allgemein ${p(W.flSatz.wert)}, viele Countys schlagen eine eigene Steuer darauf. Die örtliche Steuer richtet sich meist nach dem Lieferort.` },
    { f: "Zählen Amazon-Verkäufe für die Sales-Tax-Schwelle?", a: `Das regelt jeder Staat selbst. ${liste(ZAEHLT)} zählen Verkäufe über Marktplätze mit. ${liste(ZAEHLT_NICHT)} zählen Verkäufe nicht mit, auf die der Marktplatz die Steuer erhebt. Die Steuer auf diese Verkäufe erhebt dann der Marktplatz.` },
    { f: "Löst ein Amazon-FBA-Lager Sales Tax Nexus aus?", a: "Ja, das ist möglich. Ware in einem Lager im Staat zählt nach den Regeln vieler Staaten als physische Präsenz, auch wenn ein anderer das Lager betreibt: Ohio nennt ein Lager, gleich wer es betreibt, New Jersey Lagerbestand unabhängig vom Eigentümer. Die Umsatzschwelle ist dann oft nicht maßgeblich; Texas wendet sie bei Ware im Lager eines Marktplatzes aber weiter an. Ob Ihre FBA-Ware darunter fällt, klären Sie mit Ihrem Steuerberater." },
    { f: "Was ist der Unterschied zwischen Sales Tax und Use Tax?", a: "Die Sales Tax erhebt der Verkäufer beim Verkauf und führt sie an den Staat ab. Erhebt er sie nicht, schuldet der Käufer im Staat dieselbe Steuer zum selben Satz als Use Tax. So beschreibt es der Supreme Court im Wayfair-Urteil. Weil Privatkunden die Use Tax selten zahlen, verlangen die Staaten die Erhebung vom Verkäufer." },
    { f: "Muss ich als Händler aus Deutschland in den USA Sales Tax abführen?", a: "Das hängt nicht vom Sitz ab, sondern von den Lieferungen in den einzelnen Staat. Überschreiten Sie dort die Schwelle, verlangt der Staat in der Regel die Erhebung, gleich ob Sie als GmbH, AG oder LLC verkaufen; Michigan nennt ausdrücklich auch Verkäufer außerhalb der USA. Ein Lager im Staat kann schon ohne Schwelle genügen. Wie Sie ohne US-Gesellschaft behandelt werden, regelt der Staat; klären Sie das mit Ihrem Steuerberater." },
    { f: "Wann muss ich mich nach Überschreiten der Sales-Tax-Schwelle registrieren?", a: "Jeder Staat setzt einen eigenen Stichtag. Washington verlangt die Erhebung ab dem ersten Tag des Monats, der mindestens dreißig Tage nach Erreichen der Schwelle beginnt, North Carolina nach mindestens sechzig, Colorado nach mindestens neunzig Tagen. Michigan verlangt sie ab dem 1. Januar des Folgejahres, New York die Registrierung binnen dreißig Tagen." },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/amazon-stripe-paypal-llc", "/business/onlinehandel", "/business/wissen/markteintritt-usa", "/business/wissen/us-llc-steuern", "/business/handel", "/business/wissen/e-rechnung-us-firma", "/business/wissen/geschaeft-in-den-usa-eroeffnen"],
  quellen: ST_QUELLEN_LISTE,
};
