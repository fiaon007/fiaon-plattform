// ═══════════════════════════════════════════════════════════════════════════
// DER ANFLUG AUF MIAMI BEI NACHT: DER ZEICHNER (E-698, Startseite Teil 2, 01.01.2027)
//
// Der Blick aus dem Flugzeug kurz vor der Landung: vorn der dunkle Atlantik, dann Miami Beach, die Brücken über die Bucht, Downtown und dahinter
// das Lichterraster bis zu den Everglades. Gerechnet wird eine echte Kamera über einem echten Gelände (gelaende.ts): Beim Näherkommen wachsen
// die nahen Lichter schneller als die fernen. Horizont und Strand bleiben dabei auf ihrer Höhe stehen, das Bild liegt ruhig.
// Zwei Leinwände: unten Himmel, Wasser und Land, darüber nur die Lichter. So kann das Licht ausstrahlen, ohne den Grund aufzuhellen.
// Gezeichnet wird nur, solange der Anflug läuft; danach steht das Bild still.
// ═══════════════════════════════════════════════════════════════════════════
import { FESTLAND, INSELN, stadtLichter, STRANDINSEL, type Blick } from "./gelaende";

export interface AnflugLage {
  /** Höhe des Horizonts und des Strands in Bildpunkten. */
  horizont: number; strand: number;
  /** Wo Downtown im Bild steht (0 links … 1 rechts). */
  mitte: number;
}
export interface AnflugBild { zeichne(p: number): void; lichter: number }

/** Höchstens so viele Bildpunkte je Leinwand: scharf genug für einzelne Laternen, leicht genug für alte Telefone. */
const PUNKTE_MAX = 3_000_000;
const TOENE = ["255,226,192", "255,246,234", "206,225,255"] as const;
/** Erdkrümmung: Um so viel sinkt der Boden in der Ferne unter die Ebene (km je km², mit Strahlenbrechung). */
const KRUMM = 1 / 15300;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const klemme = (t: number, a = 0, b = 1) => (t < a ? a : t > b ? b : t);

interface Kamera { x: number; y: number; z: number; f: number; cx: number; h: number; dx: number; dy: number }

function flaeche(breite: number, hoehe: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(breite)); c.height = Math.max(1, Math.round(hoehe));
  return [c, c.getContext("2d")];
}
function hofBild(ton: string): HTMLCanvasElement {
  const [c, g] = flaeche(48, 48);
  if (!g) return c;
  const v = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  v.addColorStop(0, `rgba(${ton},.95)`); v.addColorStop(0.08, `rgba(${ton},.46)`); v.addColorStop(0.3, `rgba(${ton},.1)`); v.addColorStop(1, `rgba(${ton},0)`);
  g.fillStyle = v; g.fillRect(0, 0, 48, 48);
  return c;
}
/** Der Lichtstreif auf dem Wasser: oben hell, nach unten verlöschend, von Wellen zerteilt. */
function streifBild(ton: string, versatz: number): HTMLCanvasElement {
  const [c, g] = flaeche(3, 72);
  if (g) for (let y = 0; y < 72; y++) { g.fillStyle = `rgba(${ton},${(Math.pow(1 - y / 72, 1.7) * (0.3 + 0.7 * Math.abs(Math.sin(y * 0.9 + versatz + Math.sin(y * 0.31) * 2)))).toFixed(3)})`; g.fillRect(0, y, 3, 1); }
  return c;
}

/** Baut das Bild in Etappen (../etappen.ts): Die Stadt wird gestreut, während die Seite weiter flüssig scrollt. */
export function* anflugBild(grundC: HTMLCanvasElement, lichtC: HTMLCanvasElement, vw: number, vh: number, lage: AnflugLage): Generator<undefined, AnflugBild | null, undefined> {
  const a = grundC.getContext("2d"), g = lichtC.getContext("2d");
  if (!a || !g) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, vw < 700 ? 1.75 : 2, Math.sqrt(PUNKTE_MAX / (vw * vh)));
  // Die Lichter stehen nur bis unter die Spiegelung; der Rest der Bühne ist dunkles Wasser.
  const lh = Math.min(vh, Math.round(lage.strand + (lage.strand - lage.horizont) * 1.5));
  grundC.width = Math.round(vw * dpr); grundC.height = Math.round(vh * dpr);
  lichtC.width = Math.round(vw * dpr); lichtC.height = Math.round(lh * dpr);
  lichtC.style.height = `${lh}px`;
  const [klein, kg] = flaeche((vw * dpr) / 5, (lh * dpr) / 5), [winzig, wg] = flaeche((vw * dpr) / 20, (lh * dpr) / 20);

  // Die Kamera endet 7,6 km vor dem Strand. Ihre Höhe folgt aus der Bühne, damit Horizont und Strand sitzen; der Horizont liegt
  // wegen der Erdkrümmung ein Stück unter der Waagrechten (2·f·√(z·KRUMM)).
  const mobil = vw < 700, NAH = mobil ? 7 : 7.6, FERN = mobil ? 9.8 : 11.4, STRAND_X = 6.1;
  const f = mobil ? 620 : klemme(vw * 1.06, 900, 1500);
  const gier = ((mobil ? 262 : 258) * Math.PI) / 180, dx = Math.sin(gier), dy = Math.cos(gier);
  const kamera = (t: number): Kamera => {
    const d = lerp(FERN, NAH, t), x = STRAND_X + d * 0.985, m = ((lage.mitte - 0.5) * vw - lerp(0.05, 0, t) * vw) / f;
    let z = 1, h = lage.horizont;
    for (let i = 0; i < 8; i++) { h = lage.horizont - 2 * f * Math.sqrt(z * KRUMM); z = Math.max(0.05, ((lage.strand - h) * d) / f - d * d * KRUMM); }
    // Seitlich so gestellt, dass Downtown am Ende an seinem Platz steht; auf dem Weg dorthin eine leichte Kurve.
    return { x, y: -0.4 - (-x * (dy - m * dx)) / (dx + m * dy), z, f, cx: vw / 2, h, dx, dy };
  };
  const ende = kamera(1);
  const vor = (x: number, y: number, k: Kamera) => (x - k.x) * k.dx + (y - k.y) * k.dy;
  const quer = (x: number, y: number, k: Kamera) => (x - k.x) * k.dy - (y - k.y) * k.dx;
  const bildX = (x: number, y: number, k: Kamera, d: number) => k.cx + (k.f * quer(x, y, k)) / d;
  const bildY = (h: number, k: Kamera, d: number) => k.h + (k.f * (k.z + d * d * KRUMM - h)) / d;
  const blick: Blick = {
    hin: (x, y) => { const d = Math.max(0.5, vor(x, y, ende)); return [bildX(x, y, ende, d), bildY(0, ende, d), d]; },
    rueck: (X, Y) => { const d = (ende.f * ende.z) / Math.max(1, Y - ende.h), s = ((X - ende.cx) * d) / ende.f; return [ende.x + d * ende.dx + s * ende.dy, ende.y + d * ende.dy - s * ende.dx]; },
    breite: vw, fern: bildY(0, ende, 36), kueste: bildY(0, ende, 12.6),
  };
  const streuen = stadtLichter(mobil ? 0.5 : 1, blick);
  let teil = streuen.next();
  while (!teil.done) { yield; teil = streuen.next(); }
  const { lichter: L, tuerme } = teil.value;
  yield;

  // Helligkeit am Ende des Flugs (Abstand, Dunst), in Stufen sortiert: So braucht jedes Bild nur wenige Farbwechsel.
  const STUFEN = 10, G = STUFEN * 3;
  const sortiere = (von: number, bis: number) => {
    const gruppe = new Int16Array(bis - von), zahl = new Int32Array(G + 1);
    for (let i = von; i < bis; i++) {
      const d = vor(L.x[i], L.y[i], ende);
      if (d < 2) { gruppe[i - von] = -1; continue; }
      const hell = L.kraft[i] * Math.pow(9 / d, 0.62) * Math.exp(-Math.max(0, d - 12) / 46);
      const j = Math.min(STUFEN - 1, Math.floor(klemme(hell / 1.35) * STUFEN)) * 3 + L.ton[i];
      gruppe[i - von] = j; zahl[j + 1]++;
    }
    for (let j = 1; j <= G; j++) zahl[j] += zahl[j - 1];
    const ordnung = new Int32Array(zahl[G]), platz = zahl.slice();
    for (let i = von; i < bis; i++) if (gruppe[i - von] >= 0) ordnung[platz[gruppe[i - von]]++] = i;
    return { zahl, ordnung };
  };
  const boden = sortiere(0, L.abTurm), fenster = sortiere(L.abTurm, L.n);
  yield;
  const mitHof: number[] = [], amStrand: number[] = [], amUfer: number[] = [];
  for (let i = 0; i < L.n; i++) {
    if (L.hof[i]) mitHof.push(i);
    if (L.wasser[i] === 1 && i % 5 < 2) amStrand.push(i); else if (L.wasser[i] === 2 && i % 4 === 0) amUfer.push(i);
  }
  const hoefe = TOENE.map(hofBild), streifen = TOENE.map((t, i) => streifBild(t, i * 2.1));
  const sand = STRANDINSEL.slice(0, Math.floor(STRANDINSEL.length * 0.5));

  const umriss = (k: Kamera, l: readonly (readonly [number, number])[], zu: boolean) => {
    a.beginPath();
    l.forEach(([x, y], i) => { const d = Math.max(0.4, vor(x, y, k)), X = bildX(x, y, k, d), Y = bildY(0, k, d); if (i) a.lineTo(X, Y); else a.moveTo(X, Y); });
    if (zu) a.closePath();
  };
  const gestreut = (k: Kamera, { zahl, ordnung }: { zahl: Int32Array; ordnung: Int32Array }, nah: number, fein: number) => {
    for (let j = 0; j < G; j++) {
      const von = zahl[j], bis = zahl[j + 1];
      if (von === bis) continue;
      const hell = (Math.floor(j / 3) + 0.5) / STUFEN;
      g.globalAlpha = Math.min(1, 0.1 + hell * 1.05) * nah;
      g.fillStyle = `rgb(${TOENE[j % 3]})`;
      const r0 = (0.36 + hell * 0.46) * fein * Math.max(0.86, k.f / 1270);
      for (let q = von; q < bis; q++) {
        const i = ordnung[q], d = vor(L.x[i], L.y[i], k);
        if (d < 1) continue;
        const X = bildX(L.x[i], L.y[i], k, d);
        if (X < -3 || X > vw + 3) continue;
        const r = r0 * Math.min(1.5, Math.max(0.8, Math.sqrt(10 / d)));
        g.fillRect(X - r, bildY(L.h[i], k, d) - r, r * 2, r * 2);
      }
    }
  };
  /** Ein Licht in der Höhe h steht gespiegelt unter der Wasserlinie; die Wellen ziehen es nach vorn in die Länge. */
  const spiegeln = (k: Kamera, liste: readonly number[], lang: number, kraft: number) => {
    for (const i of liste) {
      const d = vor(L.x[i], L.y[i], k), X = bildX(L.x[i], L.y[i], k, d);
      if (d < 1 || X < -4 || X > vw + 4) continue;
      g.globalAlpha = kraft * Math.min(1, 0.25 + L.kraft[i] * 0.55);
      g.drawImage(streifen[L.ton[i]], X - 0.6, bildY(0, k, d) + 2.5, 1.2, (lang + L.h[i] * lang * 9) * (k.f / 1270) * (9 / d));
    }
  };

  return {
    lichter: L.n,
    zeichne(p) {
      const t = 1 - Math.pow(1 - klemme(p), 2.6), k = kamera(t), nah = 0.74 + 0.26 * t, hz = lage.horizont, tiefe = lage.strand - hz;
      // ── Grund ──
      a.setTransform(dpr, 0, 0, dpr, 0, 0);
      a.globalAlpha = 1;
      a.clearRect(0, 0, vw, vh);
      // Wasser: spiegelt den Himmel, nach vorn hin wird es Nacht.
      const meer = a.createLinearGradient(0, hz, 0, lage.strand + tiefe * 1.6);
      meer.addColorStop(0, "rgba(62,100,172,0)"); meer.addColorStop(0.1, "rgba(62,100,172,.3)"); meer.addColorStop(0.42, "rgba(40,76,142,.3)"); meer.addColorStop(1, "rgba(16,36,76,0)");
      a.fillStyle = meer; a.fillRect(0, hz, vw, vh - hz);
      // Land: dunkler als das Wasser. Das Licht kommt von den Straßen.
      a.fillStyle = "#0a1530";
      umriss(k, FESTLAND, true); a.fill();
      for (const l of INSELN) { umriss(k, l, true); a.fill(); }
      // Der Strand, vom Licht der Hotels gestreift.
      umriss(k, sand, false); a.strokeStyle = "rgba(255,226,190,.13)"; a.lineWidth = 2; a.stroke();
      // Dunst über der Stadt: Himmel und Erde gehen ineinander über, kein Strich am Horizont.
      const dunst = a.createLinearGradient(0, 0, 0, hz + tiefe * 0.6), q = hz / (hz + tiefe * 0.6);
      dunst.addColorStop(0, "rgba(58,98,172,0)"); dunst.addColorStop(q * 0.6, "rgba(70,112,190,.12)"); dunst.addColorStop(q * 0.86, "rgba(104,144,214,.27)"); dunst.addColorStop(q, "rgba(118,156,224,.34)");
      dunst.addColorStop(q + (1 - q) * 0.1, "rgba(112,152,220,.32)"); dunst.addColorStop(q + (1 - q) * 0.3, "rgba(92,132,204,.2)"); dunst.addColorStop(1, "rgba(60,100,176,0)");
      a.fillStyle = dunst; a.fillRect(0, 0, vw, hz + tiefe * 0.6);
      const cx = lage.mitte * vw, cy = hz + tiefe * 0.34, schein = a.createRadialGradient(cx, cy, 0, cx, cy, vw * 0.34);
      schein.addColorStop(0, "rgba(255,226,196,.14)"); schein.addColorStop(0.4, "rgba(190,206,240,.07)"); schein.addColorStop(1, "rgba(150,180,235,0)");
      a.save(); a.translate(0, cy); a.scale(1, 0.34); a.translate(0, -cy); a.fillStyle = schein; a.fillRect(0, cy - vw, vw, vw * 2); a.restore();

      // ── Lichter ──
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.clearRect(0, 0, vw, lh);
      g.globalCompositeOperation = "lighter";
      spiegeln(k, amUfer, 13, 0.2 * nah);
      gestreut(k, boden, nah, 1);
      spiegeln(k, amStrand, 26, 0.24 * nah);
      // Türme: erst nimmt der dunkle Körper das Licht dahinter weg, dann leuchten seine Fenster.
      g.globalCompositeOperation = "destination-out";
      g.globalAlpha = 0.8;
      for (const e of tuerme) {
        const d = vor(e.x, e.y, k), X = bildX(e.x, e.y, k, d), br = Math.max(1.1, (k.f * e.b) / d), oben = bildY(e.h, k, d);
        if (X > -6 && X < vw + 6) g.fillRect(X - br, oben, br * 2, bildY(0, k, d) - oben);
      }
      g.globalCompositeOperation = "lighter";
      gestreut(k, fenster, mobil ? nah * 0.78 : nah, mobil ? 0.84 : 0.94);
      for (const i of mitHof) {
        const d = vor(L.x[i], L.y[i], k), X = bildX(L.x[i], L.y[i], k, d), r = 6 * Math.min(1.5, Math.sqrt(10 / d));
        if (X < -20 || X > vw + 20) continue;
        g.globalAlpha = 0.66 * nah;
        g.drawImage(hoefe[L.ton[i]], X - r, bildY(L.h[i], k, d) - r, r * 2, r * 2);
      }
      // Ausstrahlen: dasselbe Licht, zweimal verkleinert, weich darübergelegt.
      if (kg && wg) {
        kg.globalCompositeOperation = wg.globalCompositeOperation = "copy";
        kg.imageSmoothingQuality = wg.imageSmoothingQuality = g.imageSmoothingQuality = "high";
        kg.drawImage(lichtC, 0, 0, klein.width, klein.height);
        wg.drawImage(klein, 0, 0, winzig.width, winzig.height);
        g.globalAlpha = 0.5; g.drawImage(klein, 0, 0, vw, lh);
        g.globalAlpha = 0.6; g.drawImage(winzig, 0, 0, vw, lh);
      }
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
    },
  };
}
