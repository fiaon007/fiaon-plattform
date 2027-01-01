// ═══════════════════════════════════════════════════════════════════════════
// DIE LICHTER DER NACHTKARTE (E-699, 01.01.2027)
//
// Aus Städten werden Lichter, wie man sie nachts von oben sieht: Kern und Vororte einer Stadt, dicht bewohnte Bänder (Ostküste, Rhein,
// Norditalien), lose Lichter an den Straßen, dazwischen einzelne Orte. Alles gerechnet, kein Foto und kein erzeugtes Bild. Die Lage der Städte ist echt (Länge, Breite),
// die Streuung ist fest (gleicher Startwert): Jeder Aufruf zeigt dieselbe Karte. Was im Wasser läge, fällt weg (Maske aus der Küstenlinie).
// ═══════════════════════════════════════════════════════════════════════════
import type { KartenDaten } from "@/components/site/global/karte/daten";
import { mercY } from "@/components/site/global/karte/projektion";
import { US_PUNKTE } from "@/components/site/global/auftakt/us-punkte";

type Stadt = readonly [number, number, 1 | 2 | 3];

/** Europa und der Rand des Mittelmeers: Länge, Breite, Größe (3 = Weltstadt oder Ballungsraum). */
const ALTE_WELT: readonly Stadt[] = [
  [13.4, 52.52, 3], [10, 53.55, 2], [11.58, 48.14, 2], [6.96, 50.94, 3], [7.47, 51.51, 2], [6.78, 51.23, 2], [8.68, 50.11, 2], [9.18, 48.78, 2], [12.37, 51.34, 1], [13.74, 51.05, 1],
  [9.73, 52.37, 1], [11.08, 49.45, 1], [8.8, 53.08, 1], [8.47, 49.49, 1], [7.85, 48, 1], [7.63, 51.96, 1], [10.9, 48.37, 1], [9.48, 51.31, 1], [11.03, 50.98, 1], [12.1, 54.09, 1],
  [10.14, 54.32, 1], [8.54, 47.38, 2], [6.14, 46.2, 1], [7.59, 47.56, 1], [7.45, 46.95, 1], [6.63, 46.52, 1], [16.37, 48.21, 2], [15.44, 47.07, 1], [14.29, 48.31, 1], [13.05, 47.81, 1],
  [11.4, 47.27, 1], [2.35, 48.86, 3], [4.84, 45.76, 2], [5.37, 43.3, 2], [1.44, 43.6, 1], [-0.58, 44.84, 1], [-1.55, 47.22, 1], [3.06, 50.63, 2], [7.75, 48.58, 1], [7.27, 43.7, 1],
  [3.88, 43.61, 1], [-1.68, 48.11, 1], [1.1, 49.44, 1], [5.72, 45.19, 1], [-0.13, 51.51, 3], [-1.9, 52.48, 2], [-2.24, 53.48, 2], [-1.55, 53.8, 1], [-2.98, 53.4, 1], [-1.61, 54.98, 1],
  [-4.25, 55.86, 2], [-3.19, 55.95, 1], [-2.59, 51.45, 1], [-3.18, 51.48, 1], [-1.15, 52.95, 1], [-1.4, 50.91, 1], [-4.14, 50.37, 1], [1.3, 52.63, 1], [-2.1, 57.15, 1], [-6.26, 53.35, 2],
  [-5.93, 54.6, 1], [-8.47, 51.9, 1], [4.9, 52.37, 2], [4.48, 51.92, 2], [5.12, 52.09, 1], [5.48, 51.44, 1], [4.35, 50.85, 2], [4.4, 51.22, 1], [5.57, 50.63, 1], [6.13, 49.61, 1],
  [-3.7, 40.42, 3], [2.17, 41.39, 2], [-0.38, 39.47, 1], [-5.98, 37.39, 1], [-2.93, 43.26, 1], [-0.88, 41.65, 1], [-4.42, 36.72, 1], [-1.13, 37.99, 1], [-8.4, 43.36, 1], [-4.73, 41.65, 1],
  [-9.14, 38.72, 2], [-8.61, 41.15, 1], [12.5, 41.9, 2], [9.19, 45.46, 3], [14.27, 40.85, 2], [7.69, 45.07, 1], [11.34, 44.49, 1], [11.26, 43.77, 1], [12.34, 45.44, 1], [8.93, 44.41, 1],
  [13.36, 38.12, 1], [15.09, 37.5, 1], [16.87, 41.12, 1], [9.12, 39.22, 1], [10.99, 45.44, 1], [12.57, 55.68, 2], [10.2, 56.16, 1], [10.39, 55.4, 1], [18.07, 59.33, 2], [11.97, 57.71, 1],
  [13, 55.6, 1], [15.62, 58.41, 1], [10.75, 59.91, 2], [5.32, 60.39, 1], [10.4, 63.43, 1], [24.94, 60.17, 2], [23.76, 61.5, 1], [22.27, 60.45, 1], [25.47, 65.01, 1], [21.01, 52.23, 2],
  [19.94, 50.06, 1], [17.04, 51.11, 1], [16.93, 52.41, 1], [18.65, 54.35, 1], [19.46, 51.76, 1], [19.02, 50.26, 2], [14.55, 53.43, 1], [22.57, 51.25, 1], [14.44, 50.08, 2], [16.61, 49.2, 1],
  [18.29, 49.82, 1], [17.11, 48.15, 1], [21.26, 48.72, 1], [19.04, 47.5, 2], [21.63, 47.53, 1], [15.98, 45.81, 1], [16.44, 43.51, 1], [14.51, 46.06, 1], [20.46, 44.79, 1], [19.84, 45.25, 1],
  [18.41, 43.86, 1], [21.43, 41.99, 1], [19.82, 41.33, 1], [26.1, 44.43, 2], [23.6, 46.77, 1], [21.23, 45.75, 1], [27.59, 47.16, 1], [23.32, 42.7, 1], [27.91, 43.21, 1], [23.73, 37.98, 2],
  [22.94, 40.64, 1], [28.98, 41.01, 3], [27.14, 38.42, 1], [30.52, 50.45, 2], [24.03, 49.84, 1], [30.73, 46.48, 1], [24.11, 56.95, 1], [25.28, 54.69, 1], [23.9, 54.9, 1], [24.75, 59.44, 1],
  [27.57, 53.9, 1], [30.34, 59.94, 2], [3.06, 36.75, 2], [-7.59, 33.57, 2], [-6.85, 34.02, 1], [-5.8, 35.77, 1], [-5, 34.04, 1], [-0.64, 35.7, 1], [10.18, 36.8, 1], [13.19, 32.89, 1],
  [-21.94, 64.15, 1],
];
/** Kanada, Mexiko, Karibik. */
const NEUE_WELT: readonly Stadt[] = [
  [-79.38, 43.65, 3], [-73.57, 45.5, 2], [-75.7, 45.42, 1], [-71.21, 46.81, 1], [-79.87, 43.26, 1], [-81.25, 42.98, 1], [-63.57, 44.65, 1], [-66.06, 45.27, 1], [-97.14, 49.9, 1], [-106.67, 52.13, 1],
  [-104.62, 50.45, 1], [-114.07, 51.05, 2], [-113.49, 53.55, 2], [-123.12, 49.28, 2], [-123.37, 48.43, 1], [-119.5, 49.89, 1], [-99.13, 19.43, 3], [-98.2, 19.04, 1], [-103.35, 20.67, 2], [-100.32, 25.67, 2],
  [-101.68, 21.12, 1], [-100.98, 22.15, 1], [-117.04, 32.53, 1], [-106.49, 31.73, 1], [-96.13, 19.18, 1], [-89.62, 20.97, 1], [-86.85, 21.16, 1], [-110.96, 29.07, 1], [-82.37, 23.11, 2], [-75.82, 20.02, 1],
  [-69.93, 18.49, 2], [-72.34, 18.54, 1], [-66.11, 18.47, 2], [-76.79, 17.97, 1], [-77.35, 25.05, 1], [-90.52, 14.63, 1], [-89.2, 13.69, 1], [-87.2, 14.08, 1],
];
const USA: readonly Stadt[] = US_PUNKTE.filter((p) => !p.klein).map((p) => [p.lon, p.lat, p.groesse] as const);

/** Dicht bewohnte Bänder: Linie, Streuung in Grad, Zahl der Lichter. Hier ist die Nacht hell, nicht nur in den Städten. */
type Band = { linie: readonly (readonly [number, number])[]; breit: number; zahl: number };
const BAENDER_ALT: readonly Band[] = [
  { linie: [[3.1, 50.7], [4.4, 51.1], [4.6, 52.2]], breit: 0.5, zahl: 340 },
  { linie: [[6.2, 51.6], [7.5, 51.5], [7, 50.8], [8.3, 50], [8.6, 49.3], [9.2, 48.7]], breit: 0.42, zahl: 420 },
  { linie: [[-0.1, 51.5], [-1.6, 52.4], [-2.2, 53.5], [-1.5, 53.8]], breit: 0.46, zahl: 360 },
  { linie: [[7.7, 45.1], [9.2, 45.5], [11, 45.3], [12.2, 45.5], [11.4, 44.5]], breit: 0.34, zahl: 300 },
  { linie: [[19, 50.3], [20, 50.1], [21, 52.2]], breit: 0.5, zahl: 110 },
  { linie: [[7.5, 47.5], [8.5, 47.4], [9.4, 47.5]], breit: 0.24, zahl: 80 },
  { linie: [[2.1, 41.4], [0, 39.5], [-0.5, 38.4]], breit: 0.24, zahl: 90 },
  { linie: [[5.1, 43.5], [7.3, 43.7]], breit: 0.16, zahl: 60 },
];
const BAENDER_NEU: readonly Band[] = [
  { linie: [[-71.1, 42.4], [-72.7, 41.5], [-74, 40.7], [-75.2, 40], [-76.6, 39.3], [-77.1, 38.8]], breit: 0.36, zahl: 620 },
  { linie: [[-79.2, 43.2], [-79.5, 43.7], [-78.8, 43.9]], breit: 0.24, zahl: 100 },
  { linie: [[-87.4, 41.6], [-87.9, 42.1], [-88, 43]], breit: 0.34, zahl: 180 },
  { linie: [[-83.3, 42.3], [-81.7, 41.4], [-80, 40.5]], breit: 0.42, zahl: 170 },
  { linie: [[-80.2, 25.7], [-80.1, 26.7], [-80.6, 28]], breit: 0.13, zahl: 130 },
  { linie: [[-82.5, 27.9], [-81.4, 28.5]], breit: 0.3, zahl: 90 },
  { linie: [[-119.2, 34.2], [-117.9, 34], [-117.1, 32.8]], breit: 0.3, zahl: 260 },
  { linie: [[-122.4, 38], [-121.9, 37.3], [-121.4, 38.5]], breit: 0.28, zahl: 150 },
  { linie: [[-84.4, 33.8], [-82.4, 34.8], [-80.8, 35.2], [-78.8, 35.9]], breit: 0.5, zahl: 210 },
];

/** Ein Licht: Lage in der Mercator-Ebene, Größe des Kerns in Pixeln, Helligkeit 0 … 1, Hof (0 = keiner), Farbton 0 warm … 1 kühl, eigener Zeitversatz. */
export interface Licht { x: number; y: number; r: number; hell: number; hof: number; ton: number; streu: number }

/** Fester Zufall: gleicher Startwert, gleiche Karte. */
function zufall(start: number): () => number {
  let a = start >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Maske der Landflächen: 1 Bildpunkt je Achtelgrad. Außerhalb der Karte gilt als Wasser. */
function landMaske(daten: KartenDaten): (x: number, y: number) => boolean {
  const X0 = -140, X1 = 36, Y0 = mercY(72), Y1 = mercY(11), K = 8;
  const b = Math.round((X1 - X0) * K), h = Math.round((Y1 - Y0) * K);
  const c = document.createElement("canvas");
  c.width = b; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return () => true;
  g.fillStyle = "#000";
  g.beginPath();
  for (const s of daten.land) {
    for (let i = 0; i < s.p.length; i += 2) {
      const px = (s.p[i] - X0) * K, py = (s.p[i + 1] - Y0) * K;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
  }
  g.fill("evenodd");
  const a = g.getImageData(0, 0, b, h).data;
  c.width = 0;
  return (x, y) => {
    const px = Math.round((x - X0) * K), py = Math.round((y - Y0) * K);
    return px >= 0 && py >= 0 && px < b && py < h && a[(py * b + px) * 4 + 3] > 120;
  };
}

function streue(staedte: readonly Stadt[], baender: readonly Band[], land: (x: number, y: number) => boolean, rnd: () => number, weite: readonly [number, number, number, number], einzeln: number): Licht[] {
  const aus: Licht[] = [];
  const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1e-6, rnd()))) * Math.cos(2 * Math.PI * rnd());
  const orte = staedte.map(([lon, lat, g]) => ({ x: lon, y: mercY(lat), g }));
  for (const o of orte) {
    // Der Kern der Stadt: ein heller Punkt mit Hof.
    aus.push({ x: o.x, y: o.y, r: [0, 1.25, 1.7, 2.3][o.g], hell: [0, 0.78, 0.92, 1][o.g], hof: [0, 5.5, 10, 18][o.g], ton: 0.34, streu: rnd() });
    const n = [0, 13, 36, 92][o.g], weit = [0, 0.3, 0.46, 0.66][o.g];
    for (let i = 0; i < n; i++) {
      const dx = gauss() * weit, dy = gauss() * weit, x = o.x + dx, y = o.y + dy;
      if (!land(x, y)) continue;
      const nah = Math.exp(-Math.hypot(dx, dy) / weit);
      aus.push({ x, y, r: 0.55 + 0.7 * nah * rnd() + 0.18 * rnd(), hell: 0.2 + 0.62 * nah, hof: 0, ton: rnd(), streu: rnd() });
    }
  }
  for (const b of baender) {
    const q = b.linie.map(([lon, lat]) => [lon, mercY(lat)] as const);
    const l = q.slice(1).map((z, i) => Math.hypot(z[0] - q[i][0], z[1] - q[i][1])), ganz = l.reduce((x, y) => x + y, 0);
    for (let n = 0; n < b.zahl; n++) {
      let w = rnd() * ganz, i = 0;
      while (i < l.length - 1 && w > l[i]) w -= l[i++];
      const t = w / l[i], x = q[i][0] + (q[i + 1][0] - q[i][0]) * t + gauss() * b.breit, y = q[i][1] + (q[i + 1][1] - q[i][1]) * t + gauss() * b.breit;
      if (land(x, y)) aus.push({ x, y, r: 0.5 + 0.6 * rnd() * rnd(), hell: 0.16 + 0.44 * rnd() * rnd(), hof: 0, ton: rnd(), streu: rnd() });
    }
  }
  // Straßen: lose Lichter zu den zwei nächsten Nachbarn. Zu ahnen, nie ein gezeichnetes Netz.
  const gezogen = new Set<string>();
  orte.forEach((o, i) => {
    orte.map((p, j) => ({ j, d: Math.hypot(p.x - o.x, p.y - o.y) })).filter((q) => q.j !== i && q.d < 7).sort((a, b) => a.d - b.d).slice(0, 2).forEach(({ j, d }) => {
      const k = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (gezogen.has(k)) return;
      gezogen.add(k);
      const z = orte[j], n = Math.round(d / 0.17), bauch = (rnd() - 0.5) * d * 0.2;
      for (let m = 1; m < n; m++) {
        if (rnd() < 0.52) continue;
        const t = m / n, s = Math.sin(Math.PI * t) * bauch, nah = Math.abs(2 * t - 1);
        const x = o.x + (z.x - o.x) * t - ((z.y - o.y) / d) * s + gauss() * 0.11, y = o.y + (z.y - o.y) * t + ((z.x - o.x) / d) * s + gauss() * 0.11;
        if (land(x, y)) aus.push({ x, y, r: 0.42 + 0.34 * rnd(), hell: 0.06 + 0.2 * rnd() * (0.35 + 0.65 * nah), hof: 0, ton: rnd() * 0.7, streu: rnd() });
      }
    });
  });
  // Einzelne Orte dazwischen: dichter, wo Städte nah sind.
  const [x0, x1, y0, y1] = weite;
  for (let i = 0; i < einzeln; i++) {
    const x = x0 + (x1 - x0) * rnd(), y = y0 + (y1 - y0) * rnd();
    if (!land(x, y)) continue;
    let d = 99;
    for (const o of orte) { const e = Math.hypot(o.x - x, o.y - y) / (0.7 + 0.3 * o.g); if (e < d) d = e; }
    if (rnd() > Math.exp(-d / 1.7)) continue;
    aus.push({ x, y, r: 0.45 + 0.4 * rnd(), hell: 0.1 + 0.24 * rnd(), hof: 0, ton: rnd(), streu: rnd() });
  }
  return aus;
}

export interface Lichter { alteWelt: Licht[]; neueWelt: Licht[] }
let gemerkt: Lichter | null = null;

/** Alle Lichter beider Seiten des Atlantiks, einmal gerechnet und gemerkt. */
export function lichterRechnen(daten: KartenDaten): Lichter {
  if (gemerkt) return gemerkt;
  const land = landMaske(daten), rnd = zufall(1776);
  gemerkt = {
    alteWelt: streue(ALTE_WELT, BAENDER_ALT, land, rnd, [-10, 32, mercY(61), mercY(36)], 5200),
    neueWelt: streue([...USA, ...NEUE_WELT], BAENDER_NEU, land, rnd, [-125, -66, mercY(50), mercY(24)], 6800),
  };
  return gemerkt;
}
