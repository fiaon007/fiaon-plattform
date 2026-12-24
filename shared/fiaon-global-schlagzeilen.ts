// ═══════════════════════════════════════════════════════════════════════════
// NACHRICHTENLAGE FÜR FIAON GLOBAL (19.09.2026, E-196)
//
// Justin: „Eine Sektion wie ein Banner mit den Schlagzeilen von aktuellen
// POSITIVEN Meldungen — damit stärken wir die Fakten." Entscheidung vom selben
// Tag: nur ECHTE Meldungen, recherchiert, mit Datum und Quelle. Eine erfundene
// oder zugespitzte Schlagzeile wäre irreführende Werbung (§ 5 UWG) — und das
// Gegenteil von „Fakten stärken".
//
// ── PFLEGE ──────────────────────────────────────────────────────────────────
// · Jede Meldung braucht einen Beleg auf der verlinkten Seite (Zahl oder Satz)
//   und eine Quelle, die man ohne Anmeldung öffnen kann — amtliche Stellen
//   zuerst (Federal Reserve, Census Bureau, IRS, FinCEN, SBA, Florida).
// · Überschriften sachlich, höchstens 70 Zeichen, ohne „bis zu", ohne Banknamen,
//   ohne Versprechen an den Leser. Die Wortwand prüft sie mit.
// · `stand` hochsetzen, wenn die Liste neu durchgesehen wurde. Ältere Meldungen
//   als zwölf Monate raus — die Seite blendet sie ohnehin aus (globalSchlagzeilen).
// ═══════════════════════════════════════════════════════════════════════════

export interface GlobalSchlagzeile {
  /** Tag der Meldung, YYYY-MM-DD. */
  datum: string;
  de: string;
  en: string;
  kurzDe: string;
  kurzEn: string;
  /** Wie die Quelle genannt wird, z. B. „Federal Reserve". */
  quelle: string;
  /** Nur wenn die Quelle auf Englisch anders heißt (Europäische Kommission). */
  quelleEn?: string;
  url: string;
}

// Stand 23.12.2026 (E-629): Meldungen vom Dezember aufgenommen, jede Zahl an der verlinkten Seite nachgelesen (BEA und
// Federal Reserve im Wortlaut, Census als Seite CB26-200, Produktivität laut BLS-Meldung vom 08.12.). Raus, weil überholt: die
// Fed-Erklärung vom 16.09., der Arbeitsmarkt im August, die Firmengewinne und die Produktivität des zweiten Quartals.
// Raus, weil der Stand offen ist: der EU-US-Handelsrahmen (15-Prozent-Deckel, laufende Prüfung nach Section 301).
// Die Summen Januar–November stammen aus den amtlichen Monatswerten (Census, bfs_monthly.csv, Reihe BA_BA, nicht
// saisonbereinigt). E-641, 24.12.2026 nachgerechnet: Der Census hat die Monatswerte überarbeitet, deshalb passten die Summen vom
// September nicht mehr (2025: USA 5.671.836 → 5.696.742, Florida 647.734 → 649.821). Beide Meldungen laufen jetzt bis November
// statt bis August. Bei der nächsten Durchsicht wieder ganz neu rechnen, nie nur eine Zahl tauschen. Bewusst NICHT aufgenommen: „Fed senkt Zinsen“ (falsch — sie hob am 16.09. und
// am 09.12. an), der Arbeitsmarkt im November (−6.000 Stellen, keine positive Meldung), SBA-Kredite (seit 01.03.2026 nur für
// US-Eigentümer), Floridas Steuer auf Gewerbemieten (klingt nach „Steuern sparen“).
export const GLOBAL_SCHLAGZEILEN: { stand: string; meldungen: GlobalSchlagzeile[] } = {
  stand: "2026-12-24",
  meldungen: [
  {
    datum: "2026-12-23", quelle: "U.S. Bureau of Economic Analysis",
    de: "US-Wirtschaft wächst im dritten Quartal um 4,3 Prozent",
    en: "US economy grows 4.3% in the third quarter",
    kurzDe: "Die reale Wirtschaftsleistung der USA stieg im dritten Quartal 2026 um 4,3 Prozent, aufs Jahr hochgerechnet (dritte Schätzung). Im zweiten Quartal waren es 2,2 Prozent.",
    kurzEn: "US real GDP rose at an annual rate of 4.3% in the third quarter of 2026 (third estimate), after 2.2% in the second quarter.",
    url: "https://www.bea.gov/news/2026/gdp-third-estimate-industries-corporate-profits-state-gdp-and-state-personal-income-3rd",
  },
  {
    datum: "2026-12-23", quelle: "U.S. Bureau of Economic Analysis",
    de: "Wirtschaftsleistung steigt in allen 50 US-Bundesstaaten",
    en: "Real GDP rises in all 50 US states",
    kurzDe: "Im dritten Quartal 2026 wuchs die reale Wirtschaftsleistung in jedem Bundesstaat und in Washington, D.C. Die Spanne reicht von 1,3 Prozent in Kansas bis 8,8 Prozent in North Dakota, aufs Jahr hochgerechnet.",
    kurzEn: "In the third quarter of 2026 real GDP grew in every state and in Washington, D.C. Annual rates ranged from 1.3% in Kansas to 8.8% in North Dakota.",
    url: "https://www.bea.gov/news/2026/gdp-third-estimate-industries-corporate-profits-state-gdp-and-state-personal-income-3rd",
  },
  {
    datum: "2026-12-11", quelle: "U.S. Census Bureau",
    de: "USA: 513.508 neue Gründungsanträge im November",
    en: "US records 513,508 new business applications in November",
    kurzDe: "Im November 2026 gingen in den USA saisonbereinigt 513.508 Anträge für neue Unternehmen ein, 2,5 Prozent mehr als im Oktober.",
    kurzEn: "In November 2026, 513,508 applications for new businesses were filed in the US (seasonally adjusted), 2.5% more than in October.",
    url: "https://www.census.gov/econ/bfs/current/index.html",
  },
  {
    datum: "2026-12-09", quelle: "Federal Reserve",
    de: "Fed: US-Wirtschaft wächst kräftig, Investitionen robust",
    en: "Fed: US economy expanding strongly, investment robust",
    kurzDe: "In ihrer Erklärung vom 9. Dezember nennt die US-Notenbank das Produktivitätswachstum „stark“ und die Investitionen „robust“. Zugleich hob sie den Leitzins um 0,25 Prozentpunkte auf 4 bis 4,25 Prozent an.",
    kurzEn: "In its statement of 9 December the Federal Reserve called productivity growth strong and capital investment robust. It also raised its policy rate by 0.25 percentage points to 4–4.25%.",
    url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm",
  },
  {
    datum: "2026-12-08", quelle: "U.S. Bureau of Labor Statistics",
    de: "US-Produktivität liegt 2,4 Prozent über dem Vorjahr",
    en: "US labour productivity up 2.4% on a year earlier",
    kurzDe: "Die Arbeitsproduktivität der Unternehmen außerhalb der Landwirtschaft lag im dritten Quartal 2026 um 2,4 Prozent über dem Vorjahresquartal (revidierte Daten).",
    kurzEn: "Labour productivity in the non-farm business sector was 2.4% higher in the third quarter of 2026 than a year earlier (revised data).",
    url: "https://www.bls.gov/news.release/archives/prod2_12082026.htm",
  },
  {
    datum: "2026-12-11", quelle: "U.S. Census Bureau",
    de: "USA: 9,5 Prozent mehr Gründungsanträge in den ersten elf Monaten",
    en: "US business applications up 9.5% in the first eleven months",
    kurzDe: "Von Januar bis November 2026 gingen in den USA 5.763.799 Anträge für neue Unternehmen ein, 9,5 Prozent mehr als im Vorjahreszeitraum. Das sind schon mehr als im gesamten Jahr 2025 mit 5.696.742 Anträgen (Summe der amtlichen Monatswerte).",
    kurzEn: "From January to November 2026, 5,763,799 applications for new businesses were filed in the US, 9.5% more than a year earlier. That already exceeds the whole of 2025, with 5,696,742 (sum of the official monthly figures).",
    url: "https://www.census.gov/econ/bfs/current/index.html",
  },
  {
    datum: "2026-12-11", quelle: "U.S. Census Bureau",
    de: "Florida bleibt Spitzenreiter bei US-Gründungsanträgen",
    en: "Florida leads all US states in new business applications",
    kurzDe: "Mit 674.772 Anträgen von Januar bis November 2026, 11,1 Prozent mehr als im Vorjahreszeitraum, liegt Florida vor Kalifornien und Texas. Auch im Gesamtjahr 2025 lag der Bundesstaat mit 649.821 Anträgen vorn.",
    kurzEn: "With 674,772 applications from January to November 2026, up 11.1% on the year before, Florida is ahead of California and Texas. It also ranked first for 2025 as a whole, with 649,821.",
    url: "https://www.census.gov/econ/bfs/current/index.html",
  },
  {
    datum: "2026-08-11", quelle: "FinCEN",
    de: "FinCEN: US-Firmen dauerhaft von Eigentümer-Meldepflicht befreit",
    en: "FinCEN permanently ends ownership reporting for US companies",
    kurzDe: "Eine endgültige Regel der Behörde des US-Finanzministeriums hebt die Meldung der wirtschaftlich Berechtigten für in den USA gegründete Unternehmen dauerhaft auf. Sie gilt seit dem 14. August 2026.",
    kurzEn: "A final rule from FinCEN, a bureau of the US Treasury, permanently removes beneficial ownership reporting for companies formed in the US. It has applied since 14 August 2026.",
    url: "https://www.fincen.gov/news/news-releases/fincen-permanently-ends-beneficial-ownership-reporting-requirements-millions",
  },
  {
    datum: "2026-07-21", quelle: "U.S. Bureau of Economic Analysis",
    de: "Deutsche Konzerne mit größtem Plus bei US-Direktinvestitionen 2025",
    en: "German firms post largest rise in US direct investment in 2025",
    kurzDe: "Der Bestand ausländischer Direktinvestitionen in den USA wuchs 2025 um 266,0 Mrd. auf 5,86 Billionen Dollar. Den größten Zuwachs verbuchten deutsche Unternehmen mit 49,0 Mrd. Dollar.",
    kurzEn: "The stock of foreign direct investment in the US grew by $266.0bn to $5.86tn in 2025. German multinationals recorded the largest increase, at $49.0bn.",
    url: "https://www.bea.gov/news/2026/direct-investment-country-and-industry-2025",
  },
  {
    datum: "2026-06-10", quelle: "U.S. Bureau of Economic Analysis",
    de: "Neue Auslandsinvestitionen in den USA 2025 um 49,5 Prozent gestiegen",
    en: "New foreign direct investment in the US up 49.5% in 2025",
    kurzDe: "Ausländische Investoren gaben 2025 laut vorläufigen Daten 232,2 Mrd. Dollar für Kauf, Gründung oder Ausbau von US-Unternehmen aus. Deutschland lag mit 26,7 Mrd. Dollar auf Platz zwei hinter Japan.",
    kurzEn: "Foreign direct investors spent $232.2bn in 2025 to acquire, establish or expand US businesses, according to preliminary data. Germany ranked second at $26.7bn, behind Japan.",
    url: "https://www.bea.gov/news/2026/new-foreign-direct-investment-united-states-2025",
  },
  {
    datum: "2026-04-09", quelle: "U.S. Bureau of Economic Analysis",
    de: "Florida und South Carolina 2025 wachstumsstärkste US-Bundesstaaten",
    en: "Florida and South Carolina lead US state growth in 2025",
    kurzDe: "Die reale Wirtschaftsleistung wuchs 2025 in allen 50 Bundesstaaten, am stärksten in South Carolina und Florida mit jeweils 3,1 Prozent.",
    kurzEn: "Real GDP grew in all 50 states in 2025, fastest in South Carolina and Florida at 3.1% each.",
    url: "https://www.bea.gov/news/2026/gdp-third-estimate-industries-corporate-profits-state-gdp-and-state-personal-income-4th",
  },
  ],
};

/** Die Meldungen der letzten zwölf Monate, neueste zuerst. */
export function globalSchlagzeilen(heute: Date = new Date()): GlobalSchlagzeile[] {
  const grenze = new Date(heute.getTime() - 365 * 86_400_000).toISOString().slice(0, 10);
  return GLOBAL_SCHLAGZEILEN.meldungen
    .filter((m) => m.datum >= grenze)
    .sort((a, b) => (a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : 0));
}

/** „18. September 2026" bzw. „18 September 2026". */
export function schlagzeileDatum(iso: string, sprache: "de" | "en"): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return d.toLocaleDateString(sprache === "en" ? "en-GB" : "de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
