// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KORB A, TEIL 2: FESTE ANKERTEXTE, GRÜNDER-KARTE, NEUE QUELLEN (25.11.2026, E-530)
//
// Gesamtprüfung fiaon.com (06_Marketing/E-530…/GESAMTPRUEFUNG_2026-11-25.md, Korb A):
// · A5 — eigene Seiten-Konkurrenz auflösen: Je Suchwort EINE Zielseite. Die Seiten daneben verlinken sie mit einem
//   FESTEN Ankertext (immer derselbe Wortlaut), damit Google erkennt, welche Seite gemeint ist:
//   „US-Steuernummer“ → /business/wissen/us-steuernummer, „Firma in den USA gründen“ (seit E-700) → /business/us-firmengruendung,
//   „Markteintritt USA“ → Recht (markteintritt-usa) und Kosten (markteintritt-usa-kosten) verlinken einander.
//   Gebaut als Baustein „verzeichnis“ mit einem Eintrag: Browser (global-seite.tsx), Vorab-HTML (blockAlsText → Link)
//   und Prüfstand lesen denselben Wortlaut — ohne Änderung an der Vorlage.
// · A3 Teil 3 — der Name des Gründers verlinkt auf seine Personenseite (/justin-schwarzott): eine Karte im Baustein
//   „karten“ mit dem Namen als Titel und der Zeile aus GRUENDER_KOPF (h1b) als Text — kein neuer Satz, eine Quelle.
// · A11 — amtliche Quellen für Register-Seiten ohne Quellen. Jede Adresse unten selbst abgerufen am 25.11.2026
//   (Antwort 200 und Inhalt gelesen; eCFR über die amtliche Schnittstelle api/versioner): Delaware Code, Title 6,
//   Chapter 18, Subchapter II (§ 18-201: das Certificate of Formation nennt Name und Anschrift des Registered Agent), IRS FIRPTA
//   Withholding (zuletzt geändert 21.07.2026), Florida Department of Revenue Corporate Income Tax (eine LLC, die einer
//   Corporation gehört: die Corporation gibt Form F-1120 ab), § 12 AO (Betriebsstätte), IRS Transfer pricing (Section
//   482, Fremdvergleich; zuletzt geändert 27.02.2026), Abkommen Deutschland–USA im Wortlaut der IRS (Art. 5 Permanent
//   Establishment, Art. 7 Business Profits, Art. 9 Associated Enterprises), IRS Instructions for Form W-9 und W-8BEN-E,
//   IRS LLC, Supreme Court South Dakota v. Wayfair, CBP ESTA, DHS Visa Waiver Program, 9 FAM 402.2, § 10 AO (Geschäftsleitung).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock, GlobalQuelle } from "./typen";
import { FIAON_FIRMA as F } from "../fiaon-firma";
import { GRUENDER_KOPF, GRUENDER_PFAD } from "../fiaon-gruender";

type Sp = "de" | "en";

/** Die Zielseiten mit ihrem festen Ankertext — deutsch und englisch. */
export const ANKER = {
  /**
   * Die Leistung „US-Firmengründung“ — Ziel von /business/ablauf, /fragen, /vergleich und llc-gruenden.
   * E-700 (01.01.2027): Der feste Ankertext ist das Hauptsuchwort der Zielseite („Firma in den USA gründen“; vorher „US-Firmengründung
   * in einem Mandat“). Derselbe Wortlaut wird im Fließtext verlinkt (shared/fiaon-global-begriffe.ts) — ein Suchwort, eine Seite.
   */
  leistung: {
    de: { pfad: "/business/us-firmengruendung", tag: "Leistung", titel: "Firma in den USA gründen" },
    en: { pfad: "/en/business/us-company-formation", tag: "Service", titel: "Set up a company in the USA" },
  },
  /** Die eine Seite für „US-Steuernummer / TIN“ — Ziel von ein-itin, ein-beantragen und itin-beantragen. */
  steuernummer: {
    de: { pfad: "/business/wissen/us-steuernummer", tag: "Überblick", titel: "Welche US-Steuernummer brauchen Sie — EIN, ITIN oder SSN?" },
    en: { pfad: "/en/business/knowledge/us-tax-id-number", tag: "Overview", titel: "Which US tax ID do you need — EIN, ITIN or SSN?" },
  },
  /** Markteintritt USA: Recht und Anforderungen. */
  markteintrittRecht: {
    de: { pfad: "/business/wissen/markteintritt-usa", tag: "Recht", titel: "Markteintritt USA: die rechtlichen Anforderungen" },
    en: { pfad: "/en/business/knowledge/us-market-entry", tag: "Legal", titel: "US market entry: the legal requirements" },
  },
  /** Markteintritt USA: Kosten und Kapitalbedarf. */
  markteintrittKosten: {
    de: { pfad: "/business/wissen/markteintritt-usa-kosten", tag: "Kosten", titel: "Markteintritt USA: Kosten und Kapitalbedarf berechnen" },
    en: { pfad: "/en/business/knowledge/us-market-entry-costs", tag: "Costs", titel: "US market entry: calculate costs and capital requirement" },
  },
} as const;

export type AnkerZiel = keyof typeof ANKER;

/** Überschrift und Einleitung der Verweis-Bausteine (wenig Text: eine Zeile, dann der Link). */
export const VERWEIS_WORTE = {
  leistung: {
    de: { h2: "Die Leistung dazu", lead: "Gründung, Unterlagen und Steuernummern übernehmen wir in einem Mandat." },
    en: { h2: "The service behind it", lead: "We handle formation, documents and tax IDs under one engagement." },
  },
  steuernummer: {
    de: { h2: "Die passende Nummer finden", lead: "Sie sind nicht sicher, welche Nummer Sie brauchen?" },
    en: { h2: "Finding the right number", lead: "Not sure which number you need?" },
  },
  markteintrittRecht: {
    de: { h2: "Die Regeln dazu", lead: "Gesellschaft, Steuernummern, Meldungen, Personal und Visum — jede Anforderung mit ihrer Grundlage." },
    en: { h2: "The rules behind it", lead: "Company, tax IDs, filings, staff and visa — each requirement with its legal basis." },
  },
  markteintrittKosten: {
    de: { h2: "Ihr Budget dazu", lead: "Gehälter, Büro, Reisen und Puffer rechnen Sie im Rechner als Budget je Monat." },
    en: { h2: "Your budget for it", lead: "Work out salaries, office, travel and buffer as a monthly budget in the calculator." },
  },
} as const;

/** Ein Verweis-Baustein: Überschrift, eine Zeile, ein Link mit dem festen Ankertext. */
export function verweis(ziel: AnkerZiel, sp: Sp, id: string): GlobalBlock {
  const a = ANKER[ziel][sp];
  const w = VERWEIS_WORTE[ziel][sp];
  return { typ: "verzeichnis", id, h2: w.h2, lead: w.lead, eintraege: [{ pfad: a.pfad, tag: a.tag, titel: a.titel, text: null }] };
}

/** Die Augenzeile der Karte: „Gründer“ — oder „Verantwortlich“, wo die Karte zwischen Absicherungen steht (/business/erfahrungen). */
const KARTEN_TAG = { gruender: { de: "Gründer", en: "Founder" }, verantwortlich: { de: "Verantwortlich", en: "Accountable" } } as const;

/** Die Karte, die den Namen des Gründers auf seine Personenseite verlinkt (A3 Teil 3) — Name und Zeile aus einer Quelle. */
export function gruenderKarte(sp: Sp, tag: keyof typeof KARTEN_TAG = "gruender"): { tag: string; titel: string; text: string; pfad: string } {
  return { tag: KARTEN_TAG[tag][sp], titel: F.director, text: GRUENDER_KOPF[sp].h1b, pfad: GRUENDER_PFAD[sp] };
}

/** Überschrift des Blocks mit der Gründer-Karte auf /business/was-ist-fiaon-global (direkt nach „selbst prüfen“, das die Geschäftsführung nennt). */
export const GRUENDER_BLOCK_H2 = { de: "Die Geschäftsführung", en: "The management" } as const;

/** Neue amtliche Quellen (A11), selbst abgerufen am 25.11.2026 — Adressen gleich, Titel je Sprache. */
const Q = (de: string, en: string, url: string) => ({ de: { titel: de, url }, en: { titel: en, url } });
const QUELLEN = {
  // Prüfung 25.11.: statt corp.delaware.gov/howtoform — die Seite nennt bei der LLC noch die alte Jahressteuer (300 $). Das Gesetz
  // selbst belegt, was die Seiten sagen: Die Gründungsurkunde nennt Name und Anschrift des Registered Agent (§ 18-201 (a)(2)).
  delawareLlcGesetz: Q("Delaware Code, Title 6, Chapter 18, Subchapter II — Certificate of Formation (§ 18-201)", "Delaware Code, Title 6, Chapter 18, Subchapter II — certificate of formation (§ 18-201)", "https://delcode.delaware.gov/title6/c018/sc02/index.html"),
  llcIrs: Q("IRS — Limited Liability Company (LLC)", "IRS — Limited Liability Company (LLC)", "https://www.irs.gov/businesses/small-businesses-self-employed/limited-liability-company-llc"),
  w9: Q("IRS — Instructions for Form W-9", "IRS — Instructions for Form W-9", "https://www.irs.gov/instructions/iw9"),
  w8bene: Q("IRS — Instructions for Form W-8BEN-E", "IRS — Instructions for Form W-8BEN-E", "https://www.irs.gov/instructions/iw8bene"),
  firpta: Q("IRS — FIRPTA Withholding (Verkauf von US-Immobilien durch ausländische Personen)", "IRS — FIRPTA withholding (dispositions of US real property by foreign persons)", "https://www.irs.gov/individuals/international-taxpayers/firpta-withholding"),
  floridaF1120: Q("Florida Department of Revenue — Corporate Income Tax (Form F-1120, LLC im Eigentum einer Corporation)", "Florida Department of Revenue — Corporate Income Tax (Form F-1120, LLC owned by a corporation)", "https://floridarevenue.com/taxes/taxesfees/Pages/corporate.aspx"),
  wayfair: Q("Supreme Court of the United States — South Dakota v. Wayfair, Inc., 585 U.S. 162 (2018)", "Supreme Court of the United States — South Dakota v. Wayfair, Inc., 585 U.S. 162 (2018)", "https://www.supremecourt.gov/opinions/17pdf/585us1r58_pok0.pdf"),
  ao12: Q("§ 12 AO — Betriebstätte", "Section 12 German Fiscal Code (AO) — permanent establishment", "https://www.gesetze-im-internet.de/ao_1977/__12.html"),
  verrechnungIrs: Q("IRS — Transfer pricing (Section 482, Fremdvergleich)", "IRS — Transfer pricing (section 482, arm's length standard)", "https://www.irs.gov/businesses/international-businesses/transfer-pricing"),
  abkommenIrs: Q("IRS — Abkommen Deutschland–USA, englischer Wortlaut (Art. 5 Betriebsstätte, Art. 7, Art. 9)", "IRS — Germany–United States income tax treaty, text (Art. 5 permanent establishment, Art. 7, Art. 9)", "https://www.irs.gov/pub/irs-trty/germany.pdf"),
  // Prüfung 25.11.: /business/vergleich spricht von der „Steuerpflicht im Wohnsitzland“ — dafür § 10 AO statt § 138 AO (Meldung).
  ao10: Q("§ 10 AO — Geschäftsleitung", "Section 10 German Fiscal Code (AO) — place of management", "https://www.gesetze-im-internet.de/ao_1977/__10.html"),
  esta: Q("U.S. Customs and Border Protection — Electronic System for Travel Authorization (ESTA)", "U.S. Customs and Border Protection — Electronic System for Travel Authorization (ESTA)", "https://www.cbp.gov/travel/international-visitors/esta"),
  vwp: Q("U.S. Department of Homeland Security — Visa Waiver Program", "U.S. Department of Homeland Security — Visa Waiver Program", "https://www.dhs.gov/visa-waiver-program"),
  famB: Q("U.S. Department of State — 9 FAM 402.2, Besucher für Geschäft und Urlaub (B-Visa)", "U.S. Department of State — 9 FAM 402.2, visitors for business and pleasure (B visas)", "https://fam.state.gov/fam/09FAM/09FAM040202.html"),
} as const;

export type QuelleA2 = keyof typeof QUELLEN;

/** Eine neue Quelle in der Sprache der Seite. */
export const quelleA2 = (k: QuelleA2, sp: Sp): GlobalQuelle => QUELLEN[k][sp];

/** Stand der Seiten, die in Korb A Teil 2 neue Inhalte oder Quellen bekommen haben. */
export const STAND_A2 = "2026-12-23";
