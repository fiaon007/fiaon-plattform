// ═══════════════════════════════════════════════════════════════════════════
// DIE FIGUREN DER STRICHE (E-617, 23.12.2026)
//
// Die Terminseite hat genau ein Motiv: die Stunde. 60 Hauptstriche (einer je Minute) und je drei feine dazwischen liegen als
// Zifferblatt da und ordnen sich um, sobald es um etwas anderes geht: eine Sonne über dem Horizont, eine Brille, eine Stimme.
// Jede Figur ist eine reine Funktion: Strich i zur Zeit t → Mitte, Winkel, Länge, Deckkraft, Blauanteil. Gezeichnet wird in
// Striche.tsx (Browser) und in server/lib/fiaon-link-bild.ts (Vorschaubilder für geteilte Links, E-631). Koordinaten: Bildmitte 0/0, die kürzere Seite reicht von −1 bis 1. Keine Zahlen, kein Versprechen: Die Bilder
// zeigen, worum es geht, keine Ergebnisse.
// ═══════════════════════════════════════════════════════════════════════════
export type Figur = "uhr" | "haken" | "band" | "absicherung" | "sparen" | "altersvorsorge" | "familie" | "immobilie" | "finanzierung" | "zusatz" | "ueberblick" | "stimme" | "buero" | "video"
  // E-631 (23.12.2026): für die Vorschaubilder geteilter Links — was eine Seite tut, auf einen Blick
  | "schloss" | "lupe" | "brief" | "karte" | "tacho" | "kalender" | "unterschrift" | "buch" | "wachstum";
export const ANZAHL = 240;
const PI = Math.PI, ZWEI = PI * 2;
/** Ein Strich: x, y, Winkel, Länge, Deckkraft 0–1, Blauanteil 0–1. */
export type Strich = [number, number, number, number, number, number];
export interface Lage { t: number; /** Fortschritt der Uhr 0–1 */ anteil: number; /** Breite : Höhe */ breit: number; /** Zeiger in Figur-Koordinaten oder null */ zx: number | null; zy: number | null }

const { sin, cos, abs, max, min, floor, round, exp, atan2, hypot } = Math;
const weich = (a: number, b: number, x: number) => { const k = max(0, min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const glocke = (x: number, m: number, b: number) => exp(-(((x - m) / b) ** 2));
/** Feste Streuung je Strich (kein Zufall zur Laufzeit, sonst zittert das Bild). */
const streu = (i: number, s = 1) => { const v = sin(i * 127.1 * s + s * 311.7) * 43758.5453; return v - floor(v); };

type Punkt = [number, number];
/** Verteilt u ∈ [0,1) gleichmäßig auf einen Linienzug: Punkt und Richtung. */
function zug(punkte: Punkt[]): (u: number) => [number, number, number] {
  const l: number[] = [0];
  for (let i = 1; i < punkte.length; i++) l.push(l[i - 1] + hypot(punkte[i][0] - punkte[i - 1][0], punkte[i][1] - punkte[i - 1][1]));
  const g = l[l.length - 1];
  return (u) => {
    const s = max(0, min(0.99999, u)) * g; let i = 1; while (l[i] < s) i++;
    const [ax, ay] = punkte[i - 1], [bx, by] = punkte[i]; const k = (s - l[i - 1]) / (l[i] - l[i - 1] || 1);
    return [ax + (bx - ax) * k, ay + (by - ay) * k, atan2(by - ay, bx - ax)];
  };
}
function rundeck(x: number, y: number, b: number, h: number, r: number): Punkt[] {
  const p: Punkt[] = []; const ecke = (cx: number, cy: number, von: number) => { for (let i = 0; i <= 6; i++) { const w = von + (i / 6) * (PI / 2); p.push([cx + r * cos(w), cy + r * sin(w)]); } };
  ecke(x + b - r, y + r, -PI / 2); ecke(x + b - r, y + h - r, 0); ecke(x + r, y + h - r, PI / 2); ecke(x + r, y + r, PI); p.push(p[0]); return p;
}

// ── Das Zifferblatt ─────────────────────────────────────────────────────────
function uhr(i: number, l: Lage): Strich {
  const f = i / ANZAHL, w = f * ZWEI - PI / 2, haupt = i % 4 === 0, fuenf = i % 20 === 0;
  const zeiger = l.anteil > 0 ? l.anteil : (l.t * 0.045) % 1;
  let d = zeiger - f; d -= floor(d); // Abstand hinter dem Zeiger, 0 … 1
  const spur = exp(-((d / 0.05) ** 2)) + exp(-(((1 - d) / 0.008) ** 2));
  const lang = (fuenf ? 0.15 : haupt ? 0.095 : 0.045) + spur * 0.12;
  const voll = l.anteil > 0 && f <= l.anteil ? 1 : 0;
  const r = 0.95 - lang / 2 + spur * 0.02;
  return [cos(w) * r, sin(w) * r, w, lang, max(haupt ? 0.62 : 0.26, voll * (haupt ? 1 : 0.62), spur), max(voll, min(1, spur))];
}
const HAKEN = zug([[-0.36, 0.02], [-0.1, 0.28], [0.4, -0.28]]);
function haken(i: number, l: Lage): Strich {
  if (i % 2 === 0) { const f = i / ANZAHL, w = f * ZWEI - PI / 2, lang = i % 20 === 0 ? 0.16 : 0.1; const p = 0.012 * sin(l.t * 1.6 + f * ZWEI * 3); const r = 0.93 - lang / 2 + p; return [cos(w) * r, sin(w) * r, w, lang, i % 4 === 0 ? 1 : 0.5, 1]; }
  const [x, y, w] = HAKEN((i - 1) / (ANZAHL - 1)); return [x, y, w + PI / 2, i % 4 === 1 ? 0.085 : 0.03, i % 4 === 1 ? 1 : 0.55, 0];
}
/** Das Stundenband: ein Lineal über die ganze Breite; unter dem Zeiger wächst es wie unter einer Lupe. */
function band(i: number, l: Lage): Strich {
  const f = (i + 0.5) / ANZAHL, x = (f * 2 - 1) * (l.breit - 0.04), haupt = i % 4 === 0, fuenf = i % 20 === 0;
  const mitte = l.zx ?? (((l.t * 0.075) % 1.3) * 2 - 1.3) * l.breit; const g = glocke(x, mitte, 0.95);
  const lang = (fuenf ? 0.86 : haupt ? 0.58 : 0.3) * (1 + g * 0.85);
  return [x, 0.92 - lang / 2, PI / 2, lang, max(haupt ? 0.6 : 0.26, g), g * 0.95];
}

// ── Die Themen ──────────────────────────────────────────────────────────────
/** Einkommen, Monat für Monat. In der Mitte bricht es weg, und etwas anderes trägt weiter. */
function absicherung(i: number, l: Lage): Strich {
  const j = i >> 2, r = i & 3, x = (j / 59) * 1.86 - 0.93, s = (l.t % 7.5) / 7.5;
  const auf = weich(0.04, 0.2, s) * (1 - weich(0.93, 1, s)), traegt = weich(0.24, 0.5, s) * (1 - weich(0.93, 1, s));
  const loch = weich(-0.3, -0.2, x) * (1 - weich(0.44, 0.54, x)) * auf; const voll = 0.98 + 0.05 * sin(j * 0.55 + l.t * 0.5), boden = 0.6;
  const h = voll * (1 - loch * 0.93);
  if (r === 0) return [x, boden - h / 2, PI / 2, h, 0.95 - loch * 0.5, 0];
  if (r === 1) { const b = loch * traegt * voll * 0.9; return [x, boden - 0.07 * voll - b / 2, PI / 2, b, loch * traegt, 1]; }
  if (r === 2) return [x + 0.016, boden + 0.12, 0, 0.02, 0.5, 0];
  return [x + 0.016, boden - voll - 0.1, 0.05 * cos(j * 0.55 + l.t * 0.5), 0.024, 0.55 + 0.45 * traegt * loch, max(0.15, loch * traegt)];
}
/** Sechs Stapel, jeder ein wenig höher. Die obersten Lagen fallen von oben ein. */
const STAPEL = [4, 6, 8, 11, 14, 17];
const LAGE: [number, number][] = []; STAPEL.forEach((n, s) => { for (let k = 0; k < n; k++) LAGE.push([s, k]); });
function sparen(i: number, l: Lage): Strich {
  const j = i >> 2, r = i & 3; const [s, k] = LAGE[j], n = STAPEL[s]; const x = -0.8 + s * 0.32, y0 = 0.68 - k * 0.079;
  const neu = k >= n - 2; const p = neu ? weich(0, 1, ((l.t * 0.5 - s * 0.14 - (k - n + 2) * 0.16) % 3.4) * 1.7) : 1;
  const y = y0 - (1 - p) * 0.9; const a = neu ? p : 1;
  return [x, y + r * 0.0135, 0, 0.235 - r * 0.006, (r === 0 ? 1 : 0.32 - r * 0.05) * a, neu ? 1 : k >= n - 4 && s > 2 ? 0.45 : 0];
}
/** Die Sonne über dem Horizont, darunter das Licht auf dem Wasser. */
function altersvorsorge(i: number, l: Lage): Strich {
  const hor = 0.26, cy = hor - 0.08 + 0.05 * sin(l.t * 0.32);
  if (i < 132) {
    const f = i / 131, w = -PI - 0.02 + f * (PI + 0.04), haupt = i % 3 === 0; const lang = (haupt ? 0.22 : 0.1) * (1 + 0.35 * sin(l.t * 1.1 + i * 0.41)); const r = 0.5 + lang / 2;
    const y = cy + sin(w) * r; return [cos(w) * r, y, w, lang, y > hor - 0.015 ? 0 : haupt ? 1 : 0.5, haupt ? 1 : 0.8];
  }
  if (i < 162) { const f = (i - 132) / 29, w = -PI + f * PI, y = cy + sin(w) * 0.42; return [cos(w) * 0.42, y, w + PI / 2, 0.05, y > hor - 0.01 ? 0 : 0.9, 0.7]; }
  if (i < 182) return [-0.95 + (i - 162) * 0.1, hor, 0, 0.085, 0.7, 0];
  const k = i - 182, z = floor(k / 6), sp = k % 6; const br = 0.62 - z * 0.028 + 0.05 * sin(l.t * 1.3 + z * 1.7);
  return [((sp + 0.5) / 6 - 0.5) * 2 * br * 0.72 + 0.035 * sin(l.t * 0.9 + z * 2.1 + sp), hor + 0.08 + z * 0.066, 0, (br / 6) * (0.75 + 0.45 * sin(l.t * 1.2 + k * 1.3)), 0.85 - z * 0.06, sp > 0 && sp < 5 ? 0.75 : 0];
}
/** Zwei Große, zwei Kleine und ein Kreis, der alle umschließt. Je Mensch: Kopf (Kreis) und Schultern (Bogen). */
const MENSCHEN = [[-0.33, -0.42, 0.17, 0.3, 58], [0.31, -0.48, 0.175, 0.32, 58], [-0.17, 0.26, 0.115, 0.205, 38], [0.33, 0.3, 0.1, 0.175, 34]] as const;
function familie(i: number, l: Lage): Strich {
  let n = i;
  for (let k = 0; k < 4; k++) {
    const [x, y, r, s, z] = MENSCHEN[k];
    if (n < z) {
      const kopf = round(z * 0.42), nick = 0.012 * sin(l.t * 1.15 + k * 1.7), klein = k > 1 ? 1 : 0, haupt = n % 2 === 0;
      if (n < kopf) { const w = (n / kopf) * ZWEI; const lang = r * (haupt ? 0.5 : 0.28), m = r - lang / 2; return [x + cos(w) * m, y + nick + sin(w) * m, w, lang, haupt ? 1 : 0.6, klein]; }
      const f = (n - kopf) / (z - kopf - 1), w = PI + f * PI; const lang = s * (haupt ? 0.3 : 0.16), m = s - lang / 2; return [x + cos(w) * m, y + r + s * 1.16 + nick * 0.5 + sin(w) * m, w, lang, haupt ? 1 : 0.6, klein];
    }
    n -= z;
  }
  const f = n / 52, w = f * ZWEI - l.t * 0.1, p = 0.5 + 0.5 * sin(w * 2 + l.t * 0.8); return [cos(w) * 0.94, sin(w) * 0.94, w, 0.05 + 0.05 * p, 0.45 + 0.5 * p, 1];
}
const HAUS_WAND = zug([[-0.58, -0.08], [-0.58, 0.72], [-0.1, 0.72], [-0.1, 0.3], [0.16, 0.3], [0.16, 0.72], [0.58, 0.72], [0.58, -0.08]]);
const HAUS_DACH = zug([[-0.8, 0.06], [0, -0.7], [0.8, 0.06]]);
const HAUS_FENSTER = zug(rundeck(0.29, 0.12, 0.18, 0.24, 0.01)); const HAUS_FENSTER2 = zug(rundeck(-0.42, 0.12, 0.18, 0.24, 0.01));
function immobilie(i: number, l: Lage): Strich {
  if (i < 92) { const [x, y, w] = HAUS_WAND(i / 92); return [x, y, w + PI / 2, i % 2 ? 0.035 : 0.075, i % 2 ? 0.5 : 0.95, 0]; }
  if (i < 162) { const [x, y, w] = HAUS_DACH((i - 92) / 69.5); return [x, y, w + PI / 2, i % 2 ? 0.05 : 0.12, i % 2 ? 0.5 : 1, 0]; }
  if (i < 214) { const k = i - 162, a = k < 26; const [x, y, w] = (a ? HAUS_FENSTER2 : HAUS_FENSTER)((k % 26) / 26); return [x, y, w, 0.034, 0.7 + 0.3 * sin(l.t * 1.4 + (a ? 0 : 2)), 1]; }
  const k = i - 214, p = ((l.t * 0.16 + k / 26) % 1); return [0.36 + 0.05 * sin(p * 9 + l.t), -0.52 - p * 0.42, PI / 2 + 0.5 * sin(p * 8 + l.t), 0.045, (1 - p) * weich(0, 0.15, p) * 0.8, 0.5];
}
const TREPPE = zug([[-0.9, 0.62], [-0.6, 0.62], [-0.6, 0.34], [-0.3, 0.34], [-0.3, 0.06], [0, 0.06], [0, -0.22], [0.3, -0.22]]);
function finanzierung(i: number, l: Lage): Strich {
  if (i < 168) { const f = i / 168; const [x, y, w] = TREPPE(f); const g = glocke(f, ((l.t * 0.17) % 1.25) - 0.1, 0.07); return [x, y, w + PI / 2, (i % 2 ? 0.035 : 0.08) * (1 + g * 0.9), max(i % 2 ? 0.45 : 0.9, g), g]; }
  const f = (i - 168) / 72, w = f * ZWEI + l.t * 0.15, haupt = i % 2 === 0, lang = haupt ? 0.12 : 0.06, r = 0.26 - lang / 2; return [0.64 + cos(w) * r, -0.52 + sin(w) * r, w, lang, haupt ? 1 : 0.55, 1];
}
/** Eine Brille; ein Lichtpunkt wandert über die Gläser. */
const STEG = zug([[-0.14, -0.06], [-0.07, -0.14], [0.07, -0.14], [0.14, -0.06]]);
function zusatz(i: number, l: Lage): Strich {
  if (i < 208) {
    const re = i >= 104, k = i % 104, w = (k / 104) * ZWEI, cx = re ? 0.5 : -0.5; const e = 1 + 0.08 * cos(w * 2); const haupt = k % 2 === 0, lang = haupt ? 0.085 : 0.045; const r = 0.38 * e - lang / 2;
    const g = glocke(cx + cos(w) * r, ((l.t * 0.32) % 1.6) * 2 - 1.6, 0.16); return [cx + cos(w) * r, 0.04 + sin(w) * r * 0.88, w, lang * (1 + g * 0.9), max(haupt ? 0.9 : 0.42, g), g];
  }
  if (i < 220) { const [x, y, w] = STEG((i - 208) / 12); return [x, y, w + PI / 2, 0.06, 0.95, 0]; }
  const re = i >= 230, k = (i - 220) % 10; return [(re ? 1 : -1) * (0.9 + k * 0.006), -0.1 - k * 0.03, (re ? 1 : -1) * 0.2, 0.06, 0.95 - k * 0.07, 0];
}
/** Sechs Blätter: erst durcheinander, dann in Ordnung. */
const BLATT = zug(rundeck(-0.23, -0.3, 0.46, 0.6, 0.03));
function ueberblick(i: number, l: Lage): Strich {
  const b = floor(i / 40), k = i % 40, s = (l.t % 9) / 9; const o = weich(0.12 + b * 0.02, 0.34 + b * 0.02, s) * (1 - weich(0.92, 1, s));
  const zx = -0.6 + (b % 3) * 0.6, zy = b < 3 ? -0.38 : 0.38; const cx = (streu(b + 3) - 0.5) * 1.1 * (1 - o) + zx * o, cy = (streu(b + 3, 2) - 0.5) * 0.7 * (1 - o) + zy * o, dreh = (streu(b + 3, 3) - 0.5) * 2.2 * (1 - o);
  let x: number, y: number, w: number, lang: number, a: number, bl = 0;
  if (k < 26) { [x, y, w] = BLATT(k / 26); lang = 0.055; a = 0.75; }
  else if (k < 38) { const z = k - 26, zeile = floor(z / 3); x = -0.11 + (z % 3) * 0.11; y = -0.04 + zeile * 0.078; w = 0; lang = z % 3 === 2 && zeile % 2 ? 0.03 : 0.085; a = 0.45; }
  else { x = k === 38 ? -0.128 : -0.076; y = k === 38 ? -0.163 : -0.18; w = k === 38 ? PI / 4 : -PI / 4 - 0.1; lang = k === 38 ? 0.05 : 0.105; a = o; bl = 1; }
  return [cx + (x * cos(dreh) - y * sin(dreh)) * 0.98, cy + (x * sin(dreh) + y * cos(dreh)) * 0.98, w + dreh, lang, a, bl];
}

// ── So sprechen Sie ─────────────────────────────────────────────────────────
/** Zwei Stimmen im Wechsel. */
function stimme(i: number, l: Lage): Strich {
  const j = i >> 1, breit = min(l.breit, 1.9), x = ((j + 0.5) / 120 * 2 - 1) * breit * 0.96; if (i & 1) return [x, 0, 0, 0.01, 0.3, 0];
  const dran = weich(-0.35, 0.35, sin(l.t * 0.75)), wer = x < 0 ? 1 - dran : dran, huelle = 0.12 + 0.88 * wer; const m = x < 0 ? -0.48 : 0.48;
  const form = glocke(x / breit, m, 0.33); const laut = abs(sin(j * 0.63 + l.t * 5.1) * 0.55 + sin(j * 0.27 - l.t * 3.7) * 0.6 + sin(j * 1.31 + l.t * 7.3) * 0.3);
  return [x, 0, PI / 2, 0.03 + form * huelle * laut * 1.02, 0.45 + 0.55 * wer * form, x < 0 ? 0.25 + 0.75 * wer : 0];
}
const NADEL: Punkt[] = []; for (let k = 0; k <= 40; k++) { const w = PI * 0.82 + (k / 40) * PI * 1.36; NADEL.push([cos(w) * 0.44, -0.3 + sin(w) * 0.44]); } NADEL.unshift([0, 0.52]); NADEL.push([0, 0.52]); const NADEL_ZUG = zug(NADEL);
function buero(i: number, l: Lage): Strich {
  const hub = 0.025 * sin(l.t * 1.5);
  if (i < 116) { const [x, y, w] = NADEL_ZUG(i / 116); const haupt = i % 2 === 0; return [x * 0.96, y + hub, w + PI / 2, haupt ? 0.1 : 0.055, haupt ? 1 : 0.5, 0]; }
  if (i < 150) { const w = ((i - 116) / 34) * ZWEI; return [cos(w) * 0.12, -0.3 + hub + sin(w) * 0.12, w, 0.09, 1, 1]; }
  const k = i - 150, ring = floor(k / 30), w = ((k % 30) / 30) * ZWEI, p = ((l.t * 0.28 + ring / 3) % 1), r = 0.08 + p * 0.82; return [cos(w) * r, 0.62 + sin(w) * r * 0.26, atan2(cos(w) * 0.26, -sin(w)), 0.06 * (0.4 + p), (1 - p) * weich(0, 0.12, p), 0.8];
}
const RAHMEN = zug(rundeck(-1, -0.66, 2, 1.32, 0.14)), KLEIN = zug(rundeck(0.42, 0.14, 0.46, 0.4, 0.06));
const SCHULTER = zug(Array.from({ length: 21 }, (_, k) => { const w = PI + (k / 20) * PI; return [-0.16 + cos(w) * 0.42, 0.62 + sin(w) * 0.42] as Punkt; }));
function video(i: number, l: Lage): Strich {
  if (i < 112) { const [x, y, w] = RAHMEN(i / 112); return [x, y, w, 0.042, 0.8, 0]; }
  if (i < 152) { const w = ((i - 112) / 40) * ZWEI, n = 0.012 * sin(l.t * 1.8); return [-0.16 + cos(w) * 0.21, -0.12 + n + sin(w) * 0.23, w, 0.07, 1, 1]; }
  if (i < 186) { const [x, y, w] = SCHULTER((i - 152) / 34); return [x, y, w + PI / 2, 0.07, 1, 1]; }
  if (i < 218) { const [x, y, w] = KLEIN((i - 186) / 32); return [x, y, w, 0.038, 0.8, 0]; }
  const k = i - 218, w = (k / 22) * ZWEI, n = 0.008 * sin(l.t * 2.1 + 1); return [0.65 + cos(w) * 0.075, 0.3 + n + sin(w) * 0.08, w, 0.035, 0.9, 0];
}

// ── Für geteilte Links (E-631) ──────────────────────────────────────────────
/** Strich quer zu einem Linienzug, abwechselnd lang und kurz — die gemeinsame Handschrift aller Umrisse. */
const quer = (z: (u: number) => [number, number, number], k: number, n: number, blau = 0, lang = 0.085): Strich => { const [x, y, w] = z(k / n); const h = k % 2 === 0; return [x, y, w + PI / 2, h ? lang : lang * 0.5, h ? 1 : 0.5, blau]; };
const kreis = (cx: number, cy: number, r: number, k: number, n: number, blau: number, lang: number): Strich => { const w = (k / n) * ZWEI, h = k % 2 === 0, l = h ? lang : lang * 0.5; return [cx + cos(w) * (r - l / 2), cy + sin(w) * (r - l / 2), w, l, h ? 1 : 0.55, blau]; };
const linie = (x0: number, y: number, breit: number, k: number, n: number, blau = 0, a = 0.75): Strich => [x0 + ((k + 0.5) / n) * breit, y, 0, (breit / n) * 0.72, a, blau];
const SCHLOSS = zug(rundeck(-0.56, -0.12, 1.12, 0.86, 0.12));
const BUEGEL = zug([[-0.34, -0.14], [-0.34, -0.42], ...Array.from({ length: 17 }, (_, i) => [cos(PI + (i / 16) * PI) * 0.34, -0.42 + sin(PI + (i / 16) * PI) * 0.34] as Punkt), [0.34, -0.42], [0.34, -0.14]]);
function schloss(i: number): Strich {
  if (i < 124) return quer(SCHLOSS, i, 124); if (i < 196) return quer(BUEGEL, i - 124, 71.5, 0, 0.1);
  if (i < 226) return kreis(0, 0.22, 0.15, i - 196, 30, 1, 0.1); return [0, 0.36 + (i - 226) * 0.012, 0, 0.05, 1, 1];
}
const GRIFF = zug([[0.27, 0.25], [0.74, 0.72]]);
function lupe(i: number): Strich {
  if (i < 128) return kreis(-0.14, -0.16, 0.6, i, 128, 0, 0.12); if (i < 160) return quer(GRIFF, i - 128, 31.5, 0, 0.17);
  const k = i - 160, z = floor(k / 20); return linie([-0.46, -0.46, -0.46, -0.46][z], [-0.36, -0.22, -0.08, 0.06][z], [0.6, 0.44, 0.64, 0.34][z], k % 20, 20, z === 1 ? 1 : 0, z === 1 ? 1 : 0.55);
}
const BRIEF = zug(rundeck(-0.88, -0.56, 1.76, 1.14, 0.09)), KLAPPE = zug([[-0.85, -0.5], [0, 0.14], [0.85, -0.5]]);
function brief(i: number): Strich { if (i < 140) return quer(BRIEF, i, 140); if (i < 212) return quer(KLAPPE, i - 140, 71.5, 1, 0.1); const k = i - 212; return linie(-0.64, 0.34, 0.5, k % 28, 28, 0, 0.5); }
const KARTE = zug(rundeck(-0.92, -0.58, 1.84, 1.16, 0.13)), CHIP = zug(rundeck(-0.66, -0.2, 0.32, 0.25, 0.05));
function karte(i: number): Strich {
  if (i < 142) return quer(KARTE, i, 142); if (i < 174) return quer(CHIP, i - 142, 32, 1, 0.05);
  if (i < 206) { const k = i - 174; return [-0.63 + floor(k / 8) * 0.35 + (k % 8) * 0.034, 0.22, PI / 2, 0.1, 0.9, 0]; }
  if (i < 222) return linie(-0.65, 0.42, 0.5, i - 206, 16, 0, 0.55); return kreis(0.62, -0.32, 0.13, i - 222, 18, 1, 0.09);
}
function tacho(i: number): Strich {
  if (i < 196) { const f = i / 195, w = PI * 0.86 + f * PI * 1.28, h = i % 3 === 0, l = (h ? 0.2 : 0.1) * (0.75 + f * 0.6), an = f < 0.72; return [cos(w) * (0.9 - l / 2), 0.2 + sin(w) * (0.9 - l / 2), w, l, an ? (h ? 1 : 0.6) : h ? 0.42 : 0.2, an ? 1 : 0]; }
  const w = PI * 0.86 + 0.72 * PI * 1.28; if (i < 222) { const r = 0.1 + ((i - 196) / 26) * 0.42; return [cos(w) * r, 0.2 + sin(w) * r, w, 0.02, 1, 0]; } return kreis(0, 0.2, 0.09, i - 222, 18, 0, 0.07);
}
const BLATT_GROSS = zug(rundeck(-0.78, -0.66, 1.56, 1.4, 0.1));
function kalender(i: number): Strich {
  if (i < 138) return quer(BLATT_GROSS, i, 138); if (i < 166) return linie(-0.74, -0.34, 1.48, i - 138, 28, 0, 0.8);
  if (i < 218) { const k = i - 166, z = floor(k / 3), sp = z % 6, r = floor(z / 6), an = z === 9; return [-0.5 + sp * 0.2, -0.1 + r * 0.24 + ((k % 3) - 1) * 0.032, 0, 0.085, an ? 1 : 0.5, an ? 1 : 0]; }
  return kreis(0.1, 0.14, 0.13, i - 218, 22, 1, 0.045);
}
const DOKUMENT = zug([[-0.6, -0.84], [0.34, -0.84], [0.62, -0.56], [0.62, 0.84], [-0.6, 0.84], [-0.6, -0.84]]);
const SCHRIFTZUG = zug(Array.from({ length: 60 }, (_, k) => { const f = k / 59; return [-0.36 + f * 0.78, 0.42 - sin(f * 21) * 0.13 * (1 - f * 0.72) - sin(f * 6) * 0.06] as Punkt; }));
function unterschrift(i: number): Strich {
  if (i < 118) return quer(DOKUMENT, i, 118); if (i < 166) { const k = i - 118, z = floor(k / 12); return linie(-0.38, -0.48 + z * 0.17, [0.5, 0.76, 0.76, 0.46][z], k % 12, 12, 0, 0.5); }
  if (i < 226) { const [x, y, w] = SCHRIFTZUG((i - 166) / 59.5); return [x, y, w, 0.05, 1, 1]; } return linie(-0.38, 0.62, 0.8, i - 226, 14, 0, 0.7);
}
const SEITE_L = zug([[0, -0.44], [-0.24, -0.56], [-0.6, -0.58], [-0.9, -0.5], [-0.9, 0.5], [-0.6, 0.42], [-0.24, 0.44], [0, 0.58]]);
function buch(i: number): Strich {
  if (i < 164) { const re = i >= 82, s = quer(SEITE_L, i % 82, 81.5); return re ? [-s[0], s[1], PI - s[2], s[3], s[4], s[5]] : s; } if (i < 180) return [0, -0.4 + (i - 164) * 0.062, PI / 2, 0.045, 0.8, 0];
  const k = i - 180, re = k >= 30, z = floor((k % 30) / 10); return linie(re ? 0.18 : -0.72, -0.28 + z * 0.2 + (re ? 0.02 : 0), re && z === 1 ? 0.54 : 0.5, k % 10, 10, re && z === 1 ? 1 : 0, re && z === 1 ? 1 : 0.55);
}
function wachstum(i: number): Strich {
  if (i < 210) { const s = floor(i / 30), k = i % 30, h = 0.34 + s * 0.17, x = -0.84 + s * 0.28; const sp = k % 5, r = floor(k / 5), y = 0.7 - ((r + 0.5) / 6) * h; return [x + (sp - 2) * 0.034, y, PI / 2, (h / 6) * 0.8, s > 4 ? 1 : 0.8 - (sp % 2) * 0.35, s > 4 ? 1 : 0]; }
  return linie(-0.96, 0.8, 1.92, i - 210, 30, 0, 0.6);
}

export const FIGUREN: Record<Figur, (i: number, l: Lage) => Strich> = { uhr, haken, band, absicherung, sparen, altersvorsorge, familie, immobilie, finanzierung, zusatz, ueberblick, stimme, buero, video, schloss, lupe, brief, karte, tacho, kalender, unterschrift, buch, wachstum };
/** Jedes Thema hat sein Bild; ein unbekanntes Thema bekommt das Zifferblatt. */
export const figurFuer = (key: string | null | undefined): Figur => (key && key in FIGUREN ? (key as Figur) : "uhr");
