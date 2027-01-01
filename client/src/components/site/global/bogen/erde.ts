// ═══════════════════════════════════════════════════════════════════════════
// DIE ERDE BEI NACHT: DER ZEICHNER (E-698, Startseite Teil 2, 01.01.2027)
//
// Der Blick aus der Umlaufbahn über den Atlantik: vorn die Ostküste mit Miami, hinten Europa kurz vor dem Horizont. Gerechnet wird eine echte
// Kugel mit einer echten Kamera; Küsten, Städte und Entfernungen stimmen (Kartendaten der Seite, Lichter aus nachtflug/lichter.ts über den Helfer). Darüber
// dünne Wolken, der Dunst am Rand und die schmale Lufthülle. Kein Foto, kein erzeugtes Bild.
//
// Zwei Leinwände: `boden` wird einmal je Größe gezeichnet und steht dann still. `luft` trägt nur die beiden Wege und das Licht.
// ═══════════════════════════════════════════════════════════════════════════
import type { KartenDaten } from "@/components/site/global/karte/daten";
import { breiteAus } from "@/components/site/global/karte/projektion";
import { etappenUhr } from "@/components/site/global/etappen";

type V3 = readonly [number, number, number];
const RAD = Math.PI / 180;
const klemme = (t: number, a = 0, b = 1) => (t < a ? a : t > b ? b : t);
const stufe = (a: number, b: number, t: number) => { const q = klemme((t - a) / (b - a)); return q * q * (3 - 2 * q); };
const mal = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kugel = (lon: number, lat: number): V3 => { const c = Math.cos(lat * RAD); return [c * Math.cos(lon * RAD), c * Math.sin(lon * RAD), Math.sin(lat * RAD)]; };

export const MIAMI: V3 = kugel(-80.19, 25.77);
/** „Sie“: die Mitte des deutschsprachigen Raums. */
export const SIE: V3 = kugel(9.2, 48.8);

export interface ErdLage {
  /** Über diesem Ort steht die Kamera, `weit` Erdradien vom Mittelpunkt. */
  lon: number; lat: number; weit: number;
  /** Wo Miami und „Sie“ im Bild stehen (Anteil der Breite, Anteil der Höhe). */
  miami: readonly [number, number]; sie: readonly [number, number];
}

interface Kamera {
  /** Mitte und Halbmesser der Erdscheibe im Bild. */
  mx: number; my: number; r: number;
  /** Ein Ort (Länge 1 = Boden, mehr = darüber) → Bildpunkt und Lage zur Kamera (> sicht = zu sehen). */
  ort(v: V3): [number, number, number];
  /** Bildpunkt → Ort auf der Kugel, oder null (Himmel). */
  zurueck(x: number, y: number): V3 | null;
  sicht: number; e: V3;
}
/** Die Kamera blickt senkrecht auf den Erdmittelpunkt; gedreht, vergrößert und verschoben wird das Bild so, dass beide Orte genau sitzen. */
function kamera(l: ErdLage, w: number, h: number): Kamera {
  const d = l.weit, e = kugel(l.lon, l.lat), sl = Math.sin(l.lon * RAD), cl = Math.cos(l.lon * RAD), sb = Math.sin(l.lat * RAD), cb = Math.cos(l.lat * RAD);
  const ost: V3 = [-sl, cl, 0], nord: V3 = [-sb * cl, -sb * sl, cb];
  const roh = (v: V3): [number, number, number] => { const a = mal(v, e), z = d - a; return [mal(v, ost) / z, -mal(v, nord) / z, a]; };
  const A = roh(MIAMI), B = roh(SIE), ax = l.miami[0] * w, ay = l.miami[1] * h, bx = l.sie[0] * w, by = l.sie[1] * h;
  const ux = B[0] - A[0], uy = B[1] - A[1], vx = bx - ax, vy = by - ay, n = ux * ux + uy * uy;
  const kx = (vx * ux + vy * uy) / n, ky = (vy * ux - vx * uy) / n, mx = ax - (kx * A[0] - ky * A[1]), my = ay - (kx * A[1] + ky * A[0]), k2 = kx * kx + ky * ky;
  return {
    mx, my, r: Math.sqrt(k2 / (d * d - 1)), sicht: 1 / d, e,
    ort: (v) => { const [u, t, a] = roh(v); return [mx + kx * u - ky * t, my + kx * t + ky * u, a]; },
    zurueck: (x, y) => {
      const px = x - mx, py = y - my, u = (px * kx + py * ky) / k2, t = (py * kx - px * ky) / k2, q = 1 + u * u + t * t, in2 = d * d - q * (d * d - 1);
      if (in2 < 0) return null;
      const s = (d - Math.sqrt(in2)) / q, a = d - s, o = u * s, m = -t * s;
      return [a * e[0] + o * ost[0] + m * nord[0], a * e[1] + o * ost[1] + m * nord[1], a * e[2] + o * ost[2] + m * nord[2]];
    },
  };
}

function flaeche(b: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(b)); c.height = Math.max(1, Math.round(h));
  return [c, c.getContext("2d")];
}

// ── Land jenseits der Kartendaten ────────────────────────────────────────────
// Die Karte der Seite endet bei 11° Nord, 72° Nord und 36° Ost. Von so weit oben sieht man darüber hinaus: Westafrika, Südamerika, Nordgrönland
// und der Osten, in groben, aber echten Küstenpunkten (Länge, Breite). Sie überlappen die Kartendaten um ein paar Zehntelgrad.
const FERNES_LAND: readonly (readonly number[])[] = [
  [-16.7, 12.4, -16, 11.8, -15, 10.9, -13.7, 9.5, -13.2, 8.5, -11.5, 6.9, -9.3, 5.3, -7.5, 4.4, -5.9, 5, -4, 5.3, -2, 4.8, -0.2, 5.5, 1.2, 6.1, 2.7, 6.4, 4.4, 6.3, 5.4, 5.1, 6.1, 4.3, 7.5, 4.5, 8.6, 4.6, 9.6, 3.9, 9.8, 2.2, 9.4, 0.4, 8.8, -0.8, 10.2, -2.9, 11.8, -4.8, 12.4, -6.2, 13.2, -8.8, 13.9, -11.5, 12.5, -14, 12, -18, 30, -18, 40, -11, 39.3, -6.5, 41.5, -1.8, 47, 4, 51, 11.8, 43, 11.6, 36, 11.4],
  [-79.6, 9.4, -78, 9.3, -76.8, 8.2, -75.6, 10.3, -74.9, 11.1, -73, 11.3, -71.4, 11.4, -71.6, 10.2, -70.3, 11.3, -68.3, 10.7, -66.9, 10.6, -65, 10.1, -64.2, 10.5, -62, 10.7, -61.9, 9.8, -60.8, 8.6, -58.6, 7.2, -57, 6, -54, 5.8, -51.8, 4.5, -50, 1.8, -50.2, 0, -48.2, -0.8, -46.2, -1.1, -44.3, -2.6, -41.5, -2.9, -38.5, -3.7, -36.5, -5.1, -35.2, -5.8, -34.9, -8.1, -37, -11.5, -39, -14, -39.3, -18, -71, -18, -76.2, -14, -79.4, -7.8, -81.2, -5, -80.4, -3, -79.9, -2, -80.6, -0.6, -79.7, 1, -78.4, 2.5, -77.1, 3.9, -77.5, 6.5, -78.2, 8.2],
  [-85.8, 11.4, -85.7, 10, -84.5, 9.4, -83.4, 8.5, -82, 8.2, -80.5, 7.3, -79.8, 8.6, -78.6, 8.6, -79.8, 9.6, -82.3, 9.3, -83.3, 10.4, -83.7, 11.5],
  [-56, 71.6, -58, 74.6, -62, 76.2, -68.5, 76, -72.5, 78.2, -66, 79.9, -62, 81.2, -50, 82.3, -32, 83.5, -21, 82, -17.5, 80.1, -19.5, 77.6, -19, 75.4, -22, 73.4, -22.6, 71.6],
  [35.8, 69.2, 41, 66.7, 44, 68.3, 54, 68.6, 68, 68.6, 75, 60, 75, 32, 58, 25.5, 51, 24.4, 48, 30, 42, 15, 39, 21, 35.8, 27.5],
];

// ── Wolken: gerechnetes Rauschen auf der Kugel, damit sie sich mit ihr krümmen ─
const WUERFEL = (() => {
  const t = new Float32Array(4096);
  let a = 1776;
  for (let i = 0; i < 4096; i++) { a = (a + 0x6d2b79f5) | 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; t[i] = ((q ^ (q >>> 14)) >>> 0) / 4294967296; }
  return t;
})();
const griff = (x: number, y: number, z: number) => WUERFEL[(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & 4095];
function rauschen(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), f = (q: number) => q * q * (3 - 2 * q), u = f(x - xi), v = f(y - yi), w = f(z - zi);
  const l = (a: number, b: number, q: number) => a + (b - a) * q;
  return l(l(l(griff(xi, yi, zi), griff(xi + 1, yi, zi), u), l(griff(xi, yi + 1, zi), griff(xi + 1, yi + 1, zi), u), v),
    l(l(griff(xi, yi, zi + 1), griff(xi + 1, yi, zi + 1), u), l(griff(xi, yi + 1, zi + 1), griff(xi + 1, yi + 1, zi + 1), u), v), w);
}
function schichten(x: number, y: number, z: number, n: number): number {
  let s = 0, a = 0.5, k = 1, ganz = 0;
  for (let i = 0; i < n; i++) { s += a * rauschen(x * k, y * k, z * k); ganz += a; a *= 0.52; k *= 2.07; }
  return s / ganz;
}
const wolke = (v: V3): number => {
  const q = schichten(v[0] * 2.6 + 7, v[1] * 2.6, v[2] * 2.6, 3) - 0.5, p = schichten(v[1] * 2.6, v[2] * 2.6 + 11, v[0] * 2.6, 3) - 0.5;
  const felder = stufe(0.4, 0.66, schichten(v[0] * 3.4 + q * 2.2, v[1] * 3.4 + p * 2.2, v[2] * 4.4 + 5, 3));
  return felder * stufe(0.36, 0.86, schichten(v[0] * 15 + q * 9, v[1] * 15 + p * 9, v[2] * 24 + q * 6, 5));
};

// ── Der Boden ─────────────────────────────────────────────────────────────────
const TOENE = ["255,234,206", "255,244,230", "212,228,255"] as const;
function punktBild(ton: string): HTMLCanvasElement {
  const [c, g] = flaeche(48, 48);
  if (!g) return c;
  const v = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  v.addColorStop(0, `rgba(${ton},1)`); v.addColorStop(0.1, `rgba(${ton},.5)`); v.addColorStop(0.34, `rgba(${ton},.11)`); v.addColorStop(1, `rgba(${ton},0)`);
  g.fillStyle = v; g.fillRect(0, 0, 48, 48);
  return c;
}

/** Feines Korn gegen Streifen in den dunklen Verläufen. */
function korn(): HTMLCanvasElement {
  const [c, g] = flaeche(128, 128);
  if (!g) return c;
  const b = g.createImageData(128, 128);
  let a = 4711;
  for (let i = 0; i < 128 * 128; i++) { a = Math.imul(a ^ (a >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; a ^= a >>> 12; const q = a & 65536 ? 255 : 0; b.data[4 * i] = b.data[4 * i + 1] = b.data[4 * i + 2] = q; b.data[4 * i + 3] = (a >>> 20) & 7; }
  g.putImageData(b, 0, 0);
  return c;
}

/** Küstenpunkte, die näher beieinander liegen (Bildpunkte), sieht niemand. Sie kosten nur Zeit: Das Füllen stand sonst 40 bis 70 ms am Stück. */
const FEIN = 0.5;

/** Zeichnet die Nachtseite der Erde einmal auf `c`, in Etappen: Nach jedem `yield` darf der Browser erst anderes tun. Ergebnis: die Zahl der Lichter. */
function* bodenZeichnen(c: HTMLCanvasElement, w: number, h: number, dpr: number, k: Kamera, daten: KartenDaten, lichter: Float32Array): Generator<undefined, number, undefined> {
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
  const g = c.getContext("2d");
  if (!g) return 0;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const [sx, sy] = k.ort(SIE), kreis = (r: number) => { g.beginPath(); g.arc(k.mx, k.my, r, 0, Math.PI * 2); };
  const himmel = g.createLinearGradient(0, 0, 0, h);
  himmel.addColorStop(0, "#03081a"); himmel.addColorStop(1, "#050d20");
  g.fillStyle = himmel; g.fillRect(0, 0, w, h);

  g.save();
  kreis(k.r); g.clip();
  // Das Meer: fast schwarz in der Tiefe, zum Rand hin blau vom Dunst.
  const meer = g.createRadialGradient(k.mx, k.my, k.r * 0.2, k.mx, k.my, k.r);
  meer.addColorStop(0, "#071226"); meer.addColorStop(0.62, "#081730"); meer.addColorStop(0.88, "#0b2145"); meer.addColorStop(1, "#123466");
  g.fillStyle = meer; g.fillRect(0, 0, w, h);
  // Mondlicht auf dem Wasser.
  const mond = g.createRadialGradient(w * 0.47, h * 0.6, 0, w * 0.47, h * 0.6, h * 0.42);
  mond.addColorStop(0, "rgba(120,164,230,.15)"); mond.addColorStop(0.5, "rgba(96,140,214,.06)"); mond.addColorStop(1, "rgba(96,140,214,0)");
  g.fillStyle = mond; g.fillRect(0, 0, w, h);

  // Land: Punkte hinter dem Horizont rücken an den Rand der Scheibe. Erst deckend auf einer eigenen Fläche, damit sich nichts doppelt.
  const sinG = Math.sqrt(1 - k.sicht * k.sicht), [fc, fg] = flaeche(w * dpr, h * dpr);
  if (fg) {
    fg.setTransform(dpr, 0, 0, dpr, 0, 0); fg.fillStyle = "#2a477c";
    const uhr = etappenUhr();
    const malen = (n: number, lon: (i: number) => number, lat: (i: number) => number) => {
      let vorn = false;
      const zug: number[] = [];
      for (let i = 0; i < n; i++) {
        let v = kugel(lon(i), lat(i));
        const a = mal(v, k.e);
        if (a > k.sicht) vorn = true;
        else { const o: V3 = [v[0] - a * k.e[0], v[1] - a * k.e[1], v[2] - a * k.e[2]], l = Math.hypot(...o) || 1; v = [k.sicht * k.e[0] + (sinG * o[0]) / l, k.sicht * k.e[1] + (sinG * o[1]) / l, k.sicht * k.e[2] + (sinG * o[2]) / l]; }
        const [x, y] = k.ort(v), z = zug.length;
        if (!z || Math.abs(x - zug[z - 2]) + Math.abs(y - zug[z - 1]) > FEIN) zug.push(x, y);
      }
      if (!vorn) return;
      for (let i = 0; i < zug.length; i += 2) { if (i) fg.lineTo(zug[i], zug[i + 1]); else fg.moveTo(zug[0], zug[1]); }
      fg.closePath();
    };
    fg.beginPath(); for (const s of daten.land) { malen(s.p.length / 2, (i) => s.p[2 * i], (i) => breiteAus(s.p[2 * i + 1])); if (uhr.voll()) { yield; uhr.neu(); } }
    yield; fg.fill("evenodd"); yield;
    for (const f of FERNES_LAND) { fg.beginPath(); malen(f.length / 2, (i) => f[2 * i], (i) => f[2 * i + 1]); fg.fill(); }
    g.globalAlpha = 0.44; g.drawImage(fc, 0, 0, w, h); g.globalAlpha = 1;
  }
  yield;
  const zeit = etappenUhr();
  g.beginPath();
  for (const s of daten.kueste) {
    let an = false, vx = 0, vy = 0;
    for (let i = 0; i < s.p.length; i += 2) {
      if (i % 240 === 238 && zeit.voll()) { yield; zeit.neu(); }
      const [x, y, a] = k.ort(kugel(s.p[i], breiteAus(s.p[i + 1])));
      if (a <= k.sicht + 0.02) { an = false; continue; }
      if (an && Math.abs(x - vx) + Math.abs(y - vy) <= FEIN) continue;
      if (an) g.lineTo(x, y); else g.moveTo(x, y);
      an = true; vx = x; vy = y;
    }
  }
  g.strokeStyle = "rgba(150,188,246,.2)"; g.lineWidth = 0.6; g.stroke();

  yield;
  // Wolken in kleiner Auflösung, weich vergrößert.
  const q = 2, [wc, wg] = flaeche(w / q, h / q), wb = wc.width, wh = wc.height, dicht = new Float32Array(wb * wh);
  if (wg) {
    const bild = wg.createImageData(wb, wh), uhr = etappenUhr();
    for (let y = 0, i = 0; y < wh; y++) {
      for (let x = 0; x < wb; x++, i++) {
        const v = k.zurueck((x + 0.5) * q, (y + 0.5) * q);
        if (!v) continue;
        const n = wolke(v);
        dicht[i] = n;
        bild.data[4 * i] = 150; bild.data[4 * i + 1] = 182; bild.data[4 * i + 2] = 232; bild.data[4 * i + 3] = 255 * 0.24 * n;
      }
      if (uhr.voll()) { yield; uhr.neu(); }
    }
    wg.putImageData(bild, 0, 0);
    g.imageSmoothingQuality = "high";
    g.drawImage(wc, 0, 0, w, h);
  }

  yield;
  // Die Lichter der Städte. Wolken darüber dämpfen sie, am Rand macht der Dunst sie blasser.
  const [lc, lg] = flaeche(w * dpr, h * dpr);
  let zahl = 0;
  if (lg) {
    lg.setTransform(dpr, 0, 0, dpr, 0, 0); lg.globalCompositeOperation = "lighter";
    const hoefe = TOENE.map(punktBild), mass = k.r / 540;
    /** Ein Licht, ab der Stelle `i`: x, y, Halbmesser, Helligkeit, Hof, Farbton (siehe lichter-packen.ts). */
    const setze = (i: number) => {
      const lr = lichter[i + 2], lhell = lichter[i + 3], lhof = lichter[i + 4], lton = lichter[i + 5], [x, y, a] = k.ort(kugel(lichter[i], breiteAus(lichter[i + 1]))), flach = (a - k.sicht) / (1 - k.sicht);
      if (flach < 0.004 || x < -20 || x > w + 20 || y < -20 || y > h + 20) return;
      const wo = Math.min(wh - 1, Math.max(0, Math.floor(y / q))) * wb + Math.min(wb - 1, Math.max(0, Math.floor(x / q)));
      const dunst = 0.34 + 0.66 * Math.pow(klemme(flach), 0.42), hell = lhell * (1 - 0.72 * dicht[wo]) * dunst, ton = lton < 0.45 ? 0 : lton < 0.82 ? 1 : 2;
      zahl++;
      const r = (lhof ? lr * 0.42 : lr * 0.5) * mass + 0.08;
      lg.fillStyle = `rgba(${TOENE[ton]},${Math.min(1, hell * 0.95).toFixed(3)})`;
      lg.beginPath(); lg.arc(x, y, r, 0, 6.2832); lg.fill();
      if (lhof) { const f = lhof * 0.62 * mass; lg.globalAlpha = hell * 0.42; lg.drawImage(hoefe[ton], x - f, y - f, 2 * f, 2 * f); lg.globalAlpha = 1; }
    };
    const uhr = etappenUhr();
    for (let i = 0; i < lichter.length; i += 6) { setze(i); if (i % 900 === 894 && uhr.voll()) { yield; uhr.neu(); } }
    // Ausstrahlen: dasselbe Licht, zweimal verkleinert, weich darübergelegt.
    const [klein, kg] = flaeche((w * dpr) / 4, (h * dpr) / 4), [winzig, wg2] = flaeche((w * dpr) / 14, (h * dpr) / 14);
    g.globalCompositeOperation = "lighter";
    if (kg && wg2) {
      kg.imageSmoothingQuality = wg2.imageSmoothingQuality = "high";
      kg.drawImage(lc, 0, 0, klein.width, klein.height); wg2.drawImage(klein, 0, 0, winzig.width, winzig.height);
      g.globalAlpha = 0.9; g.drawImage(klein, 0, 0, w, h); g.globalAlpha = 1; g.drawImage(winzig, 0, 0, w, h);
    }
    g.globalAlpha = 1; g.drawImage(lc, 0, 0, w, h);
    g.globalCompositeOperation = "source-over";
  }
  g.restore();
  yield;

  // Dunst am Rand der Scheibe und die schmale Lufthülle darüber. Am hellsten dort, wo gleich der Morgen kommt: hinter Europa.
  const [hc, hg] = flaeche(w * dpr, h * dpr);
  if (hg) {
    hg.setTransform(dpr, 0, 0, dpr, 0, 0);
    const innen = hg.createRadialGradient(k.mx, k.my, k.r * 0.74, k.mx, k.my, k.r);
    innen.addColorStop(0, "rgba(58,122,226,0)"); innen.addColorStop(0.6, "rgba(58,122,226,.1)"); innen.addColorStop(0.9, "rgba(84,148,246,.32)"); innen.addColorStop(1, "rgba(136,188,255,.6)");
    hg.fillStyle = innen; hg.beginPath(); hg.arc(k.mx, k.my, k.r, 0, Math.PI * 2); hg.fill();
    const aussen = hg.createRadialGradient(k.mx, k.my, k.r, k.mx, k.my, k.r * 1.12);
    aussen.addColorStop(0, "rgba(186,218,255,.9)"); aussen.addColorStop(0.05, "rgba(122,178,252,.56)"); aussen.addColorStop(0.16, "rgba(62,124,230,.25)"); aussen.addColorStop(0.45, "rgba(36,88,196,.07)"); aussen.addColorStop(1, "rgba(30,80,190,0)");
    hg.fillStyle = aussen; hg.beginPath(); hg.rect(0, 0, w, h); hg.arc(k.mx, k.my, k.r, 0, Math.PI * 2, true); hg.fill();
    hg.globalCompositeOperation = "destination-in";
    const l = Math.hypot(sx - k.mx, sy - k.my) || 1, ox = k.mx + ((sx - k.mx) / l) * k.r, oy = k.my + ((sy - k.my) / l) * k.r, morgen = hg.createRadialGradient(ox, oy, 0, ox, oy, k.r * 1.7);
    morgen.addColorStop(0, "rgba(0,0,0,1)"); morgen.addColorStop(0.3, "rgba(0,0,0,.7)"); morgen.addColorStop(0.7, "rgba(0,0,0,.34)"); morgen.addColorStop(1, "rgba(0,0,0,.2)");
    hg.fillStyle = morgen; hg.fillRect(0, 0, w, h);
    g.drawImage(hc, 0, 0, w, h);
  }
  const muster = g.createPattern(korn(), "repeat");
  if (muster) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = muster; g.fillRect(0, 0, c.width, c.height); }
  return zahl;
}

// ── Die Wege und das Licht ────────────────────────────────────────────────────
/** Der Großkreis von a nach b, zur Mitte hin um `hoch` Erdradien angehoben. */
function flugweg(a: V3, b: V3, hoch: number, n = 120): V3[] {
  const w = Math.acos(mal(a, b)), s = Math.sin(w), aus: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s, r = 1 + hoch * Math.pow(Math.sin(Math.PI * t), 0.85);
    aus.push([(a[0] * p + b[0] * q) * r, (a[1] * p + b[1] * q) * r, (a[2] * p + b[2] * q) * r]);
  }
  return aus;
}

export interface Erdbild {
  /** Anteil des Heimflugs (0 … 1) und der Ring bei der Ankunft (0 … 1; darunter und darüber keiner). */
  luft(p: number, ring: number): void;
  miami: [number, number]; sie: [number, number];
  /** Höhe des Horizonts über „Sie“ in Bildpunkten. */
  horizont: number;
  lichter: number;
}

/** Baut das Bild in Etappen (siehe bodenZeichnen). Wer es sofort braucht, ruft `.next()`, bis `done` kommt. */
export function* erdbild(boden: HTMLCanvasElement, luft: HTMLCanvasElement, w: number, h: number, lage: ErdLage, daten: KartenDaten, licht: Float32Array): Generator<undefined, Erdbild | null, undefined> {
  const dpr = Math.min(2, window.devicePixelRatio || 1), k = kamera(lage, w, h), bau = bodenZeichnen(boden, w, h, dpr, k, daten, licht), g = luft.getContext("2d");
  if (!g) return null;
  let teil = bau.next();
  while (!teil.done) { yield; teil = bau.next(); }
  const lichter = teil.value;
  luft.width = Math.round(w * dpr); luft.height = Math.round(h * dpr);
  const [ax, ay] = k.ort(MIAMI), [bx, by] = k.ort(SIE);
  const hin = flugweg(SIE, MIAMI, 0.1).map((v) => k.ort(v)), heim = flugweg(MIAMI, SIE, 0.24).map((v) => k.ort(v)), N = heim.length - 1;
  const schein = punktBild(TOENE[2]);
  const zug = (p: readonly [number, number, number][], von: number, bis: number) => {
    g.beginPath();
    const i0 = Math.max(0, Math.floor(von * N)), i1 = Math.min(N, Math.ceil(bis * N));
    for (let i = i0; i <= i1; i++) {
      let [x, y] = p[i];
      if (i === i1 && bis < 1) { const q = bis * N - (i1 - 1), v = p[Math.max(0, i1 - 1)]; x = v[0] + (x - v[0]) * q; y = v[1] + (y - v[1]) * q; }
      if (i === i0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  };
  /** Ein Kreis, der auf der Kugel liegt. */
  const ring = (m: V3, grad: number, a: number, dick: number) => {
    if (a <= 0) return;
    const o = Math.abs(m[2]) > 0.9 ? ([1, 0, 0] as V3) : ([0, 0, 1] as V3), nx = m[1] * o[2] - m[2] * o[1], ny = m[2] * o[0] - m[0] * o[2], nz = m[0] * o[1] - m[1] * o[0], l = Math.hypot(nx, ny, nz);
    const u: V3 = [nx / l, ny / l, nz / l], v: V3 = [m[1] * u[2] - m[2] * u[1], m[2] * u[0] - m[0] * u[2], m[0] * u[1] - m[1] * u[0]], c = Math.cos(grad * RAD), s = Math.sin(grad * RAD);
    g.beginPath();
    for (let i = 0; i <= 64; i++) {
      const f = (i / 64) * Math.PI * 2, cf = Math.cos(f) * s, sf = Math.sin(f) * s, [x, y] = k.ort([m[0] * c + u[0] * cf + v[0] * sf, m[1] * c + u[1] * cf + v[1] * sf, m[2] * c + u[2] * cf + v[2] * sf]);
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.strokeStyle = `rgba(206,226,255,${a.toFixed(3)})`; g.lineWidth = dick; g.stroke();
  };
  const punkt = (x: number, y: number, r: number, a: number) => { g.globalAlpha = a; g.drawImage(schein, x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; };
  const verlauf = g.createLinearGradient(ax, ay, bx, by);
  verlauf.addColorStop(0, "rgba(214,230,255,.5)"); verlauf.addColorStop(0.7, "rgba(232,241,255,.86)"); verlauf.addColorStop(1, "rgba(255,255,255,1)");
  return {
    miami: [ax, ay], sie: [bx, by], horizont: k.my - Math.sqrt(Math.max(0, k.r * k.r - (bx - k.mx) * (bx - k.mx))), lichter,
    luft(p, r) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, luft.width, luft.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.lineCap = g.lineJoin = "round";
      // Der Hinweg liegt schon da: eine leise Linie.
      g.strokeStyle = "rgba(122,172,246,.62)"; g.lineWidth = 1; zug(hin, 0, 1);
      // Der Heimweg entsteht hinter dem Licht.
      if (p > 0) {
        g.strokeStyle = "rgba(120,176,255,.13)"; g.lineWidth = 6; zug(heim, 0, p);
        g.strokeStyle = verlauf; g.lineWidth = 1.5; zug(heim, 0, p);
      }
      ring(MIAMI, 1.5, 0.75, 1); punkt(ax, ay, 9, 0.9);
      punkt(bx, by, 7 + 7 * klemme((p - 0.96) / 0.04), 0.85);
      if (r > 0 && r < 1) ring(SIE, 1 + 9 * (1 - Math.pow(1 - r, 3)), 0.7 * (1 - r), 1.2);
      if (p > 0 && p < 1) { const i = Math.min(N - 1, Math.floor(p * N)), q = p * N - i, x = heim[i][0] + (heim[i + 1][0] - heim[i][0]) * q, y = heim[i][1] + (heim[i + 1][1] - heim[i][1]) * q; punkt(x, y, 17, 1); }
    },
  };
}
