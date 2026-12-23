// ═══════════════════════════════════════════════════════════════════════════
// STRICHE (E-617, 23.12.2026) — zeichnet eine Figur aus 240 Strichen und lässt sie in die nächste übergehen (figuren.ts)
//
// Jeder Strich hängt an einer Feder: Wechselt die Figur, laufen sie versetzt los und schwingen aus. Gerechnet wird nur, solange
// das Bild zu sehen ist (IntersectionObserver) und das Fenster vorn liegt. Bei „Bewegung reduzieren“ steht sofort das fertige
// Bild. Reiner Schmuck, deshalb aria-hidden — was gemeint ist, steht immer als Text daneben.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef } from "react";
import { ANZAHL, FIGUREN, type Figur, type Lage } from "@shared/fiaon-striche-figuren";

export const bewegungAus = () => typeof window === "undefined" || !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
type RGB = [number, number, number];
const HELL: { tinte: RGB; blau: RGB } = { tinte: [20, 33, 61], blau: [29, 78, 216] };
const DUNKEL: { tinte: RGB; blau: RGB } = { tinte: [226, 236, 255], blau: [104, 172, 255] };

export function Striche({ figur, dunkel = false, anteil = 0, groesse = 0.9, staerke = 1, zeiger = true, versatz = 0.45, className = "" }: {
  figur: Figur; dunkel?: boolean;
  /** Uhr: wie weit die Stunde gelaufen ist (0 = der Zeiger wandert ruhig weiter) */
  anteil?: number;
  /** Anteil der kürzeren Seite, den die Figur füllt */
  groesse?: number;
  /** Strichstärke, Vielfaches */
  staerke?: number;
  /** Striche weichen dem Mauszeiger aus (das Band wächst unter ihm) */
  zeiger?: boolean;
  /** Sekunden, über die sich der Aufbruch der Striche verteilt */
  versatz?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const soll = useRef({ figur, dunkel, anteil, groesse, staerke, zeiger, versatz });
  soll.current = { figur, dunkel, anteil, groesse, staerke, zeiger, versatz };
  const anstoss = useRef<() => void>(() => {});
  useEffect(() => { anstoss.current(); }, [figur, dunkel, anteil]);

  useEffect(() => {
    const c = ref.current, g = c?.getContext("2d"); if (!c || !g) return;
    const F = 6, ist = new Float32Array(ANZAHL * F), tempo = new Float32Array(ANZAHL * F), ziel = new Float32Array(ANZAHL * F);
    const l: Lage = { t: 2.6, anteil: soll.current.anteil, breit: 1, zx: null, zy: null };
    let b = 0, h = 0, einheit = 1, da = false, sichtbar = false, rahmen = 0, vorher = 0, seit = 0, jetztFigur: Figur = soll.current.figur, farbe = soll.current.dunkel ? 1 : 0;
    const ruhig = bewegungAus();
    const messen = () => {
      const r = c.getBoundingClientRect(); if (!r.width || !r.height) return;
      const d = Math.min(2, window.devicePixelRatio || 1); b = r.width; h = r.height; c.width = Math.round(b * d); c.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0);
      einheit = (Math.min(b, h) / 2) * (jetztFigur === "band" ? 1 : soll.current.groesse); l.breit = b / 2 / einheit; if (ruhig || !sichtbar) { rechnen(0, true); malen(); }
    };
    /** Neue Ziele holen, Federn einen Schritt weiter. `sofort` setzt alles ans Ziel. */
    const rechnen = (dt: number, sofort = false) => {
      const s = soll.current, f = FIGUREN[jetztFigur];
      for (let i = 0; i < ANZAHL; i++) {
        const o = i * F;
        if (sofort || seit >= ((i * 7919) % ANZAHL) / ANZAHL * s.versatz) { const z = f(i, l); for (let k = 0; k < F; k++) ziel[o + k] = z[k]; }
        if (sofort) { for (let k = 0; k < F; k++) { ist[o + k] = ziel[o + k]; tempo[o + k] = 0; } continue; }
        let zx = ziel[o], zy = ziel[o + 1], zw = ziel[o + 2];
        if (s.zeiger && l.zx !== null && l.zy !== null && jetztFigur !== "band") { const dx = ist[o] - l.zx, dy = ist[o + 1] - l.zy, q = dx * dx + dy * dy; if (q < 0.16) { const k = (1 - q / 0.16) ** 2, e = Math.sqrt(q) || 0.01; zx += (dx / e) * k * 0.13; zy += (dy / e) * k * 0.13; zw += k * 0.7; } }
        zw += Math.round((ist[o + 2] - zw) / Math.PI) * Math.PI; // ein Strich hat keine Richtung: immer der kürzeste Weg
        const steif = 46 + ((i * 31) % 34), daempf = 2 * Math.sqrt(steif) * 0.82;
        for (let k = 0; k < F; k++) { const z = k === 0 ? zx : k === 1 ? zy : k === 2 ? zw : ziel[o + k]; tempo[o + k] += ((z - ist[o + k]) * steif - tempo[o + k] * daempf) * dt; ist[o + k] += tempo[o + k] * dt; }
      }
    };
    const malen = () => {
      g.clearRect(0, 0, b, h); g.lineCap = "round"; const st = soll.current.staerke, mx = b / 2, my = h / 2; const misch = (k: number, blau: number) => { const t = HELL.tinte[k] + (DUNKEL.tinte[k] - HELL.tinte[k]) * farbe, u = HELL.blau[k] + (DUNKEL.blau[k] - HELL.blau[k]) * farbe; return Math.round(t + (u - t) * blau); };
      const dick = Math.max(1.05, Math.min(2.3, einheit / 118)) * st;
      for (let i = 0; i < ANZAHL; i++) {
        const o = i * F, a = Math.max(0, Math.min(1, ist[o + 4])); if (a < 0.015) continue;
        const bl = Math.max(0, Math.min(1, ist[o + 5])), x = mx + ist[o] * einheit, y = my + ist[o + 1] * einheit, hl = Math.max(0, ist[o + 3]) * einheit / 2, dx = Math.cos(ist[o + 2]) * hl, dy = Math.sin(ist[o + 2]) * hl;
        g.strokeStyle = `rgba(${misch(0, bl)},${misch(1, bl)},${misch(2, bl)},${a.toFixed(3)})`; g.lineWidth = dick * (0.62 + 0.38 * a); g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x + dx + 0.01, y + dy); g.stroke();
      }
    };
    const lauf = (n: number) => {
      rahmen = 0; if (!sichtbar || document.hidden) { vorher = 0; return; }
      const dt = vorher ? Math.min(0.034, (n - vorher) / 1000) : 0.016; vorher = n; l.t += dt; seit += dt;
      const s = soll.current; l.anteil += (s.anteil - l.anteil) * Math.min(1, dt * 2.6); if (l.anteil < 0.002 && s.anteil === 0) l.anteil = 0; farbe += ((s.dunkel ? 1 : 0) - farbe) * Math.min(1, dt * 6);
      rechnen(dt); malen(); rahmen = requestAnimationFrame(lauf);
    };
    const los = () => { if (!rahmen && sichtbar && !ruhig) rahmen = requestAnimationFrame(lauf); };
    anstoss.current = () => {
      const s = soll.current; if (s.figur !== jetztFigur) { jetztFigur = s.figur; seit = 0; l.t = 0.6; }
      if (ruhig) { l.anteil = s.anteil; farbe = s.dunkel ? 1 : 0; l.t = 3.4; rechnen(0, true); malen(); } else los();
    };
    const ro = new ResizeObserver(messen); ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      sichtbar = e.isIntersecting;
      if (sichtbar && !da) { // erster Blick: Die Striche kommen aus einem Punkt bzw. wachsen aus der Linie.
        da = true; if (!ruhig) { rechnen(0, true); for (let i = 0; i < ANZAHL; i++) { const o = i * F; if (jetztFigur === "band") ist[o + 1] = 0.92; else { ist[o] *= 0.12; ist[o + 1] *= 0.12; ist[o + 2] += 1.4; } ist[o + 3] = 0; ist[o + 4] = 0; } seit = 0; }
      }
      los();
    }, { rootMargin: "60px" }); io.observe(c);
    const wo = (e: PointerEvent) => { if (e.pointerType === "touch") return; const r = c.getBoundingClientRect(); l.zx = (e.clientX - r.left - r.width / 2) / einheit; l.zy = (e.clientY - r.top - r.height / 2) / einheit; };
    const weg = () => { l.zx = null; l.zy = null; };
    const flaeche = (c.closest("[data-striche]") as HTMLElement | null) ?? c; flaeche.addEventListener("pointermove", wo); flaeche.addEventListener("pointerleave", weg);
    document.addEventListener("visibilitychange", los); messen();
    return () => { cancelAnimationFrame(rahmen); ro.disconnect(); io.disconnect(); flaeche.removeEventListener("pointermove", wo); flaeche.removeEventListener("pointerleave", weg); document.removeEventListener("visibilitychange", los); anstoss.current = () => {}; };
  }, []);
  return <canvas ref={ref} className={`gs-striche ${className}`} aria-hidden="true" />;
}
