// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: W-8BEN, W-8BEN-E ODER W-9 — FORMULAR-FINDER MIT AUSFÜLLHILFE (25.11.2026, E-530, FG · 61)
// Anleitung: ./kern.ts · Muster: ./delaware-franchise-tax.ts · Seite: ../e530/w-8ben-e-formular.ts (EN: ../en/e530/w-8ben-e-form.ts)
//
// Was es tut:
//   · Aus wenigen Angaben (Person, Gesellschaft oder US-LLC; Rechtsform; Einordnung der LLC; Land der Ansässigkeit;
//     Art der Zahlung) das maßgebliche Formular: W-8BEN, W-8BEN-E, W-8IMY (Personengesellschaft), W-9 (US-Person,
//     LLC als Partnership oder Corporation) oder — bei persönlichen Leistungen in den USA — Form 8233 / W-4 / W-8ECI.
//   · Die wichtigsten Zeilen des Formulars mit dem, was in IHREM Fall hineingehört (Tabelle „Zeile für Zeile“).
//   · Den Satz der US-Quellensteuer laut Abkommen — NUR aus der amtlichen IRS-Tabelle 1 (Rev. May 2023) —, den
//     gesetzlichen Satz ohne Formular, das Ablaufdatum des Formulars als Termin (.ics) und das Datum im US-Format.
//
// Geprüft am 25.11.2026 an den amtlichen Texten (heruntergeladen und Wort für Wort gelesen):
//   · IRS Instructions for Form W-8BEN-E (Revised 10/2021, Seite aktualisiert 30.04.2026): 30 % auf Einkünfte aus
//     US-Quellen (FDAP); nicht an die IRS senden; gültig bis zum letzten Tag des dritten folgenden Kalenderjahres
//     (Beispiel: unterzeichnet 30.09.2014 → gültig bis 31.12.2017); Änderung → binnen 30 Tagen melden; Zeile 1 bei einer
//     disregarded entity: Name des Inhabers; Zeile 3 nur mit eigener GIIN; Zeile 4 nach US-Steuerrecht; Zeile 8 EIN,
//     Pflicht für Abkommensvorteile nur ohne FTIN in Zeile 9b; Zeile 9a GIIN nur für FFI/direct reporting NFFE; Zeile 10
//     Name der disregarded entity; Zeile 14a/14b (LOB); Zeile 15 u. a. für Dividenden mit Beteiligungssatz und für
//     Unternehmensgewinne ohne Betriebsstätte; Beispiel USA–Deutschland Art. 10(3): 80 % der Stimmrechte seit zwölf
//     Monaten, Art. 28(2)(f)(aa), (bb) und 28(4); Partnership → W-8IMY; Gesellschafter einer transparenten
//     Gesellschaft machen das Abkommen selbst geltend; Teil XXV (Zeile 39), Teil XXVI (40a–40c), Teil XXIX, Teil XXX.
//   · Form W-8BEN-E (Rev. 10-2021): Teil XXV „less than 50%“ passive Einkünfte und passives Vermögen; Datum MM-DD-YYYY.
//   · IRS Instructions for Form W-8BEN (Revised 10/2021) und Form W-8BEN: Inhaber einer disregarded entity füllt mit
//     eigenem Namen aus (LLC-Name in Zeile 7); Zeile 5 SSN oder ITIN; Zeile 6a FTIN statt US-TIN für Abkommensvorteile;
//     Zeile 8 Geburtsdatum MM-DD-YYYY (Beispiel 04-15-1956); US-Bürger → W-9; persönliche Leistungen in den USA →
//     Form 8233 oder W-4; effektiv verbundene Einkünfte (außer persönlichen Leistungen) → W-8ECI; Substantial Presence Test.
//   · Form W-9 (Rev. March 2024): disregarded entity mit ausländischem Inhaber → W-8, „even if the foreign person has a
//     U.S. TIN“; Zeile 3a LLC mit Kennbuchstabe P/C/S; Zeile 3b nur bei Formularen an eine Partnership; Exempt payee
//     code 5 (Corporation) nicht für Zahlungen über Kartennetze/Plattformen; LLC als Partnership/Corporation → EIN der
//     LLC; neues Formular, wenn Name oder TIN wechseln; Zeile 3b für Formulare an eine Partnership, einen Trust oder ein
//     Estate; Zeile 2 Name der disregarded entity; US-Inhaber einer disregarded entity → W-9 des Inhabers (iw8bene:
//     „If the single owner is a U.S. person, a Form W-9 should be provided“). Instructions for the Requester of Form W-9
//     (03/2024): 24 %.
//   · 26 CFR § 1.894-1(d)(1) (Prüfung 25.11.2026): Zahlungen an eine in den USA transparente LLC gelten nur dann als vom
//     Inhaber bezogen, wenn auch sein Ansässigkeitsstaat die LLC als transparent behandelt — sonst kein Abkommenssatz.
//     Deshalb beim Inhaber einer LLC Ampel gelb und der Satz nur „wenn … transparent“. IRS-Tabelle 1 verweist darauf.
//   · 26 CFR § 1.1472-1(c)(1)(iv)(A)(4) und (B)(1): Mieten und Lizenzgebühren aus aktiver Geschäftstätigkeit mit eigenen
//     Mitarbeitern sowie Zinsen und Dividenden verbundener Gesellschaften aus deren nicht passiven Einkünften sind nicht passiv.
//   · iw8bene: Personengesellschaft darf das W-8BEN-E auch nur für ihren Kapitel-4-Status oder als participating payee
//     (§ 6050W) nutzen; Zeile 14b mit elf Kästchen, darunter „active trade or business test“; je Art von Einkünften ein
//     eigenes Formular nur bei verschiedenen Vorteilen vom selben Zahlenden.
//   · IRS Tax Treaty Table 1 (Rev. May 2023; Seite Tax Treaty Tables zuletzt aktualisiert 23.02.2026), Spalten 1, 6, 7,
//     10, 11, 12: Deutschland, Österreich, Schweiz — Zinsen 0 (11(1)), Dividenden 15 / 5 (10(2)), Lizenzen 0 (DE 12(1),
//     AT 12(1),(2), CH 12(1)); Österreich Film & TV 10; „Other Countries“ 30; Fußnoten b (Direktsatz in der Regel ab 10 %),
//     jj (contingent interest 30 %; für Deutschland gilt der Dividendenartikel), oo (Deutschland: 80 % Tochter befreit),
//     ss (Österreich, nur Zinsen und Lizenzen: 15 % bei Drittstaat-Betriebsstätte mit weniger als 60 % der österreichischen
//     Steuer, außer bei aktiver Geschäftstätigkeit dort), tt (Software zählt zu Urheberrechten); Film & TV: Deutschland 0,
//     Österreich 10, Schweiz „n/a“. Table 4 (LOB): DE Art. 28, AT Art. 16, CH Art. 22.
//   · Abkommenstexte bei der IRS (irs.gov/pub/irs-trty): Art. 7 Business Profits (DE, AT, CH); Art. 10(2)(a) 5 % bei
//     unmittelbar mindestens 10 % der Stimmrechte; Österreich Art. 12(2) Film und Fernsehen höchstens 10 %.
//   · IRS Publication 515 (2026): Ort der persönlichen Leistung bestimmt die Quelle.
//   · 26 CFR § 301.7701-2(b)(8) (AG in Deutschland, Österreich, Schweiz stets Corporation), § 301.7701-3(b)(1), (b)(2)
//     (US-LLC: ein Gesellschafter → disregarded, mehrere → Partnership; ausländische Gesellschaft mit beschränkter Haftung
//     aller Gesellschafter → association; mindestens ein unbeschränkt haftender Gesellschafter → Partnership).
// NICHT übernommen (nicht amtlich belegbar oder Einzelfall): welche Steuernummer eines Landes genau in Zeile 6a/9b gehört,
// ein Satz für Film und Fernsehen in der Schweiz (Tabelle: „n/a“; der deutsche Satz steht nur für die Seite in Z.filmDe),
// Gültigkeit von W-8IMY, W-8ECI und Form 8233, Zahlen zu Sales oder Warenlieferungen, wie DE/AT/CH eine US-LLC einordnen.
// Wortwand: „0 %“ steht nirgends (Wortregel „kein 0 %“) — der Satz 0 heißt „befreit“ / “exempt”; keine Ziffer vor Tagen
// oder Monaten (Zahlwörter aus ZAHLWORT); kein Steuerversprechen; Ergebnis ist Orientierung, „mit Ihrem Steuerberater
// abstimmen“; Österreich und Schweiz nie neben Konto, Karte oder Finanzierung. Englisch britisch („licence“, „organisation“).
// ═══════════════════════════════════════════════════════════════════════════
import {
  definiereWerkzeug, datumText, prozentText,
  type WerkzeugErgebnis, type WerkzeugEingabe, type WerkzeugSprache, type Zweisprachig,
} from "./kern";

/** Tag der Prüfung an den amtlichen Texten. */
const STAND = "2026-11-25";

const Q = {
  w8bene: { titel: "IRS — Instructions for Form W-8BEN-E (Rev. 10/2021)", url: "https://www.irs.gov/instructions/iw8bene" },
  fw8bene: { titel: "IRS — Form W-8BEN-E (Rev. 10/2021)", url: "https://www.irs.gov/pub/irs-pdf/fw8bene.pdf" },
  w8ben: { titel: "IRS — Instructions for Form W-8BEN (Rev. 10/2021)", url: "https://www.irs.gov/instructions/iw8ben" },
  fw8ben: { titel: "IRS — Form W-8BEN (Rev. 10/2021)", url: "https://www.irs.gov/pub/irs-pdf/fw8ben.pdf" },
  w9: { titel: "IRS — Form W-9 (Rev. March 2024) with instructions", url: "https://www.irs.gov/pub/irs-pdf/fw9.pdf" },
  w9anfrage: { titel: "IRS — Instructions for the Requester of Form W-9 (03/2024)", url: "https://www.irs.gov/instructions/iw9" },
  tabelle1: { titel: "IRS — Tax Treaty Table 1 (Rev. May 2023)", url: "https://www.irs.gov/pub/irs-lbi/tax-treaty-table-1.pdf" },
  tabelle4: { titel: "IRS — Tax Treaty Table 4: Limitation on Benefits", url: "https://www.irs.gov/pub/irs-lbi/Tax_Treaty_Table_4.pdf" },
  p515: { titel: "IRS — Publication 515 (2026)", url: "https://www.irs.gov/publications/p515" },
  cfr2: { titel: "26 CFR § 301.7701-2 — Business entities; definitions", url: "https://www.ecfr.gov/current/title-26/section-301.7701-2" },
  cfr3: { titel: "26 CFR § 301.7701-3 — Classification of certain business entities", url: "https://www.ecfr.gov/current/title-26/section-301.7701-3" },
  cfr894: { titel: "26 CFR § 1.894-1 — Income affected by treaties", url: "https://www.ecfr.gov/current/title-26/section-1.894-1" },
  cfr1472: { titel: "26 CFR § 1.1472-1 — Withholding on NFFEs", url: "https://www.ecfr.gov/current/title-26/section-1.1472-1" },
  dbaDe: { titel: "IRS — Income tax convention United States–Germany", url: "https://www.irs.gov/pub/irs-trty/germany.pdf" },
  dbaAt: { titel: "IRS — Income tax convention United States–Austria", url: "https://www.irs.gov/pub/irs-trty/austria.pdf" },
  dbaCh: { titel: "IRS — Income tax convention United States–Switzerland", url: "https://www.irs.gov/pub/irs-trty/swiss.pdf" },
} as const;

/** Die Zahlen der IRS und der Abkommen — jede mit Quelle und Stand. Satz 0 = befreit (im Text nie „0 %“). */
const Z = {
  // Gesetzlicher Satz ohne Abkommen (FDAP aus US-Quellen) und Backup Withholding
  gesetzlich: { wert: 30, quelle: Q.w8bene.url, stand: STAND },
  backup: { wert: 24, quelle: Q.w9anfrage.url, stand: STAND },
  // Gültigkeit und Änderungen
  gueltigJahre: { wert: 3, quelle: Q.w8bene.url, stand: STAND },
  aenderungTage: { wert: 30, quelle: Q.w8bene.url, stand: STAND },
  // Teil XXV: Active NFFE, weniger als 50 % passiv
  passivGrenze: { wert: 50, quelle: Q.fw8bene.url, stand: STAND },
  // IRS-Tabelle 1, Spalte 6 (Dividenden allgemein) und 7 (Direktsatz)
  dividendeDe: { wert: 15, quelle: Q.tabelle1.url, stand: STAND },
  dividendeAt: { wert: 15, quelle: Q.tabelle1.url, stand: STAND },
  dividendeCh: { wert: 15, quelle: Q.tabelle1.url, stand: STAND },
  direktDe: { wert: 5, quelle: Q.tabelle1.url, stand: STAND },
  direktAt: { wert: 5, quelle: Q.tabelle1.url, stand: STAND },
  direktCh: { wert: 5, quelle: Q.tabelle1.url, stand: STAND },
  // Art. 10(2)(a) der drei Abkommen: unmittelbar mindestens 10 % der Stimmrechte
  direktAnteilDe: { wert: 10, quelle: Q.dbaDe.url, stand: STAND },
  direktAnteilAt: { wert: 10, quelle: Q.dbaAt.url, stand: STAND },
  direktAnteilCh: { wert: 10, quelle: Q.dbaCh.url, stand: STAND },
  // Deutschland Art. 10(3): befreit ab 80 % seit zwölf Monaten (Beispiel der IRS zu Zeile 15)
  mutterAnteilDe: { wert: 80, quelle: Q.w8bene.url, stand: STAND },
  mutterMonateDe: { wert: 12, quelle: Q.w8bene.url, stand: STAND },
  mutterSatzDe: { wert: 0, quelle: Q.tabelle1.url, stand: STAND },
  // IRS-Tabelle 1, Spalte 1 (Zinsen allgemein) und 10/12 (Lizenzen: gewerbliche Rechte, Urheberrechte)
  zinsenDe: { wert: 0, quelle: Q.tabelle1.url, stand: STAND },
  zinsenAt: { wert: 0, quelle: Q.tabelle1.url, stand: STAND },
  zinsenCh: { wert: 0, quelle: Q.tabelle1.url, stand: STAND },
  lizenzDe: { wert: 0, quelle: Q.tabelle1.url, stand: STAND },
  lizenzAt: { wert: 0, quelle: Q.tabelle1.url, stand: STAND },
  lizenzCh: { wert: 0, quelle: Q.tabelle1.url, stand: STAND },
  filmAt: { wert: 10, quelle: Q.tabelle1.url, stand: STAND },
  // Spalte 11 (Film & TV) für Deutschland: 0 — nur für die Tabelle der Seite (das Werkzeug fragt Film nicht ab)
  filmDe: { wert: 0, quelle: Q.tabelle1.url, stand: STAND },
  // Fußnoten der Tabelle 1: jj (contingent interest), ss (Österreich: Betriebsstätte in einem Drittstaat, Steuer dort
  // unter 60 % der österreichischen)
  bedingteZinsen: { wert: 30, quelle: Q.tabelle1.url, stand: STAND },
  drittstaatAt: { wert: 15, quelle: Q.tabelle1.url, stand: STAND },
  drittstaatGrenzeAt: { wert: 60, quelle: Q.tabelle1.url, stand: STAND },
  // IRS-Tabelle 4: Artikel der Schranke (Limitation on Benefits)
  lobDe: { wert: 28, quelle: Q.tabelle4.url, stand: STAND },
  lobAt: { wert: 16, quelle: Q.tabelle4.url, stand: STAND },
  lobCh: { wert: 22, quelle: Q.tabelle4.url, stand: STAND },
} as const;

/** Die Zahlen für die Ratgeberseite (DE und EN): Die Seite formatiert ihre Sätze von hier, nie getippt. */
export const W8_ZAHLEN = Z;

type Land = "de" | "at" | "ch";
type Einkunft = "dividenden" | "zinsen" | "lizenzen" | "leistungen-ausland" | "leistungen-usa";
type Beteiligung = "unter-10" | "ab-10" | "ab-80";

/** Zahlwörter: keine Ziffer vor Tagen oder Monaten (Wortregel). Fehlt eine Zahl hier, meldet es die Probe. */
const ZAHLWORT: Record<number, Zweisprachig> = { 12: { de: "zwölf", en: "twelve" }, 30: { de: "dreißig", en: "thirty" } };
const ORDNUNGSZAHL: Record<number, Zweisprachig> = { 3: { de: "dritten", en: "third" } };
const wort = (n: number, sp: WerkzeugSprache): string => ZAHLWORT[n]?.[sp] ?? String(n);
const ordnung = (n: number, sp: WerkzeugSprache): string => ORDNUNGSZAHL[n]?.[sp] ?? String(n);

/** Die Sätze je Land aus Z. */
const SAETZE: Record<Land, { dividende: number; direkt: number; direktAnteil: number; zinsen: number; lizenz: number; lob: number }> = {
  de: { dividende: Z.dividendeDe.wert, direkt: Z.direktDe.wert, direktAnteil: Z.direktAnteilDe.wert, zinsen: Z.zinsenDe.wert, lizenz: Z.lizenzDe.wert, lob: Z.lobDe.wert },
  at: { dividende: Z.dividendeAt.wert, direkt: Z.direktAt.wert, direktAnteil: Z.direktAnteilAt.wert, zinsen: Z.zinsenAt.wert, lizenz: Z.lizenzAt.wert, lob: Z.lobAt.wert },
  ch: { dividende: Z.dividendeCh.wert, direkt: Z.direktCh.wert, direktAnteil: Z.direktAnteilCh.wert, zinsen: Z.zinsenCh.wert, lizenz: Z.lizenzCh.wert, lob: Z.lobCh.wert },
};
/** Fundstellen im Abkommen (IRS-Tabelle 1, Spalte „Treaty Article Citation“; Art. 7 aus den Abkommenstexten). */
const ARTIKEL = {
  dividende: { nr: 10, abs: 2, buchst: "a" },
  mutter: { nr: 10, abs: 3 },
  zinsen: { nr: 11, abs: 1 },
  lizenz: { nr: 12, abs: 1 },
  film: { nr: 12, abs: 2 },
  gewinne: { nr: 7 },
  lobDeAbs: { abs: 2, buchst: "f", doppel: ["aa", "bb"], abs2: 4 },
} as const;

// ── Reine Rechnungen (auch einzeln geprüft) ─────────────────────────────────
/** Ablauf eines W-8BEN/W-8BEN-E: letzter Tag des dritten Kalenderjahres nach dem Jahr der Unterschrift. */
export function w8Ablauf(unterschrift: string): string {
  return `${Number(unterschrift.slice(0, 4)) + Z.gueltigJahre.wert}-12-31`;
}
/** Datum im US-Format der Formulare: MM-DD-YYYY. */
export function usDatum(iso: string): string {
  const [j, m, t] = iso.split("-");
  return `${m}-${t}-${j}`;
}

export type W8Formular = "w8ben" | "w8bene" | "w8imy" | "f8233" | "w9-person" | "w9-llc";
/** Wer das Formular abgibt: Sie selbst, Ihre Gesellschaft, der Inhaber einer LLC (Person/Gesellschaft/US-Person), die LLC. */
export type W8Wer = "selbst" | "gesellschaft" | "inhaber-person" | "inhaber-gesellschaft" | "inhaber-us" | "llc" | "personengesellschaft" | "us-person";
export type W8Satz =
  | { art: "satz"; prozent: number; artikel: "dividende" | "zinsen" | "lizenz" }
  | { art: "befreit"; artikel: "zinsen" | "lizenz" | "mutter" }
  | { art: "keine-us" }
  | { art: "einzelfall" }
  | { art: "us-person" };

export interface W8Fall {
  formular: W8Formular;
  wer: W8Wer;
  land: Land;
  einkunft: Einkunft;
  satz: W8Satz;
  /** Kennbuchstabe der LLC im W-9 (P = Partnership, C = C corporation). */
  code?: "P" | "C";
  /** Nur W-9 einer LLC: Wer der LLC ein W-8 gibt (für Ausschüttungen an Sie). */
  inhaber?: "person" | "gesellschaft" | "mehrere";
  /** Nur Gesellschaft mit Dividenden: der Anteil. */
  beteiligung?: Beteiligung;
  /** Nur W-8BEN-E einer Gesellschaft: passive Einkünfte (true), aktiv (false); bei der Inhaberin einer LLC unbekannt. */
  passiv?: boolean;
}

/** Der Satz laut IRS-Tabelle 1 für eine Person oder Gesellschaft (Gesellschaft: mit Anteil an der zahlenden Gesellschaft). */
export function satzLaut(land: Land, einkunft: Einkunft, gesellschaft: boolean, beteiligung: Beteiligung = "unter-10"): W8Satz {
  const s = SAETZE[land];
  switch (einkunft) {
    case "dividenden":
      if (!gesellschaft || beteiligung === "unter-10") return { art: "satz", prozent: s.dividende, artikel: "dividende" };
      if (beteiligung === "ab-80" && land === "de") return { art: "befreit", artikel: "mutter" };
      return { art: "satz", prozent: s.direkt, artikel: "dividende" };
    case "zinsen": return s.zinsen === 0 ? { art: "befreit", artikel: "zinsen" } : { art: "satz", prozent: s.zinsen, artikel: "zinsen" };
    case "lizenzen": return s.lizenz === 0 ? { art: "befreit", artikel: "lizenz" } : { art: "satz", prozent: s.lizenz, artikel: "lizenz" };
    case "leistungen-ausland": return { art: "keine-us" };
    case "leistungen-usa": return { art: "einzelfall" };
  }
}

/** Welches Formular, wer es abgibt und welcher Satz — sprachneutral. Die Eingabe ist gesäubert. */
export function bestimme(e: WerkzeugEingabe): W8Fall {
  const land = e.land as Land;
  const einkunft = e.einkunft as Einkunft;
  if (e.wer === "person") {
    if (e["us-person"] === true) return { formular: "w9-person", wer: "us-person", land, einkunft, satz: { art: "us-person" } };
    if (einkunft === "leistungen-usa") return { formular: "f8233", wer: "selbst", land, einkunft, satz: { art: "einzelfall" } };
    return { formular: "w8ben", wer: "selbst", land, einkunft, satz: satzLaut(land, einkunft, false) };
  }
  if (e.wer === "firma") {
    if (e.rechtsform === "personen") return { formular: "w8imy", wer: "personengesellschaft", land, einkunft, satz: satzLaut(land, einkunft, false) };
    const beteiligung = (einkunft === "dividenden" ? e.beteiligung : "unter-10") as Beteiligung;
    return { formular: "w8bene", wer: "gesellschaft", land, einkunft, satz: satzLaut(land, einkunft, true, beteiligung), beteiligung, passiv: e.passiv === true };
  }
  // US-LLC
  const single = e["llc-art"] === "single";
  const inhaber = single ? (e.eigentuemer === "gesellschaft" ? "gesellschaft" : "person") : "mehrere";
  if (e["llc-steuer"] === "corporation") return { formular: "w9-llc", wer: "llc", land, einkunft, satz: { art: "us-person" }, code: "C", inhaber };
  if (!single) return { formular: "w9-llc", wer: "llc", land, einkunft, satz: { art: "us-person" }, code: "P", inhaber };
  // US-Inhaber einer transparenten LLC: W-9 mit eigenem Namen (iw8bene, fw9 Zeile 1/2)
  if (inhaber === "person" && e["us-person"] === true) return { formular: "w9-person", wer: "inhaber-us", land, einkunft, satz: { art: "us-person" } };
  if (inhaber === "gesellschaft") return { formular: "w8bene", wer: "inhaber-gesellschaft", land, einkunft, satz: satzLaut(land, einkunft, true, "unter-10") };
  if (einkunft === "leistungen-usa") return { formular: "f8233", wer: "inhaber-person", land, einkunft, satz: { art: "einzelfall" } };
  return { formular: "w8ben", wer: "inhaber-person", land, einkunft, satz: satzLaut(land, einkunft, false) };
}

// ── Die Wörter (jede Zahl aus Z) ────────────────────────────────────────────
const p = (n: number, sp: WerkzeugSprache) => prozentText(n, sp);
/** Fundstelle im Abkommen: „Art. 10 Abs. 2 Buchst. a“ / „Art. 10(2)(a)“. */
const artDe = (nr: number, abs?: number, buchst?: string) => `Art. ${nr}${abs ? ` Abs. ${abs}` : ""}${buchst ? ` Buchst. ${buchst}` : ""}`;
const artEn = (nr: number, abs?: number, buchst?: string) => `Art. ${nr}${abs ? `(${abs})` : ""}${buchst ? `(${buchst})` : ""}`;
const FORM_NAME: Record<W8Formular, string> = { w8ben: "W-8BEN", w8bene: "W-8BEN-E", w8imy: "W-8IMY", f8233: "Form 8233", "w9-person": "W-9", "w9-llc": "W-9" };
/** Das Land, wie es auf dem Formular steht (englisch). */
const LAND_FORMULAR: Record<Land, string> = { de: "Germany", at: "Austria", ch: "Switzerland" };

const T = {
  de: {
    land: { de: "Deutschland", at: "Österreich", ch: "der Schweiz" } as Record<Land, string>,
    landNom: { de: "Deutschland", at: "Österreich", ch: "die Schweiz" } as Record<Land, string>,
    artikel: artDe,
    formTitel: {
      w8ben: "Certificate of Foreign Status of Beneficial Owner (Individuals)",
      w8bene: "Certificate of Status of Beneficial Owner (Entities)",
      w8imy: "für die Personengesellschaft, dazu die Formulare der Gesellschafter",
      f8233: "oder W-4 bei Arbeitslohn; nicht W-8BEN",
      "w9-person": "Request for Taxpayer Identification Number and Certification",
      "w9-llc": "Request for Taxpayer Identification Number and Certification",
    } as Record<W8Formular, string>,
    // Ergebniszeilen
    formular: "Ihr Formular",
    wer: "Wer es abgibt und unterzeichnet",
    werText: {
      selbst: "Sie selbst, mit Ihrem Namen",
      gesellschaft: "Ihre Gesellschaft als wirtschaftlich Berechtigte (beneficial owner), unterzeichnet von einer vertretungsberechtigten Person",
      "inhaber-person": "Sie als Inhaber, mit Ihrem Namen — nicht die LLC",
      "inhaber-gesellschaft": "Ihre Gesellschaft als Inhaberin — nicht die LLC",
      "inhaber-us": "Sie selbst als US-Person, mit Ihrem Namen — nicht die LLC",
      llc: "Die LLC selbst, unterzeichnet von einer befugten Person",
      personengesellschaft: "Die Personengesellschaft gibt ein W-8IMY ab, jeder Gesellschafter sein eigenes Formular",
      "us-person": "Sie selbst als US-Person",
    } as Record<W8Wer, string>,
    abgabe: "An wen",
    abgabeW8: "an den Zahlenden (withholding agent), nie an die IRS",
    abgabeW9: "an den Anfragenden (requester), nie an die IRS",
    satzLabel: "US-Quellensteuer laut Abkommen",
    befreit: "befreit",
    befreitBedingt: "befreit, wenn die Bedingungen erfüllt sind",
    keineUs: "entfällt: keine Einkünfte aus US-Quellen",
    einzelfall: "Einzelfall",
    usPerson: "kein Abkommenssatz (US-Person)",
    llcSatz: "kein Abkommenssatz für die LLC (US-Person)",
    satzHinweis: (art: string, land: string) => `${art} des Abkommens mit ${land}, laut IRS-Tabelle 1`,
    satzLlc: (s: string, land: string) => `${s}, wenn ${land} die LLC als transparent behandelt`,
    mutterHinweis: (direkt: string) => `${artDe(ARTIKEL.mutter.nr, ARTIKEL.mutter.abs)}; sonst ${direkt} nach ${artDe(ARTIKEL.dividende.nr, ARTIKEL.dividende.abs)}`,
    keineUsHinweis: "der Ort der Leistung zählt, nicht der Sitz des Zahlenden (IRS Publication 515)",
    einzelfallHinweis: "mit Ihrem Steuerberater abstimmen",
    persGesellschafterHinweis: "für Gesellschafter, die Personen sind; maßgeblich ist das Formular des Gesellschafters",
    inhaberGesHinweis: (direkt: string, anteil: string) => `${direkt} bei unmittelbar mindestens ${anteil} der Stimmrechte (Zeile 15)`,
    ohne: "Ohne gültiges Formular",
    ohneW8: `${p(Z.gesetzlich.wert, "de")} auf bestimmte Einkünfte aus US-Quellen; je nach Zahlung stattdessen ${p(Z.backup.wert, "de")} Backup Withholding`,
    ohneW9: `${p(Z.backup.wert, "de")} Backup Withholding, wenn die Steuernummer fehlt oder nicht zum Namen passt`,
    gueltig: "Gültig bis",
    gueltigHinweis: (d: string) => `unterzeichnet am ${d}; Ende des ${ordnung(Z.gueltigJahre.wert, "de")} folgenden Kalenderjahres`,
    gueltigW9: "das Formular nennt kein Ablaufdatum; neues Formular, wenn sich Name oder Steuernummer ändern",
    gueltigGesellschafter: "Formulare der Gesellschafter gültig bis",
    datumFeld: "Datum der Unterschrift im US-Format",
    datumHinweis: "MM-DD-YYYY, so verlangt es das Formular",
    aenderung: "Bei Änderungen",
    aenderungWert: `binnen ${wort(Z.aenderungTage.wert, "de")} Tagen neues Formular, etwa nach einem Umzug in ein anderes Land`,
    ausschuettung: "Formulare an die LLC",
    ausschuettungWert: {
      person: "W-8BEN des Inhabers; Dividenden laut Abkommen {d}",
      gesellschaft: "W-8BEN-E der Inhaberin; Dividenden laut Abkommen {d}",
      mehrere: "W-8BEN oder W-8BEN-E je Gesellschafter",
    },
    ausschuettungHinweisCorp: "die LLC ist bei Ausschüttungen selbst der Zahlende",
    ausschuettungHinweisP: "die LLC behält bei Einkünften aus einem US-Geschäft selbst Steuer ein (§ 1446)",
    // Tabelle
    kopfZeilen: ["Zeile", "Was hineingehört"],
    kopfFormulare: ["Formular", "Wofür oder wer"],
    zeile: (z: string) => `Zeile ${z}`,
    teil: (t: string) => `Teil ${t}`,
    // W-8BEN-E
    bene: {
      z1: "Name Ihrer Gesellschaft wie im Register, etwa „Muster GmbH“.",
      z1Llc: "Name Ihrer Gesellschaft (der Inhaberin) wie im Register, nicht der Name der LLC: Die LLC ist steuerlich transparent (disregarded entity).",
      z2: (l: string) => `Staat der Gründung: „${l}“.`,
      z3: "Bleibt in der Regel leer. Der Name einer LLC gehört nur hierher, wenn sie eine eigene GIIN hat (Finanzinstitute).",
      z3Llc: "Bleibt leer, solange die LLC keine eigene GIIN hat; den Namen der LLC nennen Sie in Zeile 10.",
      z4: "„Corporation“. Eine GmbH oder UG gilt im US-Steuerrecht ohne Wahl als Körperschaft, eine AG immer (26 CFR § 301.7701-2 und -3). Die Zusatzfrage zum hybriden Rechtsträger bleibt leer.",
      z5Aktiv: "„Active NFFE“, dann Teil XXV ausfüllen.",
      z5Passiv: "„Passive NFFE“, dann Teil XXVI ausfüllen.",
      z5Offen: `„Active NFFE“ (Teil XXV), wenn weniger als ${p(Z.passivGrenze.wert, "de")} der Einkünfte des Vorjahres und des Vermögens passiv sind; sonst „Passive NFFE“ (Teil XXVI).`,
      z6: (l: string) => `Anschrift des Sitzes in ${l}; kein Postfach und keine c/o-Anschrift, außer der eingetragenen Anschrift.`,
      z7: "Postanschrift, nur wenn sie von Zeile 6 abweicht.",
      z8Abkommen: "US-Steuernummer (EIN), falls vorhanden. Für den Satz laut Abkommen genügt sonst die Steuernummer in Zeile 9b.",
      z8Ohne: "US-Steuernummer (EIN) nur, wenn die Anleitung sie verlangt, etwa für den Satz laut Abkommen ohne Steuernummer in Zeile 9b.",
      z9a: "GIIN: nur für Finanzinstitute; bleibt bei Active NFFE und Passive NFFE leer.",
      z9b: (l: string) => `Steuernummer, die Ihrer Gesellschaft in ${l} erteilt wurde (Foreign TIN).`,
      z10: "Freiwillig, etwa Ihre Lieferanten- oder Vertragsnummer beim Zahlenden.",
      z10Llc: "Name der LLC, wenn die Zahlung auf den Namen der LLC geht.",
      z14a: (l: string) => `„${l}“ als Ansässigkeitsstaat; Kästchen ankreuzen.`,
      z14aOhne: "Bleibt leer: Für Leistungen außerhalb der USA machen Sie kein Abkommen geltend.",
      z14aGewinne: (l: string) => `„${l}“, wenn Sie für Unternehmensgewinne ohne US-Betriebsstätte das Abkommen geltend machen.`,
      z14b: (lob: number, l: string) => `Kästchen ankreuzen und den Test der Schranke wählen, den Ihre Gesellschaft erfüllt (Limitation on Benefits, ${artDe(lob)} des Abkommens). Für eine Gesellschaft mit eigenem Geschäftsbetrieb kommen vor allem zwei in Betracht: „Company with an item of income that meets active trade or business test“ (aktives Geschäft in ${l}, die Einkünfte hängen damit zusammen) oder „Company that meets the ownership and base erosion test“ (mehr als die Hälfte der Stimmen und des Werts gehört abkommensberechtigten Personen in ${l}). Welcher Test trägt, mit Ihrem Steuerberater abstimmen.`,
      z14bOhne: "Bleibt leer.",
      z15Leer: "Bleibt leer: Der Satz folgt schon aus Zeile 14.",
      z15Direkt: (anteil: string, satz: string) => `„Article ${ARTIKEL.dividende.nr}(${ARTIKEL.dividende.abs})(${ARTIKEL.dividende.buchst})“, Satz ${satz}, „dividends“; als Bedingung: unmittelbar mindestens ${anteil} der Stimmrechte der zahlenden Gesellschaft.`,
      z15Mutter: (anteil: string, monate: string, lob: number) => `„Article ${ARTIKEL.mutter.nr}(${ARTIKEL.mutter.abs})“, im Feld für den Satz eine Null, „dividends“; als Bedingung: unmittelbar mindestens ${anteil} der Stimmrechte während der ${monate} Monate bis zum Tag, an dem der Dividendenanspruch bestimmt wird, und die Voraussetzungen von ${artDe(lob, ARTIKEL.lobDeAbs.abs, ARTIKEL.lobDeAbs.buchst)} Doppelbuchst. ${ARTIKEL.lobDeAbs.doppel.join(" und ")} sowie Abs. ${ARTIKEL.lobDeAbs.abs2}.`,
      z15InhaberDividende: (anteil: string, satz: string) => `Nur für den Satz von ${satz}: „Article ${ARTIKEL.dividende.nr}(${ARTIKEL.dividende.abs})(${ARTIKEL.dividende.buchst})“ und als Bedingung unmittelbar mindestens ${anteil} der Stimmrechte.`,
      z15Film: (film: string) => `${artDe(ARTIKEL.lizenz.nr, ARTIKEL.lizenz.abs)} nennen und die Art der Lizenz angeben, etwa Software oder Patent. Nötig, weil das Abkommen mit Österreich für Film und Fernsehen ${film} vorsieht (${artDe(ARTIKEL.film.nr, ARTIKEL.film.abs)}).`,
      z15Gewinne: `Für Unternehmensgewinne ohne US-Betriebsstätte: ${artDe(ARTIKEL.gewinne.nr)} des Abkommens nennen und erklären, dass keine Betriebsstätte in den USA besteht; mit Ihrem Steuerberater abstimmen.`,
      teilAktiv: `Zeile 39 ankreuzen: weniger als ${p(Z.passivGrenze.wert, "de")} passive Einkünfte im Vorjahr, weniger als ${p(Z.passivGrenze.wert, "de")} passives Vermögen, kein Finanzinstitut.`,
      teilPassiv: "Zeile 40a ankreuzen, dazu 40b (keine wesentlichen US-Eigentümer) oder 40c mit den US-Eigentümern in Teil XXIX.",
      teilOffen: "Teil XXV (Zeile 39) bei Active NFFE, Teil XXVI (Zeile 40a mit 40b oder 40c) bei Passive NFFE.",
      teilOffenName: "XXV oder XXVI",
      z30: (d: string) => `Unterschrift einer vertretungsberechtigten Person, Name in Druckschrift, Datum im US-Format: ${d}; Kästchen zur Unterschriftsbefugnis ankreuzen.`,
    },
    // W-8BEN
    ben: {
      z1: "Ihr Name als wirtschaftlich Berechtigter (beneficial owner).",
      z1Llc: "Ihr Name, nicht der Name der LLC: Als alleiniger Inhaber gelten Sie als wirtschaftlich Berechtigter.",
      z2: (l: string) => `Ihre Staatsangehörigkeit auf Englisch, etwa „${l}“. Bei zwei Staatsangehörigkeiten der Staat, dessen Bürger Sie sind und in dem Sie wohnen.`,
      z3: (l: string) => `Ihre Wohnanschrift in ${l}; kein Postfach, keine c/o-Anschrift, nicht die Anschrift eines Finanzinstituts.`,
      z4: "Postanschrift, nur wenn sie von Zeile 3 abweicht.",
      z5: "SSN oder ITIN, falls vorhanden; eine EIN fragt die Zeile nicht ab. Für den Satz laut Abkommen genügt sonst die Steuernummer in Zeile 6a.",
      z6a: (l: string) => `Ihre persönliche Steuernummer, die Ihnen ${l} erteilt hat (Foreign TIN).`,
      z6b: "Nur ankreuzen, wenn Sie nach dem Recht Ihres Staats keine Steuernummer haben müssen.",
      z7: "Freiwillig, etwa eine Kundennummer beim Zahlenden.",
      z7Llc: "Name der LLC, wenn die Zahlung auf den Namen der LLC geht.",
      z8: "Geburtsdatum im Format MM-DD-YYYY (04-15-1956 für den 15. April 1956), wenn der Zahlende es verlangt.",
      z9: (l: string) => `„${l}“ als Ansässigkeitsstaat für das Abkommen.`,
      z9Ohne: "Bleibt leer: Ohne Einkünfte aus US-Quellen machen Sie kein Abkommen geltend.",
      z10Leer: "Bleibt leer: Der Satz folgt schon aus Zeile 9.",
      z10Ohne: "Bleibt leer.",
      z10Film: (film: string) => `${artDe(ARTIKEL.lizenz.nr, ARTIKEL.lizenz.abs)} nennen und die Art der Lizenz angeben, etwa Urheberrecht an einem Text oder an Software. Nötig, weil das Abkommen mit Österreich für Film und Fernsehen ${film} vorsieht.`,
      z3Teil: (d: string) => `Unterschrift, Name in Druckschrift, Datum im US-Format: ${d}; Kästchen zur Unterschriftsbefugnis ankreuzen.`,
    },
    // W-9
    neun: {
      z1Person: "Ihr Name wie in Ihrer US-Steuererklärung.",
      z2Inhaber: "Name der LLC (disregarded entity).",
      z3aPerson: "Kästchen „Individual/sole proprietor“.",
      z4Person: "Bleibt leer: Personen sind in der Regel nicht von Backup Withholding ausgenommen.",
      z56Person: "Ihre Anschrift.",
      teil1Person: "Ihre SSN; die ITIN nur, wenn Ihnen keine SSN zusteht.",
      z1Llc: "Name der LLC wie in ihrer Steuererklärung, etwa „Muster LLC“.",
      z2Llc: "Handelsname, nur wenn er abweicht.",
      z3aLlc: (code: string, name: string) => `Kästchen „LLC“ und Kennbuchstabe ${code} (${name}).`,
      z3bP: "Nur ankreuzen, wenn die LLC das Formular einer Partnership, einem Trust oder einem Estate gibt, an dem sie beteiligt ist, und ausländische Gesellschafter hat.",
      z3bC: "Bleibt leer: Die Zeile gilt nur für Partnerships, Trusts und Estates sowie LLCs mit dem Kennbuchstaben P.",
      z4P: "Bleibt leer: Die Liste der Codes nennt keine Partnership.",
      z4C: "Exempt payee code 5 (Corporation) gilt für bestimmte Zahlungen, etwa Zinsen und Dividenden, nicht für Zahlungen über Kartennetze und Plattformen.",
      z56Llc: "Anschrift der LLC.",
      teil1Llc: "EIN der LLC, nicht die SSN oder ITIN eines Gesellschafters.",
      teil2: "Unterschrift und Datum.",
      teil2Llc: "Unterschrift einer befugten Person und Datum.",
    },
    // Form 8233 und W-8IMY
    f8233: [
      ["Form 8233", "Befreiung nach dem Abkommen für Vergütungen aus persönlichen Leistungen in den USA"],
      ["Form W-4", "Arbeitslohn als Arbeitnehmer in den USA"],
      ["Form W-8ECI", "Einkünfte aus einem US-Geschäft, die keine persönlichen Leistungen sind"],
    ],
    imy: [
      ["W-8IMY", "die Personengesellschaft selbst"],
      ["W-8BEN", "jeder Gesellschafter, der eine natürliche Person ist"],
      ["W-8BEN-E", "jeder Gesellschafter, der eine Gesellschaft ist"],
      ["W-8BEN-E statt W-8IMY", "wenn die Personengesellschaft in ihrem Staat selbst als ansässig steuerpflichtig ist (hybrider Rechtsträger) und das Abkommen geltend macht; daneben, um nur ihren FATCA-Status gegenüber einem Finanzinstitut zu belegen oder sich gegenüber einem Zahlungsdienst als Zahlungsempfänger auszuweisen (§ 6050W)"],
    ],
    // Einschätzung
    ampelSatz: (f: string, s: string) => `Nach Ihren Angaben gilt das Formular ${f}. Die IRS-Tabelle sieht ${s} statt ${p(Z.gesetzlich.wert, "de")} vor, wenn die Bedingungen des Abkommens erfüllt sind und das Formular vor der Zahlung vorliegt.`,
    ampelBefreit: (f: string) => `Nach Ihren Angaben gilt das Formular ${f}. Die IRS-Tabelle sieht für diese Zahlung eine Befreiung nach dem Abkommen vor, wenn dessen Bedingungen erfüllt sind; ohne Formular gelten ${p(Z.gesetzlich.wert, "de")}.`,
    ampelLlcSatz: (f: string, s: string, land: string) => `Nach Ihren Angaben gilt das Formular ${f}. Die IRS-Tabelle sieht ${s} statt ${p(Z.gesetzlich.wert, "de")} vor, für Zahlungen an die LLC aber nur, wenn ${land} die LLC steuerlich ebenfalls als transparent behandelt.`,
    ampelLlcBefreit: (f: string, land: string) => `Nach Ihren Angaben gilt das Formular ${f}. Die IRS-Tabelle sieht eine Befreiung vor, für Zahlungen an die LLC aber nur, wenn ${land} die LLC steuerlich ebenfalls als transparent behandelt.`,
    ampelKeineUs: (f: string) => `Nach Ihren Angaben gilt das Formular ${f}. Leistungen außerhalb der USA sind keine Einkünfte aus US-Quellen; das Formular belegt, dass keine US-Person die Zahlung erhält.`,
    ampelMutter: (anteil: string, monate: string, lob: number) => `Nach Ihren Angaben gilt das Formular W-8BEN-E. Die Befreiung nach ${artDe(ARTIKEL.mutter.nr, ARTIKEL.mutter.abs)} verlangt unmittelbar mindestens ${anteil} der Stimmrechte seit ${monate} Monaten und die Bedingungen von ${artDe(lob)}; Zeile 15 ausfüllen.`,
    ampelEinzelfall: (f: string) => `Leistungen in den USA sind Einkünfte aus US-Quellen. Ob ${f} oder ein anderes Formular gilt, mit Ihrem Steuerberater abstimmen.`,
    ampelUsPerson: (l: string) => `Als US-Person geben Sie ein W-9 ab, auch mit Wohnsitz in ${l}. Ein W-8 wäre eine falsche Erklärung.`,
    ampelImy: "Eine Personengesellschaft gibt in der Regel kein W-8BEN-E ab, sondern ein W-8IMY mit den Formularen der Gesellschafter.",
    ampelLlcC: "Nach Ihren Angaben gibt die LLC selbst ein W-9 ab, mit dem Kennbuchstaben C.",
    ampelLlcP: "Nach Ihren Angaben gibt die LLC selbst ein W-9 ab, mit dem Kennbuchstaben P. Sie holt ihrerseits die Formulare W-8BEN oder W-8BEN-E ihrer Gesellschafter ein.",
    // Hinweise
    hinweisAnrechnung: (l: string) => `Der Satz laut Abkommen betrifft nur den Einbehalt in den USA. Die Besteuerung in ${l} bleibt; die Anrechnung mit Ihrem Steuerberater abstimmen.`,
    hinweisBefreit: (l: string) => `Die Befreiung betrifft nur den Einbehalt in den USA; die Besteuerung in ${l} bleibt.`,
    hinweisReit: "Für Dividenden von REITs und von Investmentgesellschaften (RIC) gelten laut Abkommen Sonderregeln.",
    hinweisZinsen: (de: boolean) => `Für bedingte Zinsen (contingent interest), die keine portfolio interest sind, nennt die IRS-Tabelle einen Quellensteuersatz von ${p(Z.bedingteZinsen.wert, "de")}${de ? "; für Deutschland verweist dieselbe Fußnote auf den Dividendenartikel des Abkommens" : ""}.`,
    hinweisSoftware: "Lizenzgebühren für Software rechnet die IRS-Tabelle in der Regel zu den Urheberrechten.",
    hinweisDrittstaat: `Österreich: ${p(Z.drittstaatAt.wert, "de")}, wenn die Einkünfte einer Betriebsstätte in einem Drittstaat zuzurechnen sind, dort weniger als ${p(Z.drittstaatGrenzeAt.wert, "de")} der österreichischen Steuer anfällt und sie nicht aus einer aktiven Geschäftstätigkeit dort stammen (IRS-Tabelle, Fußnote ss).`,
    hinweisDirektAtCh: (d: string) => `Für Österreich und die Schweiz nennt die IRS-Tabelle für Dividenden an Gesellschaften keinen niedrigeren Satz als ${d}.`,
    hinweisKeineUs: "US-Partner fragen das Formular trotzdem ab: Es belegt Ihren Status als ausländische Person gegenüber dem Zahlenden.",
    hinweisWaren: `Verlangt ein US-Kunde das Formular für Warenlieferungen, gilt dasselbe: Gewinne aus dem Verkauf von Sachen sind laut IRS Publication 515 keine FDAP-Einkünfte, auf die sich der Satz von ${p(Z.gesetzlich.wert, "de")} bezieht.`,
    hinweisUsa: "Wer in den USA arbeitet, erzielt Einkünfte aus US-Quellen. Personen nutzen dafür Form 8233 oder W-4, Gesellschaften mit Einkünften aus einem US-Geschäft das Formular W-8ECI.",
    hinweisGewinne: "Ohne Betriebsstätte in den USA kann eine Gesellschaft den Artikel über Unternehmensgewinne in Zeile 15 des W-8BEN-E geltend machen.",
    hinweisLlcTransparent: "Die LLC gibt kein eigenes W-8 ab: Für das US-Steuerrecht ist sie transparent (disregarded entity), das Formular gibt ihr Inhaber. Das gilt laut Formular W-9 auch, wenn der Inhaber eine US-Steuernummer hat.",
    hinweisLlcAbkommen: (l: string) => `Den Satz laut Abkommen erhalten Sie für Zahlungen an die LLC nur, wenn ${l} die LLC steuerlich ebenfalls als transparent behandelt (US-Verordnung zur Abkommensberechtigung, siehe Quellen). Ordnet ${l} die LLC als Kapitalgesellschaft ein, gilt der Satz laut Abkommen für diese Zahlungen nicht; die Einordnung mit Ihrem Steuerberater abstimmen.`,
    hinweisLlcUsInhaber: "Die LLC gibt kein eigenes Formular ab: Für das US-Steuerrecht ist sie transparent (disregarded entity). Sie geben das W-9 mit Ihrem Namen in Zeile 1 ab und tragen den Namen der LLC in Zeile 2 ein.",
    hinweisLlcCorp: "Schüttet die LLC an ihre Inhaber aus, ist sie selbst der Zahlende: Die Inhaber geben der LLC ihr W-8BEN oder W-8BEN-E.",
    hinweisLlcP: "Hat die LLC Einkünfte aus einem US-Geschäft, behält sie für ausländische Gesellschafter selbst Steuer ein (§ 1446). Ihre Gesellschafter geben der LLC dafür ihr W-8BEN oder W-8BEN-E.",
    hinweisLlcMutterDe: (anteil: string, monate: string) => `Gehört die LLC seit ${monate} Monaten unmittelbar zu mindestens ${anteil} einer Gesellschaft in Deutschland, kann für Ausschüttungen die Befreiung nach Art. 10 Abs. 3 in Betracht kommen.`,
    hinweisUsPerson: "Auch wer genug Tage in den USA verbringt (Substantial Presence Test), gilt als US-Person.",
    hinweisImy: "Ist die Gesellschaft in ihrem Staat steuerlich transparent, machen die Gesellschafter das Abkommen mit ihren eigenen Formularen geltend.",
    stand: (d: string) => `Stand der Zahlen: ${d}; Sätze laut IRS-Tabelle 1 (Fassung Mai 2023), Formulare W-8BEN und W-8BEN-E in der Fassung 10/2021, W-9 in der Fassung 03/2024.`,
    orientierung: "Das Ergebnis ist eine Orientierung nach Ihren Angaben, keine Steuerauskunft. Den Satz wendet der Zahlende an; Ihren Fall mit Ihrem Steuerberater abstimmen.",
    // Termin
    terminTitel: (f: string) => `${f} erneuern`,
    terminText: (f: string, von: string, bis: string) => `Ihr ${f} vom ${von} gilt bis ${bis}. Geben Sie dem Zahlenden vorher ein neues Formular.`,
    terminTitelGes: "Formulare der Gesellschafter erneuern",
    terminTextGes: (von: string, bis: string) => `Die Formulare W-8BEN und W-8BEN-E der Gesellschafter vom ${von} gelten bis ${bis}.`,
  },
  en: {
    land: { de: "Germany", at: "Austria", ch: "Switzerland" } as Record<Land, string>,
    landNom: { de: "Germany", at: "Austria", ch: "Switzerland" } as Record<Land, string>,
    artikel: artEn,
    formTitel: {
      w8ben: "Certificate of Foreign Status of Beneficial Owner (Individuals)",
      w8bene: "Certificate of Status of Beneficial Owner (Entities)",
      w8imy: "for the partnership, plus the forms of its partners",
      f8233: "or W-4 for wages; not W-8BEN",
      "w9-person": "Request for Taxpayer Identification Number and Certification",
      "w9-llc": "Request for Taxpayer Identification Number and Certification",
    } as Record<W8Formular, string>,
    formular: "Your form",
    wer: "Who provides and signs it",
    werText: {
      selbst: "You, in your own name",
      gesellschaft: "Your company as beneficial owner, signed by an authorised representative",
      "inhaber-person": "You as owner, in your own name — not the LLC",
      "inhaber-gesellschaft": "Your company as owner — not the LLC",
      "inhaber-us": "You, as a US person, in your own name — not the LLC",
      llc: "The LLC itself, signed by an authorised person",
      personengesellschaft: "The partnership provides a W-8IMY, and each partner provides its own form",
      "us-person": "You, as a US person",
    } as Record<W8Wer, string>,
    abgabe: "Submit it to",
    abgabeW8: "the payer (withholding agent), never the IRS",
    abgabeW9: "the requester, never the IRS",
    satzLabel: "US withholding tax under the treaty",
    befreit: "exempt",
    befreitBedingt: "exempt if the conditions are met",
    keineUs: "not applicable: not US-source income",
    einzelfall: "depends on the case",
    usPerson: "no treaty rate (US person)",
    llcSatz: "no treaty rate for the LLC (US person)",
    satzHinweis: (art: string, land: string) => `${art} of the treaty with ${land}, according to IRS Table 1`,
    satzLlc: (s: string, land: string) => `${s} if ${land} treats the LLC as transparent`,
    mutterHinweis: (direkt: string) => `${artEn(ARTIKEL.mutter.nr, ARTIKEL.mutter.abs)}; otherwise ${direkt} under ${artEn(ARTIKEL.dividende.nr, ARTIKEL.dividende.abs)}`,
    keineUsHinweis: "the place where the service is performed counts, not where the payer is based (IRS Publication 515)",
    einzelfallHinweis: "check this with your tax adviser",
    persGesellschafterHinweis: "for partners who are individuals; each partner’s own form applies",
    inhaberGesHinweis: (direkt: string, anteil: string) => `${direkt} with a direct holding of at least ${anteil} of the voting stock (line 15)`,
    ohne: "Without a valid form",
    ohneW8: `${p(Z.gesetzlich.wert, "en")} on certain US-source income; depending on the payment, ${p(Z.backup.wert, "en")} backup withholding instead`,
    ohneW9: `${p(Z.backup.wert, "en")} backup withholding if the tax number is missing or does not match the name`,
    gueltig: "Valid until",
    gueltigHinweis: (d: string) => `signed on ${d}; end of the ${ordnung(Z.gueltigJahre.wert, "en")} following calendar year`,
    gueltigW9: "the form sets no expiry date; a new form if the name or tax number changes",
    gueltigGesellschafter: "Partners’ forms valid until",
    datumFeld: "Date of signature in US format",
    datumHinweis: "MM-DD-YYYY, as the form requires",
    aenderung: "If anything changes",
    aenderungWert: `a new form within ${wort(Z.aenderungTage.wert, "en")} days, for example after a move to another country`,
    ausschuettung: "Forms provided to the LLC",
    ausschuettungWert: {
      person: "the owner’s W-8BEN; dividends under the treaty {d}",
      gesellschaft: "the owner’s W-8BEN-E; dividends under the treaty {d}",
      mehrere: "a W-8BEN or W-8BEN-E from each member",
    },
    ausschuettungHinweisCorp: "the LLC is itself the payer when it makes distributions",
    ausschuettungHinweisP: "the LLC itself withholds tax on income from a US trade or business (section 1446)",
    kopfZeilen: ["Line", "What to enter"],
    kopfFormulare: ["Form", "Purpose or who"],
    zeile: (z: string) => `Line ${z}`,
    teil: (t: string) => `Part ${t}`,
    bene: {
      z1: "Your company’s name as shown in the commercial register, for example “Muster GmbH”.",
      z1Llc: "The name of your company (the owner) as shown in the commercial register, not the name of the LLC: the LLC is disregarded for tax purposes (disregarded entity).",
      z2: (l: string) => `Country of incorporation: “${l}”.`,
      z3: "Usually left blank. An LLC’s name only goes here if it has its own GIIN (financial institutions).",
      z3Llc: "Left blank as long as the LLC has no GIIN of its own; you enter the LLC’s name on line 10.",
      z4: "“Corporation”. Under US tax rules, a GmbH or UG is treated as a corporation without an election, and an AG always is (26 CFR § 301.7701-2 and -3). The additional question on hybrid entities stays blank.",
      z5Aktiv: "“Active NFFE”, then complete Part XXV.",
      z5Passiv: "“Passive NFFE”, then complete Part XXVI.",
      z5Offen: `“Active NFFE” (Part XXV) if less than ${p(Z.passivGrenze.wert, "en")} of the prior year’s income and of the assets are passive; otherwise “Passive NFFE” (Part XXVI).`,
      z6: (l: string) => `Address of the registered office in ${l}; no P.O. box and no in-care-of address other than the registered address.`,
      z7: "Mailing address, only if it differs from line 6.",
      z8Abkommen: "US tax number (EIN), if you have one. Otherwise the tax number on line 9b is enough for the treaty rate.",
      z8Ohne: "US tax number (EIN) only where the instructions require it, for example for the treaty rate without a tax number on line 9b.",
      z9a: "GIIN: for financial institutions only; left blank for an active NFFE or a passive NFFE.",
      z9b: (l: string) => `The tax number issued to your company in ${l} (foreign TIN).`,
      z10: "Optional, for example your supplier or contract number with the payer.",
      z10Llc: "The LLC’s name, if the payment is made in the LLC’s name.",
      z14a: (l: string) => `“${l}” as the country of residence; tick the box.`,
      z14aOhne: "Left blank: you are not claiming treaty benefits for services performed outside the US.",
      z14aGewinne: (l: string) => `“${l}”, if you claim treaty benefits for business profits without a US permanent establishment.`,
      z14b: (lob: number, l: string) => `Tick the box and select the limitation on benefits test your company meets (${artEn(lob)} of the treaty). For a company with its own business operations, mainly two are relevant: “Company with an item of income that meets active trade or business test” (an active business in ${l}, with the income connected to it) or “Company that meets the ownership and base erosion test” (more than half of the vote and value owned by qualifying residents of ${l}). Your tax adviser can confirm which test applies.`,
      z14bOhne: "Left blank.",
      z15Leer: "Left blank: the rate already follows from line 14.",
      z15Direkt: (anteil: string, satz: string) => `“Article ${ARTIKEL.dividende.nr}(${ARTIKEL.dividende.abs})(${ARTIKEL.dividende.buchst})”, rate ${satz}, “dividends”; as the condition: a direct holding of at least ${anteil} of the voting stock of the paying company.`,
      z15Mutter: (anteil: string, monate: string, lob: number) => `“Article ${ARTIKEL.mutter.nr}(${ARTIKEL.mutter.abs})”, a zero in the rate box, “dividends”; as the condition: a direct holding of at least ${anteil} of the voting power for the ${monate}-month period ending on the date entitlement to the dividend is determined, and the requirements of ${artEn(lob, ARTIKEL.lobDeAbs.abs, ARTIKEL.lobDeAbs.buchst)}${ARTIKEL.lobDeAbs.doppel.map((x) => `(${x})`).join(" and ")} and (${ARTIKEL.lobDeAbs.abs2}).`,
      z15InhaberDividende: (anteil: string, satz: string) => `Only for the rate of ${satz}: “Article ${ARTIKEL.dividende.nr}(${ARTIKEL.dividende.abs})(${ARTIKEL.dividende.buchst})” and, as the condition, a direct holding of at least ${anteil} of the voting stock.`,
      z15Film: (film: string) => `Give ${artEn(ARTIKEL.lizenz.nr, ARTIKEL.lizenz.abs)} and the type of royalty, for example software or a patent. This is needed because the treaty with Austria sets ${film} for film and television (${artEn(ARTIKEL.film.nr, ARTIKEL.film.abs)}).`,
      z15Gewinne: `For business profits without a US permanent establishment: give ${artEn(ARTIKEL.gewinne.nr)} of the treaty and state that there is no permanent establishment in the US; check this with your tax adviser.`,
      teilAktiv: `Tick line 39: less than ${p(Z.passivGrenze.wert, "en")} passive income in the prior year, less than ${p(Z.passivGrenze.wert, "en")} passive assets, not a financial institution.`,
      teilPassiv: "Tick line 40a, plus 40b (no substantial US owners) or 40c with the US owners in Part XXIX.",
      teilOffen: "Part XXV (line 39) for an active NFFE, Part XXVI (line 40a with 40b or 40c) for a passive NFFE.",
      teilOffenName: "XXV or XXVI",
      z30: (d: string) => `Signature of an authorised representative, printed name, date in US format: ${d}; tick the box confirming capacity to sign.`,
    },
    ben: {
      z1: "Your name as the beneficial owner.",
      z1Llc: "Your name, not the LLC’s: as sole owner, you are treated as the beneficial owner.",
      z2: (l: string) => `Your citizenship in English, for example “${l}”. With two citizenships, the country of which you are a citizen and in which you live.`,
      z3: (l: string) => `Your residential address in ${l}; no P.O. box, no in-care-of address, not the address of a financial institution.`,
      z4: "Mailing address, only if it differs from line 3.",
      z5: "SSN or ITIN, if you have one; the line does not ask for an EIN. Otherwise the tax number on line 6a is enough for the treaty rate.",
      z6a: (l: string) => `Your personal tax number issued by ${l} (foreign TIN).`,
      z6b: "Only tick this if the law of your country does not require you to have a tax number.",
      z7: "Optional, for example a customer number with the payer.",
      z7Llc: "The LLC’s name, if the payment is made in the LLC’s name.",
      z8: "Date of birth in the format MM-DD-YYYY (04-15-1956 for 15 April 1956), if the payer asks for it.",
      z9: (l: string) => `“${l}” as the country of residence for treaty purposes.`,
      z9Ohne: "Left blank: without US-source income you are not claiming treaty benefits.",
      z10Leer: "Left blank: the rate already follows from line 9.",
      z10Ohne: "Left blank.",
      z10Film: (film: string) => `Give ${artEn(ARTIKEL.lizenz.nr, ARTIKEL.lizenz.abs)} and the type of royalty, for example copyright in a text or in software. This is needed because the treaty with Austria sets ${film} for film and television.`,
      z3Teil: (d: string) => `Signature, printed name, date in US format: ${d}; tick the box confirming capacity to sign.`,
    },
    neun: {
      z1Person: "Your name as shown on your US tax return.",
      z2Inhaber: "The LLC’s name (disregarded entity).",
      z3aPerson: "The box “Individual/sole proprietor”.",
      z4Person: "Left blank: individuals are generally not exempt from backup withholding.",
      z56Person: "Your address.",
      teil1Person: "Your SSN; the ITIN only if you are not eligible for an SSN.",
      z1Llc: "The LLC’s name as shown on its tax return, for example “Muster LLC”.",
      z2Llc: "Trade name, only if different.",
      z3aLlc: (code: string, name: string) => `The box “LLC” and the code ${code} (${name}).`,
      z3bP: "Only tick this if the LLC provides the form to a partnership, trust or estate in which it holds an interest and the LLC has foreign members.",
      z3bC: "Left blank: the line only applies to partnerships, trusts and estates and to LLCs with the code P.",
      z4P: "Left blank: the list of codes does not include partnerships.",
      z4C: "Exempt payee code 5 (corporation) applies to certain payments, such as interest and dividends, but not to payment card or third-party network transactions.",
      z56Llc: "The LLC’s address.",
      teil1Llc: "The LLC’s EIN, not a member’s SSN or ITIN.",
      teil2: "Signature and date.",
      teil2Llc: "Signature of an authorised person and date.",
    },
    f8233: [
      ["Form 8233", "Treaty exemption for pay for personal services performed in the US"],
      ["Form W-4", "Wages as an employee in the US"],
      ["Form W-8ECI", "Income from a US trade or business that is not pay for personal services"],
    ],
    imy: [
      ["W-8IMY", "the partnership itself"],
      ["W-8BEN", "each partner who is an individual"],
      ["W-8BEN-E", "each partner that is a company"],
      ["W-8BEN-E instead of W-8IMY", "if the partnership is itself liable to tax as a resident of its country (hybrid entity) and claims treaty benefits; also solely to document its FATCA status to a financial institution or to identify itself as the payee to a payment service (section 6050W)"],
    ],
    ampelSatz: (f: string, s: string) => `Based on your answers, Form ${f} applies. The IRS table provides for ${s} instead of ${p(Z.gesetzlich.wert, "en")} if the treaty conditions are met and the form is in place before the payment.`,
    ampelBefreit: (f: string) => `Based on your answers, Form ${f} applies. The IRS table provides an exemption under the treaty for this payment if the treaty conditions are met; without a form, ${p(Z.gesetzlich.wert, "en")} applies.`,
    ampelLlcSatz: (f: string, s: string, land: string) => `Based on your answers, Form ${f} applies. The IRS table provides for ${s} instead of ${p(Z.gesetzlich.wert, "en")}, but for payments to the LLC only if ${land} also treats the LLC as fiscally transparent.`,
    ampelLlcBefreit: (f: string, land: string) => `Based on your answers, Form ${f} applies. The IRS table provides an exemption, but for payments to the LLC only if ${land} also treats the LLC as fiscally transparent.`,
    ampelKeineUs: (f: string) => `Based on your answers, Form ${f} applies. Services performed outside the US are not US-source income; the form shows that the payment does not go to a US person.`,
    ampelMutter: (anteil: string, monate: string, lob: number) => `Based on your answers, Form W-8BEN-E applies. The exemption under ${artEn(ARTIKEL.mutter.nr, ARTIKEL.mutter.abs)} requires a direct holding of at least ${anteil} of the voting power for ${monate} months and the conditions of ${artEn(lob)}; complete line 15.`,
    ampelEinzelfall: (f: string) => `Services performed in the US are US-source income. Your tax adviser can confirm whether ${f} or another form applies.`,
    ampelUsPerson: (l: string) => `As a US person, you provide a W-9, even if you live in ${l}. A W-8 would be an incorrect statement.`,
    ampelImy: "A partnership generally does not provide a W-8BEN-E but a W-8IMY together with its partners’ forms.",
    ampelLlcC: "Based on your answers, the LLC itself provides a W-9, with the code C.",
    ampelLlcP: "Based on your answers, the LLC itself provides a W-9, with the code P. In turn, it collects the W-8BEN or W-8BEN-E forms of its members.",
    hinweisAnrechnung: (l: string) => `The treaty rate only concerns withholding in the US. Taxation in ${l} remains; discuss the credit with your tax adviser.`,
    hinweisBefreit: (l: string) => `The exemption only concerns withholding in the US; taxation in ${l} remains.`,
    hinweisReit: "Special rules apply under the treaty to dividends from REITs and from regulated investment companies (RICs).",
    hinweisZinsen: (de: boolean) => `For contingent interest that is not portfolio interest, the IRS table gives a withholding rate of ${p(Z.bedingteZinsen.wert, "en")}${de ? "; for Germany, the same footnote refers to the dividends article of the treaty" : ""}.`,
    hinweisSoftware: "The IRS table generally treats royalties for software as copyright royalties.",
    hinweisDrittstaat: `Austria: ${p(Z.drittstaatAt.wert, "en")} if the income is attributable to a permanent establishment in a third country, the tax paid there is less than ${p(Z.drittstaatGrenzeAt.wert, "en")} of the Austrian tax and the income is not derived from an active business there (IRS table, footnote ss).`,
    hinweisDirektAtCh: (d: string) => `For Austria and Switzerland, the IRS table gives no rate lower than ${d} for dividends paid to companies.`,
    hinweisKeineUs: "US payers ask for the form anyway: it documents your status as a foreign person to the payer.",
    hinweisWaren: `If a US customer asks for the form for deliveries of goods, the same applies: according to IRS Publication 515, gains from the sale of property are not FDAP income, to which the ${p(Z.gesetzlich.wert, "en")} rate refers.`,
    hinweisUsa: "Working in the US gives rise to US-source income. Individuals use Form 8233 or W-4 for this, and companies with income from a US trade or business use Form W-8ECI.",
    hinweisGewinne: "Without a permanent establishment in the US, a company can claim the business profits article on line 15 of the W-8BEN-E.",
    hinweisLlcTransparent: "The LLC does not provide a W-8 of its own: for US tax purposes it is a disregarded entity, and its owner provides the form. According to Form W-9, this also applies if the owner has a US tax number.",
    hinweisLlcAbkommen: (l: string) => `You can only claim the treaty rate on payments to the LLC if ${l} also treats the LLC as fiscally transparent (US regulations on treaty entitlement, see sources). If ${l} classifies the LLC as a company, the treaty rate does not apply to these payments; have your tax adviser confirm the classification.`,
    hinweisLlcUsInhaber: "The LLC does not provide a form of its own: for US tax purposes it is a disregarded entity. You provide the W-9 with your name on line 1 and enter the LLC’s name on line 2.",
    hinweisLlcCorp: "When the LLC makes distributions to its owners, it is itself the payer: the owners provide the LLC with their W-8BEN or W-8BEN-E.",
    hinweisLlcP: "If the LLC has income from a US trade or business, it withholds tax for foreign members itself (section 1446). Your members provide the LLC with their W-8BEN or W-8BEN-E for this.",
    hinweisLlcMutterDe: (anteil: string, monate: string) => `If a company in Germany has directly owned at least ${anteil} of the LLC for ${monate} months, the exemption under Art. 10(3) may be available for distributions.`,
    hinweisUsPerson: "Anyone who spends enough days in the US (substantial presence test) also counts as a US person.",
    hinweisImy: "If the partnership is fiscally transparent in its own country, the partners claim treaty benefits with their own forms.",
    stand: (d: string) => `Figures as at ${d}; rates according to IRS Table 1 (May 2023 version), Forms W-8BEN and W-8BEN-E in the 10/2021 revision, W-9 in the 03/2024 revision.`,
    orientierung: "The result is guidance based on your answers, not a tax ruling. The payer applies the rate; discuss your case with your tax adviser.",
    terminTitel: (f: string) => `Renew ${f}`,
    terminText: (f: string, von: string, bis: string) => `Your ${f} dated ${von} is valid until ${bis}. Provide the payer with a new form before then.`,
    terminTitelGes: "Renew the partners’ forms",
    terminTextGes: (von: string, bis: string) => `The partners’ W-8BEN and W-8BEN-E forms dated ${von} are valid until ${bis}.`,
  },
};

// ── Rechnen ─────────────────────────────────────────────────────────────────
type Zeile = NonNullable<WerkzeugErgebnis["zeilen"]>[number];

function rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp];
  const f = bestimme(e);
  const form = FORM_NAME[f.formular];
  const landName = t.land[f.land];
  const formLand = LAND_FORMULAR[f.land];
  const s = SAETZE[f.land];
  const datum = String(e.datum);
  const ablauf = w8Ablauf(datum);
  const d = (iso: string) => datumText(iso, sp);
  const pp = (n: number) => p(n, sp);
  const anteil = pp(s.direktAnteil);
  const mutterAnteil = pp(Z.mutterAnteilDe.wert);
  const mutterMonate = wort(Z.mutterMonateDe.wert, sp);
  const film = pp(Z.filmAt.wert);
  /** Inhaber einer in den USA transparenten LLC: Satz laut Abkommen nur, wenn auch sein Staat die LLC als transparent
   *  behandelt (Treas. Reg. § 1.894-1(d)(1)). */
  const llcInhaber = f.wer === "inhaber-person" || f.wer === "inhaber-gesellschaft";
  const landNom = t.landNom[f.land];
  const llcWert = (w: string) => (llcInhaber ? t.satzLlc(w, landNom) : w);

  // Satz laut Abkommen als Zeile
  const satzZeile = (): Zeile => {
    const sz = f.satz;
    if (sz.art === "satz") {
      const a = ARTIKEL[sz.artikel];
      const art = t.artikel(a.nr, a.abs);
      if (f.wer === "inhaber-gesellschaft") return { label: t.satzLabel, wert: llcWert(pp(sz.prozent)), hinweis: t.inhaberGesHinweis(pp(s.direkt), anteil) };
      if (f.formular === "w8imy") return { label: t.satzLabel, wert: pp(sz.prozent), hinweis: t.persGesellschafterHinweis };
      return { label: t.satzLabel, wert: llcWert(pp(sz.prozent)), hinweis: t.satzHinweis(art, landName) };
    }
    if (sz.art === "befreit") {
      if (sz.artikel === "mutter") return { label: t.satzLabel, wert: t.befreitBedingt, hinweis: t.mutterHinweis(pp(s.direkt)) };
      const a = sz.artikel === "zinsen" ? ARTIKEL.zinsen : ARTIKEL.lizenz;
      const hinweis = f.formular === "w8imy" ? t.persGesellschafterHinweis : t.satzHinweis(t.artikel(a.nr, a.abs), landName);
      return { label: t.satzLabel, wert: llcWert(t.befreit), hinweis };
    }
    if (sz.art === "keine-us") return { label: t.satzLabel, wert: t.keineUs, hinweis: t.keineUsHinweis };
    if (sz.art === "einzelfall") return { label: t.satzLabel, wert: t.einzelfall, hinweis: t.einzelfallHinweis };
    return { label: t.satzLabel, wert: f.formular === "w9-llc" ? t.llcSatz : t.usPerson };
  };

  const istW8 = f.formular === "w8ben" || f.formular === "w8bene";
  const abkommen = f.satz.art === "satz" || f.satz.art === "befreit";

  // ── Ergebniszeilen
  const zeilen: Zeile[] = [
    { label: t.formular, wert: form, hinweis: t.formTitel[f.formular] },
    { label: t.wer, wert: t.werText[f.wer] },
    { label: t.abgabe, wert: f.formular.startsWith("w9") ? t.abgabeW9 : t.abgabeW8 },
    satzZeile(),
    { label: t.ohne, wert: f.formular.startsWith("w9") ? t.ohneW9 : t.ohneW8 },
  ];
  if (istW8) {
    zeilen.push(
      { label: t.gueltig, wert: d(ablauf), hinweis: t.gueltigHinweis(d(datum)) },
      { label: t.datumFeld, wert: usDatum(datum), hinweis: t.datumHinweis },
      { label: t.aenderung, wert: t.aenderungWert },
    );
  } else if (f.formular === "w8imy") {
    zeilen.push({ label: t.gueltigGesellschafter, wert: d(ablauf), hinweis: t.gueltigHinweis(d(datum)) }, { label: t.aenderung, wert: t.aenderungWert });
  } else if (f.formular === "w9-person" || f.formular === "w9-llc") {
    zeilen.push({ label: t.gueltig, wert: t.gueltigW9 });
  }
  if (f.formular === "w9-llc") {
    const div = f.inhaber === "gesellschaft" ? pp(s.direkt) : pp(s.dividende);
    const wert = f.inhaber === "mehrere" ? t.ausschuettungWert.mehrere : (f.inhaber === "gesellschaft" ? t.ausschuettungWert.gesellschaft : t.ausschuettungWert.person).replace("{d}", div);
    zeilen.push({ label: t.ausschuettung, wert, hinweis: f.code === "C" ? t.ausschuettungHinweisCorp : t.ausschuettungHinweisP });
  }

  // ── Tabelle: Zeile für Zeile (oder die Formulare im Überblick)
  const z = (nr: string, text: string): string[] => [t.zeile(nr), text];
  const teil = (nr: string, text: string): string[] => [t.teil(nr), text];
  let tabelle: NonNullable<WerkzeugErgebnis["tabelle"]>;
  if (f.formular === "w8bene") {
    const llc = f.wer === "inhaber-gesellschaft";
    const b = t.bene;
    const z5 = llc ? b.z5Offen : f.passiv ? b.z5Passiv : b.z5Aktiv;
    const z14a = abkommen ? b.z14a(formLand) : f.satz.art === "einzelfall" ? b.z14aGewinne(formLand) : b.z14aOhne;
    const z14b = abkommen || f.satz.art === "einzelfall" ? b.z14b(s.lob, landName) : b.z14bOhne;
    const z15 = f.satz.art === "befreit" && f.satz.artikel === "mutter" ? b.z15Mutter(mutterAnteil, mutterMonate, Z.lobDe.wert)
      : f.einkunft === "dividenden" && llc ? b.z15InhaberDividende(anteil, pp(s.direkt))
      : f.einkunft === "dividenden" && f.beteiligung !== "unter-10" ? b.z15Direkt(anteil, pp(s.direkt))
      : f.einkunft === "lizenzen" && f.land === "at" ? b.z15Film(film)
      : f.satz.art === "einzelfall" ? b.z15Gewinne
      : b.z15Leer;
    const teilZeile = llc ? teil(b.teilOffenName, b.teilOffen) : f.passiv ? teil("XXVI", b.teilPassiv) : teil("XXV", b.teilAktiv);
    tabelle = {
      kopf: [...t.kopfZeilen],
      zeilen: [
        z("1", llc ? b.z1Llc : b.z1), z("2", b.z2(formLand)), z("3", llc ? b.z3Llc : b.z3), z("4", b.z4), z("5", z5),
        z("6", b.z6(landName)), z("7", b.z7), z("8", abkommen ? b.z8Abkommen : b.z8Ohne), z("9a", b.z9a), z("9b", b.z9b(landName)),
        z("10", llc ? b.z10Llc : b.z10), z("14a", z14a), z("14b", z14b), z("15", z15), teilZeile, teil("XXX", b.z30(usDatum(datum))),
      ],
      ...(llc ? { hervor: 0 } : {}),
    };
  } else if (f.formular === "w8ben") {
    const llc = f.wer === "inhaber-person";
    const b = t.ben;
    tabelle = {
      kopf: [...t.kopfZeilen],
      zeilen: [
        z("1", llc ? b.z1Llc : b.z1), z("2", b.z2(formLand)), z("3", b.z3(landName)), z("4", b.z4), z("5", b.z5),
        z("6a", b.z6a(t.landNom[f.land])), z("6b", b.z6b), z("7", llc ? b.z7Llc : b.z7), z("8", b.z8),
        z("9", abkommen ? b.z9(formLand) : b.z9Ohne), z("10", f.einkunft === "lizenzen" && f.land === "at" ? b.z10Film(film) : abkommen ? b.z10Leer : b.z10Ohne),
        teil("III", b.z3Teil(usDatum(datum))),
      ],
      ...(llc ? { hervor: 0 } : {}),
    };
  } else if (f.formular === "w9-person") {
    const n = t.neun;
    const inhaberUs = f.wer === "inhaber-us";
    tabelle = {
      kopf: [...t.kopfZeilen],
      zeilen: [
        z("1", n.z1Person), ...(inhaberUs ? [z("2", n.z2Inhaber)] : []), z("3a", n.z3aPerson), z("4", n.z4Person), z("5–6", n.z56Person),
        teil("I", n.teil1Person), teil("II", n.teil2),
      ],
    };
  } else if (f.formular === "w9-llc") {
    const n = t.neun;
    const code = f.code ?? "P";
    tabelle = {
      kopf: [...t.kopfZeilen],
      zeilen: [
        z("1", n.z1Llc), z("2", n.z2Llc), z("3a", n.z3aLlc(code, code === "C" ? "C corporation" : "Partnership")),
        z("3b", code === "P" ? n.z3bP : n.z3bC), z("4", code === "C" ? n.z4C : n.z4P), z("5–6", n.z56Llc), teil("I", n.teil1Llc), teil("II", n.teil2Llc),
      ],
    };
  } else if (f.formular === "f8233") {
    tabelle = { kopf: [...t.kopfFormulare], zeilen: t.f8233.map((r) => [...r]) };
  } else {
    tabelle = { kopf: [...t.kopfFormulare], zeilen: t.imy.map((r) => [...r]) };
  }

  // ── Einschätzung
  const sz = f.satz;
  let ampel: WerkzeugErgebnis["ampel"];
  if (f.formular === "w9-person") ampel = { stufe: "gelb", text: t.ampelUsPerson(landName) };
  else if (f.formular === "w9-llc") ampel = f.code === "C" ? { stufe: "gruen", text: t.ampelLlcC } : { stufe: "gelb", text: t.ampelLlcP };
  else if (f.formular === "w8imy") ampel = { stufe: "gelb", text: t.ampelImy };
  else if (sz.art === "einzelfall") ampel = { stufe: "gelb", text: t.ampelEinzelfall(f.formular === "f8233" ? FORM_NAME.f8233 : FORM_NAME.w8bene) };
  else if (sz.art === "befreit" && sz.artikel === "mutter") ampel = { stufe: "gelb", text: t.ampelMutter(mutterAnteil, mutterMonate, Z.lobDe.wert) };
  else if (llcInhaber && sz.art === "befreit") ampel = { stufe: "gelb", text: t.ampelLlcBefreit(form, landNom) };
  else if (llcInhaber && sz.art === "satz") ampel = { stufe: "gelb", text: t.ampelLlcSatz(form, pp(sz.prozent), landNom) };
  else if (sz.art === "befreit") ampel = { stufe: "gruen", text: t.ampelBefreit(form) };
  else if (sz.art === "satz") ampel = { stufe: "gruen", text: t.ampelSatz(form, pp(sz.prozent)) };
  else ampel = { stufe: "gruen", text: t.ampelKeineUs(form) };

  // ── Hinweise
  const hinweise: string[] = [];
  if (f.formular === "w9-person") hinweise.push(t.hinweisUsPerson);
  if (f.wer === "inhaber-us") hinweise.push(t.hinweisLlcUsInhaber);
  if (f.formular === "w8imy") hinweise.push(t.hinweisImy);
  if (llcInhaber) hinweise.push(t.hinweisLlcTransparent, ...(abkommen ? [t.hinweisLlcAbkommen(landNom)] : []));
  if (f.formular === "w9-llc") {
    hinweise.push(f.code === "C" ? t.hinweisLlcCorp : t.hinweisLlcP);
    if (f.code === "C" && f.inhaber === "gesellschaft" && f.land === "de") hinweise.push(t.hinweisLlcMutterDe(mutterAnteil, mutterMonate));
  }
  if (!f.formular.startsWith("w9")) {
    if (f.einkunft === "dividenden") {
      hinweise.push(t.hinweisReit);
      if (f.wer === "gesellschaft" && f.beteiligung === "ab-80" && f.land !== "de") hinweise.push(t.hinweisDirektAtCh(pp(s.direkt)));
    }
    if (f.einkunft === "zinsen") hinweise.push(t.hinweisZinsen(f.land === "de"));
    if (f.einkunft === "lizenzen") hinweise.push(t.hinweisSoftware);
    if ((f.einkunft === "zinsen" || f.einkunft === "lizenzen") && f.land === "at") hinweise.push(t.hinweisDrittstaat);
    if (f.einkunft === "leistungen-ausland") hinweise.push(t.hinweisKeineUs, t.hinweisWaren);
    if (f.einkunft === "leistungen-usa") hinweise.push(t.hinweisUsa, ...(f.formular === "w8bene" ? [t.hinweisGewinne] : []));
    if (abkommen) hinweise.push(f.satz.art === "befreit" ? t.hinweisBefreit(t.land[f.land]) : t.hinweisAnrechnung(t.land[f.land]));
  }
  hinweise.push(t.stand(d(STAND)), t.orientierung);

  // ── Termin: Ablauf des W-8 (bei der Personengesellschaft: Formulare der Gesellschafter)
  const termine: NonNullable<WerkzeugErgebnis["termine"]> = istW8
    ? [{ titel: t.terminTitel(form), datum: ablauf, text: t.terminText(form, d(datum), d(ablauf)), schluessel: "ablauf" }]
    : f.formular === "w8imy"
      ? [{ titel: t.terminTitelGes, datum: ablauf, text: t.terminTextGes(d(datum), d(ablauf)), schluessel: "ablauf-gesellschafter" }]
      : [];

  return { ampel, zeilen, tabelle, hinweise, ...(termine.length ? { termine } : {}) };
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
const de = { p: (n: number) => p(n, "de"), w: (n: number) => wort(n, "de"), o: (n: number) => ordnung(n, "de") };
const en = { p: (n: number) => p(n, "en"), w: (n: number) => wort(n, "en"), o: (n: number) => ordnung(n, "en") };
const nurFirma = { feld: "wer", ist: ["firma"] };
const nurLlc = { feld: "wer", ist: ["llc"] };

export const WERKZEUG = definiereWerkzeug({
  key: "w8-w9-formular",
  felder: [
    { key: "wer", typ: "auswahl", label: { de: "Wer erhält die Zahlung aus den USA?", en: "Who receives the payment from the US?" },
      optionen: [
        { key: "person", label: { de: "Ich als Person (auch Einzelunternehmer)", en: "Me personally (including as a sole trader)" } },
        { key: "firma", label: { de: "Meine Gesellschaft (etwa GmbH oder KG)", en: "My company (for example a GmbH or KG)" } },
        { key: "llc", label: { de: "Meine US-LLC", en: "My US LLC" } },
      ] },
    { key: "rechtsform", typ: "auswahl", zeigeWenn: nurFirma, label: { de: "Rechtsform", en: "Legal form" },
      hilfe: { de: "Maßgeblich ist die Einordnung im US-Steuerrecht: Haften alle Gesellschafter beschränkt, gilt die Gesellschaft als Körperschaft.", en: "What counts is the classification under US tax rules: if all members have limited liability, the company is treated as a corporation." },
      optionen: [
        { key: "koerperschaft", label: { de: "Kapitalgesellschaft (GmbH, UG, AG)", en: "Corporation (GmbH, UG, AG)" } },
        { key: "personen", label: { de: "Personengesellschaft (GbR, OHG, OG, KG)", en: "Partnership (GbR, OHG, OG, KG)" } },
      ] },
    { key: "llc-art", typ: "auswahl", zeigeWenn: nurLlc, label: { de: "Gesellschafter der LLC", en: "Members of the LLC" },
      optionen: [
        { key: "single", label: { de: "ein Gesellschafter (Single-Member)", en: "one member (single-member)" } },
        { key: "multi", label: { de: "mehrere Gesellschafter (Multi-Member)", en: "several members (multi-member)" } },
      ] },
    { key: "llc-steuer", typ: "auswahl", zeigeWenn: nurLlc, label: { de: "Steuerliche Einordnung der LLC", en: "Tax classification of the LLC" },
      hilfe: { de: "Ohne Wahl ist eine LLC mit einem Gesellschafter steuerlich transparent, mit mehreren eine Partnership (26 CFR § 301.7701-3).", en: "Without an election, a single-member LLC is disregarded for tax purposes and a multi-member LLC is a partnership (26 CFR § 301.7701-3)." },
      optionen: [
        { key: "standard", label: { de: "ohne Wahl (Grundeinstellung)", en: "no election (default)" } },
        { key: "corporation", label: { de: "als Corporation besteuert (Form 8832)", en: "taxed as a corporation (Form 8832)" } },
      ] },
    { key: "eigentuemer", typ: "auswahl", zeigeWenn: [nurLlc, { feld: "llc-art", ist: ["single"] }], label: { de: "Inhaber der LLC", en: "Owner of the LLC" },
      optionen: [
        { key: "person", label: { de: "eine Person (Sie selbst)", en: "an individual (you)" } },
        { key: "gesellschaft", label: { de: "eine Gesellschaft (etwa Ihre GmbH)", en: "a company (for example your GmbH)" } },
      ] },
    // Bei der LLC zählt die Frage nur, wenn sie einer Person allein gehört (bestimme); zeigeWenn kennt nur UND.
    { key: "us-person", typ: "ja-nein", zeigeWenn: { feld: "wer", ist: ["person", "llc"] },
      label: { de: "Sind Sie US-Staatsbürger oder Inhaber einer Green Card?", en: "Are you a US citizen or green card holder?" },
      hilfe: {
        de: "Auch wer genug Tage in den USA verbringt (Substantial Presence Test), gilt als US-Person. Bei einer US-LLC zählt das nur, wenn sie Ihnen allein gehört.",
        en: "Anyone who spends enough days in the US (substantial presence test) also counts as a US person. For a US LLC, this only matters if you are its sole owner.",
      } },
    { key: "land", typ: "auswahl", label: { de: "Steuerlich ansässig in", en: "Tax resident in" },
      hilfe: { de: "Ihr Wohnsitz oder der Sitz Ihrer Gesellschaft; bei einer US-LLC der Staat ihres Inhabers oder ihrer Gesellschafter.", en: "Your residence or your company’s registered office; for a US LLC, the country of its owner or members." },
      optionen: [
        { key: "de", label: { de: "Deutschland", en: "Germany" } },
        { key: "at", label: { de: "Österreich", en: "Austria" } },
        { key: "ch", label: { de: "Schweiz", en: "Switzerland" } },
      ] },
    { key: "einkunft", typ: "auswahl", label: { de: "Wofür erhalten Sie die Zahlung?", en: "What is the payment for?" },
      hilfe: {
        de: "Überlassen Sie Software nur zur Nutzung als Dienst (SaaS), kann das eine Leistung statt einer Lizenz sein; mit Ihrem Steuerberater abstimmen. Für US-Personen und eine LLC, die selbst ein W-9 abgibt, gilt kein Abkommenssatz.",
        en: "Where software is only provided as a service (SaaS), the payment may count as a fee for services rather than a royalty; check this with your tax adviser. No treaty rate applies to US persons or to an LLC that itself provides a W-9.",
      },
      optionen: [
        { key: "dividenden", label: { de: "Dividenden einer US-Gesellschaft", en: "Dividends from a US company" } },
        { key: "zinsen", label: { de: "Zinsen aus den USA", en: "Interest from the US" } },
        { key: "lizenzen", label: { de: "Lizenzgebühren (Software, Patente, Know-how)", en: "Royalties (software, patents, know-how)" } },
        { key: "leistungen-ausland", label: { de: "Honorare für Leistungen außerhalb der USA", en: "Fees for services performed outside the US" } },
        { key: "leistungen-usa", label: { de: "Honorare für Leistungen in den USA", en: "Fees for services performed in the US" } },
      ] },
    { key: "beteiligung", typ: "auswahl", zeigeWenn: [nurFirma, { feld: "rechtsform", ist: ["koerperschaft"] }, { feld: "einkunft", ist: ["dividenden"] }],
      label: { de: "Anteil an der zahlenden US-Gesellschaft", en: "Holding in the paying US company" },
      optionen: [
        { key: "unter-10", label: { de: `weniger als ${de.p(Z.direktAnteilDe.wert)} der Stimmrechte`, en: `less than ${en.p(Z.direktAnteilDe.wert)} of the voting stock` } },
        { key: "ab-10", label: { de: `unmittelbar mindestens ${de.p(Z.direktAnteilDe.wert)} der Stimmrechte`, en: `a direct holding of at least ${en.p(Z.direktAnteilDe.wert)} of the voting stock` } },
        { key: "ab-80", label: { de: `unmittelbar mindestens ${de.p(Z.mutterAnteilDe.wert)} seit ${de.w(Z.mutterMonateDe.wert)} Monaten`, en: `a direct holding of at least ${en.p(Z.mutterAnteilDe.wert)} for ${en.w(Z.mutterMonateDe.wert)} months` } },
      ] },
    { key: "passiv", typ: "ja-nein", zeigeWenn: [nurFirma, { feld: "rechtsform", ist: ["koerperschaft"] }],
      label: { de: "Mindestens die Hälfte der Einkünfte des Vorjahres oder des Vermögens passiv?", en: "At least half of the prior year’s income or of the assets passive?" },
      hilfe: {
        de: `Passiv sind etwa Zinsen, Dividenden, Mieten und Lizenzgebühren. Nicht dazu zählen Mieten und Lizenzgebühren aus einer aktiven Geschäftstätigkeit, die zumindest teilweise eigene Mitarbeiter betreiben, etwa für selbst entwickelte Software, sowie Zinsen und Dividenden von verbundenen Gesellschaften, soweit sie aus deren nicht passiven Einkünften stammen (Treas. Reg. § 1.1472-1(c)(1)(iv)(A)(4) und (B)(1)). „Nein“ heißt: weniger als ${de.p(Z.passivGrenze.wert)} der Einkünfte des Vorjahres und des Vermögens sind passiv (Teil XXV, Active NFFE).`,
        en: `Passive income includes interest, dividends, rents and royalties. Rents and royalties derived in the active conduct of a business carried on at least partly by the company’s own employees do not count, for example for software it has developed itself, nor do interest and dividends from related companies to the extent they come from those companies’ non-passive income (Treas. Reg. § 1.1472-1(c)(1)(iv)(A)(4) and (B)(1)). “No” means less than ${en.p(Z.passivGrenze.wert)} of the prior year’s income and of the assets are passive (Part XXV, active NFFE).`,
      } },
    { key: "datum", typ: "datum", min: "2024-01-01", max: "2030-12-31", label: { de: "Tag der Unterschrift", en: "Date of signature" },
      hilfe: {
        de: `Ein W-8BEN oder W-8BEN-E gilt bis zum Ende des ${de.o(Z.gueltigJahre.wert)} Kalenderjahres nach diesem Tag.`,
        en: `A W-8BEN or W-8BEN-E is valid until the end of the ${en.o(Z.gueltigJahre.wert)} calendar year after this date.`,
      } },
  ],
  // Das Beispiel, das Google liest: eine GmbH aus Deutschland, die Software-Lizenzen an einen US-Kunden vergibt.
  vorgabe: { wer: "firma", rechtsform: "koerperschaft", "us-person": false, "llc-art": "single", "llc-steuer": "standard", eigentuemer: "person", land: "de", einkunft: "lizenzen", beteiligung: "unter-10", passiv: false, datum: "2026-11-25" },
  // Zusammen erreichen Vorgabe und Beispiele jeden Textzweig von rechne — sonst sähen die Wortwände ihn nie.
  beispiele: [
    // Person in Deutschland mit US-Aktien: W-8BEN, Dividenden 15 %.
    { wer: "person", "us-person": false, land: "de", einkunft: "dividenden", datum: "2026-03-15" },
    // US-Bürger mit Wohnsitz in Österreich: W-9.
    { wer: "person", "us-person": true, land: "at", einkunft: "dividenden", datum: "2026-11-25" },
    // Person in der Schweiz mit Zinsen: befreit.
    { wer: "person", "us-person": false, land: "ch", einkunft: "zinsen", datum: "2025-06-30" },
    // Autorin in Österreich mit Lizenzen: befreit, Zeile 10 wegen des Film-Satzes, Fußnote ss.
    { wer: "person", "us-person": false, land: "at", einkunft: "lizenzen", datum: "2026-01-01" },
    // Person in Deutschland arbeitet in den USA: Form 8233 / W-4 / W-8ECI.
    { wer: "person", "us-person": false, land: "de", einkunft: "leistungen-usa", datum: "2026-11-25" },
    // Person in der Schweiz mit Leistungen von zu Hause: keine Einkünfte aus US-Quellen.
    { wer: "person", "us-person": false, land: "ch", einkunft: "leistungen-ausland", datum: "2024-01-01" },
    // GmbH in Deutschland, Tochter seit zwölf Monaten zu mindestens 80 %: befreit nach Art. 10(3), gelb.
    { wer: "firma", rechtsform: "koerperschaft", land: "de", einkunft: "dividenden", beteiligung: "ab-80", passiv: true, datum: "2026-11-25" },
    // GmbH in Österreich mit 80 %: bleibt bei 5 %, Hinweis.
    { wer: "firma", rechtsform: "koerperschaft", land: "at", einkunft: "dividenden", beteiligung: "ab-80", passiv: false, datum: "2027-02-01" },
    // AG in der Schweiz mit 10 %: 5 %, Zeile 15, passiv.
    { wer: "firma", rechtsform: "koerperschaft", land: "ch", einkunft: "dividenden", beteiligung: "ab-10", passiv: true, datum: "2026-05-20" },
    // GmbH in Deutschland mit Streubesitz: 15 %.
    { wer: "firma", rechtsform: "koerperschaft", land: "de", einkunft: "dividenden", beteiligung: "unter-10", passiv: false, datum: "2026-11-25" },
    // GmbH in Deutschland mit Leistungen in den USA: Einzelfall, Zeile 15 Art. 7.
    { wer: "firma", rechtsform: "koerperschaft", land: "de", einkunft: "leistungen-usa", passiv: false, datum: "2026-11-25" },
    // AG in der Schweiz mit Zinsen.
    { wer: "firma", rechtsform: "koerperschaft", land: "ch", einkunft: "zinsen", passiv: true, datum: "2026-11-25" },
    // GmbH in Österreich mit Lizenzen: Zeile 15 wegen des Film-Satzes.
    { wer: "firma", rechtsform: "koerperschaft", land: "at", einkunft: "lizenzen", passiv: false, datum: "2026-11-25" },
    // GmbH in Deutschland mit Leistungen von Deutschland aus (die häufige Anfrage eines US-Kunden).
    { wer: "firma", rechtsform: "koerperschaft", land: "de", einkunft: "leistungen-ausland", passiv: false, datum: "2030-12-31" },
    // KG in Deutschland: W-8IMY mit den Formularen der Gesellschafter.
    { wer: "firma", rechtsform: "personen", land: "de", einkunft: "lizenzen", datum: "2026-11-25" },
    // OG in Österreich mit Dividenden.
    { wer: "firma", rechtsform: "personen", land: "at", einkunft: "dividenden", datum: "2026-11-25" },
    // US-LLC eines Gründers in Deutschland, Leistungen von Deutschland aus: W-8BEN des Inhabers.
    { wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "person", land: "de", einkunft: "leistungen-ausland", datum: "2026-11-25" },
    // US-LLC einer GmbH in Österreich, Dividenden: W-8BEN-E der Inhaberin.
    { wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "gesellschaft", land: "at", einkunft: "dividenden", datum: "2026-11-25" },
    // US-LLC einer GmbH in Deutschland mit Leistungen in den USA.
    { wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "gesellschaft", land: "de", einkunft: "leistungen-usa", datum: "2026-11-25" },
    // US-LLC eines Gründers in der Schweiz, Arbeit in den USA: Form 8233.
    { wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "person", land: "ch", einkunft: "leistungen-usa", datum: "2026-11-25" },
    // US-LLC eines Gründers, Zinsen: befreit nur, wenn Österreich die LLC als transparent behandelt (gelb).
    { wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "person", land: "at", einkunft: "zinsen", datum: "2026-11-25" },
    // US-LLC eines Gründers in Deutschland mit Lizenzen (Kernfall): gelb, Satz nur bei Transparenz in Deutschland.
    { wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "person", "us-person": false, land: "de", einkunft: "lizenzen", datum: "2026-11-25" },
    // US-LLC eines US-Bürgers mit Wohnsitz in Deutschland: W-9 des Inhabers, Name der LLC in Zeile 2.
    { wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "person", "us-person": true, land: "de", einkunft: "leistungen-ausland", datum: "2026-11-25" },
    // LLC als Corporation, Inhaber eine Person in der Schweiz: W-9 (C), W-8BEN an die LLC.
    { wer: "llc", "llc-art": "single", "llc-steuer": "corporation", eigentuemer: "person", land: "ch", einkunft: "dividenden", datum: "2026-11-25" },
    // LLC als Corporation, Inhaberin eine GmbH in Deutschland: W-9 (C), W-8BEN-E an die LLC, Hinweis Art. 10(3).
    { wer: "llc", "llc-art": "single", "llc-steuer": "corporation", eigentuemer: "gesellschaft", land: "de", einkunft: "dividenden", datum: "2026-11-25" },
    // LLC mit mehreren Gesellschaftern: W-9 (P), § 1446.
    { wer: "llc", "llc-art": "multi", "llc-steuer": "standard", land: "at", einkunft: "leistungen-ausland", datum: "2026-11-25" },
    // LLC mit mehreren Gesellschaftern als Corporation.
    { wer: "llc", "llc-art": "multi", "llc-steuer": "corporation", land: "de", einkunft: "lizenzen", datum: "2026-11-25" },
    // Fremde Eingabe: alles außerhalb der Grenzen → gesäubert (Vorgabe).
    { wer: "gibt-es-nicht", land: "fr", einkunft: 7, datum: "1999-02-30", passiv: "ja", beteiligung: "ab-99" },
  ],
  rechne,
  zahlen: Z,
  quellen: [Q.w8bene, Q.fw8bene, Q.w8ben, Q.fw8ben, Q.w9, Q.w9anfrage, Q.tabelle1, Q.tabelle4, Q.p515, Q.cfr2, Q.cfr3, Q.cfr894, Q.cfr1472, Q.dbaDe, Q.dbaAt, Q.dbaCh],
  // Amtliche Beispiele und die Werte der IRS-Tabelle — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    { name: "iw8bene: unterzeichnet 30.09.2014 → gültig bis 31.12.2017", pruefe: () => (w8Ablauf("2014-09-30") === "2017-12-31" ? null : w8Ablauf("2014-09-30")) },
    { name: "iw8ben: unterzeichnet 30.09.2015 → gültig bis 31.12.2018", pruefe: () => (w8Ablauf("2015-09-30") === "2018-12-31" ? null : w8Ablauf("2015-09-30")) },
    { name: "iw8ben Zeile 8: 15. April 1956 → 04-15-1956", pruefe: () => (usDatum("1956-04-15") === "04-15-1956" ? null : usDatum("1956-04-15")) },
    {
      name: "IRS-Tabelle 1: Dividenden 15 %, Direktsatz 5 % (DE, AT, CH)",
      pruefe: () => {
        const r = (["de", "at", "ch"] as Land[]).map((l) => { const a = satzLaut(l, "dividenden", false); const b = satzLaut(l, "dividenden", true, "ab-10"); return `${a.art === "satz" ? a.prozent : a.art}/${b.art === "satz" ? b.prozent : b.art}`; }).join();
        return r === "15/5,15/5,15/5" ? null : r;
      },
    },
    {
      name: "IRS-Tabelle 1: Zinsen und Lizenzen befreit (DE, AT, CH); Österreich Film & TV 10 %",
      pruefe: () => {
        const alle = (["de", "at", "ch"] as Land[]).every((l) => satzLaut(l, "zinsen", true).art === "befreit" && satzLaut(l, "lizenzen", false).art === "befreit");
        return alle && Z.filmAt.wert === 10 ? null : "Zinsen/Lizenzen nicht befreit oder Film-Satz falsch";
      },
    },
    { name: "iw8bene Zeile 15: Deutschland ab 80 % → Art. 10(3) befreit; Österreich/Schweiz bleiben bei 5 %", pruefe: () => { const de0 = satzLaut("de", "dividenden", true, "ab-80"); const at = satzLaut("at", "dividenden", true, "ab-80"); return de0.art === "befreit" && at.art === "satz" && at.prozent === 5 ? null : `${de0.art}/${at.art}`; } },
    { name: "Tabelle 1 „Other Countries“ und iw8bene: gesetzlicher Satz 30 %; Backup Withholding 24 %", pruefe: () => (Z.gesetzlich.wert === 30 && Z.backup.wert === 24 ? null : `${Z.gesetzlich.wert}/${Z.backup.wert}`) },
    { name: "fw9: Inhaber einer LLC mit einem Gesellschafter im Ausland → W-8, nicht W-9", pruefe: () => { const a = bestimme({ wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "person", land: "de", einkunft: "dividenden" }); const b = bestimme({ wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "gesellschaft", land: "de", einkunft: "zinsen" }); return a.formular === "w8ben" && b.formular === "w8bene" ? null : `${a.formular}/${b.formular}`; } },
    { name: "iw8bene: Personengesellschaft → W-8IMY; US-Person → W-9; LLC mit mehreren Gesellschaftern → W-9 (P)", pruefe: () => { const a = bestimme({ wer: "firma", rechtsform: "personen", land: "de", einkunft: "zinsen" }).formular; const b = bestimme({ wer: "person", "us-person": true, land: "de", einkunft: "zinsen" }).formular; const c = bestimme({ wer: "llc", "llc-art": "multi", "llc-steuer": "standard", land: "de", einkunft: "zinsen" }); return a === "w8imy" && b === "w9-person" && c.formular === "w9-llc" && c.code === "P" ? null : `${a}/${b}/${c.formular}${c.code}`; } },
    {
      name: "26 CFR § 1.894-1(d)(1): LLC eines Inhabers in Deutschland mit Lizenzen → Satz nur, wenn Deutschland die LLC als transparent behandelt (gelb)",
      pruefe: () => {
        const r = WERKZEUG.rechne({ wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "person", "us-person": false, land: "de", einkunft: "lizenzen", datum: "2026-11-25" }, "de");
        const satz = r.zeilen?.find((x) => x.label === T.de.satzLabel)?.wert ?? "";
        return r.ampel?.stufe === "gelb" && satz.includes("transparent") ? null : `${r.ampel?.stufe} / ${satz}`;
      },
    },
    { name: "iw8bene/fw9: US-Inhaber einer LLC mit einem Gesellschafter → W-9 des Inhabers", pruefe: () => { const a = bestimme({ wer: "llc", "llc-art": "single", "llc-steuer": "standard", eigentuemer: "person", "us-person": true, land: "de", einkunft: "lizenzen" }); return a.formular === "w9-person" && a.wer === "inhaber-us" ? null : `${a.formular}/${a.wer}`; } },
    { name: "IRS-Tabelle 1, Fußnote ss: Österreich 15 % bei Drittstaat-Betriebsstätte mit weniger als 60 % der Steuer", pruefe: () => (Z.drittstaatAt.wert === 15 && Z.drittstaatGrenzeAt.wert === 60 && Z.filmDe.wert === 0 ? null : `${Z.drittstaatAt.wert}/${Z.drittstaatGrenzeAt.wert}/${Z.filmDe.wert}`) },
    { name: "Wortregel: Fristen als Zahlwort (30 Tage, 12 Monate, drittes Jahr)", pruefe: () => (ZAHLWORT[Z.aenderungTage.wert] && ZAHLWORT[Z.mutterMonateDe.wert] && ORDNUNGSZAHL[Z.gueltigJahre.wert] ? null : "Zahlwort fehlt") },
    { name: "Vorgabe: Ablauf 31.12.2029 und Termin „ablauf“", pruefe: () => { const t0 = WERKZEUG.rechne(WERKZEUG.vorgabe, "de").termine?.[0]; return t0 && t0.datum === "2029-12-31" && t0.schluessel === "ablauf" ? null : JSON.stringify(t0); } },
  ],
});
