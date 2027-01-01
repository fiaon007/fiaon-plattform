// ═════════════════════════════════════════════════════════════════════
// SÄTZE TEILEN OHNE „RÜCKBLICK“ (E-699, 01.01.2027)
//
// Ausfall: Vom 13.11.2026 bis 01.01.2027 blieben /start, /antrag und /login auf iPhones vor iOS 16.4 leer, alle anderen Seiten zeigten nur
// den nackten Vorab-Text. Ursache: ein Muster mit Rückblick, z. B. /(?<=\.)\s+/. Safari kennt es erst seit 16.4 und bricht beim Laden ab.
// Regel: Was der Browser lädt, benutzt keinen Rückblick, sondern diese Helfer. Prüfstand: scripts/pruef-alte-iphones.ts.
// ═════════════════════════════════════════════════════════════════════
const MARKE = "\u0001";

/** Teilt nach jedem Punkt mit Leerraum. Der Punkt bleibt beim Satz davor. */
export const nachPunkt = (text: string): string[] => text.replace(/\.\s+/g, `.${MARKE}`).split(MARKE);

/** Teilt nach Punkt, Ausrufe- und Fragezeichen mit Leerraum. */
export const nachSatzzeichen = (text: string): string[] => text.replace(/([.!?])\s+/g, `$1${MARKE}`).split(MARKE);

/** Wie nachSatzzeichen, dazu beginnt jede neue Zeile ein neues Stück. */
export const nachSatzUndZeile = (text: string): string[] => text.replace(/([.!?])\s+/g, `$1${MARKE}`).replace(/\n+/g, MARKE).split(MARKE);

/** Teilt nur am echten Satzende: kein Wert davor („30. November“), danach ein Großbuchstabe. */
export const nachSatzende = (text: string): string[] => text.replace(/([^0-9\s][.!?])\s+(?=[A-ZÄÖÜ])/g, `$1${MARKE}`).split(MARKE);

/**
 * Für Wortregeln, die ohne Rückblick nicht auskommen und im Browser nur mitreisen (geprüft wird auf dem Server und im Office):
 * Kennt ein alter Browser das Muster nicht, greift die Regel dort einfach nie, statt die ganze Seite mitzureißen.
 */
export function mitRueckblick(quelle: string, schalter = ""): RegExp {
  try { return new RegExp(quelle, schalter); } catch { return /(?!)/; }
}
