// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: SALES-TAX-NEXUS-PRÜFER — AMPEL JE BUNDESSTAAT (25.11.2026, E-530, FG · 62)
// Seite: /business/wissen/sales-tax-usa · /en/business/knowledge/us-sales-tax. Anleitung: ./kern.ts (Kopf), Muster:
// ./delaware-franchise-tax.ts.
//
// Was es prüft:
//   · Ein bis drei Bundesstaaten mit Umsatz und Zahl der Verkäufe im Jahr (höchster Wert aus Vorjahr, laufendem Jahr und
//     letzten zwölf Monaten), dazu der Anteil über Marktplätze, ob nur an Wiederverkäufer verkauft wird, und Lager in den
//     USA (mehrere Staaten, eigenes Lager oder Lager eines Marktplatzes). Ergebnis: Ampel je Staat (Tabelle),
//     Gesamteinschätzung, Hinweise.
//   · Nur 18 Staaten, deren Schwelle auf der Seite der Steuerbehörde (oder in deren amtlicher Veröffentlichung) am
//     25.11.2026 selbst nachgelesen ist. Lieber wenige belegte Staaten als viele unbelegte; die übrigen nennt ein Hinweis.
//   · Marktplatz-Verkäufe: Je Staat steht, ob die Behörde sie für die Schwelle des Händlers mitzählt („ja“), ausdrücklich
//     nicht („nein“) oder ob sie es nicht eindeutig regelt („offen“). Bei „offen“ rechnet das Werkzeug beide Lesarten.
//   · Nur über Marktplätze: Je Staat steht, ob er dann trotzdem eine eigene Registrierung verlangt („ja“: New Jersey,
//     South Dakota), ausdrücklich nicht („nein“: Kalifornien, Michigan, Tennessee, Texas, Virginia) oder offen.
//
// Geprüft am 25.11.2026 an den amtlichen Texten (Wortlaut sinngemäß):
//   · Kalifornien, CDTFA „Wayfair“: mehr als 500.000 $ Verkäufe von Waren zur Lieferung nach Kalifornien, laufendes oder
//     vorangegangenes Kalenderjahr, zusammen mit allen verbundenen Personen; Regulation 1684.5(b)(2): Marktplatz-Verkäufe
//     zählen mit, „regardless of whether the sales are taxable“; Beispiel 6: 200.000 $ Marktplatz + 299.500 $ direkt =
//     499.500 $ (unter der Schwelle), ein Verkauf über 900 $ mehr → darüber; ein Marktplatz-Händler ohne eigene Verkäufe
//     braucht keine Registrierung; Beispiel 7: gemietete Lagerfläche in Kalifornien, alle Verkäufe über einen Marktplatz →
//     keine Registrierung (siehe `proben`).
//   · Texas, Comptroller „Remote Sellers and Marketplace FAQ“: unter 500.000 $ Umsatz in den vorangegangenen zwölf
//     Kalendermonaten keine Pflicht (safe harbor); alle Verkäufe zählen, auch über Marktplätze; Beispiel 300.000 $ Website
//     + 300.000 $ Marktplätze = 600.000 $ → nicht im safe harbor; Ware vorübergehend im Lager eines Marktplatzes, der die
//     Pflichten des Verkäufers übernimmt: unter 500.000 $ keine Genehmigung, darüber Genehmigung; nur über Marktplätze mit
//     angenommener Bestätigung → keine Genehmigung.
//   · Florida, DOR TIP 21A01-03: steuerbare Fernverkäufe im vorangegangenen Kalenderjahr über 100.000 $; Verkäufe über
//     einen Marktplatz, der die Erhebung bestätigt, bleiben außen vor.
//   · New York, DTF „Registration requirement for businesses with no physical presence“ (aktualisiert 29.07.2026): mehr als
//     500.000 $ UND mehr als 100 Verkäufe in den vier vorangegangenen Steuerquartalen; Marktplatz-Verkäufe zählen mit.
//   · Illinois, IDOR „Destination-Based Sales Tax Assistance“, Bulletin FY 2026-12 und PIO-104 (R-03/26): seit 01.01.2026
//     nur noch 100.000 $ oder mehr, vorangegangene zwölf Monate, vierteljährlich geprüft; die Grenze von 200 Verkäufen gilt
//     nicht mehr; PIO-104: „Do not include gross receipts made over a marketplace that has met the threshold.“
//   · Pennsylvania, DOR „Online Retailers“: 100.000 $, gemessen am vorangegangenen Kalenderjahr, keine Zahl von Verkäufen;
//     Erhebung vom 1. April bis 31. März; als Marktplatz-Händler nur direkte Verkäufe und solche, auf die der Marktplatz
//     keine Steuer erhebt.
//   · Ohio, Information Release ST 2001-01 (Fassung 11/2019): mehr als 100.000 $ oder 200 Verkäufe und mehr, laufendes
//     oder vorangegangenes Kalenderjahr; Lager „whether operated by the seller or any other person“ begründet Nexus.
//     Tax Alert „Substantial Nexus and Marketplace Facilitator Changes“ (23.07.2019, archiviert): „If all sales into Ohio
//     combined – including sales made though any marketplace facilitator – exceed $100,000 or 200 transactions, you must
//     register“ → Marktplatz-Verkäufe zählen mit.
//   · Georgia, Policy Bulletin SUT-2019-02 (ab 01.01.2020, auf der Seite „Out-of-State Sellers“ als Grundlage genannt):
//     mehr als 100.000 $ oder 200 Verkäufe und mehr, vorangegangenes oder laufendes Kalenderjahr.
//   · North Carolina, NCDOR „FAQ Remote Sales“: mehr als 100.000 $, vorangegangenes oder laufendes Kalenderjahr,
//     einschließlich Verkäufen als Marktplatz-Händler.
//   · Michigan, Treasury „Remote Seller FAQ“: mehr als 100.000 $ oder 200 Verkäufe und mehr im vorangegangenen
//     Kalenderjahr, Bruttoumsatz; Beispiel 100.001 $ im Jahr 2022 → Registrierung ab 01.01.2023; nur Marktplatz → keine
//     eigene Registrierung, wenn der Marktplatz erhebt; reiner Großhändler → Nexus, aber keine Registrierung (Nachweise des
//     Wiederverkaufs aufbewahren); auch ein Verkäufer außerhalb der USA muss sich über der Schwelle registrieren.
//   · New Jersey, Division of Taxation „Remote Sellers“ + FAQ: mehr als 100.000 $ oder 200 Verkäufe und mehr, laufendes
//     oder vorangegangenes Kalenderjahr; eigener Shop und Marktplätze zählen zusammen; nur Marktplatz → Registrierung mit
//     Antrag auf „non-reporting“; Lagerbestand im Staat „regardless of ownership of the facility“ = physische Präsenz.
//   · Virginia, Tax „Remote Sellers, Marketplace Facilitators, Economic Nexus“: mehr als 100.000 $ oder 200 Verkäufe und
//     mehr, vorangegangenes oder laufendes Kalenderjahr; als Marktplatz-Händler zählen nur direkte Verkäufe; nur Marktplatz
//     → in der Regel keine Registrierung.
//   · Washington, DOR „Remote sellers“: mehr als 100.000 $ Bruttoeinnahmen, laufendes oder vorangegangenes Jahr;
//     Marktplatz-Verkäufe zählen mit.
//   · Massachusetts, DOR „Remote Seller and Marketplace Facilitator FAQs“: mehr als 100.000 $ im vorangegangenen oder
//     laufenden Kalenderjahr, ohne Zahl von Verkäufen; nur direkte Verkäufe zählen; Lagerbestand = physische Präsenz.
//   · Tennessee, Sales and Use Tax Manual (Dezember 2023): mehr als 100.000 $, vorangegangene zwölf Monate; nur über
//     registrierte Marktplätze → keine Registrierung.
//   · Indiana, DOR „Remote Seller FAQs“: mehr als 100.000 $, laufendes oder vorangegangenes Kalenderjahr; die Grenze von
//     200 Verkäufen gilt seit 01.01.2024 nicht mehr; Marktplatz-Verkäufe bleiben außen vor; Registrierung und Erklärungen
//     auch, wenn keiner der Verkäufe steuerbar ist (Großhändler gelten als retail merchants).
//   · Colorado, DOR „Out-of-State Businesses“ + Sales Tax Guide (Mai 2026): ohne Ort in Colorado befreit, wenn die
//     Verkäufe im laufenden UND im vorangegangenen Kalenderjahr unter („less than“) 100.000 $ liegen; Pflicht, wenn sie
//     100.000 $ überschreiten („exceed“).
//   · South Dakota, DOR „2023 Legislative Updates“: seit 01.07.2023 nur noch mehr als 100.000 $ Bruttoumsatz,
//     vorangegangenes oder laufendes Kalenderjahr, einschließlich Verkäufen über Marktplätze; Registrierung auch bei reinem
//     Marktplatz-Verkauf (unter Umständen „non-filing status“) und auch ohne steuerbare Verkäufe.
// Grenzfälle genau an der Schwelle (Zweifel, vorsichtig gelöst): Texas schreibt im FAQ „less than $500,000“ (safe
// harbor), in 94-108 „greater than“ → „mindestens“. Pennsylvania schreibt auf derselben Seite „at least“, „greater than“
// und „exceed“ → „mindestens“. Colorado befreit nur „less than“ 100.000 $ → „mindestens“.
// Nicht im Werkzeug (amtlich hier nicht selbst nachgelesen oder vom Server gesperrt): Arizona und die übrigen Staaten,
// Steuersätze, Fristen für die Anmeldung (die Seite nennt Beispiele mit Quelle).
// Jede Zahl steht EINMAL in Z — auch die Texte formatieren sie von dort. Wortwand: kein „0 %“ (ohne Marktplatz-Anteil
// steht ein Satz statt der Zahl), keine Ziffer vor Monaten, kein „steuerfrei/tax-free“, kein „Bestellung/order“ (es heißt
// „Verkäufe/sales“), kein „empfohlen“. Ergebnis ist eine Einschätzung: Es entscheidet die Steuerbehörde des Staats.
// ═══════════════════════════════════════════════════════════════════════════
import {
  definiereWerkzeug, datumText, prozentText, usdText, zahlText,
  type WerkzeugErgebnis, type WerkzeugEingabe, type WerkzeugSprache, type Zweisprachig,
} from "./kern";

/** Tag der Prüfung an den amtlichen Texten. */
const STAND = "2026-11-25";

export const ST_QUELLEN = {
  ca: { titel: "California Department of Tax and Fee Administration — Use Tax Collection Requirements Based on Sales into California (Wayfair)", url: "https://www.cdtfa.ca.gov/industry/wayfair.htm" },
  caReg: { titel: "California Department of Tax and Fee Administration — Regulation 1684.5, Marketplace Sales", url: "https://cdtfa.ca.gov/lawguides/vol1/sutr/1684-5.html" },
  co: { titel: "Colorado Department of Revenue — Out-of-State Businesses", url: "https://tax.colorado.gov/out-of-state-businesses" },
  fl: { titel: "Florida Department of Revenue — TIP 21A01-03, Registration Requirement for Persons Making Remote Sales", url: "https://floridarevenue.com/taxes/tips/Documents/TIP_21A01-03.pdf" },
  ga: { titel: "Georgia Department of Revenue — Policy Bulletin SUT-2019-02, Remote Sellers", url: "https://dor.georgia.gov/document/document-sut-pb/sut-2019-02/download" },
  il: { titel: "Illinois Department of Revenue — Destination-Based Sales Tax Assistance", url: "https://tax.illinois.gov/research/taxinformation/sales/destination-based-sales-tax-assistance.html" },
  ilPio: { titel: "Illinois Department of Revenue — PIO-104, Making Sales to Illinois Customers (R-03/26)", url: "https://tax.illinois.gov/content/dam/soi/en/web/tax/research/taxinformation/sales/documents/pio-104.pdf" },
  in: { titel: "Indiana Department of Revenue — Remote Seller FAQs", url: "https://www.in.gov/dor/i-am-a/business-corp/business-faq/remote-seller-faqs/" },
  ma: { titel: "Massachusetts Department of Revenue — Remote Seller and Marketplace Facilitator FAQs", url: "https://www.mass.gov/info-details/remote-seller-and-marketplace-facilitator-faqs" },
  mi: { titel: "Michigan Department of Treasury — Remote Seller FAQ", url: "https://www.michigan.gov/taxes/business-taxes/sales-use-tax/information/remote-seller-faq" },
  nj: { titel: "New Jersey Division of Taxation — Remote Sellers", url: "https://www.nj.gov/treasury/taxation/remotesellers.shtml" },
  njFaq: { titel: "New Jersey Division of Taxation — Remote Sellers Frequently Asked Questions", url: "https://www.nj.gov/treasury/taxation/remotesellersfaq.shtml" },
  ny: { titel: "New York State Department of Taxation and Finance — Registration Requirement for Businesses with No Physical Presence", url: "https://www.tax.ny.gov/pubs_and_bulls/publications/sales/nexus.htm" },
  nc: { titel: "North Carolina Department of Revenue — Frequently Asked Questions, Remote Sales", url: "https://www.ncdor.gov/taxes-forms/sales-and-use-tax/other-sales-and-use-tax-resources/remote-sales/frequently-asked-questions-remote-sales" },
  oh: { titel: "Ohio Department of Taxation — Information Release ST 2001-01, Use Tax Nexus Standards", url: "https://dam.assets.ohio.gov/image/upload/tax.ohio.gov/sales_and_use/information_releases/ST%202001-01%20SUT%20Nexus%20Rev%20November%202019.pdf" },
  ohAlert: { titel: "Ohio Department of Taxation — Tax Alert, Substantial Nexus and Marketplace Facilitator Changes (2019, archived)", url: "https://dam.assets.ohio.gov/image/upload/tax.ohio.gov/ohiotaxalert/archivedalerts/substantialnexusandmarketplacefacilitatorchanges07232019.pdf" },
  pa: { titel: "Pennsylvania Department of Revenue — Online Retailers", url: "https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/sales-use-and-hotel-occupancy-tax/online-retailers" },
  sd: { titel: "South Dakota Department of Revenue — 2023 Legislative Updates, Sales and Use Tax", url: "https://dor.sd.gov/businesses/taxes/sales-use-tax/2023-legislative-updates/" },
  tn: { titel: "Tennessee Department of Revenue — Sales and Use Tax Manual, December 2023", url: "https://www.tn.gov/content/dam/tn/revenue/documents/tax_manuals/december-2023/Sales-Use-Tax-Manual.pdf" },
  tx: { titel: "Texas Comptroller of Public Accounts — Remote Sellers and Marketplace Frequently Asked Questions", url: "https://comptroller.texas.gov/taxes/sales/remote-sellers-marketplace-faq.php" },
  va: { titel: "Virginia Tax — Remote Sellers, Marketplace Facilitators, Economic Nexus", url: "https://www.tax.virginia.gov/remote-sellers-marketplace-facilitators-economic-nexus" },
  wa: { titel: "Washington State Department of Revenue — Remote Sellers", url: "https://dor.wa.gov/taxes-rates/retail-sales-tax/marketplace-fairness-leveling-playing-field/remote-sellers" },
} as const;
const Q = ST_QUELLEN;

/** Die Schwellen der Staaten — jede mit Quelle und Tag der Prüfung. */
const Z = {
  caUmsatz: { wert: 500_000, quelle: Q.ca.url, stand: STAND },
  coUmsatz: { wert: 100_000, quelle: Q.co.url, stand: STAND },
  flUmsatz: { wert: 100_000, quelle: Q.fl.url, stand: STAND },
  gaUmsatz: { wert: 100_000, quelle: Q.ga.url, stand: STAND },
  gaVerkaeufe: { wert: 200, quelle: Q.ga.url, stand: STAND },
  ilUmsatz: { wert: 100_000, quelle: Q.il.url, stand: STAND },
  inUmsatz: { wert: 100_000, quelle: Q.in.url, stand: STAND },
  maUmsatz: { wert: 100_000, quelle: Q.ma.url, stand: STAND },
  miUmsatz: { wert: 100_000, quelle: Q.mi.url, stand: STAND },
  miVerkaeufe: { wert: 200, quelle: Q.mi.url, stand: STAND },
  njUmsatz: { wert: 100_000, quelle: Q.nj.url, stand: STAND },
  njVerkaeufe: { wert: 200, quelle: Q.nj.url, stand: STAND },
  nyUmsatz: { wert: 500_000, quelle: Q.ny.url, stand: STAND },
  nyVerkaeufe: { wert: 100, quelle: Q.ny.url, stand: STAND },
  ncUmsatz: { wert: 100_000, quelle: Q.nc.url, stand: STAND },
  ohUmsatz: { wert: 100_000, quelle: Q.oh.url, stand: STAND },
  ohVerkaeufe: { wert: 200, quelle: Q.oh.url, stand: STAND },
  paUmsatz: { wert: 100_000, quelle: Q.pa.url, stand: STAND },
  sdUmsatz: { wert: 100_000, quelle: Q.sd.url, stand: STAND },
  tnUmsatz: { wert: 100_000, quelle: Q.tn.url, stand: STAND },
  txUmsatz: { wert: 500_000, quelle: Q.tx.url, stand: STAND },
  vaUmsatz: { wert: 100_000, quelle: Q.va.url, stand: STAND },
  vaVerkaeufe: { wert: 200, quelle: Q.va.url, stand: STAND },
  waUmsatz: { wert: 100_000, quelle: Q.wa.url, stand: STAND },
} as const;
type ZKey = keyof typeof Z;

// ── Die Regeln je Staat ─────────────────────────────────────────────────────
/** „mehr“ = mehr als die Schwelle (exceed, more than, over), „ab“ = die Schwelle oder mehr (at least, or more). */
type Vergleich = "mehr" | "ab";
/** „ja“ = die Behörde regelt es ausdrücklich so, „nein“ = ausdrücklich nicht, „offen“ = nicht eindeutig geregelt. */
type JaNeinOffen = "ja" | "nein" | "offen";
type ZeitraumArt = "kj-beide" | "jahr-beide" | "kj-vor" | "monate-12" | "quartale-4";

export interface StaatRegel {
  key: string;
  name: Zweisprachig;
  umsatz: ZKey;
  umsatzVergleich: Vergleich;
  verkaeufe?: { zahl: ZKey; vergleich: Vergleich; verknuepfung: "oder" | "und" };
  zeitraum: ZeitraumArt;
  /** Zählen Verkäufe über einen Marktplatz, der die Steuer erhebt, für die Schwelle des Händlers? */
  marktplatz: JaNeinOffen;
  /** Verlangt der Staat über der Schwelle eine eigene Registrierung, wenn alle Verkäufe über Marktplätze laufen? */
  nurMarktplatz: JaNeinOffen;
  /** Die Behörde verlangt die Registrierung auch, wenn keiner der Verkäufe steuerbar ist (etwa beim reinen Großhändler). */
  ohneSteuerbar?: true;
  /**
   * Ausnahmen trotz Lager im Staat: `nurMarktplatz` = keine Registrierung, wenn alle Verkäufe über Marktplätze laufen
   * (Kalifornien, Regulation 1684.5, Beispiel 7; Texas, FAQ); `marktplatzLager` = Ware im Lager eines Marktplatzes, der
   * die Pflichten übernimmt, unter der Umsatzschwelle keine Genehmigung (Texas, FAQ).
   */
  lagerAusnahme?: { nurMarktplatz?: true; marktplatzLager?: true };
  quelle: string;
}

/** Die 18 Staaten des Werkzeugs (alphabetisch nach englischem Namen). */
export const STAATEN: readonly StaatRegel[] = [
  { key: "ca", name: { de: "Kalifornien", en: "California" }, umsatz: "caUmsatz", umsatzVergleich: "mehr", zeitraum: "kj-beide", marktplatz: "ja", nurMarktplatz: "nein", lagerAusnahme: { nurMarktplatz: true }, quelle: Q.ca.url },
  { key: "co", name: { de: "Colorado", en: "Colorado" }, umsatz: "coUmsatz", umsatzVergleich: "ab", zeitraum: "kj-beide", marktplatz: "offen", nurMarktplatz: "offen", quelle: Q.co.url },
  { key: "fl", name: { de: "Florida", en: "Florida" }, umsatz: "flUmsatz", umsatzVergleich: "mehr", zeitraum: "kj-vor", marktplatz: "nein", nurMarktplatz: "offen", quelle: Q.fl.url },
  { key: "ga", name: { de: "Georgia", en: "Georgia" }, umsatz: "gaUmsatz", umsatzVergleich: "mehr", verkaeufe: { zahl: "gaVerkaeufe", vergleich: "ab", verknuepfung: "oder" }, zeitraum: "kj-beide", marktplatz: "offen", nurMarktplatz: "offen", quelle: Q.ga.url },
  { key: "il", name: { de: "Illinois", en: "Illinois" }, umsatz: "ilUmsatz", umsatzVergleich: "ab", zeitraum: "monate-12", marktplatz: "nein", nurMarktplatz: "offen", quelle: Q.il.url },
  { key: "in", name: { de: "Indiana", en: "Indiana" }, umsatz: "inUmsatz", umsatzVergleich: "mehr", zeitraum: "kj-beide", marktplatz: "nein", nurMarktplatz: "offen", ohneSteuerbar: true, quelle: Q.in.url },
  { key: "ma", name: { de: "Massachusetts", en: "Massachusetts" }, umsatz: "maUmsatz", umsatzVergleich: "mehr", zeitraum: "kj-beide", marktplatz: "nein", nurMarktplatz: "offen", quelle: Q.ma.url },
  { key: "mi", name: { de: "Michigan", en: "Michigan" }, umsatz: "miUmsatz", umsatzVergleich: "mehr", verkaeufe: { zahl: "miVerkaeufe", vergleich: "ab", verknuepfung: "oder" }, zeitraum: "kj-vor", marktplatz: "offen", nurMarktplatz: "nein", quelle: Q.mi.url },
  { key: "nj", name: { de: "New Jersey", en: "New Jersey" }, umsatz: "njUmsatz", umsatzVergleich: "mehr", verkaeufe: { zahl: "njVerkaeufe", vergleich: "ab", verknuepfung: "oder" }, zeitraum: "kj-beide", marktplatz: "ja", nurMarktplatz: "ja", quelle: Q.nj.url },
  { key: "ny", name: { de: "New York", en: "New York" }, umsatz: "nyUmsatz", umsatzVergleich: "mehr", verkaeufe: { zahl: "nyVerkaeufe", vergleich: "mehr", verknuepfung: "und" }, zeitraum: "quartale-4", marktplatz: "ja", nurMarktplatz: "offen", quelle: Q.ny.url },
  { key: "nc", name: { de: "North Carolina", en: "North Carolina" }, umsatz: "ncUmsatz", umsatzVergleich: "mehr", zeitraum: "kj-beide", marktplatz: "ja", nurMarktplatz: "offen", quelle: Q.nc.url },
  { key: "oh", name: { de: "Ohio", en: "Ohio" }, umsatz: "ohUmsatz", umsatzVergleich: "mehr", verkaeufe: { zahl: "ohVerkaeufe", vergleich: "ab", verknuepfung: "oder" }, zeitraum: "kj-beide", marktplatz: "ja", nurMarktplatz: "offen", quelle: Q.oh.url },
  { key: "pa", name: { de: "Pennsylvania", en: "Pennsylvania" }, umsatz: "paUmsatz", umsatzVergleich: "ab", zeitraum: "kj-vor", marktplatz: "nein", nurMarktplatz: "offen", quelle: Q.pa.url },
  { key: "sd", name: { de: "South Dakota", en: "South Dakota" }, umsatz: "sdUmsatz", umsatzVergleich: "mehr", zeitraum: "kj-beide", marktplatz: "ja", nurMarktplatz: "ja", ohneSteuerbar: true, quelle: Q.sd.url },
  { key: "tn", name: { de: "Tennessee", en: "Tennessee" }, umsatz: "tnUmsatz", umsatzVergleich: "mehr", zeitraum: "monate-12", marktplatz: "offen", nurMarktplatz: "nein", quelle: Q.tn.url },
  { key: "tx", name: { de: "Texas", en: "Texas" }, umsatz: "txUmsatz", umsatzVergleich: "ab", zeitraum: "monate-12", marktplatz: "ja", nurMarktplatz: "nein", lagerAusnahme: { nurMarktplatz: true, marktplatzLager: true }, quelle: Q.tx.url },
  { key: "va", name: { de: "Virginia", en: "Virginia" }, umsatz: "vaUmsatz", umsatzVergleich: "mehr", verkaeufe: { zahl: "vaVerkaeufe", vergleich: "ab", verknuepfung: "oder" }, zeitraum: "kj-beide", marktplatz: "nein", nurMarktplatz: "nein", quelle: Q.va.url },
  { key: "wa", name: { de: "Washington (Bundesstaat)", en: "Washington State" }, umsatz: "waUmsatz", umsatzVergleich: "mehr", zeitraum: "jahr-beide", marktplatz: "ja", nurMarktplatz: "offen", quelle: Q.wa.url },
];
const staat = (key: string): StaatRegel | undefined => STAATEN.find((s) => s.key === key);

// ── Rechnen (rein, auch einzeln geprüft) ────────────────────────────────────
const erfuellt = (wert: number, schwelle: number, v: Vergleich) => (v === "mehr" ? wert > schwelle : wert >= schwelle);
/** Ab welchem Anteil der Schwelle das Werkzeug „nahe an der Schwelle“ meldet (eigene Faustregel, keine Zahl Dritter). */
const NAH = 0.8;

export interface StaatBefund {
  /** Alle Verkäufe (eigener Shop und Marktplätze). */
  alle: { umsatz: number; verkaeufe: number };
  /** Nur die direkten Verkäufe (ohne die über Marktplätze), gerundet für die Anzeige. */
  direkt: { umsatz: number; verkaeufe: number };
  erreichtAlle: boolean;
  /** Gerechnet mit den ungerundeten direkten Verkäufen — die Rundung kippt sonst Werte an der Grenze. */
  erreichtDirekt: boolean;
  nahAlle: boolean;
  nahDirekt: boolean;
}

/** Erreicht ein Wert die Schwelle des Staats (Umsatz und, wo es sie gibt, Zahl der Verkäufe)? */
export function schwelleErreicht(key: string, umsatz: number, verkaeufe: number): boolean {
  const s = staat(key);
  if (!s) return false;
  const u = erfuellt(umsatz, Z[s.umsatz].wert, s.umsatzVergleich);
  if (!s.verkaeufe) return u;
  const v = erfuellt(verkaeufe, Z[s.verkaeufe.zahl].wert, s.verkaeufe.vergleich);
  return s.verkaeufe.verknuepfung === "und" ? u && v : u || v;
}
/** Liegt ein Wert nahe an der Schwelle (mindestens vier Fünftel), ohne sie zu erreichen? */
function nahAnSchwelle(s: StaatRegel, umsatz: number, verkaeufe: number): boolean {
  if (schwelleErreicht(s.key, umsatz, verkaeufe)) return false;
  const uNah = umsatz >= NAH * Z[s.umsatz].wert;
  if (!s.verkaeufe) return uNah;
  const vNah = verkaeufe >= NAH * Z[s.verkaeufe.zahl].wert;
  return s.verkaeufe.verknuepfung === "und" ? uNah && vNah : uNah || vNah;
}

/** Der Befund für einen Staat: Verkäufe mit und ohne Marktplatz-Anteil (ganze Prozent) und ob die Schwelle erreicht ist. */
export function pruefeStaat(key: string, umsatz: number, verkaeufe: number, anteilProzent: number): StaatBefund | null {
  const s = staat(key);
  if (!s) return null;
  // Erst malnehmen, dann teilen: so bleibt ein glatter Wert glatt (200.000 × 50 / 100 = 100.000, ohne Rundungsrest).
  const du = (umsatz * (100 - anteilProzent)) / 100;
  const dv = (verkaeufe * (100 - anteilProzent)) / 100;
  return {
    alle: { umsatz, verkaeufe },
    direkt: { umsatz: Math.round(du), verkaeufe: Math.round(dv) },
    erreichtAlle: schwelleErreicht(key, umsatz, verkaeufe),
    erreichtDirekt: schwelleErreicht(key, du, dv),
    nahAlle: nahAnSchwelle(s, umsatz, verkaeufe),
    nahDirekt: nahAnSchwelle(s, du, dv),
  };
}

// ── Die Wörter (jede Zahl aus Z) ────────────────────────────────────────────
const W = {
  de: {
    mehr: "mehr als", ab: "mindestens", oder: "oder", und: "und",
    verkauf: (n: number) => (n === 1 ? "Verkauf" : "Verkäufe"),
    zeitraum: {
      "kj-beide": "laufendes oder vorangegangenes Kalenderjahr",
      "jahr-beide": "laufendes oder vorangegangenes Jahr",
      "kj-vor": "vorangegangenes Kalenderjahr",
      "monate-12": "vorangegangene zwölf Monate",
      "quartale-4": "vorangegangene vier Steuerquartale",
    } as Record<ZeitraumArt, string>,
    marktplatz: { ja: "zählen mit", nein: "zählen nicht mit", offen: "von der Behörde nicht eindeutig geregelt" } as Record<JaNeinOffen, string>,
  },
  en: {
    mehr: "more than", ab: "at least", oder: "or", und: "and",
    verkauf: (n: number) => (n === 1 ? "sale" : "sales"),
    zeitraum: {
      "kj-beide": "current or previous calendar year",
      "jahr-beide": "current or previous year",
      "kj-vor": "previous calendar year",
      "monate-12": "previous twelve months",
      "quartale-4": "previous four sales tax quarters",
    } as Record<ZeitraumArt, string>,
    marktplatz: { ja: "count", nein: "do not count", offen: "not clearly addressed by the authority" } as Record<JaNeinOffen, string>,
  },
} as const;

/** „mehr als 100.000 $ oder mindestens 200 Verkäufe“ / “more than $100,000 or at least 200 sales”. */
export function schwelleText(s: StaatRegel, sp: WerkzeugSprache): string {
  const w = W[sp];
  const umsatz = `${w[s.umsatzVergleich]} ${usdText(Z[s.umsatz].wert, sp)}`;
  if (!s.verkaeufe) return umsatz;
  const n = Z[s.verkaeufe.zahl].wert;
  return `${umsatz} ${w[s.verkaeufe.verknuepfung]} ${w[s.verkaeufe.vergleich]} ${zahlText(n, sp)} ${w.verkauf(n)}`;
}
export const zeitraumText = (s: StaatRegel, sp: WerkzeugSprache): string => W[sp].zeitraum[s.zeitraum];
export const marktplatzText = (s: StaatRegel, sp: WerkzeugSprache): string => W[sp].marktplatz[s.marktplatz];

/** Die Staaten je Regel — für die Texte hier und auf der Seite (nie getippte Listen). */
export const NUR_MARKTPLATZ_PFLICHT = STAATEN.filter((s) => s.nurMarktplatz === "ja");
export const NUR_MARKTPLATZ_FREI = STAATEN.filter((s) => s.nurMarktplatz === "nein");
export const OHNE_STEUERBAR = STAATEN.filter((s) => s.ohneSteuerbar);
const ANZAHL = STAATEN.length;
const TX_SCHWELLE = Z.txUmsatz.wert;

type Stufe = "gruen" | "gelb" | "rot";
type Grund = "erreicht" | "lager" | "marktplatzPflicht" | "lagerAusnahme" | "nah" | "nurMarktplatzZaehlt" | "allesMarktplatz" | "haendler" | "unter";
type LagerArt = "eigen" | "marktplatz";

const listeDe = (n: string[]) => (n.length <= 1 ? n.join("") : `${n.slice(0, -1).join(", ")} und ${n[n.length - 1]}`);
const listeEn = (n: string[]) => (n.length <= 1 ? n.join("") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);
const namenDe = (l: readonly StaatRegel[]) => listeDe(l.map((s) => s.name.de));
const namenEn = (l: readonly StaatRegel[]) => listeEn(l.map((s) => s.name.en));

const T = {
  de: {
    kopf: ["Staat", "Gezählte Verkäufe", "Schwelle und Zeitraum", "Marktplatz-Verkäufe", "Einschätzung"],
    grund: {
      erreicht: "Rot: Schwelle erreicht",
      lager: "Rot: Lager im Staat",
      marktplatzPflicht: "Rot: erreicht, Registrierung auch bei reinem Marktplatz-Verkauf",
      lagerAusnahme: "Gelb: Lager, Ausnahme für Marktplatz-Verkäufe möglich",
      nah: "Gelb: nahe an der Schwelle",
      nurMarktplatzZaehlt: "Gelb: nur mit Marktplatz-Verkäufen erreicht",
      allesMarktplatz: "Gelb: erreicht, alles über Marktplätze",
      haendler: "Gelb: erreicht, nur Verkäufe an Wiederverkäufer",
      unter: "Grün: unter der Schwelle",
    } as Record<Grund, string>,
    gezaehlt: (u: string, v: string) => `${u} · ${v}`,
    mitMarktplatz: "mit Marktplatz",
    nurDirekt: "nur direkt",
    alleDirekt: (a: string, d: string) => `alle: ${a}; direkt: ${d}`,
    keineAngabe: "keine Angabe zu Verkäufen",
    zeileRot: "Rot: in der Regel registrieren",
    zeileGelb: "Gelb: genauer prüfen",
    zeileGruen: "Grün: unter der Schwelle",
    zeileMarktplatz: "Anteil über Marktplätze",
    zeileLager: "Lager in den USA",
    keiner: "in keinem Staat",
    leer: "—",
    keinMarktplatz: "keine Verkäufe über Marktplätze",
    allesMarktplatz: "alle Verkäufe",
    keinLager: "nein",
    lagerArt: { eigen: "eigenes oder gemietetes Lager", marktplatz: "Lager eines Marktplatzes" } as Record<LagerArt, string>,
    lagerIn: (orte: string, art: string) => `ja, in ${orte} (${art})`,
    einAnderer: "einem anderen Staat",
    lagerOhneStaat: "ja, kein Staat gewählt",
    liste: listeDe,
    ampelRot: (schwelle: string[], pflicht: string[], lager: string[], nurMarkt: boolean) => [
      schwelle.length ? `Nach Ihren Angaben ist die Schwelle in ${listeDe(schwelle)} erreicht.` : "",
      pflicht.length ? `${listeDe(pflicht)} ${pflicht.length === 1 ? "verlangt" : "verlangen"} die Registrierung auch, wenn alle Verkäufe über Marktplätze laufen.` : "",
      lager.length ? `In ${listeDe(lager)} liegt Ware in einem Lager; das zählt nach den Regeln vieler Staaten als physische Präsenz.` : "",
      lager.length && nurMarkt ? "Ob Sie sich in einem Staat mit Lager selbst registrieren müssen, obwohl der Marktplatz die Steuer erhebt, regelt der Staat. Stimmen Sie das mit Ihrem Steuerberater ab."
        : lager.length ? "In einem solchen Staat kann dann eine Registrierung für die Sales Tax nötig sein; den Zeitpunkt stimmen Sie mit Ihrem Steuerberater ab."
        : "Dort ist dann in der Regel eine Registrierung für die Sales Tax nötig; den Zeitpunkt stimmen Sie mit Ihrem Steuerberater ab.",
    ].filter(Boolean).join(" "),
    ampelGelb: (markt: string[], sonst: string[]) => [
      markt.length ? `Nach Ihren Angaben ist die Schwelle in ${listeDe(markt)} erreicht, aber alle Verkäufe laufen über Marktplätze. Ob Sie sich dann selbst registrieren müssen, regeln die Staaten unterschiedlich.` : "",
      sonst.length ? `${markt.length ? "Bei" : "Nach Ihren Angaben ist bei"} ${listeDe(sonst)} ${markt.length ? "ist " : ""}ein genauerer Blick nötig; die Gründe nennt die Tabelle.` : "",
    ].filter(Boolean).join(" "),
    ampelGruen: (n: number) => (n === 1 ? "Nach Ihren Angaben liegen Sie in diesem Staat unter der Schwelle." : `Nach Ihren Angaben liegen Sie in allen ${zahlText(n, "de")} Staaten unter der Schwelle.`),
    hinweisOffen: (l: string) => `${l}: Ob Verkäufe über Marktplätze für Ihre eigene Schwelle zählen, regelt die Steuerbehörde nicht eindeutig. Der Prüfer zeigt beide Lesarten; Rot gilt nur, wenn schon die direkten Verkäufe die Schwelle erreichen.`,
    hinweisNah: "Gelb „nahe an der Schwelle“ zeigt der Prüfer ab vier Fünfteln der Schwelle; das ist eine eigene Faustregel, keine Regel des Staats.",
    hinweisNurMarktplatz: `Sie verkaufen nur über Marktplätze. ${namenDe(NUR_MARKTPLATZ_FREI)} verlangen dann in der Regel keine eigene Registrierung, wenn der Marktplatz die Steuer erhebt. ${namenDe(NUR_MARKTPLATZ_PFLICHT)} verlangen sie über der Schwelle trotzdem; New Jersey auf Antrag ohne laufende Erklärungen (non-reporting), South Dakota unter Umständen ohne Erklärungen (non-filing status). Ob das auch gilt, wenn Ihre Ware in einem Lager im Staat liegt, klären Sie mit Ihrem Steuerberater.`,
    hinweisHaendler: `Sie verkaufen nur an Wiederverkäufer. Michigan nennt den reinen Großhändler: Er überschreitet die Schwelle, muss sich aber nicht registrieren, weil keiner seiner Verkäufe der Sales Tax unterliegt; die Nachweise seiner Käufer für den Wiederverkauf bewahrt er auf. ${namenDe(OHNE_STEUERBAR)} ${OHNE_STEUERBAR.length === 1 ? "verlangt" : "verlangen"} die Registrierung auch ohne steuerbare Verkäufe. Andere Staaten regeln das selbst; welche Nachweise Ihre Käufer vorlegen (resale certificate), klären Sie mit Ihrem Steuerberater.`,
    hinweisLager: "Die Schwellen gelten für Verkäufer ohne physische Präsenz im Staat. Ware in einem Lager dort zählt nach den Regeln vieler Staaten als physische Präsenz, auch in einem fremden Lager: Ohio nennt ein Lager, das der Händler oder ein anderer betreibt, New Jersey Lagerbestand unabhängig davon, wem das Lager gehört. Die Umsatzschwelle ist dann oft nicht maßgeblich; Texas wendet sie bei Ware im Lager eines Marktplatzes aber weiter an. Jeden gewählten Lager-Staat prüft der Prüfer einzeln.",
    hinweisLagerTx: `Texas macht eine Ausnahme: Liegt Ware eines Fernverkäufers nur vorübergehend im Lager eines Marktplatzes, der bestätigt hat, die Pflichten des Verkäufers zu übernehmen, braucht er unter ${usdText(TX_SCHWELLE, "de")} Umsatz keine Genehmigung; darüber muss er sich registrieren. Wer nur über Marktplätze verkauft und deren Bestätigung angenommen hat, braucht in Texas ebenfalls keine Genehmigung.`,
    hinweisLagerCa: "Kalifornien nennt einen Händler, der Lagerfläche in Kalifornien mietet und alle Verkäufe über einen Marktplatz abwickelt: Er braucht keine eigene Registrierung (Regulation 1684.5, Beispiel 7). Verkauft er daneben selbst, gilt das nicht.",
    hinweisLagerAnderer: "Ein Lager liegt in einem Staat, den dieser Prüfer nicht abfragt. Ob dort eine physische Präsenz besteht, richtet sich nach den Regeln dieses Staats.",
    hinweisLagerOhneStaat: "Sie haben ein Lager angegeben, aber keinen Staat gewählt. Wählen Sie jeden Staat, in dem Ware von Ihnen lag; dort prüft der Prüfer die physische Präsenz.",
    hinweisDoppelt: (l: string) => `Sie haben ${l} mehrfach gewählt; der Prüfer zählt die Angaben zusammen.`,
    hinweisZeitraum: "Die Staaten messen verschieden: Kalenderjahr, zwölf Monate oder vier Steuerquartale. Der Prüfer nimmt Ihre Zahlen als Jahreswert; mit dem höchsten Wert aus Vorjahr, laufendem Jahr und den letzten zwölf Monaten schätzt er vorsichtig. Die Spalte „Schwelle und Zeitraum“ nennt die Regel des Staats.",
    hinweisWaren: "Gerechnet für den Verkauf von Waren an Käufer im Staat. Manche Staaten zählen nur steuerbare Verkäufe (Florida), andere alle Verkäufe (Kalifornien, Texas); geben Sie im Zweifel alle Verkäufe an.",
    hinweisWeitere: `Weitere Staaten haben eigene Schwellen. Der Prüfer fragt nur die ${zahlText(ANZAHL, "de")} Staaten ab, deren Schwelle auf der Seite der Steuerbehörde belegt ist.`,
    hinweisZusage: "Das Ergebnis folgt Ihren Angaben und den veröffentlichten Schwellen. Maßgeblich sind die Regeln der Steuerbehörde des Staats; Registrierung und Erklärungen stimmen Sie mit Ihrem Steuerberater ab.",
    stand: (d: string) => `Stand der Schwellen: ${d}, laut den Seiten der Steuerbehörden der Staaten.`,
  },
  en: {
    kopf: ["State", "Sales counted", "Threshold and period", "Marketplace sales", "Assessment"],
    grund: {
      erreicht: "Red: threshold reached",
      lager: "Red: inventory in the state",
      marktplatzPflicht: "Red: reached, registration required even if all sales go through marketplaces",
      lagerAusnahme: "Amber: inventory, marketplace exception may apply",
      nah: "Amber: close to the threshold",
      nurMarktplatzZaehlt: "Amber: reached only with marketplace sales",
      allesMarktplatz: "Amber: reached, all through marketplaces",
      haendler: "Amber: reached, sales to resellers only",
      unter: "Green: below the threshold",
    } as Record<Grund, string>,
    gezaehlt: (u: string, v: string) => `${u} · ${v}`,
    mitMarktplatz: "including marketplaces",
    nurDirekt: "direct sales only",
    alleDirekt: (a: string, d: string) => `all: ${a}; direct: ${d}`,
    keineAngabe: "no sales figures entered",
    zeileRot: "Red: registration usually required",
    zeileGelb: "Amber: check more closely",
    zeileGruen: "Green: below the threshold",
    zeileMarktplatz: "Share through marketplaces",
    zeileLager: "Inventory in the US",
    keiner: "in no state",
    leer: "—",
    keinMarktplatz: "no sales through marketplaces",
    allesMarktplatz: "all sales",
    keinLager: "no",
    lagerArt: { eigen: "own or leased warehouse", marktplatz: "a marketplace’s warehouse" } as Record<LagerArt, string>,
    lagerIn: (orte: string, art: string) => `yes, in ${orte} (${art})`,
    einAnderer: "another state",
    lagerOhneStaat: "yes, no state selected",
    liste: listeEn,
    ampelRot: (schwelle: string[], pflicht: string[], lager: string[], nurMarkt: boolean) => [
      schwelle.length ? `Based on your details, the threshold is reached in ${listeEn(schwelle)}.` : "",
      pflicht.length ? `${listeEn(pflicht)} ${pflicht.length === 1 ? "requires" : "require"} registration even if all sales go through marketplaces.` : "",
      lager.length ? `In ${listeEn(lager)}, goods are held in a warehouse; under the rules of many states, that counts as a physical presence.` : "",
      lager.length && nurMarkt ? "Whether you need to register yourself in a state with a warehouse, even though the marketplace collects the tax, is governed by the state. Agree this with your tax adviser."
        : lager.length ? "In such a state, registration for sales tax may then be required; agree the timing with your tax adviser."
        : "Registration for sales tax is then generally required there; agree the timing with your tax adviser.",
    ].filter(Boolean).join(" "),
    ampelGelb: (markt: string[], sonst: string[]) => [
      markt.length ? `Based on your details, the threshold is reached in ${listeEn(markt)}, but all sales go through marketplaces. Whether you must then register yourself differs by state.` : "",
      sonst.length ? `${markt.length ? "A" : "Based on your details, a"} closer look is needed for ${listeEn(sonst)}; the table gives the reasons.` : "",
    ].filter(Boolean).join(" "),
    ampelGruen: (n: number) => (n === 1 ? "Based on your details, you are below the threshold in this state." : `Based on your details, you are below the threshold in all ${zahlText(n, "en")} states.`),
    hinweisOffen: (l: string) => `${l}: the tax authority does not clearly say whether marketplace sales count towards your own threshold. The checker shows both readings; red applies only if your direct sales alone reach the threshold.`,
    hinweisNah: "The checker shows amber “close to the threshold” from four fifths of the threshold; this is a rule of thumb of our own, not a state rule.",
    hinweisNurMarktplatz: `You sell only through marketplaces. ${namenEn(NUR_MARKTPLATZ_FREI)} then generally do not require a registration of your own if the marketplace collects the tax. ${namenEn(NUR_MARKTPLATZ_PFLICHT)} still require one above the threshold; New Jersey with non-reporting status on request, South Dakota possibly with non-filing status. Whether this also applies when your goods are held in a warehouse in the state is something to clarify with your tax adviser.`,
    hinweisHaendler: `You sell only to resellers. Michigan describes a pure wholesaler: it exceeds the threshold but does not have to register, because none of its sales is subject to sales tax; it keeps its buyers’ evidence of resale. ${namenEn(OHNE_STEUERBAR)} ${OHNE_STEUERBAR.length === 1 ? "requires" : "require"} registration even without taxable sales. Other states set their own rules; clarify with your tax adviser what evidence your buyers provide (resale certificate).`,
    hinweisLager: "The thresholds apply to sellers without a physical presence in the state. Under the rules of many states, goods held in a warehouse there count as a physical presence, even in a third party’s warehouse: Ohio refers to a warehouse operated by the seller or any other person, New Jersey to inventory regardless of who owns the facility. The sales threshold is then often not decisive; Texas, however, still applies it to goods held in a marketplace’s warehouse. The checker assesses each selected warehouse state separately.",
    hinweisLagerTx: `Texas makes an exception: a remote seller whose goods are only temporarily stored in a marketplace provider’s Texas facility, where the provider has certified that it will assume the seller’s duties, needs no permit below ${usdText(TX_SCHWELLE, "en")} in sales; above that, it must obtain a permit. A seller that sells only through marketplaces and has accepted their certification likewise needs no permit in Texas.`,
    hinweisLagerCa: "California describes a seller that leases warehouse space in California and makes all its sales through a marketplace: it does not need to register itself (Regulation 1684.5, Example 7). This does not apply if it also makes sales of its own.",
    hinweisLagerAnderer: "A warehouse is in a state this checker does not cover. Whether that creates a physical presence there depends on that state’s rules.",
    hinweisLagerOhneStaat: "You have entered a warehouse but selected no state. Select every state in which your goods were held; the checker then assesses the physical presence there.",
    hinweisDoppelt: (l: string) => `You selected ${l} more than once; the checker adds the figures together.`,
    hinweisZeitraum: "States measure differently: calendar year, twelve months or four sales tax quarters. The checker treats your figures as an annual value; using the highest of the previous year, the current year and the last twelve months gives a cautious estimate. The column “Threshold and period” states each state’s rule.",
    hinweisWaren: "Calculated for sales of goods to buyers in the state. Some states count only taxable sales (Florida), others all sales (California, Texas); if in doubt, enter all sales.",
    hinweisWeitere: `Other states set their own thresholds. The checker covers only the ${zahlText(ANZAHL, "en")} states whose threshold is documented on the tax authority’s website.`,
    hinweisZusage: "The result follows your details and the published thresholds. The state tax authority’s rules are what count; agree registration and returns with your tax adviser.",
    stand: (d: string) => `Thresholds as at ${d}, according to the state tax authorities’ websites.`,
  },
} as const;

// ── Rechnen ─────────────────────────────────────────────────────────────────
const SLOTS = [1, 2, 3] as const;
const RANG: Record<Stufe, number> = { rot: 3, gelb: 2, gruen: 1 };

interface Zeile { key: string; name: string; umsatz: number; verkaeufe: number; angabe: boolean; doppelt: boolean }

/** Die Einschätzung nach der Schwelle allein (ohne Lager). */
function grundSchwelle(s: StaatRegel, b: StaatBefund, anteil: number, haendler: boolean): Grund {
  const allesMarkt: Grund = s.nurMarktplatz === "ja" ? "marktplatzPflicht" : "allesMarktplatz";
  const g: Grund = s.marktplatz === "nein" ? (b.erreichtDirekt ? "erreicht" : b.nahDirekt ? "nah" : "unter")
    : s.marktplatz === "ja" ? (b.erreichtAlle ? (anteil === 100 ? allesMarkt : "erreicht") : b.nahAlle ? "nah" : "unter")
    : b.erreichtDirekt ? "erreicht" : b.erreichtAlle ? (anteil === 100 ? allesMarkt : "nurMarktplatzZaehlt") : b.nahAlle ? "nah" : "unter";
  // Nur Verkäufe an Wiederverkäufer: über der Schwelle genauer prüfen — außer der Staat verlangt die Registrierung auch ohne
  // steuerbare Verkäufe.
  return g === "erreicht" && haendler && !s.ohneSteuerbar ? "haendler" : g;
}
/** Greift trotz Lager im Staat eine Ausnahme für Marktplatz-Verkäufe? */
function lagerAusnahme(s: StaatRegel, b: StaatBefund, anteil: number, art: LagerArt): boolean {
  const a = s.lagerAusnahme;
  if (!a) return false;
  return (!!a.nurMarktplatz && anteil === 100) || (!!a.marktplatzLager && art === "marktplatz" && !b.erreichtAlle);
}

function rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp];
  const usd = (n: number) => usdText(n, sp);
  const zahl = (n: number) => zahlText(n, sp);
  const anteil = Number(e.marktplatz);
  const haendler = e["nur-haendler"] === true;
  const lager = e.lager === true;
  const gewaehlt = lager && Array.isArray(e["lager-staat"]) ? (e["lager-staat"] as string[]) : [];
  const lagerStaaten = STAATEN.filter((s) => gewaehlt.includes(s.key));
  const lagerAnderer = gewaehlt.includes("anderer");
  const lagerArt: LagerArt = e["lager-art"] === "marktplatz" ? "marktplatz" : "eigen";

  // Die gewählten Staaten in der Reihenfolge der Felder; derselbe Staat mehrfach wird zusammengezählt.
  const zeilen: Zeile[] = [];
  for (const i of SLOTS) {
    const s = staat(String(e[`staat-${i}`]));
    if (!s) continue;
    const umsatz = Number(e[`umsatz-${i}`]);
    const verkaeufe = Number(e[`verkaeufe-${i}`]);
    const da = zeilen.find((z) => z.key === s.key);
    if (da) { da.umsatz += umsatz; da.verkaeufe += verkaeufe; da.doppelt = true; continue; }
    zeilen.push({ key: s.key, name: s.name[sp], umsatz, verkaeufe, angabe: true, doppelt: false });
  }
  // Ein Lager in einem Staat, der nicht gewählt ist, bekommt eine eigene Zeile (ohne Zahlen).
  for (const ls of lagerStaaten) if (!zeilen.some((z) => z.key === ls.key)) zeilen.push({ key: ls.key, name: ls.name[sp], umsatz: 0, verkaeufe: 0, angabe: false, doppelt: false });

  const offen: string[] = [];
  const bewertet = zeilen.map((z) => {
    const s = staat(z.key)!;
    const b = pruefeStaat(z.key, z.umsatz, z.verkaeufe, anteil)!;
    const imLager = lagerStaaten.some((ls) => ls.key === z.key);
    const grund: Grund = imLager ? (lagerAusnahme(s, b, anteil, lagerArt) ? "lagerAusnahme" : "lager") : grundSchwelle(s, b, anteil, haendler);
    if (s.marktplatz === "offen" && z.angabe && anteil > 0 && !imLager) offen.push(z.name);
    const stufe: Stufe = grund === "erreicht" || grund === "lager" || grund === "marktplatzPflicht" ? "rot" : grund === "unter" ? "gruen" : "gelb";
    const paar = (u: number, v: number) => t.gezaehlt(usd(u), `${zahl(v)} ${W[sp].verkauf(v)}`);
    const gezaehlt = !z.angabe ? t.keineAngabe
      : anteil === 0 ? paar(z.umsatz, z.verkaeufe)
      : s.marktplatz === "ja" ? `${paar(z.umsatz, z.verkaeufe)} (${t.mitMarktplatz})`
      : s.marktplatz === "nein" ? `${paar(b.direkt.umsatz, b.direkt.verkaeufe)} (${t.nurDirekt})`
      : t.alleDirekt(paar(z.umsatz, z.verkaeufe), paar(b.direkt.umsatz, b.direkt.verkaeufe));
    return {
      key: z.key, name: z.name, doppelt: z.doppelt, stufe, grund,
      zelle: [z.name, gezaehlt, `${schwelleText(s, sp)} · ${zeitraumText(s, sp)}`, marktplatzText(s, sp), t.grund[grund]],
    };
  });

  const namen = (f: (x: (typeof bewertet)[number]) => boolean) => bewertet.filter(f).map((x) => x.name);
  const rot = namen((x) => x.stufe === "rot");
  const gelb = namen((x) => x.stufe === "gelb");
  const gruen = namen((x) => x.stufe === "gruen");
  const rotSchwelle = namen((x) => x.grund === "erreicht" || x.grund === "marktplatzPflicht");
  const pflicht = namen((x) => x.grund === "marktplatzPflicht");
  const rotLager = namen((x) => x.grund === "lager");
  const gelbMarkt = namen((x) => x.grund === "allesMarktplatz");
  const gelbSonst = namen((x) => x.stufe === "gelb" && x.grund !== "allesMarktplatz");
  const ampel: WerkzeugErgebnis["ampel"] = rot.length ? { stufe: "rot", text: t.ampelRot(rotSchwelle, pflicht, rotLager, anteil === 100) }
    : gelb.length ? { stufe: "gelb", text: t.ampelGelb(gelbMarkt, gelbSonst) }
    : { stufe: "gruen", text: t.ampelGruen(bewertet.length) };
  const hoechste = bewertet.reduce((m, x) => Math.max(m, RANG[x.stufe]), 0);
  const hervor = bewertet.findIndex((x) => RANG[x.stufe] === hoechste);
  const doppelt = bewertet.filter((x) => x.doppelt).map((x) => x.name);
  const lagerZeile = (k: string) => bewertet.some((x) => x.key === k && (x.grund === "lager" || x.grund === "lagerAusnahme"));
  const orte = [...lagerStaaten.map((s) => s.name[sp]), ...(lagerAnderer ? [t.einAnderer] : [])];

  return {
    ampel,
    zeilen: [
      { label: t.zeileRot, wert: rot.length ? t.liste(rot) : t.keiner },
      { label: t.zeileGelb, wert: gelb.length ? t.liste(gelb) : t.leer },
      { label: t.zeileGruen, wert: gruen.length ? t.liste(gruen) : t.leer },
      { label: t.zeileMarktplatz, wert: anteil === 0 ? t.keinMarktplatz : anteil === 100 ? t.allesMarktplatz : prozentText(anteil, sp) },
      { label: t.zeileLager, wert: !lager ? t.keinLager : orte.length ? t.lagerIn(t.liste(orte), t.lagerArt[lagerArt]) : t.lagerOhneStaat },
    ],
    tabelle: { kopf: [...t.kopf], zeilen: bewertet.map((x) => x.zelle), ...(hervor >= 0 ? { hervor } : {}) },
    hinweise: [
      ...(offen.length ? [t.hinweisOffen(t.liste(offen))] : []),
      ...(bewertet.some((x) => x.grund === "nah") ? [t.hinweisNah] : []),
      ...(anteil === 100 ? [t.hinweisNurMarktplatz] : []),
      ...(haendler ? [t.hinweisHaendler] : []),
      ...(lagerStaaten.length ? [t.hinweisLager] : []),
      ...(lagerZeile("tx") ? [t.hinweisLagerTx] : []),
      ...(lagerZeile("ca") ? [t.hinweisLagerCa] : []),
      ...(lagerAnderer ? [t.hinweisLagerAnderer] : []),
      ...(lager && !orte.length ? [t.hinweisLagerOhneStaat] : []),
      ...(doppelt.length ? [t.hinweisDoppelt(t.liste(doppelt))] : []),
      t.hinweisZeitraum,
      t.hinweisWaren,
      t.hinweisWeitere,
      t.hinweisZusage,
      t.stand(datumText(STAND, sp)),
    ],
  };
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
const KEYS = STAATEN.map((s) => s.key);
const optionenStaaten = STAATEN.map((s) => ({ key: s.key, label: { de: s.name.de, en: s.name.en } }));
const KEINER = { key: "keiner", label: { de: "Kein weiterer Staat", en: "No further state" } };
const ANDERER = { key: "anderer", label: { de: "Ein anderer Staat", en: "Another state" } };

const umsatzFeld = (i: 1 | 2 | 3) => ({
  key: `umsatz-${i}`, typ: "zahl" as const, min: 0, max: 100_000_000, schritt: 1, waehrung: "USD" as const,
  ...(i > 1 ? { zeigeWenn: { feld: `staat-${i}`, ist: KEYS } } : {}),
  label: { de: `Umsatz in Staat ${i} im Jahr`, en: `Annual sales into state ${i}` },
  hilfe: {
    de: "Brutto in US-Dollar über alle Kanäle, auch Verkäufe ohne Steuer. Nehmen Sie den höchsten Wert aus Vorjahr, laufendem Jahr und den letzten zwölf Monaten; so schätzt der Prüfer vorsichtig. Einen Marktplatz-Anteil zieht er ab, wo der Staat es so regelt.",
    en: "Gross, in US dollars, across all channels, including sales on which no tax is due. Enter the highest of the previous year, the current year and the last twelve months, so that the checker estimates cautiously. Where a state’s rules exclude marketplace sales, it deducts your marketplace share.",
  },
});
const verkaeufeFeld = (i: 1 | 2 | 3) => ({
  key: `verkaeufe-${i}`, typ: "zahl" as const, min: 0, max: 10_000_000, schritt: 1, einheit: { de: "Verkäufe", en: "sales" },
  ...(i > 1 ? { zeigeWenn: { feld: `staat-${i}`, ist: KEYS } } : {}),
  label: { de: `Zahl der Verkäufe in Staat ${i} im Jahr`, en: `Annual number of sales into state ${i}` },
  hilfe: {
    de: "Jeder Verkaufsvorgang zählt einmal, auch mit mehreren Artikeln (so erklärt es Michigan); auch hier der höchste Wert aus denselben Zeiträumen. Wichtig für Staaten mit einer Grenze nach Zahl der Verkäufe.",
    en: "Each sale counts once, even with several items (as Michigan explains); again, enter the highest figure for the same periods. This matters for states with a test based on the number of sales.",
  },
});

export const WERKZEUG = definiereWerkzeug({
  key: "sales-tax-nexus",
  felder: [
    { key: "staat-1", typ: "auswahl", optionen: optionenStaaten,
      label: { de: "Staat 1", en: "State 1" },
      hilfe: { de: `Ein Bundesstaat, in den Sie liefern. Zur Wahl stehen ${zahlText(ANZAHL, "de")} Staaten mit amtlich belegter Schwelle.`, en: `A state you deliver to. The list covers ${zahlText(ANZAHL, "en")} states with an officially documented threshold.` } },
    umsatzFeld(1),
    verkaeufeFeld(1),
    { key: "staat-2", typ: "auswahl", optionen: [KEINER, ...optionenStaaten],
      label: { de: "Staat 2 (optional)", en: "State 2 (optional)" } },
    umsatzFeld(2),
    verkaeufeFeld(2),
    { key: "staat-3", typ: "auswahl", optionen: [KEINER, ...optionenStaaten],
      label: { de: "Staat 3 (optional)", en: "State 3 (optional)" } },
    umsatzFeld(3),
    verkaeufeFeld(3),
    { key: "marktplatz", typ: "zahl", min: 0, max: 100, schritt: 1, einheit: { de: "%", en: "%" },
      label: { de: "Anteil über Marktplätze", en: "Share through marketplaces" },
      hilfe: { de: "Anteil Ihrer Verkäufe, für die ein Marktplatz wie Amazon die Sales Tax erhebt und abführt. Gilt für alle gewählten Staaten.", en: "The share of your sales for which a marketplace such as Amazon collects and remits the sales tax. Applies to all selected states." } },
    { key: "nur-haendler", typ: "ja-nein",
      label: { de: "Nur Verkäufe an Wiederverkäufer (keine Endkunden)", en: "Sales to resellers only (no end customers)" },
      hilfe: { de: "Etwa als Hersteller oder Großhändler, der an Händler in den USA liefert, die weiterverkaufen.", en: "For example, as a manufacturer or wholesaler supplying US businesses that resell the goods." } },
    { key: "lager", typ: "ja-nein",
      label: { de: "Ware in einem Lager in den USA", en: "Goods held in a warehouse in the US" },
      hilfe: { de: "Auch Ware im Lager eines Marktplatzes oder Dienstleisters (Fulfillment), nicht nur ein eigenes Lager.", en: "Including goods in a marketplace’s or service provider’s warehouse (fulfilment), not only your own." } },
    { key: "lager-staat", typ: "mehrfach", optionen: [...optionenStaaten, ANDERER], zeigeWenn: { feld: "lager", ist: [true] },
      label: { de: "Staaten mit Lager (auch Fulfillment-Lager)", en: "States with a warehouse (including fulfilment centres)" },
      hilfe: { de: "Wählen Sie jeden Staat, in dem im letzten Jahr Ware von Ihnen lag; der Prüfer prüft jeden einzeln.", en: "Select every state in which your goods were held during the last year; the checker assesses each one separately." } },
    { key: "lager-art", typ: "auswahl", zeigeWenn: { feld: "lager", ist: [true] },
      optionen: [
        { key: "eigen", label: { de: "Eigenes oder gemietetes Lager", en: "Own or leased warehouse" } },
        { key: "marktplatz", label: { de: "Lager eines Marktplatzes (Fulfillment, z. B. FBA)", en: "A marketplace’s warehouse (fulfilment, e.g. FBA)" } },
      ],
      label: { de: "Art des Lagers", en: "Type of warehouse" },
      hilfe: { de: "Gilt für alle gewählten Lager-Staaten.", en: "Applies to all selected warehouse states." } },
  ],
  // Das Beispiel, das Google liest: ein Onlinehändler mit drei Staaten — Grün (Kalifornien), Rot (Florida, ohne
  // Marktplatz-Anteil über der Schwelle), Gelb (Michigan, nur mit Marktplatz-Verkäufen über 200 Verkäufe).
  vorgabe: {
    "staat-1": "ca", "umsatz-1": 240_000, "verkaeufe-1": 1_900,
    "staat-2": "fl", "umsatz-2": 150_000, "verkaeufe-2": 1_100,
    "staat-3": "mi", "umsatz-3": 60_000, "verkaeufe-3": 210,
    marktplatz: 30, "nur-haendler": false, lager: false, "lager-staat": [], "lager-art": "eigen",
  },
  // Zusammen erreichen Vorgabe und Beispiele jeden Textzweig von rechne: jeden Staat in jedem Feld und als Lager, jede
  // Ampelfarbe, jeden Grund, „kein weiterer Staat“, Lager im gewählten, im nicht gewählten, in mehreren und in einem
  // anderen Staat, ohne Staat, beide Arten des Lagers, nur Wiederverkäufer, doppelte Staaten, ohne und nur mit
  // Marktplatz, Grenzwerte und fremde Eingaben.
  beispiele: [
    // Jeder Staat einmal in jedem Feld (18 Fälle, Zahlen und Anteile wechseln). Das Lager liegt bei geradem i in einem
    // nicht gewählten Staat (eigene Zeile), bei ungeradem i im zweiten gewählten Staat — so steht jeder Staat einmal als Lager.
    ...KEYS.map((k, i) => ({
      "staat-1": k, "umsatz-1": 40_000 + i * 35_000, "verkaeufe-1": 60 + i * 20,
      "staat-2": KEYS[(i + 6) % KEYS.length], "umsatz-2": 90_000 + i * 10_000, "verkaeufe-2": 150 + i * 5,
      "staat-3": KEYS[(i + 12) % KEYS.length], "umsatz-3": 20_000 + i * 30_000, "verkaeufe-3": 30 + i * 12,
      marktplatz: (i * 13) % 101, "nur-haendler": i % 4 === 1, lager: true,
      "lager-staat": [KEYS[(i + (i % 2 ? 6 : 4)) % KEYS.length]], "lager-art": i % 3 === 0 ? "marktplatz" : "eigen",
    })),
    // Nur ein Staat, alles grün, ohne Marktplatz.
    { "staat-1": "tx", "umsatz-1": 120_000, "verkaeufe-1": 900, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 0, lager: false },
    // New York: mehr als 500.000 $, aber genau 100 Verkäufe → nicht erreicht, nahe; dazu Texas genau an der Schwelle (mindestens) → Rot ohne Lager.
    { "staat-1": "ny", "umsatz-1": 600_000, "verkaeufe-1": 100, "staat-2": "tx", "umsatz-2": 500_000, "verkaeufe-2": 300, "staat-3": "keiner", marktplatz: 0, lager: false },
    // Nur über Marktplätze: Kalifornien erreicht (zählt mit) → gelb; Massachusetts zählt nicht mit → grün; Ohio zählt mit → gelb.
    { "staat-1": "ca", "umsatz-1": 700_000, "verkaeufe-1": 5_000, "staat-2": "ma", "umsatz-2": 300_000, "verkaeufe-2": 2_000, "staat-3": "oh", "umsatz-3": 150_000, "verkaeufe-3": 900, marktplatz: 100, lager: false },
    // Nur über Marktplätze, gelb aus zwei Gründen: Kalifornien erreicht, Colorado nahe.
    { "staat-1": "ca", "umsatz-1": 700_000, "verkaeufe-1": 5_000, "staat-2": "co", "umsatz-2": 90_000, "verkaeufe-2": 400, "staat-3": "ma", "umsatz-3": 300_000, "verkaeufe-3": 2_000, marktplatz: 100, lager: false },
    // Nur über Marktplätze über der Schwelle: New Jersey und South Dakota verlangen die Registrierung trotzdem → rot; Michigan nicht → gelb.
    { "staat-1": "nj", "umsatz-1": 150_000, "verkaeufe-1": 300, "staat-2": "sd", "umsatz-2": 150_000, "verkaeufe-2": 300, "staat-3": "mi", "umsatz-3": 150_000, "verkaeufe-3": 300, marktplatz: 100, lager: false },
    // Texas, Ware im Lager eines Marktplatzes, unter 500.000 $ und nur über Marktplätze → gelb (Ausnahme).
    { "staat-1": "tx", "umsatz-1": 200_000, "verkaeufe-1": 100, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 100, lager: true, "lager-staat": ["tx"], "lager-art": "marktplatz" },
    // Kalifornien, gemietetes Lager, nur über Marktplätze → gelb (Regulation 1684.5, Beispiel 7).
    { "staat-1": "ca", "umsatz-1": 100_000, "verkaeufe-1": 800, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 100, lager: true, "lager-staat": ["ca"], "lager-art": "eigen" },
    // Drei Lager-Staaten (Fulfillment): Texas unter der Schwelle → gelb, Kalifornien und New Jersey mit eigenen Verkäufen → rot.
    { "staat-1": "ca", "umsatz-1": 300_000, "verkaeufe-1": 2_500, "staat-2": "tx", "umsatz-2": 250_000, "verkaeufe-2": 2_000, "staat-3": "keiner", marktplatz: 40, lager: true, "lager-staat": ["tx", "ca", "nj"], "lager-art": "marktplatz" },
    // Lager in Texas über der Schwelle, im Lager eines Marktplatzes → rot.
    { "staat-1": "tx", "umsatz-1": 600_000, "verkaeufe-1": 4_000, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 50, lager: true, "lager-staat": ["tx"], "lager-art": "marktplatz" },
    // Michigan, Lager im Staat, nur über Marktplätze → rot mit dem Satz zur eigenen Registrierung.
    { "staat-1": "mi", "umsatz-1": 150_000, "verkaeufe-1": 500, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 100, lager: true, "lager-staat": ["mi"], "lager-art": "eigen" },
    // Nur Wiederverkäufer: Michigan über der Schwelle → gelb; Indiana verlangt die Registrierung auch ohne steuerbare Verkäufe → rot.
    { "staat-1": "mi", "umsatz-1": 150_000, "verkaeufe-1": 120, "staat-2": "in", "umsatz-2": 150_000, "verkaeufe-2": 120, "staat-3": "keiner", marktplatz: 0, "nur-haendler": true, lager: false },
    // Nur Wiederverkäufer, nur gelb.
    { "staat-1": "ga", "umsatz-1": 250_000, "verkaeufe-1": 90, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 0, "nur-haendler": true, lager: false },
    // Lager in einem Staat, der nicht gewählt ist (eigene Zeile), Staat 3 „kein weiterer“.
    { "staat-1": "ga", "umsatz-1": 30_000, "verkaeufe-1": 80, "staat-2": "nj", "umsatz-2": 20_000, "verkaeufe-2": 60, "staat-3": "keiner", marktplatz: 10, lager: true, "lager-staat": ["pa"], "lager-art": "eigen" },
    // Lager in einem anderen Staat, den der Prüfer nicht kennt, und in Ohio.
    { "staat-1": "wa", "umsatz-1": 85_000, "verkaeufe-1": 400, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 20, lager: true, "lager-staat": ["anderer", "oh"], "lager-art": "eigen" },
    // Nur in einem anderen Staat → kein rotes Lager; Washington nahe → gelb.
    { "staat-1": "wa", "umsatz-1": 85_000, "verkaeufe-1": 400, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 20, lager: true, "lager-staat": ["anderer"], "lager-art": "marktplatz" },
    // Lager ja, aber kein Staat gewählt.
    { "staat-1": "nc", "umsatz-1": 50_000, "verkaeufe-1": 300, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 0, lager: true, "lager-staat": [], "lager-art": "eigen" },
    // Derselbe Staat dreimal (widersprüchlich) → zusammengezählt und über der Schwelle.
    { "staat-1": "il", "umsatz-1": 60_000, "verkaeufe-1": 300, "staat-2": "il", "umsatz-2": 45_000, "verkaeufe-2": 200, "staat-3": "il", "umsatz-3": 1, "verkaeufe-3": 1, marktplatz: 0, lager: false },
    // Gelb nahe an der Schwelle, ohne Rot.
    { "staat-1": "pa", "umsatz-1": 90_000, "verkaeufe-1": 700, "staat-2": "va", "umsatz-2": 40_000, "verkaeufe-2": 170, "staat-3": "keiner", marktplatz: 0, lager: false },
    // Höchstwerte.
    { "staat-1": "sd", "umsatz-1": 100_000_000, "verkaeufe-1": 10_000_000, "staat-2": "co", "umsatz-2": 100_000_000, "verkaeufe-2": 10_000_000, "staat-3": "tn", "umsatz-3": 100_000_000, "verkaeufe-3": 10_000_000, marktplatz: 100, "nur-haendler": true, lager: true, "lager-staat": ["sd"], "lager-art": "marktplatz" },
    // Null überall.
    { "staat-1": "nc", "umsatz-1": 0, "verkaeufe-1": 0, "staat-2": "in", "umsatz-2": 0, "verkaeufe-2": 0, "staat-3": "fl", "umsatz-3": 0, "verkaeufe-3": 0, marktplatz: 0, lager: false },
    // Fremde Eingabe: alles außerhalb der Grenzen oder unbekannt → gesäubert.
    { "staat-1": "zz", "umsatz-1": -5, "verkaeufe-1": "viele", "staat-2": 7, "staat-3": false, marktplatz: 250, "nur-haendler": "ja", lager: "ja", "lager-staat": "nirgends", "lager-art": 3 },
  ],
  rechne,
  zahlen: Z,
  quellen: [Q.ca, Q.caReg, Q.co, Q.fl, Q.ga, Q.il, Q.ilPio, Q.in, Q.ma, Q.mi, Q.nj, Q.njFaq, Q.ny, Q.nc, Q.oh, Q.ohAlert, Q.pa, Q.sd, Q.tn, Q.tx, Q.va, Q.wa],
  // Amtliche Rechenbeispiele der Behörden und die Grenzen — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    {
      name: "CDTFA Regulation 1684.5, Beispiel 6: 200.000 $ Marktplatz + 299.500 $ direkt = 499.500 $ → unter der Schwelle; ein Verkauf über 900 $ mehr → darüber",
      pruefe: () => {
        const vor = pruefeStaat("ca", 499_500, 0, 40)!; const nach = pruefeStaat("ca", 500_400, 0, 40)!;
        return !vor.erreichtAlle && nach.erreichtAlle ? null : `vorher ${vor.erreichtAlle}, nachher ${nach.erreichtAlle}`;
      },
    },
    {
      name: "CDTFA Regulation 1684.5, Beispiel 7: gemietetes Lager in Kalifornien, alle Verkäufe über einen Marktplatz → keine eigene Registrierung (nicht rot)",
      pruefe: () => {
        const r = WERKZEUG.rechne({ "staat-1": "ca", "umsatz-1": 100_000, "verkaeufe-1": 10, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 100, lager: true, "lager-staat": ["ca"], "lager-art": "eigen" }, "de");
        return r.ampel?.stufe === "gelb" ? null : `Stufe ${r.ampel?.stufe}`;
      },
    },
    {
      name: "Texas Comptroller FAQ: 300.000 $ Website + 300.000 $ Marktplätze = 600.000 $ → nicht im safe harbor; unter 500.000 $ → im safe harbor",
      pruefe: () => (schwelleErreicht("tx", 600_000, 0) && !schwelleErreicht("tx", 499_999, 0) && schwelleErreicht("tx", 500_000, 0) ? null : "Texas falsch"),
    },
    {
      name: "Texas Comptroller FAQ: Ware im Lager eines Marktplatzes, 200.000 $ → keine Genehmigung (gelb); 600.000 $ → Genehmigung (rot)",
      pruefe: () => {
        const e = (u: number) => ({ "staat-1": "tx", "umsatz-1": u, "verkaeufe-1": 10, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 50, lager: true, "lager-staat": ["tx"], "lager-art": "marktplatz" });
        const unter = WERKZEUG.rechne(e(200_000), "de").ampel?.stufe; const ueber = WERKZEUG.rechne(e(600_000), "de").ampel?.stufe;
        return unter === "gelb" && ueber === "rot" ? null : `unter ${unter}, über ${ueber}`;
      },
    },
    {
      name: "Michigan Treasury FAQ: 100.001 $ im Kalenderjahr → Schwelle überschritten; 100.000 $ und 199 Verkäufe → nicht; 200 Verkäufe → überschritten",
      pruefe: () => (schwelleErreicht("mi", 100_001, 0) && !schwelleErreicht("mi", 100_000, 199) && schwelleErreicht("mi", 0, 200) ? null : "Michigan falsch"),
    },
    {
      name: "Michigan Treasury FAQ (reiner Großhändler: keine Registrierung) und Indiana DOR FAQ (Registrierung auch ohne steuerbare Verkäufe): 150.000 $ nur an Wiederverkäufer → Michigan gelb, Indiana rot",
      pruefe: () => {
        const r = WERKZEUG.rechne({ "staat-1": "mi", "umsatz-1": 150_000, "verkaeufe-1": 10, "staat-2": "in", "umsatz-2": 150_000, "verkaeufe-2": 10, "staat-3": "keiner", marktplatz: 0, "nur-haendler": true, lager: false }, "de");
        const st = r.tabelle?.zeilen.map((z) => z[4].split(":")[0]).join(",");
        return st === "Gelb,Rot" ? null : st ?? "keine Tabelle";
      },
    },
    {
      name: "New York DTF: mehr als 500.000 $ UND mehr als 100 Verkäufe — 600.000 $ mit 100 Verkäufen → nicht, mit 101 → erreicht",
      pruefe: () => (!schwelleErreicht("ny", 600_000, 100) && schwelleErreicht("ny", 600_000, 101) && !schwelleErreicht("ny", 500_000, 5_000) ? null : "New York falsch"),
    },
    {
      name: "New Jersey Division of Taxation: nur über Marktplätze und über der Schwelle → Registrierung (rot, nicht „keine Schwelle erreicht“)",
      pruefe: () => {
        const r = WERKZEUG.rechne({ "staat-1": "nj", "umsatz-1": 150_000, "verkaeufe-1": 300, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 100, lager: false }, "de");
        return r.ampel?.stufe === "rot" && !/keine Schwelle/.test(r.ampel.text) ? null : `${r.ampel?.stufe}: ${r.ampel?.text}`;
      },
    },
    {
      name: "South Dakota DOR: mehr als 100.000 $ Bruttoumsatz einschließlich Marktplatz-Verkäufen → Registrierung, auch nur über Marktplätze",
      pruefe: () => (pruefeStaat("sd", 150_000, 0, 100)!.erreichtAlle && WERKZEUG.rechne({ "staat-1": "sd", "umsatz-1": 150_000, "verkaeufe-1": 10, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 100, lager: false }, "de").ampel?.stufe === "rot" ? null : "South Dakota falsch"),
    },
    {
      name: "Massachusetts DOR FAQ: nur direkte Verkäufe zählen — 150.000 $ mit der Hälfte über Marktplätze → 75.000 $, unter der Schwelle",
      pruefe: () => {
        const r = WERKZEUG.rechne({ "staat-1": "ma", "umsatz-1": 150_000, "verkaeufe-1": 10, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 50, lager: false }, "de");
        return r.ampel?.stufe === "gruen" && pruefeStaat("ma", 150_000, 10, 50)!.direkt.umsatz === 75_000 ? null : `Stufe ${r.ampel?.stufe}`;
      },
    },
    {
      name: "Illinois PIO-104: Marktplatz-Verkäufe zählen nicht mit — 150.000 $ mit der Hälfte über Marktplätze → grün; 199.999 $ mit der Hälfte → 99.999,50 $ direkt, nicht erreicht",
      pruefe: () => {
        const r = WERKZEUG.rechne({ "staat-1": "il", "umsatz-1": 150_000, "verkaeufe-1": 10, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 50, lager: false }, "de");
        return r.ampel?.stufe === "gruen" && !pruefeStaat("il", 199_999, 0, 50)!.erreichtDirekt && pruefeStaat("il", 200_000, 0, 50)!.erreichtDirekt ? null : `Stufe ${r.ampel?.stufe}`;
      },
    },
    {
      name: "Ohio Tax Alert 2019: alle Verkäufe zusammen, auch über Marktplätze — 110.000 $ mit 30 % über Marktplätze → erreicht (rot)",
      pruefe: () => (WERKZEUG.rechne({ "staat-1": "oh", "umsatz-1": 110_000, "verkaeufe-1": 10, "staat-2": "keiner", "staat-3": "keiner", marktplatz: 30, lager: false }, "de").ampel?.stufe === "rot" ? null : "Ohio falsch"),
    },
    {
      name: "Florida DOR TIP 21A01-03: Marktplatz-Verkäufe bleiben außen vor — 200.000 $ mit 60 % über Marktplätze → 80.000 $; Schwelle mehr als 100.000 $",
      pruefe: () => (!pruefeStaat("fl", 200_000, 0, 60)!.erreichtDirekt && !schwelleErreicht("fl", 100_000, 0) && schwelleErreicht("fl", 100_001, 0) ? null : "Florida falsch"),
    },
    {
      name: "Illinois (100.000 $ oder mehr), Pennsylvania (at least) und Colorado (befreit nur unter 100.000 $): genau 100.000 $ → erreicht; Illinois ohne Grenze nach Zahl der Verkäufe",
      pruefe: () => (schwelleErreicht("il", 100_000, 0) && schwelleErreicht("pa", 100_000, 0) && schwelleErreicht("co", 100_000, 0) && !schwelleErreicht("co", 99_999, 0) && !schwelleErreicht("il", 99_999, 100_000) ? null : "Illinois/Pennsylvania/Colorado falsch"),
    },
    {
      name: "Vorgabe: Kalifornien grün, Florida rot (105.000 $ direkt), Michigan gelb (210 Verkäufe nur mit Marktplatz)",
      pruefe: () => {
        const r = WERKZEUG.rechne(WERKZEUG.vorgabe, "de");
        const st = r.tabelle?.zeilen.map((z) => z[4].split(":")[0]).join(",");
        return r.ampel?.stufe === "rot" && st === "Grün,Rot,Gelb" ? null : `${r.ampel?.stufe} ${st}`;
      },
    },
  ],
});
