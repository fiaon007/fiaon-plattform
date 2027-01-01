// ═══════════════════════════════════════════════════════════════════════════
// RECHNEN IN ETAPPEN (E-698, Startseite Teil 2, 01.01.2027)
//
// Die Nachtbilder der Startseite (Miami, die Erde) werden gerechnet, kurz bevor sie ins Bild kommen. Am Stück dauert das 60 bis 80 ms, und genau
// so lange stand beim Scrollen die Seite. Darum rechnet jedes Bild als Generator: Nach rund 6 ms gibt es die Zeit an den Browser zurück.
// ═══════════════════════════════════════════════════════════════════════════

/** Sagt, wann eine Etappe lang genug war. Nach jedem `yield` mit `neu()` wieder anstellen. */
export function etappenUhr(ms = 6): { voll(): boolean; neu(): void } {
  let ab = performance.now();
  return { voll: () => performance.now() - ab > ms, neu: () => { ab = performance.now(); } };
}

/** Führt die Rechnung aus, zwischen den Etappen zeigt der Browser Bilder. `sofort`: in einem Zug (Druck, „weniger Bewegung“). Rückgabe: abbrechen. */
export function inEtappen<T>(folge: Generator<undefined, T, undefined>, fertig: (ergebnis: T) => void, sofort = false): () => void {
  let id = 0, tot = false;
  const schritt = () => {
    if (tot) return;
    let s = folge.next();
    while (sofort && !s.done) s = folge.next();
    if (s.done) fertig(s.value); else id = window.setTimeout(schritt, 0);
  };
  // Auch die erste Etappe läuft für sich, nicht mitten in dem, was der Browser gerade tut.
  if (sofort) schritt(); else id = window.setTimeout(schritt, 0);
  return () => { tot = true; window.clearTimeout(id); };
}
