// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: DELAWARE FRANCHISE TAX — CORPORATION UND LLC (25.11.2026, E-530)
// Das Muster für alle Werkzeuge der Ratgeber (Anleitung: shared/fiaon-global-seiten/werkzeuge/kern.ts).
//
// Was es rechnet:
//   · Corporation: beide Rechenwege des Staats nebeneinander — nach genehmigten Aktien (Authorized Shares Method) und
//     nach angenommenem Nennwert-Kapital (Assumed Par Value Capital Method). Maßgeblich ist der niedrigere; für einen
//     Large Corporate Filer setzt Delaware 250.000 $ fest. Dazu Jahresbericht (50 $), Fälligkeit am 1. März, ab
//     5.000 $ die Vorauszahlungen im Steuerjahr, die Folgen bei Verzug.
//   · LLC, LP und GP: die feste Jahressteuer je Steuerjahr (300 $ bis 2025, 400 $ ab 2026), fällig am 1. Juni.
//
// Geprüft am 25.11.2026 an den amtlichen Texten:
//   · corp.delaware.gov/frtaxcalc: 175 $ bis 5.000 Aktien, 250 $ für 5.001–10.000, je weitere 10.000 oder Teil davon
//     85 $; 400 $ je angefangene Million angenommenes Nennwert-Kapital, mindestens 400 $; höchstens 200.000 $ für
//     beide Wege; angenommener Nennwert = Bruttovermögen ÷ ausgegebene Aktien, auf sechs Stellen; Vorauszahlungen ab
//     5.000 $: 40 % am 1. Juni, 20 % am 1. September, 20 % am 1. Dezember, Rest am 1. März. Amtliche Beispiele:
//     10.005 Aktien → 335 $, 100.000 Aktien → 1.015 $, zwei Gattungen mit 1.000.000 $ Bruttovermögen → 1.600 $
//     (siehe `proben` unten — der Prüfstand rechnet sie bei jedem Lauf nach).
//   · corp.delaware.gov/paytaxes: Annual Report 50 $ (nicht befreite inländische Corporation), fällig am 1. März;
//     Verzug 200 $ plus 1,5 % je Monat auf Steuer und Strafe; Large Corporate Filer 250.000 $.
//   · Delaware Code Title 8 § 503 (Large Corporate Filer: börsennotiert und Umsatz oder Vermögen ab 750 Mio. $),
//     § 504 (1,5 % je Monat), § 510 (nach einem Jahr ohne Zahlung oder Bericht wird die Satzung nichtig).
//   · corp.delaware.gov/alt-entitytaxinstructions: LLC, LP und GP zahlen 400 $, fällig am 1. Juni für das Vorjahr,
//     kein Jahresbericht; Verzug 200 $ plus 1,5 % je Monat. House Bill 400 (unterzeichnet am 21.05.2026): 300 $ → 400 $
//     ab dem Steuerjahr 2026, erstmals fällig am 01.06.2027 (siehe auch fakten.ts, STAAT.delaware.jahrAlt).
// Wortwand: kein „Zins“ neben „1,5 %“ (Leitfaden), keine Frist mit Ziffer vor Tagen/Monaten — Fälligkeit als Datum,
// kein „sparen“ (Steuerversprechen), kein „empfohlen“: Der niedrigere Weg ist „maßgeblich“, nicht „empfohlen“.
// ═══════════════════════════════════════════════════════════════════════════
import { definiereWerkzeug, datumText, prozentText, usdGenau, usdText, zahlText, type WerkzeugErgebnis, type WerkzeugEingabe, type WerkzeugSprache } from "./kern";

/** Tag der Prüfung an den amtlichen Texten. */
const STAND = "2026-11-25";

const Q = {
  rechner: { titel: "Delaware Division of Corporations — How to Calculate Franchise Taxes", url: "https://corp.delaware.gov/frtaxcalc/" },
  steuern: { titel: "Delaware Division of Corporations — Franchise Taxes", url: "https://corp.delaware.gov/paytaxes/" },
  llc: { titel: "Delaware Division of Corporations — Alternative Entity Tax", url: "https://corp.delaware.gov/alt-entitytaxinstructions/" },
  gesetz: { titel: "Delaware Code, Title 8, Chapter 5 — Corporation Franchise Tax", url: "https://delcode.delaware.gov/title8/c005/index.html" },
  hb400: { titel: "Delaware General Assembly — House Bill 400", url: "https://legis.delaware.gov/BillDetail/143069" },
} as const;

/** Die Zahlen des Staats — jede mit Quelle und Stand. */
const Z = {
  aktienMindest: { wert: 175, quelle: Q.rechner.url, stand: STAND },
  aktienMindestBis: { wert: 5_000, quelle: Q.rechner.url, stand: STAND },
  aktienStufe2: { wert: 250, quelle: Q.rechner.url, stand: STAND },
  aktienStufe2Bis: { wert: 10_000, quelle: Q.rechner.url, stand: STAND },
  aktienJeBlock: { wert: 85, quelle: Q.rechner.url, stand: STAND },
  aktienBlock: { wert: 10_000, quelle: Q.rechner.url, stand: STAND },
  kapitalJeMillion: { wert: 400, quelle: Q.rechner.url, stand: STAND },
  kapitalMindest: { wert: 400, quelle: Q.rechner.url, stand: STAND },
  hoechst: { wert: 200_000, quelle: Q.steuern.url, stand: STAND },
  grossFiler: { wert: 250_000, quelle: Q.steuern.url, stand: STAND },
  grossSchwelle: { wert: 750_000_000, quelle: Q.gesetz.url, stand: STAND },
  bericht: { wert: 50, quelle: Q.steuern.url, stand: STAND },
  verzugStrafe: { wert: 200, quelle: Q.steuern.url, stand: STAND },
  verzugProzentMonat: { wert: 1.5, quelle: Q.gesetz.url, stand: STAND },
  vorauszahlungAb: { wert: 5_000, quelle: Q.rechner.url, stand: STAND },
  llcBis2025: { wert: 300, quelle: Q.hb400.url, stand: STAND },
  llcAb2026: { wert: 400, quelle: Q.llc.url, stand: STAND },
} as const;

// ── Die Rechenwege (rein, auch einzeln geprüft) ─────────────────────────────
/** Authorized Shares Method: 175 $ bis 5.000 Aktien, 250 $ bis 10.000, je weitere 10.000 oder Teil davon 85 $; höchstens 200.000 $. */
export function steuerNachAktien(aktien: number): number {
  if (aktien <= Z.aktienMindestBis.wert) return Z.aktienMindest.wert;
  if (aktien <= Z.aktienStufe2Bis.wert) return Z.aktienStufe2.wert;
  return Math.min(Z.hoechst.wert, Z.aktienStufe2.wert + Math.ceil((aktien - Z.aktienStufe2Bis.wert) / Z.aktienBlock.wert) * Z.aktienJeBlock.wert);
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
/** Jahressteuer einer LLC, LP oder GP für ein Steuerjahr. */
export function llcSteuer(steuerjahr: number): number {
  return steuerjahr >= 2026 ? Z.llcAb2026.wert : Z.llcBis2025.wert;
}

// ── Die Wörter ──────────────────────────────────────────────────────────────
const T = {
  de: {
    aktien: "Steuer nach genehmigten Aktien",
    kapital: "Steuer nach angenommenem Nennwert-Kapital",
    massgeblich: "Maßgebliche Steuer",
    niedriger: "der niedrigere der beiden Rechenwege",
    nurAktien: "mit Ihren Angaben ist nur dieser Rechenweg möglich",
    gross: "feste Steuer für einen Large Corporate Filer",
    bericht: "Jahresbericht (Annual Report)",
    summe: "Summe zum Stichtag",
    faellig: "Fällig am",
    vorauszahlung: "Vorauszahlungen",
    verzug: "Bei Verzug",
    verzugText: `${usdText(Z.verzugStrafe.wert, "de")} Strafe, dazu ${prozentText(Z.verzugProzentMonat.wert, "de")} je Monat auf Steuer und Strafe`,
    vorausText: (j: number) => `40 % bis ${datumText(`${j}-06-01`, "de")}, je 20 % bis ${datumText(`${j}-09-01`, "de")} und ${datumText(`${j}-12-01`, "de")}, den Rest bis ${datumText(`${j + 1}-03-01`, "de")}`,
    kopf: ["Rechenweg", "Rechnung", "Steuer", "Vergleich"],
    wegAktien: "Nach genehmigten Aktien (Authorized Shares Method)",
    wegKapital: "Nach angenommenem Nennwert-Kapital (Assumed Par Value Capital Method)",
    aktienWort: (n: number, a: string) => `${a} ${n === 1 ? "Aktie" : "Aktien"}`,
    ausgegebenWort: (n: number, a: string) => `${a} ${n === 1 ? "ausgegebene Aktie" : "ausgegebene Aktien"}`,
    rechnungAktienMin: (a: string) => `${a}: Mindeststeuer (höchstens 5.000 Aktien)`,
    rechnungAktien2: (a: string) => `${a}: Stufe 5.001 bis 10.000 Aktien`,
    rechnungAktien: (a: string, n: string, gedeckelt: boolean) => `${a}: 250 $ für die ersten 10.000, dazu ${n} × 85 $ für je weitere 10.000${gedeckelt ? "; begrenzt auf den Höchstbetrag" : ""}`,
    rechnungKapital: (verm: string, ausg: string, ang: string, aktien: string, par: string, kap: string, ueber: boolean) =>
      `${verm} Bruttovermögen ÷ ${ausg} = ${ang} je Aktie; ${aktien} × ${par}${ueber ? " (eigener Nennwert, weil höher)" : ""} = ${kap} Kapital`,
    kapitalSchluss: (mio: string, gedeckelt: boolean, min: boolean) => (min ? " → Mindeststeuer" : gedeckelt ? " → begrenzt auf den Höchstbetrag" : ` → ${mio} × 400 $`),
    nichtBerechenbar: "nicht berechenbar: Es sind keine ausgegebenen Aktien angegeben",
    vergleich: { niedriger: "niedriger — maßgeblich", hoeher: "höher", gleich: "gleich hoch — maßgeblich", nicht: "nicht maßgeblich", fehlt: "—" },
    ampelRot: (s: string) => `Mit Ihren Angaben beträgt die Steuer ${s}. Bei einer Steuer von 5.000 $ oder mehr verlangt Delaware Vorauszahlungen im Steuerjahr selbst.`,
    ampelGelb: (a: string, k: string) => `Nach genehmigten Aktien wären es ${a}. Der niedrigere Betrag von ${k} gilt, wenn der Jahresbericht die ausgegebenen Aktien und das Bruttovermögen nennt.`,
    ampelGruen: (s: string) => `Mit Ihren Angaben ergibt der Rechenweg nach genehmigten Aktien den niedrigeren Betrag: ${s}.`,
    hinweiseCorp: [
      "Gerechnet für eine Aktiengattung. Bei mehreren Gattungen mit verschiedenem Nennwert rechnet Delaware jede Gattung einzeln.",
      "Ändern sich Zahl der Aktien oder Nennwert im Laufe des Jahres, teilt Delaware die Steuer nach Tagen auf.",
      `Die Steuer beträgt höchstens ${usdText(Z.hoechst.wert, "de")}; für einen Large Corporate Filer setzt Delaware ${usdText(Z.grossFiler.wert, "de")} fest.`,
      "Bleiben Steuer oder Jahresbericht ein Jahr lang aus, wird die Satzung der Gesellschaft nichtig („void“, 8 Del. C. § 510).",
    ],
    terminCorp: "Delaware: Annual Report und Franchise Tax",
    terminCorpText: (s: string, b: string, g: string) => `Steuer ${s} und Jahresbericht ${b}, zusammen ${g}.`,
    terminVoraus: (nr: number, p: number) => `Delaware Franchise Tax: ${["erste", "zweite", "dritte"][nr]} Vorauszahlung (${p} %)`,
    terminVorausText: (b: string, j: number) => `${b} auf die Steuer des Steuerjahres ${j}.`,
    terminRest: "Delaware: Annual Report und Rest der Franchise Tax",
    terminRestText: (r: string, b: string) => `Rest der Steuer ${r} und Jahresbericht ${b}.`,
    // LLC, LP, GP
    llcSteuer: (j: number) => `Jahressteuer (Annual Tax) für das Steuerjahr ${j}`,
    llcBericht: "Jahresbericht",
    llcBerichtWert: "keiner — es bleibt bei der festen Jahressteuer",
    llcKopf: ["Steuerjahr", "Jahressteuer", "Fällig am"],
    llcAmpel: (s: string, j: number) => `Feste Jahressteuer: ${s} für das Steuerjahr ${j}, gleich hoch mit oder ohne Umsatz.`,
    llcHinweise: [
      "Seit dem Steuerjahr 2026 beträgt die Steuer 400 $ (House Bill 400, unterzeichnet am 21. Mai 2026); für das Steuerjahr 2025 waren es 300 $.",
      "Die Steuer fällt für jedes Jahr an, in dem die Gesellschaft im Register geführt wird, auch ohne Geschäft.",
    ],
    terminLlc: (j: number) => `Delaware: Annual Tax der LLC (Steuerjahr ${j})`,
    terminLlcText: (s: string, j: number) => `${s} Jahressteuer für das Steuerjahr ${j}; bei Verzug 200 $ Strafe und 1,5 % je Monat.`,
    stand: (d: string) => `Stand der Zahlen: ${d}, laut Division of Corporations und Delaware Code.`,
  },
  en: {
    aktien: "Tax under the authorised shares method",
    kapital: "Tax under the assumed par value capital method",
    massgeblich: "Tax that applies",
    niedriger: "the lower of the two methods",
    nurAktien: "with your details only this method is possible",
    gross: "fixed tax for a large corporate filer",
    bericht: "Annual report",
    summe: "Total by the deadline",
    faellig: "Due on",
    vorauszahlung: "Estimated payments",
    verzug: "If late",
    verzugText: `${usdText(Z.verzugStrafe.wert, "en")} penalty plus ${prozentText(Z.verzugProzentMonat.wert, "en")} a month on tax and penalty`,
    vorausText: (j: number) => `40% by ${datumText(`${j}-06-01`, "en")}, 20% each by ${datumText(`${j}-09-01`, "en")} and ${datumText(`${j}-12-01`, "en")}, the balance by ${datumText(`${j + 1}-03-01`, "en")}`,
    kopf: ["Method", "Calculation", "Tax", "Comparison"],
    wegAktien: "Authorised shares method",
    wegKapital: "Assumed par value capital method",
    aktienWort: (n: number, a: string) => `${a} ${n === 1 ? "share" : "shares"}`,
    ausgegebenWort: (n: number, a: string) => `${a} ${n === 1 ? "issued share" : "issued shares"}`,
    rechnungAktienMin: (a: string) => `${a}: minimum tax (5,000 shares or fewer)`,
    rechnungAktien2: (a: string) => `${a}: band from 5,001 to 10,000 shares`,
    rechnungAktien: (a: string, n: string, gedeckelt: boolean) => `${a}: $250 for the first 10,000, plus ${n} × $85 for each further 10,000${gedeckelt ? "; capped at the maximum" : ""}`,
    rechnungKapital: (verm: string, ausg: string, ang: string, aktien: string, par: string, kap: string, ueber: boolean) =>
      `${verm} gross assets ÷ ${ausg} = ${ang} per share; ${aktien} × ${par}${ueber ? " (own par value, as it is higher)" : ""} = ${kap} capital`,
    kapitalSchluss: (mio: string, gedeckelt: boolean, min: boolean) => (min ? " → minimum tax" : gedeckelt ? " → capped at the maximum" : ` → ${mio} × $400`),
    nichtBerechenbar: "cannot be calculated: no issued shares entered",
    vergleich: { niedriger: "lower — applies", hoeher: "higher", gleich: "equal — applies", nicht: "does not apply", fehlt: "—" },
    ampelRot: (s: string) => `With your details the tax is ${s}. For a tax of $5,000 or more, Delaware requires estimated payments during the tax year itself.`,
    ampelGelb: (a: string, k: string) => `Under the authorised shares method it would be ${a}. The lower amount of ${k} applies when the annual report states the issued shares and gross assets.`,
    ampelGruen: (s: string) => `With your details the authorised shares method gives the lower amount: ${s}.`,
    hinweiseCorp: [
      "Calculated for one class of shares. With several classes at different par values, Delaware calculates each class separately.",
      "If the number of shares or the par value changes during the year, Delaware apportions the tax by days.",
      `The tax is at most ${usdText(Z.hoechst.wert, "en")}; for a large corporate filer Delaware sets ${usdText(Z.grossFiler.wert, "en")}.`,
      "If tax or annual report remain outstanding for one year, the charter of the corporation becomes void (8 Del. C. § 510).",
    ],
    terminCorp: "Delaware: annual report and franchise tax",
    terminCorpText: (s: string, b: string, g: string) => `Tax ${s} and annual report ${b}, together ${g}.`,
    terminVoraus: (nr: number, p: number) => `Delaware franchise tax: ${["first", "second", "third"][nr]} estimated payment (${p}%)`,
    terminVorausText: (b: string, j: number) => `${b} towards the tax for tax year ${j}.`,
    terminRest: "Delaware: annual report and balance of the franchise tax",
    terminRestText: (r: string, b: string) => `Balance of the tax ${r} and annual report ${b}.`,
    llcSteuer: (j: number) => `Annual tax for tax year ${j}`,
    llcBericht: "Annual report",
    llcBerichtWert: "none — only the fixed annual tax applies",
    llcKopf: ["Tax year", "Annual tax", "Due on"],
    llcAmpel: (s: string, j: number) => `Fixed annual tax: ${s} for tax year ${j}, the same with or without revenue.`,
    llcHinweise: [
      "From tax year 2026 the tax is $400 (House Bill 400, signed on 21 May 2026); for tax year 2025 it was $300.",
      "The tax is charged for every year in which the entity is on the register, even without any business.",
    ],
    terminLlc: (j: number) => `Delaware: LLC annual tax (tax year ${j})`,
    terminLlcText: (s: string, j: number) => `${s} annual tax for tax year ${j}; if late, $200 penalty and 1.5% a month.`,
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
      hinweise: [...t.llcHinweise, standSatz],
      termine: [{ titel: t.terminLlc(jahr), datum: faellig, text: t.terminLlcText(usd(steuer), jahr) }],
    };
  }

  // Corporation
  const aktien = Number(e.aktien);
  const nennwert = Number(e.nennwert);
  const ausgegeben = Number(e.ausgegeben);
  const vermoegen = Number(e.vermoegen);
  const gross = e.grossfiler === true;
  const zahl = (n: number) => zahlText(n, sp);

  const sAktien = steuerNachAktien(aktien);
  const kap = nennwertKapital([{ aktien, nennwert }], vermoegen, ausgegeben);
  const sKapital = kap ? steuerNachKapital(kap.kapitalMikro) : null;
  const niedriger = sKapital ? Math.min(sAktien, sKapital.steuer) : sAktien;
  const steuer = gross ? Z.grossFiler.wert : niedriger;
  const bericht = Z.bericht.wert;
  const faellig = `${jahr + 1}-03-01`;
  const voraus = steuer >= Z.vorauszahlungAb.wert;

  // Tabelle: beide Rechenwege, der niedrigere hervorgehoben.
  const n = bloecke(aktien);
  const ungedeckeltAktien = Z.aktienStufe2.wert + n * Z.aktienJeBlock.wert;
  const aktienText = t.aktienWort(aktien, zahl(aktien));
  const rechnungAktien = aktien <= Z.aktienMindestBis.wert ? t.rechnungAktienMin(aktienText)
    : aktien <= Z.aktienStufe2Bis.wert ? t.rechnungAktien2(aktienText)
    : t.rechnungAktien(aktienText, zahl(n), ungedeckeltAktien > Z.hoechst.wert);
  let rechnungKapital: string = t.nichtBerechenbar;
  if (kap && sKapital) {
    const ueber = nennwert > kap.angenommen;
    const par = ueber ? nennwert : kap.angenommen;
    const kapital = kap.kapitalMikro / 1e6;
    const min = sKapital.millionen * Z.kapitalJeMillion.wert <= Z.kapitalMindest.wert;
    // Bleibt nach dem Cent noch ein Rest (Kapital knapp über einer vollen Million), steht er da — sonst wirkte „→ 3 × 400 $“ bei „2.000.000 $“ falsch.
    const kapitalText = kap.kapitalMikro % 1e4 === 0 || kapital >= 1e12 ? usd(kapital) : usdGenau(kapital, sp);
    rechnungKapital = t.rechnungKapital(usd(vermoegen), t.ausgegebenWort(ausgegeben, zahl(ausgegeben)), usdGenau(kap.angenommen, sp), aktienText, usdGenau(par, sp), kapitalText, ueber)
      + t.kapitalSchluss(zahl(sKapital.millionen), sKapital.millionen * Z.kapitalJeMillion.wert > Z.hoechst.wert, min);
  }
  const vergleich = (eigen: number | null, ander: number | null): string => {
    if (eigen === null) return t.vergleich.fehlt;
    if (gross) return t.vergleich.nicht;
    if (ander === null) return t.vergleich.niedriger;
    return eigen < ander ? t.vergleich.niedriger : eigen > ander ? t.vergleich.hoeher : t.vergleich.gleich;
  };
  const kapitalSteuer = sKapital?.steuer ?? null;
  const zeilenTabelle = [
    [t.wegAktien, rechnungAktien, usd(sAktien), vergleich(sAktien, kapitalSteuer)],
    [t.wegKapital, rechnungKapital, kapitalSteuer === null ? t.vergleich.fehlt : usd(kapitalSteuer), vergleich(kapitalSteuer, sAktien)],
  ];
  const hervor = gross ? undefined : kapitalSteuer !== null && kapitalSteuer < sAktien ? 1 : 0;

  const massHinweis = gross ? t.gross : kapitalSteuer === null ? t.nurAktien : t.niedriger;
  const zeilen: NonNullable<WerkzeugErgebnis["zeilen"]> = [
    { label: t.aktien, wert: usd(sAktien) },
    { label: t.kapital, wert: kapitalSteuer === null ? t.vergleich.fehlt : usd(kapitalSteuer) },
    { label: t.massgeblich, wert: usd(steuer), hinweis: massHinweis },
    { label: t.bericht, wert: usd(bericht) },
    { label: t.summe, wert: usd(steuer + bericht) },
    { label: t.faellig, wert: datumText(faellig, sp) },
    ...(voraus ? [{ label: t.vorauszahlung, wert: t.vorausText(jahr) }] : []),
    { label: t.verzug, wert: t.verzugText },
  ];

  const ampel: WerkzeugErgebnis["ampel"] = voraus ? { stufe: "rot", text: t.ampelRot(usd(steuer)) }
    : kapitalSteuer !== null && kapitalSteuer < sAktien ? { stufe: "gelb", text: t.ampelGelb(usd(sAktien), usd(kapitalSteuer)) }
    : { stufe: "gruen", text: t.ampelGruen(usd(steuer)) };

  // Termine: ab 5.000 $ drei Vorauszahlungen im Steuerjahr und der Rest am 1. März, sonst ein Termin.
  const cent = (x: number) => Math.round(x * 100) / 100;
  const termine: NonNullable<WerkzeugErgebnis["termine"]> = voraus
    ? [
      { titel: t.terminVoraus(0, 40), datum: `${jahr}-06-01`, text: t.terminVorausText(usd(cent(steuer * 0.4)), jahr) },
      { titel: t.terminVoraus(1, 20), datum: `${jahr}-09-01`, text: t.terminVorausText(usd(cent(steuer * 0.2)), jahr) },
      { titel: t.terminVoraus(2, 20), datum: `${jahr}-12-01`, text: t.terminVorausText(usd(cent(steuer * 0.2)), jahr) },
      { titel: t.terminRest, datum: faellig, text: t.terminRestText(usd(cent(steuer - cent(steuer * 0.4) - 2 * cent(steuer * 0.2))), usd(bericht)) },
    ]
    : [{ titel: t.terminCorp, datum: faellig, text: t.terminCorpText(usd(steuer), usd(bericht), usd(steuer + bericht)) }];

  return {
    ampel,
    zeilen,
    tabelle: { kopf: [...t.kopf], zeilen: zeilenTabelle, ...(hervor === undefined ? {} : { hervor }) },
    hinweise: [...t.hinweiseCorp, standSatz],
    termine,
  };
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
const nurCorp = { feld: "art", ist: ["corporation"] };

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
    { key: "nennwert", typ: "zahl", min: 0, max: 1_000, schritt: 0.000001, waehrung: "USD", zeigeWenn: nurCorp,
      label: { de: "Nennwert je Aktie (par value)", en: "Par value per share" },
      hilfe: { de: "Steht ebenfalls in der Gründungsurkunde; bei Aktien ohne Nennwert 0 eintragen.", en: "Also stated in the certificate of incorporation; enter 0 for shares without par value." } },
    { key: "ausgegeben", typ: "zahl", min: 0, max: 10_000_000_000, schritt: 1, einheit: { de: "Aktien", en: "shares" }, zeigeWenn: nurCorp,
      label: { de: "Ausgegebene Aktien (issued shares)", en: "Issued shares" },
      hilfe: { de: "Alle ausgegebenen Aktien zum Jahresende, auch eigene Aktien im Bestand (treasury shares).", en: "All shares issued at the year end, including treasury shares." } },
    { key: "vermoegen", typ: "zahl", min: 0, max: 10_000_000_000_000, schritt: 1, waehrung: "USD", zeigeWenn: nurCorp,
      label: { de: "Bruttovermögen (gross assets)", en: "Gross assets" },
      hilfe: { de: "Summe der Aktiva laut Form 1120, Schedule L, für das Geschäftsjahr, das im Steuerjahr endet.", en: "Total assets from Form 1120, Schedule L, for the financial year ending in the tax year." } },
    { key: "grossfiler", typ: "ja-nein", zeigeWenn: nurCorp,
      label: { de: "Large Corporate Filer", en: "Large corporate filer" },
      hilfe: { de: "Börsennotiert und mit Umsatz oder Vermögen von mindestens 750 Mio. $ (8 Del. C. § 503).", en: "Listed on a stock exchange and with revenue or assets of at least $750 million (8 Del. C. § 503)." } },
  ],
  // Das Beispiel, das Google liest: die typische Start-up-Corporation mit zehn Millionen genehmigten Aktien.
  vorgabe: { art: "corporation", steuerjahr: "2026", aktien: 10_000_000, nennwert: 0.00001, ausgegeben: 8_000_000, vermoegen: 250_000, grossfiler: false },
  beispiele: [
    // Mindeststeuer nach Aktien (5.000 Aktien) — der Weg nach Aktien ist niedriger.
    { art: "corporation", steuerjahr: "2026", aktien: 5_000, nennwert: 0.0001, ausgegeben: 5_000, vermoegen: 10_000, grossfiler: false },
    // Amtliches Beispiel 10.005 Aktien → 335 $.
    { art: "corporation", steuerjahr: "2025", aktien: 10_005, nennwert: 0.01, ausgegeben: 10_005, vermoegen: 1_500_000, grossfiler: false },
    // Kapital knapp über zwei Millionen (2.000.000,00025 $) → drei angefangene Millionen, 1.200 $.
    { art: "corporation", steuerjahr: "2026", aktien: 10_005, nennwert: 0.01, ausgegeben: 10_005, vermoegen: 2_000_000, grossfiler: false },
    // Hohes Kapital: 32.000 $ nach Kapital, Vorauszahlungen werden fällig.
    { art: "corporation", steuerjahr: "2026", aktien: 20_000_000, nennwert: 0.001, ausgegeben: 15_000_000, vermoegen: 60_000_000, grossfiler: false },
    // Keine ausgegebenen Aktien: nur der Weg nach Aktien ist möglich.
    { art: "corporation", steuerjahr: "2027", aktien: 1_500, nennwert: 0, ausgegeben: 0, vermoegen: 0, grossfiler: false },
    // Eigener Nennwert über dem angenommenen.
    { art: "corporation", steuerjahr: "2026", aktien: 3_000_000, nennwert: 1, ausgegeben: 2_000_000, vermoegen: 1_000_000, grossfiler: false },
    // Höchstwerte: beide Wege gedeckelt.
    { art: "corporation", steuerjahr: "2026", aktien: 10_000_000_000, nennwert: 1_000, ausgegeben: 1, vermoegen: 10_000_000_000_000, grossfiler: false },
    // Large Corporate Filer.
    { art: "corporation", steuerjahr: "2026", aktien: 900_000_000, nennwert: 0.0001, ausgegeben: 600_000_000, vermoegen: 900_000_000_000, grossfiler: true },
    // LLC alt und neu.
    { art: "llc", steuerjahr: "2025" },
    { art: "llc", steuerjahr: "2026" },
    // Fremde Eingabe: alles außerhalb der Grenzen → gesäubert.
    { art: "gibt-es-nicht", steuerjahr: "1999", aktien: -5, nennwert: "abc", ausgegeben: Number.NaN, vermoegen: Infinity },
  ],
  rechne,
  zahlen: Z,
  quellen: [Q.rechner, Q.steuern, Q.llc, Q.gesetz, Q.hb400],
  // Amtliche Rechenbeispiele (corp.delaware.gov/frtaxcalc) und die Grenzen — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    { name: "frtaxcalc: 10.005 Aktien → 335 $", pruefe: () => (steuerNachAktien(10_005) === 335 ? null : `${steuerNachAktien(10_005)} statt 335`) },
    { name: "frtaxcalc: 100.000 Aktien → 1.015 $", pruefe: () => (steuerNachAktien(100_000) === 1_015 ? null : `${steuerNachAktien(100_000)} statt 1015`) },
    { name: "frtaxcalc: Stufen 5.000 → 175 $, 5.001 → 250 $, 10.000 → 250 $", pruefe: () => ([steuerNachAktien(5_000), steuerNachAktien(5_001), steuerNachAktien(10_000)].join() === "175,250,250" ? null : [steuerNachAktien(5_000), steuerNachAktien(5_001), steuerNachAktien(10_000)].join()) },
    {
      name: "frtaxcalc: zwei Gattungen, 1.000.000 $ Bruttovermögen, 485.000 ausgegeben → 2,061856 $; 3.311.856 $; 1.600 $",
      pruefe: () => {
        const k = nennwertKapital([{ aktien: 1_000_000, nennwert: 1 }, { aktien: 250_000, nennwert: 5 }], 1_000_000, 485_000);
        if (!k) return "nicht berechenbar";
        const s = steuerNachKapital(k.kapitalMikro).steuer;
        return k.angenommen === 2.061856 && k.kapitalMikro === 3_311_856e6 && s === 1_600 ? null : `angenommen ${k.angenommen}, Kapital ${k.kapitalMikro / 1e6}, Steuer ${s}`;
      },
    },
    { name: "Mindeststeuer 400 $ unter einer Million, genau eine Million → 400 $, eine Million und ein Cent → 800 $", pruefe: () => ([steuerNachKapital(312_500e6).steuer, steuerNachKapital(1e12).steuer, steuerNachKapital(1e12 + 1e4).steuer].join() === "400,400,800" ? null : [steuerNachKapital(312_500e6).steuer, steuerNachKapital(1e12).steuer, steuerNachKapital(1e12 + 1e4).steuer].join()) },
    { name: "Höchstbetrag 200.000 $ auf beiden Wegen", pruefe: () => (steuerNachAktien(10_000_000_000) === 200_000 && steuerNachKapital(1e21).steuer === 200_000 ? null : "Höchstbetrag nicht gehalten") },
    { name: "Ausgegebene Aktien 0 → Kapitalweg nicht berechenbar", pruefe: () => (nennwertKapital([{ aktien: 1_000, nennwert: 0 }], 5_000, 0) === null ? null : "berechnet trotz 0 ausgegebener Aktien") },
    { name: "LLC: 300 $ für 2025, 400 $ ab 2026 (HB 400)", pruefe: () => (llcSteuer(2025) === 300 && llcSteuer(2026) === 400 && llcSteuer(2027) === 400 ? null : `${llcSteuer(2025)}/${llcSteuer(2026)}`) },
    { name: "Large Corporate Filer → 250.000 $", pruefe: () => { const r = WERKZEUG.rechne({ art: "corporation", grossfiler: true }, "de"); return r.zeilen?.some((z) => z.wert === "250.000 $") ? null : "250.000 $ fehlt im Ergebnis"; } },
  ],
});
