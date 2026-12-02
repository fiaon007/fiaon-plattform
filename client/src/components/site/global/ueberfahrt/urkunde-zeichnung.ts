// ═══════════════════════════════════════════════════════════════════════════
// DIE ZEICHNUNG DER URKUNDE: SIEGEL UND GUILLOCHE (E-542, Kern, 01.12.2026)
//
// Eigene Vektorzeichnung — kein amtliches Formular, kein Amtssiegel. Beides wird einmal gerechnet und gemerkt.
//
// Guilloche (das gewebte Band wie auf Wertpapieren): zwei Bänder, 11 + 8 Schleifen, je Schleife
// r(θ) = R + A · sin(k·θ + Phase). Der Prototyp zeichnete jede Schleife mit 541 Punkten (10.279 Linienstücke,
// 133.633 Zeichen im DOM). Hier: glatte kubische Bézier-Stücke, 6 je Welle, aus der echten Ableitung (Hermite),
// Folgestücke als „s“, zwei Nachkommastellen, relativ geschrieben → ≈ 35.000 Zeichen und 1.722 Kurvenstücke.
// Abweichung von der idealen Kurve ≈ 0,06 px bei der größten Darstellung (275 px) — so groß wie der Fehler der
// Prototyp-Polylinie selbst; nachgemessen in scripts/pruef-ueberfahrt-kern.ts.
// ═══════════════════════════════════════════════════════════════════════════

/** Radius, Ausschlag, Wellen je Umlauf, Schleifen — wie im Prototyp. Mittelpunkt (100, 100), viewBox 0 0 200 200. */
export const GUILLOCHE_BAENDER: readonly (readonly [number, number, number, number])[] = [[78, 13, 13, 11], [52, 7, 18, 8]];
export const GUILLOCHE_JE_WELLE = 6;

const r2 = (v: number): number => Math.round(v * 100) / 100;
const zahl = (v: number): string => {
  const r = r2(v);
  if (r === 0) return "0";
  const s = String(r);
  return s.startsWith("0.") ? s.slice(1) : s.startsWith("-0.") ? `-${s.slice(2)}` : s;
};
const folge = (...v: number[]): string => v.map(zahl).join(" ").replace(/ -/g, "-");

let guillocheCache: string | null = null;

/** Der Pfad der Guilloche (viewBox 0 0 200 200), einmal gerechnet. */
export function guillochePfad(): string {
  if (guillocheCache) return guillocheCache;
  let d = "";
  for (const [R, A, k, n] of GUILLOCHE_BAENDER) {
    const N = GUILLOCHE_JE_WELLE * k, h = (2 * Math.PI) / N;
    for (let j = 0; j < n; j++) {
      const ph = (j * 2 * Math.PI) / n;
      const punkt = (th: number) => {
        const r = R + A * Math.sin(k * th + ph), dr = A * k * Math.cos(k * th + ph);
        const c = Math.cos(th), s = Math.sin(th);
        return { x: 100 + r * c, y: 100 + r * s, dx: dr * c - r * s, dy: dr * s + r * c };
      };
      const a0 = punkt(0);
      let px = r2(a0.x), py = r2(a0.y);
      d += `M${folge(px, py)}`;
      for (let i = 0; i < N; i++) {
        const a = punkt(i * h), b = punkt((i + 1) * h);
        const c2x = r2(b.x - (h / 3) * b.dx), c2y = r2(b.y - (h / 3) * b.dy), ex = r2(b.x), ey = r2(b.y);
        if (i === 0) {
          const c1x = r2(a.x + (h / 3) * a.dx), c1y = r2(a.y + (h / 3) * a.dy);
          d += `c${folge(c1x - px, c1y - py, c2x - px, c2y - py, ex - px, ey - py)}`;
        } else {
          d += `s${folge(c2x - px, c2y - py, ex - px, ey - py)}`;
        }
        px = ex; py = ey;
      }
    }
  }
  guillocheCache = d;
  return d;
}

let siegelCache: { zacken: string; stern: string } | null = null;

/** Zacken (72 Striche am Rand) und der Stern (16 Spitzen) des Siegels, viewBox 0 0 100 100. */
export function siegelGeometrie(): { zacken: string; stern: string } {
  if (siegelCache) return siegelCache;
  let zacken = "", stern = "";
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    zacken += `M${(50 + Math.cos(a) * 44.2).toFixed(2)} ${(50 + Math.sin(a) * 44.2).toFixed(2)}L${(50 + Math.cos(a) * 46.6).toFixed(2)} ${(50 + Math.sin(a) * 46.6).toFixed(2)}`;
  }
  for (let i = 0; i < 16; i++) {
    const w = (i / 16) * Math.PI * 2 - Math.PI / 2, r = i % 4 === 0 ? 21 : i % 2 === 0 ? 13 : 6.5;
    stern += `${i ? "L" : "M"}${(50 + Math.cos(w) * r).toFixed(2)} ${(50 + Math.sin(w) * r).toFixed(2)}`;
  }
  siegelCache = { zacken, stern: `${stern}Z` };
  return siegelCache;
}
