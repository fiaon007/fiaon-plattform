// ═══════════════════════════════════════════════════════════════════════════
// KARTENKERN: RUHIGE ZONEN UNTER DEM TEXT (E-542, Hero, 02.12.2026)
//
// Ausfall: Hinter „Ihre Firma in den USA.“ und der Unterzeile liefen blasse Küstenlinien (im Prototyp auch) — die Zeilen
// standen nicht ruhig. Die Maske der Leinwand kann das nicht allein: Sie kennt nur ganze Spalten, und Wyoming liegt dicht
// rechts neben dem Text. Lösung: Der Hero misst seine Textblöcke (Überschrift, Unterzeile, Knöpfe) und gibt sie als Zonen
// hierher. In jeder Zone ist die Grundkarte (Netz, Land, Küsten, Grenzen) GANZ weg, zum Rand hin kommt sie weich zurück.
// Was die Geschichte erzählt — Staaten, Zuflüsse, Bodenspur —, zeichnet die Karte danach, also nie unter dem Nebel.
//
// Billig je Bild: Der Nebel ist ein kleines Bild (ein Sechstel der Größe, einmal je Vermessen gerechnet), das der Zeichner
// mit „destination-out“ weich hochskaliert über die Karte legt.
// ═══════════════════════════════════════════════════════════════════════════
import { weich } from "./projektion";
import type { Rechteck } from "./zeichnen";

/** Ein fertiger Nebel: kleines Bild (Alpha = wie viel Karte verschwindet) und seine Lage in CSS-Pixeln. */
export interface NebelBild { bild: CanvasImageSource; x: number; y: number; b: number; h: number }

/** Eine ruhige Zone; `randX` = weicher Rand zur Seite (sonst wie nach oben und unten). */
export interface NebelZone extends Rechteck { randX?: number }

/** Weicher Rand um jede Zone in Pixeln. */
export const NEBEL_RAND = 104;
const SCHRITT = 6;

/** Wie viel Karte verschwindet am Punkt (x, y)? 1 = ganz (in einer Zone), 0 = nichts (weiter weg als der Rand). */
export function nebelDeckung(zonen: readonly NebelZone[], x: number, y: number, rand = NEBEL_RAND): number {
  let rest = 1;
  for (const z of zonen) {
    const dx = Math.max(z.x0 - x, 0, x - z.x1), dy = Math.max(z.y0 - y, 0, y - z.y1);
    rest *= 1 - weich(1 - Math.hypot(dx / (z.randX ?? rand), dy / rand));
    if (rest <= 0) return 1;
  }
  return 1 - rest;
}

/** Baut das Nebel-Bild für die Zonen (null ohne Zonen oder ohne Browser). */
export function nebelBauen(zonen: readonly NebelZone[], vw: number, vh: number, rand = NEBEL_RAND): NebelBild | null {
  if (!zonen.length || typeof document === "undefined") return null;
  const x0 = Math.max(0, Math.min(...zonen.map((z) => z.x0 - (z.randX ?? rand)))), y0 = Math.max(0, Math.min(...zonen.map((z) => z.y0)) - rand);
  const x1 = Math.min(vw, Math.max(...zonen.map((z) => z.x1 + (z.randX ?? rand)))), y1 = Math.min(vh, Math.max(...zonen.map((z) => z.y1)) + rand);
  const w = Math.ceil((x1 - x0) / SCHRITT) + 1, h = Math.ceil((y1 - y0) / SCHRITT) + 1;
  if (w < 2 || h < 2) return null;
  const bild = document.createElement("canvas");
  bild.width = w; bild.height = h;
  const c = bild.getContext("2d");
  if (!c) return null;
  const d = c.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    d.data[(j * w + i) * 4 + 3] = Math.round(255 * nebelDeckung(zonen, x0 + (i + 0.5) * SCHRITT, y0 + (j + 0.5) * SCHRITT, rand));
  }
  c.putImageData(d, 0, 0);
  return { bild, x: x0, y: y0, b: w * SCHRITT, h: h * SCHRITT };
}
