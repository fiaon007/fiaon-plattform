// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: KAPITALBEDARF MARKTEINTRITT USA — MIT LOHNNEBENKOSTEN (25.11.2026, E-530, Themenliste Nr. 10 und 11)
// Anleitung: ./kern.ts (Kopf) · Muster: ./delaware-franchise-tax.ts · Seite: ../e530/markteintritt-usa-kosten.ts
//
// Was es rechnet:
//   · Drei Wege in den US-Markt: Export ohne US-Gesellschaft, schlanke LLC ohne Personal, Tochter mit Team in den USA.
//   · Personal (nur Tochter): Bruttogehalt × Stellen, dazu die Arbeitgeberabgaben des Bundes — Social Security bis zur
//     Beitragsgrenze, Medicare ohne Grenze, FUTA auf die ersten 7.000 $ nach der Gutschrift — und weitere
//     Arbeitgeberkosten als eigene Annahme in Prozent (Krankenversicherung, Arbeitslosenkasse des Staats, Unfallversicherung).
//   · Büro (LLC, Tochter), Reisen in Euro (umgerechnet), Werbung, Versicherung/Buchhaltung/Recht je Jahr (alle Wege),
//     weitere Einmalkosten.
//   · Gesellschaft (LLC, Tochter): das Honorar von FIAON Global aus der Preisquelle (mit dem Auftrag, Erfolgshonorar
//     mit seinem Mindestbetrag, Jahresbetreuung je weiteres Jahr) ODER eigene Gründungs- und laufende Kosten.
//   · Laufzeit zwölf, vierundzwanzig oder sechsunddreißig Monate, Puffer nach Wahl, Kurs als Eingabe → Budget je Monat,
//     Tabelle je Planjahr in Dollar (Kapitalbedarf auch in Euro) und, mit eigenen Mitteln, wie weit sie reichen.
//
// Geprüft am 25.11.2026 an den amtlichen Texten:
//   · IRS Topic no. 751 (Stand der Seite 09.11.2026): Social Security 6,2 % Arbeitgeber und 6,2 % Arbeitnehmer,
//     Beitragsgrenze 2026 184.500 $; Medicare 1,45 % je Seite ohne Grenze; Additional Medicare Tax 0,9 % auf Löhne über
//     200.000 $ im Kalenderjahr, „There's no employer match“.
//   · Federal Register 2026-21796 vom 26.10.2026 (SSA, Cost-of-Living Increase and Other Determinations for 2027):
//     „The OASDI contribution and benefit base is $192,300 for remuneration paid in 2027“ (ssa.gov sperrt Abrufe ohne
//     Browser; das Amtsblatt gibt den Wortlaut der SSA wieder).
//   · IRS Topic no. 759 (Stand 09.11.2026): FUTA 6,0 % auf die ersten 7.000 $ je Arbeitnehmer und Jahr, Gutschrift von
//     höchstens 5,4 %, „the FUTA tax rate after credit is 0.6%“; Form 940 bis 31. Januar.
//   · US Department of Labor, FUTA Credit Reductions (aktualisiert 12.11.2026) und Tabelle „Final 2026 Credit Reductions“:
//     Kalifornien 1,5 % Kürzung für 2026; die endgültige Kürzung eines Jahres steht erst am 10. November fest.
//   · IRS, Employer shared responsibility provisions (Stand 08.08.2026): Pflicht ab durchschnittlich 50 Vollzeitstellen
//     (einschließlich Vollzeitäquivalenten) im Vorjahr.
//   · IRS Instructions for Form 5472 (Rev. 12/2024, Stand 30.04.2026): 25.000 $ Strafe je meldepflichtiger Gesellschaft;
//     ausländische Beteiligung von mindestens 25 % bzw. ausländisch gehaltene disregarded entity mit Pro-forma-Form 1120.
//   · BLS Employer Costs for Employee Compensation (Veröffentlichung 09.09.2026, Juni 2026, Archiv-Fassung mit Tabelle 1):
//     Leistungen 30,0 % der Arbeitskosten der Privatwirtschaft (14,07 $ von 46,89 $ je Arbeitsstunde); Löhne 32,82 $,
//     bezahlter Urlaub 3,54 $, Zulagen 1,88 $, Versicherungen 3,69 $, Altersvorsorge 1,57 $, Arbeitslosenkasse des
//     Staats 0,14 $, Unfallversicherung 0,43 $ — die vier Posten des Felds „weitere“ zusammen 5,83 $ = 15,2 % von 38,24 $.
//   · 26 U.S.C. 3302(c)(2)(A): Kürzung der FUTA-Gutschrift um weitere 5 % der Steuer (gerechnet zu 6 % = 0,3 Punkte) für
//     jedes weitere Jahr mit offenem Darlehen.
//   · IRS Totalization Agreements (Stand 09.10.2026): Befreiung von FICA mit Certificate of Coverage; SSA POMS
//     RS 02001.115 (Abkommen mit Deutschland): Entsendung „no more than 5 years“.
//   · BLS Occupational Outlook Handbook (Median Mai 2025): Vertrieb Großhandel/Industrie ohne technische Produkte 72.080 $,
//     technischer Vertrieb 104.920 $ (Seite vom 29.10.2026); Vertriebsleitung (sales managers) 148.270 $ (27.08.2026).
//   · USPTO Fee Schedule (gültig ab 19.01.2025, zuletzt geändert 01.11.2026): Base application 350 $ je Klasse
//     (elektronisch, Code 7017), Zuschlag 200 $ je Klasse für freie Beschreibung statt ID Manual (Code 7019);
//     37 CFR 2.11(a): Anmelder mit Sitz außerhalb der USA brauchen einen zugelassenen Anwalt.
//   · EZB, Euro-Referenzkurs vom 24.11.2026: 1 € = 1,0963 US-$.
// Das Honorar von FIAON Global kommt aus shared/fiaon-global-verkauf-preise.ts (VERKAUF_PREISE), der Mindestbetrag des
// Erfolgshonorars aus SAETZE_ERFOLG_MIN_CENTS (shared/fiaon-global-saetze.ts, Spiegel der Staffel E-505) — nie getippt.
// Jede Zahl Dritter steht EINMAL in Z — auch die Texte formatieren sie von dort.
// Wortwand: keine Ziffer vor Monaten (Laufzeit als Zahlwort, Reichweite als „bis einschließlich Monat …“), kein „bis zu“
// / „up to“ (Gutschrift „von höchstens 5,4 %“), kein „0 %“ (Option „kein Puffer“), kein „% pro Jahr“, kein
// „empfohlen“, kein „Preis“ (der feste Satz S12 mit „Endpreise“ ist erlaubt), kein „einfach“; Österreich und Schweiz
// kommen in diesem Modul nicht vor (die Seite nennt sie im Abschnitt Lohnnebenkosten und DACH).
// ═══════════════════════════════════════════════════════════════════════════
import {
  definiereWerkzeug, datumText, eurText, prozentText, usdText, zahlText,
  type WerkzeugErgebnis, type WerkzeugEingabe, type WerkzeugSprache,
} from "./kern";
import { VERKAUF_PREISE } from "../../fiaon-global-verkauf-preise";
import { SAETZE_ERFOLG_MIN_CENTS, satz } from "../../fiaon-global-saetze";

/** Tag der Prüfung an den amtlichen Texten. */
const STAND = "2026-11-25";
/** Tag des EZB-Referenzkurses, der als Vorgabe im Feld steht. */
export const KURS_DATUM = "2026-11-24";

/** Die Quellen des Werkzeugs (die Seite nennt sie in ihren `quellen`). */
export const KB_QUELLEN = {
  ss: { titel: "IRS — Topic no. 751, Social Security and Medicare withholding rates", url: "https://www.irs.gov/taxtopics/tc751" },
  grenze2027: { titel: "Federal Register — Social Security Administration, Cost-of-Living Increase and Other Determinations for 2027 (26 October 2026)", url: "https://www.federalregister.gov/documents/2026/10/26/2026-21796/cost-of-living-increase-and-other-determinations-for-2027" },
  futa: { titel: "IRS — Topic no. 759, Form 940, Employer’s Annual Federal Unemployment (FUTA) Tax Return", url: "https://www.irs.gov/taxtopics/tc759" },
  futaKuerzung: { titel: "U.S. Department of Labor — FUTA Credit Reductions", url: "https://oui.doleta.gov/unemploy/futa_credit.asp" },
  futa3302: { titel: "26 U.S.C. 3302 — Credits against tax (reduction of the FUTA credit)", url: "https://www.law.cornell.edu/uscode/text/26/3302" },
  totalisierung: { titel: "IRS — Totalization agreements", url: "https://www.irs.gov/government-entities/federal-state-local-governments/totalization-agreements" },
  pomsDe: { titel: "Social Security Administration — POMS RS 02001.115, agreement with Germany: detached workers", url: "https://secure.ssa.gov/poms.nsf/lnx/0302001115" },
  aca: { titel: "IRS — Employer shared responsibility provisions", url: "https://www.irs.gov/affordable-care-act/employers/employer-shared-responsibility-provisions" },
  f5472: { titel: "IRS — Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
  ecec: { titel: "U.S. Bureau of Labor Statistics — Employer Costs for Employee Compensation, June 2026 (release of 9 September 2026)", url: "https://www.bls.gov/news.release/archives/ecec_09092026.htm" },
  blsVertrieb: { titel: "U.S. Bureau of Labor Statistics — Occupational Outlook Handbook, Wholesale and Manufacturing Sales Representatives", url: "https://www.bls.gov/ooh/sales/wholesale-and-manufacturing-sales-representatives.htm" },
  blsLeitung: { titel: "U.S. Bureau of Labor Statistics — Occupational Outlook Handbook, Sales Managers", url: "https://www.bls.gov/ooh/management/sales-managers.htm" },
  oews: { titel: "U.S. Bureau of Labor Statistics — Occupational Employment and Wage Statistics (OEWS)", url: "https://www.bls.gov/oes/" },
  uspto: { titel: "USPTO — Fee schedule", url: "https://www.uspto.gov/learning-and-resources/fees-and-payment/uspto-fee-schedule" },
  anwalt: { titel: "37 CFR 2.11 — Requirement for representation (trade marks)", url: "https://www.law.cornell.edu/cfr/text/37/2.11" },
  ezb: { titel: "European Central Bank — Euro foreign exchange reference rates, US dollar", url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-usd.en.html" },
} as const;
const Q = KB_QUELLEN;

/** Die Zahlen Dritter — jede mit Quelle und Stand. */
const Z = {
  // Social Security und Medicare (IRS Topic 751, SSA)
  ssSatz: { wert: 6.2, quelle: Q.ss.url, stand: STAND },
  ssGrenze2026: { wert: 184_500, quelle: Q.ss.url, stand: STAND },
  ssGrenze2027: { wert: 192_300, quelle: Q.grenze2027.url, stand: STAND },
  ssGrenzeJahr: { wert: 2027, quelle: Q.grenze2027.url, stand: STAND },
  medicareSatz: { wert: 1.45, quelle: Q.ss.url, stand: STAND },
  medicareZusatz: { wert: 0.9, quelle: Q.ss.url, stand: STAND },
  medicareZusatzAb: { wert: 200_000, quelle: Q.ss.url, stand: STAND },
  // FUTA (IRS Topic 759, DOL)
  futaSatz: { wert: 6.0, quelle: Q.futa.url, stand: STAND },
  futaGutschrift: { wert: 5.4, quelle: Q.futa.url, stand: STAND },
  futaGrenze: { wert: 7_000, quelle: Q.futa.url, stand: STAND },
  futaKuerzungKalifornien: { wert: 1.5, quelle: Q.futaKuerzung.url, stand: STAND },
  futaKuerzungJahr: { wert: 2026, quelle: Q.futaKuerzung.url, stand: STAND },
  futaKuerzungSchritt: { wert: 0.3, quelle: Q.futa3302.url, stand: STAND },
  // Abkommen über Soziale Sicherheit: Entsendung aus Deutschland höchstens fünf Jahre (SSA POMS, IRS)
  entsendungJahre: { wert: 5, quelle: Q.pomsDe.url, stand: STAND },
  // Krankenversicherungspflicht großer Arbeitgeber (IRS, ACA)
  acaSchwelle: { wert: 50, quelle: Q.aca.url, stand: STAND },
  // Form 5472 (IRS)
  strafe5472: { wert: 25_000, quelle: Q.f5472.url, stand: STAND },
  beteiligung5472: { wert: 25, quelle: Q.f5472.url, stand: STAND },
  // BLS: Anteil der Leistungen an den Arbeitskosten (Juni 2026) und Gehälter (Median Mai 2025)
  ececLeistungen: { wert: 30, quelle: Q.ecec.url, stand: STAND },
  ececStunde: { wert: 46.89, quelle: Q.ecec.url, stand: STAND },
  ececLeistungStunde: { wert: 14.07, quelle: Q.ecec.url, stand: STAND },
  // BLS Tabelle 1 (Privatwirtschaft, Juni 2026, je Arbeitsstunde): Lohnbasis und die Posten des Felds „weitere“
  ececLohn: { wert: 32.82, quelle: Q.ecec.url, stand: STAND },
  ececUrlaub: { wert: 3.54, quelle: Q.ecec.url, stand: STAND },
  ececZulagen: { wert: 1.88, quelle: Q.ecec.url, stand: STAND },
  ececVersicherung: { wert: 3.69, quelle: Q.ecec.url, stand: STAND },
  ececVorsorge: { wert: 1.57, quelle: Q.ecec.url, stand: STAND },
  ececStaatAlv: { wert: 0.14, quelle: Q.ecec.url, stand: STAND },
  ececUnfall: { wert: 0.43, quelle: Q.ecec.url, stand: STAND },
  blsVertrieb: { wert: 72_080, quelle: Q.blsVertrieb.url, stand: STAND },
  blsVertriebTechnik: { wert: 104_920, quelle: Q.blsVertrieb.url, stand: STAND },
  blsVertriebsleitung: { wert: 148_270, quelle: Q.blsLeitung.url, stand: STAND },
  // Marke (USPTO, 37 CFR 2.6)
  markeJeKlasse: { wert: 350, quelle: Q.uspto.url, stand: STAND },
  markeFreitext: { wert: 200, quelle: Q.uspto.url, stand: STAND },
  // Kurs (EZB-Referenzkurs vom 24.11.2026)
  kurs: { wert: 1.0963, quelle: Q.ezb.url, stand: STAND },
} as const;

/** Das Honorar von FIAON Global in Euro — aus der Preisquelle, nie getippt. */
export const FIAON_EUR = {
  auftrag: VERKAUF_PREISE.gruendungCents / 100,
  erfolgMin: SAETZE_ERFOLG_MIN_CENTS / 100,
  jahr: VERKAUF_PREISE.jahresCents / 100,
} as const;

// ── Die Rechenwege (rein, auch einzeln geprüft) ─────────────────────────────
const cent = (x: number) => Math.round(x * 100) / 100;
/** Social Security des Arbeitgebers für ein Jahresgehalt: 6,2 % bis zur Beitragsgrenze (Vorgabe: Grenze 2027). */
export function socialSecurity(gehalt: number, grenze: number = Z.ssGrenze2027.wert): number {
  return cent((Math.min(gehalt, grenze) * Z.ssSatz.wert) / 100);
}
/** Medicare des Arbeitgebers: 1,45 % ohne Grenze (die Additional Medicare Tax trägt allein der Arbeitnehmer). */
export function medicare(gehalt: number): number {
  return cent((gehalt * Z.medicareSatz.wert) / 100);
}
/** FUTA-Satz nach der Gutschrift (6,0 % − 5,4 % = 0,6 %), auf Wunsch mit der Kürzung eines Staats. */
export function futaSatzNetto(kuerzung = 0): number {
  return Math.round((Z.futaSatz.wert - Z.futaGutschrift.wert + kuerzung) * 1000) / 1000;
}
/** FUTA des Arbeitgebers je Arbeitnehmer und Jahr: Satz nach Gutschrift auf die ersten 7.000 $. */
export function futa(gehalt: number, kuerzung = 0): number {
  return cent((Math.min(gehalt, Z.futaGrenze.wert) * futaSatzNetto(kuerzung)) / 100);
}
/** Die Arbeitgeberkosten einer Stelle im Jahr (Gehalt, Abgaben des Bundes, weitere Kosten als Prozent des Gehalts). */
export function stellenKosten(gehalt: number, weiterProzent: number): { gehalt: number; ss: number; medicare: number; futa: number; weitere: number; summe: number } {
  const ss = socialSecurity(gehalt);
  const med = medicare(gehalt);
  const fu = futa(gehalt);
  const weitere = cent((gehalt * weiterProzent) / 100);
  return { gehalt, ss, medicare: med, futa: fu, weitere, summe: cent(gehalt + ss + med + fu + weitere) };
}
/**
 * Wie viele Monate die Mittel tragen: Monat für Monat die laufenden Kosten, dazu am Beginn jedes Planjahres dessen
 * Einmal- bzw. Jahresbetrag. Ergebnis 0 = nicht einmal der erste Monat; = monate = die ganze Laufzeit.
 */
export function reichweite(monatLaufend: number, jahresStart: number[], mittel: number, monate: number): number {
  let summe = 0;
  for (let m = 1; m <= monate; m++) {
    summe += monatLaufend + ((m - 1) % 12 === 0 ? (jahresStart[(m - 1) / 12] ?? 0) : 0);
    if (summe > mittel + 1e-6) return m - 1;
  }
  return monate;
}

// ── Die Wörter (jede Zahl aus Z oder aus der Preisquelle) ──────────────────
const fmt = (sp: WerkzeugSprache) => ({
  u: (n: number) => usdText(n, sp), z: (n: number) => zahlText(n, sp), p: (n: number) => prozentText(n, sp),
  e: (n: number) => eurText(n, sp), d: (iso: string) => datumText(iso, sp), k: (n: number) => zahlText(n, sp, 4),
});
const de = fmt("de");
const en = fmt("en");
/** FUTA in Kalifornien 2026 (Satz nach gekürzter Gutschrift und Betrag je Stelle). */
export const KALIFORNIEN_SATZ = futaSatzNetto(Z.futaKuerzungKalifornien.wert);
export const KALIFORNIEN_BETRAG = futa(Z.futaGrenze.wert, Z.futaKuerzungKalifornien.wert);
/**
 * Vergleich mit gleicher Basis wie das Feld „weitere“ (BLS, Privatwirtschaft, Juni 2026, je Arbeitsstunde):
 * Versicherungen + Altersvorsorge + Arbeitslosenkasse des Staats + Unfallversicherung, geteilt durch Lohn samt bezahltem
 * Urlaub und Zulagen (das Bruttogehalt). Social Security, Medicare und FUTA rechnet der Rechner einzeln.
 */
export const ECEC_WEITERE = cent(Z.ececVersicherung.wert + Z.ececVorsorge.wert + Z.ececStaatAlv.wert + Z.ececUnfall.wert);
export const ECEC_BRUTTO = cent(Z.ececLohn.wert + Z.ececUrlaub.wert + Z.ececZulagen.wert);
export const ECEC_ANTEIL = Math.round((ECEC_WEITERE / ECEC_BRUTTO) * 1000) / 10;

type Modell = "export" | "llc" | "tochter";
/** Die Laufzeit als Zahlwort (keine Ziffer vor Monaten) — die Seite nimmt sie für Überschriften und Kurztext. */
export const LAUFZEIT_WORT = {
  de: { 12: "zwölf Monate", 24: "vierundzwanzig Monate", 36: "sechsunddreißig Monate" } as Record<number, string>,
  en: { 12: "twelve months", 24: "twenty-four months", 36: "thirty-six months" } as Record<number, string>,
};

const T = {
  de: {
    // Tabelle
    kopf: (jahre: number) => ["Kostenblock", ...Array.from({ length: jahre }, (_, i) => `Jahr ${i + 1}`), "Gesamt"],
    gehaelter: (s: number) => `Bruttogehälter (${s} ${s === 1 ? "Stelle" : "Stellen"})`,
    abgaben: "Social Security, Medicare, FUTA (Arbeitgeber)",
    weitere: (p: string | null) => (p ? `Weitere Arbeitgeberkosten (${p})` : "Weitere Arbeitgeberkosten"),
    buero: "Büro",
    reisen: (r: number) => `Reisen (${r} je Jahr)`,
    werbung: "Werbung, Messen und Vertrieb",
    fach: "Versicherung, Buchhaltung und Recht",
    gesellschaftFiaon: "Gesellschaft: Honorar FIAON Global",
    gesellschaftEigen: "Gesellschaft: Gründung und laufende Kosten",
    einmal: "Weitere Einmalkosten",
    summe: "Summe ohne Puffer",
    puffer: (p: string) => `Puffer (${p})`,
    bedarf: "Kapitalbedarf mit Puffer",
    bedarfOhne: "Kapitalbedarf ohne Puffer",
    bedarfEur: "Kapitalbedarf in Euro",
    // Zeilen
    jeStelle: "Arbeitgeberkosten je Stelle und Jahr",
    jeStelleText: (g: string, ss: string, m: string, f: string, w: string) => `Gehalt ${g} + Social Security ${ss} + Medicare ${m} + FUTA ${f} + weitere ${w}`,
    monat: "Laufende Kosten je Monat",
    monatText: { export: "Reisen, Werbung, Versicherung, Buchhaltung und Recht", llc: "Büro, Reisen, Werbung, Versicherung, Buchhaltung und Recht", tochter: "Personal, Büro, Reisen, Werbung, Versicherung, Buchhaltung und Recht" } as Record<Modell, string>,
    fiaonZeile: "Gesellschaft: FIAON Global",
    fiaonWert: (a: string, e: string, j: string | null) => `${a} mit Vertragsschluss, Erfolgshonorar mindestens ${e}${j ? `, Jahresbetreuung ${j} je weiteres Jahr` : ""}`,
    eigenZeile: "Gesellschaft: Gründung und laufende Kosten",
    eigenWert: (g: string, l: string | null) => `${g} zur Gründung${l ? `, ${l} je weiteres Jahr` : ""}`,
    gesellschaftText: (u: string) => `zusammen ${u} über die Laufzeit`,
    start: "Einmalkosten zum Start",
    summeZeile: (l: string) => `Summe für ${l} ohne Puffer`,
    bedarfText: (k: string) => `umgerechnet zu ${k} US-$ je Euro`,
    mittel: "Ihre Mittel",
    reichtGanz: (l: string) => `reichen für die geplanten Kosten der ganzen Laufzeit (${l})`,
    reichtBis: (n: number, m: number) => `reichen für die geplanten Kosten bis einschließlich Monat ${n} von ${m}`,
    reichtNicht: "reichen nicht für die Kosten des ersten Monats samt Einmalkosten",
    // Einschätzung
    ampelLeer: "Mit Ihren Angaben fallen keine Kosten an. Bitte prüfen Sie Reisen, Werbung und Einmalkosten.",
    ampelOhnePuffer: "Ohne Puffer bleibt jede Abweichung bei Gehältern, Kurs oder Zeitplan ungedeckt. Mit einem Puffer planen Sie eine Reserve dafür ein.",
    ampelGruen: (m: string, b: string, l: string, mitPuffer: boolean) => `Ihre Mittel von ${m} decken den Kapitalbedarf von ${b} für ${l}${mitPuffer ? " einschließlich Puffer" : ""}.`,
    ampelGelb: (m: string, s: string, pu: string, f: string) => `Ihre Mittel von ${m} decken die geplanten Kosten von ${s}, nicht aber den Puffer von ${pu}. Bis zum Kapitalbedarf mit Puffer fehlen ${f}.`,
    ampelRot: (m: string, n: number, mo: number, f: string, mitPuffer: boolean) => `Ihre Mittel von ${m} decken die geplanten Kosten bis einschließlich Monat ${n} von ${mo}. Bis zum Kapitalbedarf${mitPuffer ? " mit Puffer" : ""} fehlen ${f}.`,
    ampelRotNull: (m: string, x: string, f: string, mitPuffer: boolean) => `Ihre Mittel von ${m} decken nicht die Kosten des ersten Monats samt Einmalkosten von ${x}. Bis zum Kapitalbedarf${mitPuffer ? " mit Puffer" : ""} fehlen ${f}.`,
    // Hinweise
    modell: {
      export: "Export ohne US-Gesellschaft: In den USA fallen keine Gründungs- und Jahresgebühren an; die Verträge mit US-Kunden schließt Ihr Unternehmen selbst. Personal in den USA ist in diesem Weg nicht eingeplant.",
      llc: `Schlanke LLC: eine eigene US-Gesellschaft ohne Personal in den USA. Gehört sie ganz einer ausländischen Person, reicht sie jedes Jahr Form 5472 mit einer Pro-forma-Form 1120 ein, auch ohne Umsatz; für eine versäumte Meldung setzt die IRS ${de.u(Z.strafe5472.wert)} Strafe fest.`,
      tochter: `Tochter mit Team: Ihr Unternehmen in Europa hält die Anteile, das Team ist bei der US-Gesellschaft angestellt. Eine US-Gesellschaft mit ausländischer Beteiligung von mindestens ${de.p(Z.beteiligung5472.wert)} oder eine LLC im Alleineigentum Ihres Unternehmens reicht jedes Jahr Form 5472 ein; für eine versäumte Meldung setzt die IRS ${de.u(Z.strafe5472.wert)} Strafe fest. Der Rechner setzt alle Stellen ab dem ersten Monat an.`,
    } as Record<Modell, string>,
    abgabenHinweis: `Arbeitgeberabgaben je Stelle: Social Security ${de.p(Z.ssSatz.wert)} auf die ersten ${de.u(Z.ssGrenze2027.wert)} Gehalt im Jahr ${Z.ssGrenzeJahr.wert} (Beitragsgrenze; ${Z.ssGrenzeJahr.wert - 1}: ${de.u(Z.ssGrenze2026.wert)}), Medicare ${de.p(Z.medicareSatz.wert)} ohne Grenze, FUTA ${de.p(Z.futaSatz.wert)} auf die ersten ${de.u(Z.futaGrenze.wert)} abzüglich der Gutschrift für Beiträge an die Arbeitslosenkasse des Staats von höchstens ${de.p(Z.futaGutschrift.wert)}. Denselben Satz an Social Security und Medicare zahlt der Arbeitnehmer aus seinem Bruttogehalt. Der Rechner nimmt die Grenze ${Z.ssGrenzeJahr.wert} für alle Planjahre; die Social Security Administration legt sie jedes Jahr neu fest.`,
    kalifornien: `In Kalifornien ist die FUTA-Gutschrift für ${Z.futaKuerzungJahr.wert} um ${de.p(Z.futaKuerzungKalifornien.wert)} gekürzt; die FUTA beträgt dort ${de.p(KALIFORNIEN_SATZ)}, also ${de.u(KALIFORNIEN_BETRAG)} je Stelle. Die Kürzung für ${Z.futaKuerzungJahr.wert + 1} steht erst am 10. November ${Z.futaKuerzungJahr.wert + 1} fest; bleibt das Darlehen Kaliforniens offen, steigt sie um mindestens ${de.k(Z.futaKuerzungSchritt.wert)} Prozentpunkte. Der Rechner rechnet mit der vollen Gutschrift.`,
    entsendung: `Entsendet Ihr Unternehmen Mitarbeiter aus Deutschland oder einem anderen Land mit einem Abkommen über Soziale Sicherheit mit den USA für eine begrenzte Zeit in die USA (im Abkommen mit Deutschland höchstens ${de.z(Z.entsendungJahre.wert)} Jahre), bleiben sie mit einer Entsendebescheinigung (Certificate of Coverage) in der Sozialversicherung ihres Landes. Social Security und Medicare fallen dann in den USA nicht an, die Beiträge im Heimatland schon. Der Rechner rechnet jede Stelle mit den US-Abgaben.`,
    zusatzMedicare: `Die Additional Medicare Tax von ${de.p(Z.medicareZusatz.wert)} auf Löhne über ${de.u(Z.medicareZusatzAb.wert)} im Kalenderjahr trägt allein der Arbeitnehmer; der Arbeitgeber behält sie ein, zahlt aber keinen eigenen Anteil.`,
    aca: `Ab durchschnittlich ${de.z(Z.acaSchwelle.wert)} Vollzeitstellen im Vorjahr gilt für den Arbeitgeber die Employer Shared Responsibility: Bietet er seinen Vollzeitkräften keine passende Krankenversicherung an, kann eine Zahlung an die IRS fällig werden.`,
    fiaon: `Das Honorar von FIAON Global mit Vertragsschluss umfasst im ersten Jahr Gründung samt Staatsgebühr, Registered Agent, US-Adresse und die erste jährliche US-Meldung. ${satz("S12", "de")} Der Rechner setzt beim Erfolgshonorar den Mindestbetrag an.`,
    eigen: "Gründung und laufende Kosten der Gesellschaft nach Ihren Angaben. Ab dem zweiten Jahr zählen dazu Registered Agent, Jahresgebühr des Staats und die jährliche US-Meldung durch einen US-Steuerberater (CPA).",
    kurs: (k: string) => `Umgerechnet zu ${k} US-$ je Euro (Ihre Eingabe; Referenzkurs der EZB vom ${de.d(KURS_DATUM)}: ${de.k(Z.kurs.wert)}). Reisekosten und Euro-Beträge rechnet der Rechner in Dollar um, den Kapitalbedarf zurück in Euro.`,
    nichtDrin: (mitGesellschaft: boolean) => `Nicht eingerechnet: Steuern auf den Gewinn, Sales Tax, Visa und Umzug, Wareneinsatz und Lager.${mitGesellschaft ? " Liegt Ihr Büro in einem anderen Staat als dem Gründungsstaat, kommt dort die Anmeldung als auswärtige Gesellschaft (foreign qualification) mit eigenen Gebühren hinzu." : ""}`,
    planjahre: "Gerechnet in Planjahren zu zwölf Monaten. Beginnt Ihre Planung nicht im Januar, können Social Security und FUTA etwas höher liegen, weil die Beitragsgrenzen jedes Kalenderjahr neu beginnen. Gehaltserhöhungen und Teuerung sind nicht eingerechnet.",
    orientierung: "Das Ergebnis folgt Ihren Annahmen und den amtlichen Sätzen. Die Abgaben richten sich nach Bundesgesetz und dem Recht der Bundesstaaten; IRS und Staaten erheben sie. Stimmen Sie Ihre Planung mit Ihrem Steuerberater ab.",
    stand: (d: string) => `Stand der Zahlen: ${d}, laut IRS, Social Security Administration, US-Arbeitsministerium, BLS und EZB.`,
  },
  en: {
    kopf: (jahre: number) => ["Cost block", ...Array.from({ length: jahre }, (_, i) => `Year ${i + 1}`), "Total"],
    gehaelter: (s: number) => `Gross salaries (${s} ${s === 1 ? "position" : "positions"})`,
    abgaben: "Social Security, Medicare, FUTA (employer)",
    weitere: (p: string | null) => (p ? `Other employer costs (${p})` : "Other employer costs"),
    buero: "Office",
    reisen: (r: number) => `Travel (${r} a year)`,
    werbung: "Marketing, trade fairs and sales",
    fach: "Insurance, accounting and legal",
    gesellschaftFiaon: "Company: FIAON Global fees",
    gesellschaftEigen: "Company: formation and running costs",
    einmal: "Other one-off costs",
    summe: "Total without buffer",
    puffer: (p: string) => `Buffer (${p})`,
    bedarf: "Capital requirement with buffer",
    bedarfOhne: "Capital requirement without buffer",
    bedarfEur: "Capital requirement in euros",
    jeStelle: "Employer cost per position per year",
    jeStelleText: (g: string, ss: string, m: string, f: string, w: string) => `salary ${g} + Social Security ${ss} + Medicare ${m} + FUTA ${f} + other ${w}`,
    monat: "Running costs per month",
    monatText: { export: "travel, marketing, insurance, accounting and legal", llc: "office, travel, marketing, insurance, accounting and legal", tochter: "staff, office, travel, marketing, insurance, accounting and legal" } as Record<Modell, string>,
    fiaonZeile: "Company: FIAON Global",
    fiaonWert: (a: string, e: string, j: string | null) => `${a} on engagement, success fee of at least ${e}${j ? `, annual administration ${j} for each further year` : ""}`,
    eigenZeile: "Company: formation and running costs",
    eigenWert: (g: string, l: string | null) => `${g} for formation${l ? `, ${l} for each further year` : ""}`,
    gesellschaftText: (u: string) => `${u} in total over the period`,
    start: "One-off costs at the start",
    summeZeile: (l: string) => `Total for ${l} without buffer`,
    bedarfText: (k: string) => `converted at US$${k} per euro`,
    mittel: "Your funds",
    reichtGanz: (l: string) => `cover the planned costs for the whole period (${l})`,
    reichtBis: (n: number, m: number) => `cover the planned costs to the end of month ${n} of ${m}`,
    reichtNicht: "do not cover the costs of the first month including one-off costs",
    ampelLeer: "Based on your details, there are no costs. Please check travel, marketing and one-off costs.",
    ampelOhnePuffer: "Without a buffer, every deviation in salaries, exchange rate or timing remains uncovered. A buffer builds in a reserve for this.",
    ampelGruen: (m: string, b: string, l: string, mitPuffer: boolean) => `Your funds of ${m} cover the capital requirement of ${b} for ${l}${mitPuffer ? " including the buffer" : ""}.`,
    ampelGelb: (m: string, s: string, pu: string, f: string) => `Your funds of ${m} cover the planned costs of ${s}, but not the buffer of ${pu}. A further ${f} is needed to reach the capital requirement with buffer.`,
    ampelRot: (m: string, n: number, mo: number, f: string, mitPuffer: boolean) => `Your funds of ${m} cover the planned costs to the end of month ${n} of ${mo}. A further ${f} is needed to reach the capital requirement${mitPuffer ? " with buffer" : ""}.`,
    ampelRotNull: (m: string, x: string, f: string, mitPuffer: boolean) => `Your funds of ${m} do not cover the costs of the first month including one-off costs of ${x}. A further ${f} is needed to reach the capital requirement${mitPuffer ? " with buffer" : ""}.`,
    modell: {
      export: "Export without a US company: no formation or annual state fees arise in the United States; your company concludes the contracts with US customers itself. This route does not plan for staff in the United States.",
      llc: `Lean LLC: a US company of your own without staff in the United States. If it is wholly owned by a foreign person, it files Form 5472 with a pro forma Form 1120 every year, even without revenue; the IRS assesses a penalty of ${en.u(Z.strafe5472.wert)} for a missed filing.`,
      tochter: `Subsidiary with a US team: your company in Europe holds the shares, and the team is employed by the US company. A US company with foreign ownership of at least ${en.p(Z.beteiligung5472.wert)}, or an LLC wholly owned by your company, files Form 5472 every year; the IRS assesses a penalty of ${en.u(Z.strafe5472.wert)} for a missed filing. The calculator assumes every position from the first month.`,
    } as Record<Modell, string>,
    abgabenHinweis: `Employer payroll taxes per position: Social Security ${en.p(Z.ssSatz.wert)} on the first ${en.u(Z.ssGrenze2027.wert)} of wages in ${Z.ssGrenzeJahr.wert} (the wage base; ${Z.ssGrenzeJahr.wert - 1}: ${en.u(Z.ssGrenze2026.wert)}), Medicare ${en.p(Z.medicareSatz.wert)} without a limit, FUTA ${en.p(Z.futaSatz.wert)} on the first ${en.u(Z.futaGrenze.wert)} less the credit for contributions to the state unemployment fund of no more than ${en.p(Z.futaGutschrift.wert)}. The employee pays the same Social Security and Medicare rate out of gross salary. The calculator applies the ${Z.ssGrenzeJahr.wert} wage base to every planning year; the Social Security Administration sets it anew each year.`,
    kalifornien: `In California the FUTA credit for ${Z.futaKuerzungJahr.wert} is reduced by ${en.p(Z.futaKuerzungKalifornien.wert)}; FUTA there is ${en.p(KALIFORNIEN_SATZ)}, or ${en.u(KALIFORNIEN_BETRAG)} per position. The reduction for ${Z.futaKuerzungJahr.wert + 1} is not fixed until 10 November ${Z.futaKuerzungJahr.wert + 1}; if California’s advance remains outstanding, it rises by at least ${en.k(Z.futaKuerzungSchritt.wert)} percentage points. The calculator uses the full credit.`,
    entsendung: `If your company sends employees from Germany or another country with a social security agreement with the United States to the United States for a limited period (no more than ${en.z(Z.entsendungJahre.wert)} years under the agreement with Germany), they remain in the social security system of their country with a certificate of coverage. Social Security and Medicare then do not arise in the United States, but contributions in the home country do. The calculator applies the US payroll taxes to every position.`,
    zusatzMedicare: `The Additional Medicare Tax of ${en.p(Z.medicareZusatz.wert)} on wages above ${en.u(Z.medicareZusatzAb.wert)} in a calendar year is borne by the employee alone; the employer withholds it but pays no matching share.`,
    aca: `From an average of ${en.z(Z.acaSchwelle.wert)} full-time positions in the previous year, the employer shared responsibility provisions apply: if the employer does not provide suitable health coverage for its full-time staff, a payment to the IRS may fall due.`,
    fiaon: `The FIAON Global fee on engagement covers, in the first year, formation including the state fee, the registered agent, a US address and the first annual US filing. ${satz("S12", "en")} The calculator uses the minimum for the success fee.`,
    eigen: "Formation and running costs of the company as entered by you. From the second year they include the registered agent, the state’s annual fee and the annual US filing by a US certified public accountant (CPA).",
    kurs: (k: string) => `Converted at US$${k} per euro (your entry; ECB reference rate of ${en.d(KURS_DATUM)}: ${en.k(Z.kurs.wert)}). The calculator converts travel costs and euro amounts into dollars, and the capital requirement back into euros.`,
    nichtDrin: (mitGesellschaft: boolean) => `Not included: taxes on profits, sales tax, visas and relocation, cost of goods and warehousing.${mitGesellschaft ? " If your office is in a different state from the state of formation, registration there as a foreign company (foreign qualification) adds its own fees." : ""}`,
    planjahre: "Calculated in planning years of twelve months. If your plan does not start in January, Social Security and FUTA may be somewhat higher, because the wage bases start afresh each calendar year. Pay rises and inflation are not included.",
    orientierung: "The result follows your assumptions and the official rates. Payroll taxes follow federal and state law; the IRS and the states collect them. Agree your plan with your tax adviser.",
    stand: (d: string) => `Figures as at ${d}, according to the IRS, the Social Security Administration, the US Department of Labor, the BLS and the ECB.`,
  },
} as const;

// ── Rechnen ─────────────────────────────────────────────────────────────────
function rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp];
  const f = sp === "en" ? en : de;
  const modell = e.modell as Modell;
  const mitPersonal = modell === "tochter";
  const mitGesellschaft = modell !== "export";
  const mitFiaon = mitGesellschaft && e.fiaon === true;
  const monate = Number(e.laufzeit);
  const jahre = monate / 12;
  const kurs = Number(e.kurs);
  const pufferProzent = Number(e.puffer);
  const laufzeitWort = LAUFZEIT_WORT[sp][monate];

  // Personal (nur Tochter)
  const stellen = mitPersonal ? Number(e.stellen) : 0;
  const gehalt = Number(e.gehalt);
  const weiterProzent = Number(e.weitere);
  const stelle = stellenKosten(gehalt, weiterProzent);
  const gehaelterJahr = stellen * stelle.gehalt;
  const abgabenJahr = stellen * (stelle.ss + stelle.medicare + stelle.futa);
  const weitereJahr = stellen * stelle.weitere;
  // Sachkosten
  const bueroJahr = mitGesellschaft ? 12 * Number(e.buero) : 0;
  const reisenAnzahl = Number(e.reisen);
  const reisenJahr = reisenAnzahl * Number(e.reisekosten) * kurs;
  const werbungJahr = 12 * Number(e.werbung);
  const fachJahr = Number(e.fachkosten);
  // Gesellschaft: Jahr 1 = Gründung (mit FIAON: Honorar mit dem Auftrag + Erfolgshonorar, mindestens), danach je Jahr
  const gesellschaftJahre = Array.from({ length: jahre }, (_, i) => {
    if (!mitGesellschaft) return 0;
    if (mitFiaon) return (i === 0 ? FIAON_EUR.auftrag + FIAON_EUR.erfolgMin : FIAON_EUR.jahr) * kurs;
    return i === 0 ? Number(e.gruendung) : Number(e.laufend);
  });
  const einmal = Number(e.einmal);

  // Tabelle je Planjahr (ganze Dollar; Summen aus den gerundeten Zellen). laufend = Monat für Monat, sonst am Beginn des Planjahres.
  const r0 = (x: number) => Math.round(x);
  type Block = { label: string; werte: number[]; laufend: boolean };
  const posten = (label: string, jeJahr: (i: number) => number, laufend = true): Block => ({ label, laufend, werte: Array.from({ length: jahre }, (_, i) => r0(jeJahr(i))) });
  const bloecke: Block[] = [
    ...(mitPersonal ? [
      posten(t.gehaelter(stellen), () => gehaelterJahr),
      posten(t.abgaben, () => abgabenJahr),
      posten(t.weitere(weiterProzent > 0 ? f.p(weiterProzent) : null), () => weitereJahr),
    ] : []),
    ...(mitGesellschaft ? [posten(t.buero, () => bueroJahr)] : []),
    posten(t.reisen(reisenAnzahl), () => reisenJahr),
    posten(t.werbung, () => werbungJahr),
    posten(t.fach, () => fachJahr),
    ...(mitGesellschaft ? [posten(mitFiaon ? t.gesellschaftFiaon : t.gesellschaftEigen, (i) => gesellschaftJahre[i], false)] : []),
    posten(t.einmal, (i) => (i === 0 ? einmal : 0), false),
  ];
  // Reichweite und Einschätzung rechnen mit denselben gerundeten Beträgen wie die Tabelle: Wer die angezeigte Summe
  // einträgt, sieht sie auch gedeckt.
  const laufendJahr = bloecke.filter((x) => x.laufend).reduce((s, x) => s + x.werte[0], 0);
  const jahresStart = Array.from({ length: jahre }, (_, i) => bloecke.filter((x) => !x.laufend).reduce((s, x) => s + x.werte[i], 0));
  const gesamt = (werte: number[]) => werte.reduce((a, b) => a + b, 0);
  const summeJahre = Array.from({ length: jahre }, (_, i) => bloecke.reduce((s, x) => s + x.werte[i], 0));
  const pufferJahre = summeJahre.map((s) => r0((s * pufferProzent) / 100));
  const bedarfJahre = summeJahre.map((s, i) => s + pufferJahre[i]);
  const summe = gesamt(summeJahre);
  const puffer = gesamt(pufferJahre);
  const bedarf = summe + puffer;
  const inEur = (usd: number) => Math.round(usd / kurs);
  const mitPuffer = pufferProzent > 0;
  // Euro: Summe und Kapitalbedarf je für sich umgerechnet, der Puffer als Unterschied — so gehen die Euro-Beträge auf.
  const summeEur = inEur(summe);
  const bedarfEur = inEur(bedarf);
  const pufferEur = bedarfEur - summeEur;
  const bedarfEurJahre = bedarfJahre.map(inEur);
  bedarfEurJahre[jahre - 1] += bedarfEur - gesamt(bedarfEurJahre);

  const tabZeilen: string[][] = [
    ...bloecke.map((x) => [x.label, ...x.werte.map(f.u), f.u(gesamt(x.werte))]),
    [t.summe, ...summeJahre.map(f.u), f.u(summe)],
    ...(mitPuffer ? [[t.puffer(f.p(pufferProzent)), ...pufferJahre.map(f.u), f.u(puffer)]] : []),
    [mitPuffer ? t.bedarf : t.bedarfOhne, ...bedarfJahre.map(f.u), f.u(bedarf)],
    [t.bedarfEur, ...bedarfEurJahre.map(f.e), f.e(bedarfEur)],
  ];
  const hervor = tabZeilen.length - 2;

  // Zeilen
  const startUsd = jahresStart[0];
  const monatUsd = r0(laufendJahr / 12);
  const gesellschaftGesamt = gesamt(bloecke.find((x) => x.label === t.gesellschaftFiaon || x.label === t.gesellschaftEigen)?.werte ?? []);
  const zeilen: NonNullable<WerkzeugErgebnis["zeilen"]> = [
    ...(mitPersonal ? [{ label: t.jeStelle, wert: f.u(stelle.summe), hinweis: t.jeStelleText(f.u(stelle.gehalt), f.u(stelle.ss), f.u(stelle.medicare), f.u(stelle.futa), f.u(stelle.weitere)) }] : []),
    { label: t.monat, wert: `${f.u(monatUsd)} · ${f.e(inEur(monatUsd))}`, hinweis: t.monatText[modell] },
    ...(mitGesellschaft ? [mitFiaon
      ? { label: t.fiaonZeile, wert: t.fiaonWert(f.e(FIAON_EUR.auftrag), f.e(FIAON_EUR.erfolgMin), jahre > 1 ? f.e(FIAON_EUR.jahr) : null), hinweis: t.gesellschaftText(f.u(gesellschaftGesamt)) }
      : { label: t.eigenZeile, wert: t.eigenWert(f.u(Number(e.gruendung)), jahre > 1 ? f.u(Number(e.laufend)) : null), hinweis: t.gesellschaftText(f.u(gesellschaftGesamt)) }] : []),
    { label: t.start, wert: `${f.u(startUsd)} · ${f.e(inEur(startUsd))}` },
    { label: t.summeZeile(laufzeitWort), wert: `${f.u(summe)} · ${f.e(summeEur)}` },
    ...(mitPuffer ? [{ label: t.puffer(f.p(pufferProzent)), wert: `${f.u(puffer)} · ${f.e(pufferEur)}` }] : []),
    { label: mitPuffer ? t.bedarf : t.bedarfOhne, wert: `${f.u(bedarf)} · ${f.e(bedarfEur)}`, hinweis: t.bedarfText(f.k(kurs)), haupt: true },
  ];

  // Eigene Mittel: wie weit sie reichen (Monat für Monat, Jahresbeträge am Beginn jedes Planjahres)
  let ampel: WerkzeugErgebnis["ampel"];
  if (summe === 0) {
    ampel = { stufe: "gelb", text: t.ampelLeer };
  } else if (e["mittel-ja"] === true) {
    const mittelEur = Number(e.mittel);
    const mittelUsd = mittelEur * kurs;
    // Spielraum von einem halben Euro: Die Euro-Beträge sind auf ganze Euro gerundet.
    const toleranz = kurs / 2;
    const n = reichweite(laufendJahr / 12, jahresStart, mittelUsd + toleranz, monate);
    const fehlt = f.e(Math.max(1, bedarfEur - mittelEur));
    const m = f.e(mittelEur);
    let reicht: string;
    if (n < monate) {
      reicht = n === 0 ? t.reichtNicht : t.reichtBis(n, monate);
      const ersterMonat = r0(laufendJahr / 12 + jahresStart[0]);
      ampel = n === 0
        ? { stufe: "rot", text: t.ampelRotNull(m, `${f.u(ersterMonat)} · ${f.e(inEur(ersterMonat))}`, fehlt, mitPuffer) }
        : { stufe: "rot", text: t.ampelRot(m, n, monate, fehlt, mitPuffer) };
    } else {
      reicht = t.reichtGanz(laufzeitWort);
      ampel = !mitPuffer || mittelUsd + toleranz >= bedarf
        ? { stufe: "gruen", text: t.ampelGruen(m, f.e(bedarfEur), laufzeitWort, mitPuffer) }
        : { stufe: "gelb", text: t.ampelGelb(m, f.e(summeEur), f.e(pufferEur), fehlt) };
    }
    zeilen.push({ label: t.mittel, wert: `${m} · ${f.u(r0(mittelUsd))}`, hinweis: reicht });
  } else if (!mitPuffer) {
    ampel = { stufe: "gelb", text: t.ampelOhnePuffer };
  }

  const hinweise: string[] = [
    t.modell[modell],
    ...(mitPersonal ? [t.abgabenHinweis, t.kalifornien, t.entsendung] : []),
    ...(mitPersonal && gehalt > Z.medicareZusatzAb.wert ? [t.zusatzMedicare] : []),
    ...(mitPersonal && stellen >= Z.acaSchwelle.wert ? [t.aca] : []),
    ...(mitGesellschaft ? [mitFiaon ? t.fiaon : t.eigen] : []),
    t.kurs(f.k(kurs)),
    t.nichtDrin(mitGesellschaft),
    t.planjahre,
    t.orientierung,
    t.stand(f.d(STAND)),
  ];

  return {
    ...(ampel ? { ampel } : {}),
    zeilen,
    tabelle: { kopf: t.kopf(jahre), zeilen: tabZeilen, hervor },
    hinweise,
  };
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
const nurTochter = { feld: "modell", ist: ["tochter"] };
const mitGesellschaftFeld = { feld: "modell", ist: ["llc", "tochter"] };
const eigeneKosten = [mitGesellschaftFeld, { feld: "fiaon", ist: [false] }];

export const WERKZEUG = definiereWerkzeug({
  key: "kapitalbedarf-usa",
  felder: [
    { key: "modell", typ: "auswahl", label: { de: "Weg in den US-Markt", en: "Route into the US market" },
      hilfe: {
        de: "Export: Ihr Unternehmen verkauft aus Europa. Schlanke LLC: eine eigene US-Gesellschaft ohne Personal in den USA. Tochter: eine US-Gesellschaft mit Angestellten in den USA.",
        en: "Export: your company sells from Europe. Lean LLC: a US company of your own without staff in the United States. Subsidiary: a US company with employees in the United States.",
      },
      optionen: [
        { key: "export", label: { de: "Export ohne US-Gesellschaft", en: "Export without a US company" } },
        { key: "llc", label: { de: "Schlanke LLC ohne Personal", en: "Lean LLC without staff" } },
        { key: "tochter", label: { de: "Tochter mit Team in den USA", en: "Subsidiary with a US team" } },
      ] },
    { key: "stellen", typ: "zahl", min: 1, max: 100, schritt: 1, einheit: { de: "Stellen", en: "positions" }, zeigeWenn: nurTochter,
      label: { de: "Stellen in den USA", en: "Positions in the United States" },
      hilfe: { de: "Vollzeitstellen, die Ihre US-Gesellschaft selbst anstellt.", en: "Full-time positions employed by your US company itself." } },
    { key: "gehalt", typ: "zahl", min: 10_000, max: 1_000_000, schritt: 1, waehrung: "USD", zeigeWenn: nurTochter,
      label: { de: "Bruttogehalt je Stelle und Jahr (Durchschnitt)", en: "Gross salary per position per year (average)" },
      hilfe: {
        de: `Zur Einordnung, Median im Mai 2025 laut BLS: ${de.u(Z.blsVertrieb.wert)} im Vertrieb von Großhandel und Industrie ohne technische Produkte, ${de.u(Z.blsVertriebTechnik.wert)} im technischen Vertrieb, ${de.u(Z.blsVertriebsleitung.wert)} in der Vertriebsleitung. Löhne je Bundesstaat und Großraum veröffentlicht das BLS in seiner Lohnstatistik (OEWS).`,
        en: `For reference, median pay in May 2025 according to the BLS: ${en.u(Z.blsVertrieb.wert)} for wholesale and manufacturing sales representatives without technical products, ${en.u(Z.blsVertriebTechnik.wert)} for technical sales representatives, ${en.u(Z.blsVertriebsleitung.wert)} for sales managers. The BLS publishes wages by state and metropolitan area in its OEWS wage statistics.`,
      } },
    { key: "weitere", typ: "zahl", min: 0, max: 60, schritt: 1, einheit: { de: "% des Bruttogehalts", en: "% of gross salary" }, zeigeWenn: nurTochter,
      label: { de: "Weitere Arbeitgeberkosten", en: "Other employer costs" },
      hilfe: {
        de: `Ihre Annahme für Krankenversicherung, Arbeitslosenversicherung des Staats (State Unemployment Insurance), Unfallversicherung (Workers’ Compensation), Altersvorsorge und Lohnbüro, auch für die Gebühr eines Employer of Record. Der vorgegebene Wert ist ein Rechenbeispiel, keine Statistik. Zur Einordnung, laut BLS im Juni 2026 (Privatwirtschaft): Versicherungen, Altersvorsorge, Arbeitslosenversicherung des Staats und Unfallversicherung kosteten zusammen ${de.u(ECEC_WEITERE)} je Arbeitsstunde, das sind ${de.p(ECEC_ANTEIL)} von Lohn, bezahltem Urlaub und Zulagen (${de.u(ECEC_BRUTTO)}). Social Security, Medicare und FUTA rechnet der Rechner einzeln.`,
        en: `Your assumption for health insurance, state unemployment insurance, workers’ compensation, retirement plans and payroll services, including the fee of an employer of record. The default value is a worked example, not a statistic. For reference, according to the BLS for June 2026 (private industry): insurance, retirement plans, state unemployment insurance and workers’ compensation together cost ${en.u(ECEC_WEITERE)} per hour worked, or ${en.p(ECEC_ANTEIL)} of wages, paid leave and supplemental pay (${en.u(ECEC_BRUTTO)}). The calculator shows Social Security, Medicare and FUTA separately.`,
      } },
    { key: "buero", typ: "zahl", min: 0, max: 100_000, schritt: 1, waehrung: "USD", zeigeWenn: mitGesellschaftFeld,
      label: { de: "Büro je Monat", en: "Office per month" },
      hilfe: { de: "Miete oder Coworking, Telefon, Software und Versicherung des Büros.", en: "Rent or co-working, phone, software and office insurance." } },
    { key: "reisen", typ: "zahl", min: 0, max: 52, schritt: 1, einheit: { de: "Reisen", en: "trips" },
      label: { de: "Reisen in die USA je Jahr", en: "Trips to the United States per year" },
      hilfe: { de: "Geschäftsreisen aus Europa, etwa zu Kunden, Messen und Terminen.", en: "Business trips from Europe, for example to customers, trade fairs and meetings." } },
    { key: "reisekosten", typ: "zahl", min: 0, max: 50_000, schritt: 1, waehrung: "EUR",
      label: { de: "Kosten je Reise in Euro", en: "Cost per trip in euros" },
      hilfe: { de: "Flug, Hotel und Aufenthalt je Reise.", en: "Flight, hotel and expenses per trip." } },
    { key: "werbung", typ: "zahl", min: 0, max: 1_000_000, schritt: 1, waehrung: "USD",
      label: { de: "Werbung, Messen und Vertrieb je Monat", en: "Marketing, trade fairs and sales per month" },
      hilfe: { de: "Anzeigen, Messestände, Agentur und Vertriebspartner.", en: "Advertising, trade fair stands, agency and sales partners." } },
    { key: "fachkosten", typ: "zahl", min: 0, max: 1_000_000, schritt: 1, waehrung: "USD",
      label: { de: "Versicherung, Buchhaltung und Recht je Jahr", en: "Insurance, accounting and legal costs per year" },
      hilfe: {
        de: "Etwa Betriebs- und Produkthaftpflicht für das US-Geschäft, laufende Buchhaltung, Steuererklärungen durch einen US-Steuerberater (CPA) und Verträge, nach Ihren Angeboten. Eine Gesellschaft mit Umsatz und Personal braucht mehr als die jährliche Meldung ohne Umsatz: die Steuererklärung der Gesellschaft (Form 1120 mit Form 5472) und die Erklärungen im Bundesstaat.",
        en: "For example general and product liability insurance for the US business, ongoing bookkeeping, tax returns prepared by a US certified public accountant (CPA) and contracts, from your quotes. A company with revenue and staff needs more than the annual filing without revenue: the company’s tax return (Form 1120 with Form 5472) and the state returns.",
      } },
    { key: "einmal", typ: "zahl", min: 0, max: 10_000_000, schritt: 1, waehrung: "USD",
      label: { de: "Weitere Einmalkosten zum Start", en: "Other one-off costs at the start" },
      hilfe: {
        de: `Etwa Markenanmeldung, Website, Durchsicht von Verträgen und Ausstattung. Das US-Markenamt verlangt ${de.u(Z.markeJeKlasse.wert)} je Klasse bei elektronischer Anmeldung, dazu ${de.u(Z.markeFreitext.wert)} je Klasse, wenn Waren und Dienstleistungen frei beschrieben statt aus der Liste des Amts gewählt werden; wer außerhalb der USA sitzt, meldet über einen in den USA zugelassenen Anwalt an.`,
        en: `For example trade mark filing, website, contract review and equipment. The US Patent and Trademark Office charges ${en.u(Z.markeJeKlasse.wert)} per class for an electronic application, plus ${en.u(Z.markeFreitext.wert)} per class if goods and services are described in free text rather than chosen from the Office’s list; applicants based outside the United States file through an attorney admitted in the United States.`,
      } },
    { key: "fiaon", typ: "ja-nein", zeigeWenn: mitGesellschaftFeld,
      label: { de: "Gründung und Betreuung über FIAON Global", en: "Formation and administration through FIAON Global" },
      hilfe: { de: "Ja: Der Rechner setzt das Honorar von FIAON Global ein. Nein: Sie tragen Gründungs- und laufende Kosten selbst ein.", en: "Yes: the calculator uses the FIAON Global fees. No: enter your own formation and running costs." } },
    { key: "gruendung", typ: "zahl", min: 0, max: 1_000_000, schritt: 1, waehrung: "USD", zeigeWenn: eigeneKosten,
      label: { de: "Gründungskosten der Gesellschaft (einmalig)", en: "Formation costs of the company (one-off)" },
      hilfe: { de: "Staatsgebühr, Registered Agent und Gründungsunterlagen im ersten Jahr, nach Ihren Angeboten.", en: "State fee, registered agent and formation documents in the first year, from your quotes." } },
    { key: "laufend", typ: "zahl", min: 0, max: 1_000_000, schritt: 1, waehrung: "USD", zeigeWenn: eigeneKosten,
      label: { de: "Laufende Kosten der Gesellschaft ab dem zweiten Jahr, je Jahr", en: "Running costs of the company from the second year, per year" },
      hilfe: { de: "Registered Agent, Jahresgebühr des Staats und die jährliche US-Meldung durch einen US-Steuerberater (CPA).", en: "Registered agent, the state’s annual fee and the annual US filing by a US certified public accountant (CPA)." } },
    { key: "laufzeit", typ: "auswahl", label: { de: "Laufzeit der Planung", en: "Planning period" },
      hilfe: { de: "Wie lange das Budget die Kosten tragen soll, bevor Umsatz sie deckt.", en: "How long the budget should carry the costs before revenue covers them." },
      optionen: [
        { key: "12", label: { de: "zwölf Monate", en: "twelve months" } },
        { key: "24", label: { de: "vierundzwanzig Monate", en: "twenty-four months" } },
        { key: "36", label: { de: "sechsunddreißig Monate", en: "thirty-six months" } },
      ] },
    { key: "kurs", typ: "zahl", min: 0.5, max: 2, schritt: 0.0001, einheit: { de: "US-$ je Euro", en: "US$ per euro" },
      label: { de: "Wechselkurs in US-Dollar je Euro", en: "Exchange rate in US dollars per euro" },
      hilfe: {
        de: `Referenzkurs der EZB vom ${de.d(KURS_DATUM)}: ${de.k(Z.kurs.wert)}. Tragen Sie den Kurs ein, mit dem Sie planen.`,
        en: `ECB reference rate of ${en.d(KURS_DATUM)}: ${en.k(Z.kurs.wert)}. Enter the rate you plan with.`,
      } },
    { key: "puffer", typ: "auswahl", label: { de: "Puffer auf alle Kosten", en: "Buffer on all costs" },
      hilfe: { de: "Reserve für Abweichungen bei Gehältern, Kurs und Zeitplan. Die Höhe wählen Sie selbst.", en: "A reserve for deviations in salaries, exchange rate and timing. You choose the amount yourself." },
      optionen: [
        { key: "0", label: { de: "kein Puffer", en: "no buffer" } },
        { key: "10", label: { de: de.p(10), en: en.p(10) } },
        { key: "20", label: { de: de.p(20), en: en.p(20) } },
        { key: "30", label: { de: de.p(30), en: en.p(30) } },
      ] },
    { key: "mittel-ja", typ: "ja-nein", label: { de: "Mit eigenen Mitteln vergleichen", en: "Compare with your own funds" },
      hilfe: { de: "Ja: Der Rechner zeigt, wie weit Ihre Mittel reichen.", en: "Yes: the calculator shows how far your funds go." } },
    { key: "mittel", typ: "zahl", min: 0, max: 100_000_000, schritt: 1, waehrung: "EUR", zeigeWenn: { feld: "mittel-ja", ist: [true] },
      label: { de: "Ihre Mittel für den Markteintritt in Euro", en: "Your funds for the market entry in euros" },
      hilfe: { de: "Geld, das Sie für das US-Geschäft einplanen.", en: "Money you set aside for the US business." } },
  ],
  // Das Beispiel, das Google liest: eine Tochter mit zwei Stellen im Vertrieb, zwei Jahre Laufzeit, Puffer von einem Fünftel.
  vorgabe: {
    modell: "tochter", stellen: 2, gehalt: 85_000, weitere: 20, buero: 2_500, reisen: 6, reisekosten: 3_500, werbung: 4_000, fachkosten: 12_000,
    einmal: 10_000, fiaon: true, gruendung: 2_000, laufend: 3_000, laufzeit: "24", kurs: Z.kurs.wert, puffer: "20", "mittel-ja": true, mittel: 650_000,
  },
  // Zusammen erreichen Vorgabe und Beispiele jeden Textzweig von rechne — sonst sähen die Wortwände ihn nie.
  beispiele: [
    // Export, zwölf Monate, kein Puffer, ohne Mittel → gelb (ohne Puffer).
    { modell: "export", reisen: 4, reisekosten: 3_000, werbung: 2_500, fachkosten: 2_000, einmal: 5_000, laufzeit: "12", puffer: "0", "mittel-ja": false },
    // Export mit Mitteln zwischen Summe und Kapitalbedarf → gelb (Puffer nicht gedeckt).
    { modell: "export", reisen: 4, reisekosten: 3_000, werbung: 2_500, fachkosten: 3_000, einmal: 5_000, laufzeit: "24", puffer: "20", "mittel-ja": true, mittel: 90_000 },
    // Schlanke LLC mit FIAON Global, sechsunddreißig Monate, Mittel reichen bis in die Laufzeit hinein → rot mit Monat.
    { modell: "llc", buero: 500, reisen: 3, reisekosten: 2_500, werbung: 1_500, fachkosten: 4_000, einmal: 3_000, fiaon: true, laufzeit: "36", puffer: "10", "mittel-ja": true, mittel: 40_000 },
    // Schlanke LLC mit eigenen Kosten, ohne Mittel, Puffer 30 % → keine Einschätzung.
    { modell: "llc", buero: 300, reisen: 2, reisekosten: 2_000, werbung: 1_000, fachkosten: 3_000, einmal: 2_000, fiaon: false, gruendung: 1_500, laufend: 2_500, laufzeit: "24", puffer: "30", "mittel-ja": false },
    // Tochter, eine Stelle über der Beitragsgrenze und über 200.000 $ (Additional Medicare), eigene Kosten, Mittel reichen → grün.
    { modell: "tochter", stellen: 1, gehalt: 250_000, weitere: 25, buero: 4_000, reisen: 8, reisekosten: 4_000, werbung: 6_000, fachkosten: 25_000, einmal: 20_000, fiaon: false, gruendung: 3_000, laufend: 4_000, laufzeit: "12", puffer: "10", "mittel-ja": true, mittel: 1_000_000 },
    // Tochter mit fünfzig Stellen (Krankenversicherungspflicht), FIAON Global, kaum Mittel → rot, nicht einmal der erste Monat.
    { modell: "tochter", stellen: 50, gehalt: 60_000, weitere: 18, buero: 30_000, reisen: 12, reisekosten: 3_000, werbung: 50_000, fachkosten: 150_000, einmal: 100_000, fiaon: true, laufzeit: "36", puffer: "30", "mittel-ja": true, mittel: 50_000 },
    // Tochter mit kleinstem Gehalt (über der FUTA-Grenze von 7.000 $), sonst nichts, ohne Puffer, ohne Mittel → gelb.
    { modell: "tochter", stellen: 1, gehalt: 10_000, weitere: 0, buero: 0, reisen: 0, reisekosten: 0, werbung: 0, fachkosten: 0, einmal: 0, fiaon: true, laufzeit: "12", puffer: "0", "mittel-ja": false },
    // Tochter ohne Puffer, Mittel reichen nur bis in die Laufzeit hinein → rot ohne „mit Puffer“.
    { modell: "tochter", stellen: 3, gehalt: 120_000, weitere: 22, buero: 6_000, reisen: 10, reisekosten: 3_500, werbung: 8_000, fachkosten: 20_000, einmal: 15_000, fiaon: true, laufzeit: "24", puffer: "0", "mittel-ja": true, mittel: 400_000 },
    // Export ohne Puffer, Mittel reichen → grün ohne Puffer-Zusatz.
    { modell: "export", reisen: 2, reisekosten: 2_000, werbung: 1_000, fachkosten: 1_000, einmal: 0, laufzeit: "12", puffer: "0", "mittel-ja": true, mittel: 50_000 },
    // Leere Angaben: schlanke LLC mit eigenen Kosten von null → gelb (keine Kosten).
    { modell: "llc", buero: 0, reisen: 0, reisekosten: 0, werbung: 0, fachkosten: 0, einmal: 0, fiaon: false, gruendung: 0, laufend: 0, laufzeit: "12", puffer: "10", "mittel-ja": true, mittel: 0 },
    // Höchstwerte.
    { modell: "tochter", stellen: 100, gehalt: 1_000_000, weitere: 60, buero: 100_000, reisen: 52, reisekosten: 50_000, werbung: 1_000_000, fachkosten: 1_000_000, einmal: 10_000_000, fiaon: false, gruendung: 1_000_000, laufend: 1_000_000, laufzeit: "36", kurs: 0.5, puffer: "30", "mittel-ja": true, mittel: 100_000_000 },
    // Fremde Eingabe: alles außerhalb der Grenzen → gesäubert.
    { modell: "gibt-es-nicht", stellen: -3, gehalt: "abc", weitere: 500, kurs: 99, laufzeit: "48", puffer: "15", "mittel-ja": "ja", mittel: Number.NaN, fiaon: "ja", fachkosten: "viel" },
  ],
  rechne,
  zahlen: Z,
  quellen: [Q.ss, Q.grenze2027, Q.futa, Q.futaKuerzung, Q.futa3302, Q.totalisierung, Q.pomsDe, Q.aca, Q.f5472, Q.ecec, Q.blsVertrieb, Q.blsLeitung, Q.oews, Q.uspto, Q.anwalt, Q.ezb],
  // Amtliche Rechenbeispiele und Grenzen — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    { name: "IRS Topic 751: 6,2 % bis 184.500 $ (2026) → höchstens 11.439 $", pruefe: () => (socialSecurity(300_000, Z.ssGrenze2026.wert) === 11_439 ? null : `${socialSecurity(300_000, Z.ssGrenze2026.wert)} statt 11439`) },
    { name: "SSA 2027: Beitragsgrenze 192.300 $ → höchstens 11.922,60 $ je Stelle", pruefe: () => (socialSecurity(250_000) === 11_922.6 ? null : `${socialSecurity(250_000)} statt 11922.6`) },
    { name: "Social Security unter der Grenze: 85.000 $ → 5.270 $", pruefe: () => (socialSecurity(85_000) === 5_270 ? null : `${socialSecurity(85_000)} statt 5270`) },
    { name: "Medicare 1,45 % ohne Grenze: 300.000 $ → 4.350 $", pruefe: () => (medicare(300_000) === 4_350 ? null : `${medicare(300_000)} statt 4350`) },
    { name: "IRS Topic 759: 6,0 % − 5,4 % = 0,6 % auf 7.000 $ → 42 $; Gehalt 5.000 $ → 30 $", pruefe: () => (futaSatzNetto() === 0.6 && futa(85_000) === 42 && futa(5_000) === 30 ? null : `${futaSatzNetto()} / ${futa(85_000)} / ${futa(5_000)}`) },
    { name: "DOL 2026: Kalifornien 1,5 % Kürzung → FUTA 2,1 % → 147 $ je Stelle", pruefe: () => (KALIFORNIEN_SATZ === 2.1 && KALIFORNIEN_BETRAG === 147 ? null : `${KALIFORNIEN_SATZ} / ${KALIFORNIEN_BETRAG}`) },
    { name: "26 U.S.C. 3302(c)(2)(A): jedes weitere Jahr mit offenem Darlehen kürzt um 5 % der Steuer zu 6 % = 0,3 Punkte", pruefe: () => (Math.round(6 * 0.05 * 1000) / 1000 === Z.futaKuerzungSchritt.wert ? null : `${Z.futaKuerzungSchritt.wert}`) },
    { name: "BLS Tabelle 1 (Juni 2026): 3,69 + 1,57 + 0,14 + 0,43 = 5,83 $; 32,82 + 3,54 + 1,88 = 38,24 $; Anteil 15,2 %; alle Leistungen 14,07 $ = 30,0 % von 46,89 $", pruefe: () => (ECEC_WEITERE === 5.83 && ECEC_BRUTTO === 38.24 && ECEC_ANTEIL === 15.2 && Math.round((Z.ececLeistungStunde.wert / Z.ececStunde.wert) * 1000) / 10 === Z.ececLeistungen.wert ? null : `${ECEC_WEITERE} / ${ECEC_BRUTTO} / ${ECEC_ANTEIL}`) },
    {
      name: "Wer den angezeigten Euro-Betrag einträgt, ist gedeckt: Summe ohne Puffer → grün ohne Puffer; Kapitalbedarf → grün mit Puffer; ein Euro weniger → gelb",
      pruefe: () => {
        const euro = (r: WerkzeugErgebnis, anfang: string) => Number((r.zeilen ?? []).find((z) => z.label.startsWith(anfang))?.wert.split(" · ")[1]?.replace(/\D/g, "") ?? Number.NaN);
        const ohne = { ...WERKZEUG.vorgabe, puffer: "0", "mittel-ja": false };
        const s = euro(WERKZEUG.rechne(ohne, "de"), "Summe für");
        const a = WERKZEUG.rechne({ ...ohne, "mittel-ja": true, mittel: s }, "de").ampel?.stufe;
        const b0 = euro(WERKZEUG.rechne({ ...WERKZEUG.vorgabe, "mittel-ja": false }, "de"), "Kapitalbedarf mit Puffer");
        const b = WERKZEUG.rechne({ ...WERKZEUG.vorgabe, mittel: b0 }, "de").ampel?.stufe;
        const c = WERKZEUG.rechne({ ...WERKZEUG.vorgabe, mittel: b0 - 1 }, "de").ampel?.stufe;
        return a === "gruen" && b === "gruen" && c === "gelb" ? null : `${s} → ${a}; ${b0} → ${b}; ${b0 - 1} → ${c}`;
      },
    },
    { name: "Vorgabe: Kurs = EZB-Referenzkurs vom 24.11.2026 (1,0963)", pruefe: () => (WERKZEUG.vorgabe.kurs === 1.0963 && Z.kurs.wert === 1.0963 ? null : `${WERKZEUG.vorgabe.kurs}`) },
    { name: "Honorar aus der Preisquelle (mit dem Auftrag, Jahresbetreuung) und Mindestbetrag des Erfolgshonorars", pruefe: () => (FIAON_EUR.auftrag === VERKAUF_PREISE.gruendungCents / 100 && FIAON_EUR.jahr === VERKAUF_PREISE.jahresCents / 100 && FIAON_EUR.erfolgMin === SAETZE_ERFOLG_MIN_CENTS / 100 && FIAON_EUR.auftrag > 0 ? null : JSON.stringify(FIAON_EUR)) },
    {
      name: "Reichweite: genau die Kosten des ersten Monats → Monat 1; ein Dollar weniger → 0; genug für alles → ganze Laufzeit; Jahresbetrag am Beginn von Jahr 2",
      pruefe: () => {
        const a = reichweite(1_000, [5_000, 2_000], 6_000, 24);
        const b = reichweite(1_000, [5_000, 2_000], 5_999, 24);
        const c = reichweite(1_000, [5_000, 2_000], 31_000, 24);
        const d2 = reichweite(1_000, [5_000, 2_000], 18_000, 24); // nach Monat 12: 17.000; Monat 13 kostet 3.000 → bleibt bei 12
        return a === 1 && b === 0 && c === 24 && d2 === 12 ? null : `${a}/${b}/${c}/${d2}`;
      },
    },
    {
      name: "Vorgabe: Summe = Summe der Kostenblöcke, Kapitalbedarf = Summe + Puffer",
      pruefe: () => {
        const r = WERKZEUG.rechne(WERKZEUG.vorgabe, "de");
        const tab = r.tabelle;
        if (!tab || tab.hervor === undefined) return "keine Tabelle";
        const zahl = (s: string) => Number(s.replace(/[^\d,-]/g, "").replace(",", "."));
        const i = tab.zeilen.findIndex((z) => z[0] === T.de.summe);
        const letzte = tab.kopf.length - 1;
        const bloeckeSumme = tab.zeilen.slice(0, i).reduce((s, z) => s + zahl(z[letzte]), 0);
        const puffer = tab.zeilen[i + 1];
        const bedarf = tab.zeilen[tab.hervor];
        return bloeckeSumme === zahl(tab.zeilen[i][letzte]) && zahl(tab.zeilen[i][letzte]) + zahl(puffer[letzte]) === zahl(bedarf[letzte])
          ? null : `Blöcke ${bloeckeSumme}, Summe ${tab.zeilen[i][letzte]}, Puffer ${puffer[letzte]}, Bedarf ${bedarf[letzte]}`;
      },
    },
  ],
});
