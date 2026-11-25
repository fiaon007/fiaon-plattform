// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG: E2 VISUM — RECHNER FÜR DIE INVESTITIONSSUMME (25.11.2026, E-530, FG · 63)
// Anleitung: ./kern.ts · Muster: ./delaware-franchise-tax.ts · Seite: ../e530/e2-visum-investitionssumme.ts
//
// Was es rechnet (Orientierung, nie Zusage — über das Visum entscheidet allein das US-Konsulat):
//   · die anrechenbare Investition: ausgegebene und unwiderruflich gebundene eigene Mittel, abzüglich der Darlehen,
//     die das Vermögen des Unternehmens sichert; Geld, das frei auf einem Konto liegt, zählt nicht;
//   · den Anteil an den Gesamtkosten des Vorhabens (Proportionalitätstest) und den Teil, den andere Mittel decken (nie als
//     „Fehlbetrag“: eine feste Prozentgrenze gibt es nicht);
//   · die Prüfung „mehr als marginal“ (mehr als ein MINIMALER Lebensunterhalt der Familie oder ein erheblicher
//     wirtschaftlicher Beitrag, in der Regel binnen fünf Jahren), Herkunft der Mittel und Leitung des Unternehmens;
//   · Grün nur an den amtlichen Eckpunkten: 100 % Anteil bei Gesamtkosten ab dem Beispiel des Handbuchs (100.000 $) oder die
//     Größenordnung 10 Mio. $ bei mindestens 10 %. Volle Deckung kleinerer Kosten bleibt gelb: „substantial“ hat drei Merkmale
//     (22 CFR 41.51(b)(9)(i)(A)–(C)) — neben dem Verhältnis die finanzielle Bindung und die Größe für Aufbau und Leitung;
//   · die Unterlagenliste nach dem Handbuch des Außenministeriums, getrennt nach Neugründung und Kauf.
//
// Geprüft am 25.11.2026 an den amtlichen Texten (selbst abgerufen):
//   · 9 FAM 402.9 (CT:VISA-2190 vom 17.02.2026), fam.state.gov/fam/09FAM/09FAM040209.html:
//     402.9-6(B) b. Quellen der Mittel (Ersparnisse, Schenkung, Erbschaft, Gewinne aus Wettbewerben, Darlehen gesichert durch
//     eigenes privates Vermögen); „The source of the funds need not be outside the United States“; Besitz und Kontrolle;
//     „Inheritance of a business itself does not constitute an investment“. c. Risiko; (1) Darlehen, gesichert durch das
//     Vermögen des Unternehmens, zählen nicht, „even if some personal assets are also used as collateral“; (2) Darlehen
//     gesichert durch eigenes Vermögen (zweite Grundschuld) oder auf die persönliche Unterschrift zählen. d. unwiderruflich
//     gebunden; Kauf unter der Bedingung des Visums mit Treuhand (escrow). e. kurz vor Beginn des Geschäftsbetriebs; „Mere
//     intent to invest, or possession of uncommitted funds in a bank account … will not suffice.“ f. Miete und Leasing nur in
//     Höhe einer Monatszahlung, Jahresmiete nur im Voraus bezahlt. g. Ausstattung und Warenbestand zum Kaufbetrag, Maschinen,
//     die in die USA gebracht werden. h. immaterielle Rechte, soweit ihr Wert bestimmbar ist.
//     402.9-6(D) a. einmal als erheblich anerkannt, in der Regel keine neue Prüfung ohne Wechsel der Eigentümer; b. „No set
//     dollar figure constitutes a minimum amount“ und die drei Merkmale; c. Proportionalitätstest, „inverted sliding scale“,
//     „There are no bright line percentages“, 100 % der Kosten → erheblich, Beispiel Startkosten 100.000 $ („would normally
//     qualify for a business requiring a startup cost of $100,000“); 10 Mio. $ in einem
//     Unternehmen mit 100 Mio. $ „may be considered substantial, based on the sheer magnitude“; (2) Kosten eines bestehenden
//     Unternehmens = Kaufpreis, in der Regel der Marktwert; (3) Kosten einer Neugründung = Kosten bis zur Betriebsbereitschaft.
//     402.9-6(E) marginal = „more than a minimal living“ nicht erreichbar und kein erheblicher wirtschaftlicher Beitrag;
//     binnen fünf Jahren ab Beginn des normalen Geschäftsbetriebs.
//     402.9-4(B) c. Kontrolle in der Regel mit mindestens 50 Prozent Eigentum oder operativer Leitung.
//     402.9-11(B) Unterlagenliste („meant as a guide only and is not a list of required documentation“): IV Investment
//     (A bestehend: Tax Valuation, Market Appraisal; B neu: Trade Association Statistics, Chamber of Commerce Estimates, Market
//     Surveys; C Source; D Evidence), V Marginality (Financial projections for next 5 years, payroll), VI Real & Operating.
//   · 22 CFR 41.51(b)(7) (investment, escrow), (b)(9) (substantial, inverted sliding scale), (b)(10) (marginal, fünf
//     Jahre), (b)(11) (develop and direct, mindestens 50 %), law.cornell.edu/cfr/text/22/41.51.
// Nicht übernommen (amtlich nicht belegt): Mindestsummen, Prozentgrenzen oder Stellenzahlen aus Kanzleiartikeln, die
// Einordnung von Betriebsmitteln auf dem Geschäftskonto, Anwaltshonorare als Investition (im Handbuch kein Wort dazu),
// Erfolgsquoten. Laufende Gebühren und Honorare gehören deshalb laut Feldhilfe NICHT in „bereits ausgegeben“.
// Anzeige des Anteils: nie „100 %“ ohne volle Deckung (dann „unter 100 %“), nie aufgerundet auf 0,1 % (dann „unter 0,1 %“).
// Jede Zahl steht EINMAL in Z — auch die Texte formatieren sie von dort (nie getippt; Zahlwörter über ZAHLWORT).
// Wortwand: kein „0 %“ (ein Anteil unter 0,1 % heißt „unter 0,1 %“), kein „bis zu“/„up to“, kein „empfohlen“, kein
// „einfach“, kein „Experte“ (→ Fachleute), kein „stage“, kein „unsecured“ (→ „on your personal signature“), kein „price“.
// ═══════════════════════════════════════════════════════════════════════════
import {
  definiereWerkzeug, datumText, prozentText, usdMio, usdText, zahlText,
  type WerkzeugEingabe, type WerkzeugErgebnis, type WerkzeugSprache,
} from "./kern";

/** Tag der Prüfung an den amtlichen Texten. */
const STAND = "2026-11-25";
/** Fassung des Handbuchs 9 FAM 402.9 (CT:VISA-2190). */
export const E2I_FAM_FASSUNG = "2026-02-17";

const Q = {
  fam: { titel: "U.S. Department of State — 9 FAM 402.9, Treaty Traders, Investors, and Specialty Occupations (E Visas)", url: "https://fam.state.gov/fam/09FAM/09FAM040209.html" },
  cfr4151: { titel: "22 CFR 41.51 — Treaty trader, treaty investor, or treaty alien in a specialty occupation", url: "https://www.law.cornell.edu/cfr/text/22/41.51" },
} as const;

/** Die Zahlen aus Handbuch und Verordnung — jede mit Quelle und Stand. */
const Z = {
  /** 100 % der Kosten selbst investiert: „such an investment is substantial“ (402.9-6(D) c.). */
  vollerAnteil: { wert: 100, quelle: Q.fam.url, stand: STAND },
  /** Beispiel des Handbuchs: Startkosten 100.000 $, zu 100 % investiert (402.9-6(D) c.). */
  beispielStartkosten: { wert: 100_000, quelle: Q.fam.url, stand: STAND },
  /** Beispiel des Handbuchs: 10 Mio. $ in einem Unternehmen mit 100 Mio. $ Kosten (402.9-6(D) c.). */
  beispielGrossInvest: { wert: 10_000_000, quelle: Q.fam.url, stand: STAND },
  beispielGrossKosten: { wert: 100_000_000, quelle: Q.fam.url, stand: STAND },
  /** Mehr als marginal: in der Regel binnen fünf Jahren ab Beginn des normalen Geschäftsbetriebs (22 CFR 41.51(b)(10)). */
  marginalJahre: { wert: 5, quelle: Q.cfr4151.url, stand: STAND },
  /** Unterlagenliste: Finanzplanung für die nächsten fünf Jahre (402.9-11(B) V). */
  planJahre: { wert: 5, quelle: Q.fam.url, stand: STAND },
  /** Miete und Leasing zählen in Höhe der Zahlung eines Monats (402.9-6(B) f.). */
  mieteMonate: { wert: 1, quelle: Q.fam.url, stand: STAND },
  /** Kontrolle in der Regel über mindestens 50 Prozent Eigentum (22 CFR 41.51(b)(11)). */
  kontrolleProzent: { wert: 50, quelle: Q.cfr4151.url, stand: STAND },
} as const;

// ── Die Rechnung (rein, auch einzeln geprüft) ───────────────────────────────
/** Anrechenbar: ausgegeben + unwiderruflich gebunden − Darlehen, die das Unternehmen sichert (nie unter null). */
export function anrechenbar(ausgegeben: number, gebunden: number, darlehenFirma: number): number {
  return Math.max(0, ausgegeben + gebunden - darlehenFirma);
}
/** Anteil der anrechenbaren Investition an den Gesamtkosten in Prozent, auf eine Nachkommastelle (höchstens 100). */
export function anteilProzent(investition: number, kosten: number): number {
  if (!(kosten > 0)) return 0;
  return Math.round((Math.min(investition, kosten) / kosten) * 1000) / 10;
}
/** Das Beispiel des Handbuchs zur Größe: Anteil 10 Mio. $ von 100 Mio. $ = 10 %. */
export const GROSS_ANTEIL = anteilProzent(Z.beispielGrossInvest.wert, Z.beispielGrossKosten.wert);
/** Erreicht die Investition die Größenordnung des Beispiels (mindestens 10 Mio. $ und mindestens 10 % der Kosten)?
 *  Mit dem ungerundeten Verhältnis — sonst zählten 9,95 % durch Rundung als 10 %. */
export function groessenordnung(investition: number, kosten: number): boolean {
  if (!(kosten > 0)) return false;
  return investition >= Z.beispielGrossInvest.wert && investition / kosten >= Z.beispielGrossInvest.wert / Z.beispielGrossKosten.wert;
}
/** Volle Deckung bei Gesamtkosten ab dem Beispiel des Handbuchs (100.000 $) — nur dann grün; darunter prüft das Konsulat
 *  zusätzlich Bindung und Größe (22 CFR 41.51(b)(9)(i)(B), (C)). */
export function vollAmEckpunkt(investition: number, kosten: number): boolean {
  return kosten > 0 && investition >= kosten && kosten >= Z.beispielStartkosten.wert;
}
export type MarginalStand = "mehr" | "beitrag" | "marginal" | "offen";
/** Mehr als marginal? „mehr“ = mehr als ein minimaler Lebensunterhalt; „beitrag“ = nur ein minimaler, aber Stellen geplant;
 *  „marginal“ = nur ein minimaler, keine Stellen; „offen“ = kein Plan. */
export function marginalStand(ertrag: string, stellen: number): MarginalStand {
  if (ertrag === "mehr") return "mehr";
  if (ertrag === "knapp") return stellen > 0 ? "beitrag" : "marginal";
  return "offen";
}

// ── Die Wörter (jede Zahl aus Z) ────────────────────────────────────────────
const ZAHLWORT: Record<number, { de: string; en: string }> = { 1: { de: "eines", en: "one" }, 5: { de: "fünf", en: "five" } };
const wort = (n: number, sp: WerkzeugSprache): string => ZAHLWORT[n]?.[sp] ?? zahlText(n, sp);
const fmt = (sp: WerkzeugSprache) => ({
  u: (n: number) => usdText(n, sp), z: (n: number) => zahlText(n, sp), p: (n: number) => prozentText(n, sp),
  mio: (n: number) => usdMio(n, sp), d: (iso: string) => datumText(iso, sp), w: (n: number) => wort(n, sp),
});
const de = fmt("de");
const en = fmt("en");

const T = {
  de: {
    kopf: ["Posten", "Betrag", "Einordnung"],
    pAusgegeben: "Bereits für das Unternehmen ausgegeben",
    pGebunden: "Unwiderruflich gebunden (Treuhand, Verträge)",
    pDarlehen: "Davon Darlehen, die das Vermögen des Unternehmens sichert",
    pKonto: "Frei auf einem Konto",
    pSumme: "Angerechnete Investition",
    eAusgegeben: "zählt: im Risiko des Geschäfts",
    eGebunden: "zählt, wenn die Bindung unwiderruflich ist",
    eDarlehen: "zählt nicht: ohne eigenes Risiko",
    eKonto: "zählt nicht: nicht gebunden",
    eSumme: (p: string) => `${p} der Gesamtkosten`,
    kosten: "Gesamtkosten des Vorhabens",
    kostenGruendung: "Kosten bis zur Betriebsbereitschaft",
    kostenKauf: "Kaufpreis, in der Regel der Marktwert",
    eingesetzt: "Eingesetzt",
    eingesetztHinweis: "ausgegeben und unwiderruflich gebunden",
    abgezogen: "Davon abgezogen",
    abgezogenHinweis: "Darlehen, die das Unternehmen sichert",
    kontoNicht: "Außerdem nicht angerechnet",
    kontoNichtHinweis: "Geld frei auf einem Konto",
    anrechenbar: "Angerechnete Investition",
    anteil: "Anteil an den Gesamtkosten",
    anteilHinweis: "keine feste Prozentgrenze: umgekehrt gleitende Skala",
    unter: (p: string) => `unter ${p}`,
    keinAnteil: "kein angerechneter Anteil",
    luecke: "Nicht durch Ihre angerechneten Mittel gedeckt",
    lueckeHinweis: "decken andere Mittel, etwa Darlehen, die das Unternehmen sichert; je geringer die Gesamtkosten, desto kleiner sollte dieser Teil sein",
    nichts: "nichts",
    marginal: "Mehr als marginal",
    mMehr: "nach Ihrem Plan ja: mehr als ein minimaler Lebensunterhalt Ihrer Familie",
    mBeitrag: (n: number) => `zu belegen: ein erheblicher wirtschaftlicher Beitrag, zum Beispiel über ${n === 1 ? "Ihre geplante Stelle" : `Ihre ${de.z(n)} geplanten Stellen`}`,
    mMarginal: "nach Ihren Angaben nicht belegt",
    mOffen: `offen: Geschäftsplan mit Zahlen für ${de.w(Z.planJahre.wert)} Jahre fehlt`,
    herkunft: "Herkunft der Mittel",
    herkunftJa: "lückenlos belegt",
    herkunftNein: "noch nicht lückenlos belegt",
    kontrolle: "Leitung des Unternehmens",
    kontrolleJa: `mindestens ${de.z(Z.kontrolleProzent.wert)} Prozent Eigentum oder operative Leitung`,
    kontrolleNein: "noch offen",
    // Einschätzung — immer mit dem Entscheider
    entscheidet: "Es entscheidet das US-Konsulat.",
    aWiderspruch: (d: string, e: string) => `Sie haben mehr Darlehen (${d}) angegeben, als Sie insgesamt ausgegeben und gebunden haben (${e}). Die Darlehen sind ein Teil dieser Beträge — bitte prüfen Sie beide Zahlen.`,
    aNichts: "Nach Ihren Angaben ist noch keine Investition angerechnet. Geld, das frei auf einem Konto liegt, und eine bloße Absicht genügen nach dem Handbuch des Außenministeriums nicht.",
    aNichtsDarlehen: "Nach Ihren Angaben stammen Ihre eingesetzten Mittel ganz aus Darlehen, die das Vermögen des Unternehmens sichert. Sie zählen nach dem Handbuch des Außenministeriums nicht, weil Ihr eigenes Risiko fehlt.",
    aMarginal: "Nach Ihren Angaben erwirtschaftet das Unternehmen nur einen minimalen Lebensunterhalt Ihrer Familie, und Stellen sind nicht geplant. Ein Unternehmen ohne mehr Ertrag und ohne erheblichen wirtschaftlichen Beitrag nennt das Handbuch marginal; einen solchen Beitrag zeigen Ihre Angaben nicht.",
    aUeber: (a: string, k: string) => `Ihre angerechneten Mittel (${a}) übersteigen die angegebenen Gesamtkosten (${k}). Das Konsulat misst an den tatsächlichen Kosten — prüfen Sie Ihre Kostenschätzung.`,
    aOffen: (p: string, punkte: string) => `Ihre angerechneten Mittel decken ${p} der Gesamtkosten. Nach Ihren Angaben noch offen: ${punkte}.`,
    oHerkunft: "die belegte Herkunft der Mittel",
    oKontrolle: "die Leitung des Unternehmens",
    oPlan: `der Geschäftsplan mit Zahlen für ${de.w(Z.planJahre.wert)} Jahre`,
    oBeitrag: "der Beleg des wirtschaftlichen Beitrags",
    aVoll: (p: string) => `Nach Ihren Angaben decken Ihre angerechneten Mittel die Gesamtkosten vollständig (${p}). Eine solche Investition nennt das Handbuch des Außenministeriums erheblich; sein Beispiel sind Startkosten von ${de.u(Z.beispielStartkosten.wert)}.`,
    aVollKlein: (p: string) => `Nach Ihren Angaben decken Ihre angerechneten Mittel die Gesamtkosten vollständig (${p}). Im Verhältnis zu den Kosten nennt das Handbuch das erheblich; sein Beispiel sind Startkosten von ${de.u(Z.beispielStartkosten.wert)}. Bei geringeren Kosten prüft das Konsulat zusätzlich, ob der Betrag Ihre finanzielle Bindung zeigt und genügt, das Unternehmen aufzubauen und zu lenken (22 CFR 41.51(b)(9)).`,
    aGross: (a: string, p: string) => `Nach Ihren Angaben investieren Sie ${a}, das sind ${p} der Gesamtkosten. Eine Investition von ${de.mio(Z.beispielGrossInvest.wert)} in ein Unternehmen mit ${de.mio(Z.beispielGrossKosten.wert)} Kosten kann nach dem Handbuch schon wegen ihrer Größe genügen.`,
    aAnteil: (p: string, l: string) => `Ihre angerechneten Mittel decken ${p} der Gesamtkosten; ${l} decken andere Mittel. Eine feste Prozentgrenze gibt es nicht: Je geringer die Gesamtkosten, desto höher muss Ihr Anteil sein.`,
    // Hinweise
    hDarlehen: "Darlehen, die das Vermögen des Unternehmens sichert, zählen nicht, auch wenn Sie zusätzlich private Sicherheiten stellen. Anrechenbar sind Darlehen, die Ihr eigenes privates Vermögen sichert, etwa eine Grundschuld auf Ihre Immobilie, und Darlehen allein auf Ihre persönliche Unterschrift (9 FAM 402.9-6(B)).",
    hKonto: "Geld, das frei auf einem Konto liegt, zählt erst, wenn es für das Unternehmen ausgegeben oder unwiderruflich gebunden ist, etwa auf einem Treuhandkonto, das bei Erteilung des Visums freigibt.",
    hGebunden: "Unwiderruflich gebunden heißt: Die Mittel sind fest zugesagt, etwa über ein Treuhandkonto (escrow). Wer noch investiert, steht kurz vor dem Beginn des Geschäftsbetriebs; Verträge zu unterzeichnen oder Standorte zu suchen genügt dafür nicht.",
    hKauf: "Bei einem Kauf zählt als Kosten der Kaufpreis, in der Regel der Marktwert. Ein geerbtes Unternehmen selbst ist keine Investition (9 FAM 402.9-6(B)).",
    uInvestGruendung: "Unterlagen zu Kosten und Investition (Neugründung): Statistiken von Branchenverbänden, Schätzungen von Handelskammern oder Marktstudien zu den Startkosten; Liste von Ausstattung und Warenbestand mit Rechnungen, Zahlungsbelege, Beleg der ersten Monatsmiete oder der im Voraus bezahlten Jahresmiete, Mietvertrag, Überweisungsbelege, erste Auszüge des Geschäftskontos.",
    uInvestKauf: "Unterlagen zu Kosten und Investition (Kauf): Bewertung durch einen Gutachter oder steuerliche Bewertung; unterzeichneter Kaufvertrag, Treuhandvereinbarung und Auszug des Treuhandkontos (escrow), Abschluss- und Übergabeunterlagen, Darlehensunterlagen, Steuererklärungen und Finanzberichte des Unternehmens.",
    uHerkunft: "Unterlagen zur Herkunft der Mittel: Vermögensaufstellung durch einen zugelassenen Wirtschaftsprüfer, Belege über verkaufte Immobilien oder Unternehmen und über Mieteinnahmen, Kontoauszüge mit dem Eingang der Mittel, Belege der Abbuchungen und Überweisungen, testierte Abschlüsse.",
    uMarginalGruendung: `Unterlagen zu „mehr als marginal“ (Neugründung): Finanzplanung für die nächsten ${de.w(Z.planJahre.wert)} Jahre mit einem ausführlichen Geschäftsplan; Lohnliste und Gehaltsnachweise der Beschäftigten, soweit es sie gibt.`,
    uMarginalKauf: "Unterlagen zu „mehr als marginal“ (Kauf): US-Steuererklärungen des Unternehmens, letzter Jahresabschluss, Lohnliste, Formulare W-2 und W-4, Belege der gezahlten Gehälter.",
    uBetrieb: "Unterlagen zum tätigen Unternehmen: Gewerbeerlaubnis und Genehmigungen, Rechnungen von Lieferanten, Geschäftsunterlagen, Werbematerial, Rechnungen für Strom und Telefon.",
    uLeitfaden: "Die Liste folgt dem Handbuch des Außenministeriums (9 FAM 402.9-11(B)). Dort ist sie ausdrücklich ein Leitfaden, keine Pflichtliste; das Konsulat kann jede weitere Unterlage verlangen.",
    stand: (d: string, f: string) => `Stand der Regeln: ${d}, laut 9 FAM 402.9 (Fassung vom ${f}) und 22 CFR 41.51. Das Ergebnis ist eine Orientierung nach Ihren Angaben, keine Zusage.`,
  },
  en: {
    kopf: ["Item", "Amount", "Assessment"],
    pAusgegeben: "Already spent on the business",
    pGebunden: "Irrevocably committed (escrow, contracts)",
    pDarlehen: "Of which loans secured by the assets of the business",
    pKonto: "Sitting uncommitted in an account",
    pSumme: "Qualifying investment",
    eAusgegeben: "counts: at commercial risk",
    eGebunden: "counts if the commitment is irrevocable",
    eDarlehen: "does not count: no risk of your own",
    eKonto: "does not count: not committed",
    eSumme: (p: string) => `${p} of the total cost`,
    kosten: "Total cost of the enterprise",
    kostenGruendung: "cost of becoming operational",
    kostenKauf: "purchase cost, normally the fair market value",
    eingesetzt: "Committed",
    eingesetztHinweis: "spent and irrevocably committed",
    abgezogen: "Of which deducted",
    abgezogenHinweis: "loans secured by the business",
    kontoNicht: "Also not counted",
    kontoNichtHinweis: "money sitting uncommitted in an account",
    anrechenbar: "Qualifying investment",
    anteil: "Share of the total cost",
    anteilHinweis: "no fixed percentage: an inverted sliding scale",
    unter: (p: string) => `below ${p}`,
    keinAnteil: "no qualifying share",
    luecke: "Not covered by your qualifying funds",
    lueckeHinweis: "covered by other funds, such as loans secured by the business; the lower the total cost, the smaller this part should be",
    nichts: "nothing",
    marginal: "More than marginal",
    mMehr: "yes, according to your plan: more than a minimal living for your family",
    mBeitrag: (n: number) => `to be evidenced: a significant economic contribution, for example through ${n === 1 ? "your planned job" : `your ${en.z(n)} planned jobs`}`,
    mMarginal: "not evidenced on your details",
    mOffen: `open: a business plan with figures for ${en.w(Z.planJahre.wert)} years is missing`,
    herkunft: "Source of funds",
    herkunftJa: "fully documented",
    herkunftNein: "not yet fully documented",
    kontrolle: "Control of the enterprise",
    kontrolleJa: `at least ${en.z(Z.kontrolleProzent.wert)} per cent ownership or operational control`,
    kontrolleNein: "still open",
    entscheidet: "The US consulate decides.",
    aWiderspruch: (d: string, e: string) => `You entered more loans (${d}) than you have spent and committed in total (${e}). The loans are part of those amounts — please check both figures.`,
    aNichts: "On your details, no investment counts yet. Under the State Department’s manual, money sitting uncommitted in an account and a mere intention to invest are not enough.",
    aNichtsDarlehen: "On your details, the funds you have committed come entirely from loans secured by the assets of the business. Under the State Department’s manual they do not count, as your own risk is missing.",
    aMarginal: "On your details, the business generates only a minimal living for your family and no jobs are planned. The manual calls a business without more income and without a significant economic contribution marginal; your details do not show such a contribution.",
    aUeber: (a: string, k: string) => `Your qualifying funds (${a}) exceed the total cost you entered (${k}). The consulate measures against the actual cost — please check your cost estimate.`,
    aOffen: (p: string, punkte: string) => `Your qualifying funds cover ${p} of the total cost. Still open on your details: ${punkte}.`,
    oHerkunft: "the documented source of funds",
    oKontrolle: "control of the enterprise",
    oPlan: `the business plan with figures for ${en.w(Z.planJahre.wert)} years`,
    oBeitrag: "evidence of the economic contribution",
    aVoll: (p: string) => `On your details, your qualifying funds cover the total cost in full (${p}). The State Department’s manual calls such an investment substantial; its example is start-up costs of ${en.u(Z.beispielStartkosten.wert)}.`,
    aVollKlein: (p: string) => `On your details, your qualifying funds cover the total cost in full (${p}). In proportion to the cost, the manual calls that substantial; its example is start-up costs of ${en.u(Z.beispielStartkosten.wert)}. With a lower cost, the consulate also checks whether the amount shows your financial commitment and is large enough for you to develop and direct the business (22 CFR 41.51(b)(9)).`,
    aGross: (a: string, p: string) => `On your details, you invest ${a}, which is ${p} of the total cost. Under the manual, an investment of ${en.mio(Z.beispielGrossInvest.wert)} in a business costing ${en.mio(Z.beispielGrossKosten.wert)} may be substantial on its sheer magnitude.`,
    aAnteil: (p: string, l: string) => `Your qualifying funds cover ${p} of the total cost; other funds cover ${l}. There is no fixed percentage: the lower the total cost, the higher your share must be.`,
    hDarlehen: "Loans secured by the assets of the business do not count, even if you also pledge personal assets. Loans secured by your own personal assets, such as a second mortgage on your home, and loans on your personal signature alone do count (9 FAM 402.9-6(B)).",
    hKonto: "Money sitting uncommitted in an account only counts once it has been spent on the business or irrevocably committed, for example in an escrow account that releases the funds when the visa is issued.",
    hGebunden: "Irrevocably committed means the funds are firmly pledged, for example through an escrow account. An applicant who is still investing must be close to the start of actual business operations; signing contracts or scouting for locations is not enough.",
    hKauf: "For a purchase, the cost is the purchase cost, normally the fair market value. Inheriting a business is not in itself an investment (9 FAM 402.9-6(B)).",
    uInvestGruendung: "Documents on cost and investment (new business): trade association statistics, chamber of commerce estimates or market surveys on start-up costs; a list of equipment and inventory with invoices, proof of payment, proof of the first month’s rent or of rent paid a year in advance, the lease, wire transfer receipts and the first business account statements.",
    uInvestKauf: "Documents on cost and investment (purchase): a market appraisal or tax valuation; the signed purchase agreement, escrow agreement and escrow account statement, closing and settlement papers, loan documents, and the tax returns and financial reports of the business.",
    uHerkunft: "Documents on the source of funds: a statement of net worth prepared by a certified accountant, records of property or businesses sold and of rental income, bank statements crediting the proceeds, records of withdrawals and transfers, and audited financial statements.",
    uMarginalGruendung: `Documents on “more than marginal” (new business): financial projections for the next ${en.w(Z.planJahre.wert)} years supported by a thorough business plan; payroll records and salary records of employees, if any.`,
    uMarginalKauf: "Documents on “more than marginal” (purchase): US corporate tax returns, the latest financial statement, the payroll register, Forms W-2 and W-4, and records of salaries paid.",
    uBetrieb: "Documents on the operating business: occupational licence and business permits, invoices from suppliers, business transaction records, promotional literature, and utility and telephone bills.",
    uLeitfaden: "The list follows the State Department’s manual (9 FAM 402.9-11(B)). There it is expressly a guide, not a list of required documents; the consulate may request any further document.",
    stand: (d: string, f: string) => `Rules as at ${d}, according to 9 FAM 402.9 (version of ${f}) and 22 CFR 41.51. The result is a guide based on your details, not a commitment.`,
  },
} as const;

// ── Rechnen ─────────────────────────────────────────────────────────────────
function rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis {
  const t = T[sp];
  const usd = (n: number) => usdText(n, sp);
  const kauf = e.art === "kauf";
  const kosten = Number(e.kosten);
  const ausgegeben = Number(e.ausgegeben);
  const gebunden = Number(e.gebunden);
  const darlehen = Number(e["darlehen-firma"]);
  const konto = Number(e.konto);
  const stellen = Number(e.stellen);
  const herkunft = e.herkunft === true;
  const kontrolle = e.kontrolle === true;

  const eingesetzt = ausgegeben + gebunden;
  const investition = anrechenbar(ausgegeben, gebunden, darlehen);
  const widerspruch = darlehen > eingesetzt;
  const ueber = investition > kosten;
  const anteil = anteilProzent(investition, kosten);
  const voll = investition >= kosten;
  /** Ungerundet: entscheidet „unter 0,1 %“ und „unter 100 %“, damit die Anzeige nie aufrundet. */
  const anteilRoh = kosten > 0 ? (Math.min(investition, kosten) / kosten) * 100 : 0;
  const anteilText = investition <= 0 ? t.keinAnteil
    : anteilRoh < 0.1 ? t.unter(prozentText(0.1, sp))
    : !voll && anteil >= Z.vollerAnteil.wert ? t.unter(prozentText(Z.vollerAnteil.wert, sp))
    : prozentText(anteil, sp);
  const luecke = Math.max(0, kosten - investition);
  const vollGruen = vollAmEckpunkt(investition, kosten);
  const gross = groessenordnung(investition, kosten);
  const marginal = marginalStand(String(e.ertrag), stellen);
  /** Eingesetzt − abgezogen = angerechnet; das Geld auf dem Konto steht in keinem der beiden. */
  const abgezogen = Math.min(darlehen, eingesetzt);

  const mWert = marginal === "mehr" ? t.mMehr : marginal === "beitrag" ? t.mBeitrag(stellen) : marginal === "marginal" ? t.mMarginal : t.mOffen;
  const zeilen: NonNullable<WerkzeugErgebnis["zeilen"]> = [
    { label: t.kosten, wert: usd(kosten), hinweis: kauf ? t.kostenKauf : t.kostenGruendung },
    { label: t.eingesetzt, wert: usd(eingesetzt), hinweis: t.eingesetztHinweis },
    { label: t.abgezogen, wert: usd(abgezogen), hinweis: t.abgezogenHinweis },
    { label: t.anrechenbar, wert: usd(investition) },
    { label: t.kontoNicht, wert: usd(konto), hinweis: t.kontoNichtHinweis },
    { label: t.anteil, wert: anteilText, hinweis: t.anteilHinweis },
    luecke > 0 ? { label: t.luecke, wert: usd(luecke), hinweis: t.lueckeHinweis } : { label: t.luecke, wert: t.nichts },
    { label: t.marginal, wert: mWert },
    { label: t.herkunft, wert: herkunft ? t.herkunftJa : t.herkunftNein },
    { label: t.kontrolle, wert: kontrolle ? t.kontrolleJa : t.kontrolleNein },
  ];

  const tabelle: NonNullable<WerkzeugErgebnis["tabelle"]> = {
    kopf: [...t.kopf],
    zeilen: [
      [t.pAusgegeben, usd(ausgegeben), t.eAusgegeben],
      [t.pGebunden, usd(gebunden), t.eGebunden],
      [t.pDarlehen, usd(darlehen), t.eDarlehen],
      [t.pKonto, usd(konto), t.eKonto],
      [t.pSumme, usd(investition), t.eSumme(anteilText)],
    ],
    hervor: 4,
  };

  // Einschätzung: zuerst widersprüchliche Angaben, dann nichts angerechnet, dann marginal, dann offene Punkte, dann der Anteil.
  // Grün nur an den amtlichen Eckpunkten (volle Deckung ab 100.000 $ Kosten oder die Größenordnung); sonst gelb.
  const offen = [
    ...(herkunft ? [] : [t.oHerkunft]),
    ...(kontrolle ? [] : [t.oKontrolle]),
    ...(marginal === "offen" ? [t.oPlan] : []),
    ...(marginal === "beitrag" ? [t.oBeitrag] : []),
  ];
  const mit = (s: string) => `${s} ${t.entscheidet}`;
  const ampel: WerkzeugErgebnis["ampel"] = widerspruch ? { stufe: "gelb", text: mit(t.aWiderspruch(usd(darlehen), usd(eingesetzt))) }
    : investition <= 0 ? { stufe: "rot", text: mit(darlehen > 0 ? t.aNichtsDarlehen : t.aNichts) }
    : marginal === "marginal" ? { stufe: "rot", text: mit(t.aMarginal) }
    : ueber ? { stufe: "gelb", text: mit(t.aUeber(usd(investition), usd(kosten))) }
    : offen.length ? { stufe: "gelb", text: mit(t.aOffen(anteilText, offen.join("; "))) }
    : vollGruen ? { stufe: "gruen", text: mit(t.aVoll(anteilText)) }
    : gross ? { stufe: "gruen", text: mit(t.aGross(usd(investition), anteilText)) }
    : voll ? { stufe: "gelb", text: mit(t.aVollKlein(anteilText)) }
    : { stufe: "gelb", text: mit(t.aAnteil(anteilText, usd(luecke))) };

  return {
    ampel,
    zeilen,
    tabelle,
    hinweise: [
      ...(darlehen > 0 ? [t.hDarlehen] : []),
      ...(konto > 0 ? [t.hKonto] : []),
      ...(gebunden > 0 ? [t.hGebunden] : []),
      ...(kauf ? [t.hKauf] : []),
      kauf ? t.uInvestKauf : t.uInvestGruendung,
      t.uHerkunft,
      kauf ? t.uMarginalKauf : t.uMarginalGruendung,
      t.uBetrieb,
      t.uLeitfaden,
      t.stand(datumText(STAND, sp), datumText(E2I_FAM_FASSUNG, sp)),
    ],
  };
}

// ── Das Werkzeug ────────────────────────────────────────────────────────────
/** Grundeingabe der Proben: nichts angerechnet außer dem, was die Probe selbst nennt. */
const PROBE: WerkzeugEingabe = { art: "gruendung", kosten: 100_000, ausgegeben: 0, gebunden: 0, "darlehen-firma": 0, konto: 0, ertrag: "mehr", stellen: 0, herkunft: true, kontrolle: true };
const geld = (key: string, label: { de: string; en: string }, hilfe: { de: string; en: string }, min = 0) =>
  ({ key, typ: "zahl" as const, min, max: 1_000_000_000, schritt: 1, waehrung: "USD" as const, label, hilfe });

export const WERKZEUG = definiereWerkzeug({
  key: "e2-investition",
  felder: [
    { key: "art", typ: "auswahl", label: { de: "Vorhaben", en: "Type of enterprise" },
      hilfe: {
        de: "Bei einer Neugründung zählen die Kosten bis zur Betriebsbereitschaft, bei einem Kauf der Kaufpreis, in der Regel der Marktwert (9 FAM 402.9-6(D)).",
        en: "For a new business, the cost of becoming operational counts; for a purchase, the purchase cost, normally the fair market value (9 FAM 402.9-6(D)).",
      },
      optionen: [{ key: "gruendung", label: { de: "Neugründung", en: "New business" } }, { key: "kauf", label: { de: "Kauf eines bestehenden Unternehmens", en: "Purchase of an existing business" } }] },
    geld("kosten", { de: "Gesamtkosten des Vorhabens", en: "Total cost of the enterprise" }, {
      de: "Neugründung: was schon erworben ist, plus die Kostenschätzungen für alles, was bis zur Betriebsbereitschaft fehlt. Kauf: der Kaufpreis.",
      en: "New business: what has already been acquired, plus cost estimates for everything still needed to become operational. Purchase: the purchase cost.",
    }, 1_000),
    geld("ausgegeben", { de: "Eigene Mittel, bereits ausgegeben", en: "Own funds already spent" }, {
      de: `Was schon im Unternehmen steckt: Ausstattung, Warenbestand, Einrichtung, bezahlter Kaufpreis. Darlehen, die Ihr privates Vermögen sichert oder die allein auf Ihre Unterschrift laufen, gehören dazu. Miete und Leasing zählen nur mit der Zahlung ${de.w(Z.mieteMonate.wert)} Monats, eine Jahresmiete nur im Voraus bezahlt. Laufende Gebühren der Gesellschaft und Honorare tragen Sie hier nicht ein.`,
      en: `What is already in the business: equipment, inventory, fit-out, purchase cost paid. Loans secured by your personal assets or on your personal signature alone are included. Rent and leasing count only with the payment for ${en.w(Z.mieteMonate.wert)} month, a year’s rent only if paid in advance. Do not enter running company fees or professional fees here.`,
    }),
    geld("gebunden", { de: "Eigene Mittel, unwiderruflich gebunden", en: "Own funds irrevocably committed" }, {
      de: "Fest zugesagt, aber noch nicht ausgegeben, etwa auf einem Treuhandkonto (escrow), das bei Erteilung des Visums freigibt.",
      en: "Firmly pledged but not yet spent, for example in an escrow account that releases the funds when the visa is issued.",
    }),
    geld("darlehen-firma", { de: "Davon Darlehen, die das Unternehmen sichert", en: "Of which loans secured by the business" }, {
      de: "Der Teil der beiden Beträge oben, der aus Darlehen stammt, für die das Vermögen des Unternehmens haftet. Diese Darlehen zählen nicht.",
      en: "The part of the two amounts above that comes from loans secured by the assets of the business. These loans do not count.",
    }),
    geld("konto", { de: "Geld frei auf einem Konto", en: "Money sitting uncommitted in an account" }, {
      de: "Mittel, die Sie jederzeit wieder abziehen könnten. Sie zählen nicht als Investition.",
      en: "Funds you could withdraw at any time. They do not count as an investment.",
    }),
    { key: "ertrag", typ: "auswahl", label: { de: `Was zeigt Ihr Geschäftsplan für die ${de.w(Z.marginalJahre.wert)} Jahre ab Beginn des normalen Betriebs?`, en: `What does your business plan show for the ${en.w(Z.marginalJahre.wert)} years from the start of normal operations?` },
      hilfe: {
        de: "Marginal ist ein Unternehmen, das nur einen minimalen Lebensunterhalt für Sie und Ihre Familie erwirtschaften kann und keinen erheblichen wirtschaftlichen Beitrag leistet (22 CFR 41.51(b)(10)).",
        en: "A marginal business is one that can generate only a minimal living for you and your family and makes no significant economic contribution (22 CFR 41.51(b)(10)).",
      },
      optionen: [
        { key: "mehr", label: { de: "Mehr als einen minimalen Lebensunterhalt meiner Familie", en: "More than a minimal living for my family" } },
        { key: "knapp", label: { de: "Nur einen minimalen Lebensunterhalt meiner Familie", en: "Only a minimal living for my family" } },
        { key: "offen", label: { de: "Noch kein Plan mit Zahlen", en: "No plan with figures yet" } },
      ] },
    { key: "stellen", typ: "zahl", min: 0, max: 100_000, schritt: 1, einheit: { de: "Stellen", en: "jobs" },
      label: { de: "Geplante Stellen in den USA", en: "Planned jobs in the US" },
      hilfe: {
        de: "Stellen für Beschäftigte, ohne Sie selbst. Eine Mindestzahl nennen Handbuch und Verordnung nicht; Lohnlisten stehen in der Unterlagenliste des Handbuchs.",
        en: "Jobs for employees, not counting yourself. Neither the manual nor the regulation sets a minimum number; payroll records appear in the manual’s document list.",
      } },
    { key: "herkunft", typ: "ja-nein", label: { de: "Herkunft der Mittel lückenlos belegt", en: "Source of funds fully documented" },
      hilfe: {
        de: "Ersparnisse, Verkauf, Schenkung, Erbschaft oder ein anderer legaler Weg, mit Auszügen und Verträgen. Die Mittel dürfen auch aus den USA stammen.",
        en: "Savings, a sale, a gift, an inheritance or another legitimate source, with statements and contracts. The funds may also come from within the US.",
      } },
    { key: "kontrolle", typ: "ja-nein", label: { de: `Sie lenken das Unternehmen (mindestens ${de.z(Z.kontrolleProzent.wert)} Prozent oder operative Leitung)`, en: `You direct the enterprise (at least ${en.z(Z.kontrolleProzent.wert)} per cent or operational control)` },
      hilfe: {
        de: "In der Regel über das Eigentum; auch die operative Leitung über eine Geschäftsführerstellung oder eine andere gesellschaftsrechtliche Gestaltung kann genügen (22 CFR 41.51(b)(11)).",
        en: "Normally through ownership; operational control through a managerial position or another corporate device can also suffice (22 CFR 41.51(b)(11)).",
      } },
  ],
  // Das Beispiel, das Google liest: eine Neugründung mit 150.000 $ Gesamtkosten, ein Teil gebunden, ein Teil nicht angerechnet.
  vorgabe: { art: "gruendung", kosten: 150_000, ausgegeben: 100_000, gebunden: 40_000, "darlehen-firma": 10_000, konto: 25_000, ertrag: "mehr", stellen: 2, herkunft: true, kontrolle: true },
  // Zusammen erreichen Vorgabe und Beispiele jeden Textzweig von rechne — sonst sähen die Wortwände ihn nie.
  beispiele: [
    // Amtliches Beispiel: Startkosten 100.000 $, zu 100 % selbst investiert → grün (voll am Eckpunkt).
    { art: "gruendung", kosten: 100_000, ausgegeben: 100_000, gebunden: 0, "darlehen-firma": 0, konto: 0, ertrag: "mehr", stellen: 1, herkunft: true, kontrolle: true },
    // Amtliches Beispiel: 10 Mio. $ in einem Unternehmen mit 100 Mio. $ Kosten → 10 %, grün (Größenordnung); Kauf.
    { art: "kauf", kosten: 100_000_000, ausgegeben: 6_000_000, gebunden: 4_000_000, "darlehen-firma": 0, konto: 0, ertrag: "mehr", stellen: 120, herkunft: true, kontrolle: true },
    // Nur Geld frei auf dem Konto: nichts angerechnet → rot.
    { art: "gruendung", kosten: 80_000, ausgegeben: 0, gebunden: 0, "darlehen-firma": 0, konto: 80_000, ertrag: "offen", stellen: 0, herkunft: true, kontrolle: true },
    // Nur ein minimaler Lebensunterhalt, keine Stellen → rot (marginal).
    { art: "gruendung", kosten: 60_000, ausgegeben: 60_000, gebunden: 0, "darlehen-firma": 0, konto: 0, ertrag: "knapp", stellen: 0, herkunft: true, kontrolle: true },
    // Nur ein minimaler Lebensunterhalt, eine Stelle geplant → gelb (Beitrag belegen).
    { art: "gruendung", kosten: 120_000, ausgegeben: 70_000, gebunden: 20_000, "darlehen-firma": 0, konto: 0, ertrag: "knapp", stellen: 1, herkunft: true, kontrolle: true },
    // Drei Stellen, Kauf mit Darlehen, die das Unternehmen sichert → 50 %, gelb (offener Beitrag).
    { art: "kauf", kosten: 400_000, ausgegeben: 250_000, gebunden: 50_000, "darlehen-firma": 100_000, konto: 0, ertrag: "knapp", stellen: 3, herkunft: true, kontrolle: true },
    // Kauf mit Darlehen, Plan zeigt mehr → 50 %, gelb (Anteil).
    { art: "kauf", kosten: 400_000, ausgegeben: 250_000, gebunden: 50_000, "darlehen-firma": 100_000, konto: 20_000, ertrag: "mehr", stellen: 4, herkunft: true, kontrolle: true },
    // Mehr Darlehen als eingesetzt: widersprüchlich → gelb.
    { art: "gruendung", kosten: 90_000, ausgegeben: 50_000, gebunden: 0, "darlehen-firma": 70_000, konto: 0, ertrag: "mehr", stellen: 0, herkunft: true, kontrolle: true },
    // Herkunft und Leitung offen, Plan fehlt → gelb (offene Punkte).
    { art: "gruendung", kosten: 200_000, ausgegeben: 200_000, gebunden: 0, "darlehen-firma": 0, konto: 0, ertrag: "offen", stellen: 0, herkunft: false, kontrolle: false },
    // Mehr angerechnet als die Gesamtkosten → gelb (Kostenschätzung prüfen).
    { art: "gruendung", kosten: 50_000, ausgegeben: 70_000, gebunden: 5_000, "darlehen-firma": 0, konto: 0, ertrag: "mehr", stellen: 0, herkunft: true, kontrolle: true },
    // Volle Deckung kleiner Kosten (20.000 $) → gelb: Bindung und Größe prüft das Konsulat zusätzlich.
    { art: "gruendung", kosten: 20_000, ausgegeben: 20_000, gebunden: 0, "darlehen-firma": 0, konto: 0, ertrag: "mehr", stellen: 0, herkunft: true, kontrolle: true },
    // Alles über Darlehen, die das Unternehmen sichert → nichts angerechnet, rot mit dem Darlehens-Grund.
    { art: "gruendung", kosten: 100_000, ausgegeben: 100_000, gebunden: 0, "darlehen-firma": 100_000, konto: 0, ertrag: "mehr", stellen: 0, herkunft: true, kontrolle: true },
    // Knapp unter voller Deckung (99.960 $ von 100.000 $) → „unter 100 %“, nie „100 %“ mit einer Lücke.
    { art: "gruendung", kosten: 100_000, ausgegeben: 99_960, gebunden: 0, "darlehen-firma": 0, konto: 0, ertrag: "mehr", stellen: 2, herkunft: true, kontrolle: true },
    // Winziger Anteil (unter 0,1 %).
    { art: "kauf", kosten: 1_000_000_000, ausgegeben: 50_000, gebunden: 0, "darlehen-firma": 0, konto: 0, ertrag: "mehr", stellen: 10, herkunft: true, kontrolle: true },
    // Höchstwerte.
    { art: "kauf", kosten: 1_000_000_000, ausgegeben: 1_000_000_000, gebunden: 1_000_000_000, "darlehen-firma": 1_000_000_000, konto: 1_000_000_000, ertrag: "mehr", stellen: 100_000, herkunft: true, kontrolle: true },
    // Kleinste Gesamtkosten, voll investiert, aber Herkunft offen → gelb.
    { art: "gruendung", kosten: 1_000, ausgegeben: 1_000, gebunden: 0, "darlehen-firma": 0, konto: 0, ertrag: "mehr", stellen: 0, herkunft: false, kontrolle: true },
    // Fremde Eingabe: alles außerhalb der Grenzen → gesäubert.
    { art: "gibt-es-nicht", kosten: -5, ausgegeben: "abc", gebunden: Number.NaN, "darlehen-firma": Infinity, konto: null, ertrag: 7, stellen: -3, herkunft: "ja", kontrolle: 1 } as unknown as WerkzeugEingabe,
  ],
  rechne,
  zahlen: Z,
  quellen: [Q.fam, Q.cfr4151],
  // Die Beispiele und Regeln aus 9 FAM 402.9-6 und 22 CFR 41.51 — der Prüfstand rechnet sie bei jedem Lauf nach.
  proben: [
    {
      name: "9 FAM 402.9-6(D): 100 % von 100.000 $ Startkosten → erheblich (grün)",
      pruefe: () => {
        const r = WERKZEUG.rechne({ ...PROBE, kosten: 100_000, ausgegeben: 100_000 }, "de");
        return anteilProzent(100_000, 100_000) === 100 && r.ampel?.stufe === "gruen" ? null : `Anteil ${anteilProzent(100_000, 100_000)}, Stufe ${r.ampel?.stufe}`;
      },
    },
    {
      name: "9 FAM 402.9-6(D): 10 Mio. $ in einem Unternehmen mit 100 Mio. $ → 10 %, Größenordnung (grün)",
      pruefe: () => {
        const r = WERKZEUG.rechne({ ...PROBE, art: "kauf", kosten: 100_000_000, ausgegeben: 10_000_000 }, "de");
        return GROSS_ANTEIL === 10 && groessenordnung(10_000_000, 100_000_000) && r.ampel?.stufe === "gruen" ? null : `Anteil ${GROSS_ANTEIL}, Stufe ${r.ampel?.stufe}`;
      },
    },
    {
      name: "9 FAM 402.9-6(B) c.(1): Darlehen, die das Unternehmen sichert, zählen nicht (140.000 $ − 10.000 $ = 130.000 $; 86,7 %)",
      pruefe: () => (anrechenbar(100_000, 40_000, 10_000) === 130_000 && anteilProzent(130_000, 150_000) === 86.7 ? null : `${anrechenbar(100_000, 40_000, 10_000)} / ${anteilProzent(130_000, 150_000)}`),
    },
    {
      name: "9 FAM 402.9-6(B) e.: Geld frei auf dem Konto allein → keine Investition (rot)",
      pruefe: () => {
        const r = WERKZEUG.rechne({ ...PROBE, kosten: 80_000, ausgegeben: 0, konto: 80_000 }, "de");
        return r.ampel?.stufe === "rot" ? null : `Stufe ${r.ampel?.stufe}`;
      },
    },
    {
      name: "22 CFR 41.51(b)(10): nur ein minimaler Lebensunterhalt ohne Stellen → marginal (rot); mit Stellen → Beitrag belegen (gelb)",
      pruefe: () => {
        const ohne = WERKZEUG.rechne({ ...PROBE, kosten: 60_000, ausgegeben: 60_000, ertrag: "knapp", stellen: 0 }, "de").ampel?.stufe;
        const mit = WERKZEUG.rechne({ ...PROBE, kosten: 60_000, ausgegeben: 60_000, ertrag: "knapp", stellen: 2 }, "de").ampel?.stufe;
        return marginalStand("knapp", 0) === "marginal" && ohne === "rot" && mit === "gelb" ? null : `ohne ${ohne}, mit ${mit}`;
      },
    },
    {
      name: "22 CFR 41.51(b)(9)(i)(B), (C): 100 % von 20.000 $ → nicht grün, sondern gelb (Bindung und Größe offen)",
      pruefe: () => {
        const r = WERKZEUG.rechne({ ...PROBE, kosten: 20_000, ausgegeben: 20_000 }, "de");
        return !vollAmEckpunkt(20_000, 20_000) && vollAmEckpunkt(100_000, 100_000) && r.ampel?.stufe === "gelb" ? null : `Stufe ${r.ampel?.stufe}`;
      },
    },
    {
      name: "9 FAM 402.9-6(D) c.: „no bright line percentages“ — 9,95 % zählen nicht als Größenordnung, 99.960 $ von 100.000 $ nie „100 %“",
      pruefe: () => {
        const knapp = WERKZEUG.rechne({ ...PROBE, kosten: 100_000, ausgegeben: 99_960 }, "de");
        const zeile = knapp.zeilen?.find((x) => x.label === "Anteil an den Gesamtkosten")?.wert;
        return !groessenordnung(10_000_000, 100_500_000) && groessenordnung(10_000_000, 100_000_000) && zeile === `unter ${prozentText(100, "de")}` ? null : `Zeile ${zeile}`;
      },
    },
    {
      name: "Darlehen über den eingesetzten Mitteln → nie unter null angerechnet",
      pruefe: () => (anrechenbar(50_000, 0, 70_000) === 0 ? null : `${anrechenbar(50_000, 0, 70_000)}`),
    },
  ],
});
