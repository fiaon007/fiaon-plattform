// ═══════════════════════════════════════════════════════════════════════════
// KARTENKERN: PROJEKTION UND KAMERA (E-542, Kern, 01.12.2026)
//
// Was ist das? Die Grundrechnung der „Überfahrt“ (Prototyp V2) — einmal portiert, für den Startseiten-Hero UND die
// Auftakte der Unterseiten. Reine Funktionen, ohne Browser prüfbar (scripts/pruef-ueberfahrt-kern.ts).
//
//   · Mercator: x = Länge in Grad, y = mercY(Breite) in „Grad“ (negativ = Norden, wie die Bildschirmrichtung).
//   · Die Karte liegt SCHRÄG im Raum. projiziere() rechnet die Perspektive genau wie CSS `perspective` + `rotateX`
//     (Auge im Abstand P über dem Fluchtpunkt Px/Py, Ebene um ihre Unterkante gekippt).
//   · Eine Kamera-Einstellung sagt: „dieser Kartenpunkt liegt genau auf diesem Bildpunkt, mit diesem Maßstab“.
//     zwischen() fährt von einer Einstellung zur nächsten: Zoom logarithmisch, der Schwenk folgt der Bildbreite —
//     beim Herausfahren schlägt nichts aus.
//   · Großkreis (der echte kürzeste Weg über die Kugel) und gewölbte Zuflüsse als Wege mit Längen.
// ═══════════════════════════════════════════════════════════════════════════

export const RAD = Math.PI / 180;
/** Länge, Breite in Grad. */
export type LonLat = readonly [number, number];
/** Ein Punkt der Mercator-Ebene: x = Länge in Grad, y = mercY(Breite). */
export type Punkt = [number, number];

export const mercY = (breite: number): number => -Math.log(Math.tan(Math.PI / 4 + (breite * RAD) / 2)) / RAD;
/** Umkehrung von mercY. */
export const breiteAus = (y: number): number => (2 * Math.atan(Math.exp(-y * RAD)) - Math.PI / 2) / RAD;
export const merc = (o: LonLat): Punkt => [o[0], mercY(o[1])];
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const klemme = (t: number): number => (t < 0 ? 0 : t > 1 ? 1 : t);
/** Weich zwischen 0 und 1 (smoothstep). */
export const weich = (t: number): number => { const k = klemme(t); return k * k * (3 - 2 * k); };

// ═══ Wege ═══════════════════════════════════════════════════════════════════
/** Ein Weg in der Mercator-Ebene mit aufsummierten Längen (für „zeichne bis zum Anteil p“). */
export interface Weg { readonly pts: readonly Punkt[]; readonly cum: readonly number[]; readonly len: number }

export function weg(pts: Punkt[]): Weg {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1] };
}

/** Großkreis von a nach b in Mercator-Einheiten, gleichmäßig nach Winkel geteilt (n Stücke). */
export function grosskreis(a: LonLat, b: LonLat, n = 220): Weg {
  const v = (p: LonLat) => [Math.cos(p[1] * RAD) * Math.cos(p[0] * RAD), Math.cos(p[1] * RAD) * Math.sin(p[0] * RAD), Math.sin(p[1] * RAD)];
  const A = v(a), B = v(b);
  const d = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
  const pts: Punkt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s1 = Math.sin((1 - t) * d) / Math.sin(d), s2 = Math.sin(t * d) / Math.sin(d);
    const x = s1 * A[0] + s2 * B[0], y = s1 * A[1] + s2 * B[1], z = s1 * A[2] + s2 * B[2];
    pts.push(merc([Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD]));
  }
  return weg(pts);
}

/** Sanft gewölbter Zufluss (quadratische Kurve) von a nach b; Wölbung als Anteil der Strecke, Vorzeichen = Seite. */
export function zufluss(a: LonLat, b: LonLat, woelbung: number, n = 26): Weg {
  const p0 = merc(a), p2 = merc(b), dx = p2[0] - p0[0], dy = p2[1] - p0[1];
  const c = [(p0[0] + p2[0]) / 2 - dy * woelbung, (p0[1] + p2[1]) / 2 + dx * woelbung];
  const pts: Punkt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]]);
  }
  return weg(pts);
}

/** Punkt beim Anteil p des Wegs: [x, y, i] — i ist der Index des ersten Stützpunkts dahinter. */
export function amWeg(w: Weg, p: number): [number, number, number] {
  const L = klemme(p) * w.len;
  let i = 1;
  while (i < w.cum.length - 1 && w.cum[i] < L) i++;
  const a = w.pts[i - 1], b = w.pts[i], seg = w.cum[i] - w.cum[i - 1] || 1, f = (L - w.cum[i - 1]) / seg;
  return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), i];
}

// ═══ Bühne und Kamera ═══════════════════════════════════════════════════════
/** Die schräge Ebene im Bild. Alle Längen in CSS-Pixeln. */
export interface Buehne {
  vw: number; vh: number;
  /** Abstand des Auges (CSS perspective). */
  P: number;
  /** Fluchtpunkt (CSS perspective-origin). */
  Px: number; Py: number;
  /** Linke und obere Kante der Ebene. */
  L: number; T: number;
  /** Höhe der Ebene — gekippt wird um ihre Unterkante (T + Oy). */
  Oy: number;
  /** Maßstab für ppg (Pixel je Grad) — wächst mit der Bildgröße. */
  skala: number;
  /** Hochkant-Aufbau (Handy, Tablet hochkant). */
  mobil: boolean;
}

/** Wie die Ebene im Bild liegt — Vielfache der Bildmaße. */
export interface BuehnenArt {
  perspektive: number;
  /** Fluchtpunkt-Höhe als Anteil der Bildhöhe. */
  fluchtY: number;
  /** Ebene: Breite × Bildbreite, Höhe × Bildhöhe, Unterkante × Bildhöhe. */
  breite: number; hoehe: number; unten: number;
  /** Fester Maßstab statt der Rechnung aus der Bildgröße. */
  skala?: number;
}
/** Prototyp V2 am Rechner. */
export const BUEHNE_QUER: BuehnenArt = { perspektive: 1150, fluchtY: 0.1, breite: 2.1, hoehe: 1.5, unten: 1.03 };
/** Prototyp V2 am Handy und Tablet hochkant. */
export const BUEHNE_HOCHKANT: BuehnenArt = { perspektive: 860, fluchtY: 0.34, breite: 2.7, hoehe: 1.05, unten: 1.03 };

export function buehneMessen(vw: number, vh: number, mobil: boolean, art?: Partial<BuehnenArt>): Buehne {
  const a = { ...(mobil ? BUEHNE_HOCHKANT : BUEHNE_QUER), ...art };
  const W = vw * a.breite, H = vh * a.hoehe;
  const skala = a.skala ?? (mobil ? Math.min(vw / 390, 1.3) : Math.min(vw / 1440, 1.25) * Math.min(1, vh / 820 + 0.1));
  return { vw, vh, P: a.perspektive, Px: vw / 2, Py: vh * a.fluchtY, L: (vw - W) / 2, T: vh * a.unten - H, Oy: H, skala, mobil };
}

/** Die Kamera: Kartenpunkt (x, y) in der Bildmitte der Ebene, z = Pixel je Mercator-Einheit, c/s = cos/sin der Neigung. */
export interface Kamera { x: number; y: number; z: number; c: number; s: number }
export const neueKamera = (): Kamera => ({ x: 0, y: 0, z: 1, c: 1, s: 0 });

/**
 * Projektion eines Kartenpunkts (Mercator mx/my, Höhe h über der Ebene in Pixeln) ins Bild — genau wie CSS
 * perspective + rotateX. Schreibt [x, y, w] in `aus` (w = Tiefenteiler; > 1 näher am Auge) und gibt `aus` zurück.
 */
export function projiziere(b: Buehne, k: Kamera, mx: number, my: number, h: number, aus: number[]): number[] {
  const u = (mx - k.x) * k.z, dy = (my - k.y) * k.z - b.Oy;
  let w = 1 - (dy * k.s + h * k.c) / b.P;
  if (w < 0.1) w = 0.1;
  aus[0] = b.Px + (b.L + u - b.Px) / w;
  aus[1] = b.Py + (b.T + b.Oy + dy * k.c - h * k.s - b.Py) / w;
  aus[2] = w;
  return aus;
}

/** Eine Kamera-Einstellung: Kartenpunkt (x, y — Mercator) liegt genau auf dem Bildpunkt (fx, fy); ppg = Pixel je Grad bei skala 1. */
export interface Einstellung { x: number; y: number; fx: number; fy: number; ppg: number }

export const einstellungAuf = (o: LonLat, fx: number, fy: number, ppg: number): Einstellung => ({ x: o[0], y: mercY(o[1]), fx, fy, ppg });

/** Setzt die Kamera so, dass die Einstellung bei der Neigung (Grad) genau stimmt. */
export function kameraSetzen(b: Buehne, k: Kamera, e: Einstellung, neigung: number): Kamera {
  const th = neigung * RAD, c = Math.cos(th), s = Math.sin(th);
  k.c = c; k.s = s;
  const Sy = e.fy - b.Py, A = b.T + b.Oy - b.Py;
  const dy = (Sy - A) / (c + (Sy * s) / b.P), w = 1 - (dy * s) / b.P;
  const X = b.Px + (e.fx - b.Px) * w;
  const z = e.ppg * b.skala * w;
  k.z = z; k.x = e.x - (X - b.L) / z; k.y = e.y - (b.Oy + dy) / z;
  return k;
}

/** Fahrt von A nach B beim Anteil a: Zoom logarithmisch, Schwenk folgt der Bildbreite (1/Zoom). */
export function zwischen(A: Einstellung, B: Einstellung, a: number): Einstellung {
  if (a <= 0) return A;
  if (a >= 1) return B;
  const z = Math.exp(lerp(Math.log(A.ppg), Math.log(B.ppg), a));
  const g = Math.abs(B.ppg - A.ppg) / A.ppg > 0.02 ? (1 / z - 1 / A.ppg) / (1 / B.ppg - 1 / A.ppg) : a;
  return { x: lerp(A.x, B.x, g), y: lerp(A.y, B.y, g), fx: lerp(A.fx, B.fx, g), fy: lerp(A.fy, B.fy, g), ppg: z };
}

/** Kette von Einstellungen: anteile[i] fährt von der bisherigen Einstellung zur Einstellung i + 1 (wie der Prototyp). */
export function entlang(kette: readonly Einstellung[], anteile: readonly number[]): Einstellung {
  let e = kette[0];
  for (let i = 1; i < kette.length; i++) e = zwischen(e, kette[i], anteile[i - 1] ?? 0);
  return e;
}

/**
 * Die Totale: so eingepasst, dass die Kartenpunkte A und B bei der Neigung genau auf die Bildspalten `links` und
 * `rechts` fallen (Bildhöhe fy). Sechs Schritte Annäherung, wie im Prototyp.
 */
export function totale(b: Buehne, A: Punkt, B: Punkt, links: number, rechts: number, fy: number, neigung: number, start: { x: number; y: number } = { x: -32, y: mercY(47) }): Einstellung {
  const k = neueKamera(), q1 = [0, 0, 1], q2 = [0, 0, 1];
  const t: Einstellung = { x: start.x, y: start.y, fx: (links + rechts) / 2, fy, ppg: (rechts - links) / 88 / b.skala };
  for (let i = 0; i < 6; i++) {
    kameraSetzen(b, k, t, neigung);
    projiziere(b, k, A[0], A[1], 0, q1);
    projiziere(b, k, B[0], B[1], 0, q2);
    t.ppg *= (rechts - links) / Math.max(40, q2[0] - q1[0]);
    t.fx += (links + rechts) / 2 - (q1[0] + q2[0]) / 2;
  }
  return t;
}

// ═══ Bogen im Raum ══════════════════════════════════════════════════════════
/**
 * Bildpunkte eines Bogens über dem Weg w (Höhe hoch · sin(π·t) Karteneinheiten) bis zum Anteil p. Schreibt
 * x/y-Paare nach `aus` (wird geleert) — der letzte Punkt ist der Kopf. Gibt [Kopf x, Kopf y, Boden x, Boden y] zurück.
 * Für eine SVG-Flugbahn: „M x0 y0 L x1 y1 …“ aus `aus`.
 */
export function bogenPunkte(b: Buehne, k: Kamera, w: Weg, p: number, hoch: number, aus: number[]): [number, number, number, number] {
  aus.length = 0;
  const q = [0, 0, 1];
  const kopf = amWeg(w, p), n = kopf[2];
  for (let i = 0; i < n; i++) {
    const t = w.cum[i] / w.len;
    projiziere(b, k, w.pts[i][0], w.pts[i][1], hoch * Math.sin(Math.PI * t) * k.z, q);
    aus.push(q[0], q[1]);
  }
  projiziere(b, k, kopf[0], kopf[1], hoch * Math.sin(Math.PI * klemme(p)) * k.z, q);
  const kx = q[0], ky = q[1];
  aus.push(kx, ky);
  projiziere(b, k, kopf[0], kopf[1], 0, q);
  return [kx, ky, q[0], q[1]];
}

/** Ab welchem Anteil kommt der Bogen ins Bild (für einen neuen Anflug vom Bildrand)? `rand` Pixel Spielraum. */
export function einflugAnteil(b: Buehne, k: Kamera, w: Weg, hoch: number, rand = 40): number {
  const q = [0, 0, 1];
  for (let i = 0; i < w.pts.length; i++) {
    const t = w.cum[i] / w.len;
    projiziere(b, k, w.pts[i][0], w.pts[i][1], hoch * Math.sin(Math.PI * t) * k.z, q);
    if (q[0] > -rand && q[0] < b.vw + rand && q[1] > -rand && q[1] < b.vh + rand) return Math.max(0, t - 0.05);
  }
  return 0.6;
}
