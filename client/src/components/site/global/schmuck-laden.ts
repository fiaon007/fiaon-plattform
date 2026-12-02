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

/** Soll die Seite trotz dieser Meldung stehen bleiben? (nur Schmuck betroffen — und die Seite ist alt oder ohne Netz) */
export function bleibtStehen(meldung: string, alterMs = performance.now(), online = navigator.onLine !== false): boolean {
  if (online && alterMs < JUNG_MS) return false;
  const nenntDatei = /\/assets\//.test(meldung);
  return laufend.some((teil) => (nenntDatei ? meldung.includes(teil) : true));
}
