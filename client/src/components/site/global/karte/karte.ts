// ═══════════════════════════════════════════════════════════════════════════
// KARTENKERN: DIE KARTE AUF EINER LEINWAND (E-542, Kern, 01.12.2026)
//
// erstelleKarte(canvas, …) verbindet Daten, Bühne, Kamera und Zeichner. Sie
//   · misst die Leinwand und deckelt die Auflösung: höchstens DPR 2 und ≈ 4 Megapixel Fläche
//     (5K-Bildschirm: DPR ≈ 1,04 statt 2 — sonst 14,7 MP Canvas je Bild);
//   · misst neu, wenn sich Breite/Höhe WIRKLICH ändern (ResizeObserver, 100 ms entprellt — die Handy-Adressleiste
//     allein leert die Leinwand nicht) und wenn sich die Pixeldichte ändert (Zoom);
//   · zeichnet NUR, wenn sich etwas bewegt hat (setzeBild/setzeKamera markieren; in Ruhe steht das Bild still);
//   · baut sauber ab: Beobachter trennen, canvas.width = 0 (Safari gibt den Grafikspeicher sonst spät frei).
// Eine Uhr von außen (Zeitleiste) ruft je Bild setzeBild/setzeKamera und dann zeichneWennNoetig() — alles in
// EINEM Bild. Ohne Uhr zeichnet die Karte selbst im nächsten Bild (requestAnimationFrame).
// ═══════════════════════════════════════════════════════════════════════════
import type { KartenDaten } from "./daten";
import { buehneMessen, kameraSetzen, merc, neueKamera, projiziere, type Buehne, type BuehnenArt, type Einstellung, type Kamera, type LonLat } from "./projektion";
import { KARTEN_STIL, LEERES_BILD, zeichneKarte, type KartenBild, type KartenStil } from "./zeichnen";

/** Handy und Tablet hochkant: Text oben, Karte darunter. Dieselbe Abfrage steht in den Stilblättern der Überfahrt. */
export const UEBERFAHRT_HOCHKANT = "(max-width: 760px), (max-width: 1100px) and (max-aspect-ratio: 10/11)";

export interface KartenOptionen {
  daten: KartenDaten;
  /** Hochkant-Aufbau? Standard: matchMedia(UEBERFAHRT_HOCHKANT). */
  hochkant?: () => boolean;
  /** Eigene Lage der Ebene je Aufbau (sonst Prototyp V2). */
  buehnenArt?: (mobil: boolean) => Partial<BuehnenArt> | undefined;
  /** Nach jedem Vermessen (erstes Mal, neue Größe, neue Pixeldichte): hier Kamera-Einstellungen neu rechnen. */
  beimVermessen?: (karte: Karte) => void;
  /** Startbild (fehlende Felder: LEERES_BILD). */
  bild?: Partial<KartenBild>;
  stil?: Partial<KartenStil>;
  /** Höchstfläche der Leinwand in Pixeln (Standard 4.000.000). */
  flaechenDeckel?: number;
  /** Höchste Pixeldichte (Standard 2). */
  dprHoechstens?: number;
  /** Nach jedem Bild: eigene Striche obendrauf (E-542 Bau-3, Fäden der Unterseiten) — in CSS-Pixeln, auch wenn die Karte von selbst neu zeichnet. */
  danach?: (c: CanvasRenderingContext2D, karte: Karte) => void;
}

export interface Karte {
  readonly leinwand: HTMLCanvasElement;
  readonly daten: KartenDaten;
  readonly buehne: Buehne;
  readonly kamera: Kamera;
  /** Pixeldichte der Leinwand nach Deckel. */
  readonly dpr: number;
  readonly bild: Readonly<KartenBild>;
  readonly abgebaut: boolean;
  /** Teile des Bilds ändern — markiert nur, wenn sich wirklich etwas ändert (Vergleich je Feld mit ===). */
  setzeBild(teil: Partial<KartenBild>): void;
  /** Kamera auf eine Einstellung bei Neigung (Grad) setzen — sofort gültig für projiziere(). */
  setzeKamera(e: Einstellung, neigung: number): void;
  /** Kartenpunkt (Mercator) → Bildpunkt [x, y, w] in CSS-Pixeln der Leinwand; h = Höhe in Pixeln. */
  projiziere(mx: number, my: number, h?: number, aus?: number[]): number[];
  /** Wie projiziere, aber mit Länge/Breite. */
  projiziereOrt(o: LonLat, h?: number, aus?: number[]): number[];
  /** Neu zeichnen lassen (im nächsten Bild, wenn niemand vorher zeichnet). */
  markiere(): void;
  /** Zeichnet jetzt, wenn etwas markiert ist. true = gezeichnet. */
  zeichneWennNoetig(): boolean;
  vermessen(): void;
  abbauen(): void;
}

/** Pixeldichte mit Deckel: höchstens `hoechstens` und höchstens `deckel` Pixel Fläche, nie unter 1. */
export function gedeckelteDpr(geraet: number, vw: number, vh: number, hoechstens = 2, deckel = 4e6): number {
  return Math.max(1, Math.min(geraet || 1, hoechstens, Math.sqrt(deckel / Math.max(1, vw * vh))));
}

export function erstelleKarte(leinwand: HTMLCanvasElement, o: KartenOptionen): Karte {
  const ctx = leinwand.getContext("2d");
  if (!ctx) throw new Error("Karte: kein 2D-Canvas");
  const stil: KartenStil = { ...KARTEN_STIL, ...o.stil };
  const bild: KartenBild = { ...LEERES_BILD, ...o.bild };
  const kamera = neueKamera();
  const hochkant = o.hochkant ?? (() => typeof matchMedia === "function" && matchMedia(UEBERFAHRT_HOCHKANT).matches);
  let buehne: Buehne = buehneMessen(1, 1, false);
  let dpr = 1, gemessenB = -1, gemessenH = -1;
  let einstellung: Einstellung | null = null, neigung = 0;
  let schmutz = true, abgebaut = false, raf = 0, zeitgeber: ReturnType<typeof setTimeout> | undefined;
  let dprAbfrage: MediaQueryList | null = null;

  const markiere = () => {
    schmutz = true;
    if (!raf && !abgebaut && typeof requestAnimationFrame === "function") raf = requestAnimationFrame(() => { raf = 0; api.zeichneWennNoetig(); });
  };
  const dprGeaendert = () => { api.vermessen(); api.zeichneWennNoetig(); };
  const dprBeobachten = () => {
    dprAbfrage?.removeEventListener("change", dprGeaendert);
    dprAbfrage = typeof matchMedia === "function" ? matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`) : null;
    dprAbfrage?.addEventListener("change", dprGeaendert);
  };

  const api: Karte = {
    leinwand,
    daten: o.daten,
    get buehne() { return buehne; },
    kamera,
    get dpr() { return dpr; },
    get bild() { return bild; },
    get abgebaut() { return abgebaut; },
    setzeBild(teil) {
      let neu = false;
      for (const k of Object.keys(teil) as (keyof KartenBild)[]) {
        if (teil[k] !== undefined && bild[k] !== teil[k]) { (bild as unknown as Record<string, unknown>)[k] = teil[k]; neu = true; }
      }
      if (neu) markiere();
    },
    setzeKamera(e, n) {
      if (einstellung && n === neigung && e.x === einstellung.x && e.y === einstellung.y && e.fx === einstellung.fx && e.fy === einstellung.fy && e.ppg === einstellung.ppg) return;
      einstellung = { ...e }; neigung = n;
      kameraSetzen(buehne, kamera, einstellung, neigung);
      markiere();
    },
    projiziere(mx, my, h = 0, aus = [0, 0, 1]) { return projiziere(buehne, kamera, mx, my, h, aus); },
    projiziereOrt(ort, h = 0, aus = [0, 0, 1]) { const m = merc(ort); return projiziere(buehne, kamera, m[0], m[1], h, aus); },
    markiere,
    zeichneWennNoetig() {
      if (!schmutz || abgebaut) return false;
      schmutz = false;
      zeichneKarte(ctx, buehne, kamera, o.daten, bild, dpr, stil);
      o.danach?.(ctx, api);
      return true;
    },
    vermessen() {
      if (abgebaut) return;
      const vw = Math.max(1, leinwand.clientWidth), vh = Math.max(1, leinwand.clientHeight);
      const mobil = hochkant();
      dpr = gedeckelteDpr(typeof window !== "undefined" ? window.devicePixelRatio : 1, vw, vh, o.dprHoechstens ?? 2, o.flaechenDeckel ?? 4e6);
      const bw = Math.round(vw * dpr), bh = Math.round(vh * dpr);
      if (leinwand.width !== bw) leinwand.width = bw;
      if (leinwand.height !== bh) leinwand.height = bh;
      gemessenB = leinwand.clientWidth; gemessenH = leinwand.clientHeight;
      buehne = buehneMessen(vw, vh, mobil, o.buehnenArt?.(mobil));
      o.beimVermessen?.(api);
      if (einstellung) kameraSetzen(buehne, kamera, einstellung, neigung);
      dprBeobachten();
      markiere();
    },
    abbauen() {
      if (abgebaut) return;
      abgebaut = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(zeitgeber);
      beobachter?.disconnect();
      leinwand.removeEventListener("contextrestored", markiere);
      dprAbfrage?.removeEventListener("change", dprGeaendert);
      dprAbfrage = null;
      leinwand.width = 0; leinwand.height = 0;
    },
  };

  // Neu messen nur bei echter Größenänderung — entprellt.
  const beobachter = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
    if (abgebaut || (leinwand.clientWidth === gemessenB && leinwand.clientHeight === gemessenH)) return;
    clearTimeout(zeitgeber);
    zeitgeber = setTimeout(() => { if (!abgebaut) { api.vermessen(); api.zeichneWennNoetig(); } }, 100);
  });
  api.vermessen();
  beobachter?.observe(leinwand);
  // Startet der Grafikprozess des Browsers neu, gibt er die Leinwand leer zurück — ohne neues Zeichnen blieb die Karte weg (E-542 Nachtrag 1).
  leinwand.addEventListener("contextrestored", markiere);
  // Gradzahlen und Ortsnamen mit der echten Schrift: einmal laden, dann neu zeichnen.
  try {
    document.fonts?.load(`400 10px ${stil.schrift}`).then(() => { if (!abgebaut) markiere(); }, () => {});
  } catch { /* ohne FontFaceSet zeichnet die Karte mit der Ersatzschrift */ }
  return api;
}
