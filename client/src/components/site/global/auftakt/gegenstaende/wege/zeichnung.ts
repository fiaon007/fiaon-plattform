// ═══════════════════════════════════════════════════════════════════════════
// DIE ZEICHNUNG DER WEGE: LICHTFADEN UND STATIONEN (E-542 Bau-3, A3, 03.12.2026)
//
// Ein Faden ist eine Kette kubischer Bézierstücke. Gezeichnet wird er nicht als Strich, sondern als Fläche, die von fern
// (haarfein) nach nah (kräftiger) wächst — so bekommt die Flugbahn Tiefe wie auf der Karte der Startseite. Die Stationen
// sitzen genau auf dem Faden: Zu jeder Höhe y wird das x der Kurve gesucht (die Kurven laufen von oben nach unten oder
// umgekehrt, y ist also eindeutig). Gerechnet wird in 1/10 em (viewBox 460 breit), einmal je Anordnung, ohne DOM-Messung.
// ═══════════════════════════════════════════════════════════════════════════

import type { CSSProperties } from "react";

export type Punkt = readonly [number, number];
/** Viele CSS-Variablen auf einmal (Werte der Rechnung) als Stil — ohne Umweg über eine Typumwandlung. */
export const stilWerte = (w: Record<string, string>): CSSProperties => Object.assign({} as CSSProperties, w);
/** Ein Bézierstück: erster Griff, zweiter Griff, Ende. */
export type Stueck = readonly [Punkt, Punkt, Punkt];

const r1 = (v: number): number => Math.round(v * 10) / 10;

/** Dichte Punktfolge der ganzen Kette. */
export function kurve(start: Punkt, stuecke: readonly Stueck[], je = 22): Punkt[] {
  const aus: Punkt[] = [start];
  let p = start;
  for (const [a, b, e] of stuecke) {
    for (let i = 1; i <= je; i++) {
      const t = i / je, u = 1 - t;
      const k0 = u * u * u, k1 = 3 * u * u * t, k2 = 3 * u * t * t, k3 = t * t * t;
      aus.push([k0 * p[0] + k1 * a[0] + k2 * b[0] + k3 * e[0], k0 * p[1] + k1 * a[1] + k2 * b[1] + k3 * e[1]]);
    }
    p = e;
  }
  return aus;
}

/** Derselbe Faden als Bézierpfad (für Hof und Nebenlinien). */
export const pfad = (start: Punkt, stuecke: readonly Stueck[]): string =>
  `M${r1(start[0])} ${r1(start[1])}` + stuecke.map((s) => "C" + s.map((p) => `${r1(p[0])} ${r1(p[1])}`).join(" ")).join("");

/** Wo liegt der Faden auf der Höhe y? */
export function xBei(punkte: readonly Punkt[], y: number): number {
  for (let i = 1; i < punkte.length; i++) {
    const a = punkte[i - 1], b = punkte[i];
    if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
  }
  return punkte[punkte.length - 1][0];
}

/** Der Faden als Fläche: vorne `von` breit (fern), am Ende `bis` (nah). */
export function band(punkte: readonly Punkt[], von: number, bis: number): string {
  const links: string[] = [], rechts: string[] = [];
  const n = punkte.length;
  for (let i = 0; i < n; i++) {
    const a = punkte[Math.max(0, i - 1)], b = punkte[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const h = (von + (bis - von) * (i / (n - 1))) / 2;
    const p = punkte[i];
    links.push(`${(p[0] - (dy / l) * h).toFixed(2)} ${(p[1] + (dx / l) * h).toFixed(2)}`);
    rechts.push(`${(p[0] + (dy / l) * h).toFixed(2)} ${(p[1] - (dx / l) * h).toFixed(2)}`);
  }
  return `M${links.join("L")}L${rechts.reverse().join("L")}Z`;
}

// ═══ Der Flug ═════════════════════════════════════════════════════════════════
/** Zeitschritte des Flugs — dieselbe Zahl wie in @keyframes at-w-flug (global-auftakt-wege.css). */
export const SCHRITTE = 16;
/** Vorn zügig, zur Landung hin ruhiger. */
const weg = (t: number): number => 1 - Math.pow(1 - t, 1.35);
const zeit = (s: number): number => 1 - Math.pow(1 - Math.min(1, Math.max(0, s)), 1 / 1.35);

/** Wo das Licht zu gleichen Zeitschritten steht, und wann es an einem Punkt vorbeikommt (0 … 1). */
export function flugBild(punkte: readonly Punkt[]): { punkte: Punkt[]; zeitBei: (p: Punkt) => number } {
  const lang = [0];
  for (let i = 1; i < punkte.length; i++) lang.push(lang[i - 1] + Math.hypot(punkte[i][0] - punkte[i - 1][0], punkte[i][1] - punkte[i - 1][1]));
  const L = lang[lang.length - 1];
  const bei = (d: number): Punkt => {
    let i = 1;
    while (i < lang.length - 1 && lang[i] < d) i++;
    const f = (d - lang[i - 1]) / (lang[i] - lang[i - 1] || 1), p = punkte[i - 1], q = punkte[i];
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  };
  return {
    punkte: Array.from({ length: SCHRITTE + 1 }, (_, i) => bei(weg(i / SCHRITTE) * L)),
    zeitBei: (p) => {
      let naechster = 0, abstand = Infinity;
      for (let i = 0; i < punkte.length; i++) { const d = Math.hypot(punkte[i][0] - p[0], punkte[i][1] - p[1]); if (d < abstand) { abstand = d; naechster = i; } }
      return zeit(lang[naechster] / L);
    },
  };
}
