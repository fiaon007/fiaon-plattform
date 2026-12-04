// ═══════════════════════════════════════════════════════════════════════════
// DIE ZEICHNUNG DES REGISTERSIEGELS (E-542 Bau-3, 03.12.2026)
//
// Eigene Vektorzeichnung für den Auftakt „register“ — kein Amtssiegel, kein Wappen, nichts nachgebaut. viewBox 0 0 400 400,
// Mittelpunkt (200, 200). Wird einmal gerechnet und gemerkt.
//   striche   180 feine Teilstriche am Rand, jeder 15. länger (wie auf einem Kompass)
//   rosette   ein gewebtes Band wie auf Wertpapieren: Schleifen r(θ) = R + A · sin(k·θ + Phase), glatt als kubische Stücke
//   stern     die Windrose des FIAON-Siegels (16 Spitzen)
// ═══════════════════════════════════════════════════════════════════════════
const M = 200;
const z = (v: number) => String(Math.round(v * 10) / 10);
const p = (r: number, w: number) => `${z(M + Math.cos(w) * r)} ${z(M + Math.sin(w) * r)}`;

/** Ein Band der Rosette: Radius, Ausschlag, Wellen je Umlauf, Schleifen. */
const BAENDER: readonly (readonly [number, number, number, number])[] = [[97, 17, 16, 9], [58, 13, 12, 7]];

function band(R: number, A: number, k: number, n: number): string {
  const N = k * 4, h = (2 * Math.PI) / N;
  let d = "";
  for (let j = 0; j < n; j++) {
    const ph = (j * 2 * Math.PI) / n;
    const punkt = (th: number) => {
      const r = R + A * Math.sin(k * th + ph), dr = A * k * Math.cos(k * th + ph), c = Math.cos(th), s = Math.sin(th);
      return [M + r * c, M + r * s, dr * c - r * s, dr * s + r * c] as const;
    };
    for (let i = 0; i < N; i++) {
      const a = punkt(i * h), b = punkt((i + 1) * h);
      if (i === 0) d += `M${z(a[0])} ${z(a[1])}C${z(a[0] + (h / 3) * a[2])} ${z(a[1] + (h / 3) * a[3])} ${z(b[0] - (h / 3) * b[2])} ${z(b[1] - (h / 3) * b[3])} ${z(b[0])} ${z(b[1])}`;
      else d += `S${z(b[0] - (h / 3) * b[2])} ${z(b[1] - (h / 3) * b[3])} ${z(b[0])} ${z(b[1])}`;
    }
  }
  return d;
}

export interface RegisterZeichnung { striche: string; rosette: string; stern: string }
let fertig: RegisterZeichnung | null = null;

export function registerZeichnung(): RegisterZeichnung {
  if (fertig) return fertig;
  let striche = "", stern = "";
  for (let i = 0; i < 180; i++) {
    const w = (i / 180) * 2 * Math.PI - Math.PI / 2;
    striche += `M${p(i % 15 ? 170 : 165.5, w)}L${p(174, w)}`;
  }
  for (let i = 0; i < 16; i++) {
    const w = (i / 16) * 2 * Math.PI - Math.PI / 2, r = i % 4 === 0 ? 21 : i % 2 === 0 ? 12.5 : 6;
    stern += `${i ? "L" : "M"}${z(Math.cos(w) * r)} ${z(Math.sin(w) * r)}`;
  }
  fertig = { striche, rosette: BAENDER.map((b) => band(...b)).join(""), stern: `${stern}Z` };
  return fertig;
}
