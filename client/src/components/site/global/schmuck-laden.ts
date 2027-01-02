// ═══════════════════════════════════════════════════════════════════════════
// SCHMUCK LADEN — ein nachgeladener Teil darf ausfallen, ohne dass die Seite mitten im Lesen neu lädt (E-542, Hero, 02.12.2026)
//
// Bühne, Kartendaten und Wende sind Veredelung: Überschrift, Knöpfe und das Honorar stehen auch ohne sie. Fällt so ein Teil aus,
// lädt main.tsx die Seite frisch (E-291, vite:preloadError — höchstens dreimal). Das hilft genau in einem Fall: während eines
// Deploys, wenn die Datei auf der alten Instanz fehlt; dann scheitert der Abruf in den ersten Sekunden. Später schadet es: Wer
// schon liest, verlöre seine Stelle, und im Funkloch stünde danach die Fehlerseite des Browsers statt einer lesbaren Startseite.
//
// Regel: Wegen Schmuck frisch laden nur, solange die Seite jung ist (JUNG_MS) und das Netz steht. Sonst gilt still der Ersatz
// (Fehlergrenze.tsx). main.tsx fragt dafür bleibtStehen() — alle anderen Bündel-Teile (Seiten!) laden wie bisher frisch.
// Safari nennt in seiner Meldung keine Datei; läuft gerade ein Schmuck-Abruf, gilt sie als dessen Meldung.
//
// E-542 Bau-3, A6 (04.12.2026): Auf den Unterseiten lädt Schmuck die Seite NIE frisch (schmuckOhneNeuladen, gesetzt von auftakt/Auftakt.tsx):
// Vor Bau-3 hingen sie an keinem nachgeladenen Teil — fehlte jetzt einer, lud die Seite in den ersten Sekunden dreimal neu (0,6 · 2,0 · 3,4 s)
// und flackerte. Die Fehlergrenze zeigt dort sofort die Seite ohne Karte; den Deploy-Fall heilt der nächste Seitenaufruf. Die Startseite setzt
// den Schalter nie — für sie gilt die Regel oben unverändert.
// ═══════════════════════════════════════════════════════════════════════════

/** So lange nach dem Seitenaufruf darf ein fehlender Schmuck-Teil die Seite noch frisch laden. */
export const JUNG_MS = 6000;

/** Die gerade laufenden Schmuck-Abrufe (Anfang des Dateinamens im Bündel, z. B. „ueberfahrt-daten“) — ein Eintrag je Abruf. */
const laufend: string[] = [];

/** Lädt einen Schmuck-Teil und merkt sich seinen Namen, solange der Abruf läuft. Der Fehler kommt wie gewohnt beim Rufer an. */
export function schmuckLaden<T>(teil: string, abruf: () => Promise<T>): Promise<T> {
  laufend.push(teil);
  return abruf().finally(() => { laufend.splice(laufend.indexOf(teil), 1); });
}

/**
 * Beiwerk ist nie ein Neuladen wert (02.01.2027, E-699): die Kurzmeldungen (App.tsx) und „Weiterlesen“ unter den Privat-Seiten. Fällt so ein
 * Teil aus, fehlt er still. Der Rufer stellt ihn in eine Fehlergrenze.
 */
const beiwerk = new Set<string>();
export function beiwerkLaden<T>(teil: string, abruf: () => Promise<T>): Promise<T> {
  beiwerk.add(teil);
  return schmuckLaden(teil, abruf);
}

/** Auf welcher Seite gerade ein Unterseiten-Auftakt steht (A6) — dort lädt Schmuck nie frisch. Gemerkt wird der Pfad: Ein vergessener Eintrag
 *  gälte so nie für eine andere Seite (Startseite!). */
let ohneNeuladenPfad: string | null = null;
/** Auftakt.tsx meldet sich an (Pfad der Seite) — schon beim ersten Zeichnen, VOR dem Abruf der Bühne — und beim Abbau ab (null). */
export function schmuckOhneNeuladen(pfad: string | null): void {
  ohneNeuladenPfad = pfad;
}

/** Soll die Seite trotz dieser Meldung stehen bleiben? (nur Schmuck betroffen — und die Seite ist alt oder ohne Netz, oder eine Unterseite) */
export function bleibtStehen(meldung: string, alterMs = performance.now(), online = navigator.onLine !== false): boolean {
  const nenntDatei = /\/assets\//.test(meldung);
  if (nenntDatei ? Array.from(beiwerk).some((teil) => meldung.includes(teil)) : laufend.length > 0 && laufend.every((teil) => beiwerk.has(teil))) return true;
  const schmuck = laufend.some((teil) => (nenntDatei ? meldung.includes(teil) : true));
  if (ohneNeuladenPfad !== null && typeof location !== "undefined" && ohneNeuladenPfad === location.pathname) return schmuck;
  if (online && alterMs < JUNG_MS) return false;
  return schmuck;
}
