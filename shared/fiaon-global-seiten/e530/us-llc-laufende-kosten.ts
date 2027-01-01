// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: US LLC JÄHRLICHE KOSTEN — MIT RECHNER JAHR 1 BIS 3 (25.11.2026, E-530, FG · 65)
//
// Hauptsuchwort „US LLC jährliche Kosten“ (Titel, H1, Lead, Kurz, erste H2); daneben „laufende Kosten US-LLC“, „LLC Kosten
// pro Jahr“, „Registered Agent Kosten“, „Form 5472 Kosten“, „Delaware/Wyoming/Florida LLC Kosten im Jahr“, „Kalifornien
// 800 $“, „Gründung im Dezember“. Thema Nr. 3 aus E-530 recherche/themen.md.
// Abgrenzung: /business/kosten (FG · 07) bleibt „LLC gründen: Kosten im Überblick“ (Gründung, unser Honorar, Staaten auf
// einen Blick). Hier steht nur das Laufende: Jahr 1 bis 3, sechs Staaten im Vergleich, Fälligkeiten als Datum — mit dem
// Werkzeug werkzeuge/llc-jahreskosten.ts. Weiterlesen: /business/kosten (Nachbarseite), registered-agent-adresse (die
// bestehende Seite zum Registered Agent, Prüfer-Runde 25.11.), form-5472 und die neue Seite delaware-franchise-tax.
//
// Geprüft am 25.11.2026 an den amtlichen Texten (selbst abgerufen) — alle Zahlen des Rechners siehe Kopf von
// werkzeuge/llc-jahreskosten.ts; zusätzlich für diese Seite:
//   · Florida Statutes 2026 § 605.0213: Zulassung einer LLC aus einem anderen Staat (application for authority) 100 $ plus
//     Benennung des Registered Agent 25 $, Wiederherstellung (reinstatement) 100 $; § 605.0113: Registered Agent und
//     Registered Office in Florida, durchgehend.
//   · Delaware Code Title 6 § 18-104(a): Registered Office und Registered Agent in Delaware; Gebührenordnung August 2026:
//     Revival of Domestic LLC 220 $; House Bill 400 unterzeichnet am 21.05.2026, wirksam ab 01.01.2026.
//   · Wyoming-Gebührenordnung ab 01.07.2026: Certificate of Authority 150 $, Reinstatement for Tax 100 $; FAQ: keine
//     Wiederherstellung nach zwei Jahren in der Auflösung.
//   · Nevada Fee Schedule-LLC: Registration of Foreign Limited-Liability Company 75 $; die Formation Instructions gelten für
//     Domestic und Foreign LLC: Initial List 150 $ und State Business License 200 $ mit der Einreichung (zusammen 350 $).
//   · FTB: Befreiung im ersten Jahr nur für Steuerjahre, die 2021 bis 2023 beginnen.
//   · IRS Instructions for Form 5472: foreign-owned U.S. DE meldet auch Beträge im Zusammenhang mit der Gründung, Einlagen
//     und Entnahmen (Part V); nach neunzig Tagen ab Mitteilung der IRS je weiteren angefangenen Zeitraum von dreißig Tagen
//     erneut 25.000 $ („each 30-day period (or part of a 30-day period)“).
//   · IRS (Employer Identification Number): EIN ohne Gebühr. FinCEN (BOI): in den USA gegründete Gesellschaften sind seit
//     der Interim Final Rule vom März 2025 befreit (veröffentlicht 26.03.2025); die Final Rule ist seit 14.08.2026 wirksam.
//   · Nachtrag 24.12.2026 (E-641): Kalifornien verlangt für das erste Steuerjahr 400 $ statt 800 $, wenn es 2027, 2028 oder
//     2029 beginnt (Senate Bill 122; FTB Tax News August 2026, Revenue and Taxation Code § 17941(g)). Vorher stand hier nur
//     „800 $, Befreiung nur 2021 bis 2023“. Die Beträge kommen aus dem Rechner (caErsteSteuer), das Beispiel rechnet mit.
//   · § 138 Abs. 2 AO: Meldung der Gründung von Betrieben im Ausland an das Finanzamt.
// Nicht übernommen (amtlich nicht eindeutig belegt): New Mexico (Berichtspflicht der LLC), Kosten eines Steuerberaters im
// Wohnsitzland, Gebühren der Portale, Kontoführung. Marktspannen nur als „veröffentlichte Gebühren, Stand“ mit Quelle.
// Unser Honorar NUR aus shared/fiaon-global-verkauf-preise.ts (über SAETZE_BETRAEGE). Wortwand: kein „Zins“ neben „1,5 %“,
// keine Ziffer vor Tagen/Wochen/Monaten, kein „günstig“, kein „empfohlen“, kein „Preis“, kein „Paket“, kein „einfach“,
// keine Superlative; Österreich/Schweiz nie neben Konto, Karte oder Finanzierung.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";
import { SAETZE_BETRAEGE, SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../fiaon-global-saetze";
import {
  WERKZEUG, LJK_KURS_DATUM, LJK_QUELLEN, LJK_STAATEN, LJK_STAAT_NAME, LJK_STAND, LJK_ZAHLEN, CA_ERST, caErsteSteuer, flBericht, irsFaelligkeit, kostenJahre,
  type LjkKosten, type LjkStaat,
} from "../werkzeuge/llc-jahreskosten";
import { datumText, prozentText, usdText, zahlText } from "../werkzeuge/kern";

/** Tag der letzten inhaltlichen Änderung (E-641, Kalifornien); erschienen ist die Seite am 23.12.2026. */
const S = "2026-12-24";
const ERSCHIENEN = "2026-12-23";
/** Tag, an dem die Zahlen in LJK_SEITE_ZAHLEN zuletzt an der Quelle geprüft wurden (der Seitenstand S kann jünger sein). */
const S_ZAHLEN = "2026-12-23";
const P = EIN_PRODUKT.de;
/** Schritt 1 der festen Erzählung — Satz und „Ihr Teil“ wortgleich aus der einen Quelle (E-510). */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.de.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.de.teile;
/** Der Punkt „Pflichtenkalender …“ aus der Liste dessen, was das Mandat im ersten Jahr enthält — importiert, nie getippt. */
const PFLICHTENKALENDER = P.enthalten.find((x) => x.startsWith("Pflichtenkalender"))!;

/** Weitere Quellen dieser Seite (die Quellen des Werkzeugs kommen aus WERKZEUG.quellen). */
export const LJK_SEITE_QUELLEN = {
  flAgent: { titel: "Florida Statutes 2026, § 605.0113 — Registered agent", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0113" },
  deAgent: { titel: "Delaware Code, Title 6, Chapter 18, Subchapter I — Registered office and registered agent (§ 18-104)", url: "https://delcode.delaware.gov/title6/c018/sc01/index.html" },
  ein: { titel: "IRS — Employer Identification Number", url: "https://www.irs.gov/businesses/small-businesses-self-employed/employer-identification-number" },
  boi: { titel: "FinCEN — Beneficial Ownership Information", url: "https://www.fincen.gov/boi" },
  ao138: { titel: "§ 138 AO — Anzeigen über die Erwerbstätigkeit", url: "https://www.gesetze-im-internet.de/ao_1977/__138.html" },
} as const satisfies Record<string, GlobalQuelle>;

const QL = LJK_QUELLEN;
/** Zahlen Dritter, die das Werkzeug nicht kennt — je mit Quelle und Tag der Prüfung (die englische Schwester liest sie von hier). */
export const LJK_SEITE_ZAHLEN = {
  flAusland: { wert: 100, quelle: QL.flGebuehren.url, stand: S_ZAHLEN },
  flWieder: { wert: 100, quelle: QL.flGebuehren.url, stand: S_ZAHLEN },
  wyAusland: { wert: 150, quelle: QL.wyGebuehren.url, stand: S_ZAHLEN },
  wyWieder: { wert: 100, quelle: QL.wyGebuehren.url, stand: S_ZAHLEN },
  nvAusland: { wert: 75, quelle: QL.nvGebuehren.url, stand: S_ZAHLEN },
  deRevival: { wert: 220, quelle: QL.deGebuehren.url, stand: S_ZAHLEN },
  caBefreitVon: { wert: 2021, quelle: QL.caFtb.url, stand: S_ZAHLEN },
  caBefreitBis: { wert: 2023, quelle: QL.caFtb.url, stand: S_ZAHLEN },
  txAlteSchwelle: { wert: 2_470_000, quelle: QL.txSteuer.url, stand: S_ZAHLEN },
} as const;
/** Die Quellen des Werkzeugs mit deutschen Zusätzen in den Titeln (Adressen unverändert — der Prüfstand vergleicht sie). */
const quelleDe = (q: GlobalQuelle): GlobalQuelle => ({
  url: q.url,
  titel: q.titel.replace("(published fee)", "(veröffentlichte Gebühr)").replace("(published starting fee)", "(veröffentlichte Einstiegsgebühr)").replace("(effective 1 July 2026)", "(gültig ab 1. Juli 2026)")
    .replace("European Central Bank — Euro foreign exchange reference rates: US dollar", "Europäische Zentralbank — Euro-Referenzkurse: US-Dollar")
    .replace("forms and fees", "Formulare und Gebühren"),
});
/** House Bill 400 unterzeichnet (legis.delaware.gov/BillDetail/143069, „Signed 5/21/26“); FinCEN-Regel wirksam seit. */
export const LJK_HB400 = "2026-05-21";
export const LJK_BOI_AB = "2026-08-14";

// ── Zahlen aus dem Werkzeug (eine Quelle für Rechner und Text) ─────────────
const Z = LJK_ZAHLEN;
const SZ = LJK_SEITE_ZAHLEN;
const V = WERKZEUG.vorgabe;
const u = (n: number) => usdText(n, "de");
const z = (n: number) => zahlText(n, "de");
const p = (n: number) => prozentText(n, "de");
const d = (iso: string) => datumText(iso, "de");
const k4 = (n: number) => zahlText(n, "de", 4);

/** Die Beispiel-LLC des Rechners (WERKZEUG.vorgabe) — für jeden Staat gleich gerechnet. */
export const ljkBeispiel = (staat: LjkStaat): LjkKosten => kostenJahre({
  staat, gruendung: String(V.gruendung), vermoegenWy: Number(V["vermoegen-wy"]), umsatz: Number(V.umsatz),
  agent: Number(V.agent), steuerberater: Number(V.steuerberater), weitere: Number(V.weitere),
});
export const ljkSumme = (x: number[]): number => Math.round(x.reduce((a, b) => a + b, 0) * 100) / 100;
/** Nur die Gründungsgebühr an den Staat (nicht alles, was im Jahr 1 an den Staat geht — Kalifornien 70 $, nicht 490 $). */
export const ljkGruendung = (k: LjkKosten): number => k.posten.find((x) => x.key === "gruendung")?.betraege[0] ?? 0;
const BSP = Object.fromEntries(LJK_STAATEN.map((s) => [s, ljkBeispiel(s)])) as Record<LjkStaat, LjkKosten>;
const DEL = BSP.delaware;
const J0 = DEL.j0;
const AGENT = Number(V.agent);
const CPA = Number(V.steuerberater);
const UMSATZ = Number(V.umsatz);
/** Ab diesem Vermögen in Wyoming liegt die License Tax über dem Mindestbetrag (60 $ ÷ 0,0002). */
const WY_GRENZE = Math.round(Z.wyMindest.wert / Z.wySatz.wert);
const LAUFEND = DEL.summen[1];
const DREI = ljkSumme(DEL.summen);
const DREI_STAAT = ljkSumme(DEL.staatSummen);
const EURO_LAUFEND = Math.round(LAUFEND / Z.kurs.wert);
const DE_ERST = `${J0 + 1}-06-01`;

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/us-llc-laufende-kosten",
  art: "wissen",
  seo: {
    titel: "US LLC jährliche Kosten: Rechner Jahr 1–3 — FIAON Global",
    beschreibung: "US LLC jährliche Kosten: Staatsgebühren in sechs Staaten, Registered Agent und Form 5472. Rechner für Jahr 1 bis 3 in Dollar und Euro.",
  },
  stand: S,
  erschienen: ERSCHIENEN,
  kennung: "FG · 65",
  auge: "Wissen · Laufende Kosten",
  h1: "US LLC: jährliche Kosten.",
  h1b: "Jahr 1 bis 3, sechs Staaten im Vergleich.",
  lead: `Die jährlichen Kosten einer US LLC richten sich vor allem nach drei Pflichten, nicht nach dem Umsatz: der Gebühr oder Steuer des Bundesstaats, dem Registered Agent und der jährlichen US-Meldung Form 5472 mit Form 1120. Nur Texas und Kalifornien verlangen ab bestimmten Umsätzen mehr. Im Beispiel einer Delaware-LLC sind das vom zweiten Jahr an ${u(LAUFEND)} im Jahr. Der Rechner zeigt Jahr 1 bis 3 für sechs Staaten in Dollar und Euro, mit jeder Fälligkeit als Datum.`,
  ziffern: [
    { wert: `${u(Z.wyMindest.wert)} – ${u(Z.caSteuer.wert)}`, label: `Mindestbetrag an den Staat im Jahr, vom zweiten Jahr an, von Wyoming bis Kalifornien; in Texas bis zur Umsatzschwelle ${u(0)}` },
    { wert: u(LAUFEND), label: "laufende Kosten im Jahr im Beispiel Delaware: Staat, Registered Agent und Form 5472" },
    { wert: u(Z.irsStrafe.wert), label: "Strafe der IRS je versäumter Form 5472" },
  ],
  blick: [
    ["An den Staat", `Wyoming mindestens ${u(Z.wyMindest.wert)} · Florida ${u(flBericht())} · Nevada ${u(Z.nvListe.wert + Z.nvLizenz.wert)} · Delaware ${u(Z.deSteuerNeu.wert)} · Kalifornien mindestens ${u(Z.caSteuer.wert)}, im ersten Steuerjahr ${u(Z.caSteuerErst.wert)} bei Beginn ${CA_ERST.de}`],
    ["Texas", `keine Franchise Tax bis ${u(Z.txSchwelle.wert)} Umsatz, aber jedes Jahr ein Public Information Report`],
    ["Registered Agent", `veröffentlichte Gebühren ${u(Z.raMin.wert)} bis ${u(Z.raMax.wert)} im Jahr`],
    ["Form 5472 mit 1120", `veröffentlichte Gebühren ${u(Z.cpaMin.wert)} bis ${u(Z.cpaMax.wert)}; fällig am 15. April`],
    ["Auch ohne Umsatz", "Staatsgebühr, Registered Agent und US-Meldung fallen jedes Jahr an"],
    ["Zuständig", "Gebühren und Steuern setzen die Staaten und die IRS fest"],
  ],
  kurz: `Eine US-LLC hat jedes Jahr drei feste Kostenposten, auch ohne Umsatz: die Gebühr oder Steuer des Bundesstaats (Wyoming mindestens ${u(Z.wyMindest.wert)}, Florida ${u(flBericht())}, Nevada ${u(Z.nvListe.wert + Z.nvLizenz.wert)}, Delaware ${u(Z.deSteuerNeu.wert)}, Kalifornien mindestens ${u(Z.caSteuer.wert)}, im ersten Steuerjahr ${u(Z.caSteuerErst.wert)} bei Beginn ${CA_ERST.de}), den Registered Agent (veröffentlichte Gebühren ${u(Z.raMin.wert)} bis ${u(Z.raMax.wert)}) und die US-Meldung Form 5472 mit Form 1120 durch einen US-Steuerberater (veröffentlichte Gebühren ${u(Z.cpaMin.wert)} bis ${u(Z.cpaMax.wert)}). Im Beispiel Delaware sind das vom zweiten Jahr an ${u(LAUFEND)} im Jahr. Hinzu kommen nach Bedarf Adresse, Buchhaltung und der Steuerberater im Wohnsitzland.`,
  bloecke: [
    {
      typ: "text", id: "drei-posten", h2: "US LLC jährliche Kosten: drei Posten, jedes Jahr",
      absaetze: [
        "Eine US-LLC verursacht laufende Kosten, solange sie im Register des Staats steht, auch ohne Geschäft und ohne Umsatz. Drei Posten sind Pflicht. Der Bundesstaat verlangt eine Jahresgebühr oder eine Jahressteuer, meist zusammen mit einem Jahresbericht (Annual Report). In den sechs Staaten dieser Seite braucht jede LLC einen Registered Agent mit Anschrift im Gründungsstaat, der Post von Behörden und Gerichten für sie annimmt. Und die US-Steuerbehörde IRS erwartet von einer LLC mit einem Eigentümer außerhalb der USA jedes Jahr Form 5472 mit einer Form 1120, die in der Regel ein US-Steuerberater erstellt.",
        `Diese Seite ergänzt die Übersicht der Gründungskosten um den Blick nach vorn: Was kostet die Gesellschaft im ersten, zweiten und dritten Jahr, und an welchem Tag wird welcher Betrag fällig? Die Gebühren der Staaten stammen aus deren Gebührenordnungen und Gesetzen, Stand ${d(LJK_STAND)}. Registered Agent und Steuerberater haben keine amtlichen Beträge; hier stehen veröffentlichte Gebühren mehrerer Anbieter, jeweils mit Stand und Quelle.`,
        `Nicht zu den Pflichtposten zählen eine US-Geschäftsadresse, eine Telefonnummer und die Buchhaltung. Sie hängen davon ab, wie Sie die Gesellschaft nutzen; im Rechner tragen Sie sie als weitere Kosten ein. Zwei Posten kosten nichts: Die Steuernummer der Gesellschaft (EIN) vergibt die IRS ohne Gebühr, und eine in den USA gegründete LLC meldet seit März 2025 keine wirtschaftlich Berechtigten mehr an FinCEN; seit dem ${d(LJK_BOI_AB)} gilt das endgültig.`,
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "Jährliche Kosten Ihrer US-LLC berechnen: Jahr 1 bis 3",
      lead: "Wählen Sie den Bundesstaat und den Tag der Gründung, und tragen Sie die Gebühren Ihres Registered Agent und Ihres US-Steuerberaters ein. Der Rechner ordnet jeden Betrag dem Kalenderjahr zu, in dem er fällig wird, rechnet in Euro um und gibt die Termine als Kalender-Datei aus. Das Ergebnis ist eine Orientierung nach Ihren Angaben; Gebühren und Steuern setzen Staat und IRS fest.",
      rechner: "llc-jahreskosten",
      name: "Rechner für die jährlichen Kosten einer US-LLC",
      beschreibung: "Berechnet die laufenden Kosten einer US-LLC für Jahr 1 bis 3 in sechs Bundesstaaten, in Dollar und Euro, mit Fälligkeiten und Kalender-Datei.",
    },
    {
      typ: "tabelle", id: "staaten", h2: "Laufende Kosten einer LLC: sechs Staaten im Vergleich",
      lead: `Was jeder Staat für die Gründung und danach jedes Jahr verlangt. Die letzte Spalte zeigt drei Jahre mit den Beispielwerten des Rechners: Gründung am ${d(String(V.gruendung))}, Registered Agent ${u(AGENT)} und Form 5472 für ${u(CPA)} im Jahr.`,
      kopf: ["Bundesstaat", "Gründung", "Jährlich an den Staat", "Fällig", "Drei Jahre im Beispiel"],
      zeilen: [
        [LJK_STAAT_NAME.delaware.de, u(ljkGruendung(BSP.delaware)), `${u(Z.deSteuerNeu.wert)} Jahressteuer, kein Jahresbericht`, "1. Juni für das Vorjahr", u(ljkSumme(BSP.delaware.summen))],
        [LJK_STAAT_NAME.wyoming.de, u(ljkGruendung(BSP.wyoming)), `${u(Z.wyMindest.wert)} oder ${p(Z.wySatz.wert * 100)} des Vermögens in Wyoming`, "erster Tag des Gründungsmonats", u(ljkSumme(BSP.wyoming.summen))],
        [LJK_STAAT_NAME.florida.de, u(ljkGruendung(BSP.florida)), `${u(flBericht())} Annual Report`, "1. Januar bis 1. Mai", u(ljkSumme(BSP.florida.summen))],
        [LJK_STAAT_NAME.nevada.de, u(ljkGruendung(BSP.nevada)), `${u(Z.nvListe.wert + Z.nvLizenz.wert)} Annual List und Business License`, "letzter Tag des Gründungsmonats", u(ljkSumme(BSP.nevada.summen))],
        [LJK_STAAT_NAME.texas.de, u(ljkGruendung(BSP.texas)), `${u(0)} bis ${u(Z.txSchwelle.wert)} Umsatz; Public Information Report`, "15. Mai", u(ljkSumme(BSP.texas.summen))],
        [LJK_STAAT_NAME.kalifornien.de, u(ljkGruendung(BSP.kalifornien)), `${u(Z.caSteuer.wert)} Jahressteuer, im ersten Steuerjahr ${u(Z.caSteuerErst.wert)} bei Beginn ${CA_ERST.de}; ${u(Z.caSoi.wert)} Statement of Information alle zwei Jahre`, "15. April; die erste am fünfzehnten Tag des vierten Monats ab der Eintragung", u(ljkSumme(BSP.kalifornien.summen))],
      ],
      fuss: [
        `Quellen: Delaware Division of Corporations, Wyoming und Nevada Secretary of State, Florida Statutes, Texas Secretary of State und Comptroller, California Franchise Tax Board und Secretary of State; Stand ${d(LJK_STAND)}. Ohne Karten- und Bearbeitungsgebühren der Portale.`,
        `Drei Jahre im Beispiel: alle Beträge, die in den Kalenderjahren ${J0} bis ${J0 + 2} fällig werden, mit Registered Agent und Form 5472; Texas und Kalifornien mit ${u(UMSATZ)} Umsatz, Kalifornien mit ${u(caErsteSteuer(J0))} Jahressteuer für das erste Steuerjahr ${J0}. Kalifornien verlangt bei Einnahmen aus Kalifornien von ${u(Z.caStufe1.wert)} oder mehr zusätzlich die LLC Fee; in Texas richtet sich die Franchise Tax über der Umsatzschwelle nach der Marge.`,
      ],
    },
    {
      typ: "text", id: "delaware-wyoming-florida", h2: "Delaware, Wyoming, Florida: was jedes Jahr anfällt",
      absaetze: [
        `Delaware verlangt von jeder LLC eine feste Jahressteuer von ${u(Z.deSteuerNeu.wert)} seit dem Steuerjahr ${Z.deNeuAbJahr.wert}; für das Steuerjahr ${Z.deNeuAbJahr.wert - 1} waren es ${u(Z.deSteuerAlt.wert)}. Die Anhebung beruht auf House Bill 400, unterzeichnet am ${d(LJK_HB400)}. Fällig ist die Steuer am 1. Juni für das Vorjahr, mit dem neuen Betrag erstmals am ${d(`${Z.deNeuAbJahr.wert + 1}-06-01`)}. Einen Jahresbericht verlangt Delaware von der LLC nicht, und die Steuer wird nicht anteilig berechnet. Bei Verzug kommen ${u(Z.deVerzug.wert)} Strafe und ${p(Z.deVerzugProzent.wert)} je Monat auf Steuer und Strafe hinzu. Die Gründung kostet beim Staat ${u(Z.deGruendung.wert)}.`,
        `Wyoming verlangt jedes Jahr einen Annual Report mit License Tax. Sie beträgt ${u(Z.wyMindest.wert)} oder zwei Zehntel eines Mill je Dollar (${p(Z.wySatz.wert * 100)}) des Vermögens, das in Wyoming liegt und dort eingesetzt wird, der höhere Wert. Eine LLC ohne Büro, Lager oder Anlagen in Wyoming zahlt damit ${u(Z.wyMindest.wert)}; erst über ${u(WY_GRENZE)} Vermögen dort steigt der Betrag. Fällig ist der Bericht am ersten Tag des Monats, in dem die LLC gegründet wurde, jedes Jahr nach der Gründung. Bleibt er sechzig Tage aus, löst der Staat die LLC auf. Die Gründung kostet ${u(Z.wyGruendung.wert)}.`,
        `Florida verlangt jedes Jahr einen Annual Report für ${u(flBericht())}: ${u(Z.flBericht.wert)} Gebühr und ${u(Z.flZusatz.wert)} Zusatzgebühr. Er ist zwischen 1. Januar und 1. Mai fällig, erstmals im Jahr nach der Gründung. Nach dem 1. Mai kommen ${u(Z.flZuschlag.wert)} hinzu; wer den Bericht ganz auslässt, riskiert die Auflösung der LLC. Die Gründung kostet ${u(Z.flArticles.wert + Z.flAgent.wert)}: ${u(Z.flArticles.wert)} für die Articles of Organization und ${u(Z.flAgent.wert)} für die Benennung des Registered Agent. Gehört die LLC einer Kapitalgesellschaft, etwa einer GmbH, gibt diese in Florida eine eigene Erklärung ab (Form F-1120), auch wenn sie dort nur die LLC hält; das Honorar dafür kommt hinzu.`,
        "In allen drei Staaten verlangt das Gesetz einen Registered Agent mit Anschrift im Staat, durchgehend und nicht nur zur Gründung. Wer dort selbst keine Anschrift hat, beauftragt einen Anbieter. Das ist der zweite feste Posten im Jahr.",
      ],
    },
    {
      typ: "text", id: "nevada-texas-kalifornien", h2: "Nevada, Texas, Kalifornien: worauf es ankommt",
      absaetze: [
        `Nevada verlangt schon mit der Gründung die Initial List für ${u(Z.nvListe.wert)} und die State Business License für ${u(Z.nvLizenz.wert)}; zusammen mit den Articles of Organization für ${u(Z.nvArticles.wert)} sind das ${u(ljkGruendung(BSP.nevada))}. Danach sind Annual List und Business License jedes Jahr bis zum letzten Tag des Gründungsmonats fällig, zusammen ${u(Z.nvListe.wert + Z.nvLizenz.wert)}. Bei Verzug kommen ${u(Z.nvListeVerzug.wert)} für die Liste und ${u(Z.nvLizenzVerzug.wert)} für die License hinzu.`,
        `Texas erhebt eine Franchise Tax, auch auf LLCs. Bei einem Umsatz bis ${u(Z.txSchwelle.wert)} fällt für die Berichte ${Z.txSchwelleVon.wert} und ${Z.txSchwelleBis.wert}, also die am 15. Mai dieser Jahre fälligen, keine Steuer an; vorher lag die Schwelle bei ${u(SZ.txAlteSchwelle.wert)}. Seit dem Berichtsjahr 2024 reicht eine LLC unter der Schwelle keinen No Tax Due Report mehr ein, wohl aber jedes Jahr bis zum 15. Mai einen Public Information Report, den ersten im Jahr nach der Gründung. Fehlt er, kann die LLC das Recht verlieren, in Texas Geschäfte zu führen. Die Gründung kostet ${u(Z.txGruendung.wert)}.`,
        `Kalifornien verlangt von jeder LLC, die dort gegründet oder registriert ist oder Geschäfte macht, eine Jahressteuer von ${u(Z.caSteuer.wert)}. Sie fällt auch ohne Umsatz an, bis die LLC gelöscht ist. Für das erste Steuerjahr sind es ${u(Z.caSteuerErst.wert)}, wenn es ${CA_ERST.de} beginnt (Senate Bill 122). Begann es noch ${Z.caErstVon.wert - 1}, gelten die vollen ${u(Z.caSteuer.wert)}; die frühere Befreiung im ersten Jahr galt nur für Steuerjahre, die ${SZ.caBefreitVon.wert} bis ${SZ.caBefreitBis.wert} begannen. Die erste Zahlung ist am fünfzehnten Tag des vierten Monats ab der Eintragung fällig; der Monat der Eintragung zählt mit (Eintragung am 18. Juni, fällig am 15. September). Danach ist sie jeweils am 15. April fällig. Bei Einnahmen aus Kalifornien von ${u(Z.caStufe1.wert)} oder mehr im Steuerjahr kommt die LLC Fee hinzu: ${u(Z.caGebuehr1.wert)}, ${u(Z.caGebuehr2.wert)}, ${u(Z.caGebuehr3.wert)} oder ${u(Z.caGebuehr4.wert)}, je nach Höhe. Das Statement of Information kostet ${u(Z.caSoi.wert)} und ist binnen neunzig Tagen nach der Eintragung fällig, danach alle zwei Jahre; fehlt es, verhängt der Staat ${u(Z.caSoiStrafe.wert)} Strafe.`,
        `Für Gründer mit einer LLC aus Delaware, Wyoming oder Florida wichtig: Die Jahressteuer in Kalifornien zahlt auch eine LLC aus einem anderen Staat, die in Kalifornien Geschäfte macht oder dort registriert ist. Allgemein gilt: Wer in einem zweiten Staat Geschäfte führt, meldet die LLC dort an (foreign qualification) und zahlt auch dort Gebühren, zum Beispiel für die Zulassung in Florida ${u(SZ.flAusland.wert + Z.flAgent.wert)} (Antrag und Benennung des Registered Agent), in Wyoming ${u(SZ.wyAusland.wert)} und in Nevada ${u(SZ.nvAusland.wert + Z.nvListe.wert + Z.nvLizenz.wert)} mit Initial List und Business License, danach die jährlichen Gebühren dieses Staats.`,
      ],
    },
    {
      typ: "text", id: "registered-agent", h2: "Registered Agent: was er im Jahr kostet",
      absaetze: [
        "Der Registered Agent ist die Stelle, an die Behörden, Gerichte und der Staat ihre Post an die LLC richten, mit einer Anschrift im Gründungsstaat. Er ist gesetzlich vorgeschrieben, in Delaware etwa nach 6 Del. C. § 18-104, in Florida nach § 605.0113 der Florida Statutes. Gründer außerhalb der USA beauftragen dafür einen Anbieter; ein Wechsel wird dem Staat gemeldet.",
        `Die veröffentlichten Gebühren reichten am ${d(LJK_STAND)} von ${u(Z.raMin.wert)} im Jahr (ein Anbieter für Delaware) über ${u(Z.raMitte.wert)} bis ${u(Z.raMax.wert)}. Zwei der genannten Anbieter verlangen im ersten Jahr ${u(Z.raErstesJahr.wert)} und danach den vollen Betrag. Für einen Vergleich über mehrere Jahre zählt deshalb die Gebühr vom zweiten Jahr an. Im Rechner steht als Beispiel ${u(AGENT)}.`,
        "Wichtiger als die Gebühr ist die Weiterleitung. Mitteilungen über Jahressteuer, Jahresbericht und Fristen gehen an den Registered Agent, nicht an Ihre Anschrift in Europa. Liest niemand diese Post oder leitet sie nicht weiter, bleibt der Fälligkeitstag trotzdem derselbe.",
      ],
    },
    {
      typ: "text", id: "form-5472", h2: "Form 5472 und Form 1120: Kosten der jährlichen US-Meldung",
      absaetze: [
        "Eine LLC mit einem einzigen Eigentümer außerhalb der USA gilt bei der IRS als steuerlich nicht eigenständig (disregarded entity). Eine eigene Einkommensteuererklärung gibt sie deshalb nicht ab. Sie meldet aber jedes Jahr die Vorgänge mit ihrem Eigentümer: Form 5472, eingereicht mit einer Form 1120, auf der nur Name, Anschrift und wenige Angaben stehen (pro forma). Meldepflichtig sind laut IRS auch Beträge im Zusammenhang mit der Gründung sowie Einlagen in die Gesellschaft und Entnahmen.",
        `Fällig ist die Meldung mit der Frist der Form 1120, bei einem Steuerjahr gleich dem Kalenderjahr am 15. April des Folgejahres; fällt der Tag auf ein Wochenende oder einen Feiertag, gilt der nächste Werktag. Mit Form 7004 verlängert sich die Frist, wenn der Antrag bis zum ursprünglichen Termin eingeht. Elektronisch lässt sich diese Meldung nicht einreichen, nur per Fax oder Post. Für jede versäumte Form 5472 kann die IRS ${u(Z.irsStrafe.wert)} Strafe festsetzen; läuft das Versäumnis länger als neunzig Tage nach einer Mitteilung der IRS weiter, kommen für jeden weiteren angefangenen Zeitraum von dreißig Tagen erneut ${u(Z.irsStrafe.wert)} hinzu.`,
        `Die veröffentlichten Gebühren für diese Meldung lagen am ${d(LJK_STAND)} bei ${u(Z.cpaMin.wert)} und ${u(Z.cpaMax.wert)} als Festgebühr; ein dritter Anbieter nennt ${u(Z.cpaMitte.wert)} als Einstiegsgebühr. Alle gelten für das laufende Jahr und eine LLC mit einem Eigentümer. Versäumte Jahre, eine Buchhaltung und Erklärungen an einen Staat sind darin nicht enthalten. Für eine LLC mit mehreren Eigentümern gelten andere Erklärungen und Fristen.`,
      ],
    },
    {
      typ: "etappen", id: "jahr-1-bis-3", h2: "Jahr 1, Jahr 2, Jahr 3: wann welcher Betrag fällig wird",
      lead: `Am Beispiel des Rechners: eine Delaware-LLC, gegründet am ${d(String(V.gruendung))}, Registered Agent ${u(AGENT)} und US-Steuerberater ${u(CPA)} im Jahr.`,
      etappen: [
        { titel: "Gründung", text: `Mit der Eintragung zahlen Sie dem Staat ${u(Z.deGruendung.wert)} für das Certificate of Formation und dem Registered Agent die erste Jahresgebühr. Jahr 1 kostet so ${u(DEL.summen[0])}.` },
        { titel: "Erstes Jahr", text: `Im Gründungsjahr wird noch keine Jahressteuer fällig: Die Steuer für ${J0} zahlt die LLC erst am ${d(DE_ERST)}. In diesem Jahr entstehen die Vorgänge, die später in die erste US-Meldung gehören, etwa Einlagen und bezahlte Gebühren.` },
        { titel: "Zweites Jahr", text: `Form 5472 mit Form 1120 für ${J0} ist am ${d(irsFaelligkeit(J0))} fällig; der Tag ist ein Samstag, deshalb endet die Frist am nächsten Werktag. Am ${d(DE_ERST)} folgt die Jahressteuer von ${u(Z.deSteuerNeu.wert)}, dazu der Registered Agent: zusammen ${u(LAUFEND)}, zum Referenzkurs rund ${z(EURO_LAUFEND)} €.` },
        { titel: "Drittes Jahr", text: `Dieselben Posten für das Vorjahr: ${u(DEL.summen[2])}. Über drei Jahre sind das ${u(DREI)}, davon ${u(DREI_STAAT)} an den Staat.` },
      ],
    },
    {
      typ: "text", id: "dezember", h2: "Gründung im Dezember: warum der Zeitpunkt Geld kosten kann",
      absaetze: [
        `In Delaware fällt die Jahressteuer für jedes Jahr an, in dem die LLC im Register steht, und sie wird nicht anteilig berechnet. Wer am ${d("2027-12-15")} gründet, zahlt am ${d("2028-06-01")} volle ${u(Z.deSteuerNeu.wert)} für gut zwei Wochen im Jahr 2027 und am ${d("2029-06-01")} noch einmal ${u(Z.deSteuerNeu.wert)} für 2028. Wer im Januar gründet, zahlt die erste Jahressteuer ein Jahr später.`,
        `In Kalifornien ist die erste Jahressteuer am fünfzehnten Tag des vierten Monats ab der Eintragung fällig, den Monat der Eintragung mitgezählt. Bei einer Eintragung im Oktober, November oder Dezember liegt dieser Tag im Folgejahr, und am 15. April desselben Jahres folgt bereits die Steuer für das neue Jahr: zwei Jahressteuern in einem Kalenderjahr. Bei einer Gründung Ende ${Z.caErstVon.wert - 1} sind das zweimal ${u(Z.caSteuer.wert)}, bei einer Gründung Ende ${Z.caErstVon.wert} ${u(Z.caSteuerErst.wert)} und ${u(Z.caSteuer.wert)}. Eine Ausnahme gilt für die zweite Dezemberhälfte: Dauert das erste Steuerjahr höchstens fünfzehn Tage und macht die LLC in dieser Zeit keine Geschäfte in Kalifornien, entfällt die Steuer für dieses Jahr (Revenue and Taxation Code § 17946).`,
        "In Florida ist der erste Annual Report zwischen 1. Januar und 1. Mai des Jahres nach der Gründung fällig; eine LLC aus dem Dezember reicht ihn also wenige Monate nach der Eintragung ein. In Wyoming und Nevada richtet sich der Termin nach dem Gründungsmonat, die Höhe hängt dort nicht am Zeitpunkt. Ob ein späterer Gründungstag zu Ihrem Vorhaben passt, hängt von Ihren Verträgen und Ihrer steuerlichen Lage ab; stimmen Sie das mit Ihrem Steuerberater ab.",
      ],
    },
    {
      typ: "text", id: "wohnsitzland", h2: "Wohnsitz in Europa: Euro-Kurs und Kosten im Wohnsitzland",
      absaetze: [
        `Alle Gebühren der Staaten, des Registered Agent und des US-Steuerberaters fallen in US-Dollar an. Was sie in Euro kosten, hängt vom Kurs am Tag der Zahlung ab. Der Rechner nimmt als Vorgabe den Referenzkurs der Europäischen Zentralbank vom ${d(LJK_KURS_DATUM)}: 1 € = ${k4(Z.kurs.wert)} $. Rechnen Sie mit einem anderen Kurs, tragen Sie ihn selbst ein; die Beträge in Dollar ändern sich dadurch nicht.`,
        "Hinzu kommen Kosten im Wohnsitzland, die keine US-Behörde festlegt: vor allem der Steuerberater, der die LLC in Ihren Erklärungen berücksichtigt. In Deutschland ist die Gründung einer Gesellschaft im Ausland außerdem dem Finanzamt zu melden (§ 138 Abs. 2 AO). Für Österreich und die Schweiz gelten eigene Regeln; wer in Franken rechnet, rechnet die Euro-Summe zum eigenen Kurs um. Die Höhe dieser Kosten richtet sich nach dem Honorar Ihres Steuerberaters; der Rechner rechnet sie mit, wenn Sie sie unter weiteren Kosten eintragen.",
        "Wie die Gebühren an die US-Staaten und der Registered Agent in Ihrem Wohnsitzland zu behandeln sind, beantwortet keine Gebührenordnung. Das stimmen Sie mit Ihrem Steuerberater ab, möglichst bevor Sie den Staat wählen.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        GRUENDUNG.satz,
        `Ab dem zweiten Jahr können Sie die Jahresbetreuung für ${SAETZE_BETRAEGE.de.jahresbetreuung} im Jahr beauftragen. Enthalten sind Staatsgebühr, Registered Agent, US-Geschäftsadresse, US-Telefonnummer und die jährliche US-Meldung (Form 5472); sie verlängert sich nicht von selbst.`,
      ],
      punkte: [
        PFLICHTENKALENDER,
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        `${TEIL.bedingung}: ${satz("S3", "de")} Gebühren und Steuern setzen Staat und IRS fest.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Der Rechner gibt eine Orientierung nach Ihren Angaben, keine Festsetzung. Gebühren und Steuern setzen die Staaten und die IRS fest; maßgeblich sind deren Mitteilungen. Steuerfragen stimmen Sie mit Ihrem Steuerberater ab.",
        "Registered Agent und US-Steuerberater sind veröffentlichte Gebühren mehrerer Anbieter mit Stand, keine amtlichen Werte. Der Rechner rechnet für eine LLC mit einem Eigentümer außerhalb der USA, ohne Gebühren der Portale und ohne Steuern auf den Gewinn.",
        "Eine LLC ohne Geschäft kostet weiter, bis sie beim Staat gelöscht ist. Brauchen Sie die LLC nicht mehr, planen Sie die Löschung und die letzte US-Meldung zusammen mit Ihrem Steuerberater.",
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
        satz("S8", "de"),
        `Stand der Zahlen: ${d(LJK_STAND)}, abgeglichen mit den Seiten der Secretaries of State, der Steuerbehörden der Staaten und der IRS. Die Staaten können Gebühren und Fristen ändern. Diese Seite erklärt die Grundlagen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung.`,
      ],
    },
  ],
  fragen: [
    { f: "Wie hoch sind die jährlichen Kosten einer US-LLC?", a: `Drei Posten fallen jedes Jahr an: die Gebühr oder Steuer des Staats (Wyoming mindestens ${u(Z.wyMindest.wert)}, Florida ${u(flBericht())}, Nevada ${u(Z.nvListe.wert + Z.nvLizenz.wert)}, Delaware ${u(Z.deSteuerNeu.wert)}, Kalifornien mindestens ${u(Z.caSteuer.wert)}, im ersten Steuerjahr ${u(Z.caSteuerErst.wert)} bei Beginn ${CA_ERST.de}), der Registered Agent (veröffentlicht ${u(Z.raMin.wert)} bis ${u(Z.raMax.wert)}) und Form 5472 mit Form 1120 durch einen US-Steuerberater (veröffentlicht ${u(Z.cpaMin.wert)} bis ${u(Z.cpaMax.wert)}). Im Beispiel Delaware sind das ${u(LAUFEND)} im Jahr.` },
    { f: "Was kostet eine US-LLC ohne Umsatz im Jahr?", a: `Fast genauso viel wie mit Umsatz. Staatsgebühr, Registered Agent und die US-Meldung fallen an, solange die LLC im Register steht. Nur zwei Staaten des Vergleichs verlangen mit dem Umsatz mehr: Texas erhebt über ${u(Z.txSchwelle.wert)} Umsatz eine Franchise Tax, Kalifornien bei Einnahmen von ${u(Z.caStufe1.wert)} oder mehr eine LLC Fee.` },
    { f: "Wann enden die jährlichen Kosten einer US-LLC?", a: `Erst mit der Löschung beim Staat. Kalifornien verlangt die ${u(Z.caSteuer.wert)} jedes Jahr, bis die LLC gelöscht ist, und auch die übrigen Staaten verlangen ihre Berichte und Gebühren, solange die LLC im Register steht. Eine Gesellschaft, die nur ruht, kostet also weiter. Wer die LLC nicht mehr braucht, löst sie förmlich auf, statt Gebühren und Zuschläge auflaufen zu lassen.` },
    { f: "Was kostet ein Registered Agent für eine LLC im Jahr?", a: `Die veröffentlichten Gebühren reichten am ${d(LJK_STAND)} von ${u(Z.raMin.wert)} bis ${u(Z.raMax.wert)} im Jahr; manche Anbieter verlangen im ersten Jahr ${u(Z.raErstesJahr.wert)} und danach mehr. In den sechs Staaten dieser Seite ist ein Registered Agent Pflicht. Er nimmt Post von Behörden und Gerichten für die LLC an und leitet sie weiter.` },
    { f: "Was kostet die jährliche Meldung Form 5472 mit Form 1120?", a: `Veröffentlichte Gebühren von US-Steuerberatern lagen am ${d(LJK_STAND)} bei ${u(Z.cpaMin.wert)} bis ${u(Z.cpaMax.wert)} für das laufende Jahr und einen Eigentümer. Versäumte Jahre kosten mehr Aufwand und sind darin nicht enthalten. Bleibt die Meldung aus, kann die IRS ${u(Z.irsStrafe.wert)} Strafe je Formular festsetzen.` },
    { f: `Muss eine LLC aus Delaware in Kalifornien ${u(Z.caSteuer.wert)} zahlen?`, a: `Ja, wenn sie in Kalifornien Geschäfte macht oder dort registriert ist. Das Franchise Tax Board verlangt die Jahressteuer von ${u(Z.caSteuer.wert)} von jeder LLC, die in Kalifornien gegründet, registriert oder geschäftlich tätig ist, auch ohne Umsatz. Beginnt das erste Steuerjahr der LLC ${CA_ERST.de}, sind es für dieses Jahr ${u(Z.caSteuerErst.wert)}. Die Jahressteuer in Delaware fällt daneben weiter an.` },
    { f: "Warum kann eine Gründung im Dezember mehr kosten?", a: `Weil manche Staaten die Jahresgebühr für das ganze Gründungsjahr verlangen. In Delaware zahlt eine LLC, die im Dezember gegründet wird, für dieses Jahr volle ${u(Z.deSteuerNeu.wert)}, fällig am 1. Juni des Folgejahres. In Kalifornien werden bei einer Eintragung im Oktober oder später im Folgejahr zwei Jahressteuern fällig: bei einer Gründung Ende ${Z.caErstVon.wert - 1} je ${u(Z.caSteuer.wert)}, bei einer Gründung Ende ${Z.caErstVon.wert} ${u(Z.caSteuerErst.wert)} und ${u(Z.caSteuer.wert)}. In Wyoming und Nevada hängt nur der Termin am Gründungsmonat.` },
    { f: "Was passiert, wenn eine LLC ihre Jahresgebühr nicht zahlt?", a: `Es kommen Zuschläge hinzu: in Delaware ${u(Z.deVerzug.wert)} und ${p(Z.deVerzugProzent.wert)} je Monat, in Florida ${u(Z.flZuschlag.wert)} nach dem 1. Mai, in Nevada ${u(Z.nvListeVerzug.wert)} und ${u(Z.nvLizenzVerzug.wert)}. Bleibt der Bericht länger aus, droht die Auflösung; Wyoming löst die LLC nach sechzig Tagen ohne Bericht auf. Die Wiederherstellung kostet zusätzlich zu allen offenen Steuern, Gebühren und Zuschlägen eine eigene Gebühr: in Delaware ${u(SZ.deRevival.wert)}, in Wyoming ${u(SZ.wyWieder.wert)} und in Florida ${u(SZ.flWieder.wert)}. Wyoming lässt sie nur binnen zwei Jahren zu.` },
  ],
  paket: "global_struktur",
  weiter: ["/business/kosten", "/business/wissen/registered-agent-adresse", "/business/wissen/form-5472", "/business/wissen/delaware-franchise-tax", "/business/wissen/us-firma-fahrplan", "/business/wissen/us-bundesstaaten-2027"],
  quellen: [
    ...WERKZEUG.quellen.map(quelleDe),
    LJK_SEITE_QUELLEN.flAgent,
    LJK_SEITE_QUELLEN.deAgent,
    LJK_SEITE_QUELLEN.ein,
    LJK_SEITE_QUELLEN.boi,
    LJK_SEITE_QUELLEN.ao138,
  ],
};
