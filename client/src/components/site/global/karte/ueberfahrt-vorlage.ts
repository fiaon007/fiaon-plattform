// ═══════════════════════════════════════════════════════════════════════════
// KARTENKERN: DIE VORLAGE „ÜBERFAHRT“ (E-542, Kern, 01.12.2026)
//
// Die Kamerafahrt des Prototyps V2 als fertige Vorlage — für den Startseiten-Hero (und jede Unterseite, die dieselbe
// Reise erzählt):
//   K1  Frankfurt · München · Zürich (nah, Neigung 56°)
//   K2  die Totale — so eingepasst, dass Delaware und München genau in den freien Bühnenteil rechts vom Text passen
//   K3  Delaware — die Urkunde schwebt über dem Landepunkt, immer mit Abstand zum Text
// Dazu die drei Zuflüsse (Frankfurt, München, Zürich → Treffpunkt), die Großkreise zu den drei Staaten, die
// Bogenhöhe, die Lage des Worts „Atlantik“ und die Sperrzonen der Gradzahlen. Alles aus den Maßen gerechnet, die
// der Hero misst (Textblock, Kopfleiste) — keine Zahl hängt an einer festen Bildschirmgröße.
// ═══════════════════════════════════════════════════════════════════════════
import { KARTEN_STAATEN, type KartenStaat } from "./daten";
import { ORTE } from "./orte";
import { grosskreis, merc, mercY, projiziere, totale, zufluss, type Buehne, type Einstellung, type Kamera, type Punkt, type Weg } from "./projektion";
import type { Rechteck } from "./zeichnen";

/** Landepunkt je Staat (Prototyp): Delaware = Dover, Florida und Wyoming = Mitte des Staats. */
export const UEBERFAHRT_LANDEPUNKT: Readonly<Record<KartenStaat, readonly [number, number]>> = {
  delaware: ORTE.dover, florida: ORTE.florida, wyoming: ORTE.wyoming,
};
/** Landepunkte in Mercator. */
export const UEBERFAHRT_ZIELE: Readonly<Record<KartenStaat, Punkt>> = {
  delaware: merc(ORTE.dover), florida: merc(ORTE.florida), wyoming: merc(ORTE.wyoming),
};
export const UEBERFAHRT_TREFF: Punkt = merc(ORTE.treff);
/** Die Flugbahnen: Großkreis vom Treffpunkt zu jedem Staat (220 Stücke). */
export const UEBERFAHRT_WEGE: Readonly<Record<KartenStaat, Weg>> = Object.fromEntries(
  KARTEN_STAATEN.map((s) => [s, grosskreis(ORTE.treff, UEBERFAHRT_LANDEPUNKT[s], 220)]),
) as Record<KartenStaat, Weg>;
/** Die drei Zuflüsse — Frankfurt, München, Zürich — gewölbt zum Treffpunkt. */
export const UEBERFAHRT_ZUFLUESSE: readonly Weg[] = [
  zufluss(ORTE.frankfurt, ORTE.treff, -0.22, 26),
  zufluss(ORTE.muenchen, ORTE.treff, 0.2, 26),
  zufluss(ORTE.zuerich, ORTE.treff, -0.2, 26),
];
/** Höhe des Bogens über der Karte (Karteneinheiten, mal sin(π·t)). */
export const UEBERFAHRT_BOGENHOEHE = 9;
/** Neigung der Ebene in Grad: Start (K1), Totale (K2), Ziel (K3). */
export const UEBERFAHRT_NEIGUNG = { start: 56, totale: 40, ziel: 48 } as const;

/** Was der Hero misst — alles relativ zur Bühne (linke obere Ecke = 0, 0), in CSS-Pixeln. */
export interface UeberfahrtMasse {
  /** Rechte Kante des Textblocks. */
  textRechts: number;
  /** Unterkante des Textblocks. */
  textUnten: number;
  /** Höhe der Kopfleiste (Prototyp 54, live 50 — aus dem DOM lesen). */
  kopf?: number;
  /** Breite des Randvermerks „Frankfurt · München · Zürich ↗“ (gemessen; sonst 190). */
  randvermerkBreite?: number;
}

export interface UrkundenLage {
  /** Breite, Höhe, Seitenverhältnis der Urkunde. */
  breite: number; hoehe: number; verhaeltnis: number;
  /** So hoch schwebt die Urkunde über dem Landepunkt. */
  hoch: number;
  /** Seitlicher Versatz gegen den Landepunkt (am Rechner, damit Randvermerk und Anflug frei bleiben). */
  versatz: number;
  /** Landepunkt im Bild (Anker der Urkunde: unten Mitte = x, y − hoch). */
  x: number; y: number;
  /** Rahmen der Urkunde im Bild. */
  links: number; rechts: number; oben: number; unten: number;
  /** Schmale Urkunde (unter 390 px): Kopfzeile ohne „Limited Liability Company“ (macht das Stilblatt selbst). */
  schmal: boolean;
}

export interface UeberfahrtLage {
  K1: Einstellung;
  K2: Einstellung;
  K3: Einstellung;
  urkunde: UrkundenLage;
  /** Abstand der Namen rechts vom Punkt (CSS --dx) für Delaware und Florida. */
  namenAbstand: { delaware: number; florida: number };
  /** Gemessener Textblock (für Sperrzonen). */
  textRechts: number; textUnten: number;
  randvermerkBreite: number;
}

/** Die drei Kamera-Einstellungen und die Lage der Urkunde — wie vermessen() im Prototyp V2. */
export function ueberfahrtLage(b: Buehne, m: UeberfahrtMasse): UeberfahrtLage {
  const { vw, vh, mobil } = b;
  const textR = m.textRechts, textB = m.textUnten, kopf = m.kopf ?? 54;
  const schmalesHandy = vw < 761 && vh < 740;
  const uw = mobil ? Math.min(vw < 761 ? (schmalesHandy ? 200 : 236) : 360, vw * 0.62) : Math.max(300, Math.min(440, vw * 0.29));
  const uAsp = mobil && vw < 761 ? 1.85 : 1.5, uh = uw / uAsp, uHoch = mobil ? (vw < 761 ? 72 : 110) : 150;
  let fx3: number, fy3: number;
  if (mobil) {
    fx3 = vw * 0.6;
    fy3 = Math.min(Math.max(textB + 24 + uh + uHoch, vh * 0.8), vh - 40);
  } else {
    fx3 = Math.max(textR + 44 + uw / 2, Math.min(vw - 48 - uw / 2, vw * 0.735));
    fy3 = Math.min(Math.max(vh * 0.75, kopf + 44 + uh + uHoch), vh - 118);
  }
  const D = UEBERFAHRT_ZIELE.delaware;
  const K3: Einstellung = { x: D[0], y: D[1], fx: fx3, fy: fy3, ppg: mobil ? 5.6 : 10.4 };
  const K1: Einstellung = mobil
    ? { x: 10.1, y: mercY(49.5), fx: vw * 0.5, fy: vh * 0.775, ppg: 19.5 }
    : { x: 10.3, y: mercY(49.4), fx: Math.min(vw * 0.72, vw - 280), fy: vh * 0.6, ppg: 44 };
  const stL = mobil ? 20 : Math.max(textR + 40, vw * 0.485), stR = mobil ? vw - 20 : vw - 66;
  const K2 = totale(b, D, merc(ORTE.muenchen), stL, stR, mobil ? vh * 0.75 : vh * 0.6, UEBERFAHRT_NEIGUNG.totale);
  const rv = m.randvermerkBreite || 190;
  let uDx = 0;
  if (!mobil) {
    uDx = Math.min(0, vw - 24 - rv - 18 - (fx3 + uw / 2));
    uDx = Math.max(uDx, textR + 36 - (fx3 - uw / 2));
  }
  return {
    K1, K2, K3,
    urkunde: {
      breite: uw, hoehe: uh, verhaeltnis: uAsp, hoch: uHoch, versatz: uDx, x: fx3, y: fy3,
      links: fx3 + uDx - uw / 2, rechts: fx3 + uDx + uw / 2, oben: fy3 - uHoch - uh, unten: fy3 - uHoch,
      schmal: uw < 390,
    },
    namenAbstand: { delaware: mobil ? 8 : 10, florida: mobil ? 14 : 26 },
    textRechts: textR, textUnten: textB, randvermerkBreite: rv,
  };
}

/** Wo das Wort „Atlantik“ steht — nie näher als 16 px + halbe Wortbreite am Rand. */
export function atlantikPunkt(b: Buehne, k: Kamera, aus: number[] = [0, 0, 1]): number[] {
  const m = merc(ORTE.atlantik);
  projiziere(b, k, m[0], m[1], 0, aus);
  const halb = b.mobil ? 56 : 64;
  aus[0] = Math.max(halb + 16, Math.min(b.vw - halb - 16, aus[0]));
  return aus;
}

/**
 * Sperrzonen der Gradzahlen wie im Prototyp: nie im Text, nie im Wort „Atlantik“ (wenn es zu sehen ist), nie
 * hinter dem Glas der Urkunde (wenn sie zu sehen ist).
 */
export function ueberfahrtSperrzonen(b: Buehne, lage: UeberfahrtLage, sichtbar: { atlantik: number[] | null; urkunde: boolean }): Rechteck[] {
  const z: Rechteck[] = [b.mobil
    ? { x0: -Infinity, x1: Infinity, y0: -Infinity, y1: lage.textUnten + 18 }
    : { x0: -Infinity, x1: lage.textRechts + 28, y0: -Infinity, y1: lage.textUnten + 12 }];
  const at = sichtbar.atlantik;
  if (at) z.push({ x0: at[0] - 18 - 96, x1: at[0] - 18 + 96, y0: at[1] + 4 - 20, y1: at[1] + 4 + 20 });
  const u = lage.urkunde;
  if (sichtbar.urkunde) z.push({ x0: u.links - 40, x1: u.rechts + 8, y0: u.oben - 8, y1: u.unten + 16 });
  return z;
}
