// ═══════════════════════════════════════════════════════════════════════════
// NIE EINE LINIE DURCH DIE SCHRIFT — das Schild „Frankfurt · München · Zürich ↗“ und die Staatennamen (E-542, Hero, 02.12.2026)
//
// Ausfall: Das Schild wanderte (wie im Prototyp) mit dem Abflug an den Bildrand und stand dort 22 px UNTER der Bahn. Die Bahn
// steigt nach rechts, also lief sie — und ihre Bodenspur — mitten durch „München“; am Handy schon bei 4,5 s.
// Ursache: Die Lage folgte EINEM Punkt der Bahn (dort, wo sie das Bild verlässt), nicht der ganzen Bahn unter dem Wort.
// Fix: Jedes Schild gehört zu seinem Bild, und seine Lage wird aus der Bogenlage gerechnet (reine Funktionen, ohne Browser
// prüfbar — scripts/pruef-verkaufsmotor.ts, 11.12, für zehn Bildschirmgrößen und alle drei Staaten):
//   · Bild 2, die Totale: rechtsbündig unter dem Treffpunkt. Von dort laufen Bogen und Bodenspur nach links OBEN weg. Sobald
//     die Kamera losfährt, blendet das Schild aus (drehbuch.ts, „notiz“) — es kreuzt auf der Fahrt nichts.
//   · Endbild (nur quer): rechts am Bildrand, so nah wie möglich an der Stelle, an der die Bahn das Bild verlässt, aber immer mit
//     Luft zu Bogen, Bodenspur, Urkunde, Staatennamen und „Atlantik“; Küstenlinien zählen als Minus. Nach einer Wahl blendet
//     es aus, solange das Licht neu anfliegt, und steht danach an der freien Stelle der neuen Bahn.
//   · Die Staatennamen weichen der gezeigten Bahn und der Hinweislinie ein paar Pixel aus, wenn die sonst im Wort lägen.
// ═══════════════════════════════════════════════════════════════════════════
import { bogenPunkte, kameraSetzen, merc, neueKamera, projiziere, type Buehne, type Kamera, type Punkt, type Weg } from "../karte/projektion";
import type { Rechteck } from "../karte/zeichnen";
import { KARTEN_STAATEN, type Stueck } from "../karte/daten";
import { ORTE } from "../karte/orte";
import { UEBERFAHRT_NEIGUNG, UEBERFAHRT_TREFF, UEBERFAHRT_ZIELE, atlantikPunkt, type UeberfahrtLage } from "../karte/ueberfahrt-vorlage";

/** Ein Linienzug im Bild: x, y, x, y, … in CSS-Pixeln. */
export type Zug = readonly number[];
/** Wo das Schild steht: rechte Kante und Mitte der Zeile. */
export interface SchildOrt { x: number; y: number }

export const SCHILD = {
  /** Halbe Höhe der Zeile (17 px). */
  HALB: 9,
  /** Abstand zum Bildrand. */
  RAND: 24,
  /** Luft zwischen Schrift und Bahn: halber Glanz der Bahn (4 px) + 8 px. */
  LUFT_BOGEN: 12,
  /** Luft zwischen Schrift und Bodenspur (1 px Strich). */
  LUFT_BODEN: 8,
  /** Luft zu Urkunde, Namen und „Atlantik“. */
  LUFT_FLAECHE: 12,
  /** Unter dem Treffpunkt der Totale. */
  UNTER_TREFF: 28,
  /** Weiter weg von der Stelle, an der die Bahn das Bild verlässt, steht das Schild nicht — es gehörte sonst zu nichts. */
  WEITESTENS: 150,
} as const;

/** Die Kamera in Ruhe (Einstellung K3, Neigung 48°) — für alles, was erst im Endbild steht. */
export function ruheKamera(b: Buehne, lage: UeberfahrtLage): Kamera {
  return kameraSetzen(b, neueKamera(), lage.K3, UEBERFAHRT_NEIGUNG.ziel);
}

/** Flugbogen und Bodenspur bis zum Anteil p als Linienzüge im Bild. */
export function bahnImBild(b: Buehne, k: Kamera, weg: Weg, hoch: number, p = 1): { bogen: number[]; boden: number[] } {
  const bogen: number[] = [], boden: number[] = [], q = [0, 0, 1];
  bogenPunkte(b, k, weg, p, hoch, bogen);
  for (let i = 0; i < weg.pts.length && weg.cum[i] <= p * weg.len + 1e-9; i++) { projiziere(b, k, weg.pts[i][0], weg.pts[i][1], 0, q); boden.push(q[0], q[1]); }
  return { bogen, boden };
}

/** Kleinste und größte Höhe eines Linienzugs über den Bildspalten x0 … x1 (null, wenn er dort nicht läuft). */
export function hoehenUeber(zug: Zug, x0: number, x1: number): [number, number] | null {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i + 3 < zug.length; i += 2) {
    const ax = zug[i], ay = zug[i + 1], bx = zug[i + 2], by = zug[i + 3];
    if (Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1) continue;
    // Nur das Stück zwischen x0 und x1 zählt.
    const bei = (x: number) => (Math.abs(bx - ax) < 1e-6 ? ay : ay + ((by - ay) * (x - ax)) / (bx - ax));
    const ya = ax < x0 ? bei(x0) : ax > x1 ? bei(x1) : ay, yb = bx < x0 ? bei(x0) : bx > x1 ? bei(x1) : by;
    lo = Math.min(lo, ya, yb); hi = Math.max(hi, ya, yb);
  }
  return lo <= hi ? [lo, hi] : null;
}

/** Läuft der Linienzug durch das Rechteck (mit Luft)? */
export function kreuzt(zug: Zug, r: Rechteck, luft = 0): boolean {
  const h = hoehenUeber(zug, r.x0 - luft, r.x1 + luft);
  if (!h || h[0] > r.y1 + luft || h[1] < r.y0 - luft) return false;
  // Genau: ein Stück schneidet das Rechteck (Liang–Barsky).
  const x0 = r.x0 - luft, x1 = r.x1 + luft, y0 = r.y0 - luft, y1 = r.y1 + luft;
  for (let i = 0; i + 3 < zug.length; i += 2) {
    const ax = zug[i], ay = zug[i + 1], dx = zug[i + 2] - ax, dy = zug[i + 3] - ay;
    let t0 = 0, t1 = 1, drin = true;
    for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) {
      if (p === 0) { if (q < 0) { drin = false; break; } continue; }
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 > t1) { drin = false; break; }
    }
    if (drin) return true;
  }
  return false;
}

export const schildRechteck = (o: SchildOrt, breite: number): Rechteck => ({ x0: o.x - breite, x1: o.x, y0: o.y - SCHILD.HALB, y1: o.y + SCHILD.HALB });

/** Punkt eines Kartenorts im Bild. */
function imBild(b: Buehne, k: Kamera, m: Punkt): [number, number] {
  const q = projiziere(b, k, m[0], m[1], 0, [0, 0, 1]);
  return [q[0], q[1]];
}

const WY_NORD = merc(ORTE.wyomingNord);
/** Abstand des Namens „Wyoming“ über der Nordgrenze (CSS --dy des Knopfs), gemessen vom Punkt in der Mitte des Staats. */
export const wyomingAbstand = (punktY: number, nordY: number): number => Math.round(Math.max(4, punktY - nordY + 8 - 15));

/** Der Rahmen eines Staatennamens (0 Delaware, 1 Florida, 2 Wyoming) in Ruhe: nur die Schrift, ohne Trefferfläche. */
export function namensRahmen(j: number, b: Buehne, k: Kamera, lage: UeberfahrtLage, schriftBreite: number): Rechteck {
  const [x, y] = imBild(b, k, UEBERFAHRT_ZIELE[KARTEN_STAATEN[j]]);
  if (j === 2) { const mitte = y - wyomingAbstand(y, imBild(b, k, WY_NORD)[1]) - 22; return { x0: x - schriftBreite / 2, x1: x + schriftBreite / 2, y0: mitte - 8, y1: mitte + 8 }; }
  const dx = (j === 0 ? lage.namenAbstand.delaware : lage.namenAbstand.florida) + 6;
  return { x0: x + dx, x1: x + dx + schriftBreite, y0: y - 8, y1: y + 8 };
}

/** Was das Schild am Rand nie berührt: Urkunde, „Delaware“, „Florida“ und das Wort „Atlantik“. */
export function schildSperren(b: Buehne, k: Kamera, lage: UeberfahrtLage, namen: readonly number[]): Rechteck[] {
  const u = lage.urkunde, at = atlantikPunkt(b, k, [0, 0, 1]);
  return [
    { x0: u.links, x1: u.rechts, y0: u.oben, y1: u.unten },
    namensRahmen(0, b, k, lage, namen[0]), namensRahmen(1, b, k, lage, namen[1]),
    { x0: at[0] - 62, x1: at[0] + 62, y0: at[1] - 8, y1: at[1] + 8 },
  ];
}

/** Bild 2 (Totale): rechtsbündig unter dem Treffpunkt der drei Städte. */
export function schildInDerTotale(b: Buehne, k: Kamera, breite: number): SchildOrt {
  const q = projiziere(b, k, UEBERFAHRT_TREFF[0], UEBERFAHRT_TREFF[1], 0, [0, 0, 1]);
  return {
    x: Math.max(breite + SCHILD.RAND, Math.min(b.vw - SCHILD.RAND, q[0] - 8)),
    y: Math.max(78, Math.min(b.vh - 30, q[1] + SCHILD.UNTER_TREFF)),
  };
}

/**
 * Endbild: das Schild rechts am Bildrand. Sucht die freie Höhe, die der Stelle am nächsten liegt, an der die Bahn das Bild
 * verlässt. `sperren` = Urkunde, Staatennamen, „Atlantik“ (werden um LUFT_FLAECHE vergrößert); Küsten kosten nur Punkte.
 * null = in der Nähe nirgends frei (dann steht kein Schild, z. B. Tablet quer: dort ist die Urkunde zu nah am Rand).
 */
export function schildAmRand(b: Buehne, k: Kamera, weg: Weg, hoch: number, breite: number, kopf: number, sperren: readonly Rechteck[], kueste: readonly Stueck[] = []): SchildOrt | null {
  const x = b.vw - SCHILD.RAND, x0 = x - breite;
  const { bogen, boden } = bahnImBild(b, k, weg, hoch);
  const tabu: [number, number][] = [];
  const hb = hoehenUeber(bogen, x0 - 6, x + 6), hs = hoehenUeber(boden, x0 - 6, x + 6);
  if (hb) tabu.push([hb[0] - SCHILD.LUFT_BOGEN, hb[1] + SCHILD.LUFT_BOGEN]);
  if (hs) tabu.push([hs[0] - SCHILD.LUFT_BODEN, hs[1] + SCHILD.LUFT_BODEN]);
  const L = SCHILD.LUFT_FLAECHE;
  for (const r of sperren) if (r.x1 + L > x0 && r.x0 - L < x) tabu.push([r.y0 - L, r.y1 + L]);
  const am = hoehenUeber(bogen, x - 2, b.vw + 400)?.[0] ?? hb?.[0] ?? b.vh * 0.5;
  // Küstenpunkte in der Spalte des Schilds (einmal projiziert): eine Linie durch das Wort kostet, schließt aber nicht aus.
  const kuestenY: number[] = [], q = [0, 0, 1];
  for (const s of kueste) for (let i = 0; i < s.p.length; i += 2) {
    projiziere(b, k, s.p[i], s.p[i + 1], 0, q);
    if (q[0] > x0 - 4 && q[0] < x + 4 && q[1] > 0 && q[1] < b.vh) kuestenY.push(q[1]);
  }
  let best: SchildOrt | null = null, kosten = Infinity;
  for (let y = Math.max(kopf + 34, Math.ceil(am - SCHILD.WEITESTENS)); y <= Math.min(b.vh - 34, am + SCHILD.WEITESTENS); y += 2) {
    const y0 = y - SCHILD.HALB, y1 = y + SCHILD.HALB;
    if (tabu.some(([a, e]) => y1 > a && y0 < e)) continue;
    let k2 = Math.abs(y - am);
    for (const ky of kuestenY) if (ky > y0 - 3 && ky < y1 + 3) k2 += 2.5;
    if (k2 < kosten) { kosten = k2; best = { x, y }; }
  }
  return best;
}

/** Die Hinweislinie von der Urkunde zum gezeigten Staat (Anfang x/y, Ende x/y). */
export function leitLinie(lage: UeberfahrtLage, zielX: number, zielY: number): [number, number, number, number] {
  const u = lage.urkunde;
  return [Math.max(u.links + 26, Math.min(u.rechts - 26, zielX)), u.unten + 2, zielX, zielY - 6];
}

/**
 * So weichen die Namen einer Bahn aus, die sonst durchs Wort liefe (Reihenfolge delaware, florida, wyoming): Delaware und
 * Florida rechts vom Punkt ein wenig nach unten oder nach oben — wird es auch dort eng (Handy, Wahl Florida), über den Punkt —,
 * Wyoming über der Nordgrenze nach links oder rechts.
 */
export const NAMEN_VERSATZ: readonly (readonly (readonly [number, number])[])[] = [
  [[0, 0], [0, 4], [0, 8], [0, -6], [0, -10], [0, -14], [0, -18], [0, -22], [-10, -20], [-18, -22], [-26, -22], [-34, -22], [-42, -22], [0, 12], [4, 12]],
  [[0, 0], [0, 4], [0, 8], [0, -6], [0, -10], [0, -14], [0, -18], [0, -22], [0, 12], [4, 12]],
  [[0, 0], [-6, 0], [-10, 0], [-14, 0], [-18, 0], [-24, 0], [-30, 0]],
];
/** So weicht das Wort „Atlantik“ einer Bahn (Handy, Wahl Florida) und den Staatennamen aus: nach unten. */
export const MEER_VERSATZ: readonly (readonly [number, number])[] = [[0, 0], [0, 10], [0, 18], [0, 26], [0, 34]];
/** Luft zwischen „Atlantik“ und den Staatennamen — dicht unter „Delaware“ läse es sich am Handy wie dessen zweite Zeile. */
export const MEER_LUFT = 12;
/** Ein Rahmen, um (x, y) verschoben — und ob zwei Rahmen einander näher kommen als `luft`. */
export const verschoben = (r: Rechteck, v: readonly [number, number]): Rechteck => ({ x0: r.x0 + v[0], x1: r.x1 + v[0], y0: r.y0 + v[1], y1: r.y1 + v[1] });
export const zuNah = (a: Rechteck, c: Rechteck, luft: number): boolean => a.x0 < c.x1 + luft && a.x1 > c.x0 - luft && a.y0 < c.y1 + luft && a.y1 > c.y0 - luft;
/** Der Rahmen des Worts „Atlantik“ (Mitte aus atlantikPunkt). */
export const meerRahmen = (x: number, y: number, mobil: boolean): Rechteck => ({ x0: x - (mobil ? 54 : 60), x1: x + (mobil ? 54 : 60), y0: y - 7, y1: y + 7 });

/**
 * Die Versätze der drei Namen (0 Delaware, 1 Florida, 2 Wyoming) und des Worts „Atlantik“ (3) für den gezeigten Staat: frei von
 * Flugbogen, Bodenspur und Hinweislinie und ganz im Bild. Reicht über Wyoming der Platz nicht (Handy), steht der Name darunter.
 */
export function namenVersaetze(b: Buehne, k: Kamera, lage: UeberfahrtLage, staat: number, weg: Weg, hoch: number, breiten: readonly number[]): (readonly [number, number])[] {
  const bahn = bahnImBild(b, k, weg, hoch), [zx, zy] = imBild(b, k, UEBERFAHRT_ZIELE[KARTEN_STAATEN[staat]]);
  const zuege = [bahn.bogen, bahn.boden, leitLinie(lage, zx, zy)];
  const imFenster = (r: Rechteck, liste: readonly (readonly [number, number])[]) => liste.filter((v) => r.x0 + v[0] >= 14 && r.x1 + v[0] <= b.vw - 14);
  const namen = KARTEN_STAATEN.map((_, j) => {
    const r = namensRahmen(j, b, k, lage, breiten[j]), liste = [...NAMEN_VERSATZ[j]];
    if (j === 2) liste.push([0, Math.round(2 * (imBild(b, k, UEBERFAHRT_ZIELE.wyoming)[1] - (r.y0 + r.y1) / 2))]);
    return freierVersatz(r, zuege, imFenster(r, liste));
  });
  const at = atlantikPunkt(b, k, [0, 0, 1]), meer = meerRahmen(at[0], at[1], b.mobil);
  const worte = namen.map((v, j) => verschoben(namensRahmen(j, b, k, lage, breiten[j]), v));
  const frei = MEER_VERSATZ.filter((v) => !worte.some((w) => zuNah(verschoben(meer, v), w, MEER_LUFT)));
  return [...namen, freierVersatz(meer, zuege, frei.length ? frei : MEER_VERSATZ, 3)];
}

/**
 * Weicht ein Name der Bahn aus? Probiert die Versätze der Reihe nach und nimmt den ersten, in dem keine Linie läuft — erst mit
 * ganzer Luft, dann mit weniger. Geht keiner, bleibt der Name an seinem Platz.
 */
export function freierVersatz(r: Rechteck, zuege: readonly Zug[], versaetze: readonly (readonly [number, number])[], luft = 4): readonly [number, number] {
  for (const l of [luft, luft / 2, 0]) for (const v of versaetze) {
    if (!zuege.some((z) => kreuzt(z, verschoben(r, v), l))) return v;
  }
  return [0, 0];
}
