// ═══════════════════════════════════════════════════════════════════════════
// DER GESTOCHENE RAND DER URKUNDE (E-698 Teil 2, 01.01.2027)
//
// Urkunden und Wertpapiere tragen einen Rand aus verwobenen Wellenlinien, wie ihn eine Graviermaschine zieht (Guilloche). Vorher standen hier
// zwei glatte Linien, und das Blatt sah aus wie eine Karte aus einer App. Jede Linie läuft einmal ohne Naht um das ganze Blatt: Die Zahl der
// Wellen geht im Umfang genau auf, auch um die Ecken. Die Rosette unter dem Siegel gehört dazu und sitzt genau auf dessen Mitte (gemessen,
// nicht geschätzt). Gezeichnet wird einmal je Größe auf eine eigene Leinwand, danach bewegt der Browser nur noch das fertige Bild (kein
// Neuzeichnen beim Aufrichten, Wenden oder Tippen).
// ═══════════════════════════════════════════════════════════════════════════
import { useLayoutEffect, useRef } from "react";

interface Mass { /** Mitte des Bandes vom Blattrand. */ mitte: number; /** Halbe Breite des Bandes. */ hub: number; radius: number; periode: number; linien: number }

/** Ort und Richtung nach außen auf einem Rechteck mit runden Ecken, s Bildpunkte ab der Ecke oben links, im Uhrzeigersinn. */
function umlauf(b: number, h: number, mitte: number, r: number) {
  const x0 = mitte, y0 = mitte, x1 = b - mitte, y1 = h - mitte, w = x1 - x0 - 2 * r, v = y1 - y0 - 2 * r, q = (Math.PI * r) / 2;
  const ecken = [[x1 - r, y0 + r, -Math.PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, Math.PI / 2], [x0 + r, y0 + r, Math.PI]];
  const stuecke = [w, q, v, q, w, q, v, q];
  return {
    lang: 2 * (w + v) + 4 * q,
    ort(s: number, ziel: number[]): number[] {
      let k = 0;
      while (k < 7 && s > stuecke[k]) s -= stuecke[k++];
      if (k % 2) {
        const [mx, my, a0] = ecken[(k - 1) / 2], a = a0 + s / r;
        ziel[2] = Math.cos(a); ziel[3] = Math.sin(a); ziel[0] = mx + r * ziel[2]; ziel[1] = my + r * ziel[3];
      } else if (k === 0) { ziel[0] = x0 + r + s; ziel[1] = y0; ziel[2] = 0; ziel[3] = -1; }
      else if (k === 2) { ziel[0] = x1; ziel[1] = y0 + r + s; ziel[2] = 1; ziel[3] = 0; }
      else if (k === 4) { ziel[0] = x1 - r - s; ziel[1] = y1; ziel[2] = 0; ziel[3] = 1; }
      else { ziel[0] = x0; ziel[1] = y1 - r - s; ziel[2] = -1; ziel[3] = 0; }
      return ziel;
    },
  };
}

/** Die Rosette: zwei Bänder aus Schleifen, r(θ) = R + A · sin(k·θ + Phase), dieselbe Zeichnung wie guillochePfad (urkunde-zeichnung.ts). */
function rosette(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const fein = r > 70 ? 1 : r > 40 ? 0.75 : 0.5; // kleine Blätter bekommen weniger Schleifen, sonst wird aus Linien eine Fläche
  g.lineWidth = 0.4; g.strokeStyle = "rgb(40 141 250 / .3)";
  for (const [R, A, k, n] of [[78, 13, 13, 11], [52, 7, 18, 8]]) {
    const schleifen = Math.max(4, Math.round(n * fein)), N = 24 * k;
    for (let j = 0; j < schleifen; j++) {
      g.beginPath();
      for (let i = 0; i <= N; i++) {
        const th = (2 * Math.PI * i) / N, ra = ((R + A * Math.sin(k * th + (2 * Math.PI * j) / schleifen)) * r) / 91;
        if (i) g.lineTo(x + ra * Math.cos(th), y + ra * Math.sin(th)); else g.moveTo(x + ra, y);
      }
      g.stroke();
    }
  }
}

function zeichne(c: HTMLCanvasElement, b: number, h: number, m: Mass, siegel: HTMLElement | null) {
  const g = c.getContext("2d");
  if (!g) return;
  const dichte = Math.min(3, Math.max(2, window.devicePixelRatio || 1)); // auch am einfachen Bildschirm doppelt: Das Blatt wird beim Wenden gekippt
  c.width = Math.round(b * dichte); c.height = Math.round(h * dichte);
  g.scale(dichte, dichte);
  if (siegel) rosette(g, siegel.offsetLeft + siegel.offsetWidth / 2, siegel.offsetTop + siegel.offsetHeight / 2, siegel.offsetWidth * 0.84);
  const bahn = umlauf(b, h, m.mitte, m.radius), wellen = Math.round(bahn.lang / m.periode), schritte = wellen * 18, p = [0, 0, 0, 0];
  g.lineWidth = 0.4; g.lineJoin = "round"; g.strokeStyle = "rgb(29 95 216 / .44)";
  for (let k = 0; k < m.linien; k++) {
    g.beginPath();
    for (let j = 0; j <= schritte; j++) {
      const u = j / schritte, w = m.hub * Math.sin(2 * Math.PI * (wellen * u + k / m.linien));
      bahn.ort((u * bahn.lang) % bahn.lang, p);
      if (j) g.lineTo(p[0] + p[2] * w, p[1] + p[3] * w); else g.moveTo(p[0] + p[2] * w, p[1] + p[3] * w);
    }
    g.stroke();
  }
  g.lineWidth = 0.6; g.strokeStyle = "rgb(40 141 250 / .36)";
  for (const a of [-1, 1]) {
    const e = m.mitte + a * (m.hub + 1.7);
    g.beginPath(); g.roundRect?.(e, e, b - 2 * e, h - 2 * e, Math.max(1, m.radius - a * (m.hub + 1.7))); g.stroke();
  }
}

export function UrkundenRand({ gross }: { gross: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current, blatt = c?.parentElement;
    if (!c || !blatt) return;
    let alt = "";
    const male = () => {
      const b = blatt.offsetWidth, h = blatt.offsetHeight, name = `${b}x${h}`;
      if (!b || !h || name === alt) return;
      alt = name;
      const mass = gross && b > 560 ? { mitte: 20, hub: 7, radius: 12, periode: 34, linien: 11 } : gross ? { mitte: 12, hub: 3.8, radius: 10, periode: 20, linien: 8 }
        : b < 300 ? { mitte: 9, hub: 2.8, radius: 6, periode: 15, linien: 6 } : { mitte: 13, hub: 4.6, radius: 8, periode: 26, linien: 9 };
      zeichne(c, b, h, mass, blatt.querySelector<HTMLElement>(":scope > .ue-u-siegel"));
    };
    male();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(male);
    ro?.observe(blatt);
    return () => ro?.disconnect();
  }, [gross]);
  return <canvas ref={ref} className="ue-u-rand" aria-hidden="true" />;
}
