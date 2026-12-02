// ═══════════════════════════════════════════════════════════════════════════
// KARTENKERN: DATEN LADEN UND ENTPACKEN (E-542, Kern, 01.12.2026)
//
// Die Kartendaten (≈ 25 KB über die Leitung, Brotli) liegen in client/src/lib/karten/ueberfahrt-daten.ts und kommen
// NUR per dynamischem import() — Vite macht daraus einen eigenen Bündel-Teil mit Prüfsummen-Namen, den der Browser
// ein Jahr behält. Der Abruf startet, sobald jemand ladeKartendaten() ruft (am besten früh, z. B. auf Modulebene des
// Hero, während noch das Ladebild steht). Einmal entpackt bleibt alles im Modul-Speicher: Wer auf die Seite
// zurückkehrt, entpackt nicht neu (kartendatenSofort()).
//
// Entpacken: Differenzen aufsummieren, durch 50 teilen → Float32Array (x, y, x, y, …). Lange Linien werden in Stücke
// zu 90 Punkten geteilt, jedes mit Rahmen — so zeichnet die Karte nur, was im Bild liegt.
// ═══════════════════════════════════════════════════════════════════════════
import type { UeberfahrtKarteRoh } from "@/lib/karten/ueberfahrt-daten";
import { weg, type Punkt, type Weg } from "./projektion";
import { schmuckLaden } from "../schmuck-laden";

/** Ein Linienstück: Punkte (x, y, x, y, …) und sein Rahmen [x0, y0, x1, y1] in Mercator-Einheiten. */
export interface Stueck { readonly p: Float32Array; readonly b: readonly [number, number, number, number] }

export type KartenStaat = "delaware" | "florida" | "wyoming";
/** Reihenfolge der Staaten in den Rohdaten (Feld st). */
export const KARTEN_STAATEN: readonly KartenStaat[] = ["delaware", "florida", "wyoming"];

export interface KartenDaten {
  land: readonly Stueck[];
  kueste: readonly Stueck[];
  grenzen: readonly Stueck[];
  netz: readonly Stueck[];
  /** Deutschland + Schweiz als Fläche. */
  dach: readonly Stueck[];
  /** Die Außenkante von Deutschland + Schweiz als Wege — der längste zuerst (der „eine Strich“). */
  dachRand: readonly Weg[];
  staaten: Readonly<Record<KartenStaat, readonly Stueck[]>>;
  /** Punkte insgesamt (ohne dachRand) — für den Prüfstand. */
  punkte: number;
}

export const KARTEN_MASSSTAB = 50;
/** Länge der Stücke, in die lange Linien geteilt werden. */
export const STUECK_PUNKTE = 90;

/** Ein kodierter Text → Float32Array mit Mercator-Koordinaten. */
export function entpacke(s: string, massstab = KARTEN_MASSSTAB): Float32Array {
  const a = s.split(",");
  const f = new Float32Array(a.length);
  let x = 0, y = 0;
  for (let i = 0; i + 1 < a.length; i += 2) {
    x += +a[i]; y += +a[i + 1];
    f[i] = x / massstab; f[i + 1] = y / massstab;
  }
  return f;
}

export function rahmen(f: Float32Array): [number, number, number, number] {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < f.length; i += 2) {
    if (f[i] < x0) x0 = f[i];
    if (f[i] > x1) x1 = f[i];
    if (f[i + 1] < y0) y0 = f[i + 1];
    if (f[i + 1] > y1) y1 = f[i + 1];
  }
  return [x0, y0, x1, y1];
}

/** Linien entpacken; mit `stueck` werden lange Linien in überlappende Stücke geteilt (letzter Punkt = erster des nächsten). */
export function zerlege(liste: readonly string[], stueck?: number): Stueck[] {
  const aus: Stueck[] = [];
  for (const s of liste) {
    const f = entpacke(s);
    if (!stueck || f.length <= stueck * 2) { aus.push({ p: f, b: rahmen(f) }); continue; }
    for (let i = 0; i < f.length - 2; i += (stueck - 1) * 2) {
      const t = f.subarray(i, Math.min(f.length, i + stueck * 2));
      aus.push({ p: t, b: rahmen(t) });
    }
  }
  return aus;
}

const flaechenLaenge = (f: Float32Array): number => {
  let l = 0;
  for (let i = 2; i < f.length; i += 2) l += Math.hypot(f[i] - f[i - 2], f[i + 1] - f[i - 1]);
  return l + Math.hypot(f[0] - f[f.length - 2], f[1] - f[f.length - 1]);
};

/** Rohdaten → fertige Kartendaten. */
export function kartendatenAus(roh: UeberfahrtKarteRoh): KartenDaten {
  const zaehle = (l: readonly string[]) => l.reduce((n, s) => n + s.split(",").length / 2, 0);
  // Außenkante: dieselben Ringe wie die Fläche, der längste zuerst — nur er zieht sich als Strich, die übrigen
  // (Inseln) erscheinen zusammen, sobald der Strich steht. Ihre Reihenfolge hat keine Wirkung.
  const ringe = roh.dach.map((s) => entpacke(s)).map((f) => ({ f, l: flaechenLaenge(f) })).sort((a, b) => b.l - a.l);
  const dachRand = ringe.map(({ f }) => {
    const pts: Punkt[] = [];
    for (let i = 0; i < f.length; i += 2) pts.push([f[i], f[i + 1]]);
    pts.push(pts[0]);
    return weg(pts);
  });
  const staaten = {} as Record<KartenStaat, Stueck[]>;
  KARTEN_STAATEN.forEach((k, i) => { staaten[k] = zerlege(roh.st[i] ?? []); });
  return {
    land: zerlege(roh.land),
    kueste: zerlege(roh.kueste, STUECK_PUNKTE),
    grenzen: zerlege(roh.grenzen, STUECK_PUNKTE),
    netz: zerlege(roh.staatenNetz, STUECK_PUNKTE),
    dach: zerlege(roh.dach),
    dachRand,
    staaten,
    punkte: zaehle(roh.land) + zaehle(roh.kueste) + zaehle(roh.grenzen) + zaehle(roh.staatenNetz) + zaehle(roh.dach) + roh.st.reduce((n, l) => n + zaehle(l), 0),
  };
}

let fertig: KartenDaten | null = null;
let laeuft: Promise<KartenDaten> | null = null;

/**
 * Lädt die Kartendaten (eigener Bündel-Teil) und entpackt sie einmal. Mehrfach rufen ist billig (ein Versprechen).
 * Schlägt der Abruf fehl (z. B. nach einem Deploy), wird beim nächsten Ruf neu versucht.
 */
export function ladeKartendaten(): Promise<KartenDaten> {
  if (fertig) return Promise.resolve(fertig);
  if (!laeuft) {
    laeuft = schmuckLaden("ueberfahrt-daten", () => import("@/lib/karten/ueberfahrt-daten"))
      .then((m) => (fertig = kartendatenAus(m.UEBERFAHRT_KARTE)))
      .catch((e: unknown) => { laeuft = null; throw e; });
  }
  return laeuft;
}

/** Die Daten, wenn sie schon da sind — sonst null (für ein Bild ohne Warten beim Zurückkehren). */
export const kartendatenSofort = (): KartenDaten | null => fertig;
