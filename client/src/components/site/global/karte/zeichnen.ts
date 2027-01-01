// ═══════════════════════════════════════════════════════════════════════════
// KARTENKERN: DER CANVAS-ZEICHNER (E-542, Kern, 01.12.2026)
//
// Zeichnet EIN Bild der schrägen Linienkarte in ein Canvas — Ebene für Ebene wie im Prototyp V2 (dieselben Farben,
// Linienstärken und Strichmuster, in CSS-Pixeln): feines Gradnetz · grobes Gradnetz, das sich „wie mit der Feder“
// zieht · Land · Deutschland + Schweiz · Küsten-Schimmer · Küsten, Grenzen, US-Staatennetz · ruhige Zonen unter dem
// Text (nebel.ts, seit 02.12.) · hervorgehobene Staaten (Kontur, der gewählte mit 45°-Schraffur) · die Außenkante
// Deutschland + Schweiz als EIN Strich · Zuflüsse · Bodenspur der Flugbahn · Gradzahlen (nie im Text, nie hinter Glas —
// Sperrzonen) · dazu für die Unterseiten: Städte (Punkt + Name), Lichtpunkte und Bögen direkt im Canvas.
//
// Gezeichnet wird nur, was im Bild liegt (Rahmen je Linienstück). Wann gezeichnet wird, entscheidet karte.ts —
// nur bei Bewegung. Hero-Hinweis: Flugbahn, Licht und Ortsnamen liegen dort als SVG/HTML ÜBER der Kartenmaske
// (wie im Prototyp); die Canvas-Fassung hier ist für Auftakte ohne Maske.
// ═══════════════════════════════════════════════════════════════════════════
import type { KartenDaten, Stueck } from "./daten";
import type { NebelBild } from "./nebel";
import { bogenPunkte, klemme, lerp, merc, projiziere, weich, type Buehne, type Kamera, type LonLat, type Punkt, type Weg } from "./projektion";

export interface Rechteck { x0: number; y0: number; x1: number; y1: number }

/** Ein hervorgehobener Umriss (Bundesstaat): Konturstärke 0 … 1, Schraffur 0 … 1. */
export interface FlaechenBild { stuecke: readonly Stueck[]; kontur: number; schraffur: number }
/** Eine Stadt im Canvas: Punkt + Name (optional), Name links vom Punkt mit `links`. */
export interface OrtBild { ort: LonLat; deckkraft: number; name?: string; links?: boolean }
/** Ein Lichtpunkt (wie das Licht der Überfahrt), h = Höhe über der Karte in Karteneinheiten. */
export interface LichtBild { ort: LonLat | Punkt; mercator?: boolean; h?: number; staerke: number }
/** Ein Bogen im Raum über einem Weg (Flugbahn), bis zum Anteil. */
export interface BogenBild { weg: Weg; anteil: number; hoehe: number; deckkraft?: number }
/**
 * Ein Landumriss (E-542 Bau-3: Deutschland, Schweiz, Österreich — laender-daten.ts): Fläche in Glasblau, die Kontur des Festlands
 * als EIN Strich bis zum Anteil `linie`; steht er ganz, erscheinen die Inseln. Die Startseite nutzt ihn nicht (leere Liste).
 */
export interface UmrissBild { flaeche: readonly Stueck[]; rand: readonly Weg[]; linie: number; fuellung: number }

/** Alles, was ein Kartenbild ausmacht. Zahlen 0 … 1, wenn nicht anders gesagt. */
export interface KartenBild {
  /** Gradnetz: 0,35 = steht schon zart, 1 = ganz gezogen (Feder). */
  gitter: number;
  /** Land, Küsten, Grenzen, Staatennetz (Deckkraft-Faktor). */
  land: number;
  /** Fläche Deutschland + Schweiz (Glasblau). */
  dach: number;
  /** Außenkante Deutschland + Schweiz: gezogener Anteil (1 = mit Inseln). */
  dachLinie: number;
  /** Lichtschimmer an den Küsten (erst in der Ruhe). */
  schimmer: number;
  zufluesse: readonly Weg[];
  /** Gezogener Anteil der Zuflüsse. */
  zufluss: number;
  /** Bodenspur (Schatten der Flugbahn), gestrichelt. */
  bodenspur: Weg | null;
  bodenspurAnteil: number;
  /** Hervorgehobene Umrisse (z. B. die drei Bundesstaaten). */
  flaechen: readonly FlaechenBild[];
  /** Gradzahlen zeigen (ihre Deckkraft folgt Gitter und Land). */
  gradzahlen: boolean;
  /** Bildbereiche ohne Gradzahlen (Text, Urkunde, Wort „Atlantik“) — Punkt liegt streng innen. */
  sperrzonen: readonly Rechteck[];
  orte: readonly OrtBild[];
  lichter: readonly LichtBild[];
  boegen: readonly BogenBild[];
  /** Ruhige Zonen unter dem Text: Dort ist die Grundkarte ganz weg (nebel.ts). null = ohne. */
  nebel: NebelBild | null;
  /** Landumrisse der Unterseiten (Startland der Reise) — auf der Startseite leer. */
  umrisse: readonly UmrissBild[];
}

/** Ein leeres Bild (nichts sichtbar außer dem zarten Netz und Land) — Ausgangspunkt für eigene Bilder. */
export const LEERES_BILD: KartenBild = {
  gitter: 0.35, land: 0.8, dach: 0, dachLinie: 0, schimmer: 0,
  zufluesse: [], zufluss: 0, bodenspur: null, bodenspurAnteil: 0,
  flaechen: [], gradzahlen: true, sperrzonen: [], orte: [], lichter: [], boegen: [], nebel: null, umrisse: [],
};

/** Farben und Maße. Werte wie im Prototyp; wer eine andere Stimmung braucht, ändert hier eine Zeile. */
export interface KartenStil {
  schrift: string;
  /** Rand ohne Gradzahlen: links, rechts, oben, unten (px). */
  gradRand: readonly [number, number, number, number];
}
export const KARTEN_STIL: KartenStil = {
  schrift: '"FIAON Inter", "Inter Variable", Inter, -apple-system, "Helvetica Neue", Arial, sans-serif',
  gradRand: [30, 50, 76, 16],
};

// ═══ Gradnetz — Breitengrade ziehen sich von Ost nach West (wie die Reise), Längengrade von Süd nach Nord ═══
interface Linie { a: Punkt; b: Punkt; d: number }
const GITTER: Linie[] = [], FEIN: Linie[] = [], GRAD: { m: Punkt; t: string }[] = [];
for (let lat = 10; lat <= 80; lat += 10) GITTER.push({ a: merc([34, lat]), b: merc([-140, lat]), d: Math.min(0.4, (Math.abs(lat - 49) / 40) * 0.4) });
for (let lon = -140; lon <= 30; lon += 10) GITTER.push({ a: merc([lon, 10]), b: merc([lon, 80]), d: Math.min(0.55, (Math.abs(lon - 10) / 150) * 0.55) });
for (let lat = 15; lat <= 75; lat += 10) FEIN.push({ a: merc([34, lat]), b: merc([-140, lat]), d: 0 });
for (let lon = -135; lon <= 25; lon += 10) FEIN.push({ a: merc([lon, 10]), b: merc([lon, 80]), d: 0 });
for (const [lon, lat] of [[-30, 30], [-30, 40], [-30, 50], [-30, 60], [-90, 50]]) GRAD.push({ m: merc([lon + 0.4, lat + 0.35]), t: `${lat}° N` });
for (const [lon, lat] of [[-20, 30.4], [-40, 30.4], [-60, 34.4]]) GRAD.push({ m: merc([lon + 0.4, lat + 0.35]), t: `${Math.abs(lon)}° W` });

// Arbeitsspeicher je Bild (ein Faden, keine neuen Felder je Punkt)
const PR = [0, 0, 1], Q1 = [0, 0, 1], Q2 = [0, 0, 1], Q3 = [0, 0, 1], Q4 = [0, 0, 1];
const BOGEN: number[] = [];
let B: Buehne, KA: Kamera;
const proj = (x: number, y: number, aus: number[], h = 0) => projiziere(B, KA, x, y, h, aus);

function sichtbar(r: readonly [number, number, number, number]): boolean {
  proj(r[0], r[1], Q1); proj(r[2], r[1], Q2); proj(r[0], r[3], Q3); proj(r[2], r[3], Q4);
  return Math.max(Q1[0], Q2[0], Q3[0], Q4[0]) > -24 && Math.min(Q1[0], Q2[0], Q3[0], Q4[0]) < B.vw + 24 &&
    Math.max(Q1[1], Q2[1], Q3[1], Q4[1]) > -24 && Math.min(Q1[1], Q2[1], Q3[1], Q4[1]) < B.vh + 24;
}
function pfad(c: CanvasRenderingContext2D, f: Float32Array, zu: boolean) {
  proj(f[0], f[1], PR); c.moveTo(PR[0], PR[1]);
  for (let i = 2, n = f.length; i < n; i += 2) { proj(f[i], f[i + 1], PR); c.lineTo(PR[0], PR[1]); }
  if (zu) c.closePath();
}
function lage(c: CanvasRenderingContext2D, liste: readonly Stueck[], zu = false) {
  for (let i = 0; i < liste.length; i++) if (sichtbar(liste[i].b)) pfad(c, liste[i].p, zu);
}
/** Weg vom Anfang bis zum Anteil q. */
function teilweg(c: CanvasRenderingContext2D, w: Weg, q: number) {
  if (q <= 0) return;
  const L = q * w.len;
  proj(w.pts[0][0], w.pts[0][1], PR); c.moveTo(PR[0], PR[1]);
  for (let i = 1; i < w.pts.length; i++) {
    if (w.cum[i] >= L) {
      const f = (L - w.cum[i - 1]) / (w.cum[i] - w.cum[i - 1] || 1);
      proj(lerp(w.pts[i - 1][0], w.pts[i][0], f), lerp(w.pts[i - 1][1], w.pts[i][1], f), PR); c.lineTo(PR[0], PR[1]);
      return;
    }
    proj(w.pts[i][0], w.pts[i][1], PR); c.lineTo(PR[0], PR[1]);
  }
}
/** Ein Strich und eine Lücke des Gradnetzes (px) — zugleich das Muster für setLineDash. */
const GITTER_STRICH = 1, GITTER_LUECKE = 1.6, GITTER_TAKT = GITTER_STRICH + GITTER_LUECKE;
/** Eine Gerade für ein gestricheltes Muster, aber nur das Stück im Bild. Im Nahbild laufen die Gradlinien Zehntausende Pixel über den Rand
 *  hinaus, und der Browser rechnet jeden Strich davon aus: Das kostete rund 30 ms je Bild, der Flug ruckelte oder fiel ganz aus (Notbremse).
 *  Der Anfang rückt nur um ganze Takte vor, darum sitzt jeder Strich genau da, wo er ohne Beschnitt säße (E-698, 01.01.2027). */
function gitterStueck(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, vw: number, vh: number) {
  const dx = x1 - x0, dy = y1 - y0, lang = Math.hypot(dx, dy);
  if (!(lang > 0)) return;
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, x0 + 4], [dx, vw + 4 - x0], [-dy, y0 + 4], [dy, vh + 4 - y0]]) {
    if (p === 0) { if (q < 0) return; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return; if (r > t0) t0 = r; } else { if (r < t0) return; if (r < t1) t1 = r; }
  }
  const ab = (Math.floor((t0 * lang) / GITTER_TAKT) * GITTER_TAKT) / lang;
  c.moveTo(x0 + dx * ab, y0 + dy * ab); c.lineTo(x0 + dx * t1, y0 + dy * t1);
}
const innen = (x: number, y: number, z: Rechteck) => x > z.x0 && x < z.x1 && y > z.y0 && y < z.y1;

/** Zeichnet das ganze Bild. `dpr` = Pixel je CSS-Pixel der Leinwand. */
export function zeichneKarte(c: CanvasRenderingContext2D, b: Buehne, k: Kamera, d: KartenDaten, bild: KartenBild, dpr: number, stil: KartenStil = KARTEN_STIL): void {
  B = b; KA = k;
  const vw = b.vw, vh = b.vh;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, vw, vh);
  c.lineJoin = "round"; c.lineCap = "round";

  // Gradnetz, fein
  const fa = klemme(bild.gitter * 1.4 - 0.35);
  if (fa > 0) {
    c.beginPath();
    for (const g of FEIN) { proj(g.a[0], g.a[1], PR); c.moveTo(PR[0], PR[1]); proj(g.b[0], g.b[1], PR); c.lineTo(PR[0], PR[1]); }
    c.strokeStyle = `rgba(18,40,74,${(0.045 * fa).toFixed(4)})`; c.lineWidth = 0.5; c.stroke();
  }
  // Gradnetz, grob — zieht sich wie mit der Feder
  c.beginPath();
  for (const g of GITTER) {
    const q = weich((bild.gitter - g.d) / (1 - g.d));
    if (q <= 0) continue;
    proj(g.a[0], g.a[1], Q1); proj(lerp(g.a[0], g.b[0], q), lerp(g.a[1], g.b[1], q), Q2);
    gitterStueck(c, Q1[0], Q1[1], Q2[0], Q2[1], vw, vh);
  }
  c.setLineDash([GITTER_STRICH, GITTER_LUECKE]); c.strokeStyle = "rgba(18,40,74,.15)"; c.lineWidth = 0.7; c.stroke(); c.setLineDash([]);

  const la = bild.land;
  if (la > 0) {
    c.beginPath(); lage(c, d.land, true);
    c.fillStyle = `rgba(255,255,255,${(0.74 * la).toFixed(3)})`; c.fill("evenodd");
  }
  // Deutschland + Schweiz
  if (bild.dach > 0) {
    c.beginPath(); lage(c, d.dach, true);
    c.fillStyle = `rgba(40,141,250,${(0.12 * bild.dach).toFixed(3)})`; c.fill("evenodd");
  }
  // Landumriss der Unterseiten: die Fläche (unter Küsten und Grenzen)
  for (const u of bild.umrisse) {
    if (u.fuellung <= 0) continue;
    c.beginPath(); lage(c, u.flaeche, true);
    c.fillStyle = `rgba(40,141,250,${(0.12 * u.fuellung).toFixed(3)})`; c.fill("evenodd");
  }
  // Schimmer an den Küsten (erst in Ruhe)
  if (bild.schimmer > 0 && la > 0) {
    c.beginPath(); lage(c, d.kueste);
    c.strokeStyle = `rgba(40,141,250,${(0.075 * bild.schimmer).toFixed(4)})`; c.lineWidth = 7; c.stroke();
  }
  if (la > 0) {
    c.beginPath(); lage(c, d.kueste);
    c.strokeStyle = `rgba(18,40,74,${(0.34 * la).toFixed(3)})`; c.lineWidth = 0.8; c.stroke();
    c.beginPath(); lage(c, d.grenzen);
    c.setLineDash([2.2, 2.6]); c.strokeStyle = `rgba(18,40,74,${(0.17 * la).toFixed(3)})`; c.lineWidth = 0.6; c.stroke(); c.setLineDash([]);
    c.beginPath(); lage(c, d.netz);
    c.strokeStyle = `rgba(18,40,74,${(0.09 * la).toFixed(3)})`; c.lineWidth = 0.5; c.stroke();
  }
  // Ruhige Zonen unter dem Text: nur die Grundkarte verschwindet — Staaten, Zuflüsse und Bodenspur kommen erst danach.
  if (bild.nebel) {
    const n = bild.nebel;
    c.save(); c.globalCompositeOperation = "destination-out"; c.imageSmoothingEnabled = true;
    c.drawImage(n.bild, n.x, n.y, n.b, n.h);
    c.restore();
  }
  // Hervorgehobene Umrisse: Kontur; mit Schraffur eine feine 45°-Schraffur
  for (const fl of bild.flaechen) {
    if (fl.kontur <= 0) continue;
    const sch = fl.schraffur;
    if (sch > 0.01) {
      c.save(); c.beginPath(); lage(c, fl.stuecke, true); c.clip();
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const e of fl.stuecke) {
        proj(e.b[0], e.b[1], Q1); proj(e.b[2], e.b[3], Q2); proj(e.b[2], e.b[1], Q3); proj(e.b[0], e.b[3], Q4);
        x0 = Math.min(x0, Q1[0], Q2[0], Q3[0], Q4[0]); x1 = Math.max(x1, Q1[0], Q2[0], Q3[0], Q4[0]);
        y0 = Math.min(y0, Q1[1], Q2[1], Q3[1], Q4[1]); y1 = Math.max(y1, Q1[1], Q2[1], Q3[1], Q4[1]);
      }
      c.fillStyle = `rgba(40,141,250,${(0.07 * sch).toFixed(3)})`; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.beginPath();
      const hh = y1 - y0;
      for (let hx = x0 - hh; hx < x1; hx += 3) { c.moveTo(hx, y1); c.lineTo(hx + hh, y0); }
      c.strokeStyle = `rgba(40,141,250,${(0.34 * sch).toFixed(3)})`; c.lineWidth = 0.7; c.stroke();
      c.restore();
    }
    c.beginPath(); lage(c, fl.stuecke, true);
    c.strokeStyle = `rgba(29,78,216,${((0.5 + 0.3 * sch) * fl.kontur).toFixed(3)})`; c.lineWidth = 0.9; c.stroke();
  }
  // Außenkante Deutschland + Schweiz: ein einziger Strich
  if (bild.dachLinie > 0 && d.dachRand.length) {
    c.beginPath(); teilweg(c, d.dachRand[0], bild.dachLinie);
    if (bild.dachLinie >= 1) for (let i = 1; i < d.dachRand.length; i++) teilweg(c, d.dachRand[i], 1);
    c.strokeStyle = `rgba(29,78,216,${(0.42 * Math.max(0.55, bild.dach || 1)).toFixed(3)})`; c.lineWidth = 0.85; c.stroke();
  }
  // Landumriss der Unterseiten: die Kontur als ein Strich, danach die Inseln
  for (const u of bild.umrisse) {
    if (u.linie <= 0 || !u.rand.length) continue;
    c.beginPath(); teilweg(c, u.rand[0], u.linie);
    if (u.linie >= 1) for (let i = 1; i < u.rand.length; i++) teilweg(c, u.rand[i], 1);
    c.strokeStyle = "rgba(29,78,216,.5)"; c.lineWidth = 0.95; c.stroke();
  }
  // Zuflüsse
  if (bild.zufluss > 0 && bild.zufluesse.length) {
    c.beginPath(); for (const w of bild.zufluesse) teilweg(c, w, bild.zufluss);
    c.strokeStyle = "rgba(40,141,250,.16)"; c.lineWidth = 6; c.stroke();
    c.strokeStyle = "#288DFA"; c.lineWidth = 1.3; c.stroke();
  }
  // Bodenspur: der Schatten der Flugbahn auf der Karte
  if (bild.bodenspur && bild.bodenspurAnteil > 0) {
    c.beginPath(); teilweg(c, bild.bodenspur, bild.bodenspurAnteil);
    c.setLineDash([1.2, 3.4]); c.strokeStyle = "rgba(29,78,216,.45)"; c.lineWidth = 1; c.stroke(); c.setLineDash([]);
  }
  // Gradzahlen, gedruckt
  const ga = bild.gradzahlen ? klemme(bild.gitter * 2 - 1) * la : 0;
  if (ga > 0) {
    c.font = `400 10px ${stil.schrift}`;
    c.textBaseline = "alphabetic"; c.lineWidth = 3; c.strokeStyle = "rgba(243,247,254,.9)"; c.fillStyle = `rgba(18,40,74,${(0.45 * ga).toFixed(3)})`;
    const [rl, rr, ro, ru] = stil.gradRand;
    for (const g of GRAD) {
      proj(g.m[0], g.m[1], PR);
      const gx = PR[0] + 3, gy = PR[1] - 3;
      if (gx < rl || gx > vw - rr || gy < ro || gy > vh - ru) continue;
      if (bild.sperrzonen.some((z) => innen(gx, gy, z))) continue;
      c.strokeText(g.t, gx, gy); c.fillText(g.t, gx, gy);
    }
  }
  // Bögen im Canvas (Unterseiten): Glanz, Mitte, Kern mit Verlauf zum Kopf
  for (const bo of bild.boegen) {
    if (bo.anteil <= 0.0005) continue;
    const [kx, ky] = bogenPunkte(b, k, bo.weg, bo.anteil, bo.hoehe, BOGEN);
    c.save(); c.globalAlpha = bo.deckkraft ?? 1;
    c.beginPath(); c.moveTo(BOGEN[0], BOGEN[1]);
    for (let i = 2; i < BOGEN.length; i += 2) c.lineTo(BOGEN[i], BOGEN[i + 1]);
    c.strokeStyle = "rgba(40,141,250,.1)"; c.lineWidth = 8; c.stroke();
    c.strokeStyle = "rgba(40,141,250,.24)"; c.lineWidth = 3; c.stroke();
    const v = c.createLinearGradient(BOGEN[0], BOGEN[1], kx, ky);
    v.addColorStop(0, "rgba(40,141,250,.14)"); v.addColorStop(0.7, "rgba(40,141,250,.78)"); v.addColorStop(1, "#1D4ED8");
    c.strokeStyle = v; c.lineWidth = 1.5; c.stroke();
    c.restore();
  }
  // Städte im Canvas: Punkt mit weißem Hof, Name dünn mit Lichthof
  if (bild.orte.length) {
    c.font = `300 14px ${stil.schrift}`; c.textBaseline = "middle";
    for (const o of bild.orte) {
      if (o.deckkraft <= 0.001) continue;
      const m = merc(o.ort); proj(m[0], m[1], PR);
      c.save(); c.globalAlpha = o.deckkraft;
      c.beginPath(); c.arc(PR[0], PR[1], 5.5, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.92)"; c.fill();
      c.beginPath(); c.arc(PR[0], PR[1], 3, 0, Math.PI * 2); c.fillStyle = "#12284a"; c.fill();
      if (o.name) {
        c.textAlign = o.links ? "right" : "left";
        const tx = PR[0] + (o.links ? -11 : 11), ty = PR[1] - 0.5;
        c.lineWidth = 4; c.strokeStyle = "rgba(243,247,254,.9)"; c.strokeText(o.name, tx, ty);
        c.fillStyle = "rgba(11,28,54,.86)"; c.fillText(o.name, tx, ty);
      }
      c.restore();
    }
    c.textAlign = "left";
  }
  // Lichtpunkte im Canvas (wie das Licht der Überfahrt)
  for (const l of bild.lichter) {
    if (l.staerke <= 0.001) continue;
    const m = l.mercator ? (l.ort as Punkt) : merc(l.ort);
    proj(m[0], m[1], PR, (l.h ?? 0) * k.z);
    const x = PR[0], y = PR[1];
    const v = c.createRadialGradient(x, y, 0, x, y, 22);
    v.addColorStop(0, "#fff"); v.addColorStop(2.2 / 22, "#fff"); v.addColorStop(3.4 / 22, "rgba(255,255,255,.9)");
    v.addColorStop(6 / 22, "rgba(40,141,250,.6)"); v.addColorStop(12 / 22, "rgba(40,141,250,.18)"); v.addColorStop(1, "rgba(40,141,250,0)");
    c.save(); c.globalAlpha = klemme(l.staerke); c.fillStyle = v; c.fillRect(x - 22, y - 22, 44, 44); c.restore();
  }
}
