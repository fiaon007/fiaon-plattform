// ═══════════════════════════════════════════════════════════════════════════
// VORWÄRTS: EIN ABLAUF, DEN DAS SCROLLEN ANSCHIEBT (E-698, Startseite Teil 2, 01.01.2027)
//
// Für die großen Szenen der Startseite (Anflug auf Miami). Der Bildlauf gibt das Ziel vor, der Ablauf gleitet weich hinterher und
// braucht für den ganzen Weg mindestens `dauer`, auch wenn jemand in einem Satz ans Ende springt. Er läuft nur vorwärts: Wer
// zurückscrollt, sieht das fertige Bild, nichts spielt zweimal. Am Ende steht alles still, kein Bild wird mehr gerechnet.
// Dasselbe Verhalten hat der Nachtflug am Ende der Unterseiten (global-seite/Nachtflug.tsx, E-699).
//
// Notbremse: Kommt ein Gerät nicht nach (die ersten Bilder dauern im Mittel über 34 ms), zeigt `bremse` gleich das Endbild. Ruckeln ist
// schlimmer als Stillstand.
// ═══════════════════════════════════════════════════════════════════════════
import { ruhigGewuenscht } from "@/components/site/global/bewegung";

export const klemme = (t: number, a = 0, b = 1): number => (t < a ? a : t > b ? b : t);

export interface Vorwaerts {
  /** Die Zeichnung steht: erstes Bild zeigen und loslaufen. Nach jeder neuen Größe wieder aufrufen. */
  bereit(): void;
  /** Aufräumen beim Verlassen der Seite. */
  weg(): void;
}

/** Diese Bilder werden gemessen; das erste zählt nicht (es trägt den Aufbau). Ein einzelner Hänger zählt höchstens 90 ms. */
const MESSEN = 14, HAENGER_MS = 90, LANGSAM_MS = 34;

export function vorwaerts(zeige: (p: number) => void, soll: () => number, { dauer = 2600, nachlauf = 170, bremse }: { dauer?: number; nachlauf?: number; bremse?: () => void } = {}): Vorwaerts {
  const ruhig = ruhigGewuenscht();
  let p = ruhig ? 1 : 0, raf = 0, zuletzt = 0, steht = false, bilder = 0, summe = 0;
  const lauf = (jetzt: number) => {
    raf = 0;
    const dt = Math.min(64, zuletzt ? jetzt - zuletzt : 16), ziel = Math.max(p, klemme(soll()));
    if (bremse && zuletzt && bilder < MESSEN) {
      if (bilder++) summe += Math.min(HAENGER_MS, jetzt - zuletzt);
      if (bilder === MESSEN && summe / (MESSEN - 1) > LANGSAM_MS) { p = 1; bremse(); return; }
    }
    zuletzt = jetzt;
    p = Math.min(ziel, p + Math.min((ziel - p) * (1 - Math.exp(-dt / nachlauf)) + 0.0004, dt / dauer));
    zeige(p);
    if (p < ziel) raf = requestAnimationFrame(lauf); else zuletzt = 0;
  };
  const anstoss = () => { if (steht && p < 1 && !raf) raf = requestAnimationFrame(lauf); };
  window.addEventListener("scroll", anstoss, { passive: true });
  return {
    bereit() { steht = true; zeige(p); anstoss(); },
    weg() { window.removeEventListener("scroll", anstoss); if (raf) cancelAnimationFrame(raf); },
  };
}
