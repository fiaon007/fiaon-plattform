// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: WELCHE US-STEUERNUMMER — EIN, ITIN ODER SSN, MIT FORMATPRÜFUNG (25.11.2026, E-530, Themenliste Nr. 4)
// Seite: shared/fiaon-global-seiten/e530/us-steuernummer.ts (DE) und en/e530/us-tax-id-number.ts (EN), FG · 60.
// Anleitung: ./kern.ts (Kopf) · Muster: ./delaware-franchise-tax.ts
//
// Was es tut — zwei Aufgaben in einem Kasten:
//   · „Welche Nummer brauche ich?“ Vier Fragen (für wen, Rechtsform oder Anlass, SSN/ITIN der verantwortlichen Person,
//     Hauptgeschäftsort in den USA — bei Personen: Arbeitserlaubnis, steuerlicher Grund) führen zu EIN, ITIN, SSN oder
//     „keine“. Dazu Formular (SS-4, W-7, SS-5) und der Weg, der nach den Regeln der IRS offensteht: online, Telefon,
//     Fax oder Post — mit den amtlichen Faxnummern und Anschriften. KEINE Bearbeitungsdauer (Leitfaden E-510, 5.5).
//   · „Format einer Nummer prüfen“: EIN-Vorwahl gegen die amtliche Liste der IRS (Vergabestelle hervorgehoben), ITIN
//     (beginnt mit 9; Verfall nach drei Steuerjahren ohne Erklärung, als Termin mit Kalender-Datei), SSN (nach den Regeln
//     der SSA nie 000, 666, 900–999 vorn, nie 00 in der Mitte). Abgefragt werden nur Teile der Nummer, nie die ganze.
//
// Geprüft am 25.11.2026 an den amtlichen Texten, am 23.12.2026 erneut (neu seit Dezember: Form SS-4 und Anleitung Rev. 12/2026):
//   · irs.gov „How EINs are assigned and valid EIN prefixes“ (Stand der Seite 04.11.2026): „The first two digits of your
//     EIN show the IRS campus that assigned it or if you applied online.“ Die Liste VORWAHLEN ist wortgleich übernommen;
//     daraus: 83 gültige, 17 nicht gelistete Vorwahlen (siehe `proben`).
//   · irs.gov/tin (11.06.2026): fünf Arten (SSN, EIN, ITIN, ATIN, PTIN); die SSN vergibt die SSA, alle anderen die IRS;
//     ITIN „9-digit number, beginning with the number 9, formatted like an SSN (NNN-NN-NNNN)“; ausländische
//     Gesellschaften, die eine EIN nur für Abkommensvorteile brauchen: Zeile 10 „For W-8BEN Purposes Only“ u. a.,
//     Zeilen 11–17 „N/A“; später keine neue EIN.
//   · Instructions for Form SS-4 (Rev. 12/2026, Fassung vom 07.12.2026): EIN „9-digit number (for example, 12-3456789)“;
//     online nur mit legal residence/principal place of business/principal office or agency in den USA und gültiger
//     SSN, EIN oder ITIN der verantwortlichen Person; Telefon 267-941-1099 „only for entities created or organized
//     outside of the United States“ (vor 12/2026: nur ohne US-Sitz), 6:00 a.m. bis 11:00 p.m.
//     Eastern time, Montag bis Freitag, „not a toll-free number“; Fax 855-641-6935 (50 Staaten und D.C.), sonst
//     855-215-1627 (in den USA) oder 304-707-9471 (außerhalb); Post „Attn: EIN Operation“ bzw. „Attn: EIN International
//     Operation“, Cincinnati, OH 45999; Zeile 7d „foreign“ oder „N/A“; eine EIN je verantwortlicher Person und Tag; nur
//     ein Weg je Gesellschaft; Zeile 9a „Foreign-owned U.S. disregarded entity-Form 5472“, „Partnership“ bei mehreren
//     Gesellschaftern, „Corporation“ mit Formnummer; die EIN nie anstelle von SSN oder ITIN.
//   · irs.gov „Employer identification number“ (17.07.2026) und „Get an EIN“ (16.10.2026): erst beim Staat gründen;
//     Online-Antrag nur für in den USA gegründete Organisationen mit Hauptgeschäftsort in den USA und SSN oder ITIN der
//     verantwortlichen Person; „You never have to pay a fee for an EIN“; Bestätigung über Entity transcript, digitales
//     CP575 im Business Tax Account oder Letter 147C; EIN auch für Bank- oder Staatszwecke.
//   · irs.gov ITIN (28.10.2026), „How to apply“ (27.10.2026), „How to renew“ (17.11.2026), Instructions for Form W-7
//     (Rev. 12/2024, Seite vom 24.08.2026): steuerlicher Zweck auf Bundesebene; keine ITIN bei Arbeitsvisum oder Green
//     Card; nie ITIN und SSN zugleich; Gründe a–h; Ausnahmen; Reisepass als einziges eigenständiges Dokument, Original
//     oder beglaubigte Kopie der ausstellenden Behörde; Taxpayer Assistance Center ohne Gebühr (nur USA), Acceptance
//     Agent und Certifying Acceptance Agent „fee-based“, auch im Ausland; Verfall „on December 31 after the third tax
//     year of non-use“; verfallene ITIN weiter auf Informationsmeldungen (Form 1099); laufender SSN-Antrag → kein W-7.
//   · Instructions for Form W-8BEN (Rev. 10/2021, Seite vom 30.04.2026): Gesellschafter einer Personengesellschaft mit
//     Geschäft in den USA gibt eine US-Erklärung ab und braucht eine ITIN; „To claim certain treaty benefits, you must
//     complete line 5 by submitting an SSN or ITIN, or line 6 by providing a foreign tax identification number“; keine
//     ITIN für Abkommensvorteile auf Erträge aus börsengehandelten Wertpapieren; das Formular geht an den Zahler, nie an
//     die IRS.
//   · Instructions for Form W-8BEN-E (Rev. 10/2021, Seite vom 30.04.2026), Zeile 8: US-TIN nur Pflicht bei „Claiming
//     benefits under an income tax treaty and have not provided a FTIN on line 9b“; Zeile 9b: die FTIN darf für
//     Abkommensvorteile an die Stelle der US-TIN treten („rather than providing a U.S. TIN on line 8, if required“).
//     Darum ist der Zweig „nur für Form W-8BEN-E“ gelb, nie grün (E-530, Prüfer-Befund 25.11.2026).
//   · Instructions for Form 5472 (Rev. 12/2026): Pflicht „when reportable transactions occur during the tax year“.
//   · irs.gov „About Form W-9“ (27.06.2026): Form W-9 liefert die TIN an den, der eine Meldung (information return)
//     abgibt. „TIN Matching“ (10.08.2026): „only for payers and their authorized agents that submit information returns“.
//   · SSA POMS RM 10201.035 (gültig seit 23.06.2011): ungültig sind 000, 666 und die 900er vorn, 00 in der Mitte, 0000
//     am Ende. POMS RM 10211.600 (07.02.2023): ohne Arbeitserlaubnis nur für Leistungen nach Bundes- oder Landesrecht.
// NICHT übernommen: Bereiche der vierten und fünften ITIN-Ziffer (nicht auf irs.gov), Bearbeitungsdauern jeder Art,
// eine Gebühr für die SSN (die Seiten der SSA waren nicht abrufbar).
// Jede Zahl steht EINMAL in Z (die Vorwahlen in VORWAHLEN, mit Quelle) — die Texte nehmen sie von dort.
// Wortwand: kein „sofort“, kein „einfach“, kein „kostenlos/free“, keine Ziffer vor Tagen, keine Dauer, kein Experte,
// keine Ziffernfolge mit Punkt (Prüfstand liest „x.yyy“ deutsch als Tausender), nie das Wort „null“.
// ═══════════════════════════════════════════════════════════════════════════
import {
  definiereWerkzeug, datumText, zahlText,
  type WerkzeugErgebnis, type WerkzeugEingabe, type WerkzeugSprache, type Zweisprachig,
} from "./kern";
// Telefon, Faxnummern, Anschriften und Zeile 9a stehen EINMAL in fakten.ts (EIN_WEG) — nie neu getippt.
// Nur die Faxnummer ohne US-Sitz, aus den USA gewählt (855-215-1627), fehlt dort noch: die Einbau-Runde trägt sie nach.
import { EIN_WEG } from "../fakten";

/** Tag der Prüfung an den amtlichen Texten. */
const STAND = "2026-12-23";
/** Auswahl „zuletzt genutzt“: das erste Jahr steht für „oder früher“ — jedes Jahr pflegen (Zweig „verfallen“ gegen STAND). */
const ITIN_JAHRE = ["2021", "2022", "2023", "2024", "2025"] as const;

const Q = {
  tin: { titel: "IRS — Taxpayer Identification Numbers (TIN)", url: "https://www.irs.gov/tin/taxpayer-identification-numbers-tin" },
  vorwahlen: { titel: "IRS — How EINs are assigned and valid EIN prefixes", url: "https://www.irs.gov/businesses/small-businesses-self-employed/how-eins-are-assigned-and-valid-ein-prefixes" },
  ss4: { titel: "IRS — Instructions for Form SS-4", url: "https://www.irs.gov/instructions/iss4" },
  ein: { titel: "IRS — Employer Identification Number", url: "https://www.irs.gov/businesses/small-businesses-self-employed/employer-identification-number" },
  itin: { titel: "IRS — Individual Taxpayer Identification Number (ITIN)", url: "https://www.irs.gov/tin/itin/individual-taxpayer-identification-number-itin" },
  itinAntrag: { titel: "IRS — How to apply for an ITIN", url: "https://www.irs.gov/tin/itin/how-to-apply-for-an-itin" },
  itinVerfall: { titel: "IRS — How to renew an ITIN", url: "https://www.irs.gov/tin/itin/how-to-renew-an-itin" },
  w7: { titel: "IRS — Instructions for Form W-7", url: "https://www.irs.gov/instructions/iw7" },
  f5472: { titel: "IRS — Instructions for Form 5472", url: "https://www.irs.gov/instructions/i5472" },
  w8ben: { titel: "IRS — Instructions for Form W-8BEN", url: "https://www.irs.gov/instructions/iw8ben" },
  w8bene: { titel: "IRS — Instructions for Form W-8BEN-E", url: "https://www.irs.gov/instructions/iw8bene" },
  w9: { titel: "IRS — About Form W-9", url: "https://www.irs.gov/forms-pubs/about-form-w-9" },
  tinMatching: { titel: "IRS — Taxpayer Identification Number (TIN) Matching", url: "https://www.irs.gov/tax-professionals/taxpayer-identification-number-tin-matching" },
  ssnUngueltig: { titel: "SSA — POMS RM 10201.035, Invalid Social Security Numbers", url: "https://secure.ssa.gov/POMS.NSF/lnx/0110201035" },
  ssnOhneArbeit: { titel: "SSA — POMS RM 10211.600, SSN requests from noncitizens without work authorization", url: "https://secure.ssa.gov/POMS.NSF/lnx/0110211600" },
} as const;

/** Die Zahlen der Behörden — jede mit Quelle und Stand. */
const Z = {
  einZiffern: { wert: 9, quelle: Q.ss4.url, stand: STAND },
  einVorwahlStellen: { wert: 2, quelle: Q.vorwahlen.url, stand: STAND },
  einJeTag: { wert: 1, quelle: Q.ss4.url, stand: STAND },
  telefonAb: { wert: 6, quelle: Q.ss4.url, stand: STAND },
  telefonBis: { wert: 23, quelle: Q.ss4.url, stand: STAND },
  bundesstaaten: { wert: 50, quelle: Q.ss4.url, stand: STAND },
  itinZiffern: { wert: 9, quelle: Q.tin.url, stand: STAND },
  itinErsteZiffer: { wert: 9, quelle: Q.tin.url, stand: STAND },
  itinVerfallJahre: { wert: 3, quelle: Q.itinVerfall.url, stand: STAND },
  ssnBereichNie: { wert: 0, quelle: Q.ssnUngueltig.url, stand: STAND },
  ssnBereichGesperrt: { wert: 666, quelle: Q.ssnUngueltig.url, stand: STAND },
  ssnBereichAb: { wert: 900, quelle: Q.ssnUngueltig.url, stand: STAND },
  ssnBereichBis: { wert: 999, quelle: Q.ssnUngueltig.url, stand: STAND },
  ssnGruppeNie: { wert: 0, quelle: Q.ssnUngueltig.url, stand: STAND },
  ssnSerieNie: { wert: 0, quelle: Q.ssnUngueltig.url, stand: STAND },
} as const;

/**
 * Die gültigen EIN-Vorwahlen, wortgleich aus der Liste der IRS (Q.vorwahlen, Stand der Seite 04.11.2026, geprüft am
 * 25.11.2026). Manche Vorwahlen stehen bei zwei Stellen (Philadelphia und Internet) — das ist so in der Liste.
 */
export const VORWAHLEN: readonly { ort: Zweisprachig; liste: readonly number[] }[] = [
  { ort: { de: "Andover", en: "Andover" }, liste: [10, 12] },
  { ort: { de: "Atlanta", en: "Atlanta" }, liste: [60, 67] },
  { ort: { de: "Austin", en: "Austin" }, liste: [50, 53] },
  { ort: { de: "Brookhaven", en: "Brookhaven" }, liste: [1, 2, 3, 4, 5, 6, 11, 13, 14, 16, 21, 22, 23, 25, 34, 51, 52, 54, 55, 56, 57, 58, 59, 65] },
  { ort: { de: "Cincinnati", en: "Cincinnati" }, liste: [30, 32, 35, 36, 37, 38, 61] },
  { ort: { de: "Fresno", en: "Fresno" }, liste: [15, 24] },
  { ort: { de: "Kansas City", en: "Kansas City" }, liste: [40, 44] },
  { ort: { de: "Memphis", en: "Memphis" }, liste: [94, 95] },
  { ort: { de: "Ogden", en: "Ogden" }, liste: [80, 90] },
  { ort: { de: "Philadelphia", en: "Philadelphia" }, liste: [33, 39, 41, 42, 43, 46, 48, 62, 63, 64, 66, 68, 71, 72, 73, 74, 75, 76, 77, 85, 86, 87, 88, 91, 92, 93, 98, 99] },
  { ort: { de: "Internet (Online-Antrag)", en: "Internet (online application)" }, liste: [20, 26, 27, 33, 39, 41, 42, 43, 45, 46, 47, 81, 82, 83, 84, 85, 86, 87, 88, 92, 93, 99] },
  { ort: { de: "Small Business Administration (SBA)", en: "Small Business Administration (SBA)" }, liste: [31] },
];

// ── Die Regeln (rein, auch einzeln geprüft) ─────────────────────────────────
/** Zwei Ziffern mit führender Null: 4 → „04“. */
const zweistellig = (n: number) => String(n).padStart(Z.einVorwahlStellen.wert, "0");
/** Drei Ziffern mit führenden Nullen: 7 → „007“. */
const dreistellig = (n: number) => String(n).padStart(3, "0");
/** Die Stellen der IRS (Index in VORWAHLEN), die eine EIN-Vorwahl vergeben — leer = nicht in der amtlichen Liste. */
export function vorwahlStellen(vorwahl: number): number[] {
  return VORWAHLEN.flatMap((v, i) => (v.liste.includes(vorwahl) ? [i] : []));
}
/** Alle gültigen Vorwahlen (ohne Doppelte), aufsteigend. */
export const gueltigeVorwahlen = (): number[] => Array.from(new Set(VORWAHLEN.flatMap((v) => [...v.liste]))).sort((a, b) => a - b);
/** Eine ITIN beginnt mit 9 (IRS): die ersten drei Ziffern 900 bis 999. */
export const itinBeginntRichtig = (drei: number): boolean => Math.floor(drei / 100) === Z.itinErsteZiffer.wert;
/**
 * Verfall einer ITIN (IRS, How to renew): Steht sie drei Steuerjahre in Folge auf keiner Bundessteuererklärung,
 * verfällt sie am 31. Dezember nach dem dritten Steuerjahr. Zuletzt genutzt für Steuerjahr Y → Y+1 … Y+3 ohne
 * Nutzung → Verfall am 31.12. von Y+4.
 */
export function itinVerfall(zuletztJahr: number): string {
  return `${zuletztJahr + Z.itinVerfallJahre.wert + 1}-12-31`;
}
/** SSN-Format nach SSA POMS RM 10201.035: die ersten drei nie 000, 666 oder 900–999; die mittleren zwei nie 00. */
export function ssnBefund(drei: number, gruppe: number): { bereich: "ok" | "000" | "666" | "neun"; gruppe: boolean } {
  const bereich = drei === Z.ssnBereichNie.wert ? "000" : drei === Z.ssnBereichGesperrt.wert ? "666"
    : drei >= Z.ssnBereichAb.wert && drei <= Z.ssnBereichBis.wert ? "neun" : "ok";
  return { bereich, gruppe: gruppe !== Z.ssnGruppeNie.wert };
}

/** Zahlwörter für die wenigen Zahlen, die im Satz als Wort stehen (Leitfaden: Zahlwort statt Ziffer). */
const WORT: Record<WerkzeugSprache, Record<number, string>> = {
  de: { 1: "eine", 2: "zwei", 3: "drei", 9: "neun" },
  en: { 1: "one", 2: "two", 3: "three", 9: "nine" },
};
const wort = (n: number, sp: WerkzeugSprache) => WORT[sp][n] ?? zahlText(n, sp);

type Fuer = "us-gesellschaft" | "auslands-gesellschaft" | "person";

// ── Die Wörter (jede Zahl aus Z) ────────────────────────────────────────────
const T = {
  de: {
    nummer: "Passende Nummer",
    formular: "Formular",
    online: "Online-Antrag",
    telefon: "Telefon",
    fax: "Fax",
    post: "Post",
    zeile7d: "Zeile 7d (SSN oder ITIN)",
    angabe: "Angabe im Formular",
    entscheidet: "Zuständig",
    gebuehr: "Gebühr der Behörde",
    weg: "Weg",
    grundW7: "Grund laut Form W-7",
    einreichen: "Einreichen",
    pass: "Reisepass",
    itinNoetig: "ITIN",
    fuerGesellschaft: "Für die EIN Ihrer Gesellschaft",
    spaeter: "Kommt ein Anlass hinzu",
    ohnePflicht: "Ohne US-Pflicht",
    ein: "EIN (Employer Identification Number)",
    itin: "ITIN (Individual Taxpayer Identification Number)",
    ssn: "SSN (Social Security Number)",
    ss4: "Form SS-4",
    ss5: "Form SS-5",
    irs: "die US-Steuerbehörde IRS",
    onlineJa: "möglich auf IRS.gov, in einer Sitzung",
    onlineAusland: "nicht möglich: nur für Gesellschaften, die in den USA gegründet sind",
    onlineSitz: "nicht möglich: Der Hauptgeschäftsort liegt außerhalb der USA",
    onlineTin: "nicht möglich: Die verantwortliche Person hat weder SSN noch ITIN",
    telefonNein: "nicht möglich: nur für Gesellschaften, die außerhalb der USA gegründet sind",
    telefonZeit: `Montag bis Freitag, ${Z.telefonAb.wert}:00 bis ${Z.telefonBis.wert}:00 Uhr Ostküstenzeit; keine gebührenfreie Nummer`,
    faxAusland: `${EIN_WEG.faxAusland} (aus dem Ausland)`,
    faxAuslandHinweis: "855-215-1627 innerhalb der USA; Ihre Faxnummer angeben, die IRS faxt die EIN zurück",
    faxInlandHinweis: "Ihre Faxnummer angeben, die IRS faxt die EIN zurück",
    zeile7dJa: "die SSN oder ITIN der verantwortlichen Person",
    zeile7dNein: "„foreign“ oder „N/A“, wenn die verantwortliche Person keine SSN oder ITIN bekommen kann — eine Angabe ist Pflicht",
    angabeEiner: `Zeile 9a: „Other“ mit „${EIN_WEG.zeile9a}“ (bei einem ausländischen Gesellschafter)`,
    angabeMehrere: "Zeile 9a: „Partnership“, solange die LLC nicht mit Form 8832 eine andere Einordnung wählt",
    angabeCorp: "Zeile 9a: „Corporation“ mit der Nummer der Erklärung, etwa Form 1120",
    angabePflichten: "Zeile 10: der Anlass des Antrags, etwa „Hired employees“; Zeile 9a nach der Einordnung im US-Steuerrecht",
    angabeAbkommen: "Zeile 10: „Other“ mit „For W-8BEN Purposes Only“ oder „For Tax Treaty Purposes Only“",
    gebuehrEin: "keine — für die EIN verlangt die IRS nie eine Gebühr",
    keineNummerFirma: "derzeit keine nach Ihren Angaben",
    spaeterFirma: "EIN mit Form SS-4 — erst dann beantragen",
    ohnePflichtText: "Die IRS vergibt eine EIN auch für Bank- oder Staatszwecke",
    wegSsn: "bei der Sozialversicherungsbehörde SSA, mit Nachweisen zu Identität, Alter und Aufenthaltsstatus samt Arbeitserlaubnis",
    itinNichtNoetig: "nicht nötig: Wer eine SSN bekommen kann, beantragt keine ITIN",
    entscheidetSsn: "die SSA für die SSN, die US-Heimatschutzbehörde DHS für die Arbeitserlaubnis",
    formularErklaerung: "Form W-7 mit Ihrer US-Steuererklärung, etwa Form 1040-NR",
    formularAusnahme: "Form W-7 mit dem Nachweis der Ausnahme, ohne Steuererklärung",
    formularAngehoerig: "Form W-7, angeheftet an die Erklärung, in der Sie geltend gemacht werden",
    grundErklaerung: "b (Nonresident alien filing a U.S. federal tax return)",
    grundAusnahme: "h (Other) mit der Nummer der Ausnahme; beim Abkommensvorteil zusätzlich a, dazu Abkommensland und Artikel",
    grundAngehoerig: "e (Ehepartner) oder d (Angehörige) von US-Bürgern und Ansässigen; g für Ehepartner und Angehörige von Inhabern eines US-Visums",
    einreichenText: "per Post an die IRS in Austin, Texas; persönlich in einem Taxpayer Assistance Center (nur in den USA); über einen Acceptance Agent, auch im Ausland",
    passText: "im Original oder als beglaubigte Kopie der ausstellenden Behörde; ein Certifying Acceptance Agent prüft ihn und gibt ihn im Termin zurück",
    gebuehrItin: "keine im Taxpayer Assistance Center der IRS; Acceptance Agents berechnen eigene Gebühren",
    keineItin: "keine — ohne steuerlichen Grund vergibt die IRS keine ITIN",
    fuerGesellschaftText: "keine ITIN nötig: Zeile 7d der Form SS-4 mit „foreign“ oder „N/A“",
    spaeterPerson: "Kommt ein steuerlicher Grund hinzu, etwa eine US-Steuererklärung, beantragen Sie die ITIN mit Form W-7",
    ampelOnline: "Nach Ihren Angaben braucht Ihre Gesellschaft eine EIN. Der Online-Antrag der IRS steht offen: Die verantwortliche Person hat eine SSN oder ITIN, und der Hauptgeschäftsort liegt in den USA.",
    ampelFaxPost: "Nach Ihren Angaben braucht Ihre Gesellschaft eine EIN, beantragt mit Form SS-4 per Fax oder Post. Online geht es nicht, weil die verantwortliche Person weder SSN noch ITIN hat.",
    ampelTelefon: "Nach Ihren Angaben braucht die Gesellschaft eine EIN. Weil sie außerhalb der USA gegründet ist, beantragen Sie sie mit Form SS-4 per Telefon, Fax oder Post.",
    ampelOhneSitz: "Nach Ihren Angaben braucht Ihre Gesellschaft eine EIN, beantragt mit Form SS-4 per Fax oder Post. Den Online-Antrag gibt es nur mit Hauptgeschäftsort in den USA.",
    ampelKeinAnlass: "Nach Ihren Angaben liegt kein Anlass vor, für den die IRS von Ihrer Gesellschaft eine Nummer verlangt. Kommt einer hinzu, etwa eine Erklärung, Mitarbeiter oder ein Satz laut Abkommen ohne ausländische Steuernummer, beantragen Sie die EIN mit Form SS-4.",
    ampelSsn: "Nach Ihren Angaben ist die SSN Ihre US-Steuernummer. Den Antrag stellen Sie mit Form SS-5 bei der SSA; eine ITIN beantragt nur, wer keine SSN bekommen kann.",
    ampelItin: "Nach Ihren Angaben ist die ITIN Ihre US-Steuernummer. Sie beantragen sie mit Form W-7 zusammen mit der US-Steuererklärung.",
    ampelItinAngehoerig: "Nach Ihren Angaben ist die ITIN Ihre US-Steuernummer. Form W-7 gehört zu der Erklärung, in der Sie als Ehepartner oder Angehöriger für eine zulässige Steuervergünstigung geltend gemacht werden.",
    ampelItinAusnahme: "Nach Ihren Angaben kommt eine ITIN über eine Ausnahme der IRS in Betracht. Statt der Erklärung gehört dann der Nachweis der Ausnahme zum Antrag; ob sie greift, prüft die IRS.",
    ampelKeinGrund: "Ohne steuerlichen Grund vergibt die IRS keine ITIN. Ein Kartenantrag oder die Bonität sind kein steuerlicher Zweck im Sinne der IRS.",
    hinweisEintragung: "Die EIN beantragen Sie erst, wenn der Bundesstaat die Gesellschaft eingetragen hat.",
    hinweisEinWeg: `Je verantwortlicher Person vergibt die IRS ${wort(Z.einJeTag.wert, "de")} EIN am Tag. Wählen Sie für eine Gesellschaft nur einen Weg, sonst entstehen zwei Nummern.`,
    hinweisEiner: "Eine LLC mit einem ausländischen Gesellschafter gibt für jedes Jahr mit meldepflichtigen Vorgängen, in der Praxis fast jedes Jahr, Form 5472 ab, unter eigenem Namen und mit eigener EIN.",
    hinweisMehrere: "Eine LLC mit mehreren Gesellschaftern gilt ohne Wahl als Partnership und gibt Form 1065 ab.",
    hinweisCorp: "Die Corporation ist selbst steuerpflichtig; ihre Erklärung ist Form 1120.",
    hinweisAbkommen: "Beantragen Sie die EIN nur für den Satz laut Abkommen und hat die Gesellschaft sonst keine US-Erklärung abzugeben, tragen Sie in den Zeilen 11 bis 17 der Form SS-4 „N/A“ ein. Kommt später eine Pflicht hinzu, nutzt sie dieselbe EIN weiter.",
    hinweisPflichten: "Kommt später ein weiterer Anlass hinzu, nutzt die Gesellschaft dieselbe EIN und beantragt keine neue.",
    hinweisKeinAnlass: "Eine Nummer verlangt die IRS etwa auf Erklärungen, für Mitarbeiter, für den Steuerabzug und wenn ein Satz laut Abkommen ohne ausländische Steuernummer geltend gemacht wird.",
    hinweisEinNichtPerson: "Die EIN gilt nur für das Geschäft. Anstelle Ihrer SSN oder ITIN verwenden Sie sie nie.",
    hinweisSsnItin: "Hatten Sie vorher eine ITIN, verwenden Sie sie nicht weiter und teilen der IRS Ihre SSN mit; die IRS führt Ihre Unterlagen dann unter der SSN.",
    hinweisSsnAntrag: "Solange ein Antrag auf eine SSN läuft, stellen Sie keinen Antrag auf eine ITIN. Lehnt die SSA ab, gehört ihr Ablehnungsschreiben zu Form W-7.",
    hinweisItinGrenzen: "Eine ITIN erlaubt keine Arbeit in den USA, ändert keinen Aufenthaltsstatus und gilt außerhalb des Steuerrechts nicht als Ausweis.",
    hinweisItinVerfall: `Steht die ITIN ${wort(Z.itinVerfallJahre.wert, "de")} Steuerjahre in Folge auf keiner Bundessteuererklärung, verfällt sie am 31. Dezember danach.`,
    hinweisItinPartner: "Wer an einer LLC mit mehreren Gesellschaftern beteiligt ist, die in den USA ein Geschäft betreibt, gibt in der Regel eine US-Erklärung ab und braucht dafür eine ITIN (Anleitung zu Form W-8BEN).",
    hinweisItinDritte: "Verlangt ein Dritter Ihre ITIN für seine Meldungen an die IRS, kann eine der Ausnahmen aus der Anleitung zu Form W-7 greifen.",
    hinweisItinAngehoerig: "Ehepartnern und Angehörigen vergibt die IRS eine ITIN nur, wenn sie für eine zulässige Steuervergünstigung geltend gemacht werden oder selbst eine Erklärung abgeben.",
    hinweisKeinGrund: "Als steuerlichen Zweck nennt die IRS: eine Pflicht zur Erklärung, eine Erstattung über eine Erklärung, die Geltendmachung als Ehepartner oder Angehöriger für eine zulässige Steuervergünstigung und andere Zwecke des Bundessteuerrechts.",
    ampelAbkommen: "Nach Ihren Angaben braucht die Gesellschaft für Form W-8BEN-E nicht zwingend eine EIN. Für den Satz laut Abkommen genügt nach der Anleitung der IRS die Steuernummer ihres Sitzstaats in Zeile 9b; eine EIN in Zeile 8 ist nur ohne diese Angabe nötig.",
    nummerAbkommen: "Steuernummer des Sitzstaats in Zeile 9b der Form W-8BEN-E; eine EIN nur ohne diese Angabe",
    fallsEin: "nur falls Sie eine EIN beantragen; die Angaben darunter gelten dann",
    ampelW8ben: "Nach Ihren Angaben brauchen Sie dafür nicht zwingend eine ITIN. Für bestimmte Abkommensvorteile genügt nach der Anleitung der IRS die Steuernummer Ihres Wohnsitzlands in Zeile 6a der Form W-8BEN statt einer SSN oder ITIN in Zeile 5.",
    nummerW8ben: "Steuernummer Ihres Wohnsitzlands (foreign TIN), Zeile 6a",
    formularW8ben: "Form W-8BEN",
    abgabeW8ben: "an den Zahler, der das Formular anfordert, nicht an die IRS",
    itinW8ben: "nötig, sobald Sie eine US-Steuererklärung abgeben müssen; dann mit Form W-7",
    entscheidetW8ben: "den Steuerabzug nimmt Ihr Zahler vor; für eine ITIN ist die IRS zuständig",
    hinweisW8benFtin: "Die Steuernummer Ihres Wohnsitzlands ist keine US-Steuernummer; die IRS nennt sie foreign TIN.",
    hinweisW8benBoerse: "Für bestimmte Erträge aus börsengehandelten Wertpapieren verlangt die IRS für den Satz laut Abkommen keine ITIN.",
    orientierung: "Das Ergebnis folgt Ihren Angaben und den Regeln der IRS. Zuständig für EIN und ITIN ist die IRS, für die SSN die SSA.",
    steuerberater: "Steuerliche Fragen zu Ihrem Fall stimmen Sie mit Ihrem Steuerberater ab.",
    stand: (d: string) => `Stand der Angaben: ${d}, laut IRS und SSA.`,
    kopfVergleich: ["Nummer", "Für wen", "Formular", "Vergibt", "Format"],
    zeileEin: ["EIN", "Gesellschaften, Einzelunternehmer, Trusts und Nachlässe", "Form SS-4", "IRS", "NN-NNNNNNN"],
    zeileItin: ["ITIN", "Personen mit steuerlichem Grund ohne Anspruch auf eine SSN", "Form W-7", "IRS", `${Z.itinErsteZiffer.wert}NN-NN-NNNN`],
    zeileSsn: ["SSN", "US-Bürger und Personen, die zur Arbeit oder auf Dauer zugelassen sind", "Form SS-5", "SSA", "NNN-NN-NNNN"],
    vorwahl: "Vorwahl",
    liste: "Amtliche Liste der IRS",
    enthalten: "enthalten",
    nichtEnthalten: "nicht enthalten",
    stelle: "Vergabestelle",
    aufbau: "Aufbau",
    aufbauEin: `NN-NNNNNNN: ${wort(Z.einZiffern.wert, "de")} Ziffern, nach den ersten ${wort(Z.einVorwahlStellen.wert, "de")} ein Bindestrich`,
    bestaetigung: "Bestätigung der Nummer",
    bestaetigungText: "Schreiben CP 575 der IRS; auf Anfrage Letter 147C oder ein Entity transcript",
    und: " und ",
    kopfVorwahlen: ["Vergabestelle der IRS", "Gültige Vorwahlen"],
    ampelVorwahlJa: (v: string, orte: string) => `Die Vorwahl ${v} steht in der amtlichen Liste der IRS (${orte}). Das Format passt. Ob die Nummer vergeben ist und zu welcher Gesellschaft sie gehört, bestätigt nur die IRS.`,
    ampelVorwahlNein: (v: string) => `Die Vorwahl ${v} steht nicht in der amtlichen Liste der IRS. Nach dieser Liste ist sie keine gültige EIN-Vorwahl; prüfen Sie die Ziffern.`,
    hinweisVorwahl: "Die ersten zwei Ziffern zeigen, welche Stelle der IRS die Nummer vergeben hat oder ob sie online beantragt wurde.",
    hinweisDoppelt: "Manche Vorwahlen stehen bei zwei Stellen, etwa bei Philadelphia und beim Online-Antrag.",
    hinweisFremdeEin: "Die EIN eines Vertragspartners erfahren Sie von ihm selbst; US-Personen geben ihre Steuernummer auf Form W-9 an. Ob Name und Nummer zusammenpassen, prüft die IRS über ihr TIN Matching; das steht nur Zahlern und ihren Beauftragten offen, die Meldungen wie Form 1099 abgeben.",
    orientierungFormat: "Die Formatprüfung ist eine Einschätzung, keine Bestätigung. Über Bestand und Zuordnung einer Nummer gibt allein die Behörde Auskunft.",
    ersteDrei: "Erste drei Ziffern",
    mittlereZwei: "Mittlere zwei Ziffern",
    letzteVier: "Letzte vier Ziffern",
    beginntNeun: `Beginnt mit ${Z.itinErsteZiffer.wert}`,
    ja: "ja",
    nein: "nein",
    zuletzt: "Zuletzt auf einer Erklärung",
    steuerjahr: (j: number, frueh: boolean) => `für das Steuerjahr ${j}${frueh ? " oder früher" : ""}`,
    verfall: "Verfall ohne weitere Nutzung",
    erneuern: "Erneuern",
    erneuernText: "mit Form W-7, Feld „Renew an existing ITIN“",
    ergebnis: "Ergebnis",
    formatMoeglich: "Format möglich",
    formatNein: "kein gültiges Format",
    nichtAbgefragt: "nicht abgefragt",
    kopfRegel: ["Teil", "Amtliche Regel", "Ihre Angabe"],
    ersteZiffer: "Erste Ziffer",
    regelNeun: `immer ${Z.itinErsteZiffer.wert}`,
    regelAufbauItin: `${wort(Z.itinZiffern.wert, "de")} Ziffern wie eine SSN: NNN-NN-NNNN`,
    regelVerfall: `${wort(Z.itinVerfallJahre.wert, "de")} Steuerjahre in Folge ohne Erklärung: Verfall am 31. Dezember danach`,
    passt: "passt",
    passtNicht: "passt nicht",
    regelBereich: `nie ${dreistellig(Z.ssnBereichNie.wert)}, ${Z.ssnBereichGesperrt.wert} oder ${Z.ssnBereichAb.wert} bis ${Z.ssnBereichBis.wert}`,
    regelGruppe: `nie ${zweistellig(Z.ssnGruppeNie.wert)}`,
    regelSerie: `nie ${String(Z.ssnSerieNie.wert).padStart(4, "0")}`,
    moeglich: "möglich",
    nichtVergeben: "vergibt die SSA nicht",
    ampelItinJa: (d: string) => `Die Nummer beginnt mit ${Z.itinErsteZiffer.wert} wie jede ITIN. Verfallstag ohne weitere Nutzung: ${d}. Ist dieser Tag vorbei, erneuern Sie die ITIN mit Form W-7.`,
    ampelItinVorbei: (d: string, von: number, bis: number, frueh: boolean) => `Die Nummer beginnt mit ${Z.itinErsteZiffer.wert} wie jede ITIN. Ohne Nutzung in den Steuerjahren ${von} bis ${bis} ist sie nach der Regel der IRS ${frueh ? "spätestens " : ""}am ${d} verfallen. Vor Ihrer nächsten eigenen Erklärung erneuern Sie sie mit Form W-7.`,
    verfallenAm: (d: string, frueh: boolean) => `${frueh ? "spätestens " : ""}${d} (verfallen)`,
    ampelItinNein: (v: string) => `Eine ITIN beginnt immer mit ${Z.itinErsteZiffer.wert}. Eine Nummer mit ${v} am Anfang ist keine ITIN; prüfen Sie, ob es eine SSN oder eine EIN ist.`,
    hinweisItinMeldungen: "Eine verfallene ITIN darf weiter auf Meldungen Dritter stehen, etwa Form 1099. Für eine eigene Erklärung erneuern Sie sie mit Form W-7.",
    hinweisItinSsn: "Niemand hat zugleich eine ITIN und eine SSN. Mit einer SSN verwenden Sie die ITIN nicht weiter.",
    terminItin: "ITIN: Verfall ohne weitere Nutzung",
    terminItinText: (von: number, bis: number) => `Steht die ITIN auf keiner Bundessteuererklärung für die Steuerjahre ${von} bis ${bis}, verfällt sie an diesem Tag. Erneuern mit Form W-7.`,
    ampelSsnNeun: `Eine SSN beginnt nie mit ${Z.ssnBereichAb.wert} bis ${Z.ssnBereichBis.wert}. Mit ${Z.itinErsteZiffer.wert} beginnt die ITIN der IRS; prüfen Sie, ob es eine ITIN ist.`,
    ampelSsnNein: "Nach den Regeln der SSA ist das kein gültiges Format einer SSN. Prüfen Sie die Ziffern.",
    ampelSsnJa: "Das Format ist möglich. Ob die SSA die Nummer vergeben hat und wem, bestätigt nur die SSA.",
    hinweisSsnRegeln: "Die Regeln stehen im Handbuch der SSA (POMS). Die ersten drei Ziffern nennt die SSA dort die frühere Bereichsnummer (former area number).",
  },
  en: {
    nummer: "Number that fits",
    formular: "Form",
    online: "Online application",
    telefon: "Telephone",
    fax: "Fax",
    post: "Post",
    zeile7d: "Line 7d (SSN or ITIN)",
    angabe: "Entry on the form",
    entscheidet: "Responsible",
    gebuehr: "Authority’s fee",
    weg: "Route",
    grundW7: "Reason on Form W-7",
    einreichen: "Submitting",
    pass: "Passport",
    itinNoetig: "ITIN",
    fuerGesellschaft: "For your company’s EIN",
    spaeter: "If a reason arises",
    ohnePflicht: "Without a US obligation",
    ein: "EIN (Employer Identification Number)",
    itin: "ITIN (Individual Taxpayer Identification Number)",
    ssn: "SSN (Social Security Number)",
    ss4: "Form SS-4",
    ss5: "Form SS-5",
    irs: "the US tax authority, the IRS",
    onlineJa: "possible on IRS.gov, in one session",
    onlineAusland: "not possible: only for companies formed in the US",
    onlineSitz: "not possible: the principal place of business is outside the US",
    onlineTin: "not possible: the responsible party has neither an SSN nor an ITIN",
    telefonNein: "not possible: only for companies formed outside the US",
    telefonZeit: `Monday to Friday, ${Z.telefonAb.wert}:00 to ${Z.telefonBis.wert}:00 Eastern Time; callers pay the usual call charges`,
    faxAusland: `${EIN_WEG.faxAusland} (from outside the US)`,
    faxAuslandHinweis: "855-215-1627 from within the US; give your fax number and the IRS faxes the EIN back",
    faxInlandHinweis: "give your fax number and the IRS faxes the EIN back",
    zeile7dJa: "the responsible party’s SSN or ITIN",
    zeile7dNein: "“foreign” or “N/A” if the responsible party is ineligible to obtain an SSN or ITIN — an entry is required",
    angabeEiner: `Line 9a: “Other” with “${EIN_WEG.zeile9a}” (with a foreign member)`,
    angabeMehrere: "Line 9a: “Partnership”, unless the LLC elects another classification on Form 8832",
    angabeCorp: "Line 9a: “Corporation” with the number of its return, such as Form 1120",
    angabePflichten: "Line 10: the reason for applying, such as “Hired employees”; line 9a according to its US tax classification",
    angabeAbkommen: "Line 10: “Other” with “For W-8BEN Purposes Only” or “For Tax Treaty Purposes Only”",
    gebuehrEin: "none — the IRS never charges a fee for an EIN",
    keineNummerFirma: "none at present, based on your details",
    spaeterFirma: "an EIN on Form SS-4 — apply only then",
    ohnePflichtText: "The IRS also issues an EIN for banking or state purposes",
    wegSsn: "with the Social Security Administration (SSA), with evidence of identity, age and immigration status including work authorisation",
    itinNichtNoetig: "not needed: anyone who can obtain an SSN does not apply for an ITIN",
    entscheidetSsn: "the SSA for the SSN, the Department of Homeland Security (DHS) for work authorisation",
    formularErklaerung: "Form W-7 with your US federal tax return, such as Form 1040-NR",
    formularAusnahme: "Form W-7 with evidence of the exception, without a tax return",
    formularAngehoerig: "Form W-7, attached to the return on which you are claimed",
    grundErklaerung: "b (Nonresident alien filing a U.S. federal tax return)",
    grundAusnahme: "h (Other) with the exception number; for a treaty benefit, box a as well, plus treaty country and article",
    grundAngehoerig: "e (spouse) or d (dependant) of a US citizen or resident; g for the spouse or dependant of a US visa holder",
    einreichenText: "by post to the IRS in Austin, Texas; in person at a Taxpayer Assistance Center (US only); through an Acceptance Agent, also abroad",
    passText: "the original or a copy certified by the issuing agency; a Certifying Acceptance Agent checks it and returns it at the appointment",
    gebuehrItin: "none at an IRS Taxpayer Assistance Center; Acceptance Agents charge their own fees",
    keineItin: "none — without a tax purpose the IRS does not issue an ITIN",
    fuerGesellschaftText: "no ITIN needed: line 7d of Form SS-4 with “foreign” or “N/A”",
    spaeterPerson: "If a tax purpose arises, such as a US tax return, you apply for the ITIN on Form W-7",
    ampelOnline: "Based on your details, your company needs an EIN. The IRS online application is open to you: the responsible party has an SSN or ITIN, and the principal place of business is in the US.",
    ampelFaxPost: "Based on your details, your company needs an EIN, applied for on Form SS-4 by fax or post. The online route is closed because the responsible party has neither an SSN nor an ITIN.",
    ampelTelefon: "Based on your details, the company needs an EIN. Because it was formed outside the US, you apply on Form SS-4 by telephone, fax or post.",
    ampelOhneSitz: "Based on your details, your company needs an EIN, applied for on Form SS-4 by fax or post. The online application is only for companies with their principal place of business in the US.",
    ampelKeinAnlass: "Based on your details, there is no reason for which the IRS requires a number from your company. If one arises, such as a return, employees or a treaty rate claimed without a foreign tax number, you apply for the EIN on Form SS-4.",
    ampelSsn: "Based on your details, the SSN is your US tax ID number. You apply on Form SS-5 with the SSA; only someone who cannot obtain an SSN applies for an ITIN.",
    ampelItin: "Based on your details, the ITIN is your US tax ID number. You apply on Form W-7 together with the US federal tax return.",
    ampelItinAngehoerig: "Based on your details, the ITIN is your US tax ID number. Form W-7 goes with the return on which you are claimed as a spouse or dependant for an allowable benefit.",
    ampelItinAusnahme: "Based on your details, an ITIN under an IRS exception may apply. Evidence of the exception then replaces the tax return in the application; the IRS checks whether it applies.",
    ampelKeinGrund: "Without a tax purpose, the IRS does not issue an ITIN. A card application or a credit score is not a tax purpose as the IRS defines it.",
    hinweisEintragung: "Apply for the EIN only once the state has registered the company.",
    hinweisEinWeg: `The IRS issues ${wort(Z.einJeTag.wert, "en")} EIN per responsible party per day. Use only one route for each company, or it will end up with two numbers.`,
    hinweisEiner: "An LLC with one foreign member files Form 5472 for every year with reportable transactions, in practice almost every year, in its own name and under its own EIN.",
    hinweisMehrere: "An LLC with several members is treated as a partnership unless it elects otherwise, and files Form 1065.",
    hinweisCorp: "The corporation is itself liable to tax; its return is Form 1120.",
    hinweisAbkommen: "If you apply for the EIN only for the treaty rate and the company has no other US return to file, enter “N/A” on lines 11 to 17 of Form SS-4. If an obligation arises later, it keeps using the same EIN.",
    hinweisPflichten: "If a further reason arises later, the company keeps the same EIN and does not apply for a new one.",
    hinweisKeinAnlass: "The IRS requires a number on returns, for employees, for withholding and when a treaty rate is claimed without a foreign tax number, among other cases.",
    hinweisEinNichtPerson: "The EIN is for business use only. Never use it in place of your SSN or ITIN.",
    hinweisSsnItin: "If you previously had an ITIN, stop using it and tell the IRS your SSN; the IRS then combines your records under the SSN.",
    hinweisSsnAntrag: "While an SSN application is pending, do not apply for an ITIN. If the SSA refuses, its letter of denial goes with Form W-7.",
    hinweisItinGrenzen: "An ITIN does not authorise work in the US, does not change immigration status and is not identification outside the federal tax system.",
    hinweisItinVerfall: `If the ITIN is not used on a federal tax return for ${wort(Z.itinVerfallJahre.wert, "en")} consecutive tax years, it expires on the following 31 December.`,
    hinweisItinPartner: "A partner in an LLC with several members that conducts business in the US generally files a US return and needs an ITIN for it (instructions for Form W-8BEN).",
    hinweisItinDritte: "If a third party needs your ITIN for its own reporting to the IRS, one of the exceptions in the instructions for Form W-7 may apply.",
    hinweisItinAngehoerig: "The IRS issues an ITIN to spouses and dependants only if they are claimed for an allowable benefit or file a return of their own.",
    hinweisKeinGrund: "The IRS lists as tax purposes: a duty to file a return, a refund claimed on a return, being claimed as a spouse or dependant for an allowable benefit, and other federal tax purposes.",
    ampelAbkommen: "Based on your details, the company does not necessarily need an EIN for Form W-8BEN-E. According to the IRS instructions, the tax number of its country of residence on line 9b is enough to claim the treaty rate; an EIN on line 8 is needed only without it.",
    nummerAbkommen: "Tax number of the country of residence on line 9b of Form W-8BEN-E; an EIN only without it",
    fallsEin: "only if you apply for an EIN; the details below then apply",
    ampelW8ben: "Based on your details, you do not necessarily need an ITIN for this. For certain treaty benefits, the IRS instructions accept the tax number of your country of residence on line 6a of Form W-8BEN instead of an SSN or ITIN on line 5.",
    nummerW8ben: "Tax number of your country of residence (foreign TIN), line 6a",
    formularW8ben: "Form W-8BEN",
    abgabeW8ben: "to the payer who requests the form, not to the IRS",
    itinW8ben: "needed once you must file a US tax return; then on Form W-7",
    entscheidetW8ben: "your payer withholds the tax; the IRS is responsible for an ITIN",
    hinweisW8benFtin: "The tax number of your country of residence is not a US tax number; the IRS calls it a foreign TIN.",
    hinweisW8benBoerse: "For certain income from actively traded securities, the IRS does not require an ITIN to claim the treaty rate.",
    orientierung: "The result follows your details and the IRS rules. The IRS is responsible for the EIN and the ITIN, the SSA for the SSN.",
    steuerberater: "Discuss the tax aspects of your case with your tax adviser.",
    stand: (d: string) => `Information as at ${d}, according to the IRS and the SSA.`,
    kopfVergleich: ["Number", "For whom", "Form", "Issued by", "Format"],
    zeileEin: ["EIN", "Companies, sole proprietors, trusts and estates", "Form SS-4", "IRS", "NN-NNNNNNN"],
    zeileItin: ["ITIN", "Individuals with a tax purpose who cannot obtain an SSN", "Form W-7", "IRS", `${Z.itinErsteZiffer.wert}NN-NN-NNNN`],
    zeileSsn: ["SSN", "US citizens and those admitted for employment or permanent residence", "Form SS-5", "SSA", "NNN-NN-NNNN"],
    vorwahl: "Prefix",
    liste: "Official IRS list",
    enthalten: "listed",
    nichtEnthalten: "not listed",
    stelle: "Assigned by",
    aufbau: "Structure",
    aufbauEin: `NN-NNNNNNN: ${wort(Z.einZiffern.wert, "en")} digits, with a hyphen after the first ${wort(Z.einVorwahlStellen.wert, "en")}`,
    bestaetigung: "Confirming the number",
    bestaetigungText: "IRS notice CP 575; on request Letter 147C or an entity transcript",
    und: " and ",
    kopfVorwahlen: ["IRS campus or location", "Valid prefixes"],
    ampelVorwahlJa: (v: string, orte: string) => `The prefix ${v} appears on the official IRS list (${orte}). The format fits. Only the IRS can confirm whether the number has been assigned and to which company.`,
    ampelVorwahlNein: (v: string) => `The prefix ${v} does not appear on the official IRS list. According to that list it is not a valid EIN prefix; please check the digits.`,
    hinweisVorwahl: "The first two digits show which IRS campus assigned the number or whether it was applied for online.",
    hinweisDoppelt: "Some prefixes are listed under two locations, such as Philadelphia and the online application.",
    hinweisFremdeEin: "You obtain a contracting party’s EIN from the party itself; US persons give their tax number on Form W-9. The IRS checks whether name and number match through its TIN Matching service, which is open only to payers and their authorised agents who file information returns such as Form 1099.",
    orientierungFormat: "The format check is an assessment, not a confirmation. Only the authority can say whether a number exists and to whom it belongs.",
    ersteDrei: "First three digits",
    mittlereZwei: "Middle two digits",
    letzteVier: "Last four digits",
    beginntNeun: `Begins with ${Z.itinErsteZiffer.wert}`,
    ja: "yes",
    nein: "no",
    zuletzt: "Last used on a return",
    steuerjahr: (j: number, frueh: boolean) => `for tax year ${j}${frueh ? " or earlier" : ""}`,
    verfall: "Expiry without further use",
    erneuern: "Renewing",
    erneuernText: "on Form W-7, box “Renew an existing ITIN”",
    ergebnis: "Result",
    formatMoeglich: "format possible",
    formatNein: "not a valid format",
    nichtAbgefragt: "not asked",
    kopfRegel: ["Part", "Official rule", "Your entry"],
    ersteZiffer: "First digit",
    regelNeun: `always ${Z.itinErsteZiffer.wert}`,
    regelAufbauItin: `${wort(Z.itinZiffern.wert, "en")} digits like an SSN: NNN-NN-NNNN`,
    regelVerfall: `${wort(Z.itinVerfallJahre.wert, "en")} consecutive tax years without a return: expiry on the following 31 December`,
    passt: "fits",
    passtNicht: "does not fit",
    regelBereich: `never ${dreistellig(Z.ssnBereichNie.wert)}, ${Z.ssnBereichGesperrt.wert} or ${Z.ssnBereichAb.wert} to ${Z.ssnBereichBis.wert}`,
    regelGruppe: `never ${zweistellig(Z.ssnGruppeNie.wert)}`,
    regelSerie: `never ${String(Z.ssnSerieNie.wert).padStart(4, "0")}`,
    moeglich: "possible",
    nichtVergeben: "not assigned by the SSA",
    ampelItinJa: (d: string) => `The number begins with ${Z.itinErsteZiffer.wert}, like every ITIN. Expiry date without further use: ${d}. If that date has passed, renew the ITIN on Form W-7.`,
    ampelItinVorbei: (d: string, von: number, bis: number, frueh: boolean) => `The number begins with ${Z.itinErsteZiffer.wert}, like every ITIN. Without use in tax years ${von} to ${bis}, it expired under the IRS rule on ${d}${frueh ? " at the latest" : ""}. Renew it on Form W-7 before your next return of your own.`,
    verfallenAm: (d: string, frueh: boolean) => `${d}${frueh ? " at the latest" : ""} (expired)`,
    ampelItinNein: (v: string) => `An ITIN always begins with ${Z.itinErsteZiffer.wert}. A number beginning ${v} is not an ITIN; check whether it is an SSN or an EIN.`,
    hinweisItinMeldungen: "An expired ITIN may still appear on information returns filed by others, such as Form 1099. For a return of your own, renew it on Form W-7.",
    hinweisItinSsn: "No one holds an ITIN and an SSN at the same time. Once you have an SSN, stop using the ITIN.",
    terminItin: "ITIN: expiry without further use",
    terminItinText: (von: number, bis: number) => `If the ITIN does not appear on a federal tax return for tax years ${von} to ${bis}, it expires on this date. Renew on Form W-7.`,
    ampelSsnNeun: `An SSN never begins with ${Z.ssnBereichAb.wert} to ${Z.ssnBereichBis.wert}. The IRS ITIN begins with ${Z.itinErsteZiffer.wert}; check whether it is an ITIN.`,
    ampelSsnNein: "Under the SSA’s rules this is not a valid SSN format. Please check the digits.",
    ampelSsnJa: "The format is possible. Only the SSA can confirm whether it has assigned the number and to whom.",
    hinweisSsnRegeln: "The rules are set out in the SSA’s manual (POMS). There the SSA calls the first three digits the former area number.",
  },
} as const;

// ── Rechnen ─────────────────────────────────────────────────────────────────
/** Die drei Nummern im Vergleich; `hervor` = die Nummer, die nach den Angaben passt (keine = ohne Hervorhebung). */
function vergleich(sp: WerkzeugSprache, hervor?: number): NonNullable<WerkzeugErgebnis["tabelle"]> {
  const t = T[sp];
  return { kopf: [...t.kopfVergleich], zeilen: [[...t.zeileEin], [...t.zeileItin], [...t.zeileSsn]], ...(hervor === undefined ? {} : { hervor }) };
}

function welcheNummer(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp];
  const fuer = e.fuer as Fuer;
  const schluss = [t.orientierung, t.steuerberater, t.stand(datumText(STAND, sp))];

  if (fuer === "person") {
    if (e.arbeit === true) {
      return {
        ampel: { stufe: "gruen", text: t.ampelSsn },
        zeilen: [
          { label: t.nummer, wert: t.ssn },
          { label: t.formular, wert: t.ss5 },
          { label: t.weg, wert: t.wegSsn },
          { label: t.itinNoetig, wert: t.itinNichtNoetig },
          { label: t.entscheidet, wert: t.entscheidetSsn },
        ],
        tabelle: vergleich(sp, 2),
        hinweise: [t.hinweisSsnItin, t.hinweisSsnAntrag, ...schluss],
      };
    }
    const grund = String(e.grund);
    if (grund === "keiner") {
      return {
        ampel: { stufe: "rot", text: t.ampelKeinGrund },
        zeilen: [
          { label: t.nummer, wert: t.keineItin },
          { label: t.fuerGesellschaft, wert: t.fuerGesellschaftText },
          { label: t.spaeter, wert: t.spaeterPerson },
          { label: t.entscheidet, wert: t.irs },
        ],
        tabelle: vergleich(sp),
        hinweise: [t.hinweisKeinGrund, ...schluss],
      };
    }
    if (grund === "w8ben") {
      // Instructions for Form W-8BEN, Zeile 5/6a: für bestimmte Abkommensvorteile genügt die Steuernummer des Wohnsitzlands.
      return {
        ampel: { stufe: "gelb", text: t.ampelW8ben },
        zeilen: [
          { label: t.nummer, wert: t.nummerW8ben },
          { label: t.formular, wert: t.formularW8ben },
          { label: t.einreichen, wert: t.abgabeW8ben },
          { label: t.itinNoetig, wert: t.itinW8ben },
          { label: t.entscheidet, wert: t.entscheidetW8ben },
        ],
        tabelle: vergleich(sp),
        hinweise: [t.hinweisW8benFtin, t.hinweisW8benBoerse, ...schluss],
      };
    }
    const formular = grund === "ausnahme" ? t.formularAusnahme : grund === "angehoerig" ? t.formularAngehoerig : t.formularErklaerung;
    const grundW7 = grund === "ausnahme" ? t.grundAusnahme : grund === "angehoerig" ? t.grundAngehoerig : t.grundErklaerung;
    const ampel: WerkzeugErgebnis["ampel"] = grund === "ausnahme" ? { stufe: "gelb", text: t.ampelItinAusnahme }
      : grund === "angehoerig" ? { stufe: "gruen", text: t.ampelItinAngehoerig }
      : { stufe: "gruen", text: t.ampelItin };
    const eigen = grund === "ausnahme" ? t.hinweisItinDritte : grund === "angehoerig" ? t.hinweisItinAngehoerig : t.hinweisItinPartner;
    return {
      ampel,
      zeilen: [
        { label: t.nummer, wert: t.itin },
        { label: t.formular, wert: formular },
        { label: t.grundW7, wert: grundW7 },
        { label: t.einreichen, wert: t.einreichenText },
        { label: t.pass, wert: t.passText },
        { label: t.entscheidet, wert: t.irs },
        { label: t.gebuehr, wert: t.gebuehrItin },
      ],
      tabelle: vergleich(sp, 1),
      hinweise: [eigen, t.hinweisItinGrenzen, t.hinweisItinVerfall, ...schluss],
    };
  }

  // Gesellschaft — in den USA gegründet oder außerhalb.
  const ausland = fuer === "auslands-gesellschaft";
  const anlass = String(e.anlass);
  if (ausland && anlass === "keiner") {
    return {
      ampel: { stufe: "gelb", text: t.ampelKeinAnlass },
      zeilen: [
        { label: t.nummer, wert: t.keineNummerFirma },
        { label: t.spaeter, wert: t.spaeterFirma },
        { label: t.ohnePflicht, wert: t.ohnePflichtText },
        { label: t.entscheidet, wert: t.irs },
      ],
      tabelle: vergleich(sp),
      hinweise: [t.hinweisKeinAnlass, ...schluss],
    };
  }
  const sitz = e.sitz === true;
  const tin = e.tin === true;
  // Nur für Form W-8BEN-E: die Steuernummer des Sitzstaats in Zeile 9b genügt in der Regel (Instructions for Form W-8BEN-E,
  // Zeile 8 und 9b) — darum gelb, und die SS-4-Angaben gelten nur, falls doch eine EIN beantragt wird.
  const abkommen = ausland && anlass === "abkommen";
  // Online nur für in den USA gegründete Gesellschaften mit Hauptgeschäftsort in den USA und SSN/ITIN der verantwortlichen Person.
  const online = !ausland && sitz && tin;
  const onlineText = online ? t.onlineJa : ausland ? t.onlineAusland : !sitz ? t.onlineSitz : t.onlineTin;
  const angabe = ausland ? (anlass === "abkommen" ? t.angabeAbkommen : t.angabePflichten)
    : e.rechtsform === "llc-mehrere" ? t.angabeMehrere : e.rechtsform === "corporation" ? t.angabeCorp : t.angabeEiner;
  const ampelText = abkommen ? t.ampelAbkommen : online ? t.ampelOnline : ausland ? t.ampelTelefon : !sitz ? t.ampelOhneSitz : t.ampelFaxPost;
  const eigen = ausland ? (anlass === "abkommen" ? t.hinweisAbkommen : t.hinweisPflichten)
    : e.rechtsform === "llc-mehrere" ? t.hinweisMehrere : e.rechtsform === "corporation" ? t.hinweisCorp : t.hinweisEiner;
  return {
    ampel: { stufe: abkommen ? "gelb" : "gruen", text: ampelText },
    zeilen: [
      { label: t.nummer, wert: abkommen ? t.nummerAbkommen : t.ein },
      abkommen ? { label: t.formular, wert: t.ss4, hinweis: t.fallsEin } : { label: t.formular, wert: t.ss4 },
      { label: t.online, wert: onlineText },
      // Seit der Fassung 12/2026 zählt für das Telefon allein, wo die Gesellschaft gegründet ist.
      ausland ? { label: t.telefon, wert: EIN_WEG.telefon, hinweis: t.telefonZeit } : { label: t.telefon, wert: t.telefonNein },
      sitz ? { label: t.fax, wert: EIN_WEG.faxInland, hinweis: t.faxInlandHinweis } : { label: t.fax, wert: t.faxAusland, hinweis: t.faxAuslandHinweis },
      { label: t.post, wert: sitz ? EIN_WEG.postInland : EIN_WEG.post },
      { label: t.zeile7d, wert: tin ? t.zeile7dJa : t.zeile7dNein },
      { label: t.angabe, wert: angabe },
      { label: t.entscheidet, wert: t.irs },
      { label: t.gebuehr, wert: t.gebuehrEin },
    ],
    tabelle: abkommen ? vergleich(sp) : vergleich(sp, 0),
    hinweise: [...(ausland ? [] : [t.hinweisEintragung]), t.hinweisEinWeg, eigen, t.hinweisEinNichtPerson, ...schluss],
  };
}

function formatPruefen(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp];
  const schluss = [t.orientierungFormat, t.stand(datumText(STAND, sp))];

  if (e.nummer === "ein") {
    const v = Number(e.vorwahl);
    const vText = zweistellig(v);
    const stellen = vorwahlStellen(v);
    const orte = stellen.map((i) => VORWAHLEN[i].ort[sp]).join(t.und);
    const ja = stellen.length > 0;
    return {
      ampel: ja ? { stufe: "gruen", text: t.ampelVorwahlJa(vText, orte) } : { stufe: "rot", text: t.ampelVorwahlNein(vText) },
      zeilen: [
        { label: t.vorwahl, wert: vText },
        { label: t.liste, wert: ja ? t.enthalten : t.nichtEnthalten },
        { label: t.stelle, wert: ja ? orte : "—" },
        { label: t.aufbau, wert: t.aufbauEin },
        { label: t.bestaetigung, wert: t.bestaetigungText },
      ],
      tabelle: {
        kopf: [...t.kopfVorwahlen],
        zeilen: VORWAHLEN.map((x) => [x.ort[sp], x.liste.map(zweistellig).join(", ")]),
        ...(ja ? { hervor: stellen[0] } : {}),
      },
      hinweise: [t.hinweisVorwahl, t.hinweisDoppelt, t.hinweisFremdeEin, ...schluss],
    };
  }

  const drei = Number(e.drei);
  const dText = dreistellig(drei);

  if (e.nummer === "itin") {
    const jahr = Number(e["itin-jahr"]);
    // Das erste Jahr der Auswahl steht für „oder früher“: Verfall dann spätestens am errechneten Tag.
    const frueh = String(e["itin-jahr"]) === ITIN_JAHRE[0];
    const ok = itinBeginntRichtig(drei);
    const verfall = itinVerfall(jahr);
    const verfallText = datumText(verfall, sp);
    // Fest gegen STAND verglichen (kein „heute“): Liegt der Verfall davor, ist die ITIN schon verfallen — gelb, kein Termin.
    const vorbei = verfall < STAND;
    const verfallWert = vorbei ? t.verfallenAm(verfallText, frueh) : verfallText;
    const erste = Math.floor(drei / 100);
    return {
      ampel: !ok ? { stufe: "rot", text: t.ampelItinNein(dText) }
        : vorbei ? { stufe: "gelb", text: t.ampelItinVorbei(verfallText, jahr + 1, jahr + Z.itinVerfallJahre.wert, frueh) }
        : { stufe: "gruen", text: t.ampelItinJa(verfallText) },
      zeilen: [
        { label: t.ersteDrei, wert: dText },
        { label: t.beginntNeun, wert: ok ? t.ja : t.nein },
        { label: t.zuletzt, wert: t.steuerjahr(jahr, frueh) },
        { label: t.verfall, wert: ok ? verfallWert : "—" },
        { label: t.erneuern, wert: t.erneuernText },
      ],
      tabelle: {
        kopf: [...t.kopfRegel],
        zeilen: [
          [t.ersteZiffer, t.regelNeun, `${erste} — ${ok ? t.passt : t.passtNicht}`],
          [t.aufbau, t.regelAufbauItin, "—"],
          [t.verfall, t.regelVerfall, ok ? verfallWert : "—"],
        ],
      },
      hinweise: [t.hinweisItinMeldungen, t.hinweisItinSsn, ...schluss],
      ...(ok && !vorbei ? { termine: [{ titel: t.terminItin, datum: verfall, text: t.terminItinText(jahr + 1, jahr + Z.itinVerfallJahre.wert), schluessel: "itin-verfall" }] } : {}),
    };
  }

  // SSN
  const gruppe = Number(e.gruppe);
  const gText = zweistellig(gruppe);
  const b = ssnBefund(drei, gruppe);
  const okBereich = b.bereich === "ok";
  const ok = okBereich && b.gruppe;
  return {
    ampel: b.bereich === "neun" ? { stufe: "rot", text: t.ampelSsnNeun } : ok ? { stufe: "gruen", text: t.ampelSsnJa } : { stufe: "rot", text: t.ampelSsnNein },
    zeilen: [
      { label: t.ersteDrei, wert: dText },
      { label: t.mittlereZwei, wert: gText },
      { label: t.ergebnis, wert: ok ? t.formatMoeglich : t.formatNein },
      { label: t.letzteVier, wert: t.nichtAbgefragt },
    ],
    tabelle: {
      kopf: [...t.kopfRegel],
      zeilen: [
        [t.ersteDrei, t.regelBereich, `${dText} — ${okBereich ? t.moeglich : t.nichtVergeben}`],
        [t.mittlereZwei, t.regelGruppe, `${gText} — ${b.gruppe ? t.moeglich : t.nichtVergeben}`],
        [t.letzteVier, t.regelSerie, t.nichtAbgefragt],
      ],
    },
    hinweise: [t.hinweisSsnRegeln, t.hinweisItinSsn, ...schluss],
  };
}

function rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  return e.aufgabe === "pruefen" ? formatPruefen(e, sp) : welcheNummer(e, sp);
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
const nurWelche = { feld: "aufgabe", ist: ["welche"] };
const nurFirma = { feld: "fuer", ist: ["us-gesellschaft", "auslands-gesellschaft"] };
const nurPruefen = { feld: "aufgabe", ist: ["pruefen"] };

export const WERKZEUG = definiereWerkzeug({
  key: "us-steuernummer",
  felder: [
    { key: "aufgabe", typ: "auswahl", label: { de: "Was möchten Sie wissen?", en: "What would you like to know?" },
      optionen: [
        { key: "welche", label: { de: "Welche Nummer brauche ich?", en: "Which number do I need?" } },
        { key: "pruefen", label: { de: "Format einer Nummer prüfen", en: "Check the format of a number" } },
      ] },
    { key: "fuer", typ: "auswahl", zeigeWenn: nurWelche, label: { de: "Für wen ist die Nummer?", en: "Who is the number for?" },
      optionen: [
        { key: "us-gesellschaft", label: { de: "Meine US-Gesellschaft (LLC oder Corporation)", en: "My US company (LLC or corporation)" } },
        { key: "auslands-gesellschaft", label: { de: "Meine Gesellschaft außerhalb der USA (etwa GmbH oder AG)", en: "My company outside the US (such as a GmbH or AG)" } },
        { key: "person", label: { de: "Mich persönlich", en: "Me personally" } },
      ] },
    { key: "rechtsform", typ: "auswahl", zeigeWenn: { feld: "fuer", ist: ["us-gesellschaft"] }, label: { de: "Rechtsform und Gesellschafter", en: "Legal form and members" },
      hilfe: { de: "Davon hängen die Angabe in Zeile 9a der Form SS-4 und die jährliche Erklärung ab.", en: "This determines the entry on line 9a of Form SS-4 and the annual return." },
      optionen: [
        { key: "llc-einer", label: { de: "LLC mit einem Gesellschafter", en: "LLC with one member" } },
        { key: "llc-mehrere", label: { de: "LLC mit mehreren Gesellschaftern", en: "LLC with several members" } },
        { key: "corporation", label: { de: "Corporation (Inc.)", en: "Corporation (Inc.)" } },
      ] },
    { key: "anlass", typ: "auswahl", zeigeWenn: { feld: "fuer", ist: ["auslands-gesellschaft"] }, label: { de: "Wofür braucht die Gesellschaft die Nummer?", en: "What does the company need the number for?" },
      hilfe: { de: "Auf Form W-8BEN-E nimmt Zeile 9b die Steuernummer des Sitzstaats auf.", en: "On Form W-8BEN-E, line 9b takes the tax number of the country of residence." },
      optionen: [
        { key: "pflichten", label: { de: "US-Steuererklärung, Mitarbeiter oder Steuerabzug in den USA", en: "A US tax return, employees or withholding in the US" } },
        { key: "abkommen", label: { de: "Nur für Form W-8BEN-E (Satz laut Abkommen)", en: "Only for Form W-8BEN-E (treaty rate)" } },
        { key: "keiner", label: { de: "Keinen dieser Anlässe", en: "None of these" } },
      ] },
    { key: "tin", typ: "ja-nein", zeigeWenn: nurFirma, label: { de: "Hat die verantwortliche Person eine SSN oder ITIN?", en: "Does the responsible party have an SSN or ITIN?" },
      hilfe: { de: "Die responsible party ist die natürliche Person, die die Gesellschaft letztlich besitzt oder lenkt.", en: "The responsible party is the individual who ultimately owns or controls the company." } },
    { key: "sitz", typ: "ja-nein", zeigeWenn: nurFirma, label: { de: "Liegt der Hauptgeschäftsort in den USA?", en: "Is the principal place of business in the US?" },
      hilfe: {
        de: `So fragt die IRS: Hauptgeschäftsort, Hauptbüro oder Geschäftsstelle in einem der ${Z.bundesstaaten.wert} Bundesstaaten oder in Washington, D.C. Gemeint ist ein tatsächlicher Ort der Geschäftstätigkeit, nicht jede Anschrift; in Zeile 6 der Form SS-4 steht er als „primary physical location“. Nennen Sie dort einen Ort in den USA, wählen Sie Ja. Ob eine reine Agent- oder Postadresse dafür genügt, sagt die IRS nicht ausdrücklich. Davon hängen Online-Antrag, Faxnummer und Anschrift ab.`,
        en: `The IRS asks about a principal place of business, principal office or agency in one of the ${Z.bundesstaaten.wert} states or Washington, D.C. This means an actual place of business, not just any address; on line 6 of Form SS-4 it appears as the “primary physical location”. If you give a place in the US there, choose Yes. The IRS does not say expressly whether a mere agent or mailing address is enough. The online application, fax number and address depend on it.`,
      } },
    { key: "arbeit", typ: "ja-nein", zeigeWenn: { feld: "fuer", ist: ["person"] }, label: { de: "Dürfen Sie in den USA arbeiten?", en: "Are you authorised to work in the US?" },
      hilfe: { de: "Etwa mit Green Card oder einem Visum, das Arbeit in den USA erlaubt. Zuständig ist die US-Heimatschutzbehörde (DHS).", en: "For example with a green card or a visa that permits work in the US. The Department of Homeland Security (DHS) is responsible." } },
    { key: "grund", typ: "auswahl", zeigeWenn: { feld: "arbeit", ist: [false] }, label: { de: "Ihr steuerlicher Grund in den USA", en: "Your US federal tax purpose" },
      hilfe: { de: "Die IRS vergibt die ITIN nur für einen Zweck des Bundessteuerrechts.", en: "The IRS issues an ITIN only for a federal tax purpose." },
      optionen: [
        { key: "erklaerung", label: { de: "Ich muss eine US-Steuererklärung abgeben", en: "I must file a US federal tax return" } },
        { key: "w8ben", label: { de: "Nur für Form W-8BEN (Steuerabzug auf US-Einnahmen, etwa Lizenzen)", en: "Only for Form W-8BEN (withholding on US income, such as royalties)" } },
        { key: "ausnahme", label: { de: "Eine andere Ausnahme der IRS (Anleitung zu Form W-7)", en: "Another IRS exception (instructions for Form W-7)" } },
        { key: "angehoerig", label: { de: "Als Ehepartner oder Angehöriger in einer US-Erklärung geltend gemacht", en: "Claimed as a spouse or dependant on a US return" } },
        { key: "keiner", label: { de: "Keiner (etwa nur für Kartenantrag oder Bonität)", en: "None (for example only for a card application or a credit score)" } },
      ] },
    { key: "nummer", typ: "auswahl", zeigeWenn: nurPruefen, label: { de: "Welche Nummer prüfen Sie?", en: "Which number are you checking?" },
      optionen: [
        { key: "ein", label: { de: "EIN", en: "EIN" } },
        { key: "itin", label: { de: "ITIN", en: "ITIN" } },
        { key: "ssn", label: { de: "SSN", en: "SSN" } },
      ] },
    { key: "vorwahl", typ: "zahl", min: 0, max: 99, schritt: 1, zeigeWenn: { feld: "nummer", ist: ["ein"] },
      label: { de: "Die ersten zwei Ziffern der EIN", en: "The first two digits of the EIN" },
      hilfe: { de: "Bei 12-3456789 sind es 12. Die übrigen Ziffern braucht der Prüfer nicht.", en: "For 12-3456789 they are 12. The checker does not need the other digits." } },
    { key: "drei", typ: "zahl", min: 0, max: 999, schritt: 1, zeigeWenn: { feld: "nummer", ist: ["itin", "ssn"] },
      label: { de: "Die ersten drei Ziffern", en: "The first three digits" },
      hilfe: { de: "Die Ziffern vor dem ersten Bindestrich (NNN-NN-NNNN). Die übrigen Ziffern braucht der Prüfer nicht. Die Prüfung läuft in Ihrem Browser; Ihre Ziffern werden nicht übertragen.", en: "The digits before the first hyphen (NNN-NN-NNNN). The checker does not need the other digits. The check runs in your browser; your digits are not transmitted." } },
    { key: "gruppe", typ: "zahl", min: 0, max: 99, schritt: 1, zeigeWenn: { feld: "nummer", ist: ["ssn"] },
      label: { de: "Die mittleren zwei Ziffern", en: "The middle two digits" },
      hilfe: { de: "Die beiden Ziffern zwischen den Bindestrichen.", en: "The two digits between the hyphens." } },
    { key: "itin-jahr", typ: "auswahl", zeigeWenn: { feld: "nummer", ist: ["itin"] },
      label: { de: "Zuletzt auf einer US-Bundessteuererklärung für das Steuerjahr", en: "Last used on a US federal tax return for tax year" },
      hilfe: { de: "Davon hängt ab, wann die ITIN ohne weitere Nutzung verfällt.", en: "This determines when the ITIN expires without further use." },
      optionen: ITIN_JAHRE.map((j, i) => ({ key: j, label: i === 0 ? { de: `${j} oder früher`, en: `${j} or earlier` } : { de: j, en: j } })) },
  ],
  // Das Beispiel, das Google liest: die US-LLC eines Gründers aus dem Ausland, ohne SSN und ITIN, mit Hauptgeschäftsort in den USA
  // (die Hilfe zu „sitz“ nennt, was die IRS damit meint).
  vorgabe: { aufgabe: "welche", fuer: "us-gesellschaft", rechtsform: "llc-einer", anlass: "pflichten", tin: false, sitz: true, arbeit: false, grund: "erklaerung", nummer: "ein", vorwahl: 12, drei: 912, gruppe: 70, "itin-jahr": "2024" },
  // Zusammen erreichen Vorgabe und Beispiele jeden Textzweig von rechne — sonst sähen die Wortwände ihn nie.
  beispiele: [
    // US-Gesellschaft: online offen (SSN/ITIN und Hauptgeschäftsort in den USA).
    { aufgabe: "welche", fuer: "us-gesellschaft", rechtsform: "llc-einer", tin: true, sitz: true },
    // LLC mit mehreren Gesellschaftern, ohne Hauptgeschäftsort in den USA: Fax oder Post.
    { aufgabe: "welche", fuer: "us-gesellschaft", rechtsform: "llc-mehrere", tin: false, sitz: false },
    // Corporation mit SSN/ITIN, aber ohne Hauptgeschäftsort in den USA: online geschlossen.
    { aufgabe: "welche", fuer: "us-gesellschaft", rechtsform: "corporation", tin: true, sitz: false },
    // Corporation mit Hauptgeschäftsort in den USA, ohne SSN/ITIN: Fax oder Post.
    { aufgabe: "welche", fuer: "us-gesellschaft", rechtsform: "corporation", tin: false, sitz: true },
    // GmbH mit US-Pflichten, ohne US-Sitz: Telefon, internationale Faxnummer und Anschrift.
    { aufgabe: "welche", fuer: "auslands-gesellschaft", anlass: "pflichten", tin: false, sitz: false },
    // GmbH nur für W-8BEN-E, mit Geschäftsstelle in den USA: Fax oder Post; online nur für US-Gesellschaften.
    { aufgabe: "welche", fuer: "auslands-gesellschaft", anlass: "abkommen", tin: true, sitz: true },
    // GmbH nur für W-8BEN-E, ohne US-Sitz.
    { aufgabe: "welche", fuer: "auslands-gesellschaft", anlass: "abkommen", tin: false, sitz: false },
    // GmbH nur für W-8BEN-E, ohne US-Sitz, verantwortliche Person mit SSN/ITIN.
    { aufgabe: "welche", fuer: "auslands-gesellschaft", anlass: "abkommen", tin: true, sitz: false },
    // GmbH ohne Anlass: Einschätzung gelb.
    { aufgabe: "welche", fuer: "auslands-gesellschaft", anlass: "keiner" },
    // Person mit Arbeitserlaubnis: SSN.
    { aufgabe: "welche", fuer: "person", arbeit: true },
    // Person ohne Arbeitserlaubnis, mit US-Erklärung: ITIN.
    { aufgabe: "welche", fuer: "person", arbeit: false, grund: "erklaerung" },
    // Nur für Form W-8BEN (Person): Steuernummer des Wohnsitzlands in Zeile 6a genügt oft — gelb.
    { aufgabe: "welche", fuer: "person", arbeit: false, grund: "w8ben" },
    // Ausnahme ohne Erklärung: gelb.
    { aufgabe: "welche", fuer: "person", arbeit: false, grund: "ausnahme" },
    // Ehepartner oder Angehöriger.
    { aufgabe: "welche", fuer: "person", arbeit: false, grund: "angehoerig" },
    // Kein steuerlicher Grund: rot.
    { aufgabe: "welche", fuer: "person", arbeit: false, grund: "keiner" },
    // Formatprüfung EIN: Andover (12), zwei Stellen (33), nicht gelistet (07), Grenzen 0 und 99, SBA (31), Brookhaven mit führender Null (01).
    { aufgabe: "pruefen", nummer: "ein", vorwahl: 12 },
    { aufgabe: "pruefen", nummer: "ein", vorwahl: 33 },
    { aufgabe: "pruefen", nummer: "ein", vorwahl: 7 },
    { aufgabe: "pruefen", nummer: "ein", vorwahl: 0 },
    { aufgabe: "pruefen", nummer: "ein", vorwahl: 99 },
    { aufgabe: "pruefen", nummer: "ein", vorwahl: 31 },
    { aufgabe: "pruefen", nummer: "ein", vorwahl: 1 },
    // Formatprüfung ITIN: beginnt mit 9 (jedes Jahr der Auswahl; „2021 oder früher“ ist am STAND schon verfallen), beginnt nicht mit 9.
    { aufgabe: "pruefen", nummer: "itin", drei: 912, "itin-jahr": "2021" },
    { aufgabe: "pruefen", nummer: "itin", drei: 931, "itin-jahr": "2024" },
    { aufgabe: "pruefen", nummer: "itin", drei: 900, "itin-jahr": "2022" },
    { aufgabe: "pruefen", nummer: "itin", drei: 950, "itin-jahr": "2023" },
    { aufgabe: "pruefen", nummer: "itin", drei: 999, "itin-jahr": "2025" },
    { aufgabe: "pruefen", nummer: "itin", drei: 123, "itin-jahr": "2024" },
    // Formatprüfung SSN: möglich, 666, beginnt mit 9, 000 mit Gruppe 00, nur Gruppe 00, Grenze 899/99.
    { aufgabe: "pruefen", nummer: "ssn", drei: 123, gruppe: 45 },
    { aufgabe: "pruefen", nummer: "ssn", drei: 666, gruppe: 12 },
    { aufgabe: "pruefen", nummer: "ssn", drei: 912, gruppe: 70 },
    { aufgabe: "pruefen", nummer: "ssn", drei: 0, gruppe: 0 },
    { aufgabe: "pruefen", nummer: "ssn", drei: 245, gruppe: 0 },
    { aufgabe: "pruefen", nummer: "ssn", drei: 899, gruppe: 99 },
    // Fremde Eingabe: alles außerhalb der Grenzen → gesäubert.
    { aufgabe: "gibt-es-nicht", fuer: 5, nummer: "x", vorwahl: -3, drei: 5000, gruppe: "ab", "itin-jahr": "1999", tin: "ja", sitz: "nein" },
  ],
  rechne,
  zahlen: Z,
  quellen: [Q.tin, Q.vorwahlen, Q.ss4, Q.ein, Q.itin, Q.itinAntrag, Q.itinVerfall, Q.w7, Q.f5472, Q.w8ben, Q.w8bene, Q.w9, Q.tinMatching, Q.ssnUngueltig, Q.ssnOhneArbeit],
  // Amtliche Regeln und Beispiele als Selbstprobe — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    {
      name: "IRS-Liste: 12 → Andover, 31 → SBA, 33 → Philadelphia und Internet, 01 → Brookhaven, 07 → nicht gelistet",
      pruefe: () => {
        const ort = (n: number) => vorwahlStellen(n).map((i) => VORWAHLEN[i].ort.en).join("+");
        const r = [ort(12), ort(31), ort(33), ort(1), ort(7)].join("|");
        return r === "Andover|Small Business Administration (SBA)|Philadelphia+Internet (online application)|Brookhaven|" ? null : r;
      },
    },
    {
      name: "IRS-Liste: 83 gültige Vorwahlen; nicht gelistet 00, 07, 08, 09, 17, 18, 19, 28, 29, 49, 69, 70, 78, 79, 89, 96, 97",
      pruefe: () => {
        const g = gueltigeVorwahlen();
        const fehlt = Array.from({ length: 100 }, (_, i) => i).filter((i) => !g.includes(i)).join(",");
        return g.length === 83 && fehlt === "0,7,8,9,17,18,19,28,29,49,69,70,78,79,89,96,97" ? null : `${g.length} gültig, fehlend ${fehlt}`;
      },
    },
    {
      name: "Instructions for Form SS-4: Beispiel 12-3456789 → Vorwahl 12 steht in der Liste",
      pruefe: () => (vorwahlStellen(Number("12-3456789".split("-")[0])).length > 0 ? null : "12 nicht gefunden"),
    },
    {
      name: "IRS How to renew: zuletzt genutzt 2021, keine Nutzung 2022–2024 → Verfall am 31.12.2025",
      pruefe: () => (itinVerfall(2021) === "2025-12-31" && itinVerfall(2024) === "2028-12-31" ? null : `${itinVerfall(2021)} / ${itinVerfall(2024)}`),
    },
    {
      name: "IRS: ITIN beginnt mit 9 (900–999 ja, 899, 123 und 000 nein)",
      pruefe: () => ([900, 912, 999].every(itinBeginntRichtig) && ![899, 123, 0].some(itinBeginntRichtig) ? null : "Regel „beginnt mit 9“ verletzt"),
    },
    {
      name: "SSA POMS RM 10201.035: 000, 666, 900–999 vorn und 00 in der Mitte ungültig; 123-45 möglich",
      pruefe: () => {
        const r = [ssnBefund(0, 45).bereich, ssnBefund(666, 45).bereich, ssnBefund(900, 45).bereich, ssnBefund(999, 45).bereich, ssnBefund(123, 0).gruppe, ssnBefund(123, 45).bereich, ssnBefund(123, 45).gruppe].join();
        return r === "000,666,neun,neun,false,ok,true" ? null : r;
      },
    },
    {
      name: "Instructions for Form SS-4 / Get an EIN: online nur mit Hauptgeschäftsort in den USA, SSN/ITIN und Gründung in den USA; Telefon nur bei Gründung außerhalb der USA (Rev. 12/2026)",
      pruefe: () => {
        const zeile = (e: WerkzeugEingabe, label: string) => WERKZEUG.rechne({ aufgabe: "welche", ...e }, "de").zeilen?.find((z) => z.label === label)?.wert;
        const a = zeile({ fuer: "us-gesellschaft", tin: true, sitz: true }, T.de.online) === T.de.onlineJa;
        const b = zeile({ fuer: "us-gesellschaft", tin: false, sitz: true }, T.de.online) === T.de.onlineTin;
        const c = zeile({ fuer: "auslands-gesellschaft", anlass: "pflichten", tin: true, sitz: true }, T.de.online) === T.de.onlineAusland;
        const d = [true, false].every((sitz) => zeile({ fuer: "auslands-gesellschaft", anlass: "pflichten", tin: true, sitz }, T.de.telefon) === EIN_WEG.telefon && zeile({ fuer: "us-gesellschaft", tin: true, sitz }, T.de.telefon) === T.de.telefonNein);
        return a && b && c && d ? null : `online ${a}/${b}/${c}, Telefon ${d}`;
      },
    },
    {
      name: "Instructions for Form W-8BEN-E, Zeile 8/9b: „nur für W-8BEN-E“ ist nie grün; Instructions for Form W-8BEN, Zeile 5/6a: „nur für W-8BEN“ ebenso",
      pruefe: () => {
        const stufe = (e: WerkzeugEingabe) => WERKZEUG.rechne({ aufgabe: "welche", ...e }, "de").ampel?.stufe;
        const r = [true, false].flatMap((sitz) => [true, false].map((tin) => stufe({ fuer: "auslands-gesellschaft", anlass: "abkommen", sitz, tin })));
        const p = stufe({ fuer: "person", arbeit: false, grund: "w8ben" });
        return r.every((x) => x === "gelb") && p === "gelb" ? null : `W-8BEN-E ${r.join()} · W-8BEN ${p}`;
      },
    },
    {
      name: "IRS How to renew: kein Kalendertermin vor dem Stand; „2021 oder früher“ → am Stand verfallen (gelb)",
      pruefe: () => {
        const f = ITIN_JAHRE.map((j) => {
          const r = WERKZEUG.rechne({ aufgabe: "pruefen", nummer: "itin", drei: 912, "itin-jahr": j }, "de");
          const termin = r.termine?.[0]?.datum;
          return termin !== undefined && termin < STAND ? `${j}: Termin ${termin}` : itinVerfall(Number(j)) < STAND && (termin !== undefined || r.ampel?.stufe !== "gelb") ? `${j}: verfallen, aber ${r.ampel?.stufe}` : "";
        }).filter(Boolean);
        return f.length === 0 ? null : f.join("; ");
      },
    },
  ],
});
