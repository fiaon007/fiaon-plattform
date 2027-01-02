// ═══════════════════════════════════════════════════════════════════════════
// MIAMI BEI NACHT: DAS GELÄNDE (E-698, Startseite Teil 2, 01.01.2027)
//
// Die Stadt, auf die der Anflug zuläuft (anflug-zeichner.ts). Küste, Inseln, Brücken und das Straßenraster stehen dort, wo sie liegen:
// Miami ist ein Raster aus ganzen Meilen, gezählt ab Flagler Street und Miami Avenue, zehn Avenues und sechzehn Straßen je Meile.
// Die Lage ist von Hand gezeichnet, auf etwa 200 Meter genau; die einzelnen Lichter würfelt ein fester Zufall, jedes Mal gleich.
// Alle Maße in Kilometern: x nach Osten, y nach Norden, Ursprung Flagler Street Ecke Miami Avenue. Keine fremden Kartendaten.
// ═══════════════════════════════════════════════════════════════════════════

import { etappenUhr } from "../etappen";

const LAT0 = 25.7743, LON0 = -80.1935, KX = 100.23, KY = 110.77;
type P = readonly [number, number];
/** Breite und Länge in Kilometer ab dem Ursprung. */
const km = (lat: number, lon: number): P => [(lon - LON0) * KX, (lat - LAT0) * KY];
/** Ecken brechen (Chaikin): Ufer und Brücken sind gezeichnet, kein Vieleck. */
const rund = (l: readonly P[], zu: boolean, mal = 2): P[] => {
  let a = l.slice();
  for (let m = 0; m < mal; m++) {
    const b: P[] = zu ? [] : [a[0]], n = a.length;
    for (let i = 0; i < (zu ? n : n - 1); i++) { const [x0, y0] = a[i], [x1, y1] = a[(i + 1) % n]; b.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25], [x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]); }
    if (!zu) b.push(a[n - 1]);
    a = b;
  }
  return a;
};
/** Ein Ufer ist nie glatt: jede Kante in vier Stücken, jedes ein wenig verschoben (`weit` in Kilometern). Immer dieselbe Küste. */
const ufer = (l: readonly P[], weit: number, saat: number): P[] => {
  let a = saat;
  const z = () => { a = (a * 16807) % 2147483647; return (a / 2147483647 - 0.5) * weit; };
  return l.flatMap(([x, y], i) => { const [u, v] = l[(i + 1) % l.length]; return [0, 0.25, 0.5, 0.75].map((q) => [x + (u - x) * q + (q ? z() : 0), y + (v - y) * q + (q ? z() : 0)] as P); });
};
const zug = (...z: number[]): P[] => { const aus: P[] = []; for (let i = 0; i < z.length; i += 2) aus.push(km(z[i], z[i + 1])); return aus; };

/** Das Festland an der Biscayne Bay von Nord nach Süd; im Westen reicht es durch die Everglades bis an den Horizont. */
export const FESTLAND = zug(
  25.985, -80.15, 25.93, -80.15, 25.905, -80.146, 25.89, -80.155, 25.875, -80.163, 25.863, -80.17, 25.85, -80.178, 25.83, -80.183, 25.812, -80.186, 25.795, -80.186,
  25.788, -80.1862, 25.78, -80.1855, 25.7725, -80.1842, 25.7702, -80.1885, 25.765, -80.19, 25.755, -80.194, 25.748, -80.205, 25.74, -80.215, 25.728, -80.233, 25.715, -80.245,
  25.7, -80.253, 25.68, -80.262, 25.66, -80.268, 25.63, -80.295, 25.6, -80.305, 25.55, -80.325, 25.3, -80.36, 25.14, -80.9, 25.12, -81.42, 26.6, -81.42, 26.6, -80.06, 26.1, -80.11, 25.985, -80.123,
);
/** Miami Beach mit Surfside, Bal Harbour und Sunny Isles: eine schmale Insel vor der Bucht. */
export const STRANDINSEL = rund(zug(
  25.975, -80.119, 25.94, -80.1205, 25.905, -80.1215, 25.89, -80.1215, 25.87, -80.1195, 25.85, -80.1185, 25.83, -80.1205, 25.815, -80.122, 25.8, -80.1255, 25.79, -80.1285,
  25.78, -80.13, 25.77, -80.1315, 25.764, -80.1305, 25.766, -80.14, 25.775, -80.1425, 25.79, -80.145, 25.8, -80.144, 25.812, -80.14, 25.825, -80.1385, 25.845, -80.1365,
  25.86, -80.133, 25.875, -80.1305, 25.89, -80.131, 25.9, -80.127, 25.94, -80.1265, 25.975, -80.1255,
), true, 1);
const DODGE = rund(zug(25.7818, -80.18, 25.778, -80.16, 25.7705, -80.145, 25.7665, -80.147, 25.7695, -80.165, 25.7745, -80.181), true, 1);
const FISHER = rund(zug(25.7645, -80.146, 25.7635, -80.138, 25.758, -80.1385, 25.7575, -80.146), true);
const VIRGINIA = rund(ufer(zug(25.7555, -80.167, 25.7552, -80.1575, 25.7505, -80.1495, 25.7415, -80.1455, 25.736, -80.1485, 25.735, -80.155, 25.7365, -80.163, 25.741, -80.17, 25.7485, -80.1715), 0.34, 11), true, 1);
const KEY = rund(ufer(zug(25.716, -80.158, 25.69, -80.1555, 25.666, -80.157, 25.668, -80.172, 25.69, -80.1755, 25.71, -80.168), 0.3, 23), true, 1);
const kreis = (lat: number, lon: number, rx: number, ry: number): P[] => { const [x, y] = km(lat, lon); return Array.from({ length: 14 }, (_, i) => [x + rx * Math.cos(i * 0.4488), y + ry * Math.sin(i * 0.4488)] as P); };
/** Die kleinen Inseln in der Bucht: Venetian, Star, Palm, Hibiscus, North Bay Village, Bay Harbor, Indian Creek. */
const INSELCHEN = [
  kreis(25.7903, -80.1512, 0.28, 0.62), kreis(25.7903, -80.1585, 0.28, 0.62), kreis(25.7903, -80.1657, 0.28, 0.62), kreis(25.7903, -80.172, 0.24, 0.52), kreis(25.7785, -80.1508, 0.24, 0.62),
  kreis(25.7785, -80.1578, 0.72, 0.16), kreis(25.7822, -80.159, 0.66, 0.16), kreis(25.785, -80.1765, 0.5, 0.42), kreis(25.8475, -80.1535, 0.42, 0.42), kreis(25.8535, -80.139, 0.62, 0.3), kreis(25.887, -80.1355, 0.3, 0.7),
];
export const INSELN: readonly (readonly P[])[] = [STRANDINSEL, DODGE, FISHER, VIRGINIA, KEY, ...INSELCHEN];

/** Die Brücken über die Bucht und die Straßen, in die sie münden. */
const BRUECKEN = [
  zug(25.7875, -80.1885, 25.7855, -80.18, 25.78, -80.163, 25.7745, -80.15, 25.7735, -80.1415),          // MacArthur
  zug(25.7903, -80.187, 25.7905, -80.145),                                                                // Venetian
  zug(25.812, -80.19, 25.8105, -80.165, 25.8128, -80.139),                                              // Julia Tuttle
  zug(25.848, -80.186, 25.847, -80.165, 25.849, -80.145, 25.8545, -80.13),                                // 79th Street
  zug(25.8895, -80.165, 25.887, -80.14, 25.8875, -80.125),                                               // Broad
  zug(25.7475, -80.206, 25.742, -80.19, 25.7375, -80.172, 25.73, -80.1625, 25.716, -80.163),               // Rickenbacker
];
/** Die Stadtautobahnen: I-95, Dolphin, Airport Expressway, Palmetto. */
const BAHNEN = [
  zug(25.755, -80.2, 25.775, -80.2015, 25.79, -80.204, 25.83, -80.206, 25.87, -80.2095, 25.925, -80.208, 25.975, -80.168),
  zug(25.787, -80.19, 25.784, -80.215, 25.779, -80.25, 25.7805, -80.3, 25.7815, -80.39),
  zug(25.811, -80.19, 25.811, -80.255),
  zug(25.68, -80.318, 25.78, -80.322, 25.87, -80.3225, 25.922, -80.308, 25.927, -80.21),
];
/** Tamiami Trail: die eine Straße durch die Everglades bis ans andere Meer. */
const TRAIL = zug(25.7615, -80.44, 25.7615, -80.6, 25.761, -80.83, 25.86, -81.1);
/** Strandstraßen: Collins Avenue, Alton Road. */
const STRAND = [
  zug(25.7665, -80.1327, 25.78, -80.1312, 25.79, -80.1296, 25.8, -80.1267, 25.815, -80.1232, 25.83, -80.1217, 25.85, -80.1198, 25.87, -80.1206, 25.89, -80.1226, 25.905, -80.1226, 25.94, -80.1216, 25.975, -80.1203),
  zug(25.768, -80.139, 25.79, -80.1412, 25.81, -80.1352, 25.83, -80.1332, 25.85, -80.1302),
];

/** Fester Zufall (mulberry32): dieselbe Stadt bei jedem Aufruf. */
function zufall(saat: number): () => number {
  let a = saat >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function liegtIn(f: readonly P[], x: number, y: number): boolean {
  let drin = false;
  for (let i = 0, j = f.length - 1; i < f.length; j = i++) {
    const [xi, yi] = f[i], [xj, yj] = f[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) drin = !drin;
  }
  return drin;
}

/** Lichter: Ort und Höhe in Kilometern, Kraft (1 = Straßenlaterne in 9 km), Ton (0 warm · 1 weiß · 2 kühl), Hof (heller Punkt mit Schein). */
export interface Lichter { n: number; x: Float32Array; y: Float32Array; h: Float32Array; kraft: Float32Array; ton: Uint8Array; hof: Uint8Array; /** Ab hier stehen die Fenster der Hochhäuser. */ abTurm: number; /** Was sich im Wasser spiegelt: 1 im Atlantik, 2 in der Bucht. */ wasser: Uint8Array }
/** Ein Hochhaus als Körper: Ort, halbe Breite, Höhe in Kilometern. */
export interface Turm { x: number; y: number; b: number; h: number }
/** Wo ein Ort am Ende des Flugs im Bild steht: waagrecht, senkrecht, Abstand. Rückweg: vom Bildpunkt auf den Boden. */
export interface Blick { hin(x: number, y: number): readonly [number, number, number]; rueck(X: number, Y: number): readonly [number, number]; breite: number; fern: number; kueste: number }

/** Die ganze Stadt, so dicht gestreut, wie das Bild es braucht. `dichte` 1 = Rechner, kleiner = Telefon. In Etappen (../etappen.ts). */
export function* stadtLichter(dichte: number, blick: Blick): Generator<undefined, { lichter: Lichter; tuerme: Turm[] }, undefined> {
  const uhr = etappenUhr();
  const X: number[] = [], Y: number[] = [], H: number[] = [], K: number[] = [], T: number[] = [], F: number[] = [], W: number[] = [], tuerme: Turm[] = [];
  /** Gilt für alle Lichter, die gerade gesetzt werden. */
  let spiegel = 0;
  const w = zufall(1896); // Gründungsjahr der Stadt Miami
  const ton = () => { const q = w(); return q < 0.58 ? 0 : q < 0.84 ? 1 : 2; };
  const setze = (x: number, y: number, h: number, kraft: number, t = ton(), hof = 0) => { X.push(x); Y.push(y); H.push(h); K.push(kraft); T.push(t); F.push(hof); W.push(spiegel); };
  const MEILE = 1.609344;
  /** Ohne Laternen: das Flughafenfeld und die Golfplätze. */
  const dunkel = (x: number, y: number) => (x > -11.6 && x < -7.6 && y > 1.1 && y < 3.6) || (x > -6.6 && x < -5.2 && y > -4.2 && y < -2.6) || (x > -3.6 && x < -2.6 && y > 9.4 && y < 10.6);
  /** Wie dicht es dort leuchtet: Zentren heller, zum Rand der Everglades hin endet die Stadt. */
  const stadt = (x: number, y: number) => {
    if (x < -25.5) return 0;
    let s = 0.5;
    for (const [cx, cy, r, v] of [[-0.6, -0.4, 2.6, 0.7], [-11.5, -7.6, 2.4, 0.35], [-16, 4.6, 3.4, 0.3], [-9.6, 9.2, 3.2, 0.28], [-6.5, -4.6, 2.2, 0.25], [0.2, 2.4, 1.8, 0.35]] as const) s += v * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * r * r));
    return s * (x < -23 ? (25.5 + x) / 2.5 : 1);
  };

  // Laternen entlang einer Linie, im Bild immer etwa gleich weit auseinander. Fluchtet die Straße, rücken sie sonst zu einem Balken zusammen.
  const linie = (l: readonly P[], weite: number, kraft: number, t: number | undefined, spuren: number, hof = 0, nur?: (x: number, y: number) => boolean) => {
    for (let i = 1; i < l.length; i++) {
      const [x0, y0] = l[i - 1], [x1, y1] = l[i], len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
      for (let s = w() * 0.05; s < len;) {
        const x = x0 + ux * s, y = y0 + uy * s, a = blick.hin(x, y), b = blick.hin(x + ux * 0.05, y + uy * 0.05);
        const jeKm = Math.max(4, Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05);
        if ((!nur || nur(x, y)) && w() < 0.94) {
          const v = (Math.floor(w() * spuren) - (spuren - 1) / 2) * 0.026;
          setze(x - uy * v + (w() - 0.5) * 0.012, y + ux * v + (w() - 0.5) * 0.012, 0.01, kraft * (0.45 + w() * 0.9), t, w() < hof ? 1 : 0);
        }
        s += Math.max(0.016, (weite / jeKm) * (0.7 + w() * 0.6)) / dichte;
      }
    }
  };
  const landein = (x: number, y: number) => liegtIn(FESTLAND, x, y) && !dunkel(x, y) && w() < 0.55 + stadt(x, y) * 0.5;

  // 1 · Das große Raster: jede halbe Meile eine Hauptstraße, jede zweite davon heller.
  for (let k = -30; k <= 36; k++) { const ganz = k % 2 !== 0, y = k * MEILE * 0.5; linie([[1.2, y], [-25.5, y]], ganz ? 2.1 : 2.9, ganz ? 1.0 : 0.62, undefined, ganz ? 2 : 1, 0, landein); if (uhr.voll()) { yield; uhr.neu(); } }
  for (let k = 0; k <= 31; k++) { const ganz = k % 2 !== 0, x = -k * MEILE * 0.5; linie([[x, -26], [x, 30]], ganz ? 2.3 : 3.1, ganz ? 0.95 : 0.6, undefined, ganz ? 2 : 1, 0, landein); if (uhr.voll()) { yield; uhr.neu(); } }
  // 2 · Die Wohnstraßen: gleichmäßig über das Bild gestreut, dann auf die nächste Straße gerückt (16 Straßen und 10 Avenues je Meile).
  for (let i = 0; i < 15500 * dichte; i++) {
    if (i % 200 === 0 && uhr.voll()) { yield; uhr.neu(); }
    const a = blick.rueck((w() * 1.9 - 0.45) * blick.breite, blick.fern + Math.pow(w(), 0.86) * (blick.kueste - blick.fern));
    let [x, y] = a;
    if (w() < 0.62) y = Math.round(y / (MEILE / 16)) * (MEILE / 16); else x = Math.round(x / (MEILE / 10)) * (MEILE / 10);
    if (!liegtIn(FESTLAND, x, y) || dunkel(x, y)) continue;
    const s = stadt(x, y);
    if (w() < 0.3 + s) setze(x, y, 0.008, (0.16 + w() * w() * 0.62) * (0.7 + s * 0.6));
  }
  // 3 · Autobahnen, Brücken, Strandstraßen.
  for (const l of BAHNEN) linie(l, 1.7, 1.15, undefined, 4, 0.006);
  for (const l of BRUECKEN) linie(rund(l, false), 2.1, 0.95, 1, 2, 0.02);
  linie(TRAIL, 3.4, 0.5, 0, 1);
  spiegel = 1; linie(STRAND[0], 1.9, 1.05, undefined, 3, 0.035); spiegel = 0;
  linie(STRAND[1], 2.3, 0.8, undefined, 2, 0.02);
  // 4 · Die Inseln: dicht bewohnt, nur Virginia Key ist fast dunkel (ein Park mit Klärwerk und Meeresschule). Der Hafen hell und kühl.
  for (const [f, n, kraft] of [[STRANDINSEL, 7600, 0.62], [VIRGINIA, 190, 0.34], [KEY, 420, 0.5], [FISHER, 130, 0.6], ...INSELCHEN.map((f) => [f, 74, 0.5] as const)] as const) {
    let x0 = 99, x1 = -99, y0 = 99, y1 = -99;
    for (const [x, y] of f) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let i = 0; i < n * dichte; i++) {
      if (i % 200 === 0 && uhr.voll()) { yield; uhr.neu(); }
      const x = x0 + w() * (x1 - x0), y = w() < 0.55 ? Math.round((y0 + w() * (y1 - y0)) / 0.1) * 0.1 : y0 + w() * (y1 - y0);
      if (liegtIn(f, x, y)) setze(x, y, 0.008, kraft * (0.25 + w() * w() * 1.3));
    }
  }
  for (let i = 0; i < 260 * dichte; i++) { const t = w(); setze(0.95 + t * 3.1, 0.52 - t * 1.05 + (w() - 0.5) * 0.5, 0.012 + w() * 0.035, 0.5 + w() * 0.9, 2, w() < 0.03 ? 1 : 0); }
  /* Zwei Kreuzfahrtschiffe an der Nordseite: Decks übereinander. */
  for (const t of [0.2, 0.5]) for (let i = 0; i < 64; i++) { const u = (w() - 0.5) * 0.3, deck = Math.floor(w() * 6); setze(1.25 + t * 3.1 + u * 0.93, 0.72 - t * 1.12 - u * 0.36 + (w() - 0.5) * 0.03, 0.012 + deck * 0.0085, 0.2 + w() * 0.45, 1); }
  // 5 · Hochhäuser: ein dunkler Körper, darauf erleuchtete Fenster. Brickell, Downtown und Edgewater am Festland, Hotels und Türme am Strand.
  const abTurm = X.length;
  if (uhr.voll()) { yield; uhr.neu(); }
  const turm = (x: number, y: number, h: number, voll: number, stock: number) => {
    const b = 0.012 + w() * 0.012, warm = w() < 0.5 ? 0 : 1, reihen = Math.max(4, Math.round(h / stock)), spalten = 3;
    tuerme.push({ x, y, b, h });
    for (let s = 0; s < reihen; s++) {
      const dunkleEtage = w() < 0.12;
      for (let q = 0; q < spalten; q++) if (!dunkleEtage && w() < voll) setze(x, y + ((q + 0.5) / spalten - 0.5) * 2 * b, 0.012 + ((s + 0.4) / reihen) * (h - 0.014), 0.3 + w() * w() * 1.0, w() < 0.2 ? 2 : warm);
    }
    setze(x, y, h + 0.004, 0.9 + w() * 0.5, 2, h > 0.16 && w() < 0.3 ? 1 : 0);
  };
  spiegel = 2;
  for (let i = 0; i < 86; i++) { const y = -2.5 + w() * 3.5; turm(-0.05 + Math.min(0, y * 0.22) + (w() - 0.62) * 1.0, y, 0.08 + Math.pow(w(), 1.8) * 0.185, 0.5, 0.0105); }
  for (let i = 0; i < 30; i++) turm(0.55 + (w() - 0.5) * 0.3, 1.5 + w() * 3.2, 0.07 + w() * 0.11, 0.46, 0.0105);
  spiegel = 1;
  for (let i = 0; i < 128; i++) {
    const l = STRAND[0], a = Math.pow(w(), 0.92) * (l.length - 1.001), j = Math.floor(a), t = a - j;
    turm(l[j][0] + (l[j + 1][0] - l[j][0]) * t + 0.07 + (w() - 0.5) * 0.08, l[j][1] + (l[j + 1][1] - l[j][1]) * t, (j < 1 ? 0.085 : 0.035) + Math.pow(w(), 1.6) * (j > 8 ? 0.15 : 0.085), 0.55, 0.0062);
  }
  return { lichter: { n: X.length, x: Float32Array.from(X), y: Float32Array.from(Y), h: Float32Array.from(H), kraft: Float32Array.from(K), ton: Uint8Array.from(T), hof: Uint8Array.from(F), wasser: Uint8Array.from(W), abTurm }, tuerme };
}
