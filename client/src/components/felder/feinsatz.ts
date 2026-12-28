// FEINSATZ (E-645): Was zusammengehört, bricht nicht um: Zahl und Einheit, Tag und Monat, „§“ und Nummer, „Form“ und Nummer, „z. B.“, „US-Dollar“.
// Wirkt nur auf die Anzeige im Browser. Daten, Suchmaschinen-Texte und das HTML vom Server bleiben, wie sie sind.
// Kein Blick zurück in den Ausdrücken (altes Safari kennt ihn nicht) und kein u-Schalter (Bauziel).
const NB = "\u00a0", BH = "\u2011";
const MONATE = "Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|January|February|March|May|June|July|October|December";
const EINHEIT = "€|%|\\$|US-\\$|US-Dollar|US\\$|CHF|AED|GBP|EUR|USD|Franken|Euro|Dollar|Cent|Mio\\.|Mrd\\.|Million(?:en)?|million|billion|Prozent|per cent|Uhr|Std\\.|m²|km|cm|kg|Zoll|inches";
/** Geschützte Leerzeichen: gelten überall. */
const LEER: [RegExp, string][] = [
  [new RegExp(`(\\d) (?=(?:${EINHEIT})(?![A-Za-zÄÖÜäöüß]))`, "g"), `$1${NB}`],
  [/(Mio\.|Mrd\.) (?=€|US|\$|Euro|Dollar)/g, `$1${NB}`],
  [/\b(CHF|AED|EUR|GBP|USD|Blatt|Seite|Schritt|[Ss]heet|[Pp]age|[Ss]tep|Faktor|[Ff]actor) (?=\d)/g, `$1${NB}`],
  [/\b(Anlage|Abschnitt|Ziffer|Kennziffer|Modul|Klassen?|Wochen?|Monate?|Jahr|Folie|Fassung|Topic|[Ee]nclosure|[Mm]odule|[Cc]lause|[Cc]lass(?:es)?|[Ww]eeks?|[Mm]onths?|Year|[Ss]lide|[Vv]ersion|[Rr]eference) (?=\d{1,3}(?!\d|[.,]\d))/g, `$1${NB}`],
  [/\bUS (?=[a-z]{3,11}(?![A-Za-z]))/g, `US${NB}`],
  [/(§§?|\bArt\.|\bArtikel|\bArticle|\bNr\.|\bNo\.|\bAbs\.|\bAbsatz|\bSection|\bForm|\bFormular) (?=\d|SS-|W-|I-\d)/g, `$1${NB}`],
  [new RegExp(`(\\d\\.?) (?=(?:${MONATE})(?![A-Za-zäöüß]))`, "g"), `$1${NB}`],
  [new RegExp(`(${MONATE}) (?=\\d{4}(?!\\d))`, "g"), `$1${NB}`],
  [/\b([zudio])\. (?=[BhaÄäU]\.)/g, `$1.${NB}`],
];
/** Geschützte Bindestriche: nur im Fließtext. Überschriften sind am Handy groß, dort muss „US-Steuerberater“ umbrechen dürfen (am PC hält Saetze sie zusammen). */
const STRICH: [RegExp, string][] = [
  [/\bday-to-day\b/g, `day${BH}to${BH}day`],
  [/\b([Ss]elf)-(?=[a-z])/g, `$1${BH}`],
  [/\b((?:[Tt]wen|[Tt]hir|[Ff]or|[Ff]if|[Ss]ix|[Ss]even|[Ee]igh|[Nn]ine)ty)-(?=(?:one|two|three|four|five|six|seven|eight|nine)\b)/g, `$1${BH}`],
  [/\bUS-(?=\$)/g, `US${BH}`],
  // Kurze Vorsilbe (bis drei Buchstaben) bleibt bei ihrem Wort: „US-Recht“, „US-Geschäftsadresse“, „E-Mail“, „in-house“, „opt-out“. Grenze 20: „US-Einwanderungsanwalts“ gehört noch dazu
  [/(^|[^A-Za-zÄÖÜäöüß-])([A-Za-z]{1,3})-(?=[A-Za-zÄÖÜäöüß]{2,20}(?![A-Za-zÄÖÜäöüß-]))/g, `$1$2${BH}`],
  [/\b([a-z]{4,6})-(?=(?:out|up|off|in|by|back|house)(?![a-z-]))/g, `$1${BH}`],
  [/\b(ITIN|GmbH)-(?=[A-ZÄÖÜ][a-zäöüß]{2,9}(?![a-zäöüß-]))/g, `$1${BH}`],
  [/\b(W|SS|I|E|L|H|B)-(?=\d)/g, `$1${BH}`],
  // Kürzel mit Zahl und kurzem Wort: „E-2-Visum“, „SOC-2-Bericht“
  [/\b(E|SOC)[-\u2011](\d)-(?=[A-ZÄÖÜ][a-zäöüß]{2,13}(?![a-zäöüß-]))/g, `$1${BH}$2${BH}`],
  [/(8BEN)-(?=E\b)/g, `$1${BH}`],
  [/(\d{4})-(?=[A-Z]{1,3}(?![A-Za-z]))/g, `$1${BH}`],
  [/\bEUR-(?=Lex)/g, `EUR${BH}`],
];
/** Überschriften: nur geschützte Leerzeichen. Die Fragen („f“) sind kleiner gesetzt und bekommen beides. */
const TITEL = new Set(["h1", "h1b", "h2", "titel", "name", "auge"]);
/** Keine Fließtexte: technische Werte, große Zahlen (eigenes Maß, siehe welt.tsx) und Musterblätter (eigener Satzspiegel). */
const TECHNIK = new Set(["art", "ton", "form", "bild", "film", "lage", "lageHandy", "slug", "url", "ziel", "handlung", "verwandt", "betont", "stufenArt", "wert", "blatt", "seo"]);

const setze = (text: string, regeln: [RegExp, string][]): string => regeln.reduce((s, [r, z]) => s.replace(r, z), text);
export const fein = (text: string): string => setze(setze(text, LEER), STRICH);
/** Setzt alle Texte eines Datenstücks fein und lässt technische Felder unberührt. */
export function feinsatz<T>(x: T): T {
  if (typeof x === "string") return fein(x) as T;
  if (Array.isArray(x)) return x.map((y) => feinsatz(y)) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, TECHNIK.has(k) ? v : TITEL.has(k) && typeof v === "string" ? setze(v, LEER) : feinsatz(v)])) as T;
  return x;
}
