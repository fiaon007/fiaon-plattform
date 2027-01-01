// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: W-8BEN-E AUSFÜLLEN (25.11.2026, E-530, FG · 61)
//
// Hauptsuchwort „W-8BEN-E ausfüllen“ (Titel vorn, H1, erster Satz des Leads, eine H2); daneben „w-8ben-e ausfüllhilfe
// deutsch“, „w8ben formular deutsch“, „w-9 formular wer muss“ (Recherche E-530 recherche/themen.md, Thema 5).
// Abgrenzung: Die Seite /business/wissen/amazon-stripe-paypal-llc nennt die Formulare nur für Plattformen; diese Seite
// erklärt das Formular selbst, Zeile für Zeile, mit dem Werkzeug „w8-w9-formular“ (Formular-Finder) an zweiter Stelle.
//
// Am 25.11.2026 an den amtlichen Texten geprüft (heruntergeladen und gelesen; Einzelheiten im Kopf des Werkzeugs):
// · IRS Instructions for Form W-8BEN-E (Revised 10/2021; Seite aktualisiert 30.04.2026) und Form W-8BEN-E (Rev. 10-2021):
//   Zweck (Kapitel 3 und 4), 30 % auf FDAP aus US-Quellen, wer abgibt und wer nicht, nicht an die IRS, vor der Zahlung,
//   je Zahlendem ein Formular, Gültigkeit bis Ende des dritten folgenden Kalenderjahres (Beispiel 30.09.2014 → 31.12.2017),
//   unter Bedingungen unbegrenzt, Änderung binnen 30 Tagen, Zeilen 1–10, 14a, 14b (LOB, Testbeschreibungen), 15 (u. a.
//   Beispiel USA–Deutschland Art. 10(3)), Teil XXV (Zeile 39, „less than 50%“), Teil XXVI (40a–40c), XXIX, XXX
//   (Befugnis, Vollmacht mit Form 2848, elektronische Unterschrift, eingetippter Name genügt nicht, MM-DD-YYYY).
// · About Form W-8BEN-E (aktualisiert 25.10.2026): Fassung 10/2021 ist die aktuelle, „Recent developments: None“.
// · IRS Instructions for Form W-8BEN und Form W-8BEN (Rev. 10/2021): eine Seite, Teile I–III; Personen; US-Bürger → W-9.
// · Form W-9 (Rev. March 2024): ausländischer Inhaber einer disregarded entity → W-8; Zeile 3a/3b; LLC → EIN der LLC.
// · IRS Tax Treaty Tables (aktualisiert 23.02.2026), Table 1 (Rev. May 2023), Table 4 (LOB: DE Art. 28, AT 16, CH 22).
// · Abkommenstexte (irs.gov/pub/irs-trty): Art. 7, Art. 10(2)(a), Österreich Art. 12(2). BMF-Bekanntmachung 2008 (DE).
// · IRS Publication 515 (2026): Ort der Leistung bestimmt die Quelle; FDAP umfasst keine Gewinne aus dem Verkauf von Sachen.
// · 26 CFR § 301.7701-2(b)(8), § 301.7701-3(b) (eCFR): AG stets Corporation; GmbH/UG ohne Wahl association; US-LLC.
// · IRS „Fake Form W-8BEN used in IRS tax scams“ (aktualisiert 28.06.2026): Passnummer, PIN, Passwörter; phishing@irs.gov.
// · Nachprüfung 25.11.2026 (Befunde der Prüfer): 26 CFR § 1.894-1(d)(1) (Abkommenssatz beim Inhaber einer LLC nur bei
//   Transparenz auch in seinem Staat), § 1.1472-1(c)(1)(iv)(A)(4) und (B)(1) (Lizenzen aus aktivem Geschäft, Dividenden
//   verbundener Gesellschaften nicht passiv), Formular W-8BEN-E Teil XVIII (nur Holding-, Treasury- und
//   Finanzierungsgesellschaften), Wortlaut der Zeilen 1–15 und elf Kästchen in 14b, iw8bene zu Personengesellschaften
//   (Kapitel-4-Status, participating payee § 6050W) und zu Zeile 9b/9c, IRS-Tabelle 1 Fußnoten jj und ss, Film & TV.
// NICHT übernommen: welche nationale Steuernummer genau in Zeile 6a/9b gehört (keine amtliche US-Quelle), Häufigkeiten
// („die meisten Firmen …“), Gültigkeit von W-8IMY, W-8ECI und Form 8233, Bearbeitungszeiten.
// Wortwand: „0 %“ steht nirgends (Wortregel) — der Satz 0 heißt „befreit“; Fristen als Zahlwort; kein Steuerversprechen;
// „mit Ihrem Steuerberater abstimmen“; Österreich und Schweiz nie neben Konto, Karte oder Finanzierung; „unterzeichnen“.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";
import { QUELLEN_WISSEN as QW } from "../fakten";
import { SCHRITTE_KOPF, SECHS_SCHRITTE } from "../../fiaon-global-saetze";
import { W8_ZAHLEN as Z } from "../werkzeuge/w8-w9-formular";
import { prozentText } from "../werkzeuge/kern";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;
/** „Ihr Teil“ und „Bedingung“ sowie die Schritte 1 und 2 der festen Erzählung (Leitfaden 2.1, 2.2). */
const TEIL = SCHRITTE_KOPF.de.teile;
const GRUENDUNG = SECHS_SCHRITTE.de.find((x) => x.nr === 1)!;
const UNTERLAGEN = SECHS_SCHRITTE.de.find((x) => x.nr === 2)!;
/** Wer Steuerfragen klärt — dieselbe Fassung wie auf den Länderseiten. */
const STEUERFRAGEN = "Steuerfragen klären Steuerberater aus unserem Partnernetz, jeweils mit eigener Zulassung";

/** Sätze aus der IRS-Tabelle 1 (über das Werkzeug, eine Quelle): Satz 0 heißt „befreit“. */
const p = (n: number) => prozentText(n, "de");
const satzText = (n: number) => (n === 0 ? "befreit" : p(n));

/** Quellen dieses Beitrags, selbst abgerufen am 25.11.2026 (dieselben Adressen wie das Werkzeug, dazu weitere). */
const QUELLEN: Record<string, GlobalQuelle> = {
  w8bene: { titel: "IRS — Instructions for Form W-8BEN-E (Fassung 10/2021)", url: "https://www.irs.gov/instructions/iw8bene" },
  fw8bene: { titel: "IRS — Formular W-8BEN-E (Fassung 10/2021)", url: "https://www.irs.gov/pub/irs-pdf/fw8bene.pdf" },
  aboutW8bene: { titel: "IRS — About Form W-8BEN-E: aktuelle Fassung", url: "https://www.irs.gov/forms-pubs/about-form-w-8-ben-e" },
  w8ben: { titel: "IRS — Instructions for Form W-8BEN (Fassung 10/2021)", url: "https://www.irs.gov/instructions/iw8ben" },
  fw8ben: { titel: "IRS — Formular W-8BEN (Fassung 10/2021)", url: "https://www.irs.gov/pub/irs-pdf/fw8ben.pdf" },
  w9: { titel: "IRS — Formular W-9 (Fassung März 2024) mit Anleitung", url: "https://www.irs.gov/pub/irs-pdf/fw9.pdf" },
  w9anfrage: { titel: "IRS — Instructions for the Requester of Form W-9 (Fassung 03/2024)", url: "https://www.irs.gov/instructions/iw9" },
  tabellen: { titel: "IRS — Tax Treaty Tables (Seite aktualisiert am 23.02.2026)", url: "https://www.irs.gov/individuals/international-taxpayers/tax-treaty-tables" },
  tabelle1: { titel: "IRS — Tax Treaty Table 1: Steuersätze auf Einkünfte außer Vergütungen für persönliche Leistungen (Fassung Mai 2023)", url: "https://www.irs.gov/pub/irs-lbi/tax-treaty-table-1.pdf" },
  tabelle4: { titel: "IRS — Tax Treaty Table 4: Limitation on Benefits", url: "https://www.irs.gov/pub/irs-lbi/Tax_Treaty_Table_4.pdf" },
  p515: { titel: "IRS — Publication 515 (2026): Quellensteuer bei ausländischen Personen und Gesellschaften", url: "https://www.irs.gov/publications/p515" },
  cfr2: { titel: "26 CFR § 301.7701-2 — Rechtsträger und ihre Einordnung (eCFR)", url: "https://www.ecfr.gov/current/title-26/section-301.7701-2" },
  cfr3: { titel: "26 CFR § 301.7701-3 — Einordnung bestimmter Rechtsträger, Grundeinstellung (eCFR)", url: "https://www.ecfr.gov/current/title-26/section-301.7701-3" },
  cfr894: { titel: "26 CFR § 1.894-1 — Einkünfte unter einem Abkommen, Abs. (d): transparente Rechtsträger (eCFR)", url: "https://www.ecfr.gov/current/title-26/section-1.894-1" },
  cfr1472: { titel: "26 CFR § 1.1472-1 — Quellensteuer bei NFFE, Begriff der passiven Einkünfte (eCFR)", url: "https://www.ecfr.gov/current/title-26/section-1.1472-1" },
  dbaDe: { titel: "Abkommen USA–Deutschland von 1989, Text bei der IRS", url: "https://www.irs.gov/pub/irs-trty/germany.pdf" },
  dbaAt: { titel: "Abkommen USA–Österreich, Text bei der IRS", url: "https://www.irs.gov/pub/irs-trty/austria.pdf" },
  dbaCh: { titel: "Abkommen USA–Schweiz, Text bei der IRS", url: "https://www.irs.gov/pub/irs-trty/swiss.pdf" },
  betrug: { titel: "IRS — Fake Form W-8BEN used in IRS tax scams", url: "https://www.irs.gov/privacy-disclosure/fake-form-w-8ben-used-in-irs-tax-scams" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/w-8ben-e-formular",
  art: "wissen",
  seo: {
    titel: "W-8BEN-E ausfüllen: Ausfüllhilfe auf Deutsch — FIAON Global",
    beschreibung: "W-8BEN-E ausfüllen: jede wichtige Zeile erklärt, Quellensteuer laut Abkommen für DE, AT, CH und ein Formular-Finder für W-8BEN, W-8BEN-E oder W-9.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 61",
  auge: "Wissen · US-Steuerformulare",
  h1: "W-8BEN-E ausfüllen.",
  h1b: "Zeile für Zeile, mit Formular-Finder.",
  lead: "W-8BEN-E ausfüllen: Das verlangt ein US-Kunde, ein Zahlungsdienst oder ein Finanzinstitut von einer Gesellschaft aus Deutschland, Österreich oder der Schweiz, sobald er nach ihrem steuerlichen Status fragt. Das Formular belegt, dass die Gesellschaft keine US-Person ist, und macht den ermäßigten Satz laut Doppelbesteuerungsabkommen geltend. Diese Seite erklärt jede wichtige Zeile nach der amtlichen Anleitung der IRS. Der Formular-Finder zeigt, ob in Ihrem Fall W-8BEN, W-8BEN-E oder W-9 gilt.",
  ziffern: [
    { wert: p(Z.gesetzlich.wert), label: "US-Quellensteuer auf bestimmte Einkünfte aus US-Quellen (FDAP), wenn kein gültiges Formular vorliegt" },
    { wert: p(Z.dividendeDe.wert), label: "Satz auf Dividenden laut Abkommen mit Deutschland, Österreich und der Schweiz (IRS-Tabelle 1)" },
    { wert: String(Z.gueltigJahre.wert), label: "Kalenderjahre nach dem Jahr der Unterschrift bleibt das Formular in der Regel gültig" },
  ],
  blick: [
    ["Wer es abgibt", "Gesellschaften außerhalb der USA, etwa GmbH, UG oder AG, die Zahlungen aus den USA erhalten"],
    ["Andere Formulare", "Personen: W-8BEN · Personengesellschaften: W-8IMY · US-Personen und viele US-LLCs: W-9"],
    ["Empfänger", "Der Zahlende (withholding agent), nie die IRS"],
    ["Ohne Formular", `${p(Z.gesetzlich.wert)} auf bestimmte Einkünfte aus US-Quellen, je nach Zahlung stattdessen ${p(Z.backup.wert)} Backup Withholding`],
    ["Gültigkeit", "Bis zum Ende des dritten Kalenderjahres nach der Unterschrift"],
    ["Fassung", "Formular und Anleitung 10/2021, laut IRS die aktuelle Fassung (Stand 25.11.2026)"],
  ],
  kurz: "Das Formular W-8BEN-E füllt eine Gesellschaft außerhalb der USA aus, wenn ein US-Zahlender nach ihrem Status fragt. In Teil I stehen Name, Gründungsstaat, die Einordnung als Corporation und der FATCA-Status, etwa Active NFFE. Teil III macht das Abkommen geltend: Ansässigkeitsstaat und ein Test der Schranke (Limitation on Benefits). Unterzeichnet wird in Teil XXX, das Datum im Format MM-DD-YYYY. Das Formular geht an den Zahlenden, nicht an die IRS, und gilt bis zum Ende des dritten folgenden Kalenderjahres.",
  bloecke: [
    {
      typ: "text", id: "was-ist", h2: "Was das Formular W-8BEN-E ist",
      absaetze: [
        "Das Formular W-8BEN-E heißt amtlich „Certificate of Status of Beneficial Owner for United States Tax Withholding and Reporting (Entities)“. Ausländische Gesellschaften belegen damit ihren Status für zwei Regelwerke des US-Steuerrechts: Kapitel 3 regelt die Quellensteuer auf Einkünfte aus US-Quellen, Kapitel 4 (FATCA) die Dokumentation und Meldung von Zahlungen und Finanzkonten. Formular und Anleitung liegen in der Fassung 10/2021 vor; laut IRS ist das die aktuelle Fassung.",
        `Auf bestimmte Einkünfte aus US-Quellen zahlen ausländische Personen ${p(Z.gesetzlich.wert)} US-Steuer auf den Bruttobetrag. Die Anleitung nennt Zinsen, Dividenden, Mieten, Lizenzgebühren, Vergütungen für Leistungen und andere regelmäßige Einkünfte (FDAP). Die Steuer behält der Zahlende ein, im Formular withholding agent genannt. Mit einem gültigen W-8BEN-E darf er Ihre Gesellschaft als ausländischen wirtschaftlich Berechtigten (beneficial owner) behandeln und den niedrigeren Satz eines Abkommens anwenden. Fehlt das Formular, kann er ${p(Z.gesetzlich.wert)} einbehalten oder Backup Withholding von ${p(Z.backup.wert)} anwenden.`,
        "Das Formular soll vorliegen, bevor die Zahlung erfolgt. US-Kunden können es deshalb schon mit dem ersten Auftrag verlangen, auch für Leistungen, die Ihre Gesellschaft vollständig im Ausland erbringt. Für Honorare zählt der Ort der Leistung, nicht der Sitz des Zahlenden: Leistungen außerhalb der USA sind keine Einkünfte aus US-Quellen (IRS Publication 515). Das Formular belegt dann vor allem, dass keine US-Person die Zahlung erhält.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "W-8BEN, W-8BEN-E oder W-9: der Formular-Finder",
      lead: "Wählen Sie, wer die Zahlung erhält, wo Sie steuerlich ansässig sind und wofür Sie die Zahlung erhalten. Der Finder zeigt das Formular, die wichtigsten Zeilen für Ihren Fall, den Satz laut IRS-Tabelle und das Ablaufdatum als Kalendereintrag. Das Ergebnis ist eine Orientierung; den Einzelfall stimmen Sie mit Ihrem Steuerberater ab.",
      rechner: "w8-w9-formular",
      name: "Formular-Finder W-8BEN, W-8BEN-E und W-9",
      beschreibung: "Zeigt nach wenigen Angaben, ob W-8BEN, W-8BEN-E, W-8IMY oder W-9 gilt, mit Ausfüllhilfe Zeile für Zeile, Satz laut IRS-Abkommenstabelle und Ablaufdatum.",
    },
    {
      typ: "tabelle", id: "welches-formular", h2: "W-8BEN, W-8BEN-E, W-8IMY oder W-9: wer welches Formular abgibt",
      lead: "Maßgeblich ist, wer die Zahlung wirtschaftlich erhält und wie das US-Steuerrecht ihn einordnet. Das Recht Ihres Landes spielt dafür keine Rolle.",
      kopf: ["Empfänger der Zahlung", "Formular", "Wer unterzeichnet"],
      zeilen: [
        ["Person mit Wohnsitz in Deutschland, Österreich oder der Schweiz, auch als Einzelunternehmer", "W-8BEN", "Sie selbst"],
        ["GmbH, UG oder AG", "W-8BEN-E", "eine vertretungsberechtigte Person der Gesellschaft"],
        ["Personengesellschaft (GbR, OHG, OG, KG)", "in der Regel W-8IMY, dazu W-8BEN oder W-8BEN-E jedes Gesellschafters", "die Gesellschaft und jeder Gesellschafter"],
        ["US-LLC mit einem Gesellschafter, ohne Wahl", "W-8BEN oder W-8BEN-E des Inhabers", "der Inhaber, nicht die LLC"],
        ["US-LLC mit mehreren Gesellschaftern oder als Corporation besteuert", "W-9", "die LLC selbst"],
        ["US-Bürger, Inhaber einer Green Card oder wer den Substantial Presence Test erfüllt", "W-9", "Sie selbst, auch mit Wohnsitz im Ausland"],
        ["Einkünfte aus einem US-Geschäft", "W-8ECI; für Unternehmensgewinne ohne US-Betriebsstätte laut Abkommen W-8BEN-E mit Zeile 15; bei persönlichen Leistungen in den USA Form 8233 oder W-4", "der Empfänger"],
      ],
      fuss: [
        "Quellen: Anleitungen der IRS zu W-8BEN-E und W-8BEN (Fassung 10/2021), Formular W-9 (Fassung 03/2024), 26 CFR § 301.7701-2 und -3. Ausnahmen laut IRS: Eine Personengesellschaft, die in ihrem Staat selbst als ansässig steuerpflichtig ist (hybrider Rechtsträger), gibt für ein Abkommen ein W-8BEN-E ab. Ein W-8BEN-E kann eine Personengesellschaft auch nutzen, um nur ihren FATCA-Status gegenüber einem Finanzinstitut zu belegen oder sich gegenüber einem Zahlungsdienst als Zahlungsempfänger auszuweisen (participating payee, § 6050W).",
      ],
    },
    {
      typ: "tabelle", id: "zeilen", h2: "W-8BEN-E ausfüllen: die wichtigsten Zeilen",
      lead: "Das Beispiel ist eine GmbH aus Deutschland ohne Betriebsstätte in den USA, deren Einkünfte überwiegend nicht passiv sind; ein US-Kunde zahlt ihr Lizenzgebühren für selbst entwickelte Software, die sie mit eigenen Mitarbeitern vertreibt. Die erste Spalte nennt die Zeile mit ihrem Wortlaut im englischen Formular. Das Formular hat dreißig Teile. In diesem Beispiel füllt die GmbH vier davon aus: Teil I, Teil III, ihren Status in Teil XXV und die Unterschrift in Teil XXX.",
      kopf: ["Zeile (Wortlaut im Formular)", "Was hineingehört", "Worauf Sie achten"],
      zeilen: [
        ["1 Name of organization that is the beneficial owner", "Name der Gesellschaft wie im Register, etwa „Muster GmbH“", "Gehört Ihrer GmbH eine US-LLC allein, steht hier die GmbH, nicht die LLC"],
        ["2 Country of incorporation or organization", "„Germany“, „Austria“ oder „Switzerland“", "Der Staat, nach dessen Recht die Gesellschaft gegründet ist"],
        ["3 Name of disregarded entity receiving the payment", "in der Regel leer", "Nur mit eigener GIIN der LLC; sonst den Namen der LLC in Zeile 10"],
        ["4 Chapter 3 Status (entity type)", "„Corporation“", "Einordnung nach US-Steuerrecht: GmbH und UG ohne Wahl als Körperschaft, die AG immer"],
        ["5 Chapter 4 Status (FATCA status)", "„Active NFFE“", "Sind mindestens die Hälfte der Einkünfte oder des Vermögens passiv: „Passive NFFE“ und Teil XXVI"],
        ["6 Permanent residence address", "Sitz der Gesellschaft", "Kein Postfach, keine c/o-Anschrift, außer der eingetragenen Anschrift"],
        ["8 U.S. taxpayer identification number (TIN)", "EIN, falls vorhanden", "Für den Satz laut Abkommen Pflicht nur ohne Steuernummer in Zeile 9b"],
        ["9b Foreign TIN", "Steuernummer der Gesellschaft im Sitzstaat", "Für den Satz laut Abkommen nötig, wenn Zeile 8 leer bleibt; nie die Nummer eines Gesellschafters"],
        ["10 Reference number(s)", "freiwillig", "Hier steht der Name einer US-LLC, auf deren Namen die Zahlung geht"],
        ["14a The beneficial owner is a resident of …", "„Germany“", "Nur ausfüllen, wenn Sie einen Satz laut Abkommen geltend machen"],
        ["14b … limitation on benefits", "ein Test angekreuzt", `Meist der active trade or business test oder der ownership and base erosion test; Art. ${Z.lobDe.wert} (Deutschland), Art. ${Z.lobAt.wert} (Österreich), Art. ${Z.lobCh.wert} (Schweiz)`],
        ["15 Special rates and conditions", "im Beispiel leer", "Nötig etwa für Dividenden mit Beteiligungssatz oder Unternehmensgewinne ohne Betriebsstätte"],
        ["Teil XXV Active NFFE", "Zeile 39 angekreuzt", `Weniger als ${p(Z.passivGrenze.wert)} passive Einkünfte im Vorjahr und weniger als ${p(Z.passivGrenze.wert)} passives Vermögen`],
        ["Teil XXX Certification", "Unterschrift, Name, Datum", "Datum im Format MM-DD-YYYY; das Kästchen zur Befugnis ankreuzen"],
      ],
      fuss: [
        "Quelle: IRS, Instructions for Form W-8BEN-E (Fassung 10/2021) und Formular W-8BEN-E (Fassung 10-2021). Zeile 7 (Mailing address) füllen Sie nur aus, wenn die Postanschrift abweicht; Zeile 9a (GIIN) betrifft nur Finanzinstitute und bestimmte direkt meldende Gesellschaften. Zeile 9c (Check if FTIN not legally required) betrifft Gesellschaften, die ein Finanzkonto bei der US-Stelle eines Finanzinstituts belegen und nach dem Recht ihres Staats keine Steuernummer haben müssen.",
      ],
    },
    {
      typ: "text", id: "teil-drei", h2: "Teil III: Satz laut Abkommen, Schranke und Zeile 15",
      absaetze: [
        `Teil III brauchen Sie nur, wenn Ihre Gesellschaft für eine Zahlung einen niedrigeren Satz als ${p(Z.gesetzlich.wert)} geltend macht. In Zeile 14a nennen Sie den Staat, in dem die Gesellschaft für das Abkommen ansässig ist, und kreuzen das Kästchen an. Mit dem Kästchen in Zeile 14b bestätigen Sie zweierlei: Ihre Gesellschaft bezieht die Einkünfte selbst, und sie erfüllt die Schranke des Abkommens (Limitation on Benefits, kurz LOB).`,
        `Die Schranke soll verhindern, dass Ansässige aus Drittstaaten ein Abkommen nutzen, das nicht für sie gedacht ist. Die Abkommen mit Deutschland, Österreich und der Schweiz enthalten sie, laut IRS-Tabelle 4 in Art. ${Z.lobDe.wert}, Art. ${Z.lobAt.wert} und Art. ${Z.lobCh.wert}. Das Formular bietet in Zeile 14b elf Kästchen; angekreuzt wird der Test, den Ihre Gesellschaft erfüllt. Für eine Gesellschaft mit eigenem Geschäftsbetrieb kommen vor allem zwei in Betracht, die die IRS in ihrer Anleitung zusammenfasst. Der „active trade or business test“ verlangt in der Regel ein aktives Geschäft im Ansässigkeitsstaat, mit dem die Einkünfte zusammenhängen. Beim „ownership and base erosion test“ gehört in der Regel mehr als die Hälfte der Stimmen und des Werts der Anteile natürlichen Personen, Staaten, steuerbefreiten Einrichtungen oder börsennotierten Gesellschaften im selben Staat, und weniger als die Hälfte der Bruttoeinkünfte fließt an Personen, die diese Bedingung nicht erfüllen. Maßgeblich ist der Wortlaut des Artikels; welcher Test Ihre Gesellschaft trägt, stimmen Sie mit Ihrem Steuerberater ab.`,
        `Zeile 15 bleibt leer, wenn der Satz schon aus Zeile 14 folgt. Nötig ist sie, wenn ein Satz an Bedingungen hängt, die Zeile 14 nicht abdeckt. Die IRS nennt Dividenden mit einem Satz nach Beteiligung, Lizenzen mit verschiedenen Sätzen je Art und Unternehmensgewinne ohne Betriebsstätte in den USA. Für das Abkommen mit Deutschland zeigt die Anleitung die Befreiung von Dividenden nach Art. 10 Abs. 3: unmittelbar mindestens ${p(Z.mutterAnteilDe.wert)} der Stimmrechte während der zwölf Monate bis zum Tag, an dem der Dividendenanspruch bestimmt wird, und die Bedingungen von Art. ${Z.lobDe.wert} Abs. 2 Buchst. f Doppelbuchst. aa und bb sowie Abs. 4. Im Feld für den Satz steht dann eine Null.`,
      ],
    },
    {
      typ: "tabelle", id: "quellensteuer", h2: "Quellensteuer USA laut Abkommen: Deutschland, Österreich, Schweiz",
      lead: "Die Sätze stammen aus der amtlichen IRS-Tabelle 1 in der Fassung Mai 2023; die Seite mit den Tabellen hat die IRS zuletzt am 23.02.2026 aktualisiert. Sie gelten für Einkünfte, die keiner Betriebsstätte in den USA zuzurechnen sind.",
      kopf: ["Einkünfte", "Deutschland", "Österreich", "Schweiz"],
      zeilen: [
        ["Ohne Abkommen (gesetzlicher Satz)", p(Z.gesetzlich.wert), p(Z.gesetzlich.wert), p(Z.gesetzlich.wert)],
        ["Dividenden, allgemein (Art. 10 Abs. 2)", satzText(Z.dividendeDe.wert), satzText(Z.dividendeAt.wert), satzText(Z.dividendeCh.wert)],
        [`Dividenden an Gesellschaften mit unmittelbar mindestens ${p(Z.direktAnteilDe.wert)} der Stimmrechte`, satzText(Z.direktDe.wert), satzText(Z.direktAt.wert), satzText(Z.direktCh.wert)],
        [`Dividenden an eine Muttergesellschaft mit unmittelbar mindestens ${p(Z.mutterAnteilDe.wert)} seit zwölf Monaten`, `${satzText(Z.mutterSatzDe.wert)}, unter Bedingungen (Art. 10 Abs. 3)`, satzText(Z.direktAt.wert), satzText(Z.direktCh.wert)],
        ["Zinsen, allgemein (Art. 11 Abs. 1)", satzText(Z.zinsenDe.wert), satzText(Z.zinsenAt.wert), satzText(Z.zinsenCh.wert)],
        ["Lizenzen für Patente, Know-how, Urheberrechte und Software (Art. 12)", satzText(Z.lizenzDe.wert), satzText(Z.lizenzAt.wert), satzText(Z.lizenzCh.wert)],
        ["Lizenzen für Film und Fernsehen", satzText(Z.filmDe.wert), satzText(Z.filmAt.wert), "laut IRS-Tabelle nicht anwendbar (n/a)"],
      ],
      fuss: [
        `Quelle: IRS, Tax Treaty Table 1 (Fassung Mai 2023), Spalten 1, 6, 7 und 10 bis 12 mit den Fußnoten b, jj, oo, ss und tt. Für Dividenden von REITs und Investmentgesellschaften (RIC) gelten Sonderregeln. Für bedingte Zinsen (contingent interest), die keine portfolio interest sind, nennt die Tabelle für alle drei Länder einen Quellensteuersatz von ${p(Z.bedingteZinsen.wert)}; für Deutschland verweist dieselbe Fußnote auf den Dividendenartikel des Abkommens. Für Zinsen und Lizenzen an Empfänger in Österreich gelten ${p(Z.drittstaatAt.wert)}, wenn die Einkünfte einer Betriebsstätte in einem Drittstaat zuzurechnen sind, dort weniger als ${p(Z.drittstaatGrenzeAt.wert)} der österreichischen Steuer anfällt und sie nicht aus einer aktiven Geschäftstätigkeit dort stammen. Software zählt die Tabelle in der Regel zu den Urheberrechten.`,
        "Die Tabelle ist laut IRS keine vollständige Anleitung zu allen Voraussetzungen; maßgeblich sind das Abkommen und seine Erläuterungen. Der Satz betrifft nur den Einbehalt in den USA, nicht die Steuer in Ihrem Land.",
      ],
    },
    {
      typ: "text", id: "fatca", h2: "Kapitel 4: Active NFFE oder Passive NFFE",
      absaetze: [
        "In Zeile 5 nennt Ihre Gesellschaft ihren Status nach Kapitel 4 (FATCA). Eine Gesellschaft, die kein Finanzinstitut ist, heißt im Formular NFFE (non-financial foreign entity). Für sie gibt es vor allem zwei Möglichkeiten: Active NFFE oder Passive NFFE. Einen Status braucht Ihre Gesellschaft, wenn sie eine Zahlung erhält, die unter Kapitel 4 fällt, oder wenn ein Finanzinstitut ein Finanzkonto der Gesellschaft dokumentiert.",
        `Active NFFE ist eine Gesellschaft, deren Bruttoeinkünfte im Vorjahr zu weniger als ${p(Z.passivGrenze.wert)} passiv waren und deren Vermögen zu weniger als ${p(Z.passivGrenze.wert)} passive Einkünfte erzielt; das Vermögen wird als gewichteter Durchschnitt vierteljährlich gemessen. Passiv sind etwa Dividenden, Zinsen, Mieten und Lizenzgebühren. Mieten und Lizenzgebühren aus einer aktiven Geschäftstätigkeit, die zumindest teilweise eigene Mitarbeiter betreiben, zählen nicht dazu (Treas. Reg. § 1.1472-1(c)(1)(iv)(A)(4)); ebenso Zinsen und Dividenden von verbundenen Gesellschaften, soweit sie aus deren nicht passiven Einkünften stammen (§ 1.1472-1(c)(1)(iv)(B)(1)). Eine Gesellschaft, die diese Grenzen einhält, kreuzt in Teil XXV die Zeile 39 an.`,
        "Passive NFFE ist eine Gesellschaft, die keinen anderen Status belegt, etwa weil ihre Einkünfte überwiegend aus Zinsen, Mieten oder Streubesitz-Beteiligungen stammen. Sie kreuzt in Teil XXVI die Zeile 40a an, dazu 40b, wenn sie keine wesentlichen US-Eigentümer hat (substantial U.S. owners), oder 40c mit Name, Anschrift und Steuernummer jedes US-Eigentümers in Teil XXIX. Daneben kennt das Formular weitere Status, etwa für neu gegründete Gesellschaften, die noch kein Geschäft betreiben (Teil XIX), oder für Holding-, Treasury- und Finanzierungsgesellschaften eines Konzerns ohne Finanzgeschäft (Teil XVIII); jeder verlangt eigene Voraussetzungen.",
      ],
    },
    {
      typ: "text", id: "us-llc", h2: "W-8BEN-E und W-9 bei der eigenen US-LLC",
      absaetze: [
        "Bei einer eigenen US-LLC hängt das Formular davon ab, wie das US-Steuerrecht die LLC einordnet. Ohne Wahl ist eine LLC mit einem Gesellschafter steuerlich transparent (disregarded entity), eine LLC mit mehreren Gesellschaftern eine Partnership (26 CFR § 301.7701-3). Mit Form 8832 kann die LLC wählen, als Corporation besteuert zu werden.",
        "Gehört die LLC allein Ihnen oder Ihrer GmbH, gibt nicht die LLC ein Formular ab, sondern ihr Inhaber: Sie als Person ein W-8BEN, Ihre GmbH ein W-8BEN-E. In Zeile 1 steht Ihr Name oder der Ihrer GmbH, nie der Name der LLC. Lautet die Zahlung auf die LLC, nennen Sie deren Namen als Referenz, im W-8BEN in Zeile 7 und im W-8BEN-E in Zeile 10. Das Formular W-9 hält fest, dass ein ausländischer Inhaber ein W-8 abgibt, auch wenn er eine US-Steuernummer hat; ist der Inhaber selbst US-Bürger oder Inhaber einer Green Card, gibt er ein W-9 mit seinem Namen ab. Den Satz laut Abkommen erhält der Inhaber für Zahlungen an die LLC nur, wenn auch sein Ansässigkeitsstaat die LLC steuerlich als transparent behandelt (Treas. Reg. § 1.894-1(d)). Ordnet dieser Staat die LLC als Kapitalgesellschaft ein, gilt der Satz laut Abkommen für diese Zahlungen nicht; die Einordnung stimmen Sie mit Ihrem Steuerberater ab.",
        "Eine LLC mit mehreren Gesellschaftern oder eine LLC, die als Corporation besteuert wird, ist selbst eine US-Person. Sie gibt ein W-9 mit ihrer EIN ab und kreuzt in Zeile 3a „LLC“ mit dem Kennbuchstaben P oder C an. Zahlt sie ihrerseits an Gesellschafter im Ausland, holt sie deren W-8BEN oder W-8BEN-E ein. Hat eine LLC, die als Partnership gilt, Einkünfte aus einem US-Geschäft, behält sie für ausländische Gesellschafter selbst Steuer ein (§ 1446).",
      ],
    },
    {
      typ: "text", id: "gueltigkeit", h2: "Gültigkeit, Änderungen und Unterschrift",
      absaetze: [
        "Ein W-8BEN-E gilt ab dem Tag der Unterschrift bis zum letzten Tag des dritten folgenden Kalenderjahres. Die IRS nennt als Beispiel ein Formular vom 30. September 2014, das bis 31. Dezember 2017 gilt. Unter bestimmten Bedingungen bleibt ein Formular ohne Änderung der Umstände unbegrenzt gültig. Ändert sich eine Angabe, etwa durch einen Umzug in einen anderen Staat oder einen neuen Status, melden Sie das dem Zahlenden binnen dreißig Tagen und geben ein neues Formular ab.",
        "Unterzeichnen muss eine vertretungsberechtigte Person der Gesellschaft; sie bestätigt mit einem Kästchen, dass sie dazu befugt ist. Unterzeichnet ein Bevollmächtigter, liegt die Vollmacht bei, etwa auf Form 2848. Eine elektronische Unterschrift ist zulässig, wenn der Zahlende sie annimmt; der eingetippte Name allein ist laut IRS keine elektronische Unterschrift. Das Datum steht im US-Format Monat-Tag-Jahr (MM-DD-YYYY): Aus dem 25. November 2026 wird 11-25-2026.",
        "Das Formular geht an den Zahlenden oder an die Stelle, die es anfordert, nie an die IRS. Erhalten Sie vom selben Zahlenden mehrere Arten von Einkünften, für die Sie verschiedene Vorteile geltend machen, kann er je Art ein eigenes Formular verlangen; in der Regel braucht jeder Zahlende sein eigenes Exemplar.",
      ],
    },
    {
      typ: "text", id: "fehler", h2: "Fehler, die ein W-8BEN-E unbrauchbar machen",
      absaetze: ["Diese Punkte aus der Anleitung der IRS führen zu einem falschen oder unvollständigen Formular:"],
      punkte: [
        "Falsches Formular: W-8BEN-E für eine Person (richtig: W-8BEN), für eine Personengesellschaft, die Einkünfte aus US-Quellen erhält (richtig in der Regel: W-8IMY), oder für eine US-LLC mit mehreren Gesellschaftern (richtig: W-9).",
        "Der Name der LLC in Zeile 1, obwohl die LLC steuerlich transparent ist.",
        "Ein Postfach oder eine c/o-Anschrift in Zeile 6.",
        "Teil III leer, obwohl ein Satz laut Abkommen gelten soll, oder kein Kästchen in Zeile 14b.",
        "Ein Status in Zeile 5 angekreuzt, aber der passende Teil fehlt, etwa Teil XXV.",
        "Das Datum im deutschen Format statt MM-DD-YYYY, oder der Name nur eingetippt statt unterzeichnet.",
        "Nach einer Änderung kein neues Formular binnen dreißig Tagen.",
      ],
      nach: "Eine E-Mail, die im Namen der IRS ein W-8BEN mit Passnummer, PIN oder Passwörtern verlangt, ist laut IRS Betrug. Das echte Formular fragt diese Angaben nicht ab und geht nur an den Zahlenden. Die IRS bittet, solche E-Mails unverändert an phishing@irs.gov weiterzuleiten.",
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        `${GRUENDUNG.satz} ${UNTERLAGEN.satz}`,
        "Mit der EIN und den Gründungsunterlagen liegen die Angaben bereit, die US-Kunden und Plattformen für ihre Steuerformulare abfragen.",
      ],
      punkte: [
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil} ${UNTERLAGEN.ihrTeil}`,
        `Steuerformulare: ${STEUERFRAGEN}.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Diese Seite und der Formular-Finder erklären die Formulare nach den Anleitungen der IRS (Stand 25.11.2026). Sie ersetzen nicht die steuerliche Würdigung Ihres Falls. Den Satz wendet der Zahlende an; die Einordnung Ihrer Einkünfte stimmen Sie mit Ihrem Steuerberater ab.",
        "Die Sätze laut Abkommen betreffen nur den Einbehalt in den USA. Die Steuerpflicht in Ihrem Wohnsitz- oder Sitzstaat bleibt; ob und wie er die US-Steuer anrechnet, regeln sein Recht und das Abkommen.",
        `${STEUERFRAGEN}. Formulare, Anleitungen und Sätze können sich ändern; maßgeblich ist die Fassung bei der IRS am Tag Ihrer Unterschrift.`,
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
  ],
  fragen: [
    { f: "Wer muss das Formular W-8BEN-E ausfüllen?", a: "Eine Gesellschaft außerhalb der USA, die eine Zahlung aus US-Quellen erhält oder die ein Finanzinstitut nach ihrem Status fragt. Für eine GmbH, UG oder AG aus Deutschland, Österreich oder der Schweiz ist es das passende Formular. Personen nutzen das W-8BEN, Personengesellschaften in der Regel das W-8IMY und US-Personen das W-9." },
    { f: "Was ist der Unterschied zwischen W-8BEN und W-8BEN-E?", a: "Das W-8BEN ist für Personen (Individuals), das W-8BEN-E für Gesellschaften (Entities). Das W-8BEN hat eine Seite und drei Teile; das W-8BEN-E hat dreißig Teile, weil es auch den FATCA-Status der Gesellschaft abfragt. Gehört Ihnen eine US-LLC allein, geben Sie als Person ein W-8BEN ab, nicht die LLC ein W-8BEN-E." },
    { f: "Brauche ich für das W-8BEN-E eine US-Steuernummer?", a: "Nicht immer. Eine EIN in Zeile 8 verlangt die Anleitung etwa, wenn Ihre Gesellschaft einen Satz laut Abkommen geltend macht und in Zeile 9b keine Steuernummer ihres Sitzstaats angibt, oder wenn sie an einer US-Partnership mit US-Geschäft beteiligt ist. Für Dividenden und Zinsen aus börsengehandelten Wertpapieren ist für den Satz laut Abkommen keine US-Steuernummer nötig." },
    { f: "Muss ich das W-8BEN-E an die IRS schicken?", a: `Nein. Das Formular geht an den Zahlenden oder an die Stelle, die es anfordert, etwa Ihren US-Kunden oder einen Zahlungsdienst. Die IRS erhält es nicht. Geben Sie es vor der ersten Zahlung ab; sonst kann der Zahlende ${p(Z.gesetzlich.wert)} einbehalten.` },
    { f: "Wie lange ist das W-8BEN-E gültig?", a: "In der Regel bis zum Ende des dritten Kalenderjahres nach der Unterschrift: Ein Formular vom 25. November 2026 gilt bis 31. Dezember 2029. Ändert sich eine Angabe, geben Sie binnen dreißig Tagen ein neues Formular ab. Unter bestimmten Bedingungen gilt ein Formular ohne Ablaufdatum weiter." },
    { f: "Welcher Name steht im W-8BEN-E, wenn meiner GmbH eine US-LLC gehört?", a: "Der Name Ihrer GmbH in Zeile 1, nicht der Name der LLC: Eine LLC mit einem Gesellschafter ist ohne Wahl für das US-Steuerrecht transparent. Den Namen der LLC nennen Sie als Referenz in Zeile 10. Zeile 3 bleibt leer, solange die LLC keine eigene GIIN hat. Wählt die LLC die Besteuerung als Corporation, gibt sie selbst ein W-9 mit ihrer EIN ab." },
    { f: "Ist meine GmbH eine Active NFFE oder eine Passive NFFE?", a: `Active NFFE ist sie, wenn weniger als ${p(Z.passivGrenze.wert)} ihrer Bruttoeinkünfte im Vorjahr passiv waren und weniger als ${p(Z.passivGrenze.wert)} ihres Vermögens passive Einkünfte erzielt. Lizenzgebühren aus aktivem Geschäft, das zumindest teilweise eigene Mitarbeiter betreiben, gelten nicht als passiv. Bei einer Holding sind Dividenden operativ tätiger Töchter aus deren aktiven Einkünften nicht passiv; sie kann Active NFFE sein oder Teil XVIII nutzen. Den Status stimmen Sie mit Ihrem Steuerberater ab.` },
    { f: "Welche Steuernummer gehört in Zeile 9b des W-8BEN-E?", a: "Die Steuernummer, die der Staat Ihres Sitzes Ihrer Gesellschaft für Steuerzwecke erteilt hat (Foreign TIN), nie die Nummer eines Gesellschafters. Laut IRS genügt sie für den Satz laut Abkommen, wenn Zeile 8 keine EIN enthält. Die Umsatzsteuer-Identifikationsnummer dient der Umsatzsteuer in der EU. Welche Nummer Ihre Steuerbehörde als Steuernummer der Gesellschaft führt, stimmen Sie mit Ihrem Steuerberater ab." },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/amazon-stripe-paypal-llc", "/business/wissen/us-llc-steuern", "/business/wissen/us-llc-wohnsitz-deutschland", "/business/wissen/us-steuernummer", "/business/software", "/business/wissen/e-rechnung-us-firma"],
  quellen: [
    QUELLEN.w8bene,
    QUELLEN.fw8bene,
    QUELLEN.aboutW8bene,
    QUELLEN.w8ben,
    QUELLEN.fw8ben,
    QUELLEN.w9,
    QUELLEN.w9anfrage,
    QUELLEN.tabellen,
    QUELLEN.tabelle1,
    QUELLEN.tabelle4,
    QUELLEN.p515,
    QUELLEN.cfr2,
    QUELLEN.cfr3,
    QUELLEN.cfr894,
    QUELLEN.cfr1472,
    QUELLEN.dbaDe,
    QW.dba,
    QUELLEN.dbaAt,
    QUELLEN.dbaCh,
    QUELLEN.betrug,
  ],
};
