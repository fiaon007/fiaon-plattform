// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: FRISTEN-PLANER FÜR US-LLC UND CORPORATION — DREI KALENDERJAHRE MIT KALENDER-DATEI (25.11.2026, E-530, FG · 57)
// Anleitung: ./kern.ts (Kopf). Muster: ./delaware-franchise-tax.ts. Seiten: ../e530/us-llc-fristen.ts und
// ../en/e530/us-llc-deadlines.ts.
//
// Was es rechnet:
//   Aus Bundesstaat, Rechtsform, Gründungsdatum, erstem Jahr im Plan und vier Ja/Nein-Angaben (Konten außerhalb der USA,
//   US-Geschäft, Zahlungen an US-Auftragnehmer, Angestellte) entsteht der persönliche Fristenplan für drei Kalenderjahre:
//   jede Frist als Datum mit Stelle und Hinweis, als Tabelle und als Kalender-Datei (.ics, die baut der Baustein).
//   Gerechnet wird mit dem Kalenderjahr als Steuerjahr (Regelfall: Eine LLC mit einem Eigentümer aus dem Ausland ohne
//   eigene US-Erklärung hat laut i5472 das Kalenderjahr). Fristen der IRS, die auf ein Wochenende fallen, sind markiert;
//   der Plan zeigt das gesetzliche Datum (Feiertage in Washington, D.C. rechnet er nicht — Hinweis im Ergebnis).
//
// Geprüft am 25.11.2026 an den amtlichen Texten (jede Zahl steht EINMAL in Z, die Texte formatieren sie von dort):
//   · IRS i5472 (Rev. 12/2026): Pro-forma-1120 mit Form 5472 bis zur Frist der Form 1120 samt Verlängerung; Fax
//     855-887-7737 oder Post Ogden; nicht elektronisch; Form 7004 bis zur regulären Frist; Strafe 25.000 $ je Formular;
//     meldepflichtig auch Einlagen und Beträge im Zusammenhang mit der Gründung; Steuerjahr des Eigentümers, sonst Kalenderjahr.
//   · IRS i1120 (2025): 15. Tag des vierten Monats nach Ende des Steuerjahrs; Vorauszahlungen ab erwarteter Steuer von
//     500 $ am 15. Tag des 4., 6., 9. und 12. Monats des Steuerjahrs. IRS i7004 (Rev. 12/2025): Verlängerung in der Regel
//     sechs Monate; Form 7004 verlängert nicht die Zahlungsfrist.
//   · IRS i1065 (2025): 15. Tag des dritten Monats (15. März); Wochenende/Feiertag → nächster Werktag (für 2025 der
//     16. März 2026); Strafe 255 $ je Gesellschafter und angefangenem Monat, höchstens zwölf Monate (Erklärungen fällig
//     2026). Rev. Proc. 2025-32 (IRB 2025-45, Abschnitt 4.55): 260 $ für Erklärungen, die 2027 fällig sind.
//   · IRS i7004 (Part II, Line 4): Personengesellschaft mit Büchern außerhalb der USA und Puerto Ricos → ohne Form 7004
//     automatisch 15. Tag des sechsten Monats, Erklärung zur Berechtigung liegt der Steuererklärung bei.
//   · IRS i8804 (12/2026): Form 8804/8805 am 15. Tag des dritten Monats, bei Büchern außerhalb der USA des sechsten;
//     Form 8813 am 15. Tag des 4., 6., 9. und 12. Monats des Steuerjahrs der Personengesellschaft.
//   · IRS i1040nr (2025): ohne US-Lohn mit Steuerabzug 15. Tag des sechsten Monats (für 2025: 15. Juni 2026), mit US-Lohn
//     des vierten Monats. IRS i1120f (2025): ausländische Kapitalgesellschaft ohne Büro in den USA 15. Tag des sechsten
//     Monats, mit Büro des vierten.
//   · IRS i5472: Pflicht der Foreign-owned U.S. DE für Steuerjahre ab dem 1. Januar 2017; Form 5472 nur bei meldepflichtigen
//     Vorgängen (dazu zählen Einlagen).
//   · IRS FBAR-Seite (Stand der Seite 30.07.2026): US-Person einschließlich LLC; mehr als 10.000 $ zusammen zu irgendeinem
//     Zeitpunkt im Kalenderjahr; fällig 15. April, automatisch verlängert bis 15. Oktober.
//   · IRS i1099mec (12/2026): Form 1099-NEC bis 31. Januar; Schwelle 2.000 $ für Zahlungen 2026, ab 2027 an die
//     Inflation angepasst: 2.100 $ für Zahlungen 2027 (Rev. Proc. 2026-35, Abschnitt .52 zu § 6041(a)).
//   · IRS Publication 509 (2026): Form 941 am letzten Tag des ersten Monats nach dem Quartal, Form 940 am letzten Tag
//     des ersten Monats nach dem Jahr; W-2 für 2025 an Mitarbeiter bis 2. Februar 2026 (31. Januar war ein Samstag);
//     Wochenende/Feiertag in Washington, D.C. → nächster Werktag; Einzahlungsregeln in Publication 15; bei vollständiger
//     und rechtzeitiger Einzahlung Form 940/941 bis zum 10. Tag des zweiten Monats nach dem Zeitraum.
//     IRS iw2w3 (2026): W-2/W-3 für 2026 bei der SSA bis 1. Februar 2027 (31. Januar 2027 ist ein Sonntag).
//   · IRS Form 8822-B: Wechsel der Responsible Party binnen sechzig Tagen melden.
//   · FinCEN BOI (Updated August 11, 2026): US-Gesellschaften befreit; endgültige Regel seit 14.08.2026 wirksam;
//     vorläufige Regel vom 26.03.2025.
//   · Delaware: paytaxes (1. März, Annual Report 50 $, mindestens 175 $ / 400 $, Verzug 200 $ + 1,5 % je Monat),
//     alt-entitytaxinstructions (LLC 400 $, 1. Juni, kein Annual Report), frtaxcalc (ab 5.000 $ Vorauszahlungen 40/20/20,
//     1. Juni, 1. September, 1. Dezember, Rest 1. März), Delaware Code § 18-1107(b) und (c) (400 $, fällig am 1. Juni nach
//     dem Kalenderjahr), House Bill 400 als Session Law Chapter 273 (unterzeichnet 21.05.2026; Section 23 ersetzt 300 $
//     durch 400 $, Section 45: wirksam ab 01.01.2026 — für das Steuerjahr 2025 galten also 300 $).
//   · Florida Statutes 2026: § 605.0212(3) und § 607.1622(4) erster Annual Report zwischen 1. Januar und 1. Mai des
//     Jahres nach dem Jahr, in dem die Gründung wirksam wurde; § 605.0213(5) 50 $, § 607.0122(17) 61,25 $, § 607.193
//     Zusatzgebühr 88,75 $ und 400 $ nach dem 1. Mai; § 605.0714 und § 607.1420: ohne Bericht am dritten Freitag im
//     September Auflösung am vierten Freitag im September. Florida Department of Revenue: F-1120 jedes Jahr, auch ohne
//     Steuer; später von 1. Tag des fünften Monats und 15. Tag nach der Bundesfrist (bei Kalenderjahr: 1. Mai); gehört eine
//     disregarded LLC einer Kapitalgesellschaft, reicht diese die F-1120 ein; LLC als Personengesellschaft mit einer
//     Kapitalgesellschaft als Eigentümer: F-1065; Verlängerung der F-1120 nur mit eigenem Antrag F-7004.
//   · Wyoming: wyobiz Annual Report (erster Tag des Gründungsmonats), sos.wyo.gov FAQ (60 $ oder 0,0002 je Dollar Vermögen
//     in Wyoming, der höhere Wert; nach sechzig Tagen ohne Bericht administrative Auflösung; Wiederherstellung nur binnen
//     zwei Jahren).
// Wortwand: Fristen als Datum, Dauern als Zahlwort (zw() liest die Zahl aus Z), kein „Zins“ neben „1,5 %“, kein
// „bis zu“ (auch nicht „bis zu diesem Tag“), keine Zusage — die Behörden entscheiden, Steuern mit dem Steuerberater abstimmen.
// ═══════════════════════════════════════════════════════════════════════════
import {
  definiereWerkzeug, datumText, prozentText, usdText,
  type WerkzeugErgebnis, type WerkzeugEingabe, type WerkzeugSprache,
} from "./kern";

/** Tag der Prüfung an den amtlichen Texten. */
const STAND = "2026-12-23";
/** FinCEN: vorläufige Regel (US-Gesellschaften befreit) und Wirksamkeit der endgültigen Regel. */
const BOI_VORLAEUFIG = "2025-03-26";
const BOI_ENDGUELTIG = "2026-08-14";

const Q = {
  i5472: { titel: "IRS — Instructions for Form 5472 (Rev. 12/2026)", url: "https://www.irs.gov/instructions/i5472" },
  i1120: { titel: "IRS — Instructions for Form 1120 (2025)", url: "https://www.irs.gov/instructions/i1120" },
  i7004: { titel: "IRS — Instructions for Form 7004 (Rev. 12/2025)", url: "https://www.irs.gov/instructions/i7004" },
  i1065: { titel: "IRS — Instructions for Form 1065 (2025)", url: "https://www.irs.gov/instructions/i1065" },
  rp202532: { titel: "IRS — Internal Revenue Bulletin 2025-45, Rev. Proc. 2025-32", url: "https://www.irs.gov/irb/2025-45_IRB" },
  i8804: { titel: "IRS — Instructions for Forms 8804, 8805 and 8813 (12/2026)", url: "https://www.irs.gov/instructions/i8804" },
  i1040nr: { titel: "IRS — Instructions for Form 1040-NR (2025)", url: "https://www.irs.gov/instructions/i1040nr" },
  i1120f: { titel: "IRS — Instructions for Form 1120-F (2025)", url: "https://www.irs.gov/instructions/i1120f" },
  fbar: { titel: "IRS — Report of Foreign Bank and Financial Accounts (FBAR)", url: "https://www.irs.gov/businesses/small-businesses-self-employed/report-of-foreign-bank-and-financial-accounts-fbar" },
  i1099: { titel: "IRS — Instructions for Forms 1099-MISC and 1099-NEC (12/2026)", url: "https://www.irs.gov/instructions/i1099mec" },
  rp202635: { titel: "IRS — Rev. Proc. 2026-35, Inflation Adjusted Items for 2027", url: "https://www.irs.gov/pub/irs-drop/rp-26-35.pdf" },
  p509: { titel: "IRS — Publication 509 (2027), Tax Calendars", url: "https://www.irs.gov/publications/p509" },
  iw2: { titel: "IRS — General Instructions for Forms W-2 and W-3 (2026)", url: "https://www.irs.gov/instructions/iw2w3" },
  f8822b: { titel: "IRS — About Form 8822-B", url: "https://www.irs.gov/forms-pubs/about-form-8822-b" },
  boi: { titel: "FinCEN — Beneficial Ownership Information Reporting", url: "https://www.fincen.gov/boi" },
  deSteuern: { titel: "Delaware Division of Corporations — Franchise Taxes", url: "https://corp.delaware.gov/paytaxes/" },
  deLlc: { titel: "Delaware Division of Corporations — Alternative Entity Tax", url: "https://corp.delaware.gov/alt-entitytaxinstructions/" },
  deRechner: { titel: "Delaware Division of Corporations — How to Calculate Franchise Taxes", url: "https://corp.delaware.gov/frtaxcalc/" },
  deCode: { titel: "Delaware Code, Title 6, Chapter 18, Subchapter XI — Annual Tax (§ 18-1107)", url: "https://delcode.delaware.gov/title6/c018/sc11/index.html" },
  hb400: { titel: "Delaware General Assembly — House Bill 400", url: "https://legis.delaware.gov/BillDetail/143069" },
  hb400Gesetz: { titel: "Delaware General Assembly — House Bill 400, Session Law Chapter 273 (Sections 23 and 45)", url: "https://legis.delaware.gov/json/BillDetail/GenerateHtmlDocumentSessionLaw?sessionLawId=143069&docTypeId=13&sessionLawName=chp273" },
  fl6050212: { titel: "Florida Statutes 2026, § 605.0212 — Annual report (LLC)", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0212" },
  fl6050213: { titel: "Florida Statutes 2026, § 605.0213 — Fees (LLC)", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0213" },
  fl6050714: { titel: "Florida Statutes 2026, § 605.0714 — Administrative dissolution (LLC)", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0714" },
  fl6071622: { titel: "Florida Statutes 2026, § 607.1622 — Annual report (corporation)", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.1622" },
  fl6070122: { titel: "Florida Statutes 2026, § 607.0122 — Fees (corporation)", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.0122" },
  fl607193: { titel: "Florida Statutes 2026, § 607.193 — Supplemental corporate fee", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.193" },
  fl6071420: { titel: "Florida Statutes 2026, § 607.1420 — Administrative dissolution (corporation)", url: "https://www.flsenate.gov/Laws/Statutes/2026/607.1420" },
  flDor: { titel: "Florida Department of Revenue — Corporate Income Tax", url: "https://floridarevenue.com/taxes/taxesfees/Pages/corporate.aspx" },
  wyBericht: { titel: "Wyoming Secretary of State — Annual Report", url: "https://wyobiz.wyo.gov/Business/AnnualReport.aspx" },
  wyFaq: { titel: "Wyoming Secretary of State — Business FAQ", url: "https://sos.wyo.gov/faqs.aspx?root=BUS" },
} as const;

/** Die Zahlen Dritter — jede mit Quelle und Stand. Fristen als Regel: „15. Tag des n-ten Monats nach dem Steuerjahr“. */
const Z = {
  // Bund: Jahreserklärungen (bei Kalenderjahr ist der n-te Monat nach dem Jahresende der Monat n des Folgejahres)
  bundTag: { wert: 15, quelle: Q.i1120.url, stand: STAND },
  f1120Monat: { wert: 4, quelle: Q.i1120.url, stand: STAND },
  f1065Monat: { wert: 3, quelle: Q.i1065.url, stand: STAND },
  verlaengerungMonate: { wert: 6, quelle: Q.i7004.url, stand: STAND },
  strafe5472: { wert: 25_000, quelle: Q.i5472.url, stand: STAND },
  anteil5472: { wert: 25, quelle: Q.i5472.url, stand: STAND },
  /** Foreign-owned U.S. DE: Form 5472 für Steuerjahre ab dem 1. Januar dieses Jahres. */
  de5472Ab: { wert: 2017, quelle: Q.i5472.url, stand: STAND },
  /** Strafe je Gesellschafter und Monat für Erklärungen, die im Jahr strafe1065NeuJahr − 1 fällig waren (Anleitung 2025). */
  strafe1065: { wert: 255, quelle: Q.i1065.url, stand: STAND },
  /** Dieselbe Strafe für Erklärungen, die im Jahr strafe1065NeuJahr fällig sind (Rev. Proc. 2025-32, Abschnitt 4.55). */
  strafe1065Neu: { wert: 260, quelle: Q.rp202532.url, stand: STAND },
  strafe1065NeuJahr: { wert: 2027, quelle: Q.rp202532.url, stand: STAND },
  strafe1065Monate: { wert: 12, quelle: Q.i1065.url, stand: STAND },
  /** Personengesellschaft mit Büchern außerhalb der USA und Puerto Ricos: ohne Antrag Frist am 15. Tag dieses Monats. */
  f1065AuslandMonat: { wert: 6, quelle: Q.i7004.url, stand: STAND },
  // Vorauszahlungen der Corporation (Monate des Steuerjahrs)
  vorausSchwelle: { wert: 500, quelle: Q.i1120.url, stand: STAND },
  voraus1: { wert: 4, quelle: Q.i1120.url, stand: STAND },
  voraus2: { wert: 6, quelle: Q.i1120.url, stand: STAND },
  voraus3: { wert: 9, quelle: Q.i1120.url, stand: STAND },
  voraus4: { wert: 12, quelle: Q.i1120.url, stand: STAND },
  // Personengesellschaft mit ausländischen Gesellschaftern (§ 1446)
  f8804Monat: { wert: 3, quelle: Q.i8804.url, stand: STAND },
  f8804AuslandMonat: { wert: 6, quelle: Q.i8804.url, stand: STAND },
  rate1: { wert: 4, quelle: Q.i8804.url, stand: STAND },
  rate2: { wert: 6, quelle: Q.i8804.url, stand: STAND },
  rate3: { wert: 9, quelle: Q.i8804.url, stand: STAND },
  rate4: { wert: 12, quelle: Q.i8804.url, stand: STAND },
  // Eigentümer als Person (Form 1040-NR)
  nrMonat: { wert: 6, quelle: Q.i1040nr.url, stand: STAND },
  nrMonatLohn: { wert: 4, quelle: Q.i1040nr.url, stand: STAND },
  // Eigentümer als ausländische Kapitalgesellschaft (Form 1120-F)
  f1120fMonat: { wert: 6, quelle: Q.i1120f.url, stand: STAND },
  f1120fMonatBuero: { wert: 4, quelle: Q.i1120f.url, stand: STAND },
  // FBAR
  fbarSchwelle: { wert: 10_000, quelle: Q.fbar.url, stand: STAND },
  fbarMonat: { wert: 4, quelle: Q.fbar.url, stand: STAND },
  fbarTag: { wert: 15, quelle: Q.fbar.url, stand: STAND },
  fbarVerlMonat: { wert: 10, quelle: Q.fbar.url, stand: STAND },
  fbarVerlTag: { wert: 15, quelle: Q.fbar.url, stand: STAND },
  // Form 1099-NEC
  necSchwelle: { wert: 2_000, quelle: Q.i1099.url, stand: STAND },
  necAbJahr: { wert: 2026, quelle: Q.i1099.url, stand: STAND },
  necSchwelle2027: { wert: 2_100, quelle: Q.rp202635.url, stand: STAND },
  necJahr2027: { wert: 2027, quelle: Q.rp202635.url, stand: STAND },
  necMonat: { wert: 1, quelle: Q.i1099.url, stand: STAND },
  necTag: { wert: 31, quelle: Q.i1099.url, stand: STAND },
  // Lohn: Meldung am letzten Tag des ersten Monats nach Quartal bzw. Jahr; Einzahlungsregeln in Publication 15
  lohnMonatNach: { wert: 1, quelle: Q.p509.url, stand: STAND },
  lohnEinzahlung: { wert: 15, quelle: Q.p509.url, stand: STAND },
  /** Bei vollständiger und rechtzeitiger Einzahlung: Form 940/941 spätestens an diesem Tag des Monats nach der Frist. */
  lohnSpaetTag: { wert: 10, quelle: Q.p509.url, stand: STAND },
  // Form 8822-B
  frist8822b: { wert: 60, quelle: Q.f8822b.url, stand: STAND },
  // Delaware (§ 18-1107; House Bill 400 ersetzt 300 $ durch 400 $ ab 01.01.2026)
  deLlcAlt: { wert: 300, quelle: Q.hb400Gesetz.url, stand: STAND },
  deLlcNeu: { wert: 400, quelle: Q.deCode.url, stand: STAND },
  deLlcNeuAb: { wert: 2026, quelle: Q.hb400Gesetz.url, stand: STAND },
  deLlcMonat: { wert: 6, quelle: Q.deCode.url, stand: STAND },
  deLlcTag: { wert: 1, quelle: Q.deCode.url, stand: STAND },
  deCorpMonat: { wert: 3, quelle: Q.deSteuern.url, stand: STAND },
  deCorpTag: { wert: 1, quelle: Q.deSteuern.url, stand: STAND },
  deCorpMindest: { wert: 175, quelle: Q.deSteuern.url, stand: STAND },
  deKapitalMindest: { wert: 400, quelle: Q.deSteuern.url, stand: STAND },
  deBericht: { wert: 50, quelle: Q.deSteuern.url, stand: STAND },
  deVerzug: { wert: 200, quelle: Q.deSteuern.url, stand: STAND },
  deVerzugProzent: { wert: 1.5, quelle: Q.deSteuern.url, stand: STAND },
  deVorausAb: { wert: 5_000, quelle: Q.deRechner.url, stand: STAND },
  deVoraus1: { wert: 40, quelle: Q.deRechner.url, stand: STAND },
  deVoraus2: { wert: 20, quelle: Q.deRechner.url, stand: STAND },
  deVoraus3: { wert: 20, quelle: Q.deRechner.url, stand: STAND },
  // Florida
  flBerichtLlc: { wert: 50, quelle: Q.fl6050213.url, stand: STAND },
  flBerichtCorp: { wert: 61.25, quelle: Q.fl6070122.url, stand: STAND },
  flZusatz: { wert: 88.75, quelle: Q.fl607193.url, stand: STAND },
  flZuschlag: { wert: 400, quelle: Q.fl607193.url, stand: STAND },
  flMonat: { wert: 5, quelle: Q.fl6050212.url, stand: STAND },
  flTag: { wert: 1, quelle: Q.fl6050212.url, stand: STAND },
  flF1120Monat: { wert: 5, quelle: Q.flDor.url, stand: STAND },
  flF1120Tag: { wert: 1, quelle: Q.flDor.url, stand: STAND },
  // Wyoming
  wyTag: { wert: 1, quelle: Q.wyBericht.url, stand: STAND },
  wyMindest: { wert: 60, quelle: Q.wyFaq.url, stand: STAND },
  wyAnteil: { wert: 0.0002, quelle: Q.wyFaq.url, stand: STAND },
  wyAufloesungTage: { wert: 60, quelle: Q.wyFaq.url, stand: STAND },
} as const;

// ── Daten (rein, ohne „heute“) ──────────────────────────────────────────────
const zwei = (n: number) => String(n).padStart(2, "0");
/** ISO-Datum aus Jahr, Monat, Tag. */
const iso = (j: number, m: number, t: number) => `${j}-${zwei(m)}-${zwei(t)}`;
/** Letzter Tag eines Monats als ISO-Datum. */
const monatsende = (j: number, m: number) => iso(j, m, new Date(Date.UTC(j, m, 0)).getUTCDate());
/** Wochentag eines ISO-Datums: 0 = Sonntag … 6 = Samstag. */
export function wochentag(d: string): number {
  const [j, m, t] = d.split("-").map(Number);
  return new Date(Date.UTC(j, m - 1, t)).getUTCDay();
}

export type FristTyp =
  | "lohn-jahr" | "nec" | "f1065" | "f8804" | "de-corp" | "f5472" | "f1120" | "fbar" | "voraus" | "rate8813"
  | "lohn-q" | "fl-bericht" | "fl-f1120" | "de-llc" | "nr" | "wy-bericht";
/** Reihenfolge bei gleichem Datum. */
const ORDNUNG: Record<FristTyp, number> = {
  "lohn-jahr": 10, nec: 11, f1065: 20, f8804: 21, "de-corp": 30, f5472: 40, f1120: 41, fbar: 42, voraus: 43, rate8813: 44,
  "lohn-q": 45, "fl-bericht": 50, "fl-f1120": 51, "de-llc": 60, nr: 61, "wy-bericht": 70,
};
/** Meldeschwelle der Form 1099-NEC nach dem Jahr der Zahlung — oder null, wenn die IRS für das Jahr hier (noch) keine nennt. */
const necSchwelleFuer = (jahr: number): number | null =>
  jahr === Z.necAbJahr.wert ? Z.necSchwelle.wert : jahr === Z.necJahr2027.wert ? Z.necSchwelle2027.wert : null;

/** Fristen der IRS (für die Wochenend-Markierung); FBAR (FinCEN) und die Staaten nicht. */
const BEI_DER_IRS = new Set<FristTyp>(["lohn-jahr", "nec", "f1065", "f8804", "f5472", "f1120", "voraus", "rate8813", "lohn-q", "nr"]);

export interface Frist { typ: FristTyp; datum: string; jahr: number; nr: number; schluessel: string }

/** Die Angaben in der Form, mit der das Werkzeug rechnet. */
function angaben(e: WerkzeugEingabe) {
  const gruendung = String(e.gruendung);
  return {
    staat: String(e.staat), art: String(e.art), gruendung,
    j0: Number(gruendung.slice(0, 4)), m0: Number(gruendung.slice(5, 7)),
    start: Number(e.start),
    konten: e.konten === true,
    usGeschaeft: e["us-geschaeft"] === true && e.art !== "corp",
    zahlungen: e.zahlungen === true,
    mitarbeiter: e.mitarbeiter === true,
  };
}

/** Jahressteuer einer Delaware-LLC für ein Steuerjahr (House Bill 400: neu ab 2026). */
export function delawareLlcSteuer(steuerjahr: number): number {
  return steuerjahr >= Z.deLlcNeuAb.wert ? Z.deLlcNeu.wert : Z.deLlcAlt.wert;
}
/** Florida Annual Report: Gebühr nach § 605.0213 bzw. § 607.0122 plus Zusatzgebühr nach § 607.193. */
export function floridaBericht(corp: boolean): number {
  return Math.round(((corp ? Z.flBerichtCorp.wert : Z.flBerichtLlc.wert) + Z.flZusatz.wert) * 100) / 100;
}

/**
 * Der Fristenplan, sprachneutral: jede Frist der drei Kalenderjahre ab „start“, nur für Zeiträume ab der Gründung.
 * Jahreserklärungen im Jahr Y gelten dem Steuerjahr Y − 1 (Kalenderjahr als Steuerjahr).
 */
export function fristenPlan(e: WerkzeugEingabe): Frist[] {
  const a = angaben(e);
  const aus: Frist[] = [];
  const neu = (typ: FristTyp, datum: string, jahr: number, nr = 0) =>
    aus.push({ typ, datum, jahr, nr, schluessel: `${typ}-${datum.slice(0, 4)}${nr ? `-${nr}` : ""}` });
  const llc = a.art === "llc-einzel" || a.art === "llc-mehrere";
  for (const y of [a.start, a.start + 1, a.start + 2]) {
    const t = y - 1;
    const aktiv = t >= a.j0;
    // Bund
    if (aktiv && a.art === "llc-einzel") neu("f5472", iso(y, Z.f1120Monat.wert, Z.bundTag.wert), t);
    if (aktiv && a.art === "corp") neu("f1120", iso(y, Z.f1120Monat.wert, Z.bundTag.wert), t);
    if (aktiv && a.art === "llc-mehrere") neu("f1065", iso(y, Z.f1065Monat.wert, Z.bundTag.wert), t);
    if (aktiv && a.art === "llc-mehrere" && a.usGeschaeft) neu("f8804", iso(y, Z.f8804Monat.wert, Z.bundTag.wert), t);
    if (aktiv && llc && a.usGeschaeft) neu("nr", iso(y, Z.nrMonat.wert, Z.bundTag.wert), t);
    if (y > a.j0 && a.art === "corp") [Z.voraus1, Z.voraus2, Z.voraus3, Z.voraus4].forEach((m, i) => neu("voraus", iso(y, m.wert, Z.bundTag.wert), y, i + 1));
    if (y > a.j0 && a.art === "llc-mehrere" && a.usGeschaeft) [Z.rate1, Z.rate2, Z.rate3, Z.rate4].forEach((m, i) => neu("rate8813", iso(y, m.wert, Z.bundTag.wert), y, i + 1));
    if (aktiv && a.konten) neu("fbar", iso(y, Z.fbarMonat.wert, Z.fbarTag.wert), t);
    if (aktiv && a.zahlungen) neu("nec", iso(y, Z.necMonat.wert, Z.necTag.wert), t);
    if (a.mitarbeiter) {
      if (aktiv) neu("lohn-jahr", monatsende(y, Z.lohnMonatNach.wert), t);
      for (const q of [1, 2, 3]) if (monatsende(y, q * 3) >= a.gruendung) neu("lohn-q", monatsende(y, q * 3 + Z.lohnMonatNach.wert), y, q);
    }
    // Bundesstaat
    if (aktiv && a.staat === "delaware" && llc) neu("de-llc", iso(y, Z.deLlcMonat.wert, Z.deLlcTag.wert), t);
    if (aktiv && a.staat === "delaware" && a.art === "corp") neu("de-corp", iso(y, Z.deCorpMonat.wert, Z.deCorpTag.wert), t);
    if (y > a.j0 && a.staat === "florida") neu("fl-bericht", iso(y, Z.flMonat.wert, Z.flTag.wert), y);
    if (aktiv && a.staat === "florida" && a.art === "corp") neu("fl-f1120", iso(y, Z.flF1120Monat.wert, Z.flF1120Tag.wert), t);
    if (y > a.j0 && a.staat === "wyoming") neu("wy-bericht", iso(y, a.m0, Z.wyTag.wert), y);
  }
  return aus.sort((x, y) => (x.datum < y.datum ? -1 : x.datum > y.datum ? 1 : ORDNUNG[x.typ] - ORDNUNG[y.typ]));
}

// ── Die Wörter (jede Zahl aus Z) ────────────────────────────────────────────
const MONATE: Record<WerkzeugSprache, readonly string[]> = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
const ZAHLWORT: Record<WerkzeugSprache, Record<number, string>> = {
  de: { 6: "sechs", 12: "zwölf", 60: "sechzig" },
  en: { 6: "six", 12: "twelve", 60: "sixty" },
};
/** Ordnungszahlen für „am zehnten Tag“ (keine Ziffer vor „Tag“). */
const ORDINAL: Record<WerkzeugSprache, Record<number, string>> = { de: { 10: "zehnten" }, en: { 10: "tenth" } };
const WOCHENTAG: Record<WerkzeugSprache, Record<number, string>> = { de: { 0: "Sonntag", 6: "Samstag" }, en: { 0: "Sunday", 6: "Saturday" } };
const fmt = (sp: WerkzeugSprache) => ({
  u: (n: number) => usdText(n, sp),
  p: (n: number) => prozentText(n, sp),
  d: (x: string) => datumText(x, sp),
  /** Tag und Monat ohne Jahr: „15. April“ / „15 April“. */
  tm: (m: number, t: number) => (sp === "en" ? `${t} ${MONATE.en[m - 1]}` : `${t}. ${MONATE.de[m - 1]}`),
  /** Dauern als Zahlwort (Sprachleitfaden E-510): die Zahl kommt aus Z, das Wort von hier. */
  zw: (n: number) => ZAHLWORT[sp][n] ?? String(n),
  /** Ordnungszahl als Wort: „zehnten“ / „tenth“. */
  ow: (n: number) => ORDINAL[sp][n] ?? String(n),
});
const de = fmt("de");
const en = fmt("en");

const T = {
  de: {
    kopf: ["Fällig am", "Frist", "Stelle", "Hinweis"],
    titel: {
      f5472: (j: number) => `Form 5472 mit Pro-forma-Form 1120 (Steuerjahr ${j})`,
      f1120: (j: number) => `Form 1120 mit Form 5472 (Steuerjahr ${j})`,
      f1065: (j: number) => `Form 1065 mit Schedule K-1 (Steuerjahr ${j})`,
      f8804: (j: number) => `Form 8804 und Form 8805, Steuerabzug für ausländische Gesellschafter (Steuerjahr ${j})`,
      nr: (j: number) => `Form 1040-NR der Eigentümer (Steuerjahr ${j})`,
      voraus: (j: number, nr: number) => `Vorauszahlung der Corporation, Rate ${nr} (Steuerjahr ${j})`,
      rate8813: (j: number, nr: number) => `Form 8813, Steuerabzug Rate ${nr} (Steuerjahr ${j})`,
      fbar: (j: number) => `FBAR (FinCEN Form 114) für das Kalenderjahr ${j}`,
      nec: (j: number) => `Form 1099-NEC für Zahlungen des Jahres ${j}`,
      "lohn-jahr": (j: number) => `Lohnmeldungen ${j}: Form 941 (4. Quartal), Form 940, Form W-2 und W-3`,
      "lohn-q": (j: number, nr: number) => `Form 941 für das ${nr}. Quartal ${j}`,
      "de-llc": (j: number) => `Delaware: Annual Tax der LLC (Steuerjahr ${j})`,
      "de-corp": (j: number) => `Delaware: Annual Report und Franchise Tax (Steuerjahr ${j})`,
      "fl-bericht": (j: number) => `Florida: Annual Report ${j}`,
      "fl-f1120": (j: number) => `Florida: Steuererklärung F-1120 (Steuerjahr ${j})`,
      "wy-bericht": (j: number) => `Wyoming: Annual Report ${j}`,
    } as Record<FristTyp, (j: number, nr: number) => string>,
    stelle: {
      irs: "IRS", irsSsa: "IRS und SSA", fincen: "FinCEN", de: "Delaware Division of Corporations",
      flStaat: "Florida Department of State", flDor: "Florida Department of Revenue", wy: "Wyoming Secretary of State",
    },
    hinweis: {
      f5472: (y: number) => `Per Fax oder Post, nicht elektronisch; mit Form 7004 verlängert auf den ${de.d(iso(y, 10, Z.bundTag.wert))}`,
      f1120: (y: number) => `Mit Form 7004 verlängert auf den ${de.d(iso(y, 10, Z.bundTag.wert))}; die Steuer bleibt zur ursprünglichen Frist fällig`,
      f1065: (y: number) => `Mit Form 7004 verlängert auf den ${de.d(iso(y, 9, Z.bundTag.wert))}; führt die LLC ihre Bücher außerhalb der USA und Puerto Ricos, gilt ohne Antrag der ${de.d(iso(y, Z.f1065AuslandMonat.wert, Z.bundTag.wert))}`,
      f8804: () => `Führt die LLC ihre Bücher außerhalb der USA und Puerto Ricos, gilt der ${de.tm(Z.f8804AuslandMonat.wert, Z.bundTag.wert)}`,
      nr: () => `Je Eigentümer, der eine Person ist und keinen US-Lohn mit Steuerabzug bezieht; mit US-Lohn gilt der ${de.tm(Z.nrMonatLohn.wert, Z.bundTag.wert)}`,
      voraus: () => `Nur wenn die erwartete Steuer ${de.u(Z.vorausSchwelle.wert)} oder mehr beträgt`,
      rate8813: () => "Steuerabzug auf den Anteil ausländischer Gesellschafter am Gewinn aus US-Geschäft",
      fbar: (y: number) => `Wenn die Konten zusammen ${de.u(Z.fbarSchwelle.wert)} überstiegen; automatisch verlängert bis ${de.d(iso(y, Z.fbarVerlMonat.wert, Z.fbarVerlTag.wert))}`,
      nec: (j: number) => { const w = necSchwelleFuer(j); return w ? `Je US-Auftragnehmer mit ${de.u(w)} oder mehr im Jahr` : `Für Zahlungen des Jahres ${j} gilt die Schwelle, die die IRS für dieses Jahr nennt`; },
      "lohn-jahr": () => "W-2 an jeden Mitarbeiter und mit W-3 an die SSA",
      "lohn-q": () => "Quartalsmeldung zu Lohnsteuer und Sozialabgaben",
      "de-llc": (j: number) => `${de.u(delawareLlcSteuer(j))} Jahressteuer; bei Verzug ${de.u(Z.deVerzug.wert)} Strafe und ${de.p(Z.deVerzugProzent.wert)} je Monat`,
      "de-corp": () => `Steuer mindestens ${de.u(Z.deCorpMindest.wert)}, Jahresbericht ${de.u(Z.deBericht.wert)}; bei Verzug ${de.u(Z.deVerzug.wert)} Strafe und ${de.p(Z.deVerzugProzent.wert)} je Monat`,
      "fl-bericht": (corp: boolean) => `${de.u(floridaBericht(corp))}; möglich ab ${de.tm(1, 1)}, nach dem ${de.tm(Z.flMonat.wert, Z.flTag.wert)} ${de.u(Z.flZuschlag.wert)} Zuschlag; fehlt der Bericht am dritten Freitag im September noch, folgt die Auflösung`,
      "fl-f1120": () => "Abzugeben auch dann, wenn keine Steuer anfällt",
      "wy-bericht": () => `License Tax mindestens ${de.u(Z.wyMindest.wert)}; bleibt der Bericht länger als ${de.zw(Z.wyAufloesungTage.wert)} Tage aus, löst der Staat die Gesellschaft auf`,
    },
    wochenende: (w: string) => `fällt auf einen ${w}: Es gilt der nächste Werktag, der in Washington, D.C. kein Feiertag ist`,
    jahre: (a: number, b: number) => (a === b ? `das Steuerjahr ${a}` : `die Steuerjahre ${a} bis ${b}`),
    zeile: {
      bund: "Bundeserklärung",
      bundWert: {
        "llc-einzel": `Form 5472 mit Pro-forma-Form 1120, am ${de.tm(Z.f1120Monat.wert, Z.bundTag.wert)} für das Vorjahr`,
        "llc-mehrere": `Form 1065 mit Schedule K-1, am ${de.tm(Z.f1065Monat.wert, Z.bundTag.wert)} für das Vorjahr`,
        corp: `Form 1120 mit Form 5472, am ${de.tm(Z.f1120Monat.wert, Z.bundTag.wert)} für das Vorjahr; Vorauszahlungen bei erwarteter Steuer von ${de.u(Z.vorausSchwelle.wert)} oder mehr`,
      } as Record<string, string>,
      verl: "Verlängerung",
      verlWert: `Form 7004 spätestens zur regulären Frist: ${de.zw(Z.verlaengerungMonate.wert)} Monate mehr für die Erklärung, nicht für die Zahlung`,
      staat: "Bundesstaat",
      staatWert: {
        "delaware-llc": `Delaware: Annual Tax ${de.u(Z.deLlcNeu.wert)} je Steuerjahr am ${de.tm(Z.deLlcMonat.wert, Z.deLlcTag.wert)} des Folgejahres; kein Annual Report`,
        "delaware-llc-alt": `Delaware: Annual Tax je Steuerjahr am ${de.tm(Z.deLlcMonat.wert, Z.deLlcTag.wert)} des Folgejahres, ${de.u(Z.deLlcAlt.wert)} für ${Z.deLlcNeuAb.wert - 1}, ab ${Z.deLlcNeuAb.wert} ${de.u(Z.deLlcNeu.wert)}; kein Annual Report`,
        "delaware-corp": `Delaware: Annual Report (${de.u(Z.deBericht.wert)}) und Franchise Tax (mindestens ${de.u(Z.deCorpMindest.wert)}) am ${de.tm(Z.deCorpMonat.wert, Z.deCorpTag.wert)} des Folgejahres`,
        "florida-llc": `Florida: Annual Report ${de.u(floridaBericht(false))} zwischen ${de.tm(1, 1)} und ${de.tm(Z.flMonat.wert, Z.flTag.wert)}`,
        "florida-corp": `Florida: Annual Report ${de.u(floridaBericht(true))} zwischen ${de.tm(1, 1)} und ${de.tm(Z.flMonat.wert, Z.flTag.wert)}, dazu Form F-1120 am ${de.tm(Z.flF1120Monat.wert, Z.flF1120Tag.wert)}`,
        anderer: "nicht im Plan: Die Fristen nennt der Secretary of State Ihres Staats",
      } as Record<string, string>,
      staatWyoming: (m: number) => `Wyoming: Annual Report mit License Tax (mindestens ${de.u(Z.wyMindest.wert)}) jedes Jahr am ${de.tm(m, Z.wyTag.wert)}`,
      konten: "Konten außerhalb der USA",
      kontenJa: `FBAR am ${de.tm(Z.fbarMonat.wert, Z.fbarTag.wert)}, automatisch verlängert bis ${de.tm(Z.fbarVerlMonat.wert, Z.fbarVerlTag.wert)}`,
      kontenNein: "nach Ihren Angaben keine FBAR-Meldung",
      anzahl: "Termine im Plan",
      anzahlWert: (n: number, s: number) => (n ? `${n} ${n === 1 ? "Termin" : "Termine"} in den Jahren ${s} bis ${s + 2}` : `keine in den Jahren ${s} bis ${s + 2}`),
      erster: "Erster Termin im Plan",
      vorher: "Vor dem Plan",
      vorherWert: (j: string, s: number) => `Fristen für ${j} lagen vor ${s}: Abgabe prüfen`,
    },
    ampel: {
      rot: (j: string, corp: boolean) => corp
        ? `Vor dem Plan lagen schon Fristen: die Bundesmeldungen für ${j}. Prüfen Sie, ob jede Form 1120 abgegeben ist, bei einem Anteilseigner aus dem Ausland mit mindestens ${de.p(Z.anteil5472.wert)} mit Form 5472. Fehlt Form 5472, setzt die IRS ${de.u(Z.strafe5472.wert)} je Formular fest.`
        : `Vor dem Plan lagen schon Fristen: die Bundesmeldungen für ${j}. Prüfen Sie, ob jede Form 5472 abgegeben ist. Fehlt eine, setzt die IRS ${de.u(Z.strafe5472.wert)} je Formular fest.`,
      gelbFrueh: (j: string) => `Vor dem Plan lagen schon Fristen: die Form 1065 für ${j}. Prüfen Sie, ob jede Erklärung abgegeben ist; eine verspätete Form 1065 kostet je Gesellschafter und Monat eine Strafe.`,
      gelbLeer: (s: number, g: string) => `In den Jahren ${s} bis ${s + 2} fällt nach Ihren Angaben noch keine Frist an, denn die Gesellschaft entsteht erst am ${g}. Wählen Sie ein späteres erstes Jahr im Plan.`,
      gelbSpaet: (g: string, j: number) => `Das Gründungsdatum (${g}) liegt nach dem Beginn des Plans. Die Fristen beginnen erst mit der Gründung; die erste Jahresmeldung ist im Jahr ${j} fällig.`,
      gelbAnderer: (n: number) => `Im Plan stehen ${n} ${n === 1 ? "Termin" : "Termine"} des Bundes. Die Fristen Ihres Bundesstaats fehlen; sie nennt der Secretary of State des Staats.`,
      gruen: (n: number, s: number, d: string) => `Nach Ihren Angaben enthält der Plan ${n} ${n === 1 ? "Termin" : "Termine"} in den Jahren ${s} bis ${s + 2}; der erste ist am ${d}.`,
    },
    hinweise: {
      kalenderjahr: "Gerechnet für ein Steuerjahr, das dem Kalenderjahr entspricht. Bei einem abweichenden Wirtschaftsjahr gelten andere Bundesfristen; das stimmen Sie mit Ihrem Steuerberater ab.",
      wochenende: "Fällt eine Frist der IRS auf einen Samstag, Sonntag oder gesetzlichen Feiertag in Washington, D.C., gilt der nächste Werktag. Der Plan zeigt das gesetzliche Datum und markiert Wochenenden nur bei den Fälligkeiten der IRS, nicht bei Verlängerungen; den FBAR reichen Sie bis zum gesetzlichen Datum ein.",
      vergangen: "Liegt ein Termin schon in der Vergangenheit, prüfen Sie, ob die Meldung abgegeben ist.",
      verlaengerung: `Form 7004 verlängert die Abgabe um ${de.zw(Z.verlaengerungMonate.wert)} Monate, nicht die Zahlung: Steuer ist zur ursprünglichen Frist fällig. Den Antrag stellen Sie spätestens am Tag der regulären Frist.`,
      gruendungsjahr: (j: number, einzel: boolean) => `Die erste Bundesmeldung gilt schon dem Gründungsjahr ${j}, auch bei einer Gründung kurz vor Jahresende.${einzel ? " Bei Form 5472 ist bereits die Einlage bei der Gründung meldepflichtig." : ""}`,
      einzel: `Form 5472 einer LLC mit einem Eigentümer aus dem Ausland geht per Fax an 855-887-7737 oder per Post an die IRS in Ogden; elektronisch lässt sie sich nicht einreichen. Fehlt sie, setzt die IRS ${de.u(Z.strafe5472.wert)} je Formular fest.`,
      mehrere: `Eine verspätete Form 1065 kostet je Gesellschafter und angefangenem Monat eine Strafe, höchstens für ${de.zw(Z.strafe1065Monate.wert)} Monate: ${de.u(Z.strafe1065.wert)} bei Erklärungen, die ${Z.strafe1065NeuJahr.wert - 1} fällig waren, ${de.u(Z.strafe1065Neu.wert)} bei Erklärungen, die ${Z.strafe1065NeuJahr.wert} fällig sind (Rev. Proc. 2025-32); für spätere Jahre legt die IRS den Betrag jedes Jahr neu fest.`,
      corp: `Form 5472 liegt der Form 1120 bei, wenn ein Anteilseigner aus dem Ausland mindestens ${de.p(Z.anteil5472.wert)} hält und es meldepflichtige Vorgänge mit ihm gab. Im Gründungsjahr (verkürztes Steuerjahr) gelten eigene Termine für Vorauszahlungen; der Plan zeigt sie ab dem Folgejahr. Das stimmen Sie mit Ihrem Steuerberater ab.`,
      usGeschaeft: `Mit Einkünften aus US-Geschäft geben die Eigentümer selbst eine US-Erklärung ab: eine Person Form 1040-NR, eine Kapitalgesellschaft (etwa eine GmbH) Form 1120-F, bei Kalenderjahr ohne Büro in den USA am ${de.tm(Z.f1120fMonat.wert, Z.bundTag.wert)}, mit Büro am ${de.tm(Z.f1120fMonatBuero.wert, Z.bundTag.wert)}. Vorauszahlungen und Steuerabzug stimmen Sie mit Ihrem Steuerberater ab.`,
      buecherAusland: (abzug: boolean) => `Führt die LLC ihre Bücher außerhalb der USA und Puerto Ricos, verschiebt sich die Frist für Form 1065${abzug ? " und für Form 8804 und 8805" : ""} ohne Antrag vom ${de.tm(Z.f1065Monat.wert, Z.bundTag.wert)} auf den ${de.tm(Z.f1065AuslandMonat.wert, Z.bundTag.wert)}; der Erklärung liegt dann ein Hinweis darauf bei.${abzug ? " Im Gründungsjahr gelten für die Raten der Form 8813 eigene Termine; der Plan zeigt sie ab dem Folgejahr." : ""}`,
      "delaware-llc": `Delaware: ${de.u(Z.deLlcNeu.wert)} je Steuerjahr seit ${Z.deLlcNeuAb.wert} (House Bill 400), für das Steuerjahr ${Z.deLlcNeuAb.wert - 1} waren es ${de.u(Z.deLlcAlt.wert)}. Einen Annual Report verlangt Delaware von der LLC nicht.`,
      "delaware-corp": `Delaware: Die Höhe der Franchise Tax hängt von Aktien und Vermögen ab (mindestens ${de.u(Z.deCorpMindest.wert)} oder ${de.u(Z.deKapitalMindest.wert)}, je nach Rechenweg). Beträgt die Steuer ${de.u(Z.deVorausAb.wert)} oder mehr, verlangt Delaware Vorauszahlungen: ${de.p(Z.deVoraus1.wert)} am ${de.tm(6, 1)}, ${de.p(Z.deVoraus2.wert)} am ${de.tm(9, 1)}, ${de.p(Z.deVoraus3.wert)} am ${de.tm(12, 1)}, den Rest am ${de.tm(3, 1)}.`,
      florida: (llc: boolean) => `Florida: Der erste Annual Report ist im Jahr nach dem Jahr fällig, in dem die Gründung wirksam wurde (Effective Date, laut Register). Nach dem ${de.tm(Z.flMonat.wert, Z.flTag.wert)} kommen ${de.u(Z.flZuschlag.wert)} Zuschlag hinzu; fehlt der Bericht am dritten Freitag im September noch, löst der Staat die Gesellschaft am vierten Freitag im September auf.${llc ? " Gehört die LLC ganz oder zum Teil einer Kapitalgesellschaft (etwa einer GmbH), reicht diese in Florida jedes Jahr Form F-1120 ein, auch ohne Steuer; eine LLC mit mehreren Eigentümern gibt dann zusätzlich Form F-1065 ab. Die Termine stimmen Sie mit Ihrem Steuerberater ab." : ""}`,
      wyoming: `Wyoming: Der Annual Report ist jedes Jahr am ersten Tag des Gründungsmonats fällig, erstmals im Jahr nach der Gründung. Die License Tax beträgt ${de.u(Z.wyMindest.wert)} oder ${de.p(Z.wyAnteil.wert * 100)} des in Wyoming gelegenen Vermögens, der höhere Betrag.`,
      anderer: "Die Fristen Ihres Bundesstaats stehen nicht im Plan. Annual Report und Staatsgebühren nennt der Secretary of State des Staats.",
      zahlungen: `Form 1099-NEC: Die Schwelle beträgt ${de.u(Z.necSchwelle.wert)} für Zahlungen im Jahr ${Z.necAbJahr.wert} und ${de.u(Z.necSchwelle2027.wert)} für Zahlungen im Jahr ${Z.necJahr2027.wert}; danach passt die IRS sie an die Inflation an. Zahlungen an Corporations zählen in der Regel nicht, Zahlungen an Anwälte schon. Zahlungen an Empfänger aus dem Ausland für Leistungen in den USA laufen über Form 1042-S; sie stehen nicht im Plan.`,
      mitarbeiter: `Die Fristen der Bundesstaaten für Löhne stehen nicht im Plan. Die Einzahlung der Lohnsteuer folgt eigenen Terminen (IRS Publication ${Z.lohnEinzahlung.wert}). Wer die Lohnsteuer vollständig und rechtzeitig eingezahlt hat, darf Form 940 und 941 bis zum ${de.ow(Z.lohnSpaetTag.wert)} Tag des Monats nach der genannten Frist abgeben.`,
      f8822b: `Wechselt die verantwortliche Person (Responsible Party) der EIN, meldet die Gesellschaft das binnen ${de.zw(Z.frist8822b.wert)} Tagen mit Form 8822-B.`,
      boi: `Eine BOI-Meldung an FinCEN gehört nicht in den Plan: In den USA gegründete Gesellschaften sind seit dem ${de.d(BOI_VORLAEUFIG)} befreit, die endgültige Regel gilt seit dem ${de.d(BOI_ENDGUELTIG)}.`,
      stand: (d: string) => `Stand der Fristen und Beträge: ${d}, laut IRS, FinCEN und den Staaten. Der Plan folgt Ihren Angaben. Die Termine stimmen Sie mit Ihrem Steuerberater ab.`,
    },
  },
  en: {
    kopf: ["Due on", "Deadline", "Authority", "Note"],
    titel: {
      f5472: (j: number) => `Form 5472 with pro forma Form 1120 (tax year ${j})`,
      f1120: (j: number) => `Form 1120 with Form 5472 (tax year ${j})`,
      f1065: (j: number) => `Form 1065 with Schedule K-1 (tax year ${j})`,
      f8804: (j: number) => `Form 8804 and Form 8805, withholding for foreign partners (tax year ${j})`,
      nr: (j: number) => `Form 1040-NR for each owner (tax year ${j})`,
      voraus: (j: number, nr: number) => `Corporation estimated tax, instalment ${nr} (tax year ${j})`,
      rate8813: (j: number, nr: number) => `Form 8813, withholding instalment ${nr} (tax year ${j})`,
      fbar: (j: number) => `FBAR (FinCEN Form 114) for calendar year ${j}`,
      nec: (j: number) => `Form 1099-NEC for payments made in ${j}`,
      "lohn-jahr": (j: number) => `Payroll filings ${j}: Form 941 (Q4), Form 940, Forms W-2 and W-3`,
      "lohn-q": (j: number, nr: number) => `Form 941 for Q${nr} ${j}`,
      "de-llc": (j: number) => `Delaware: LLC annual tax (tax year ${j})`,
      "de-corp": (j: number) => `Delaware: annual report and franchise tax (tax year ${j})`,
      "fl-bericht": (j: number) => `Florida: annual report ${j}`,
      "fl-f1120": (j: number) => `Florida: corporate income tax return F-1120 (tax year ${j})`,
      "wy-bericht": (j: number) => `Wyoming: annual report ${j}`,
    } as Record<FristTyp, (j: number, nr: number) => string>,
    stelle: {
      irs: "IRS", irsSsa: "IRS and SSA", fincen: "FinCEN", de: "Delaware Division of Corporations",
      flStaat: "Florida Department of State", flDor: "Florida Department of Revenue", wy: "Wyoming Secretary of State",
    },
    hinweis: {
      f5472: (y: number) => `By fax or post, not electronically; extended to ${en.d(iso(y, 10, Z.bundTag.wert))} with Form 7004`,
      f1120: (y: number) => `Extended to ${en.d(iso(y, 10, Z.bundTag.wert))} with Form 7004; the tax remains due on the original date`,
      f1065: (y: number) => `Extended to ${en.d(iso(y, 9, Z.bundTag.wert))} with Form 7004; if the LLC keeps its books outside the US and Puerto Rico, ${en.d(iso(y, Z.f1065AuslandMonat.wert, Z.bundTag.wert))} applies without a request`,
      f8804: () => `If the LLC keeps its books outside the US and Puerto Rico, ${en.tm(Z.f8804AuslandMonat.wert, Z.bundTag.wert)} applies`,
      nr: () => `For each owner who is an individual without US wages subject to withholding; with US wages, ${en.tm(Z.nrMonatLohn.wert, Z.bundTag.wert)} applies`,
      voraus: () => `Only if the expected tax is ${en.u(Z.vorausSchwelle.wert)} or more`,
      rate8813: () => "Withholding on the foreign partners’ share of income from a US trade or business",
      fbar: (y: number) => `If the accounts together exceeded ${en.u(Z.fbarSchwelle.wert)}; automatically extended to ${en.d(iso(y, Z.fbarVerlMonat.wert, Z.fbarVerlTag.wert))}`,
      nec: (j: number) => { const w = necSchwelleFuer(j); return w ? `For each US contractor paid ${en.u(w)} or more in the year` : `For payments made in ${j}, the threshold the IRS states for that year applies`; },
      "lohn-jahr": () => "W-2 to each employee and, with W-3, to the SSA",
      "lohn-q": () => "Quarterly return for income tax withholding and social security contributions",
      "de-llc": (j: number) => `${en.u(delawareLlcSteuer(j))} annual tax; if late, ${en.u(Z.deVerzug.wert)} penalty and ${en.p(Z.deVerzugProzent.wert)} a month`,
      "de-corp": () => `Tax of at least ${en.u(Z.deCorpMindest.wert)}, annual report ${en.u(Z.deBericht.wert)}; if late, ${en.u(Z.deVerzug.wert)} penalty and ${en.p(Z.deVerzugProzent.wert)} a month`,
      "fl-bericht": (corp: boolean) => `${en.u(floridaBericht(corp))}; possible from ${en.tm(1, 1)}, after ${en.tm(Z.flMonat.wert, Z.flTag.wert)} a ${en.u(Z.flZuschlag.wert)} late charge; if the report is still missing on the third Friday in September, dissolution follows`,
      "fl-f1120": () => "To be filed even if no tax is due",
      "wy-bericht": () => `Licence tax of at least ${en.u(Z.wyMindest.wert)}; if the report is more than ${en.zw(Z.wyAufloesungTage.wert)} days late, the state dissolves the company`,
    },
    wochenende: (w: string) => `falls on a ${w}: the next business day that is not a holiday in Washington, D.C. applies`,
    jahre: (a: number, b: number) => (a === b ? `tax year ${a}` : `tax years ${a} to ${b}`),
    zeile: {
      bund: "Federal return",
      bundWert: {
        "llc-einzel": `Form 5472 with pro forma Form 1120, on ${en.tm(Z.f1120Monat.wert, Z.bundTag.wert)} for the previous year`,
        "llc-mehrere": `Form 1065 with Schedule K-1, on ${en.tm(Z.f1065Monat.wert, Z.bundTag.wert)} for the previous year`,
        corp: `Form 1120 with Form 5472, on ${en.tm(Z.f1120Monat.wert, Z.bundTag.wert)} for the previous year; estimated tax if the expected tax is ${en.u(Z.vorausSchwelle.wert)} or more`,
      } as Record<string, string>,
      verl: "Extension",
      verlWert: `Form 7004 by the regular due date: ${en.zw(Z.verlaengerungMonate.wert)} more months for the return, not for payment`,
      staat: "State",
      staatWert: {
        "delaware-llc": `Delaware: annual tax of ${en.u(Z.deLlcNeu.wert)} per tax year on ${en.tm(Z.deLlcMonat.wert, Z.deLlcTag.wert)} of the following year; no annual report`,
        "delaware-llc-alt": `Delaware: annual tax per tax year on ${en.tm(Z.deLlcMonat.wert, Z.deLlcTag.wert)} of the following year, ${en.u(Z.deLlcAlt.wert)} for ${Z.deLlcNeuAb.wert - 1}, ${en.u(Z.deLlcNeu.wert)} from ${Z.deLlcNeuAb.wert}; no annual report`,
        "delaware-corp": `Delaware: annual report (${en.u(Z.deBericht.wert)}) and franchise tax (at least ${en.u(Z.deCorpMindest.wert)}) on ${en.tm(Z.deCorpMonat.wert, Z.deCorpTag.wert)} of the following year`,
        "florida-llc": `Florida: annual report ${en.u(floridaBericht(false))} between ${en.tm(1, 1)} and ${en.tm(Z.flMonat.wert, Z.flTag.wert)}`,
        "florida-corp": `Florida: annual report ${en.u(floridaBericht(true))} between ${en.tm(1, 1)} and ${en.tm(Z.flMonat.wert, Z.flTag.wert)}, plus Form F-1120 on ${en.tm(Z.flF1120Monat.wert, Z.flF1120Tag.wert)}`,
        anderer: "not in the plan: your state’s Secretary of State publishes the deadlines",
      } as Record<string, string>,
      staatWyoming: (m: number) => `Wyoming: annual report with licence tax (at least ${en.u(Z.wyMindest.wert)}) each year on ${en.tm(m, Z.wyTag.wert)}`,
      konten: "Accounts outside the US",
      kontenJa: `FBAR on ${en.tm(Z.fbarMonat.wert, Z.fbarTag.wert)}, automatically extended to ${en.tm(Z.fbarVerlMonat.wert, Z.fbarVerlTag.wert)}`,
      kontenNein: "no FBAR filing according to your details",
      anzahl: "Dates in the plan",
      anzahlWert: (n: number, s: number) => (n ? `${n} ${n === 1 ? "date" : "dates"} in the years ${s} to ${s + 2}` : `none in the years ${s} to ${s + 2}`),
      erster: "First date in the plan",
      vorher: "Before the plan",
      vorherWert: (j: string, s: number) => `Deadlines for ${j} fell before ${s}: check the filings`,
    },
    ampel: {
      rot: (j: string, corp: boolean) => corp
        ? `Some deadlines fell before the start of the plan: the federal filings for ${j}. Check that every Form 1120 has been filed, with Form 5472 where a foreign shareholder holds at least ${en.p(Z.anteil5472.wert)}. Where Form 5472 is missing, the IRS assesses ${en.u(Z.strafe5472.wert)} per form.`
        : `Some deadlines fell before the start of the plan: the federal filings for ${j}. Check that every Form 5472 has been filed. Where one is missing, the IRS assesses ${en.u(Z.strafe5472.wert)} per form.`,
      gelbFrueh: (j: string) => `Some deadlines fell before the start of the plan: Form 1065 for ${j}. Check that every return has been filed; a late Form 1065 carries a penalty for each partner and month.`,
      gelbLeer: (s: number, g: string) => `According to your details, no deadline falls in the years ${s} to ${s + 2}, as the company is only formed on ${g}. Choose a later first year for the plan.`,
      gelbSpaet: (g: string, j: number) => `The date of formation (${g}) lies after the start of the plan. Deadlines only begin with formation; the first annual filing falls due in ${j}.`,
      gelbAnderer: (n: number) => `The plan lists ${n} federal ${n === 1 ? "date" : "dates"}. The deadlines of your state are missing; the state’s Secretary of State publishes them.`,
      gruen: (n: number, s: number, d: string) => `According to your details, the plan holds ${n} ${n === 1 ? "date" : "dates"} in the years ${s} to ${s + 2}; the first is on ${d}.`,
    },
    hinweise: {
      kalenderjahr: "Calculated for a company whose tax year is the calendar year. With a different financial year, other federal deadlines apply; agree this with your tax adviser.",
      wochenende: "If an IRS deadline falls on a Saturday, Sunday or legal holiday in Washington, D.C., the next business day applies. The plan shows the statutory date and marks weekends for IRS due dates only, not for extensions; file the FBAR by the statutory date.",
      vergangen: "If a date has already passed, check that the filing was made.",
      verlaengerung: `Form 7004 extends the time to file by ${en.zw(Z.verlaengerungMonate.wert)} months, not the time to pay: tax is due on the original date. You file the request no later than the regular due date.`,
      gruendungsjahr: (j: number, einzel: boolean) => `The first federal filing already covers the year of formation, ${j}, even if the company was formed shortly before the year end.${einzel ? " For Form 5472, the contribution made on formation is already reportable." : ""}`,
      einzel: `The Form 5472 of a single-member LLC with a foreign owner goes to the IRS by fax to 855-887-7737 or by post to Ogden; it cannot be filed electronically. Where it is missing, the IRS assesses ${en.u(Z.strafe5472.wert)} per form.`,
      mehrere: `A late Form 1065 carries a penalty for each partner and each month or part of a month, for a maximum of ${en.zw(Z.strafe1065Monate.wert)} months: ${en.u(Z.strafe1065.wert)} for returns due in ${Z.strafe1065NeuJahr.wert - 1}, ${en.u(Z.strafe1065Neu.wert)} for returns due in ${Z.strafe1065NeuJahr.wert} (Rev. Proc. 2025-32); for later years the IRS sets the amount afresh each year.`,
      corp: `Form 5472 is attached to Form 1120 if a foreign shareholder holds at least ${en.p(Z.anteil5472.wert)} and there were reportable transactions with that shareholder. In the year of formation (a short tax year), separate dates apply to estimated tax; the plan shows them from the following year. Agree this with your tax adviser.`,
      usGeschaeft: `With income from a US trade or business, the owners file a US return themselves: an individual files Form 1040-NR, a corporation (such as a GmbH) Form 1120-F, for a calendar year on ${en.tm(Z.f1120fMonat.wert, Z.bundTag.wert)} without an office in the US and on ${en.tm(Z.f1120fMonatBuero.wert, Z.bundTag.wert)} with one. Agree estimated tax and withholding with your tax adviser.`,
      buecherAusland: (abzug: boolean) => `If the LLC keeps its books outside the US and Puerto Rico, the deadline for Form 1065${abzug ? " and for Forms 8804 and 8805" : ""} moves from ${en.tm(Z.f1065Monat.wert, Z.bundTag.wert)} to ${en.tm(Z.f1065AuslandMonat.wert, Z.bundTag.wert)} without a request; the return then carries a statement to that effect.${abzug ? " In the year of formation, separate dates apply to the Form 8813 instalments; the plan shows them from the following year." : ""}`,
      "delaware-llc": `Delaware: ${en.u(Z.deLlcNeu.wert)} per tax year since ${Z.deLlcNeuAb.wert} (House Bill 400); for tax year ${Z.deLlcNeuAb.wert - 1} it was ${en.u(Z.deLlcAlt.wert)}. Delaware does not require an annual report from the LLC.`,
      "delaware-corp": `Delaware: the franchise tax depends on shares and assets (at least ${en.u(Z.deCorpMindest.wert)} or ${en.u(Z.deKapitalMindest.wert)}, depending on the method). If the tax is ${en.u(Z.deVorausAb.wert)} or more, Delaware requires estimated payments: ${en.p(Z.deVoraus1.wert)} on ${en.tm(6, 1)}, ${en.p(Z.deVoraus2.wert)} on ${en.tm(9, 1)}, ${en.p(Z.deVoraus3.wert)} on ${en.tm(12, 1)}, the balance on ${en.tm(3, 1)}.`,
      florida: (llc: boolean) => `Florida: the first annual report is due in the year after the year in which the formation took effect (effective date, as shown in the register). After ${en.tm(Z.flMonat.wert, Z.flTag.wert)}, a ${en.u(Z.flZuschlag.wert)} late charge is added; if the report is still missing on the third Friday in September, the state dissolves the company on the fourth Friday in September.${llc ? " If the LLC is wholly or partly owned by a corporation (such as a GmbH), that corporation files Form F-1120 in Florida every year, even if no tax is due; a multi-member LLC then also files Form F-1065. Agree the dates with your tax adviser." : ""}`,
      wyoming: `Wyoming: the annual report is due each year on the first day of the month of formation, for the first time in the year after formation. The licence tax is ${en.u(Z.wyMindest.wert)} or ${en.p(Z.wyAnteil.wert * 100)} of the assets located in Wyoming, whichever is greater.`,
      anderer: "The deadlines of your state are not in the plan. The state’s Secretary of State publishes the annual report and state fees.",
      zahlungen: `Form 1099-NEC: the threshold is ${en.u(Z.necSchwelle.wert)} for payments made in ${Z.necAbJahr.wert} and ${en.u(Z.necSchwelle2027.wert)} for payments made in ${Z.necJahr2027.wert}; after that, the IRS adjusts it for inflation. Payments to corporations generally do not count, payments to attorneys do. Payments to foreign recipients for services in the US are reported on Form 1042-S; they are not in the plan.`,
      mitarbeiter: `State payroll deadlines are not in the plan. Deposits of withheld tax follow their own dates (IRS Publication ${Z.lohnEinzahlung.wert}). If the withheld tax has been deposited in full and on time, Forms 940 and 941 may be filed by the ${en.ow(Z.lohnSpaetTag.wert)} day of the month after the date shown.`,
      f8822b: `If the responsible party for the EIN changes, the company reports this on Form 8822-B within ${en.zw(Z.frist8822b.wert)} days.`,
      boi: `A BOI report to FinCEN does not belong in the plan: companies formed in the United States have been exempt since ${en.d(BOI_VORLAEUFIG)}, and the final rule has applied since ${en.d(BOI_ENDGUELTIG)}.`,
      stand: (d: string) => `Deadlines and amounts as at ${d}, according to the IRS, FinCEN and the states. The plan follows your details. Agree the dates with your tax adviser.`,
    },
  },
} as const;

// ── Rechnen ─────────────────────────────────────────────────────────────────
function stelleVon(typ: FristTyp, sp: WerkzeugSprache): string {
  const s = T[sp].stelle;
  if (typ === "lohn-jahr") return s.irsSsa;
  if (typ === "fbar") return s.fincen;
  if (typ === "de-llc" || typ === "de-corp") return s.de;
  if (typ === "fl-bericht") return s.flStaat;
  if (typ === "fl-f1120") return s.flDor;
  if (typ === "wy-bericht") return s.wy;
  return s.irs;
}

function hinweisVon(f: Frist, corp: boolean, sp: WerkzeugSprache): string {
  const h = T[sp].hinweis;
  const y = Number(f.datum.slice(0, 4));
  switch (f.typ) {
    case "f5472": return h.f5472(y);
    case "f1120": return h.f1120(y);
    case "f1065": return h.f1065(y);
    case "f8804": return h.f8804();
    case "nr": return h.nr();
    case "voraus": return h.voraus();
    case "rate8813": return h.rate8813();
    case "fbar": return h.fbar(y);
    case "nec": return h.nec(f.jahr);
    case "lohn-jahr": return h["lohn-jahr"]();
    case "lohn-q": return h["lohn-q"]();
    case "de-llc": return h["de-llc"](f.jahr);
    case "de-corp": return h["de-corp"]();
    case "fl-bericht": return h["fl-bericht"](corp);
    case "fl-f1120": return h["fl-f1120"]();
    case "wy-bericht": return h["wy-bericht"]();
  }
}

/** Der Hinweis einer Zeile samt Wochenend-Markierung (nur Fristen der IRS). */
function zeilenHinweis(f: Frist, corp: boolean, sp: WerkzeugSprache): string {
  const w = wochentag(f.datum);
  const basis = hinweisVon(f, corp, sp);
  if (!BEI_DER_IRS.has(f.typ) || (w !== 0 && w !== 6)) return basis;
  return `${basis}; ${T[sp].wochenende(WOCHENTAG[sp][w])}`;
}

function rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp];
  const a = angaben(e);
  const d = (x: string) => datumText(x, sp);
  const corp = a.art === "corp";
  const plan = fristenPlan(e);
  const n = plan.length;
  const frueh = a.j0 <= a.start - 2;
  const jahreVorher = t.jahre(a.j0, a.start - 2);
  // Form 5472 der Foreign-owned U.S. DE gilt erst für Steuerjahre ab 2017 (i5472) — die rote Einschätzung nennt nur diese.
  const jahreBund = a.art === "llc-einzel" ? t.jahre(Math.max(a.j0, Z.de5472Ab.wert), a.start - 2) : jahreVorher;

  const zeilenPlan = plan.map((f) => [d(f.datum), t.titel[f.typ](f.jahr, f.nr), stelleVon(f.typ, sp), zeilenHinweis(f, corp, sp)]);

  // Delaware-LLC: Liegt das Steuerjahr vor House Bill 400 im Plan, nennt die Zusammenfassung beide Beträge.
  const deLlcAlt = a.start - 1 < Z.deLlcNeuAb.wert && a.j0 < Z.deLlcNeuAb.wert;
  const staatWert = a.staat === "wyoming" ? t.zeile.staatWyoming(a.m0)
    : a.staat === "anderer" ? t.zeile.staatWert.anderer
    : a.staat === "delaware" && !corp && deLlcAlt ? t.zeile.staatWert["delaware-llc-alt"]
    : t.zeile.staatWert[`${a.staat}-${corp ? "corp" : "llc"}`];

  const zeilen: NonNullable<WerkzeugErgebnis["zeilen"]> = [
    { label: t.zeile.bund, wert: t.zeile.bundWert[a.art] },
    { label: t.zeile.verl, wert: t.zeile.verlWert },
    { label: t.zeile.staat, wert: staatWert },
    { label: t.zeile.konten, wert: a.konten ? t.zeile.kontenJa : t.zeile.kontenNein },
    { label: t.zeile.anzahl, wert: t.zeile.anzahlWert(n, a.start), ...(n ? {} : { haupt: true as const }) },
    ...(n ? [{ label: t.zeile.erster, wert: `${d(plan[0].datum)}: ${zeilenPlan[0][1]}`, haupt: true as const }] : []),
    ...(frueh ? [{ label: t.zeile.vorher, wert: t.zeile.vorherWert(jahreVorher, a.start) }] : []),
  ];

  // Einschätzung: zuerst ein Gründungsdatum nach dem Beginn des Plans, dann Fristen vor dem Plan, dann der fremde Staat.
  const ampel: WerkzeugErgebnis["ampel"] = a.j0 > a.start
    ? { stufe: "gelb", text: n ? t.ampel.gelbSpaet(d(a.gruendung), a.j0 + 1) : t.ampel.gelbLeer(a.start, d(a.gruendung)) }
    : frueh && a.art !== "llc-mehrere" ? { stufe: "rot", text: t.ampel.rot(jahreBund, corp) }
    : frueh ? { stufe: "gelb", text: t.ampel.gelbFrueh(jahreVorher) }
    : a.staat === "anderer" ? { stufe: "gelb", text: t.ampel.gelbAnderer(n) }
    : { stufe: "gruen", text: t.ampel.gruen(n, a.start, d(plan[0]?.datum ?? a.gruendung)) };

  const h = t.hinweise;
  const staatHinweis = a.staat === "delaware" ? (corp ? h["delaware-corp"] : h["delaware-llc"])
    : a.staat === "florida" ? h.florida(!corp) : a.staat === "wyoming" ? h.wyoming : h.anderer;
  const hinweise = [
    h.kalenderjahr,
    h.wochenende,
    h.vergangen,
    h.verlaengerung,
    ...(a.j0 >= a.start - 1 && a.j0 <= a.start + 1 ? [h.gruendungsjahr(a.j0, a.art === "llc-einzel")] : []),
    a.art === "llc-einzel" ? h.einzel : a.art === "llc-mehrere" ? h.mehrere : h.corp,
    ...(a.usGeschaeft ? [h.usGeschaeft] : []),
    ...(a.art === "llc-mehrere" ? [h.buecherAusland(a.usGeschaeft)] : []),
    staatHinweis,
    ...(a.zahlungen ? [h.zahlungen] : []),
    ...(a.mitarbeiter ? [h.mitarbeiter] : []),
    h.f8822b,
    h.boi,
    h.stand(d(STAND)),
  ];

  return {
    ampel,
    zeilen,
    ...(n ? { tabelle: { kopf: [...t.kopf], zeilen: zeilenPlan, hervor: 0 } } : {}),
    hinweise,
    termine: plan.map((f, i) => ({
      titel: zeilenPlan[i][1],
      datum: f.datum,
      text: `${zeilenPlan[i][2]}. ${zeilenPlan[i][3]}.`,
      schluessel: f.schluessel,
    })),
  };
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
export const WERKZEUG = definiereWerkzeug({
  key: "fristen-planer",
  felder: [
    { key: "staat", typ: "auswahl", label: { de: "Bundesstaat der Gründung", en: "State of formation" },
      hilfe: { de: "Für einen anderen Staat zeigt der Plan nur die Fristen des Bundes.", en: "For another state, the plan shows the federal deadlines only." },
      optionen: [
        { key: "delaware", label: { de: "Delaware", en: "Delaware" } },
        { key: "florida", label: { de: "Florida", en: "Florida" } },
        { key: "wyoming", label: { de: "Wyoming", en: "Wyoming" } },
        { key: "anderer", label: { de: "Anderer Staat", en: "Another state" } },
      ] },
    { key: "art", typ: "auswahl", label: { de: "Rechtsform und Besteuerung", en: "Entity type and tax treatment" },
      hilfe: { de: "Eine LLC, die mit Form 8832 die Besteuerung als Corporation gewählt hat, zählt als Corporation.", en: "An LLC that has elected to be taxed as a corporation on Form 8832 counts as a corporation." },
      optionen: [
        { key: "llc-einzel", label: { de: "LLC mit einem Eigentümer aus dem Ausland", en: "Single-member LLC with a foreign owner" } },
        { key: "llc-mehrere", label: { de: "LLC mit mehreren Eigentümern", en: "Multi-member LLC" } },
        { key: "corp", label: { de: "Corporation (C-Corp)", en: "Corporation (C corporation)" } },
      ] },
    { key: "gruendung", typ: "datum", min: "2000-01-01", max: "2028-12-31", label: { de: "Gründungsdatum (Effective Date)", en: "Date of formation (effective date)" },
      hilfe: { de: "Der Tag, an dem die Gründungsurkunde wirksam wurde. Er bestimmt das erste Steuerjahr und in Wyoming den Monat des Annual Report.", en: "The day on which the formation document took effect. It sets the first tax year and, in Wyoming, the month of the annual report." } },
    { key: "start", typ: "auswahl", label: { de: "Erstes Jahr im Plan", en: "First year of the plan" },
      hilfe: { de: "Der Plan zeigt dieses Kalenderjahr und die beiden folgenden.", en: "The plan shows this calendar year and the two that follow." },
      optionen: ["2026", "2027", "2028"].map((j) => ({ key: j, label: { de: j, en: j } })) },
    { key: "konten", typ: "ja-nein",
      label: { de: `Konten der Gesellschaft außerhalb der USA, zusammen über ${de.u(Z.fbarSchwelle.wert)}`, en: `Company accounts outside the US, combined over ${en.u(Z.fbarSchwelle.wert)}` },
      hilfe: { de: "Maßgeblich ist der höchste Gesamtstand im Kalenderjahr, auch an einem einzigen Tag.", en: "What counts is the highest combined balance in the calendar year, even on a single day." } },
    { key: "us-geschaeft", typ: "ja-nein", zeigeWenn: { feld: "art", ist: ["llc-einzel", "llc-mehrere"] },
      label: { de: "Einkünfte aus einer Geschäftstätigkeit in den USA (US trade or business)", en: "Income from a US trade or business" },
      hilfe: { de: "Etwa durch Personal, Büro oder Lager in den USA. Ob das zutrifft, stimmen Sie mit Ihrem Steuerberater ab.", en: "For example through staff, an office or a warehouse in the US. Agree with your tax adviser whether this applies." } },
    { key: "zahlungen", typ: "ja-nein",
      label: { de: `Zahlungen an US-Auftragnehmer, je Empfänger ${de.u(Z.necSchwelle.wert)} oder mehr im Jahr (${Z.necJahr2027.wert}: ${de.u(Z.necSchwelle2027.wert)})`, en: `Payments to US contractors of ${en.u(Z.necSchwelle.wert)} or more a year per recipient (${Z.necJahr2027.wert}: ${en.u(Z.necSchwelle2027.wert)})` },
      hilfe: { de: "Für Leistungen von US-Personen, die nicht bei der Gesellschaft angestellt sind (Form 1099-NEC); Zahlungen an Corporations zählen in der Regel nicht, an Anwälte schon.", en: "For services from US persons who are not employed by the company (Form 1099-NEC); payments to corporations generally do not count, payments to attorneys do." } },
    { key: "mitarbeiter", typ: "ja-nein",
      label: { de: "Angestellte in den USA mit Lohnabrechnung", en: "Employees in the US on payroll" },
      hilfe: { de: "Dann kommen die Lohnmeldungen an IRS und SSA hinzu (Form 941, 940, W-2).", en: "The payroll filings with the IRS and the SSA are then added (Forms 941, 940, W-2)." } },
  ],
  // Das Beispiel, das Google liest: Delaware-LLC eines Gründers aus dem Ausland, gegründet im März 2026, mit Konto in Europa.
  vorgabe: { staat: "delaware", art: "llc-einzel", gruendung: "2026-03-16", start: "2027", konten: true, "us-geschaeft": false, zahlungen: false, mitarbeiter: false },
  // Zusammen erreichen Vorgabe und Beispiele jeden Textzweig von rechne — sonst sähen die Wortwände ihn nie.
  beispiele: [
    // Florida-Corporation mit allem: Vorauszahlungen, F-1120, FBAR, 1099-NEC (Jahr 2025 und 2026), Lohnmeldungen → grün.
    { staat: "florida", art: "corp", gruendung: "2025-06-10", start: "2026", konten: true, zahlungen: true, mitarbeiter: true },
    // Wyoming-LLC mit mehreren Eigentümern und US-Geschäft, gegründet 2023, Plan ab 2026 → Fristen vor dem Plan (gelb).
    { staat: "wyoming", art: "llc-mehrere", gruendung: "2023-09-05", start: "2026", konten: false, "us-geschaeft": true, zahlungen: false, mitarbeiter: false },
    // Delaware-Corporation, gegründet 2024, Plan ab 2027 → Form 5472 vor dem Plan (rot), zwei Steuerjahre.
    { staat: "delaware", art: "corp", gruendung: "2024-02-01", start: "2027", konten: false, zahlungen: false, mitarbeiter: false },
    // Anderer Staat, LLC mit einem Eigentümer, Gründung nach dem Beginn des Plans (gelb), mit US-Geschäft und 1099-NEC.
    { staat: "anderer", art: "llc-einzel", gruendung: "2027-08-20", start: "2026", konten: false, "us-geschaeft": true, zahlungen: true, mitarbeiter: false },
    // Gründung erst Ende 2028, Plan ab 2026 → keine Frist im Plan (nicht berechenbar, gelb).
    { staat: "florida", art: "llc-einzel", gruendung: "2028-11-30", start: "2026", konten: false, "us-geschaeft": false, zahlungen: false, mitarbeiter: false },
    // Delaware-LLC, gegründet im Dezember 2025: Steuerjahr 2025 noch 300 $, erste Form 5472 am 15. April 2026 → grün.
    { staat: "delaware", art: "llc-einzel", gruendung: "2025-12-20", start: "2026", konten: false, "us-geschaeft": false, zahlungen: true, mitarbeiter: false },
    // Wyoming-Corporation, gegründet am 1. Dezember 2026, Plan ab 2028 mit Angestellten → ein Steuerjahr vor dem Plan (rot).
    { staat: "wyoming", art: "corp", gruendung: "2026-12-01", start: "2028", konten: true, zahlungen: false, mitarbeiter: true },
    // Anderer Staat, LLC mit mehreren Eigentümern ohne US-Geschäft → gelb (Staat fehlt).
    { staat: "anderer", art: "llc-mehrere", gruendung: "2026-01-15", start: "2027", konten: true, "us-geschaeft": false, zahlungen: false, mitarbeiter: false },
    // Gründung im ersten Jahr des Plans mit Angestellten: Quartal 1 entfällt; Florida-LLC mit mehreren Eigentümern → grün.
    { staat: "florida", art: "llc-mehrere", gruendung: "2027-05-01", start: "2027", konten: false, "us-geschaeft": true, zahlungen: false, mitarbeiter: true },
    // Höchstwerte: Gründung am letzten möglichen Tag, Plan ab 2028 → nur das letzte Quartal fällt in den Plan.
    { staat: "wyoming", art: "llc-einzel", gruendung: "2028-12-31", start: "2028", konten: true, "us-geschaeft": true, zahlungen: true, mitarbeiter: true },
    // Bestehende LLC: Wyoming, gegründet im Juli 2019, Plan ab 2027 → Annual Report im Juli, rot (Steuerjahre 2019 bis 2025).
    { staat: "wyoming", art: "llc-einzel", gruendung: "2019-07-12", start: "2027", konten: false, "us-geschaeft": false, zahlungen: false, mitarbeiter: false },
    // Untergrenze: Delaware-LLC von 2000 → die rote Einschätzung nennt Form 5472 erst ab dem Steuerjahr 2017.
    { staat: "delaware", art: "llc-einzel", gruendung: "2000-01-01", start: "2026", konten: true, "us-geschaeft": false, zahlungen: false, mitarbeiter: false },
    // Fremde Eingabe: alles außerhalb der Liste oder Grenzen → gesäubert.
    { staat: "texas", art: "gmbh", gruendung: "2026-02-30", start: "2031", konten: "ja", "us-geschaeft": 1, zahlungen: "nein", mitarbeiter: [] },
  ],
  rechne,
  zahlen: Z,
  quellen: [Q.i5472, Q.i1120, Q.i7004, Q.i1065, Q.rp202532, Q.i8804, Q.i1040nr, Q.i1120f, Q.fbar, Q.i1099, Q.rp202635, Q.p509, Q.iw2, Q.f8822b, Q.boi,
    Q.deSteuern, Q.deLlc, Q.deRechner, Q.deCode, Q.hb400, Q.hb400Gesetz, Q.fl6050212, Q.fl6050213, Q.fl6050714, Q.fl6071622, Q.fl6070122,
    Q.fl607193, Q.fl6071420, Q.flDor, Q.wyBericht, Q.wyFaq],
  // Amtliche Daten und Beträge als Selbstprobe — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    {
      name: "i1065: Kalenderjahr 2025 → 15. März 2026, ein Sonntag (die IRS lässt den 16. März 2026 gelten) — der Plan markiert das Wochenende",
      pruefe: () => {
        const e: WerkzeugEingabe = { staat: "wyoming", art: "llc-mehrere", gruendung: "2024-01-10", start: "2026", konten: false, "us-geschaeft": false, zahlungen: false, mitarbeiter: false };
        const f = fristenPlan(e).find((x) => x.typ === "f1065" && x.jahr === 2025);
        const zeile = WERKZEUG.rechne(e, "de").tabelle?.zeilen.find((z) => z[1] === "Form 1065 mit Schedule K-1 (Steuerjahr 2025)");
        return f?.datum === "2026-03-15" && wochentag("2026-03-15") === 0 && !!zeile?.[3].includes("Sonntag") ? null : `${f?.datum} / ${zeile?.[3]}`;
      },
    },
    { name: "Publication 509: W-2 für 2025 bis 2. Februar 2026, weil der 31. Januar 2026 ein Samstag ist", pruefe: () => (wochentag("2026-01-31") === 6 && wochentag("2026-02-02") === 1 ? null : "Wochentag falsch") },
    { name: "iw2w3: W-2 für 2026 bei der SSA bis 1. Februar 2027, weil der 31. Januar 2027 ein Sonntag ist", pruefe: () => (wochentag("2027-01-31") === 0 ? null : `Wochentag ${wochentag("2027-01-31")}`) },
    {
      name: "i1040nr: Steuerjahr 2025 ohne US-Lohn → 15. Juni 2026",
      pruefe: () => {
        const f = fristenPlan({ staat: "anderer", art: "llc-einzel", gruendung: "2025-03-01", start: "2026", "us-geschaeft": true }).find((x) => x.typ === "nr");
        return f?.datum === "2026-06-15" && f.jahr === 2025 ? null : `${f?.datum}`;
      },
    },
    {
      name: "i5472/i1120: Gründung am 2. November 2026 → erste Form 5472 für das Steuerjahr 2026 am 15. April 2027",
      pruefe: () => {
        const f = fristenPlan({ staat: "delaware", art: "llc-einzel", gruendung: "2026-11-02", start: "2027" })[0];
        return f?.typ === "f5472" && f.datum === "2027-04-15" && f.jahr === 2026 ? null : `${f?.typ} ${f?.datum} ${f?.jahr}`;
      },
    },
    {
      name: "§ 605.0212(3): wirksam am 20. Dezember 2026 → erster Annual Report bis 1. Mai 2027; 50 $ + 88,75 $ = 138,75 $, Corporation 61,25 $ + 88,75 $ = 150 $",
      pruefe: () => {
        const f = fristenPlan({ staat: "florida", art: "llc-einzel", gruendung: "2026-12-20", start: "2026" }).filter((x) => x.typ === "fl-bericht").map((x) => x.datum).join();
        return f === "2027-05-01,2028-05-01" && floridaBericht(false) === 138.75 && floridaBericht(true) === 150 ? null : `${f} · ${floridaBericht(false)} · ${floridaBericht(true)}`;
      },
    },
    {
      name: "Wyoming: gegründet am 16. März 2026 → Annual Report am 1. März 2027, 2028 und 2029",
      pruefe: () => {
        const f = fristenPlan({ staat: "wyoming", art: "llc-einzel", gruendung: "2026-03-16", start: "2027" }).filter((x) => x.typ === "wy-bericht").map((x) => x.datum).join();
        return f === "2027-03-01,2028-03-01,2029-03-01" ? null : f;
      },
    },
    {
      name: "Delaware (House Bill 400): Steuerjahr 2025 → 300 $ am 1. Juni 2026, ab Steuerjahr 2026 → 400 $ am 1. Juni des Folgejahres",
      pruefe: () => {
        const f = fristenPlan({ staat: "delaware", art: "llc-einzel", gruendung: "2025-12-20", start: "2026" }).filter((x) => x.typ === "de-llc").map((x) => `${x.datum}:${delawareLlcSteuer(x.jahr)}`).join();
        return f === "2026-06-01:300,2027-06-01:400,2028-06-01:400" ? null : f;
      },
    },
    {
      name: "i1120: Vorauszahlungen am 15. April, 15. Juni, 15. September und 15. Dezember — nicht im Gründungsjahr",
      pruefe: () => {
        const f = fristenPlan({ staat: "delaware", art: "corp", gruendung: "2026-04-01", start: "2026" }).filter((x) => x.typ === "voraus").map((x) => x.datum);
        return f.length === 8 && f.slice(0, 4).join() === "2027-04-15,2027-06-15,2027-09-15,2027-12-15" ? null : f.join();
      },
    },
    {
      name: "Publication 509: Form 941 am letzten Tag des Monats nach dem Quartal — Gründung im Mai: Quartal 1 entfällt",
      pruefe: () => {
        const f = fristenPlan({ staat: "florida", art: "llc-mehrere", gruendung: "2027-05-01", start: "2027", mitarbeiter: true }).filter((x) => x.typ === "lohn-q" && x.datum < "2028-01-01").map((x) => x.datum).join();
        return f === "2027-07-31,2027-10-31" ? null : f;
      },
    },
    {
      name: "Fristen vor dem Plan: Corporation von 2024, Plan ab 2027 → Einschätzung rot und nennt Form 1120",
      pruefe: () => {
        const a = WERKZEUG.rechne({ staat: "delaware", art: "corp", gruendung: "2024-02-01", start: "2027" }, "de").ampel;
        return a?.stufe === "rot" && a.text.includes("jede Form 1120") ? null : `${a?.stufe}: ${a?.text}`;
      },
    },
    {
      name: "i5472 (Steuerjahre ab 2017) und Wyoming: LLC vom 12. Juli 2019, Plan ab 2027 → rot ab 2019, Annual Report am 1. Juli; LLC von 2010 → Form 5472 erst ab 2017",
      pruefe: () => {
        const e: WerkzeugEingabe = { staat: "wyoming", art: "llc-einzel", gruendung: "2019-07-12", start: "2027" };
        const wy = fristenPlan(e).filter((x) => x.typ === "wy-bericht").map((x) => x.datum).join();
        const rot = WERKZEUG.rechne(e, "de").ampel;
        const alt = WERKZEUG.rechne({ staat: "wyoming", art: "llc-einzel", gruendung: "2010-07-12", start: "2027" }, "de").ampel?.text ?? "";
        return wy === "2027-07-01,2028-07-01,2029-07-01" && rot?.stufe === "rot" && rot.text.includes("2019 bis 2025") && alt.includes("2017 bis 2025")
          ? null : `${wy} · ${rot?.text} · ${alt}`;
      },
    },
    {
      name: "Rev. Proc. 2025-32: Strafe Form 1065 für Erklärungen fällig 2027 = 260 $, Anleitung 2025 = 255 $; Bücher im Ausland → 15. Juni",
      pruefe: () => {
        const h = WERKZEUG.rechne({ staat: "wyoming", art: "llc-mehrere", gruendung: "2024-01-10", start: "2027" }, "de").hinweise?.join(" ") ?? "";
        return h.includes("255 $ bei Erklärungen, die 2026") && h.includes("260 $ bei Erklärungen, die 2027") && h.includes("auf den 15. Juni") ? null : h;
      },
    },
  ],
});
