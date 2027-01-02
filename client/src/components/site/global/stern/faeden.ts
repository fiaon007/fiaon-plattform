// ═══════════════════════════════════════════════════════════════════════════
// ACHT FÄDEN — DIE ZEICHNUNG (E-698 Teil 2, 01.01.2027)
//
// Jeder Faden hat zwei Lagen: lose (er irrt durch die Mitte und verknotet sich mit den anderen) und straff (er läuft von Ihnen durch die
// Nabe zu seiner Stelle). Beide Lagen sind gleich viele Punkte in gleichen Abständen; dazwischen wird gerechnet. Die Spannung beginnt an der
// Nabe und läuft nach außen: Dort, wo gegriffen wird, liegt der Faden zuerst glatt, zuletzt richtet sich die Karte an seinem Ende auf.
// Reine Rechnung ohne Browser, damit sie prüfbar bleibt.
// ═══════════════════════════════════════════════════════════════════════════
export type Punkt = readonly [number, number];
/** Punkte je Faden. */
export const N = 150;

export interface Faden {
  lose: Float32Array;
  straff: Float32Array;
  /** Der straffe Faden als genauer Pfad mit runden Ecken (Endbild). */
  pfad: string;
  /** Wo auf dem Faden die Nabe liegt (0 … 1). */
  nabe: number;
}

const zwischen = (a: number, b: number, q: number) => a + (b - a) * q;
export const klemme = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Ein dichter Streckenzug in genau N Punkten mit gleichem Abstand. */
function gleichmaessig(p: readonly Punkt[]): Float32Array {
  const weg = [0];
  for (let i = 1; i < p.length; i++) weg.push(weg[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const aus = new Float32Array(N * 2), lang = weg[weg.length - 1];
  for (let k = 0, i = 1; k < N; k++) {
    const s = (lang * k) / (N - 1);
    while (i < p.length - 1 && weg[i] < s) i++;
    const q = klemme((s - weg[i - 1]) / (weg[i] - weg[i - 1] || 1));
    aus[2 * k] = zwischen(p[i - 1][0], p[i][0], q); aus[2 * k + 1] = zwischen(p[i - 1][1], p[i][1], q);
  }
  return aus;
}

/** Eine weiche Kurve durch alle Punkte (Catmull-Rom, nach Abstand gewichtet: So bildet sich an engen Stellen keine Spitze). */
function weich(p: readonly Punkt[]): Punkt[] {
  const aus: Punkt[] = [], m = (a: Punkt, b: Punkt, ta: number, tb: number, t: number): Punkt => {
    const q = (t - ta) / (tb - ta || 1);
    return [zwischen(a[0], b[0], q), zwischen(a[1], b[1], q)];
  };
  const spiegel = (a: Punkt, b: Punkt): Punkt => [2 * a[0] - b[0], 2 * a[1] - b[1]];
  for (let i = 0; i < p.length - 1; i++) {
    const b = p[i], c = p[i + 1], a = p[i - 1] ?? spiegel(b, c), d = p[i + 2] ?? spiegel(c, b);
    const weg = (u: Punkt, v: Punkt) => Math.sqrt(Math.hypot(v[0] - u[0], v[1] - u[1])) || 1;
    const t0 = 0, t1 = t0 + weg(a, b), t2 = t1 + weg(b, c), t3 = t2 + weg(c, d);
    for (let k = 0; k < 24; k++) {
      const t = zwischen(t1, t2, k / 24), a1 = m(a, b, t0, t1, t), a2 = m(b, c, t1, t2, t), a3 = m(c, d, t2, t3, t);
      aus.push(m(m(a1, a2, t0, t2, t), m(a2, a3, t1, t3, t), t1, t2, t));
    }
  }
  aus.push(p[p.length - 1]);
  return aus;
}

/** Ein eckiger Weg mit runden Ecken: als Pfad und als dichter Streckenzug. */
function eckig(p: readonly Punkt[], radius: number): { pfad: string; zug: Punkt[] } {
  const z = (v: number) => v.toFixed(1);
  let pfad = `M${z(p[0][0])} ${z(p[0][1])}`;
  const zug: Punkt[] = [p[0]];
  for (let k = 1; k < p.length - 1; k++) {
    const [ax, ay] = p[k - 1], [bx, by] = p[k], [cx, cy] = p[k + 1];
    const l1 = Math.hypot(bx - ax, by - ay) || 1, l2 = Math.hypot(cx - bx, cy - by) || 1, r = Math.min(radius, l1 / 2, l2 / 2);
    const i: Punkt = [bx - ((bx - ax) / l1) * r, by - ((by - ay) / l1) * r], o: Punkt = [bx + ((cx - bx) / l2) * r, by + ((cy - by) / l2) * r];
    pfad += `L${z(i[0])} ${z(i[1])}Q${z(bx)} ${z(by)} ${z(o[0])} ${z(o[1])}`;
    for (let q = 0; q <= 1.0001; q += 0.125) zug.push([(1 - q) * (1 - q) * i[0] + 2 * q * (1 - q) * bx + q * q * o[0], (1 - q) * (1 - q) * i[1] + 2 * q * (1 - q) * by + q * q * o[1]]);
  }
  const e = p[p.length - 1];
  zug.push(e);
  return { pfad: `${pfad}L${z(e[0])} ${z(e[1])}`, zug };
}

export function baueFaden(lose: readonly Punkt[], straff: readonly Punkt[], radius: number, nabeY: number): Faden {
  const { pfad, zug } = eckig(straff, radius), s = gleichmaessig(zug);
  let nabe = 0;
  for (let k = 0; k < N; k++) if (s[2 * k + 1] >= nabeY) { nabe = k / (N - 1); break; }
  return { lose: gleichmaessig(weich(lose)), straff: s, pfad, nabe };
}

// ── Die Uhr: Sekunden ab dem Griff ────────────────────────────────────────────
/** Ein Punkt braucht so lange von lose nach straff. */
const ZUG = 0.54;
/** So lange läuft die Spannung von der Nabe bis ans Ende. */
const LAUF = 0.2;
/** Versatz von Faden zu Faden. */
const VERSATZ = 0.018;
/** So lange wird gegriffen, bevor es zieht. */
const GRIFF = 0.08;
export const DAUER = GRIFF + 7 * VERSATZ + LAUF + ZUG;

/** cubic-bezier(.65, 0, .35, 1) als Näherung: weich los, weich an. */
const kurve = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2);
/** Wie straff ein Punkt des Fadens `n` zur Zeit t ist; `fern` = Abstand zur Nabe als Anteil (0 … 1). */
export const spannung = (t: number, n: number, fern: number) => kurve(klemme((t - GRIFF - n * VERSATZ - LAUF * fern) / ZUG));
/** Die Nabe erscheint, sobald gegriffen wird. */
export const griff = (t: number) => 1 - Math.pow(1 - klemme(t / 0.24), 3);

/** Der Faden zur Zeit t als Pfad. */
export function fadenBei(f: Faden, t: number, n: number): string {
  if (t >= DAUER) return f.pfad;
  const weit = Math.max(f.nabe, 1 - f.nabe) || 1;
  // Von Mitte zu Mitte, der Punkt selbst ist der Zug der Kurve: So hat der Faden nirgends einen Knick.
  let d = "", ax = 0, ay = 0;
  for (let k = 0; k < N; k++) {
    const e = spannung(t, n, Math.abs(k / (N - 1) - f.nabe) / weit);
    const x = zwischen(f.lose[2 * k], f.straff[2 * k], e), y = zwischen(f.lose[2 * k + 1], f.straff[2 * k + 1], e);
    if (k === 0) d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
    else if (k > 1) d += `Q${ax.toFixed(1)} ${ay.toFixed(1)} ${((ax + x) / 2).toFixed(1)} ${((ay + y) / 2).toFixed(1)}`;
    ax = x; ay = y;
  }
  d += `L${ax.toFixed(1)} ${ay.toFixed(1)}`;
  return d;
}
