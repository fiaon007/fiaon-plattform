// ═══════════════════════════════════════════════════════════════════════════
// DIE STRICHE DER AUFTAKTE — WAS ÜBER DER GRUNDKARTE LIEGT (E-542 Bau-3, A1, 03.12.2026)
//
// Netz, Land, Küsten, Grenzen, Bundesstaaten und Schraffur zeichnet der Kartenkern (karte/zeichnen.ts). Hier kommen die Teile dazu, die eine
// Szene erzählen: Lichtfäden (auch dünne und der mit Schlingen), das Licht an der Spitze, Ring und Punkt der Landung, das feine Lot vom
// Gegenstand, die Punkte über den USA, die gläserne Adress-Marke. Alles im selben Canvas, in CSS-Pixeln, aufgerufen nach jedem Kartenbild
// (KartenOptionen.danach) — so steht es auch, wenn die Karte von selbst neu zeichnet (Schrift geladen, Grafikprozess neu).
//
// Außerdem: der Nebel der Auftakte. Unter Überschrift, Einleitung und Knöpfen ist die Grundkarte ganz weg, oben und unten läuft sie weich
// aus, links vom Textrand steht sie nur blass — Fäden, Umrisse und Namen kommen danach und bleiben klar.
// ═══════════════════════════════════════════════════════════════════════════
import type { Karte } from "../karte/karte";
import { NEBEL_RAND, nebelDeckung, type NebelBild, type NebelZone } from "../karte/nebel";
import { bogenPunkte, breiteAus, kameraSetzen, klemme, merc, neueKamera, projiziere, weich, type Buehne, type Kamera, type Punkt } from "../karte/projektion";
import type { Rechteck } from "../karte/zeichnen";
import type { SzeneZustand } from "./szenen-zeiten";
import { KNOTEN, fadenHoehe, type FadenPlan, type Stand, type SzenenLage, type SzenenPlan } from "./szenen";
import { US_PUNKTE } from "./us-punkte";

// ═══ Nebel ══════════════════════════════════════════════════════════════════
const SCHRITT = 6;
/** Wie viel Grundkarte bleibt am Rand stehen (0 … 1)? Oben und unten weich, links neben dem Text fast nichts. */
export function kanten(x: number, y: number, b: Buehne, textRechts: number): number {
  if (b.mobil) return weich((y - 30) / 104) * weich((b.vh - y - 6) / (b.vh * 0.2)) * weich(x / (b.vw * 0.07)) * weich((b.vw - x) / (b.vw * 0.07));
  const oben = weich((y / b.vh - 0.05) / 0.36), unten = weich((b.vh - y - 8) / (b.vh * 0.17));
  const links = 0.07 + 0.93 * weich((x - (textRechts - 330)) / 380);
  return oben * unten * links;
}
/** Die Kartendaten enden bei 140° W, 34° O, 10° N und 80° N. Kommt so ein Rand ins Bild (Totale, Atlas), läuft die Karte davor weich aus. */
function datenRand(x: number, y: number, b: Buehne, k: Kamera): number {
  const Sy = y - b.Py, dy = (Sy - (b.T + b.Oy - b.Py)) / (k.c + (Sy * k.s) / b.P), w = 1 - (dy * k.s) / b.P;
  const lon = k.x + (b.Px + (x - b.Px) * w - b.L) / k.z, lat = breiteAus(k.y + (dy + b.Oy) / k.z);
  return weich((79.4 - lat) / 9) * weich((lat - 10.6) / 8) * weich((33.4 - lon) / 9) * weich((lon + 139) / 10);
}
export function auftaktNebel(zonen: readonly NebelZone[], b: Buehne, textRechts: number, ende: Stand): NebelBild | null {
  if (typeof document === "undefined") return null;
  const k = kameraSetzen(b, neueKamera(), ende, ende.neigung);
  const w = Math.ceil(b.vw / SCHRITT) + 1, h = Math.ceil(b.vh / SCHRITT) + 1;
  const bild = document.createElement("canvas");
  bild.width = w; bild.height = h;
  const c = bild.getContext("2d");
  if (!c) return null;
  const d = c.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = (i + 0.5) * SCHRITT, y = (j + 0.5) * SCHRITT;
    const bleibt = kanten(x, y, b, textRechts) * datenRand(x, y, b, k) * (zonen.length ? 1 - nebelDeckung(zonen, x, y, NEBEL_RAND) : 1);
    d.data[(j * w + i) * 4 + 3] = Math.round(255 * (1 - bleibt));
  }
  c.putImageData(d, 0, 0);
  return { bild, x: 0, y: 0, b: w * SCHRITT, h: h * SCHRITT };
}

// ═══ Striche ════════════════════════════════════════════════════════════════
const BLAU = "29,78,216", LICHT = "40,141,250";
const Q = [0, 0, 1], P: number[] = [];
const punkt = (k: Karte, m: Punkt | readonly [number, number], h = 0): [number, number] => { projiziere(k.buehne, k.kamera, m[0], m[1], h, Q); return [Q[0], Q[1]]; };

function zug(c: CanvasRenderingContext2D, p: readonly number[], von = 0) {
  c.beginPath(); c.moveTo(p[von * 2], p[von * 2 + 1]);
  for (let i = von * 2 + 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
}

/** Das Licht an der Spitze (wie auf der Startseite). */
function licht(c: CanvasRenderingContext2D, x: number, y: number, staerke: number, r = 24) {
  if (staerke <= 0.002) return;
  const v = c.createRadialGradient(x, y, 0, x, y, r);
  v.addColorStop(0, "#fff"); v.addColorStop(2.2 / 22, "#fff"); v.addColorStop(3.4 / 22, "rgba(255,255,255,.9)");
  v.addColorStop(6 / 22, `rgba(${LICHT},.6)`); v.addColorStop(12 / 22, `rgba(${LICHT},.18)`); v.addColorStop(1, `rgba(${LICHT},0)`);
  c.save(); c.globalAlpha = klemme(staerke); c.fillStyle = v; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}

/** Der leuchtende Faden: Hof, Mitte, Kern mit Verlauf zur Spitze; solange das Licht fliegt, zieht es einen hellen Schweif. */
function lichtfaden(c: CanvasRenderingContext2D, k: Karte, f: FadenPlan, p: number, schein: number, ganz: number) {
  if (p <= 0.0005) return;
  const [kx, ky] = bogenPunkte(k.buehne, k.kamera, f.weg, p, f.hoch, P);
  c.save(); c.globalAlpha = ganz;
  zug(c, P);
  c.strokeStyle = `rgba(${LICHT},.1)`; c.lineWidth = 8; c.stroke();
  c.strokeStyle = `rgba(${LICHT},.24)`; c.lineWidth = 3; c.stroke();
  const v = c.createLinearGradient(P[0], P[1], kx, ky);
  v.addColorStop(0, `rgba(${LICHT},.16)`); v.addColorStop(0.7, `rgba(${LICHT},.8)`); v.addColorStop(1, "#1D4ED8");
  c.strokeStyle = v; c.lineWidth = 1.5; c.stroke();
  if (schein > 0.01) {
    // Schweif: das letzte Siebtel des gezogenen Wegs, zur Spitze heller und breiter.
    const n = P.length / 2, von = Math.max(0, n - Math.max(6, Math.round(n * 0.15)));
    for (let i = von; i < n - 1; i++) {
      const q = (i - von) / Math.max(1, n - 1 - von);
      c.beginPath(); c.moveTo(P[i * 2], P[i * 2 + 1]); c.lineTo(P[i * 2 + 2], P[i * 2 + 3]);
      c.strokeStyle = `rgba(190,221,255,${(0.75 * q * q * schein).toFixed(3)})`; c.lineWidth = 1.2 + 1.6 * q; c.stroke();
    }
  }
  c.restore();
  licht(c, kx, ky, schein);
}

/** Der dünne Faden (zweiter Weg) — ohne Licht, ohne Hof. */
function feinfaden(c: CanvasRenderingContext2D, k: Karte, f: FadenPlan, p: number) {
  if (p <= 0.0005) return;
  bogenPunkte(k.buehne, k.kamera, f.weg, p, f.hoch, P);
  zug(c, P);
  c.strokeStyle = "rgba(29,78,216,.5)"; c.lineWidth = 1.1; c.stroke();
}

/**
 * Der Weg mit Schlingen: An acht Stellen dreht sich der Faden einmal um sich selbst (acht Anlaufstellen, jede einzeln — wer selbst gründet).
 * Jede Schlinge ist ein Stück Rollkurve: Sie beginnt und endet in Richtung des Fadens, läuft oben zurück und kreuzt sich selbst.
 */
function knotenfaden(c: CanvasRenderingContext2D, k: Karte, f: FadenPlan, p: number, r: number) {
  if (p <= 0.0005) return;
  bogenPunkte(k.buehne, k.kamera, f.weg, 1, f.hoch, P);
  const n = P.length / 2, laenge = [0];
  for (let i = 1; i < n; i++) laenge.push(laenge[i - 1] + Math.hypot(P[i * 2] - P[i * 2 - 2], P[i * 2 + 1] - P[i * 2 - 1]));
  const L = laenge[n - 1] || 1, vor = r * 0.27, breit = 2 * Math.PI * vor;
  /** Punkt und Richtung bei der Bogenlänge l. */
  const bei = (l: number): [number, number, number, number] => {
    let i = 1;
    while (i < n - 1 && laenge[i] < l) i++;
    const q = klemme((l - laenge[i - 1]) / (laenge[i] - laenge[i - 1] || 1)), ax = P[i * 2 - 2], ay = P[i * 2 - 1], dx = P[i * 2] - ax, dy = P[i * 2 + 1] - ay, d = Math.hypot(dx, dy) || 1;
    return [ax + dx * q, ay + dy * q, dx / d, dy / d];
  };
  const aus: number[] = [P[0], P[1]];
  let j = 0, i = 1;
  while (i < n) {
    const mitte = (L * (j + 0.9)) / (KNOTEN + 0.8);
    if (j < KNOTEN && laenge[i] >= mitte - breit / 2) {
      const [x, y, tx, ty] = bei(mitte - breit / 2), s = tx < 0 ? 1 : -1, nx = -ty * s, ny = tx * s; // die Schlinge liegt immer über dem Faden
      for (let a = 0; a <= 26; a++) { const w = (a / 26) * Math.PI * 2, l = vor * w + r * Math.sin(w), h = r * (1 - Math.cos(w)); aus.push(x + tx * l + nx * h, y + ty * l + ny * h); }
      while (i < n && laenge[i] <= mitte + breit / 2) i++;
      j++;
      continue;
    }
    aus.push(P[i * 2], P[i * 2 + 1]);
    i++;
  }
  const bis = Math.max(2, Math.round((aus.length / 2) * p));
  zug(c, aus.slice(0, bis * 2));
  c.strokeStyle = "rgba(18,40,74,.5)"; c.lineWidth = 0.95; c.stroke();
}

/** Ring der Landung, flach auf der Karte. */
function ring(c: CanvasRenderingContext2D, k: Karte, x: number, y: number, s: number, o: number) {
  if (o <= 0.002) return;
  const r = 26 * s;
  c.save(); c.globalAlpha = o;
  c.beginPath(); c.ellipse(x, y, r, r * k.kamera.c * 1.08, 0, 0, Math.PI * 2);
  c.strokeStyle = `rgba(${LICHT},.75)`; c.lineWidth = 1; c.stroke();
  c.restore();
}

/** Der gefüllte Punkt, in dem der Faden endet. */
function landepunkt(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  if (s <= 0.002) return;
  const v = c.createRadialGradient(x, y, 2, x, y, 17);
  v.addColorStop(0, `rgba(${LICHT},.42)`); v.addColorStop(1, `rgba(${LICHT},0)`);
  c.save(); c.globalAlpha = klemme(s); c.fillStyle = v; c.fillRect(x - 17, y - 17, 34, 34); c.restore();
  c.beginPath(); c.arc(x, y, 5.6 * s, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.94)"; c.fill();
  c.beginPath(); c.arc(x, y, 3.6 * s, 0, Math.PI * 2); c.fillStyle = "#288dfa"; c.fill();
}

/** Ein offener Punkt (wählbar, nicht gewählt; auch Ende der dünnen Wege). */
function offenerPunkt(c: CanvasRenderingContext2D, x: number, y: number, s: number, farbe = "rgba(18,40,74,.62)") {
  if (s <= 0.002) return;
  c.save(); c.globalAlpha = klemme(s);
  c.beginPath(); c.arc(x, y, 5.4, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.88)"; c.fill();
  c.beginPath(); c.arc(x, y, 3.1, 0, Math.PI * 2); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = farbe; c.lineWidth = 1; c.stroke();
  c.restore();
}

/**
 * Die Adress-Marke: eine Glasperle auf einer feinen Nadel, die genau auf dem Ort steht. Kein Karten-Tropfen aus dem Baukasten —
 * dieselbe Sprache wie Faden, Lot und Glas der Urkunde. Beim Setzen kommt sie von oben, der Schatten am Boden zieht sich zusammen.
 */
function marke(c: CanvasRenderingContext2D, x: number, y: number, s: number, g: number, flach: number) {
  if (s <= 0.002) return;
  const o = klemme(s * 1.5), R = 10.5 * g, hoch = MARKE_HOCH * g, hub = (1 - s) * -30 * g, py = y - hoch + hub;
  // Am Boden: ein flacher Ring und ein weicher Schatten
  const eng = 1 + 0.6 * (1 - klemme(s));
  c.save(); c.translate(x, y); c.scale(1, flach); c.globalAlpha = o;
  const b = c.createRadialGradient(0, 0, 0, 0, 0, 19 * g * eng);
  b.addColorStop(0, `rgba(${BLAU},.36)`); b.addColorStop(0.35, `rgba(${LICHT},.16)`); b.addColorStop(1, `rgba(${LICHT},0)`);
  c.fillStyle = b; c.fillRect(-32 * g, -32 * g, 64 * g, 64 * g);
  c.beginPath(); c.arc(0, 0, 11 * g * eng, 0, Math.PI * 2); c.strokeStyle = `rgba(${LICHT},.55)`; c.lineWidth = 0.9; c.stroke();
  c.restore();
  c.save(); c.globalAlpha = o;
  // Nadel
  const n = c.createLinearGradient(0, py, 0, y);
  n.addColorStop(0, `rgba(${LICHT},.9)`); n.addColorStop(1, `rgba(${BLAU},.95)`);
  c.beginPath(); c.moveTo(x, py + R * 0.8); c.lineTo(x, y + hub * 0.4); c.strokeStyle = n; c.lineWidth = 1.2; c.lineCap = "round"; c.stroke();
  c.beginPath(); c.arc(x, y + hub * 0.4, 1.9 * g, 0, Math.PI * 2); c.fillStyle = "#1d4ed8"; c.fill();
  // Hof, Glaskörper, Kante, Glanzpunkt
  const hof = c.createRadialGradient(x, py, R * 0.8, x, py, R * 2.7);
  hof.addColorStop(0, `rgba(${LICHT},.3)`); hof.addColorStop(1, `rgba(${LICHT},0)`);
  c.fillStyle = hof; c.fillRect(x - R * 2.7, py - R * 2.7, R * 5.4, R * 5.4);
  const k = c.createRadialGradient(x - R * 0.34, py - R * 0.42, R * 0.05, x, py, R);
  k.addColorStop(0, "rgba(255,255,255,.98)"); k.addColorStop(0.3, "rgba(226,239,255,.92)"); k.addColorStop(0.66, "rgba(132,187,252,.88)"); k.addColorStop(0.9, "rgba(45,118,240,.94)"); k.addColorStop(1, "rgba(29,78,216,.96)");
  c.beginPath(); c.arc(x, py, R, 0, Math.PI * 2); c.fillStyle = k; c.fill();
  c.beginPath(); c.arc(x, py, R - 1.1, Math.PI * 0.12, Math.PI * 0.72); c.strokeStyle = "rgba(226,241,255,.85)"; c.lineWidth = 1.1; c.stroke();
  c.beginPath(); c.arc(x, py, R + 0.6, 0, Math.PI * 2); c.strokeStyle = "rgba(255,255,255,.92)"; c.lineWidth = 1.2; c.stroke();
  c.beginPath(); c.ellipse(x - R * 0.32, py - R * 0.42, R * 0.26, R * 0.17, -0.6, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.95)"; c.fill();
  c.restore();
}
/** So hoch steht die Perle über ihrem Ort (mal Größe). */
const MARKE_HOCH = 46;

/** Die Punkte über den USA: eine Welle vom Landepunkt aus, große Städte mit kleinem Hof. */
function punkte(c: CanvasRenderingContext2D, k: Karte, ziel: readonly [number, number], q: number, mobil: boolean, text: Rechteck | null) {
  if (q <= 0.001) return;
  for (const s of US_PUNKTE) {
    const fern = Math.hypot((s.lon - ziel[0]) * 0.78, s.lat - ziel[1]) / 28;
    const a = klemme((q * 1.45 - fern) / 0.34);
    if (a <= 0) continue;
    const [x, y] = punkt(k, merc([s.lon, s.lat]));
    if (text && x < text.x1 && y < text.y1) continue; // nie im Text
    const an = a * a * (3 - 2 * a), blitz = Math.sin(Math.PI * a), r = (s.klein ? 0.75 : s.groesse === 3 ? 2.1 : s.groesse === 2 ? 1.55 : 1.1) * (mobil ? 0.86 : 1) * (1 + 0.7 * blitz);
    if (s.groesse > 1 || blitz > 0.05) {
      const h = (s.groesse === 3 ? 10 : 7) * (1 + 0.5 * blitz), v = c.createRadialGradient(x, y, 0, x, y, h);
      v.addColorStop(0, `rgba(${LICHT},${(0.3 * an).toFixed(3)})`); v.addColorStop(1, `rgba(${LICHT},0)`);
      c.fillStyle = v; c.fillRect(x - h, y - h, h * 2, h * 2);
    }
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = s.klein ? `rgba(${LICHT},${(0.62 * an).toFixed(3)})` : `rgba(${BLAU},${(0.86 * an).toFixed(3)})`; c.fill();
  }
}

/**
 * Gradzahlen wie auf einem Atlasblatt. Der Kern kennt nur die der Startseite — in der Totale stünden dort drei aufeinander. Hier stehen die
 * Breiten übereinander an EINEM Längengrad und die Längen nebeneinander an EINEM Breitengrad, nie im Text, hinter Glas oder unter einem Namen.
 */
const BREITEN = [60, 50, 40, 30, 20], LAENGEN = [-100, -80, -60, -40, -20, 0, 20];
function gradzahlen(c: CanvasRenderingContext2D, k: Karte, spalte: number, reihe: number, sperren: readonly Rechteck[], o: number, schrift: string) {
  if (o <= 0.01) return;
  const b = k.buehne, gesetzt: Rechteck[] = [];
  c.font = `400 10px ${schrift}`; c.textBaseline = "alphabetic"; c.textAlign = "left"; c.lineWidth = 3; c.strokeStyle = "rgba(243,247,254,.9)"; c.fillStyle = `rgba(18,40,74,${(0.42 * o).toFixed(3)})`;
  const setze = (lon: number, lat: number, t: string) => {
    const [x, y] = punkt(k, merc([lon + 0.4, lat + 0.35])), gx = x + 3, gy = y - 3;
    if (gx < 20 || gx > b.vw - 52 || gy < (b.mobil ? 60 : 92) || gy > b.vh - (b.mobil ? 34 : 46)) return;
    const r = { x0: gx - 14, x1: gx + 46, y0: gy - 18, y1: gy + 10 };
    if (sperren.some((z) => gx > z.x0 && gx < z.x1 && gy > z.y0 && gy < z.y1) || gesetzt.some((z) => r.x0 < z.x1 && r.x1 > z.x0 && r.y0 < z.y1 && r.y1 > z.y0)) return;
    gesetzt.push(r); c.strokeText(t, gx, gy); c.fillText(t, gx, gy);
  };
  for (const lat of BREITEN) setze(spalte, lat, `${lat}° N`);
  for (const lon of LAENGEN) if (lon !== spalte) setze(lon, reihe, lon === 0 ? "0°" : `${Math.abs(lon)}° ${lon < 0 ? "W" : "E"}`);
}

/** Das Netz des Atlasblatts: feine, durchgezogene Linien alle 10 Grad — sie tragen hier das Bild. Die Breiten ziehen sich von Ost nach West. */
function atlasnetz(c: CanvasRenderingContext2D, k: Karte, q: number) {
  if (q <= 0.01) return;
  c.beginPath();
  for (let lat = 20; lat <= 70; lat += 10) { const a = punkt(k, merc([33, lat])), e = punkt(k, merc([33 - 150 * weich(q * 1.3 - (lat - 20) / 260), lat])); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); }
  for (let lon = -100; lon <= 30; lon += 10) { const a = punkt(k, merc([lon, 14])), e = punkt(k, merc([lon, 14 + 62 * weich(q * 1.3 - (30 - lon) / 560)])); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); }
  c.save(); c.strokeStyle = "rgba(29,78,216,.19)"; c.lineWidth = 0.6; c.globalAlpha = klemme(q * 1.4); c.stroke(); c.restore();
}

export interface SzenenBild {
  plan: SzenenPlan; lage: SzenenLage; S: SzeneZustand;
  /** Ab diesem Anteil ist der Hauptfaden überhaupt im Bild (nah). */
  einflug: number;
  /** Bereiche ohne Gradzahlen (Text, Gegenstand, Namen). */
  sperren: readonly Rechteck[];
  /** Der Textblock mit Luft (zweispaltig) — dort leuchtet kein Punkt. */
  text: Rechteck | null;
  schrift: string;
}

/** Alles über der Grundkarte — ein Bild. */
export function zeichneSzene(c: CanvasRenderingContext2D, k: Karte, z: SzenenBild): void {
  const { plan, lage, S } = z, mobil = k.buehne.mobil, s = plan.szene;
  c.lineJoin = "round"; c.lineCap = "round";
  const Z = merc(plan.ziel), [zx, zy] = punkt(k, Z);
  if (s.kamera === "atlas") {
    atlasnetz(c, k, S.gitter);
    // Das Netz liegt über der Grundkarte — darum läuft der Nebel (Text, Ränder) noch einmal darüber.
    const n = k.bild.nebel;
    if (n) { c.save(); c.globalCompositeOperation = "destination-out"; c.drawImage(n.bild, n.x, n.y, n.b, n.h); c.restore(); }
  }
  gradzahlen(c, k, s.kamera === "atlas" ? -30 : s.kamera === "totale" ? -20 : -60, s.kamera === "atlas" ? 20 : s.kamera === "totale" ? 20 : 30, z.sperren, klemme(S.gitter * 2 - 1) * S.land * klemme(S.kam * 3 - 2), z.schrift);

  // Ein weiches Licht auf der Karte, dort wo es landet
  if (plan.landet && S.schein > 0.002) {
    const r = mobil ? 78 : 128;
    c.save(); c.translate(zx, zy); c.scale(1, Math.max(0.5, k.kamera.c)); c.globalAlpha = S.schein;
    const v = c.createRadialGradient(0, 0, 0, 0, 0, r);
    v.addColorStop(0, `rgba(${LICHT},.17)`); v.addColorStop(0.5, `rgba(${LICHT},.06)`); v.addColorStop(1, `rgba(${LICHT},0)`);
    c.fillStyle = v; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
  }
  if (s.extra === "punkte") punkte(c, k, plan.ziel, S.extra, mobil, z.text);

  // Fäden: die dünnen zuerst, der leuchtende oben
  for (const f of plan.faeden) {
    const q = S[f.zahl];
    if (f.art === "knoten") knotenfaden(c, k, f, q, mobil ? 3.8 : 5.4);
    else if (f.art === "fein") feinfaden(c, k, f, q);
    else lichtfaden(c, k, f, s.kamera === "nah" && q > 0 ? z.einflug + (1 - z.einflug) * q : q, S.licht, 1);
    if (f.art !== "licht" && q > 0.985) { const e = f.weg.pts[f.weg.pts.length - 1], [x, y] = punkt(k, e); offenerPunkt(c, x, y, (q - 0.985) / 0.015, f.art === "fein" ? "rgba(29,78,216,.7)" : "rgba(18,40,74,.55)"); }
  }
  // Funken auf den Zuflüssen
  if (S.funken > 0.01 && S.zu > 0 && S.zu < 1) for (const w of plan.zufluesse) {
    const i = Math.min(w.pts.length - 1, Math.round(S.zu * (w.pts.length - 1))), [x, y] = punkt(k, w.pts[i]);
    licht(c, x, y, S.funken * 0.8, 9);
  }
  // Startstädte: Punkte mit weißem Hof (die Namen sind HTML)
  const st = plan.start;
  if (st && s.kamera === "fahrt") st.staedte.forEach((_, i) => { const o = [S.o0, S.o1, S.o2][i], n = plan.namen.find((m) => m.zahl === `o${i}` && m.art === "stadt"); if (n && o > 0.002) { const [x, y] = punkt(k, merc(n.ort)); stadt(c, x, y, o); } });
  if (st && (s.kamera === "totale" || s.ziel === "london") && s.kamera !== "fahrt" && s.extra !== "zwei-laender" && S.zu > 0.5) { const [x, y] = punkt(k, merc(st.treff)); stadt(c, x, y, klemme(S.zu * 2 - 1)); }
  if (st && s.kamera === "atlas" && st.staedte.length === 1) { const n = plan.namen.find((m) => m.art === "stadt"); if (n) { const [x, y] = punkt(k, merc(n.ort)); stadt(c, x, y, S.o0); } }

  if (plan.landet) {
    ring(c, k, zx, zy, S.ringS, S.ring);
    // Das Lot: von der Unterkante des Gegenstands hinunter zum Punkt — wie auf der Startseite.
    const mitMarke = s.extra === "marke";
    if (lage.lotOben !== null && S.lot > 0.002) {
      const oben = lage.lotOben, unten = zy - (mitMarke ? (MARKE_HOCH + 17) * (mobil ? 0.9 : 1.2) : 9), y = oben + (unten - oben) * S.lot;
      if (unten > oben) { c.beginPath(); c.moveTo(Math.round(zx) + 0.5, oben); c.lineTo(Math.round(zx) + 0.5, y); c.setLineDash([2, 3]); c.strokeStyle = `rgba(${BLAU},.42)`; c.lineWidth = 1; c.lineCap = "butt"; c.stroke(); c.setLineDash([]); c.lineCap = "round"; }
    }
    if (mitMarke) marke(c, zx, zy, S.marke, mobil ? 0.9 : 1.2, k.kamera.c); else landepunkt(c, zx, zy, S.punkt);
  }
  // „staaten“: drei offene Punkte, keiner ist gewählt
  if (s.extra === "staaten") plan.namen.forEach((n) => { if (n.art === "staat") { const [x, y] = punkt(k, merc(n.ort)); offenerPunkt(c, x, y, S[n.zahl]); } });
  // „zwei-laender“: Das Licht kehrt einmal zurück, dann steht die Marke am Ort der Geschäftsleitung.
  if (s.extra === "zwei-laender" && st && plan.faden) {
    if (S.zurueck > 0.001 && S.zurueck < 0.999) {
      const t = 1 - S.zurueck, w = plan.faden.weg, i = Math.round(t * (w.pts.length - 1));
      const [x, y] = punkt(k, w.pts[i], fadenHoehe(plan.faden, w.cum[i] / w.len) * k.kamera.z);
      licht(c, x, y, Math.min(1, Math.sin(Math.PI * S.zurueck) * 2.4));
    }
    const [x, y] = punkt(k, merc(st.treff));
    marke(c, x, y, S.marke, mobil ? 0.66 : 0.82, k.kamera.c);
  }
  if (z.text && !mobil) textFrei(c, z.text);
}

/**
 * Nie eine Linie durch die Schrift (A5, gefunden auf /business/miami: der Umriss Floridas lief unter das „Wir“ der Einleitung).
 * Der Nebel nimmt unter dem Text nur die Grundkarte weg; Umriss und Schraffur eines Staats, Zuflüsse und Fäden kommen danach. Was davon
 * im Textblock läge, läuft hier an dessen Rand weich aus (zweispaltig; hochkant steht der Text über der Bühne).
 */
function textFrei(c: CanvasRenderingContext2D, r: Rechteck) {
  // Bis zum Rand des Blocks (er hat schon 26 px Luft) ist alles weg, danach läuft es über W weich aus.
  const W = 28, x = r.x1, y = r.y1;
  if (x <= 0 || y <= 0) return;
  c.save(); c.globalCompositeOperation = "destination-out";
  c.fillStyle = "#000"; c.fillRect(-10, -10, x + 10, y + 10);
  let g = c.createLinearGradient(x, 0, x + W, 0); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(x, -10, W, y + 10);
  g = c.createLinearGradient(0, y, 0, y + W); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(-10, y, x + 10, W);
  const e = c.createRadialGradient(x, y, 0, x, y, W); e.addColorStop(0, "#000"); e.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = e; c.fillRect(x, y, W, W);
  c.restore();
}

function stadt(c: CanvasRenderingContext2D, x: number, y: number, o: number) {
  c.save(); c.globalAlpha = klemme(o);
  c.beginPath(); c.arc(x, y, 5.4, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.92)"; c.fill();
  c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fillStyle = "#12284a"; c.fill();
  c.restore();
}
