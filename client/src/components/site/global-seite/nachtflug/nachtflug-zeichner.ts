// ═══════════════════════════════════════════════════════════════════════════
// DER ZEICHNER DES NACHTFLUGS (E-699, 01.01.2027)
//
// Zwei Leinwände übereinander:
//   Boden   Land, Küsten, Grenzen und die Lichter. Wird beim Aufbau einmal gezeichnet; danach kommen nur noch Lichter dazu, wenn die Welle
//           der Landung sie erreicht. Es gibt kein Löschen und kein Neuzeichnen: billig auch am Telefon.
//   Luft    Flugbahn, Spitze und der Ring bei der Landung. Wird je Bild neu gezeichnet, steht danach still.
// Gezeichnet wird nur, solange sich der Fortschritt ändert (Nachtflug.tsx). Projektion und Kartendaten sind die der Startseite.
// ═══════════════════════════════════════════════════════════════════════════
import { ladeKartendaten, type KartenDaten, type Stueck } from "@/components/site/global/karte/daten";
import { bogenPunkte, buehneMessen, grosskreis, kameraSetzen, klemme, lerp, merc, mercY, neueKamera, projiziere, totale, weich, RAD, type Buehne, type Kamera } from "@/components/site/global/karte/projektion";
import { lichterRechnen, type Licht } from "./lichter";
import type { NachtPlan } from "./ziele";

export interface Ort { x: number; y: number }
export interface Nachtbild {
  /** Zeichnet den Stand beim Fortschritt p (0 = Abflug, 1 = alles an). p wächst nur. */
  zeichne(p: number): void;
  /** Bildpunkte von Start und Ziel (für die zwei Ortsnamen). */
  von: Ort; nach: Ort;
}

/** Ab diesem Anteil ist gelandet; danach gehen die Lichter an. */
export const LANDUNG = 0.56;
/** Höchstens so viele Bildpunkte je Leinwand: scharf genug für Haarlinien, leicht genug für alte Telefone. */
const PUNKTE_MAX = 3_400_000;

const warm = (t: number): string => (t < 0.62 ? "255,219,166" : t < 0.86 ? "255,241,219" : "206,226,255");

function hofBild(farbe: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (!g) return c;
  const v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.addColorStop(0, `rgba(${farbe},.85)`);
  v.addColorStop(0.16, `rgba(${farbe},.38)`);
  v.addColorStop(0.42, `rgba(${farbe},.1)`);
  v.addColorStop(1, `rgba(${farbe},0)`);
  g.fillStyle = v;
  g.fillRect(0, 0, 64, 64);
  return c;
}

/** Passt eine Leinwand an die Bühne an und gibt ihren Stift im Maß der Seite zurück. */
function leinwand(c: HTMLCanvasElement, vw: number, vh: number): CanvasRenderingContext2D | null {
  const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(PUNKTE_MAX / (vw * vh)));
  c.width = Math.round(vw * dpr);
  c.height = Math.round(vh * dpr);
  const g = c.getContext("2d");
  g?.setTransform(dpr, 0, 0, dpr, 0, 0);
  return g;
}

/** Zieht Linienstücke durch die Projektion in den aktuellen Pfad; was ganz außerhalb liegt, fällt weg. */
function ziehe(g: CanvasRenderingContext2D, b: Buehne, k: Kamera, liste: readonly Stueck[], schliessen: boolean): void {
  const q = [0, 0, 1];
  for (const s of liste) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [mx, my] of [[s.b[0], s.b[1]], [s.b[2], s.b[1]], [s.b[0], s.b[3]], [s.b[2], s.b[3]]]) {
      projiziere(b, k, mx, my, 0, q);
      if (q[0] < x0) x0 = q[0];
      if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1];
      if (q[1] > y1) y1 = q[1];
    }
    if (x1 < -20 || y1 < -20 || x0 > b.vw + 20 || y0 > b.vh + 20) continue;
    for (let i = 0; i < s.p.length; i += 2) {
      projiziere(b, k, s.p[i], s.p[i + 1], 0, q);
      if (i === 0) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]);
    }
    if (schliessen) g.closePath();
  }
}

function boden(g: CanvasRenderingContext2D, b: Buehne, k: Kamera, d: KartenDaten): void {
  g.lineJoin = "round";
  g.lineCap = "round";
  // Gradnetz, kaum zu sehen: Es gibt der See eine Tiefe.
  const q = [0, 0, 1];
  g.beginPath();
  for (let lon = -140; lon <= 30; lon += 10) for (let i = 0; i <= 14; i++) { projiziere(b, k, lon, mercY(12 + i * 4.7), 0, q); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
  for (let lat = 20; lat <= 70; lat += 10) for (let i = 0; i <= 17; i++) { projiziere(b, k, -140 + i * 10, mercY(lat), 0, q); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
  g.lineWidth = 1;
  g.strokeStyle = "rgba(146,184,242,.05)";
  g.stroke();
  // Land: eine Spur heller als die See, zur Küste hin gefasst.
  g.beginPath();
  ziehe(g, b, k, d.land, true);
  g.fillStyle = "rgba(112,152,220,.1)";
  g.fill();
  g.beginPath();
  ziehe(g, b, k, d.kueste, false);
  g.lineWidth = 6;
  g.strokeStyle = "rgba(92,148,236,.05)";
  g.stroke();
  g.lineWidth = 0.9;
  g.strokeStyle = "rgba(158,194,248,.36)";
  g.stroke();
  g.beginPath();
  ziehe(g, b, k, d.grenzen, false);
  g.lineWidth = 0.7;
  g.strokeStyle = "rgba(150,186,240,.2)";
  g.stroke();
  g.beginPath();
  ziehe(g, b, k, d.netz, false);
  g.lineWidth = 0.6;
  g.strokeStyle = "rgba(150,186,240,.13)";
  g.stroke();
}

/** Die Karte endet bei 140° West, 34° Ost, 10° und 80° Nord. Dort läuft sie weich ins Dunkel, statt abzubrechen. */
function raender(g: CanvasRenderingContext2D, b: Buehne, k: Kamera): void {
  const q = [0, 0, 1];
  const feld = (x0: number, x1: number, y0: number, y1: number, a: number) => {
    g.beginPath();
    [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([x, y], i) => { projiziere(b, k, x, y, 0, q); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
    g.closePath();
    g.fillStyle = `rgba(0,0,0,${a})`;
    g.fill();
  };
  g.save();
  g.globalCompositeOperation = "destination-out";
  const S = 22, oben = mercY(81), unten = mercY(9);
  for (let i = 0; i < S; i++) {
    const t = i / (S - 1), a = 0.05 + 0.32 * t;
    feld(lerp(13, 32.5, t), 60, oben, unten, a);
    feld(-170, lerp(-124, -139, t), oben, unten, a);
    feld(-170, 60, mercY(lerp(33, 11.5, t)), unten, a);
    feld(-170, 60, oben, mercY(lerp(64, 78, t)), a);
  }
  g.restore();
}

interface Punkt { x: number; y: number; r: number; hof: number; hell: number; ton: number; ab: number }

function setze(l: readonly Licht[], b: Buehne, k: Kamera, ab: (l: Licht) => number): Punkt[] {
  const q = [0, 0, 1], aus: Punkt[] = [];
  for (const p of l) {
    projiziere(b, k, p.x, p.y, 0, q);
    if (q[0] < -24 || q[1] < -24 || q[0] > b.vw + 24 || q[1] > b.vh + 24) continue;
    const f = Math.min(1.9, Math.max(0.62, Math.sqrt(k.z / q[2] / 9.4)));
    aus.push({ x: q[0], y: q[1], r: p.r * f, hof: p.hof * f, hell: p.hell, ton: p.ton, ab: ab(p) });
  }
  return aus;
}

export async function nachtbild(bodenC: HTMLCanvasElement, luftC: HTMLCanvasElement, vw: number, vh: number, plan: NachtPlan): Promise<Nachtbild | null> {
  const d = await ladeKartendaten();
  const g = leinwand(bodenC, vw, vh), l = leinwand(luftC, vw, vh);
  if (!g || !l) return null;
  const mobil = vw < 761;
  const b = buehneMessen(vw, vh, mobil, { perspektive: mobil ? 900 : 1400, fluchtY: mobil ? 0.02 : 0.06, skala: 1 });
  const k = neueKamera();
  const A = merc(plan.nach), B = merc(plan.von);
  const neigung = mobil ? 30 : 34;
  // Zwei Küsten, dazwischen das Meer: Ziel links, Start rechts. Je weiter das Ziel im Westen liegt, desto näher rückt es an den Rand.
  const britannien = plan.ufer === "britannien";
  const west = klemme((-74 - plan.nach[0]) / 50);
  const links = vw * (britannien ? 0.38 : mobil ? lerp(0.2, 0.1, west) : lerp(0.235, 0.12, west)), rechts = vw * (britannien ? 0.63 : mobil ? 0.9 : 0.8);
  const e = totale(b, A, B, links, rechts, 0, neigung, { x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2 });
  // totale() passt die Breite an; die Höhe stellt sich am Ziel ein.
  const hoehe = vh * (mobil ? 0.33 : 0.43), q = [0, 0, 1];
  for (let i = 0; i < 5; i++) {
    kameraSetzen(b, k, e, neigung);
    projiziere(b, k, A[0], A[1], 0, q);
    const dy = hoehe - q[1];
    projiziere(b, k, B[0], B[1], 0, q);
    const a = q[0];
    projiziere(b, k, A[0], A[1], 0, q);
    e.fy += dy;
    e.ppg *= (rechts - links) / Math.max(40, a - q[0]);
    e.fx += (links + rechts) / 2 - (a + q[0]) / 2;
  }
  kameraSetzen(b, k, e, neigung);

  const { alteWelt, neueWelt } = lichterRechnen(d);
  const warmHof = hofBild("255,210,150"), kuehlHof = hofBild("170,208,255");
  const abstand = (p: Licht) => Math.hypot(p.x - A[0], (p.y - A[1]) * 1.05);
  const briten = (p: Licht) => p.x < 1.9 && p.y < mercY(49.9) && p.x > -11;
  const ziel = britannien ? alteWelt.filter(briten) : neueWelt;
  const rest = britannien ? [...alteWelt.filter((p) => !briten(p)), ...neueWelt] : alteWelt;
  const weite = britannien ? 9 : 62;
  const fern = setze(rest, b, k, () => 0);
  const nah = setze(ziel, b, k, (p) => abstand(p) + p.streu * weite * 0.14).sort((x, y) => x.ab - y.ab);

  const malen = (p: Punkt, anteil: number) => {
    g.globalAlpha = Math.min(1, p.hell * anteil);
    g.fillStyle = `rgb(${warm(p.ton)})`;
    if (p.r < 0.95) g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.2832); g.fill(); }
    if (p.hof) { g.globalAlpha = Math.min(1, p.hell * anteil * 0.72); g.drawImage(warmHof, p.x - p.hof, p.y - p.hof, p.hof * 2, p.hof * 2); }
  };
  boden(g, b, k, d);
  g.globalCompositeOperation = "lighter";
  for (const p of fern) malen(p, 0.95);
  for (const p of nah) malen(p, 0.2);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  raender(g, b, k);
  g.globalCompositeOperation = "lighter";

  // Die Flugbahn: derselbe Großkreis wie im Kopf der Seite.
  const bahn = grosskreis(plan.von, plan.nach, 180);
  const hoch = Math.max(0.5, Math.min(mobil ? 11 : 9, bahn.len * 0.11));
  const linie: number[] = [];
  const zeiger = [0, 0, 0], STUFEN = 3, versatz = weite * 0.045;

  const punktVon = [0, 0, 1], punktNach = [0, 0, 1];
  projiziere(b, k, B[0], B[1], 0, punktVon);
  projiziere(b, k, A[0], A[1], 0, punktNach);

  return {
    von: { x: punktVon[0], y: punktVon[1] }, nach: { x: punktNach[0], y: punktNach[1] },
    zeichne(p) {
      const flug = weich(p / LANDUNG), nachher = klemme((p - LANDUNG) / (1 - LANDUNG));
      // Boden: Die Welle geht vom Landepunkt aus über das Land; jedes Licht kommt in drei Stufen.
      const R = nachher >= 1 ? Infinity : (weite * 1.2 + versatz * STUFEN) * (1 - Math.pow(1 - nachher, 1.7));
      if (nachher > 0) {
        for (let s = 0; s < STUFEN; s++) {
          while (zeiger[s] < nah.length && nah[zeiger[s]].ab + s * versatz <= R) malen(nah[zeiger[s]++], 0.76 / STUFEN);
        }
        g.globalAlpha = 1;
      }
      // Luft
      l.clearRect(0, 0, vw, vh);
      const [kx, ky] = bogenPunkte(b, k, bahn, flug, hoch, linie);
      const n = linie.length / 2;
      l.lineCap = "round";
      l.lineJoin = "round";
      // Ein Strich, zur Spitze hin heller; nach der Landung bleibt er ruhig stehen.
      if (n > 1 && flug > 0.002) {
        l.beginPath();
        l.moveTo(linie[0], linie[1]);
        for (let j = 1; j < n; j++) l.lineTo(linie[j * 2], linie[j * 2 + 1]);
        for (const [breit, staerke] of [[6, 0.1], [1.35, 1]] as const) {
          const v = l.createLinearGradient(linie[0], linie[1], kx, ky);
          for (const t of [0, 0.35, 0.7, 1]) v.addColorStop(t, `rgba(190,219,255,${(lerp(0.12 + 0.84 * t * t, 0.56, nachher) * staerke).toFixed(3)})`);
          l.lineWidth = breit;
          l.strokeStyle = v;
          l.stroke();
        }
      }
      // Start
      l.fillStyle = "rgba(226,238,255,.95)";
      l.beginPath();
      l.arc(punktVon[0], punktVon[1], 2.4, 0, 6.2832);
      l.fill();
      // Spitze: weich verlöschend, sobald sie gelandet ist.
      const spitze = 1 - klemme(nachher * 2.4);
      if (flug > 0.004) {
        const h = 26;
        if (spitze > 0) { l.globalAlpha = spitze; l.drawImage(kuehlHof, kx - h, ky - h, h * 2, h * 2); l.globalAlpha = 1; }
        l.beginPath();
        l.arc(kx, ky, 2.6, 0, 6.2832);
        l.fillStyle = "#fff";
        l.fill();
      }
      // Landung: ein Ring auf dem Boden, flach wie die Karte.
      if (nachher > 0) {
        const c = Math.cos(neigung * RAD) * 0.92;
        for (const [ab, r1] of [[0, 78], [0.1, 46]] as const) {
          const t = klemme((nachher - ab) / 0.5);
          if (t <= 0 || t >= 1) continue;
          const f = 1 - Math.pow(1 - t, 3);
          l.beginPath();
          l.ellipse(punktNach[0], punktNach[1], r1 * f, r1 * f * c, 0, 0, 6.2832);
          l.lineWidth = 1.2;
          l.strokeStyle = `rgba(200,225,255,${(0.7 * (1 - t)).toFixed(3)})`;
          l.stroke();
        }
        l.beginPath();
        l.ellipse(punktNach[0], punktNach[1], 10, 10 * c, 0, 0, 6.2832);
        l.lineWidth = 1;
        l.strokeStyle = `rgba(214,232,255,${(0.75 * klemme(nachher * 3)).toFixed(3)})`;
        l.stroke();
      }
    },
  };
}
