// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: DELAWARE FRANCHISE TAX — CORPORATION UND LLC (25.11.2026, E-530)
// Das Muster für alle Werkzeuge der Ratgeber (Anleitung: shared/fiaon-global-seiten/werkzeuge/kern.ts).
//
// Was es rechnet:
//   · Corporation: beide Rechenwege des Staats nebeneinander — nach genehmigten Aktien (Authorized Shares Method) und
//     nach angenommenem Kapital (Assumed Par Value Capital Method; bei Aktien ohne Nennwert das „assumed no-par
//     capital“). Maßgeblich ist der niedrigere; ein Large Corporate Filer zahlt statt des Höchstbetrags 250.000 $.
//     Dazu Jahresbericht (50 $), Fälligkeit am 1. März, ab 5.000 $ die Vorauszahlungen im Steuerjahr, die Folgen bei
//     Verzug.
//   · LLC, LP und GP: die feste Jahressteuer je Steuerjahr (300 $ bis 2025, 400 $ ab 2026), fällig am 1. Juni.
//
// Geprüft am 25.11.2026 an den amtlichen Texten:
//   · corp.delaware.gov/frtaxcalc: 175 $ bis 5.000 Aktien, 250 $ für 5.001–10.000, je weitere 10.000 oder Teil davon
//     85 $; 400 $ je angefangene Million angenommenes Nennwert-Kapital, mindestens 400 $; höchstens 200.000 $ für
//     beide Wege; angenommener Nennwert = Bruttovermögen ÷ ausgegebene Aktien, auf sechs Stellen; Vorauszahlungen ab
//     5.000 $: 40 % am 1. Juni, 20 % am 1. September, 20 % am 1. Dezember, Rest am 1. März; „For corporations having
//     no par value stock the authorized shares method will always result in the lesser tax.“ Amtliche Beispiele:
//     10.005 Aktien → 335 $, 100.000 Aktien → 1.015 $, zwei Gattungen mit 1.000.000 $ Bruttovermögen → 1.600 $
//     (siehe `proben` unten — der Prüfstand rechnet sie bei jedem Lauf nach).
//   · corp.delaware.gov/paytaxes: Annual Report 50 $ (nicht befreite inländische Corporation), fällig am 1. März;
//     Verzug 200 $ plus 1,5 % je Monat auf Steuer und Strafe; Large Corporate Filer 250.000 $.
//   · Delaware Code Title 8 § 503: (a)(2) Aktien ohne Nennwert zählen mit 100 $ je Aktie („assumed no-par capital“),
//     darauf 175 $ bis 500.000 $, 250 $ bis 1.000.000 $, je weitere Million oder Teil davon 85 $; Mindeststeuer dieses
//     Wegs 400 $; (c)(2) Large Corporate Filer = börsennotiert UND Umsatz oder Vermögen ab 750 Mio. $ UND Umsatz und
//     Vermögen je ab 250 Mio. $; (c)(4) 250.000 $ nur, wenn die Steuer sonst 200.000 $ betrüge; (d) im Gründungsjahr
//     anteilig. § 504 (1,5 % je Monat), § 510 (nach einem Jahr ohne Zahlung oder Bericht wird die Satzung nichtig).
//   · corp.delaware.gov/alt-entitytaxinstructions: LLC, LP und GP zahlen 400 $, fällig am 1. Juni für das Vorjahr,
//     kein Jahresbericht; Verzug 200 $ plus 1,5 % je Monat. House Bill 400 (unterzeichnet am 21.05.2026): 300 $ → 400 $
//     ab dem Steuerjahr 2026, erstmals fällig am 01.06.2027 (siehe auch fakten.ts, STAAT.delaware.jahrAlt).
// Jede Zahl steht EINMAL in Z — auch die Texte formatieren sie von dort (nie getippt).
// Wortwand: kein „Zins“ neben „1,5 %“ (Leitfaden), keine Frist mit Ziffer vor Tagen/Monaten — Fälligkeit als Datum,
// kein „sparen“ (Steuerversprechen), kein „empfohlen“: Der niedrigere Weg ist „maßgeblich“, nicht „empfohlen“.
// ═══════════════════════════════════════════════════════════════════════════
import {
  definiereWerkzeug, datumText, prozentText, usdGenau, usdMio, usdText, zahlText,
  type WerkzeugErgebnis, type WerkzeugEingabe, type WerkzeugSprache,
} from "./kern";

/** Tag der Prüfung an den amtlichen Texten. */
const STAND = "2026-11-25";
/** House Bill 400 unterzeichnet (Grundlage für 400 $ ab dem Steuerjahr 2026). */
const HB400_UNTERZEICHNET = "2026-05-21";

const Q = {
  rechner: { titel: "Delaware Division of Corporations — How to Calculate Franchise Taxes", url: "https://corp.delaware.gov/frtaxcalc/" },
  steuern: { titel: "Delaware Division of Corporations — Franchise Taxes", url: "https://corp.delaware.gov/paytaxes/" },
  llc: { titel: "Delaware Division of Corporations — Alternative Entity Tax", url: "https://corp.delaware.gov/alt-entitytaxinstructions/" },
  gesetz: { titel: "Delaware Code, Title 8, Chapter 5 — Corporation Franchise Tax", url: "https://delcode.delaware.gov/title8/c005/index.html" },
  hb400: { titel: "Delaware General Assembly — House Bill 400", url: "https://legis.delaware.gov/BillDetail/143069" },
} as const;

/** Die Zahlen des Staats — jede mit Quelle und Stand. */
const Z = {
  // Weg nach genehmigten Aktien (§ 503(a)(1))
  aktienMindest: { wert: 175, quelle: Q.rechner.url, stand: STAND },
  aktienMindestBis: { wert: 5_000, quelle: Q.rechner.url, stand: STAND },
  aktienStufe2: { wert: 250, quelle: Q.rechner.url, stand: STAND },
  aktienStufe2Bis: { wert: 10_000, quelle: Q.rechner.url, stand: STAND },
  aktienJeBlock: { wert: 85, quelle: Q.rechner.url, stand: STAND },
  aktienBlock: { wert: 10_000, quelle: Q.rechner.url, stand: STAND },
  // Weg nach angenommenem Nennwert-Kapital (§ 503(a)(2))
  kapitalJeMillion: { wert: 400, quelle: Q.rechner.url, stand: STAND },
  kapitalMindest: { wert: 400, quelle: Q.rechner.url, stand: STAND },
  // Aktien ohne Nennwert im selben Weg (§ 503(a)(2)): 100 $ je Aktie, darauf eigene Stufen
  ohneNennwertJeAktie: { wert: 100, quelle: Q.gesetz.url, stand: STAND },
  ohneNennwertMindest: { wert: 175, quelle: Q.gesetz.url, stand: STAND },
  ohneNennwertMindestBis: { wert: 500_000, quelle: Q.gesetz.url, stand: STAND },
  ohneNennwertStufe2: { wert: 250, quelle: Q.gesetz.url, stand: STAND },
  ohneNennwertStufe2Bis: { wert: 1_000_000, quelle: Q.gesetz.url, stand: STAND },
  ohneNennwertJeBlock: { wert: 85, quelle: Q.gesetz.url, stand: STAND },
  ohneNennwertBlock: { wert: 1_000_000, quelle: Q.gesetz.url, stand: STAND },
  // Grenzen und Large Corporate Filer (§ 503(c))
  hoechst: { wert: 200_000, quelle: Q.steuern.url, stand: STAND },
  grossFiler: { wert: 250_000, quelle: Q.steuern.url, stand: STAND },
  grossSchwelle: { wert: 750_000_000, quelle: Q.gesetz.url, stand: STAND },
  grossSchwelleJe: { wert: 250_000_000, quelle: Q.gesetz.url, stand: STAND },
  // Jahresbericht, Verzug, Vorauszahlungen
  bericht: { wert: 50, quelle: Q.steuern.url, stand: STAND },
  verzugStrafe: { wert: 200, quelle: Q.steuern.url, stand: STAND },
  verzugProzentMonat: { wert: 1.5, quelle: Q.gesetz.url, stand: STAND },
  vorauszahlungAb: { wert: 5_000, quelle: Q.rechner.url, stand: STAND },
  vorausErste: { wert: 40, quelle: Q.rechner.url, stand: STAND },
  vorausZweite: { wert: 20, quelle: Q.rechner.url, stand: STAND },
  vorausDritte: { wert: 20, quelle: Q.rechner.url, stand: STAND },
  // LLC, LP, GP
  llcBis2025: { wert: 300, quelle: Q.hb400.url, stand: STAND },
  llcAb2026: { wert: 400, quelle: Q.llc.url, stand: STAND },
  llcNeuAbJahr: { wert: 2026, quelle: Q.hb400.url, stand: STAND },
} as const;

// ── Die Rechenwege (rein, auch einzeln geprüft) ─────────────────────────────
/** Authorized Shares Method: 175 $ bis 5.000 Aktien, 250 $ bis 10.000, je weitere 10.000 oder Teil davon 85 $; höchstens 200.000 $. */
export function steuerNachAktien(aktien: number): number {
  if (aktien <= Z.aktienMindestBis.wert) return Z.aktienMindest.wert;
  if (aktien <= Z.aktienStufe2Bis.wert) return Z.aktienStufe2.wert;
  return Math.min(Z.hoechst.wert, Z.aktienStufe2.wert + bloecke(aktien) * Z.aktienJeBlock.wert);
}
/** Wie viele 10.000er-Blöcke über den ersten 10.000 Aktien zählen. */
const bloecke = (aktien: number) => Math.max(0, Math.ceil((aktien - Z.aktienStufe2Bis.wert) / Z.aktienBlock.wert));

/**
 * Assumed Par Value Capital Method, Schritte 1–4 der amtlichen Anleitung: angenommener Nennwert = Bruttovermögen ÷
 * ausgegebene Aktien (sechs Stellen); jede Gattung zählt mit dem höheren von angenommenem und eigenem Nennwert.
 * Gerechnet in Millionstel Dollar, damit die Grenze „angefangene Million“ nicht an Rundungsfehlern hängt.
 * null = nicht berechenbar (keine ausgegebenen Aktien).
 */
export function nennwertKapital(gattungen: { aktien: number; nennwert: number }[], vermoegen: number, ausgegeben: number): { angenommen: number; kapitalMikro: number } | null {
  if (!(ausgegeben > 0)) return null;
  const angenommenMikro = Math.round((vermoegen / ausgegeben) * 1e6);
  let kapitalMikro = 0;
  for (const g of gattungen) kapitalMikro += g.aktien * Math.max(angenommenMikro, Math.round(g.nennwert * 1e6));
  return { angenommen: angenommenMikro / 1e6, kapitalMikro };
}
/** Schritt 5: angefangene Millionen × 400 $, mindestens 400 $, höchstens 200.000 $. */
export function steuerNachKapital(kapitalMikro: number): { steuer: number; millionen: number } {
  const ganz = Math.floor(kapitalMikro / 1e12);
  const millionen = Math.max(1, kapitalMikro - ganz * 1e12 > 0 ? ganz + 1 : ganz);
  return { steuer: Math.min(Z.hoechst.wert, Math.max(Z.kapitalMindest.wert, millionen * Z.kapitalJeMillion.wert)), millionen };
}
/**
 * Derselbe Weg bei Aktien OHNE Nennwert (§ 503(a)(2)): angenommenes Kapital = Aktien × 100 $; 175 $ bis 500.000 $,
 * 250 $ bis 1.000.000 $, je weitere Million oder Teil davon 85 $; Mindeststeuer des Wegs 400 $, höchstens 200.000 $.
 * Ausgegebene Aktien und Bruttovermögen spielen dafür keine Rolle. `stufe` und `bloecke` erklären die Rechnung.
 */
export function steuerOhneNennwert(aktien: number): { steuer: number; roh: number; kapital: number; stufe: 1 | 2 | 3; bloecke: number } {
  const kapital = aktien * Z.ohneNennwertJeAktie.wert;
  const stufe: 1 | 2 | 3 = kapital <= Z.ohneNennwertMindestBis.wert ? 1 : kapital <= Z.ohneNennwertStufe2Bis.wert ? 2 : 3;
  const n = stufe === 3 ? Math.ceil((kapital - Z.ohneNennwertStufe2Bis.wert) / Z.ohneNennwertBlock.wert) : 0;
  const roh = stufe === 1 ? Z.ohneNennwertMindest.wert : stufe === 2 ? Z.ohneNennwertStufe2.wert : Z.ohneNennwertStufe2.wert + n * Z.ohneNennwertJeBlock.wert;
  return { steuer: Math.min(Z.hoechst.wert, Math.max(Z.kapitalMindest.wert, roh)), roh, kapital, stufe, bloecke: n };
}
/** Large Corporate Filer (§ 503(c)(4)): 250.000 $ nur statt des Höchstbetrags — sonst bleibt es beim niedrigeren Weg. */
export function steuerMitGrossFiler(niedriger: number, gross: boolean): number {
  return gross && niedriger >= Z.hoechst.wert ? Z.grossFiler.wert : niedriger;
}
/** Jahressteuer einer LLC, LP oder GP für ein Steuerjahr. */
export function llcSteuer(steuerjahr: number): number {
  return steuerjahr >= Z.llcNeuAbJahr.wert ? Z.llcAb2026.wert : Z.llcBis2025.wert;
}

// ── Die Wörter (jede Zahl aus Z) ────────────────────────────────────────────
const fmt = (sp: WerkzeugSprache) => ({
  u: (n: number) => usdText(n, sp), z: (n: number) => zahlText(n, sp), p: (n: number) => prozentText(n, sp),
  mio: (n: number) => usdMio(n, sp), d: (iso: string) => datumText(iso, sp),
});
const de = fmt("de");
const en = fmt("en");

const T = {
  de: {
    aktien: "Steuer nach genehmigten Aktien",
    kapital: "Steuer nach angenommenem Kapital",
    massgeblich: "Maßgebliche Steuer",
    niedriger: "der niedrigere der beiden Rechenwege",
    gleich: "beide Rechenwege ergeben denselben Betrag",
    nurAktien: "mit Ihren Angaben ist nur dieser Rechenweg möglich",
    gross: `feste Steuer für einen Large Corporate Filer statt des Höchstbetrags von ${de.u(Z.hoechst.wert)}`,
    bericht: "Jahresbericht (Annual Report)",
    summe: "Summe zum Stichtag",
    faellig: "Fällig am",
    vorauszahlung: "Vorauszahlungen",
    verzug: "Bei Verzug",
    verzugText: `${de.u(Z.verzugStrafe.wert)} Strafe, dazu ${de.p(Z.verzugProzentMonat.wert)} je Monat auf Steuer und Strafe`,
    vorausText: (j: number) => `${de.p(Z.vorausErste.wert)} bis ${de.d(`${j}-06-01`)}, ${de.p(Z.vorausZweite.wert)} bis ${de.d(`${j}-09-01`)}, ${de.p(Z.vorausDritte.wert)} bis ${de.d(`${j}-12-01`)}, den Rest bis ${de.d(`${j + 1}-03-01`)}`,
    kopf: ["Rechenweg", "Rechnung", "Steuer", "Vergleich"],
    wegAktien: "Nach genehmigten Aktien (Authorized Shares Method)",
    wegKapital: "Nach angenommenem Nennwert-Kapital (Assumed Par Value Capital Method)",
    wegOhneNennwert: "Nach angenommenem Kapital ohne Nennwert (Assumed Par Value Capital Method, no par)",
    aktienWort: (n: number, a: string) => `${a} ${n === 1 ? "Aktie" : "Aktien"}`,
    ausgegebenWort: (n: number, a: string) => `${a} ${n === 1 ? "ausgegebene Aktie" : "ausgegebene Aktien"}`,
    rechnungAktienMin: (a: string) => `${a}: Mindeststeuer (höchstens ${de.z(Z.aktienMindestBis.wert)} Aktien)`,
    rechnungAktien2: (a: string) => `${a}: Stufe ${de.z(Z.aktienMindestBis.wert + 1)} bis ${de.z(Z.aktienStufe2Bis.wert)} Aktien`,
    rechnungAktien: (a: string, n: string, gedeckelt: boolean) => `${a}: ${de.u(Z.aktienStufe2.wert)} für die ersten ${de.z(Z.aktienStufe2Bis.wert)}, dazu ${n} × ${de.u(Z.aktienJeBlock.wert)} für je weitere ${de.z(Z.aktienBlock.wert)}${gedeckelt ? "; begrenzt auf den Höchstbetrag" : ""}`,
    rechnungKapital: (verm: string, ausg: string, ang: string, aktien: string, par: string, kap: string, ueber: boolean) =>
      `${verm} Bruttovermögen ÷ ${ausg} = ${ang} je Aktie; ${aktien} × ${par}${ueber ? " (eigener Nennwert, weil höher)" : ""} = ${kap} Kapital`,
    kapitalSchluss: (mio: string, gedeckelt: boolean, min: boolean) => (min ? " → Mindeststeuer" : gedeckelt ? " → begrenzt auf den Höchstbetrag" : ` → ${mio} × ${de.u(Z.kapitalJeMillion.wert)}`),
    rechnungOhneNennwert: (aktien: string, kap: string) => `${aktien} ohne Nennwert × ${de.u(Z.ohneNennwertJeAktie.wert)} = ${kap} angenommenes Kapital`,
    ohneNennwertStufe: (stufe: 1 | 2 | 3, n: string) => (stufe === 1 ? `; ${de.u(Z.ohneNennwertMindestBis.wert)} oder weniger: ${de.u(Z.ohneNennwertMindest.wert)}`
      : stufe === 2 ? `; Stufe über ${de.u(Z.ohneNennwertMindestBis.wert)} bis ${de.u(Z.ohneNennwertStufe2Bis.wert)}: ${de.u(Z.ohneNennwertStufe2.wert)}`
      : `; ${de.u(Z.ohneNennwertStufe2.wert)} für die erste Million, dazu ${n} × ${de.u(Z.ohneNennwertJeBlock.wert)} für je weitere Million`),
    ohneNennwertSchluss: (min: boolean, gedeckelt: boolean) => (min ? ` → Mindeststeuer dieses Wegs ${de.u(Z.kapitalMindest.wert)}` : gedeckelt ? " → begrenzt auf den Höchstbetrag" : ""),
    nichtBerechenbar: "nicht berechenbar: Es sind keine ausgegebenen Aktien angegeben",
    vergleich: { niedriger: "niedriger — maßgeblich", hoeher: "höher", gleich: "gleich hoch — maßgeblich", nicht: "nicht maßgeblich", fehlt: "—" },
    ampelRot: (s: string) => `Mit Ihren Angaben beträgt die Steuer ${s}. Bei einer Steuer von ${de.u(Z.vorauszahlungAb.wert)} oder mehr verlangt Delaware Vorauszahlungen im Steuerjahr selbst.`,
    ampelGelb: (a: string, k: string) => `Nach genehmigten Aktien wären es ${a}. Der niedrigere Betrag von ${k} gilt, wenn der Jahresbericht die ausgegebenen Aktien und das Bruttovermögen nennt.`,
    ampelGruen: (s: string) => `Mit Ihren Angaben ist der Rechenweg nach genehmigten Aktien maßgeblich: ${s}.`,
    ampelWiderspruch: (a: string, g: string) => `Sie haben mehr ausgegebene Aktien (${a}) als genehmigte Aktien (${g}) angegeben. Ausgegeben werden kann höchstens, was die Gründungsurkunde genehmigt — bitte beide Zahlen prüfen.`,
    hinweiseCorp: (j: number) => [
      "Gerechnet für eine Aktiengattung. Bei mehreren Gattungen mit verschiedenem Nennwert rechnet Delaware jede Gattung einzeln.",
      "Im Gründungsjahr fällt die Steuer anteilig nach Tagen an (8 Del. C. § 503(d)); ebenso teilt Delaware die Steuer auf, wenn sich Zahl der Aktien oder Nennwert im Laufe des Jahres ändern.",
      `Die Steuer beträgt höchstens ${de.u(Z.hoechst.wert)}. Ein Large Corporate Filer zahlt statt dieses Höchstbetrags ${de.u(Z.grossFiler.wert)}.`,
      "Bleiben Steuer oder Jahresbericht ein Jahr lang aus, wird die Satzung der Gesellschaft nichtig („void“, 8 Del. C. § 510).",
      `Die Termine gehören zum gewählten Steuerjahr ${j}.`,
    ],
    hinweisOhneNennwert: "Bei Aktien ohne Nennwert ergibt der Rechenweg nach genehmigten Aktien immer den niedrigeren Betrag (Division of Corporations).",
    hinweisGrossNicht: (s: string) => `Large Corporate Filer: Die feste Steuer von ${de.u(Z.grossFiler.wert)} gilt nur statt des Höchstbetrags von ${de.u(Z.hoechst.wert)}. Mit Ihren Angaben bleibt es bei ${s}.`,
    terminCorp: "Delaware: Annual Report und Franchise Tax",
    terminCorpText: (s: string, b: string, g: string) => `Steuer ${s} und Jahresbericht ${b}, zusammen ${g}.`,
    terminVoraus: (nr: number, p: number) => `Delaware Franchise Tax: ${["erste", "zweite", "dritte"][nr]} Vorauszahlung (${de.p(p)})`,
    terminVorausText: (b: string, j: number) => `${b} auf die Steuer des Steuerjahres ${j}.`,
    terminRest: "Delaware: Annual Report und Rest der Franchise Tax",
    terminRestText: (r: string, b: string) => `Rest der Steuer ${r} und Jahresbericht ${b}.`,
    // LLC, LP, GP
    llcSteuer: (j: number) => `Jahressteuer (Annual Tax) für das Steuerjahr ${j}`,
    llcBericht: "Jahresbericht",
    llcBerichtWert: "keiner — es bleibt bei der festen Jahressteuer",
    llcKopf: ["Steuerjahr", "Jahressteuer", "Fällig am"],
    llcAmpel: (s: string, j: number) => `Feste Jahressteuer: ${s} für das Steuerjahr ${j}, gleich hoch mit oder ohne Umsatz.`,
    llcHinweise: (j: number) => [
      `Seit dem Steuerjahr ${Z.llcNeuAbJahr.wert} beträgt die Steuer ${de.u(Z.llcAb2026.wert)} (House Bill 400, unterzeichnet am ${de.d(HB400_UNTERZEICHNET)}); für das Steuerjahr ${Z.llcNeuAbJahr.wert - 1} waren es ${de.u(Z.llcBis2025.wert)}.`,
      "Die Steuer fällt für jedes Jahr an, in dem die Gesellschaft im Register geführt wird, auch ohne Geschäft.",
      `Der Termin gehört zum gewählten Steuerjahr ${j}.`,
    ],
    terminLlc: (j: number) => `Delaware: Annual Tax der LLC (Steuerjahr ${j})`,
    terminLlcText: (s: string, j: number) => `${s} Jahressteuer für das Steuerjahr ${j}; bei Verzug ${de.u(Z.verzugStrafe.wert)} Strafe und ${de.p(Z.verzugProzentMonat.wert)} je Monat.`,
    stand: (d: string) => `Stand der Zahlen: ${d}, laut Division of Corporations und Delaware Code.`,
  },
  en: {
    aktien: "Tax under the authorised shares method",
    kapital: "Tax under the assumed capital method",
    massgeblich: "Tax that applies",
    niedriger: "the lower of the two methods",
    gleich: "both methods give the same amount",
    nurAktien: "with your details only this method is possible",
    gross: `fixed tax for a large corporate filer instead of the maximum of ${en.u(Z.hoechst.wert)}`,
    bericht: "Annual report",
    summe: "Total by the deadline",
    faellig: "Due on",
    vorauszahlung: "Estimated payments",
    verzug: "If late",
    verzugText: `${en.u(Z.verzugStrafe.wert)} penalty plus ${en.p(Z.verzugProzentMonat.wert)} a month on tax and penalty`,
    vorausText: (j: number) => `${en.p(Z.vorausErste.wert)} by ${en.d(`${j}-06-01`)}, ${en.p(Z.vorausZweite.wert)} by ${en.d(`${j}-09-01`)}, ${en.p(Z.vorausDritte.wert)} by ${en.d(`${j}-12-01`)}, the balance by ${en.d(`${j + 1}-03-01`)}`,
    kopf: ["Method", "Calculation", "Tax", "Comparison"],
    wegAktien: "Authorised shares method",
    wegKapital: "Assumed par value capital method",
    wegOhneNennwert: "Assumed capital method for shares without par value",
    aktienWort: (n: number, a: string) => `${a} ${n === 1 ? "share" : "shares"}`,
    ausgegebenWort: (n: number, a: string) => `${a} ${n === 1 ? "issued share" : "issued shares"}`,
    rechnungAktienMin: (a: string) => `${a}: minimum tax (${en.z(Z.aktienMindestBis.wert)} shares or fewer)`,
    rechnungAktien2: (a: string) => `${a}: band from ${en.z(Z.aktienMindestBis.wert + 1)} to ${en.z(Z.aktienStufe2Bis.wert)} shares`,
    rechnungAktien: (a: string, n: string, gedeckelt: boolean) => `${a}: ${en.u(Z.aktienStufe2.wert)} for the first ${en.z(Z.aktienStufe2Bis.wert)}, plus ${n} × ${en.u(Z.aktienJeBlock.wert)} for each further ${en.z(Z.aktienBlock.wert)}${gedeckelt ? "; capped at the maximum" : ""}`,
    rechnungKapital: (verm: string, ausg: string, ang: string, aktien: string, par: string, kap: string, ueber: boolean) =>
      `${verm} gross assets ÷ ${ausg} = ${ang} per share; ${aktien} × ${par}${ueber ? " (own par value, as it is higher)" : ""} = ${kap} capital`,
    kapitalSchluss: (mio: string, gedeckelt: boolean, min: boolean) => (min ? " → minimum tax" : gedeckelt ? " → capped at the maximum" : ` → ${mio} × ${en.u(Z.kapitalJeMillion.wert)}`),
    rechnungOhneNennwert: (aktien: string, kap: string) => `${aktien} without par value × ${en.u(Z.ohneNennwertJeAktie.wert)} = ${kap} assumed capital`,
    ohneNennwertStufe: (stufe: 1 | 2 | 3, n: string) => (stufe === 1 ? `; ${en.u(Z.ohneNennwertMindestBis.wert)} or less: ${en.u(Z.ohneNennwertMindest.wert)}`
      : stufe === 2 ? `; band above ${en.u(Z.ohneNennwertMindestBis.wert)} to ${en.u(Z.ohneNennwertStufe2Bis.wert)}: ${en.u(Z.ohneNennwertStufe2.wert)}`
      : `; ${en.u(Z.ohneNennwertStufe2.wert)} for the first million, plus ${n} × ${en.u(Z.ohneNennwertJeBlock.wert)} for each further million`),
    ohneNennwertSchluss: (min: boolean, gedeckelt: boolean) => (min ? ` → minimum tax of this method ${en.u(Z.kapitalMindest.wert)}` : gedeckelt ? " → capped at the maximum" : ""),
    nichtBerechenbar: "cannot be calculated: no issued shares entered",
    vergleich: { niedriger: "lower — applies", hoeher: "higher", gleich: "equal — applies", nicht: "does not apply", fehlt: "—" },
    ampelRot: (s: string) => `With your details the tax is ${s}. For a tax of ${en.u(Z.vorauszahlungAb.wert)} or more, Delaware requires estimated payments during the tax year itself.`,
    ampelGelb: (a: string, k: string) => `Under the authorised shares method it would be ${a}. The lower amount of ${k} applies when the annual report states the issued shares and gross assets.`,
    ampelGruen: (s: string) => `With your details the authorised shares method applies: ${s}.`,
    ampelWiderspruch: (a: string, g: string) => `You entered more issued shares (${a}) than authorised shares (${g}). A corporation can issue at most what its certificate of incorporation authorises — please check both figures.`,
    hinweiseCorp: (j: number) => [
      "Calculated for one class of shares. With several classes at different par values, Delaware calculates each class separately.",
      "In the year of incorporation the tax is apportioned by days (8 Del. C. § 503(d)); Delaware also apportions the tax if the number of shares or the par value changes during the year.",
      `The tax is at most ${en.u(Z.hoechst.wert)}. A large corporate filer pays ${en.u(Z.grossFiler.wert)} instead of this maximum.`,
      "If tax or annual report remain outstanding for one year, the charter of the corporation becomes void (8 Del. C. § 510).",
      `The dates belong to the selected tax year ${j}.`,
    ],
    hinweisOhneNennwert: "For shares without par value, the authorised shares method always gives the lower amount (Division of Corporations).",
    hinweisGrossNicht: (s: string) => `Large corporate filer: the fixed tax of ${en.u(Z.grossFiler.wert)} only replaces the maximum of ${en.u(Z.hoechst.wert)}. With your details it remains ${s}.`,
    terminCorp: "Delaware: annual report and franchise tax",
    terminCorpText: (s: string, b: string, g: string) => `Tax ${s} and annual report ${b}, together ${g}.`,
    terminVoraus: (nr: number, p: number) => `Delaware franchise tax: ${["first", "second", "third"][nr]} estimated payment (${en.p(p)})`,
    terminVorausText: (b: string, j: number) => `${b} towards the tax for tax year ${j}.`,
    terminRest: "Delaware: annual report and balance of the franchise tax",
    terminRestText: (r: string, b: string) => `Balance of the tax ${r} and annual report ${b}.`,
    llcSteuer: (j: number) => `Annual tax for tax year ${j}`,
    llcBericht: "Annual report",
    llcBerichtWert: "none — only the fixed annual tax applies",
    llcKopf: ["Tax year", "Annual tax", "Due on"],
    llcAmpel: (s: string, j: number) => `Fixed annual tax: ${s} for tax year ${j}, the same with or without revenue.`,
    llcHinweise: (j: number) => [
      `From tax year ${Z.llcNeuAbJahr.wert} the tax is ${en.u(Z.llcAb2026.wert)} (House Bill 400, signed on ${en.d(HB400_UNTERZEICHNET)}); for tax year ${Z.llcNeuAbJahr.wert - 1} it was ${en.u(Z.llcBis2025.wert)}.`,
      "The tax is charged for every year in which the entity is on the register, even without any business.",
      `The date belongs to the selected tax year ${j}.`,
    ],
    terminLlc: (j: number) => `Delaware: LLC annual tax (tax year ${j})`,
    terminLlcText: (s: string, j: number) => `${s} annual tax for tax year ${j}; if late, ${en.u(Z.verzugStrafe.wert)} penalty and ${en.p(Z.verzugProzentMonat.wert)} a month.`,
    stand: (d: string) => `Figures as at ${d}, according to the Division of Corporations and the Delaware Code.`,
  },
} as const;

// ── Rechnen ─────────────────────────────────────────────────────────────────
function rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp];
  const usd = (n: number) => usdText(n, sp);
  const jahr = Number(e.steuerjahr);
  const standSatz = t.stand(datumText(STAND, sp));

  if (e.art === "llc") {
    const steuer = llcSteuer(jahr);
    const faellig = `${jahr + 1}-06-01`;
    const jahre = [2025, 2026, 2027];
    return {
      ampel: { stufe: "gruen", text: t.llcAmpel(usd(steuer), jahr) },
      zeilen: [
        { label: t.llcSteuer(jahr), wert: usd(steuer) },
        { label: t.llcBericht, wert: t.llcBerichtWert },
        { label: t.faellig, wert: datumText(faellig, sp) },
        { label: t.verzug, wert: t.verzugText },
      ],
      tabelle: { kopf: [...t.llcKopf], zeilen: jahre.map((j) => [String(j), usd(llcSteuer(j)), datumText(`${j + 1}-06-01`, sp)]), hervor: jahre.indexOf(jahr) },
      hinweise: [...t.llcHinweise(jahr), standSatz],
      termine: [{ titel: t.terminLlc(jahr), datum: faellig, text: t.terminLlcText(usd(steuer), jahr), schluessel: "llc" }],
    };
  }

  // Corporation
  const aktien = Number(e.aktien);
  const ohneNennwert = e["ohne-nennwert"] === true;
  const nennwert = Number(e.nennwert);
  const ausgegeben = Number(e.ausgegeben);
  const vermoegen = Number(e.vermoegen);
  const gross = e.grossfiler === true;
  const zahl = (n: number) => zahlText(n, sp);
  const aktienText = t.aktienWort(aktien, zahl(aktien));

  // Weg 1: nach genehmigten Aktien
  const sAktien = steuerNachAktien(aktien);
  const n = bloecke(aktien);
  const rechnungAktien = aktien <= Z.aktienMindestBis.wert ? t.rechnungAktienMin(aktienText)
    : aktien <= Z.aktienStufe2Bis.wert ? t.rechnungAktien2(aktienText)
    : t.rechnungAktien(aktienText, zahl(n), Z.aktienStufe2.wert + n * Z.aktienJeBlock.wert > Z.hoechst.wert);

  // Weg 2: nach angenommenem Kapital — bei Aktien ohne Nennwert mit 100 $ je Aktie, sonst über das Bruttovermögen.
  let kapitalSteuer: number | null = null;
  let rechnungKapital: string = t.nichtBerechenbar;
  if (ohneNennwert) {
    const o = steuerOhneNennwert(aktien);
    kapitalSteuer = o.steuer;
    rechnungKapital = t.rechnungOhneNennwert(aktienText, usd(o.kapital)) + t.ohneNennwertStufe(o.stufe, zahl(o.bloecke))
      + t.ohneNennwertSchluss(o.roh < Z.kapitalMindest.wert, o.roh > Z.hoechst.wert);
  } else {
    const kap = nennwertKapital([{ aktien, nennwert }], vermoegen, ausgegeben);
    if (kap) {
      const sKapital = steuerNachKapital(kap.kapitalMikro);
      kapitalSteuer = sKapital.steuer;
      const ueber = nennwert > kap.angenommen;
      const par = ueber ? nennwert : kap.angenommen;
      const kapital = kap.kapitalMikro / 1e6;
      const min = sKapital.millionen * Z.kapitalJeMillion.wert <= Z.kapitalMindest.wert;
      // Bleibt nach dem Cent noch ein Rest (Kapital knapp über einer vollen Million), steht er da — sonst wirkte „→ 3 × 400 $“ bei „2.000.000 $“ falsch.
      const kapitalText = kap.kapitalMikro % 1e4 === 0 || kapital >= 1e12 ? usd(kapital) : usdGenau(kapital, sp);
      rechnungKapital = t.rechnungKapital(usd(vermoegen), t.ausgegebenWort(ausgegeben, zahl(ausgegeben)), usdGenau(kap.angenommen, sp), aktienText, usdGenau(par, sp), kapitalText, ueber)
        + t.kapitalSchluss(zahl(sKapital.millionen), sKapital.millionen * Z.kapitalJeMillion.wert > Z.hoechst.wert, min);
    }
  }

  const niedriger = kapitalSteuer === null ? sAktien : Math.min(sAktien, kapitalSteuer);
  const steuer = steuerMitGrossFiler(niedriger, gross);
  const grossGreift = steuer !== niedriger;
  const bericht = Z.bericht.wert;
  const faellig = `${jahr + 1}-03-01`;
  const voraus = steuer >= Z.vorauszahlungAb.wert;
  const widerspruch = !ohneNennwert && ausgegeben > aktien;

  // Tabelle: beide Rechenwege, der niedrigere hervorgehoben (beim Large Corporate Filer statt des Höchstbetrags: keiner).
  const vergleich = (eigen: number | null, ander: number | null): string => {
    if (eigen === null) return t.vergleich.fehlt;
    if (grossGreift) return t.vergleich.nicht;
    if (ander === null) return t.vergleich.niedriger;
    return eigen < ander ? t.vergleich.niedriger : eigen > ander ? t.vergleich.hoeher : t.vergleich.gleich;
  };
  const zeilenTabelle = [
    [t.wegAktien, rechnungAktien, usd(sAktien), vergleich(sAktien, kapitalSteuer)],
    [ohneNennwert ? t.wegOhneNennwert : t.wegKapital, rechnungKapital, kapitalSteuer === null ? t.vergleich.fehlt : usd(kapitalSteuer), vergleich(kapitalSteuer, sAktien)],
  ];
  const hervor = grossGreift ? undefined : kapitalSteuer !== null && kapitalSteuer < sAktien ? 1 : 0;

  const massHinweis = grossGreift ? t.gross : kapitalSteuer === null ? t.nurAktien : kapitalSteuer === sAktien ? t.gleich : t.niedriger;
  const zeilen: NonNullable<WerkzeugErgebnis["zeilen"]> = [
    { label: t.aktien, wert: usd(sAktien) },
    { label: t.kapital, wert: kapitalSteuer === null ? t.vergleich.fehlt : usd(kapitalSteuer) },
    { label: t.massgeblich, wert: usd(steuer), hinweis: massHinweis, haupt: true },
    { label: t.bericht, wert: usd(bericht) },
    { label: t.summe, wert: usd(steuer + bericht) },
    { label: t.faellig, wert: datumText(faellig, sp) },
    ...(voraus ? [{ label: t.vorauszahlung, wert: t.vorausText(jahr) }] : []),
    { label: t.verzug, wert: t.verzugText },
  ];

  // Einschätzung: zuerst widersprüchliche Angaben, dann Vorauszahlungen, dann der niedrigere Weg.
  const ampel: WerkzeugErgebnis["ampel"] = widerspruch ? { stufe: "gelb", text: t.ampelWiderspruch(zahl(ausgegeben), zahl(aktien)) }
    : voraus ? { stufe: "rot", text: t.ampelRot(usd(steuer)) }
    : kapitalSteuer !== null && kapitalSteuer < sAktien ? { stufe: "gelb", text: t.ampelGelb(usd(sAktien), usd(kapitalSteuer)) }
    : { stufe: "gruen", text: t.ampelGruen(usd(steuer)) };

  // Termine: ab 5.000 $ drei Vorauszahlungen im Steuerjahr und der Rest am 1. März, sonst ein Termin.
  const cent = (x: number) => Math.round(x * 100) / 100;
  const teil = [Z.vorausErste.wert, Z.vorausZweite.wert, Z.vorausDritte.wert].map((p) => cent((steuer * p) / 100));
  const termine: NonNullable<WerkzeugErgebnis["termine"]> = voraus
    ? [
      { titel: t.terminVoraus(0, Z.vorausErste.wert), datum: `${jahr}-06-01`, text: t.terminVorausText(usd(teil[0]), jahr), schluessel: "voraus-1" },
      { titel: t.terminVoraus(1, Z.vorausZweite.wert), datum: `${jahr}-09-01`, text: t.terminVorausText(usd(teil[1]), jahr), schluessel: "voraus-2" },
      { titel: t.terminVoraus(2, Z.vorausDritte.wert), datum: `${jahr}-12-01`, text: t.terminVorausText(usd(teil[2]), jahr), schluessel: "voraus-3" },
      { titel: t.terminRest, datum: faellig, text: t.terminRestText(usd(cent(steuer - teil[0] - teil[1] - teil[2])), usd(bericht)), schluessel: "rest" },
    ]
    : [{ titel: t.terminCorp, datum: faellig, text: t.terminCorpText(usd(steuer), usd(bericht), usd(steuer + bericht)), schluessel: "bericht" }];

  return {
    ampel,
    zeilen,
    tabelle: { kopf: [...t.kopf], zeilen: zeilenTabelle, ...(hervor === undefined ? {} : { hervor }) },
    hinweise: [
      ...(ohneNennwert ? [t.hinweisOhneNennwert] : []),
      ...(gross && !grossGreift ? [t.hinweisGrossNicht(usd(steuer))] : []),
      ...t.hinweiseCorp(jahr),
      standSatz,
    ],
    termine,
  };
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
const nurCorp = { feld: "art", ist: ["corporation"] };
/** Nur bei Aktien MIT Nennwert (das Feld „ohne-nennwert“ selbst erscheint nur bei einer Corporation). */
const nurMitNennwert = { feld: "ohne-nennwert", ist: [false] };

export const WERKZEUG = definiereWerkzeug({
  key: "delaware-franchise-tax",
  felder: [
    { key: "art", typ: "auswahl", label: { de: "Rechtsform in Delaware", en: "Legal form in Delaware" },
      optionen: [{ key: "corporation", label: { de: "Corporation (Inc.)", en: "Corporation (Inc.)" } }, { key: "llc", label: { de: "LLC, LP oder GP", en: "LLC, LP or GP" } }] },
    { key: "steuerjahr", typ: "auswahl", label: { de: "Steuerjahr", en: "Tax year" },
      hilfe: { de: "Das Kalenderjahr, für das die Steuer gilt; fällig ist sie im Jahr danach.", en: "The calendar year the tax is for; it is due in the following year." },
      optionen: ["2025", "2026", "2027"].map((j) => ({ key: j, label: { de: j, en: j } })) },
    { key: "aktien", typ: "zahl", min: 1, max: 10_000_000_000, schritt: 1, einheit: { de: "Aktien", en: "shares" }, zeigeWenn: nurCorp,
      label: { de: "Genehmigte Aktien (authorized shares)", en: "Authorised shares" },
      hilfe: { de: "Die Zahl in der Gründungsurkunde (Certificate of Incorporation), nicht die ausgegebenen Aktien.", en: "The number in the certificate of incorporation, not the issued shares." } },
    { key: "ohne-nennwert", typ: "ja-nein", zeigeWenn: nurCorp,
      label: { de: "Aktien ohne Nennwert (no par value)", en: "Shares without par value (no par)" },
      hilfe: {
        de: `Ja, wenn die Gründungsurkunde Aktien ohne Nennwert vorsieht. Dann zählt jede Aktie mit ${de.u(Z.ohneNennwertJeAktie.wert)} (8 Del. C. § 503(a)).`,
        en: `Yes if the certificate of incorporation provides for shares without par value. Each share then counts as ${en.u(Z.ohneNennwertJeAktie.wert)} (8 Del. C. § 503(a)).`,
      } },
    { key: "nennwert", typ: "zahl", min: 0.000001, max: 1_000, schritt: 0.000001, waehrung: "USD", zeigeWenn: nurMitNennwert,
      label: { de: "Nennwert je Aktie (par value)", en: "Par value per share" },
      hilfe: { de: `Steht ebenfalls in der Gründungsurkunde, etwa ${usdGenau(0.00001, "de")} je Aktie.`, en: `Also stated in the certificate of incorporation, for example ${usdGenau(0.00001, "en")} per share.` } },
    { key: "ausgegeben", typ: "zahl", min: 0, max: 10_000_000_000, schritt: 1, einheit: { de: "Aktien", en: "shares" }, zeigeWenn: nurMitNennwert,
      label: { de: "Ausgegebene Aktien (issued shares)", en: "Issued shares" },
      hilfe: { de: "Alle ausgegebenen Aktien zum Jahresende, auch eigene Aktien im Bestand (treasury shares).", en: "All shares issued at the year end, including treasury shares." } },
    { key: "vermoegen", typ: "zahl", min: 0, max: 10_000_000_000_000, schritt: 1, waehrung: "USD", zeigeWenn: nurMitNennwert,
      label: { de: "Bruttovermögen (gross assets)", en: "Gross assets" },
      hilfe: { de: "Summe der Aktiva laut Form 1120, Schedule L, für das Geschäftsjahr, das im Steuerjahr endet.", en: "Total assets from Form 1120, Schedule L, for the financial year ending in the tax year." } },
    { key: "grossfiler", typ: "ja-nein", zeigeWenn: nurCorp,
      label: { de: "Large Corporate Filer", en: "Large corporate filer" },
      hilfe: {
        de: `Nur wenn alles zutrifft: Aktien an einer nationalen Börse notiert, Umsatz oder Vermögen von mindestens ${de.mio(Z.grossSchwelle.wert)} und Umsatz und Vermögen von je mindestens ${de.mio(Z.grossSchwelleJe.wert)} (8 Del. C. § 503(c)).`,
        en: `Only if all of this applies: shares listed on a national securities exchange, revenue or assets of at least ${en.mio(Z.grossSchwelle.wert)}, and revenue and assets of at least ${en.mio(Z.grossSchwelleJe.wert)} each (8 Del. C. § 503(c)).`,
      } },
  ],
  // Das Beispiel, das Google liest: die typische Start-up-Corporation mit zehn Millionen genehmigten Aktien.
  vorgabe: { art: "corporation", steuerjahr: "2026", aktien: 10_000_000, "ohne-nennwert": false, nennwert: 0.00001, ausgegeben: 8_000_000, vermoegen: 250_000, grossfiler: false },
  // Zusammen erreichen Vorgabe und Beispiele jeden Textzweig von rechne — sonst sähen die Wortwände ihn nie.
  beispiele: [
    // Mindeststeuer nach Aktien (5.000 Aktien) — der Weg nach Aktien ist niedriger.
    { art: "corporation", steuerjahr: "2026", aktien: 5_000, nennwert: 0.0001, ausgegeben: 5_000, vermoegen: 10_000 },
    // Stufe 5.001 bis 10.000 Aktien (7.500 Aktien → 250 $).
    { art: "corporation", steuerjahr: "2027", aktien: 7_500, nennwert: 0.001, ausgegeben: 7_000, vermoegen: 50_000 },
    // Amtliches Beispiel 10.005 Aktien → 335 $.
    { art: "corporation", steuerjahr: "2025", aktien: 10_005, nennwert: 0.01, ausgegeben: 10_005, vermoegen: 1_500_000 },
    // Kapital knapp über zwei Millionen (2.000.000,00025 $) → drei angefangene Millionen, 1.200 $.
    { art: "corporation", steuerjahr: "2026", aktien: 10_005, nennwert: 0.01, ausgegeben: 10_005, vermoegen: 2_000_000 },
    // Hohes Kapital: 32.000 $ nach Kapital, Vorauszahlungen werden fällig.
    { art: "corporation", steuerjahr: "2026", aktien: 20_000_000, nennwert: 0.001, ausgegeben: 15_000_000, vermoegen: 60_000_000 },
    // Keine ausgegebenen Aktien: nur der Weg nach Aktien ist möglich.
    { art: "corporation", steuerjahr: "2027", aktien: 1_500, nennwert: 0.000001, ausgegeben: 0, vermoegen: 0 },
    // Eigener Nennwert über dem angenommenen.
    { art: "corporation", steuerjahr: "2026", aktien: 3_000_000, nennwert: 1, ausgegeben: 2_000_000, vermoegen: 1_000_000 },
    // Mehr ausgegebene als genehmigte Aktien: Einschätzung gelb, bitte prüfen.
    { art: "corporation", steuerjahr: "2026", aktien: 1_000, nennwert: 0.0001, ausgegeben: 50_000, vermoegen: 20_000 },
    // Höchstwerte: beide Wege gedeckelt.
    { art: "corporation", steuerjahr: "2026", aktien: 10_000_000_000, nennwert: 1_000, ausgegeben: 1, vermoegen: 10_000_000_000_000 },
    // Aktien ohne Nennwert: 10 Mio. → 1.000.000.000 $ angenommenes Kapital → 85.165 $ auf beiden Wegen (gleich hoch).
    { art: "corporation", steuerjahr: "2026", aktien: 10_000_000, "ohne-nennwert": true },
    // Ohne Nennwert, Stufe bis 500.000 $ (1.500 Aktien → 175 $ → Mindeststeuer dieses Wegs 400 $).
    { art: "corporation", steuerjahr: "2025", aktien: 1_500, "ohne-nennwert": true },
    // Ohne Nennwert, Stufe bis 1.000.000 $ (7.500 Aktien → 250 $ → 400 $).
    { art: "corporation", steuerjahr: "2026", aktien: 7_500, "ohne-nennwert": true },
    // Ohne Nennwert, Höchstwert: gedeckelt.
    { art: "corporation", steuerjahr: "2026", aktien: 10_000_000_000, "ohne-nennwert": true },
    // Large Corporate Filer, gedeckelt: statt 200.000 $ → 250.000 $.
    { art: "corporation", steuerjahr: "2026", aktien: 900_000_000, nennwert: 0.0001, ausgegeben: 600_000_000, vermoegen: 900_000_000_000, grossfiler: true },
    // Large Corporate Filer angekreuzt, aber kleine Steuer: es bleibt beim niedrigeren Weg (175 $).
    { art: "corporation", steuerjahr: "2026", aktien: 1_500, nennwert: 0.0001, ausgegeben: 1_000, vermoegen: 5_000, grossfiler: true },
    // LLC alt, neu, später.
    { art: "llc", steuerjahr: "2025" },
    { art: "llc", steuerjahr: "2026" },
    { art: "llc", steuerjahr: "2027" },
    // Fremde Eingabe: alles außerhalb der Grenzen → gesäubert.
    { art: "gibt-es-nicht", steuerjahr: "1999", aktien: -5, nennwert: "abc", ausgegeben: Number.NaN, vermoegen: Infinity, "ohne-nennwert": "ja" },
  ],
  rechne,
  zahlen: Z,
  quellen: [Q.rechner, Q.steuern, Q.llc, Q.gesetz, Q.hb400],
  // Amtliche Rechenbeispiele (corp.delaware.gov/frtaxcalc, 8 Del. C. § 503) und die Grenzen — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    { name: "frtaxcalc: 10.005 Aktien → 335 $", pruefe: () => (steuerNachAktien(10_005) === 335 ? null : `${steuerNachAktien(10_005)} statt 335`) },
    { name: "frtaxcalc: 100.000 Aktien → 1.015 $", pruefe: () => (steuerNachAktien(100_000) === 1_015 ? null : `${steuerNachAktien(100_000)} statt 1015`) },
    { name: "frtaxcalc: Stufen 5.000 → 175 $, 5.001 → 250 $, 7.500 → 250 $, 10.000 → 250 $", pruefe: () => { const r = [5_000, 5_001, 7_500, 10_000].map(steuerNachAktien).join(); return r === "175,250,250,250" ? null : r; } },
    {
      name: "frtaxcalc: zwei Gattungen, 1.000.000 $ Bruttovermögen, 485.000 ausgegeben → 2,061856 $; 3.311.856 $; 1.600 $",
      pruefe: () => {
        const k = nennwertKapital([{ aktien: 1_000_000, nennwert: 1 }, { aktien: 250_000, nennwert: 5 }], 1_000_000, 485_000);
        if (!k) return "nicht berechenbar";
        const s = steuerNachKapital(k.kapitalMikro).steuer;
        return k.angenommen === 2.061856 && k.kapitalMikro === 3_311_856e6 && s === 1_600 ? null : `angenommen ${k.angenommen}, Kapital ${k.kapitalMikro / 1e6}, Steuer ${s}`;
      },
    },
    { name: "Mindeststeuer 400 $ unter einer Million, genau eine Million → 400 $, eine Million und ein Cent → 800 $", pruefe: () => { const r = [steuerNachKapital(312_500e6).steuer, steuerNachKapital(1e12).steuer, steuerNachKapital(1e12 + 1e4).steuer].join(); return r === "400,400,800" ? null : r; } },
    { name: "Höchstbetrag 200.000 $ auf allen Wegen", pruefe: () => (steuerNachAktien(10_000_000_000) === 200_000 && steuerNachKapital(1e21).steuer === 200_000 && steuerOhneNennwert(10_000_000_000).steuer === 200_000 ? null : "Höchstbetrag nicht gehalten") },
    { name: "Ausgegebene Aktien 0 → Kapitalweg nicht berechenbar", pruefe: () => (nennwertKapital([{ aktien: 1_000, nennwert: 0.000001 }], 5_000, 0) === null ? null : "berechnet trotz 0 ausgegebener Aktien") },
    {
      name: "§ 503(a)(2): 10.000.000 Aktien ohne Nennwert → 1.000.000.000 $ angenommenes Kapital → 85.165 $; maßgeblich 85.165 $",
      pruefe: () => {
        const o = steuerOhneNennwert(10_000_000);
        const r = WERKZEUG.rechne({ art: "corporation", aktien: 10_000_000, "ohne-nennwert": true, ausgegeben: 8_000_000, vermoegen: 250_000 }, "de");
        const mass = r.zeilen?.find((z) => z.label === T.de.massgeblich)?.wert;
        return o.kapital === 1e9 && o.steuer === 85_165 && mass === "85.165 $" ? null : `Kapital ${o.kapital}, Steuer ${o.steuer}, maßgeblich ${mass}`;
      },
    },
    { name: "§ 503(a)(2): ohne Nennwert 1.500 / 7.500 Aktien → Stufe 175 $ / 250 $, Mindeststeuer des Wegs 400 $", pruefe: () => { const a = steuerOhneNennwert(1_500); const b = steuerOhneNennwert(7_500); return a.roh === 175 && a.steuer === 400 && b.roh === 250 && b.steuer === 400 ? null : `${a.roh}/${a.steuer}, ${b.roh}/${b.steuer}`; } },
    {
      name: "frtaxcalc: „no par value stock — the authorized shares method will always result in the lesser tax“",
      pruefe: () => {
        const falsch = [1, 5_000, 5_001, 7_500, 10_000, 10_001, 40_000, 1_000_000, 10_000_000, 2_352_941_177, 10_000_000_000].find((n) => steuerNachAktien(n) > steuerOhneNennwert(n).steuer);
        return falsch === undefined ? null : `bei ${falsch} Aktien ohne Nennwert wäre der Weg nach Aktien höher`;
      },
    },
    { name: "LLC: 300 $ für 2025, 400 $ ab 2026 (HB 400)", pruefe: () => (llcSteuer(2025) === 300 && llcSteuer(2026) === 400 && llcSteuer(2027) === 400 ? null : `${llcSteuer(2025)}/${llcSteuer(2026)}`) },
    {
      name: "§ 503(c)(4): Large Corporate Filer gedeckelt → 250.000 $, mit kleiner Steuer → unverändert 175 $",
      pruefe: () => {
        const mass = (e: WerkzeugEingabe) => WERKZEUG.rechne(e, "de").zeilen?.find((z) => z.label === T.de.massgeblich)?.wert;
        const gedeckelt = mass({ art: "corporation", grossfiler: true, aktien: 10_000_000_000, nennwert: 1_000, ausgegeben: 1, vermoegen: 10_000_000_000_000 });
        const klein = mass({ art: "corporation", grossfiler: true, aktien: 1_500, ausgegeben: 0 });
        return gedeckelt === "250.000 $" && klein === "175 $" ? null : `gedeckelt ${gedeckelt}, klein ${klein}`;
      },
    },
  ],
});
