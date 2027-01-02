// ═══════════════════════════════════════════════════════════════════════════
// DIE STARTBÜHNE FESTHALTEN (E-699 Teil 8, 02.01.2027)
//
// Die Startbühne (#fi-start in index.html) geht weg, sobald die erste Seite eingehängt ist (App.tsx, StartbuehneWeg). Eine Seite, die
// danach erst ihre Daten holt, zeigte dem Kunden dazwischen Zwischenbilder: kurz den Anmelderahmen, dann eine leere Fläche, dann den
// Bereich. Eine solche Seite hält die Bühne fest, bis ihr Inhalt wirklich steht, höchstens sechs Sekunden nach dem Seitenaufruf.
//
// useLayoutEffect(() => startbuehneHalten(), []) — die Rückgabe gibt frei, auch beim Aushängen der Seite.
// ═══════════════════════════════════════════════════════════════════════════
const HOECHSTENS_MS = 6000;
let halter = 0;
const wartende = new Set<() => void>();

/** Hält die Startbühne fest und gibt die Funktion zurück, die sie freigibt. Mehrfach aufrufen schadet nicht. */
export function startbuehneHalten(): () => void {
  if (typeof document === "undefined" || !document.getElementById("fi-start")) return () => undefined;
  halter += 1;
  let frei = false;
  return () => {
    if (frei) return;
    frei = true;
    halter -= 1;
    if (halter === 0) for (const los of Array.from(wartende)) los();
  };
}

/** Ruft `los` genau einmal auf: sofort, wenn niemand hält, sonst mit der letzten Freigabe oder nach der Höchstzeit. */
export function startbuehneWennFrei(los: () => void) {
  if (halter === 0) { los(); return; }
  let getan = false;
  const einmal = () => {
    if (getan) return;
    getan = true;
    wartende.delete(einmal);
    window.clearTimeout(zeit);
    los();
  };
  const zeit = window.setTimeout(einmal, Math.max(0, HOECHSTENS_MS - performance.now()));
  wartende.add(einmal);
}
