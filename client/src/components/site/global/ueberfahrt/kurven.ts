// ═══════════════════════════════════════════════════════════════════════════
// DIE KURVEN DER ÜBERFAHRT — GSAP-FORMELN OHNE GSAP (E-542, Kern, 01.12.2026)
//
// Was ist das? Eine Kurve (englisch „ease“) macht aus dem Zeitanteil t (0 … 1) den Weg-Anteil: langsam anfahren,
// weich ankommen. Der Prototyp V2 „Die Überfahrt“ rechnete mit GSAP; die Plattform hat GSAP nicht und bekommt keine
// neue Abhängigkeit. Darum stehen hier dieselben Formeln, Zeichen für Zeichen wie im Quelltext von GSAP 3.12.5:
//   powerN.in  = t^(N+1) · powerN.out = 1 − (1 − t)^(N+1) · powerN.inOut stückweise · sine · expo · back(s).
// Die vier eigenen Kurven des Prototyps (CustomEase) sind echte kubische Bézier-Kurven — hier exakt gelöst
// (Newton + Halbierung, Genauigkeit 1e-10). GSAPs CustomEase arbeitet mit einer Tabelle und weicht davon bis zu
// 1,2·10⁻³ ab; das sieht niemand. Geprüft gegen echte GSAP-Werte: scripts/pruef-ueberfahrt-kern.ts.
// ═══════════════════════════════════════════════════════════════════════════

/** Zeitanteil 0 … 1 → Weg-Anteil (darf kurz über 1 schwingen, z. B. „aufstieg“, „back.out“). */
export type Kurve = (t: number) => number;

const potenzIn = (n: number): Kurve => (p) => p ** n;
const potenzOut = (n: number): Kurve => (p) => 1 - (1 - p) ** n;
const potenzInOut = (n: number): Kurve => (p) => (p < 0.5 ? (2 * p) ** n / 2 : 1 - (2 * (1 - p)) ** n / 2);
/** GSAP baut „out“ und „inOut“ aus „in“, wenn es keine eigene Formel gibt (_insertEase). */
const ausIn = (ein: Kurve): Kurve => (p) => 1 - ein(1 - p);
const inOutAusIn = (ein: Kurve): Kurve => (p) => (p < 0.5 ? ein(p * 2) / 2 : 1 - ein((1 - p) * 2) / 2);

export const linear: Kurve = (p) => p;

export const power1In = potenzIn(2);
export const power1Out = potenzOut(2);
export const power1InOut = potenzInOut(2);
export const power2In = potenzIn(3);
export const power2Out = potenzOut(3);
export const power2InOut = potenzInOut(3);
export const power3In = potenzIn(4);
export const power3Out = potenzOut(4);
export const power3InOut = potenzInOut(4);

const sineEin: Kurve = (p) => (p === 1 ? 1 : -Math.cos(p * (Math.PI / 2)) + 1);
export const sineIn = sineEin;
export const sineOut = ausIn(sineEin);
export const sineInOut = inOutAusIn(sineEin);

const expoEin: Kurve = (p) => (p ? 2 ** (10 * (p - 1)) : 0);
export const expoOut = ausIn(expoEin);

/** back.out(s) — schwingt über (s = 1,6 → +9,0 %). Wie GSAP: aus „back.in“ gespiegelt. */
export function backOut(s = 1.70158): Kurve {
  const ein: Kurve = (p) => (p ? p * p * ((s + 1) * p - s) : 0);
  return ausIn(ein);
}

/** Exakte kubische Bézier-Kurve wie CSS cubic-bezier(x1, y1, x2, y2): x wird nach t aufgelöst, y(t) ist das Ergebnis. */
export function kubischeBezier(x1: number, y1: number, x2: number, y2: number): Kurve {
  if (x1 === y1 && x2 === y2) return linear;
  const ax = 3 * x1 - 3 * x2 + 1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const xVon = (t: number) => ((ax * t + bx) * t + cx) * t;
  const yVon = (t: number) => ((ay * t + by) * t + cy) * t;
  const steigung = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  const tFuer = (x: number): number => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const f = xVon(t) - x;
      if (Math.abs(f) < 1e-10) return t;
      const d = steigung(t);
      if (Math.abs(d) < 1e-6) break;
      t -= f / d;
      if (t < 0 || t > 1) break;
    }
    let lo = 0, hi = 1;
    t = x;
    for (let i = 0; i < 64; i++) {
      const f = xVon(t);
      if (Math.abs(f - x) < 1e-10) return t;
      if (f < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return t;
  };
  return (x) => (x <= 0 ? 0 : x >= 1 ? 1 : yVon(tFuer(x)));
}

/**
 * Kurve aus mehreren kubischen Bézier-Stücken wie GSAPs CustomEase-Pfad „M0,0 C… C…“. Jedes Stück:
 * [x0, y0, x1, y1, x2, y2, x3, y3]; x muss in jedem Stück monoton steigen (sonst wäre es keine Kurve der Zeit).
 */
export function pfadKurve(stuecke: readonly (readonly number[])[]): Kurve {
  const b = (a: number, c: number, d: number, e: number, t: number) => {
    const u = 1 - t;
    return u * u * u * a + 3 * u * u * t * c + 3 * u * t * t * d + t * t * t * e;
  };
  return (x) => {
    if (x <= 0) return stuecke[0][1];
    if (x >= 1) return stuecke[stuecke.length - 1][7];
    const s = stuecke.find((g) => x <= g[6]) ?? stuecke[stuecke.length - 1];
    let lo = 0, hi = 1, t = 0.5;
    for (let i = 0; i < 64; i++) {
      t = (lo + hi) / 2;
      const f = b(s[0], s[2], s[4], s[6], t);
      if (Math.abs(f - x) < 1e-12) break;
      if (f < x) lo = t; else hi = t;
    }
    return b(s[1], s[3], s[5], s[7], t);
  };
}

/** „glas“ — alles, was ankommt (Text, Karten). Wie CSS cubic-bezier(.16, 1, .3, 1). */
export const glas = kubischeBezier(0.16, 1, 0.3, 1);
/** „kamera“ — weiche Fahrt nach einem Stand (Fahrt auf Delaware). */
export const kamera = kubischeBezier(0.42, 0, 0.22, 1);
/** „wende“ — die Urkunde dreht sich zur Rückseite. */
export const wende = kubischeBezier(0.56, 0, 0.14, 1);
/** „aufstieg“ — die Urkunde steigt: zwei Stücke, schwingt bei 56 % der Zeit um +3,2 % über und setzt weich. */
export const aufstieg = pfadKurve([
  [0, 0, 0.26, 0.04, 0.24, 1.08, 0.58, 1.03],
  [0.58, 1.03, 0.78, 0.996, 0.9, 1, 1, 1],
]);

/** Alle Kurven unter ihren GSAP-Namen (so liest sich ein Drehbuch wie der Prototyp). */
export const K = {
  linear,
  none: linear,
  "power1.in": power1In, "power1.out": power1Out, "power1.inOut": power1InOut,
  "power2.in": power2In, "power2.out": power2Out, "power2.inOut": power2InOut,
  "power3.in": power3In, "power3.out": power3Out, "power3.inOut": power3InOut,
  "sine.in": sineIn, "sine.out": sineOut, "sine.inOut": sineInOut,
  "expo.out": expoOut,
  "back.out(1.3)": backOut(1.3),
  "back.out(1.6)": backOut(1.6),
  glas, kamera, wende, aufstieg,
} as const satisfies Record<string, Kurve>;
export type KurvenName = keyof typeof K;

/** Was GSAP nimmt, wenn ein Baustein keine Kurve nennt: power1.out. */
export const STANDARD_KURVE: Kurve = power1Out;

/** Die Kurven, die CSS genau so kennt (für CSS-Animationen und den Text-Auftakt). */
export const CSS_KURVE = {
  linear: "linear",
  glas: "cubic-bezier(.16, 1, .3, 1)",
  kamera: "cubic-bezier(.42, 0, .22, 1)",
  wende: "cubic-bezier(.56, 0, .14, 1)",
  /** exakt: 1 − (1 − t)² ist eine Bézier-Kurve mit diesen Punkten */
  "power1.out": "cubic-bezier(.3333, .6667, .6667, 1)",
  "power1.in": "cubic-bezier(.3333, 0, .6667, .3333)",
  "power2.out": "cubic-bezier(.3333, 1, .6667, 1)",
  "power2.in": "cubic-bezier(.3333, 0, .6667, 0)",
} as const;

/**
 * Jede Kurve als CSS-Funktion linear(…) mit `stuetzen` Stützstellen — für Web Animations und CSS, wo es keine
 * cubic-bezier-Entsprechung gibt (power3, inOut, aufstieg, back). Ältere Browser kennen linear() nicht:
 * vorher mit `cssLinearMoeglich()` fragen.
 */
export function cssLinear(kurve: Kurve, stuetzen = 40): string {
  const teile: string[] = [];
  for (let i = 0; i <= stuetzen; i++) {
    const t = i / stuetzen;
    const y = Math.round(kurve(t) * 10000) / 10000;
    teile.push(i === 0 || i === stuetzen ? String(y) : `${y} ${Math.round(t * 10000) / 100}%`);
  }
  return `linear(${teile.join(", ")})`;
}

export function cssLinearMoeglich(): boolean {
  try {
    return typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("animation-timing-function", "linear(0, 1)");
  } catch {
    return false;
  }
}
