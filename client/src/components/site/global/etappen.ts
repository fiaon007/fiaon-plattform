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
  schritt();
  return () => { tot = true; window.clearTimeout(id); };
}

/** Ruft `fn` einmal in einer Lesepause: drei Sekunden ohne Scrollen, Tippen und Klicken. Dann steht jede Szene schon still, und niemand merkt, dass
    gerechnet wird. Solange `oben` (die erste Bühne) im Bild ist, zählt das erst nach zwölf Sekunden: Bis dahin läuft dort der Flug. Rückgabe: abbrechen. */
export function inLesepause(fn: () => void, oben: Element | null): () => void {
  const ab = performance.now(), ZEICHEN = ["scroll", "pointerdown", "keydown"] as const;
  let id = 0;
  const warten = () => { window.clearTimeout(id); id = window.setTimeout(pruefen, 3000); };
  const weg = () => { window.clearTimeout(id); for (const z of ZEICHEN) window.removeEventListener(z, warten); };
  const pruefen = () => {
    if (oben && oben.getBoundingClientRect().bottom > 0 && performance.now() - ab < 12_000) { warten(); return; }
    weg(); fn();
  };
  for (const z of ZEICHEN) window.addEventListener(z, warten, { passive: true });
  warten();
  return weg;
}
