// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: BOI REPORT LLC — WER 2026 NOCH AN FINCEN MELDET (25.11.2026, E-530, FG · 59)
//
// Hauptsuchwort „BOI Report LLC“ (Titel, H1, Lead, Kurz, erste H2); daneben „boi report wyoming“, „boi llc deadline“,
// „boi reporting requirements“, „BOI-Meldung“, „FinCEN Betrug“ (Recherche E-530 themen.md, Nr. 8). Werkzeug: BOI-Prüfer
// (werkzeuge/boi-meldung.ts) als zweiter Baustein.
//
// Abgrenzung (bestand.md): /business/wissen/llc-gruenden hat einen kurzen Abschnitt „BOI-Meldung: seit August 2026
// entfallen“, /business/wissen/tochter-oder-zweigniederlassung nennt die Meldung der Zweigniederlassung in einer Zeile.
// Diese Seite ist die eine Seite zum Thema: Stand der Regel, wer noch meldet, Frist und Inhalt, FinCEN ID, New York,
// Betrug, Strafen. Beide Nachbarn stehen unter „Weiterlesen“. In der Redaktion (fiaon_ratgeber) gibt es einen Artikel
// mit demselben Suchwort („BOI Report für US-LLC: Was DACH-Gründer 2026 wirklich melden müssen“) — Hinweis an die
// Einbau-Runde: verlinken oder zusammenführen, damit nicht zwei eigene Seiten um dasselbe Wort konkurrieren.
//
// Am 25.11.2026 an den amtlichen Texten geprüft (Einzelheiten im Kopf des Werkzeugs):
// · fincen.gov/boi (ALERT, Updated August 11, 2026), Pressemitteilung vom 11.08.2026, FinCEN Q&A zur endgültigen Regel.
// · Federal Register 2026-16576 (91 FR 52508, in Kraft 14.08.2026) und 2025-05199 (90 FR 13688, 26.03.2025).
// · eCFR 31 CFR 1010.380 (Fassung ab 14.08.2026), 31 CFR 1010.821 (606 $ je Tag ab 17.01.2025), 31 U.S.C. § 5336(h)
//   (500 $ je Tag, 10.000 $, zwei Jahre, Schutz bei Berichtigung binnen neunzig Tagen), 26 U.S.C. § 7701(a)(30) und (b).
// · FinCEN BOI-FAQ B.4 und M.6, FinCEN „Recognizing Imposter Scams“.
// · New York Department of State, FAQ Beneficial Ownership Disclosure (Q1, Q4, Q12, Q13, Q15, Q16, Q21).
// · Nachgeprüft nach zwei Prüfberichten (25.11.2026): US-Gesellschaften befreit seit der IFR vom 26.03.2025, dauerhaft seit
//   14.08.2026; (b)(2)(iv) keine Antragsteller bei Registrierung vor 2024; (g)(4)(iii) Haftung auch leitender
//   Führungskräfte; (c)(2)(xxi)(C) eingereichte US-Steuererklärung des Vorjahres; FAQ F.6 keine jährliche Meldung;
//   Löschung laut 91 FR 52508 nach dem Ausweisdokument, einmalig; NY LLC Law § 1106(b) nur LLCs (keine Corporations);
//   Federal Register 2026-23614 (91 FR 74514, 19.11.2026): vorgeschlagene Änderung der CDD-Regel.
// NICHT übernommen (nicht amtlich belegt): Zahl der betroffenen Gesellschaften, Kanzlei-Aussagen zum Veto in New York.
// „Nicht-US-Person“ statt „ohne US-Status“: Maßgeblich ist der Begriff US-Person (26 U.S.C. § 7701(a)(30)), kein Visum.
// Wortwand: Fristen als Zahlwort, kein „sofort“, kein „kostenlos“, kein „bis zu“ („höchstens“), keine Zusage — es
// entscheidet FinCEN, in New York das Department of State. Alle Zahlen aus BOI_ZAHLEN (eine Quelle mit dem Werkzeug).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";
import { QUELLEN_WISSEN as QW } from "../fakten";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../fiaon-global-saetze";
import { BOI_ZAHLEN as Z, isoVon } from "../werkzeuge/boi-meldung";
import { datumText, prozentText, usdText, zahlText } from "../werkzeuge/kern";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;
/** Schritt 1 und 2 der festen Erzählung — Satz und „Ihr Teil“ aus der einen Quelle, nie getippt. */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.de.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.de.teile;

const u = (n: number) => usdText(n, "de");
const z = (n: number) => zahlText(n, "de");
const p = (n: number) => prozentText(n, "de");
/** Datum aus einer Zahl JJJJMMTT: „14. August 2026“. */
const dz = (n: number) => datumText(isoVon(n), "de");
/** Kurzform für Kennziffern: „14.08.2026“. */
const kurzDatum = (n: number) => { const [j, m, t] = isoVon(n).split("-"); return `${t}.${m}.${j}`; };

const IN_KRAFT = dz(Z.regelInKraft.wert);
const ERLASSEN = dz(Z.regelErlassen.wert);
const IFR = dz(Z.stichtagIfr.wert);
const ALT_FRIST = dz(Z.altFrist.wert);
const NY_AB = dz(Z.nyAb.wert);
const NY_ALT = dz(Z.nyAltFrist.wert);
const ANTEIL = p(Z.anteil.wert);
const STICHTAG_ANTRAG = dz(Z.antragstellerAb.wert);
/** Vorschlag zur Änderung der CDD-Regel: Federal Register 2026-23614, 91 FR 74514, veröffentlicht am 19.11.2026 (nicht in Kraft). */
const CDD_VORSCHLAG = datumText("2026-11-19", "de");

/** Quellen dieses Beitrags, selbst abgerufen am 25.11.2026 — die Adressen des Werkzeugs stehen alle darin. */
const QUELLEN: Record<string, GlobalQuelle> = {
  boi: { titel: "FinCEN — Beneficial Ownership Information Reporting (Hinweis vom 11.08.2026)", url: "https://www.fincen.gov/boi" },
  regel: { titel: "Federal Register 2026-16576 — endgültige Regel zur BOI-Meldung, 91 FR 52508 (14.08.2026)", url: "https://www.federalregister.gov/documents/2026/08/14/2026-16576/beneficial-ownership-information-reporting-requirement-revision" },
  presse: QW.boiEnde,
  fragen: { titel: "FinCEN — Fragen und Antworten zur endgültigen Regel (August 2026)", url: "https://www.fincen.gov/system/files/2026-08/QAs_BOIFinalRule.pdf" },
  cfr: { titel: "eCFR — 31 CFR 1010.380, Meldung der wirtschaftlich Berechtigten", url: "https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-C/section-1010.380" },
  ifr: { titel: "Federal Register 2025-05199 — vorläufige Regel, 90 FR 13688 (26.03.2025)", url: "https://www.federalregister.gov/documents/2025/03/26/2025-05199/beneficial-ownership-information-reporting-requirement-revision-and-deadline-extension" },
  faq: { titel: "FinCEN — Beneficial Ownership Information FAQs (Gebühr B.4, FinCEN ID M.6)", url: "https://www.fincen.gov/boi-faqs" },
  strafe: { titel: "eCFR — 31 CFR 1010.821, Anpassung der Strafen an die Teuerung", url: "https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1010/subpart-H/section-1010.821" },
  gesetz: { titel: "31 U.S. Code § 5336 — Corporate Transparency Act, Meldung und Strafen", url: "https://www.law.cornell.edu/uscode/text/31/5336" },
  usPerson: { titel: "26 U.S. Code § 7701 — Begriff der US-Person und der Ansässigkeit", url: "https://www.law.cornell.edu/uscode/text/26/7701" },
  betrug: { titel: "FinCEN — Recognizing Imposter Scams", url: "https://www.fincen.gov/resources/scams" },
  ny: { titel: "New York Department of State — Beneficial Ownership Disclosure, häufige Fragen", url: "https://dos.ny.gov/beneficial-ownership-disclosure-frequently-asked-questions" },
  cddVorschlag: { titel: "Federal Register 2026-23614 — vorgeschlagene Änderung der Customer-Due-Diligence-Regel, 91 FR 74514 (19.11.2026)", url: "https://www.federalregister.gov/documents/2026/11/19/2026-23614/customer-due-diligence-requirements-for-covered-financial-institutions" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/boi-meldung",
  art: "wissen",
  seo: {
    titel: "BOI Report für LLCs: Pflicht oder befreit? — FIAON Global",
    beschreibung: `BOI Report für Ihre LLC: Seit dem ${kurzDatum(Z.regelInKraft.wert)} sind US-Gesellschaften dauerhaft befreit. Der Prüfer zeigt, wer noch meldet, mit Frist und Betrugswarnung.`,
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 59",
  auge: "Wissen · Meldung an FinCEN",
  h1: "Der BOI Report für die LLC.",
  h1b: "Wer noch an FinCEN meldet.",
  lead: `Der BOI Report einer LLC (Beneficial Ownership Information Report) ist die Meldung ihrer wirtschaftlich Berechtigten an die US-Behörde FinCEN. Für Gesellschaften, die in einem US-Bundesstaat gegründet wurden, entfällt er seit dem ${IFR}, dauerhaft seit dem ${IN_KRAFT}. Melden muss nur noch eine ausländische Gesellschaft, die sich selbst in einem Bundesstaat registriert, etwa die Zweigniederlassung einer GmbH. Der Prüfer unten zeigt, ob Ihre Gesellschaft meldet, und nennt jede Frist als Kalenderdatum.`,
  ziffern: [
    { wert: kurzDatum(Z.regelInKraft.wert), label: `Seit diesem Tag sind in den USA gegründete Gesellschaften dauerhaft befreit, vorläufig schon seit dem ${kurzDatum(Z.stichtagIfr.wert)}` },
    { wert: ANTEIL, label: "Anteil, ab dem eine Person als wirtschaftlich berechtigt gilt, neben maßgeblicher Kontrolle" },
    { wert: kurzDatum(Z.nyAltFrist.wert), label: "Frist in New York für ausländische LLCs, die vor 2026 zugelassen wurden" },
  ],
  blick: [
    ["Was es ist", "Meldung der wirtschaftlich Berechtigten an FinCEN nach dem Corporate Transparency Act"],
    ["US-LLC und Inc.", `Seit dem ${IFR} befreit, seit dem ${IN_KRAFT} dauerhaft, auch mit Eigentümern im Ausland`],
    ["Wer noch meldet", "Gesellschaften nach ausländischem Recht mit Registrierung in einem Bundesstaat"],
    ["Frist", "Dreißig Kalendertage ab der Registrierung"],
    ["Gebühr bei FinCEN", "Keine; Zahlungsaufforderungen im Namen von FinCEN sind Betrug"],
    ["New York", `Eigene Meldung nur für LLCs nach ausländischem Recht, ${u(Z.nyGebuehr.wert)} je Meldung`],
    ["Zuständig", "FinCEN; in New York das Department of State"],
  ],
  kurz: `Nein. Eine LLC oder Corporation, die in Delaware, Florida, Wyoming oder einem anderen Bundesstaat gegründet wurde, gibt keinen BOI Report mehr ab, auch wenn alle Eigentümer in Deutschland, Österreich oder der Schweiz leben. Befreit ist sie seit der vorläufigen Regel vom ${IFR}, dauerhaft seit der endgültigen Regel, in Kraft seit dem ${IN_KRAFT}. Meldepflichtig bleibt eine Gesellschaft nach ausländischem Recht, die sich in einem Bundesstaat registriert. Sie meldet binnen dreißig Kalendertagen ihre wirtschaftlich Berechtigten, die keine US-Personen sind. FinCEN erhebt dafür keine Gebühr.`,
  bloecke: [
    {
      typ: "text", id: "stand", h2: "BOI Report für die LLC: Stand Dezember 2026",
      absaetze: [
        `Der Corporate Transparency Act verpflichtete ab 2024 die meisten Gesellschaften in den USA, ihre wirtschaftlich Berechtigten an das Financial Crimes Enforcement Network (FinCEN) zu melden, eine Behörde des US-Finanzministeriums. Nach Gerichtsverfahren und einer vorläufigen Regel vom ${IFR} hat FinCEN am ${ERLASSEN} die endgültige Regel erlassen. Sie steht im Federal Register (91 FR 52508) und gilt seit dem ${IN_KRAFT}.`,
        `Schon die vorläufige Regel vom ${IFR} hat in den USA gegründete Gesellschaften befreit; die endgültige Regel macht das dauerhaft. Befreit ist jede Gesellschaft, die durch eine Einreichung beim Secretary of State eines Bundesstaats entstanden ist: LLC, Corporation und andere Formen. Meldepflichtig ist nur noch eine Gesellschaft, die nach dem Recht eines anderen Landes gegründet wurde und sich in einem Bundesstaat registriert hat (31 CFR 1010.380(c)). Wirtschaftlich Berechtigte und Antragsteller, die US-Personen sind, trägt auch diese Gesellschaft nicht mehr ein.`,
        `Für Gründer aus Deutschland, Österreich und der Schweiz heißt das: Ihre US-LLC meldet nichts an FinCEN, auch wenn alle Anteile im Ausland liegen. Artikel, die für jede LLC eine Frist oder Strafen nennen, beschreiben die Lage vor dem ${IFR}. Ihre Gesellschaft ist keine meldepflichtige Gesellschaft mehr; damit entfällt auch die Pflicht, eine frühere Meldung zu aktualisieren. FinCEN plant nach eigenen Angaben, in einem einzigen Durchgang die Angaben zu Personen zu löschen, die ein Ausweisdokument eingereicht haben, das nach seiner Einschätzung von einer US-Person stammt, etwa einen US-Reisepass oder US-Führerschein. Ob auch Angaben gelöscht werden, die mit einem ausländischen Reisepass gemeldet wurden, sagt FinCEN nicht ausdrücklich.`,
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "BOI-Prüfer: Muss Ihre Gesellschaft melden?",
      lead: "Wählen Sie, wo Ihre Gesellschaft gegründet wurde und ob sie in einem Bundesstaat registriert ist. Der Prüfer nennt nach Ihren Angaben die Pflicht, die Frist als Datum mit Kalender-Datei und die Regel in New York. Grundlage ist die endgültige Regel von FinCEN.",
      rechner: "boi-meldung",
      name: "BOI-Prüfer für LLC, Corporation und Zweigniederlassung",
      beschreibung: "Prüft nach Ihren Angaben, ob Ihre Gesellschaft einen BOI Report an FinCEN abgeben muss, und nennt die Frist als Datum und die Meldung in New York.",
    },
    {
      typ: "text", id: "auslaendisch", h2: "BOI Report für ausländische Gesellschaften: Frist und Inhalt",
      absaetze: [
        `Meldepflichtig wird eine ausländische Gesellschaft durch ihre eigene Registrierung in einem Bundesstaat, im Recht der Bundesstaaten „foreign qualification“ genannt. Typisch ist die Zweigniederlassung einer GmbH oder AG. Die Erstmeldung ist binnen dreißig Kalendertagen fällig. Die Frist beginnt mit dem früheren von zwei Tagen: dem Zugang der Bestätigung, dass die Registrierung wirksam ist, oder der ersten öffentlichen Bekanntmachung durch den Bundesstaat, etwa im Register (31 CFR 1010.380(a)(1)(i)). Für Registrierungen vor dem ${IFR} galt einheitlich der ${ALT_FRIST}.`,
        "Die Meldung geht über das BOI E-Filing System an FinCEN, als Formular im Browser oder als ausgefüllte PDF-Datei zum Hochladen; eine Gebühr erhebt FinCEN dafür nicht. Eine jährliche Meldung an FinCEN gibt es nicht. Ohne EIN gibt die Gesellschaft ihre ausländische Steuernummer und das ausstellende Land an. Ändert sich eine gemeldete Angabe, folgt binnen dreißig Kalendertagen eine aktualisierte Meldung. Einen Fehler berichtigt die Gesellschaft binnen dreißig Kalendertagen, nachdem sie ihn bemerkt. Greift nach der Erstmeldung eine Ausnahme, meldet sie auch das; fällt eine Ausnahme weg, beginnt ebenfalls eine Frist von dreißig Kalendertagen.",
      ],
      punkte: [
        "Zur Gesellschaft: Name und Handelsnamen, Anschrift in den USA, Gründungsland, Bundesstaat der ersten Registrierung, EIN oder ausländische Steuernummer",
        "Zu jeder wirtschaftlich berechtigten Nicht-US-Person: Name, Geburtsdatum, Wohnanschrift, Nummer und Bild eines gültigen Ausweisdokuments; ein ausländischer Reisepass zählt, wenn kein US-Dokument vorliegt",
        `Zu den Antragstellern, die keine US-Personen sind: höchstens zwei Personen, die die Registrierung eingereicht oder diese Einreichung gelenkt haben; bei einer Registrierung vor dem ${STICHTAG_ANTRAG} entfällt diese Angabe`,
        "US-Personen trägt die Meldung nicht ein, weder als wirtschaftlich Berechtigte noch als Antragsteller",
      ],
    },
    {
      typ: "text", id: "berechtigte", h2: "Wirtschaftlich Berechtigte, US-Personen und Ausnahmen",
      absaetze: [
        `Wirtschaftlich berechtigt ist jede natürliche Person, die unmittelbar oder mittelbar mindestens ${ANTEIL} der Anteile hält oder maßgebliche Kontrolle ausübt (31 CFR 1010.380(d)). Maßgebliche Kontrolle hat etwa, wer als leitende Führungskraft tätig ist, wer Führungskräfte oder die Mehrheit eines Leitungsorgans ernennen oder abberufen kann und wer wichtige Entscheidungen der Gesellschaft bestimmt. Gesellschaften und Trusts sind selbst keine wirtschaftlich Berechtigten; gemeldet werden die Menschen dahinter.`,
        "US-Person ist, wer US-Staatsbürger oder in den USA ansässig ist. Ansässig ist, wer eine Green Card hat oder den Substantial Presence Test der IRS erfüllt (26 U.S.C. § 7701(a)(30) und (b)). Ein Visum allein, etwa E-2, macht noch nicht zur US-Person; ein längerer Aufenthalt in den USA kann es. US-Personen sind von der Meldung ausgenommen: als wirtschaftlich Berechtigte seit der vorläufigen Regel, als Antragsteller seit der endgültigen Regel. Für eine Zweigniederlassung, deren Gesellschafter in Deutschland, Österreich oder der Schweiz leben, ändert das in der Regel nichts: Sie meldet diese Personen.",
        `Die Regel nennt Ausnahmen. Für Unternehmen aus dem Ausland ist vor allem die „large operating company“ wichtig: mehr als ${z(Z.grossMitarbeiter.wert)} Vollzeitkräfte in den USA, ein Büro in den USA und eine eingereichte US-Steuererklärung des Vorjahres mit mehr als ${u(Z.grossUmsatz.wert)} Umsatz aus US-Quellen. Alle drei Punkte müssen erfüllt sein; ohne diese Steuererklärung greift die Ausnahme nicht, bei einer neuen Zweigniederlassung also in der Regel noch nicht. Weitere Ausnahmen betreffen etwa Banken, Versicherer und Emittenten, die bei der US-Börsenaufsicht registriert sind.`,
      ],
    },
    {
      typ: "text", id: "fincen-id", h2: "FinCEN ID: die Pflicht, die für Nicht-US-Personen bleibt",
      absaetze: [
        "Eine FinCEN ID (FinCEN identifier) ist eine persönliche Kennnummer, die FinCEN auf Antrag vergibt. Eine meldende Gesellschaft kann sie statt der Angaben zur Person eintragen. Manche Gründer haben sie für frühere Meldungen ihrer LLC beantragt.",
        "US-Personen müssen die Angaben zu ihrer FinCEN ID seit der endgültigen Regel nicht mehr pflegen. Für Nicht-US-Personen bleibt die Pflicht bestehen (31 CFR 1010.380(b)(4)(iii)). Jede Änderung, etwa eine neue Anschrift oder ein neuer Reisepass, wird binnen dreißig Kalendertagen über den Antrag zur FinCEN ID nachgetragen. Eine falsche Angabe wird binnen dreißig Kalendertagen berichtigt, nachdem sie bekannt wird. FinCEN begründet das damit, dass diese Angaben künftig wieder gebraucht werden können.",
        "Eine nicht mehr benötigte FinCEN ID lässt sich derzeit nicht abschalten; FinCEN prüft nach eigenen Angaben eine solche Möglichkeit (FAQ M.6). Gründer, die keine US-Personen sind und eine FinCEN ID besitzen, haben diese Pflicht deshalb weiterhin, auch wenn die eigene US-LLC nichts mehr meldet.",
      ],
    },
    {
      typ: "text", id: "new-york", h2: "BOI Report in New York: eigene Meldung für ausländische LLCs",
      absaetze: [
        `Unabhängig von FinCEN verlangt der Staat New York seit dem ${NY_AB} eine eigene Meldung (New York LLC Law §§ 1106 bis 1108). Sie betrifft nur LLCs, die nach dem Recht eines anderen Landes gegründet wurden und in New York zugelassen sind. Eine AG und eine in New York als Corporation zugelassene GmbH erfasst die Regel nicht. LLCs aus New York und aus anderen Bundesstaaten sind ebenfalls ausgenommen, also auch Ihre LLC aus Wyoming, Delaware oder Florida.`,
        `Für LLCs, die vor dem ${NY_AB} zugelassen waren, ist der ${NY_ALT} der letzte Tag für die erste Meldung; sonst gilt eine Frist von dreißig Tagen ab dem Antrag auf Zulassung (application for authority). Gemeldet wird jedes Jahr: entweder die wirtschaftlich Berechtigten oder eine Erklärung, dass eine Ausnahme greift (attestation of exemption). Für jede Meldung fällt eine Gebühr von ${u(Z.nyGebuehr.wert)} an. Die Angaben sind nach Auskunft des Staats nicht öffentlich.`,
        `Wer mehr als dreißig Tage zu spät ist, wird im öffentlichen Register als „past due“ geführt, nach mehr als zwei Jahren als „delinquent“. Der Attorney General kann eine Geldbuße von höchstens ${u(Z.nyBussgeld.wert)} je Tag festsetzen. Bleibt die Meldung nach einer Aufforderung des Department of State dreißig Tage aus, wird die Gesellschaft als „suspended“ geführt und darf in New York keine Geschäfte betreiben.`,
      ],
    },
    {
      typ: "text", id: "betrug", h2: "BOI-Betrug: falsche FinCEN-Briefe erkennen",
      absaetze: [
        "Seit Beginn der Meldepflicht verschicken Betrüger Briefe und E-Mails im Namen von FinCEN. Sie drohen mit Strafen und verlangen eine Gebühr für die Meldung, oft über einen Link oder einen QR-Code. FinCEN warnt auf seiner Seite ausdrücklich davor. Für eine in den USA gegründete Gesellschaft ist jede Aufforderung zur BOI-Meldung inzwischen schon deshalb falsch, weil sie gar nicht mehr meldet.",
      ],
      punkte: [
        "FinCEN erhebt für den BOI Report keine Gebühr und verschickt keine Zahlungsaufforderungen.",
        "Ein „Form 4022“ oder „Form 5102“ gibt es bei FinCEN nicht; solche Schreiben sind Betrug.",
        "Eine Behörde namens „US Business Regulations Dept.“ gibt es nicht.",
        "FinCEN meldet sich zu Strafen nie zuerst per E-Mail oder Telefon und verlangt keine Zahlung per Telefon, Post oder Website.",
        "Links und QR-Codes in verdächtigen Schreiben bleiben ungeöffnet; die Echtheit klären Sie über das Kontaktformular auf fincen.gov.",
        "Betrug im Namen von FinCEN melden Sie dem Office of Inspector General des US-Finanzministeriums und der Federal Trade Commission (FTC).",
      ],
    },
    {
      typ: "tabelle", id: "was-bleibt", h2: "Was für Ihre US-LLC trotzdem bleibt",
      lead: "Der Wegfall des BOI Report betrifft nur die Meldung an FinCEN. Diese Pflichten einer US-LLC mit Eigentümer im Ausland bestehen weiter.",
      kopf: ["Pflicht", "Wer sie verlangt", "Wann"],
      zeilen: [
        ["Form 5472 mit Form 1120 (LLC mit einem ausländischen Eigentümer)", "IRS, die US-Steuerbehörde", "jedes Jahr, sobald es Vorgänge zwischen LLC und Eigentümer gibt"],
        ["Jahresbericht oder Jahressteuer", "der Bundesstaat der Gründung", "jedes Jahr, Termin je nach Staat"],
        ["Registered Agent mit Anschrift im Staat", "der Bundesstaat der Gründung", "laufend"],
        ["Meldung der Beteiligung (in Deutschland nach § 138 AO)", "das Finanzamt im Wohnsitzland", "mit der Steuererklärung"],
        ["Angaben zu den wirtschaftlich Berechtigten", "das jeweilige Institut bei der Kontoeröffnung (31 CFR 1010.230)", "bei der Kontoeröffnung"],
      ],
      fuss: [`Der BOI Report und die Angaben beim Institut sind zwei verschiedene Pflichten: Die Regel, nach der Institute die wirtschaftlich Berechtigten ihrer Kunden erfassen (Customer Due Diligence), gilt weiter. FinCEN hat am ${CDD_VORSCHLAG} Änderungen an dieser Regel vorgeschlagen; sie sind noch nicht in Kraft. Einzelheiten zu Form 5472 und den Fristen stehen auf der Seite zu den US-Pflichten.`],
    },
    {
      typ: "text", id: "strafen", h2: "Strafen beim BOI Report: wen sie noch treffen",
      absaetze: [
        "Die Strafen des Corporate Transparency Act gelten weiter, betreffen aber nur noch die Meldung meldepflichtiger ausländischer Gesellschaften. Haften können die Gesellschaft selbst, jede Person, die einen Verstoß verursacht, und die leitenden Führungskräfte der Gesellschaft, auch wenn diese US-Personen sind (31 CFR 1010.380(g)). In den USA gegründete Gesellschaften sind von der Meldung befreit; für sie gibt es keine Meldung, die verspätet sein könnte. Strafbar ist nur, wer vorsätzlich falsche Angaben macht oder vorsätzlich nicht vollständig meldet (31 U.S.C. § 5336(h)).",
        `Das Gesetz nennt eine Zivilstrafe von höchstens ${u(Z.strafeGesetz.wert)} je Tag, solange der Verstoß andauert. Angepasst an die Teuerung sind es für Strafen, die ab dem ${dz(Z.strafeAb.wert)} festgesetzt werden, höchstens ${u(Z.strafeTag.wert)} je Tag (31 CFR 1010.821). Strafrechtlich drohen höchstens ${u(Z.strafeGeld.wert)} Geldstrafe, höchstens zwei Jahre Freiheitsstrafe oder beides. Wer eine fehlerhafte Meldung freiwillig, umgehend und spätestens neunzig Tage nach ihrer Abgabe berichtigt, bleibt nach dem Gesetz straffrei, außer er wollte die Meldepflicht umgehen und kannte den Fehler. Die Regel verlangt die Berichtigung zudem binnen dreißig Kalendertagen, nachdem der Fehler bekannt wird.`,
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        GRUENDUNG.satz,
        "Eine solche LLC gibt keinen BOI Report ab. Ihr Pflichtenkalender nennt die Meldungen, die bleiben, etwa Form 5472 und den Jahresbericht beim Bundesstaat.",
      ],
      punkte: [
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        "Zweigniederlassung einer GmbH oder AG: Deren Registrierung und BOI-Meldung sind nicht Teil des Mandats.",
        `${TEIL.bedingung}: ${satz("S3", "de")}`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Bekommen Sie ein Schreiben zu einer BOI-Meldung, vergleichen Sie es zuerst mit den Angaben auf fincen.gov/boi. Für eine in den USA gegründete LLC ist eine solche Aufforderung falsch: Senden Sie keine Daten und kein Geld.",
        "Ob eine ausländische Gesellschaft unter eine Ausnahme fällt, hängt an Einzelheiten der Regel. Diese Frage gehört vor der Registrierung zu einem US-Anwalt.",
        "FinCEN hat seine Hinweisseiten noch nicht vollständig an die Regeln von 2025 und 2026 angepasst; maßgeblich ist die endgültige Regel im Federal Register. Stand der Regeln: Dezember 2026. Regeln und Gebühren können sich ändern. Diese Seite erklärt die Grundlagen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung.",
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
        satz("S8", "de"),
      ],
    },
  ],
  fragen: [
    { f: "Muss meine Wyoming-LLC einen BOI Report abgeben?", a: `Nein. Eine LLC, die in Wyoming gegründet wurde, ist eine in den USA gegründete Gesellschaft. Sie ist seit dem ${IFR} von der Meldung an FinCEN befreit, seit dem ${IN_KRAFT} dauerhaft. Das gilt auch, wenn sie sich in einem anderen Bundesstaat als „foreign LLC“ registriert: „Foreign“ heißt dort „außerhalb dieses Staats gegründet“, bei Ihrer LLC also in einem anderen Bundesstaat. Für eine LLC aus Delaware oder Florida gilt dasselbe.` },
    { f: "Bis wann muss eine ausländische Gesellschaft ihren BOI Report einreichen?", a: `Binnen dreißig Kalendertagen, nachdem sie die Bestätigung ihrer Registrierung in einem Bundesstaat erhalten hat oder der Bundesstaat die Registrierung erstmals öffentlich bekannt gemacht hat; es zählt der frühere Tag. Für Registrierungen vor dem ${IFR} galt der ${ALT_FRIST}. Ändert sich eine Angabe, meldet die Gesellschaft das binnen dreißig Kalendertagen nach.` },
    { f: "Was kostet der BOI Report bei FinCEN?", a: "FinCEN erhebt für die Meldung keine Gebühr und verschickt keine Zahlungsaufforderungen. Briefe oder E-Mails, die im Namen von FinCEN eine Gebühr, eine Strafe oder eine Zahlung über einen Link verlangen, sind Betrug. Ein „Form 4022“ oder „Form 5102“ gibt es bei FinCEN nicht." },
    { f: "Ich habe für meine LLC schon gemeldet oder nie. Muss ich jetzt etwas tun?", a: `Nein. Für eine in den USA gegründete LLC besteht seit dem ${IFR} keine Meldepflicht mehr. Eine frühere Meldung müssen Sie weder zurückziehen noch aktualisieren, eine fehlende nicht nachholen. FinCEN plant nach eigenen Angaben, Daten zu löschen, die von US-Personen stammen. Haben Sie als Nicht-US-Person eine FinCEN ID, tragen Sie Änderungen daran weiterhin binnen dreißig Kalendertagen nach.` },
    { f: "Gilt die Befreiung auch, wenn alle Eigentümer der LLC in Deutschland leben?", a: "Ja. Maßgeblich ist, wo die Gesellschaft gegründet wurde, nicht wo ihre Eigentümer leben. Eine LLC aus einem US-Bundesstaat ist befreit, auch wenn ihr einziger Gesellschafter in Deutschland, Österreich oder der Schweiz wohnt. Andere Pflichten bleiben, etwa Form 5472 mit Form 1120 an die IRS und der Jahresbericht beim Bundesstaat." },
    { f: "Was gilt für eine GmbH mit US-Tochter oder mit Zweigniederlassung?", a: "Die US-Tochter, etwa eine LLC oder Inc., ist eine US-Gesellschaft und meldet nicht. Registriert sich dagegen die GmbH selbst in einem Bundesstaat, etwa für eine Zweigniederlassung, ist sie meldepflichtig. Sie meldet binnen dreißig Kalendertagen alle wirtschaftlich Berechtigten, die keine US-Personen sind. Eine Ausnahme kann greifen, etwa als „large operating company“, bei einer neuen Zweigniederlassung aber meist noch nicht." },
    { f: "Was verlangt New York von ausländischen LLCs?", a: `Seit dem ${NY_AB} melden LLCs, die nach dem Recht eines anderen Landes gegründet und in New York zugelassen sind, jährlich ihre wirtschaftlich Berechtigten an das Department of State, für ${u(Z.nyGebuehr.wert)} je Meldung. LLCs mit Zulassung vor 2026 melden erstmals bis ${NY_ALT}, alle anderen binnen dreißig Tagen ab dem Antrag. LLCs aus US-Bundesstaaten, eine AG und eine als Corporation zugelassene GmbH erfasst die Regel nicht.` },
    { f: "Ist der BOI Report dasselbe wie die Angaben zu wirtschaftlich Berechtigten bei der Bank?", a: `Nein. Der BOI Report geht an die Behörde FinCEN und entfällt für US-Gesellschaften. Davon getrennt erfasst ein US-Institut bei der Kontoeröffnung die wirtschaftlich Berechtigten einer Gesellschaft nach der Customer-Due-Diligence-Regel (31 CFR 1010.230): jede Person mit mindestens ${ANTEIL} und eine Person mit maßgeblicher Kontrolle. Diese Pflicht des Instituts gilt weiter.` },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/tochter-oder-zweigniederlassung", "/business/wissen/llc-gruenden", "/business/us-pflichten", "/business/wissen/us-llc-fristen"],
  quellen: [
    QUELLEN.boi,
    QUELLEN.regel,
    QUELLEN.presse,
    QUELLEN.fragen,
    QUELLEN.cfr,
    QUELLEN.ifr,
    QUELLEN.faq,
    QUELLEN.strafe,
    QUELLEN.gesetz,
    QUELLEN.usPerson,
    QUELLEN.betrug,
    QUELLEN.ny,
    QW.cdd,
    QUELLEN.cddVorschlag,
    QW.i5472,
    QW.ao138,
  ],
};
