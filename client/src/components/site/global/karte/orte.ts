// ═══════════════════════════════════════════════════════════════════════════
// KARTENKERN: DIE ORTE (E-542, Kern, 01.12.2026)
//
// Länge und Breite in Grad. Die Werte des Prototyps V2 sind übernommen, wie sie abgenommen wurden; Wien, London und
// Miami sind für die Unterseiten-Auftakte dazugekommen (Bericht 3, Baustein B1). Die Wörter dazu (deutsch und
// englisch) stehen in shared/fiaon-global-ueberfahrt.ts — hier nur Koordinaten.
//
// Achtung bei Florida und Wyoming: Der Prototyp landet nicht in den Hauptstädten, sondern in der Mitte des Staats
// (so sitzt der Punkt sichtbar im Umriss). Die Hauptstädte stehen zusätzlich als tallahassee und cheyenne darin.
// Österreich wird nur auf der Österreich-Seite hervorgehoben (E-488) — Wien ist hier nur ein Ort.
// ═══════════════════════════════════════════════════════════════════════════
import type { LonLat } from "./projektion";

export const ORTE = {
  frankfurt: [8.682, 50.11],
  muenchen: [11.576, 48.137],
  zuerich: [8.541, 47.377],
  wien: [16.3738, 48.2082],
  london: [-0.1276, 51.5072],
  miami: [-80.1918, 25.7617],
  /** Treffpunkt der drei Zuflüsse: Mitte von Deutschland und der Schweiz („von hier aus“). */
  treff: [9.4, 48.9],
  /** Dover, Hauptstadt von Delaware — Landepunkt Delaware. */
  dover: [-75.524, 39.158],
  /** Mitte von Florida — Landepunkt Florida (Prototyp). */
  florida: [-81.55, 28.35],
  /** Mitte von Wyoming — Landepunkt Wyoming (Prototyp). */
  wyoming: [-107.55, 43.0],
  /** Nordgrenze Wyomings auf derselben Länge — dort steht der Name (8 px darüber). */
  wyomingNord: [-107.55, 45.0],
  /** Hauptstadt von Florida. */
  tallahassee: [-84.2807, 30.4383],
  /** Hauptstadt von Wyoming. */
  cheyenne: [-104.8202, 41.14],
  /** Wo das Wort „Atlantik“ steht. */
  atlantik: [-41, 35.6],
} as const satisfies Record<string, LonLat>;

export type OrtSchluessel = keyof typeof ORTE;

/** Die Orte, die als Stadt mit Namen erscheinen können (Wörter in UEBERFAHRT_WOERTER.orte). */
export const STAEDTE = ["frankfurt", "muenchen", "zuerich", "wien", "london", "miami", "dover", "tallahassee", "cheyenne"] as const satisfies readonly OrtSchluessel[];
export type Stadt = (typeof STAEDTE)[number];
