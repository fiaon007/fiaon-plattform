// ═══════════════════════════════════════════════════════════════════════════
// BERATUNGSFELDER — ALLE HONORARE AN EINER STELLE (E-633, 23.12.2026)
// VORSCHLAG, von Justin noch nicht freigegeben. Eine Änderung hier ändert jede Seite, jedes Werkzeug und jedes Banner.
// Gründung, Erfolgshonorar und Jahresbetreuung sind die heutigen Live-Beträge.
// ═══════════════════════════════════════════════════════════════════════════
export const HONORAR = {
  gruendung: 2799, erfolgMin: 2990, jahr: 699,
  uebernahme: 2099,
  laenderUkEe: 1490, laenderCh: 4900,
  marke: 690,
  fahrplanUsa: 4900, eintrittDach: 4900, mitarbeiterUsa: 990, planE2: 2900,
  bankmappe: 2490, investoren: 3900, foerderCheck: 990, foerderAntrag: 2490,
  pruefungKurz: 990, pruefungLang: 3900,
  standort: 1900, strategie: 3900, leitungMonat: 1900, kosten: 990,
  nachfolgeStart: 4900, nachfolgeMonat: 1500, nachfolgeSatz: 5, nachfolgeMin: 15000,
  kaufStart: 4900, kaufSatz: 3, kaufMin: 9900,
  kiCheck: 1900, kiEinrichtung: 4900, kiMonat: 390,
  website: 1900, usMobil: 149, kiTelefonMonat: 149, telefonMonat: 390, privatAdresse: 490, domainJahr: 49, betreuungMonat: 49,
} as const;
export type HonorarName = keyof typeof HONORAR;
/** 4900 → „4.900 €“ */
export const euro = (n: number): string => `${Math.round(n).toLocaleString("de-DE")} €`;
export const hon = (k: HonorarName): string => euro(HONORAR[k]);

/** Eine Zeile je Leistung für die Übersicht — setzt sich nur aus HONORAR zusammen. */
export const HONORAR_ZEILE: Record<string, string> = {
  "us-firmengruendung": `${hon("gruendung")} und Erfolgshonorar`,
  "firmenkarten-kapital": `Erfolgshonorar, mindestens ${hon("erfolgMin")}`,
  "us-gesellschaft-uebernehmen": hon("uebernahme"),
  "gesellschaften-international": `${hon("laenderUkEe")} bis ${hon("laenderCh")}`,
  "us-marke": `${hon("marke")} je Marke`,
  "fahrplan-usa": hon("fahrplanUsa"),
  "markteintritt-deutschland-schweiz": hon("eintrittDach"),
  "mitarbeiter-usa": hon("mitarbeiterUsa"),
  "businessplan-e2-visum": hon("planE2"),
  "firmenfinanzierung": hon("bankmappe"),
  "investorenunterlagen": hon("investoren"),
  "foerdermittel": `${hon("foerderCheck")}, Antrag ${hon("foerderAntrag")}`,
  "zahlungsverkehr": "im Gespräch",
  "us-pflichten": `${hon("jahr")} im Jahr`,
  "geschaeftspartner-pruefen": `${hon("pruefungKurz")} oder ${hon("pruefungLang")}`,
  "standortbestimmung": hon("standort"),
  "strategie-mandat": `${hon("strategie")} für drei Monate`,
  "finanzleitung-auf-zeit": `${hon("leitungMonat")} im Monat`,
  "kosten-check": hon("kosten"),
  "nachfolge": `${hon("nachfolgeStart")} und Anteil bei Verkauf`,
  "firmenkauf": `${hon("kaufStart")} und Anteil bei Kauf`,
  "ki-im-unternehmen": `${hon("kiCheck")}, Einrichtung ${hon("kiEinrichtung")}`,
  "website-us-nummer": hon("website"),
};
