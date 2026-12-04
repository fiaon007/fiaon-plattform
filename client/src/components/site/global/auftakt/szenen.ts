// ═══════════════════════════════════════════════════════════════════════════
// DIE SZENEN DER AUFTAKTE — AUS PLAN UND GEMESSENEM KOPF WIRD EIN BILD (E-542 Bau-3, A1, 03.12.2026)
//
// Eine Welt, viele Szenen: Jede Unterseite nennt nur kamera × start × ziel × extra (typen.ts). Hier wird daraus
//   szenenPlan()   was es auf der Karte gibt — Fäden, Zuflüsse, Umriss des Startlands, Namen (ohne Maße, reine Daten)
//   szenenLage()   wo es liegt — die Kamerafahrt, der Landepunkt unter dem Gegenstand, das Lot, aus den Maßen der Seite
// Reine Funktionen, ohne Browser prüfbar. Wann sich was bewegt, steht in szenen-zeiten.ts; die Striche zieht szenen-zeichner.ts.
//
// So unterscheiden sich die Kameras auf den ersten Blick:
//   fahrt   erst nah am Startland (die Kontur zieht sich), dann fliegt die Kamera mit dem Licht hinüber und steht dicht an der Küste
//   totale  die ganze Strecke in einem Bild: beide Kontinente klein, ein langer Faden von Punkt zu Punkt
//   nah     ganz dicht am Ziel: ein großer Umriss mit Schraffur, der Faden kommt von oben rechts herein
//   atlas   flach von oben wie ein Atlasblatt: Gradnetz und Gradzahlen tragen das Bild, kein Flug
// Die Kamera fährt nicht auf Schienen aus Zahlen je Bildschirm: Landepunkt und Maßstab hängen am Platz des Gegenstands.
// ═══════════════════════════════════════════════════════════════════════════
import type { AuftaktSprache, AuftaktSzene } from "./typen";
import { entpacke, rahmen, type KartenStaat, type Stueck } from "../karte/daten";
import { ORTE, type Stadt } from "../karte/orte";
import {
  grosskreis, kameraSetzen, klemme, lerp, merc, mercY, neueKamera, projiziere, totale, weg, zufluss,
  type Buehne, type Einstellung, type LonLat, type Punkt, type Weg,
} from "../karte/projektion";
import type { Rechteck } from "../karte/zeichnen";
import { LAENDER_KARTE, type Landumriss } from "@/lib/karten/laender-daten";
import { KARTEN_WOERTER, UEBERFAHRT_STAATEN } from "@shared/fiaon-global-ueberfahrt";
import { AUFTAKT_BUEHNE_WOERTER } from "@/i18n/global-auftakt-buehne";

// ═══ Orte ═══════════════════════════════════════════════════════════════════
interface StartPlan {
  /** Wo der Faden abhebt. */
  treff: LonLat;
  staedte: readonly Stadt[];
  umriss: Landumriss | "dach";
  /** Mitte und Maßstab für das erste Bild der Fahrt (Rechner) — so steht das Land ganz im freien Teil der Bühne. */
  mitte: LonLat; ppg: number;
}
const START: Readonly<Record<Exclude<AuftaktSzene["start"], "usa">, StartPlan>> = {
  dach: { treff: ORTE.treff, staedte: ["frankfurt", "muenchen", "zuerich"], umriss: "dach", mitte: [10.2, 49.9], ppg: 31 },
  de: { treff: [9.9, 49.35], staedte: ["frankfurt", "muenchen"], umriss: "de", mitte: [10.3, 50.7], ppg: 33 },
  ch: { treff: ORTE.zuerich, staedte: ["zuerich"], umriss: "ch", mitte: [8.3, 46.9], ppg: 70 },
  at: { treff: ORTE.wien, staedte: ["wien"], umriss: "at", mitte: [13.4, 47.6], ppg: 48 },
};
/** Landepunkte. „usa“ = über der Mitte des Landes, kein Staat gewählt. */
const ZIEL: Readonly<Record<AuftaktSzene["ziel"], { ort: LonLat; staat: KartenStaat | null }>> = {
  delaware: { ort: ORTE.dover, staat: "delaware" },
  florida: { ort: ORTE.florida, staat: "florida" },
  wyoming: { ort: ORTE.wyoming, staat: "wyoming" },
  miami: { ort: ORTE.miami, staat: "florida" },
  london: { ort: ORTE.london, staat: null },
  usa: { ort: [-97.2, 39.4], staat: null },
};
const STAAT_ORT: Readonly<Record<KartenStaat, LonLat>> = { delaware: ORTE.dover, florida: ORTE.florida, wyoming: ORTE.wyoming };

const umrissSpeicher = new Map<Landumriss, { flaeche: Stueck[]; rand: Weg[] }>();
/** Der Umriss eines Landes als Fläche und als Strich (das Festland zuerst, danach die Inseln). */
export function landumriss(l: Landumriss): { flaeche: Stueck[]; rand: Weg[] } {
  let u = umrissSpeicher.get(l);
  if (!u) {
    const ringe = LAENDER_KARTE[l].map((s) => entpacke(s));
    u = {
      flaeche: ringe.map((p) => ({ p, b: rahmen(p) })),
      rand: ringe.map((f) => { const pts: Punkt[] = []; for (let i = 0; i < f.length; i += 2) pts.push([f[i], f[i + 1]]); pts.push(pts[0]); return weg(pts); }),
    };
    umrissSpeicher.set(l, u);
  }
  return u;
}

// ═══ Der Plan einer Szene (ohne Maße) ═══════════════════════════════════════
/** licht = der leuchtende Faden mit Licht an der Spitze · fein = dünner Faden ohne Licht · knoten = dünn, mit acht Schlingen. */
export interface FadenPlan { weg: Weg; hoch: number; art: "licht" | "fein" | "knoten"; /** Welche Zahl des Drehbuchs ihn zieht. */ zahl: "p" | "p1" | "p2" }

export interface NamePlan {
  schluessel: string;
  text: string;
  /** Kleine zweite Zeile (nur „zwei-laender“). */
  zusatz?: string;
  /** Die Städte der Herkunft einzeln: Reicht der Platz am Rand nicht für eine Zeile, stehen sie untereinander wie in einer Kartenlegende. */
  teile?: readonly string[];
  /** stadt = Startstadt (nur im ersten Bild) · ziel = am Landepunkt · staat = einer der drei · meer · land = weit gesperrt im Land · schild = Herkunft (Rand oder unter dem Start) · weg = am Ende eines der drei Wege. */
  art: "stadt" | "ziel" | "staat" | "meer" | "land" | "schild" | "weg";
  ort: LonLat;
  /** Welche Zahl des Drehbuchs ihn zeigt. */
  zahl: "o0" | "o1" | "o2" | "name" | "st0" | "st1" | "st2" | "meer" | "schild";
}

export interface SzenenPlan {
  szene: AuftaktSzene;
  start: StartPlan | null;
  ziel: LonLat;
  zielStaat: KartenStaat | null;
  /** Der Hauptfaden (null bei „atlas“ und ohne Flug aus Europa). */
  faden: FadenPlan | null;
  /** Alle Fäden, der Hauptfaden zuletzt (er liegt oben). */
  faeden: readonly FadenPlan[];
  zufluesse: readonly Weg[];
  namen: readonly NamePlan[];
  /** Landet etwas (Ring, Punkt, Lot)? */
  landet: boolean;
}

/** Die acht Anlaufstellen der Vergleichsseite — so viele Schlingen hat der Weg „Selbst gründen“. */
export const KNOTEN = 8;

/** Höhe des Bogens über der Karte: Über den Atlantik 9 wie auf der Startseite, in der Totale flacher (dort liefe er sonst hinter den Gegenstand). */
const bogenHoehe = (w: Weg, flach: boolean): number => Math.max(0.9, Math.min(flach ? 4.4 : 9, w.len * 0.105));

export function szenenPlan(s: AuftaktSzene, sp: AuftaktSprache): SzenenPlan {
  const W = AUFTAKT_BUEHNE_WOERTER[sp], K = KARTEN_WOERTER[sp];
  const start = s.start === "usa" ? null : START[s.start];
  const z = ZIEL[s.ziel];
  const flug = !!start && s.kamera !== "atlas";
  const faeden: FadenPlan[] = [];
  const namen: NamePlan[] = [];
  let faden: FadenPlan | null = null;
  if (start && flug) {
    const w = grosskreis(start.treff, z.ort, 200);
    faden = { weg: w, hoch: bogenHoehe(w, s.kamera === "totale" && s.extra !== "drei-wege"), art: "licht", zahl: "p" };
    if (s.extra === "drei-wege") {
      // Drei Wege nebeneinander: Sie enden untereinander an der US-Küste, der glatte, leuchtende am Landepunkt unter dem Gegenstand.
      const dienst = grosskreis(start.treff, [-80.4, 32.6], 200), selbst = grosskreis(start.treff, [-80.6, 26.6], 200);
      faeden.push({ weg: selbst, hoch: 1.6, art: "knoten", zahl: "p1" }, { weg: dienst, hoch: 4.8, art: "fein", zahl: "p2" });
      namen.push(
        { schluessel: "w-selbst", text: W.wege.selbst, art: "weg", ort: [-80.6, 26.6], zahl: "name" },
        { schluessel: "w-dienst", text: W.wege.dienst, art: "weg", ort: [-80.4, 32.6], zahl: "name" },
        { schluessel: "w-fiaon", text: W.wege.fiaon, art: "weg", ort: z.ort, zahl: "name" },
      );
    }
    faeden.push(faden);
  }
  // Startstädte: nur im ersten Bild der Fahrt groß genug, um beschriftet zu sein.
  if (start && s.kamera === "fahrt") start.staedte.forEach((o, i) => namen.push({ schluessel: `s-${o}`, text: K.orte[o], art: "stadt", ort: ORTE[o], zahl: `o${i}` as "o0" | "o1" | "o2" }));
  if (start && s.kamera === "atlas") start.staedte.forEach((o, i) => { if (start.staedte.length === 1) namen.push({ schluessel: `s-${o}`, text: K.orte[o], art: "stadt", ort: ORTE[o], zahl: `o${i}` as "o0" }); });
  // Die Herkunft im Endbild.
  if (start && flug) {
    const staedte = start.staedte.map((o) => K.orte[o]).join(" · ");
    const land = s.start === "de" ? W.laender.de : s.start === "ch" ? W.laender.ch : s.start === "at" ? W.laender.at : staedte;
    const zwei = s.extra === "zwei-laender";
    namen.push({ schluessel: "schild", text: zwei ? W.laender.de : s.kamera === "totale" ? land : staedte, teile: !zwei && (s.kamera !== "totale" || s.start === "dach") ? start.staedte.map((o) => K.orte[o]) : undefined, zusatz: zwei ? W.leitung : undefined, art: "schild", ort: start.treff, zahl: "schild" });
  }
  // Das Ziel. Bei „staaten“ stehen alle drei da — gewählt ist keiner (die Seite wählt nie selbst).
  if (s.kamera !== "atlas") {
    if (s.extra === "staaten") {
      (["delaware", "florida", "wyoming"] as const).forEach((k, i) => namen.push({ schluessel: `st-${k}`, text: UEBERFAHRT_STAATEN[k].name, art: "staat", ort: STAAT_ORT[k], zahl: `st${i}` as "st0" | "st1" | "st2" }));
    } else if (s.extra === "zwei-laender") {
      namen.push({ schluessel: "ziel", text: W.laender.usa, zusatz: W.sitz, art: "ziel", ort: z.ort, zahl: "name" });
    } else if (s.extra !== "drei-wege" && s.ziel !== "usa") {
      const text = s.ziel === "miami" || s.ziel === "london" ? K.orte[s.ziel] : z.staat ? UEBERFAHRT_STAATEN[z.staat].name : "";
      namen.push({ schluessel: "ziel", text, art: "ziel", ort: z.ort, zahl: "name" });
    }
    if (s.ziel === "usa" && s.extra !== "zwei-laender") namen.push({ schluessel: "land", text: W.laender.usa, art: "land", ort: [-101, 34.6], zahl: "meer" });
  }
  if (s.kamera !== "nah" && s.ziel !== "london") namen.push({ schluessel: "meer", text: K.atlantik, art: "meer", ort: ORTE.atlantik, zahl: "meer" });

  return {
    szene: s, start, ziel: z.ort, zielStaat: s.extra === "staaten" ? null : z.staat,
    faden, faeden,
    // Zuflüsse nur, wo das Startland groß genug im Bild steht — in der Totale wären es zwei blaue Krümel.
    zufluesse: start && flug && start.staedte.length > 1 && (s.kamera === "fahrt" || s.ziel === "london") ? start.staedte.map((o, i) => zufluss(ORTE[o], start.treff, i % 2 ? 0.2 : -0.22, 26)) : [],
    namen, landet: s.kamera !== "atlas",
  };
}

// ═══ Die Kamerafahrt ════════════════════════════════════════════════════════
/** Eine Einstellung samt Neigung der Karte in Grad. */
export interface Stand extends Einstellung { neigung: number }

/**
 * Fahrt von A nach B, die sich überall gleich schnell anfühlt (van Wijk und Nuij 2003): ein wenig heraus, hinüber, wieder hinein —
 * in EINEM Zug, ohne Halt in der Mitte. `breite` = Bildbreite; rho größer = weiter heraus.
 */
export function fahrt(A: Stand, B: Stand, breite: number, rho = 1.36): (t: number) => Stand {
  const w0 = breite / A.ppg, w1 = breite / B.ppg, d = Math.hypot(B.x - A.x, B.y - A.y);
  const r2 = rho * rho;
  const neben = (t: number, u: number, w: number): Stand => ({
    x: lerp(A.x, B.x, u), y: lerp(A.y, B.y, u), fx: lerp(A.fx, B.fx, t), fy: lerp(A.fy, B.fy, t), ppg: breite / w, neigung: lerp(A.neigung, B.neigung, t),
  });
  if (d < 1e-4) return (t) => (t <= 0 ? A : t >= 1 ? B : neben(t, t, w0 * Math.exp(Math.log(w1 / w0) * t)));
  const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d * d) / (2 * w0 * r2 * d), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d * d) / (2 * w1 * r2 * d);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (r1 - r0) / rho;
  return (t) => {
    if (t <= 0) return A;
    if (t >= 1) return B;
    const s = t * S, c0 = Math.cosh(r0);
    const u = (w0 / (r2 * d)) * (c0 * Math.tanh(rho * s + r0) - Math.sinh(r0));
    return neben(t, u, (w0 * c0) / Math.cosh(rho * s + r0));
  };
}

// ═══ Die Lage (aus den Maßen) ═══════════════════════════════════════════════
/** Was die Bühne misst — alles relativ zu ihrer linken oberen Ecke, in CSS-Pixeln, ohne laufende Bewegungen. */
export interface AuftaktMasse {
  /** Der Gegenstand in Ruhe (bzw. sein Fuß, data-at-fuss — dort beginnt das Lot); null = die Karte trägt das Bild allein. */
  ding: Rechteck | null;
  /** Die ganze Fläche des Gegenstands (A5): Sperrzone für Namen und Gradzahlen, auch wo der Fuß nur ein Teil ist (Bahn mit Gesicht). */
  ganz?: Rechteck | null;
  /** Die Fläche, in der er steht (auch ohne Gegenstand da). */
  platz: Rechteck;
  /** Rechte und untere Kante des Textblocks (eine Spalte: beide 0 — der Text liegt über der Bühne). */
  textRechts: number; textUnten: number;
  /** Höhe der festen Kopfleiste. */
  kopf: number;
  /** Der Gegenstand steht selbst auf dem Boden — kein Lot von der Bühne. */
  ohneLot?: boolean;
  /** Der Winkel „weiter“ unten in der Mitte (dort steht kein Name). */
  winkel?: Rechteck | null;
}

export interface SzenenLage {
  kamera: (t: number) => Stand;
  ende: Stand;
  /** Landepunkt im Endbild. */
  landung: { x: number; y: number };
  /** Wo das Lot am Gegenstand beginnt (null ohne Gegenstand). */
  lotOben: number | null;
}

/** Maßstab (Pixel je Grad) im Endbild: Rechner und eine Spalte. */
const PPG: Readonly<Record<"fahrt" | "nah", Readonly<Record<AuftaktSzene["ziel"], readonly [number, number]>>>> = {
  fahrt: { delaware: [16.5, 9.8], florida: [17.5, 10.5], wyoming: [12.5, 7.6], miami: [24, 14], london: [27, 17], usa: [9.6, 5.1] },
  nah: { delaware: [27, 17], florida: [32, 19], wyoming: [29, 17], miami: [42, 26], london: [30, 19], usa: [11.8, 6.1] },
};
/** Wo der Landepunkt unter dem Gegenstand liegt (Anteil seiner Breite): rechts, wenn der Faden sonst hinter das Glas liefe. */
const SPALTE: Readonly<Record<AuftaktSzene["kamera"], number>> = { fahrt: 0.64, nah: 0.56, totale: 0.12, atlas: 0.5 };

export function szenenLage(b: Buehne, plan: SzenenPlan, m: AuftaktMasse): SzenenLage {
  const s = plan.szene, mobil = b.mobil, i = mobil ? 1 : 0;
  const d = m.ding ?? { x0: m.platz.x0, x1: m.platz.x1, y0: m.platz.y0 + (m.platz.y1 - m.platz.y0) * 0.1, y1: m.platz.y0 + (m.platz.y1 - m.platz.y0) * (mobil ? 0.42 : 0.62) };
  const B = d.x1 - d.x0, frei = b.vh - d.y1;
  // Das Lot: nie kürzer als ein Daumen, nie so lang, dass der Punkt im auslaufenden Rand der Karte läge.
  // Die Totale steht tiefer (ihr Bogen soll unter dem Gegenstand frei laufen), London höher (das Startland liegt südlich davon).
  const lot = s.ziel === "london" ? 0.22 : s.kamera === "totale" ? 0.54 : 0.44;
  const fy = Math.min(b.vh - (mobil ? 74 : 104), d.y1 + Math.max(mobil ? 44 : 66, Math.min(mobil ? 96 : s.kamera === "totale" ? 236 : 152, frei * lot)));
  const usaMitte = s.ziel === "usa" || s.extra === "staaten" || s.ziel === "wyoming";
  const anteil = s.kamera === "totale" ? (plan.start ? SPALTE.totale : 0.5) : usaMitte && s.kamera === "fahrt" ? 0.5 : SPALTE[s.kamera];
  // Totale: Links vom Landepunkt muss noch Platz sein — für den Westen der USA (Punkte) und am Handy für die Namen der drei Wege.
  const links = s.kamera !== "totale" ? 0 : s.extra === "drei-wege" && mobil ? 148 : s.ziel === "usa" ? (mobil ? 104 : d.x0 + B * 0.2) : 0;
  const fx = Math.max(d.x0 + 22, links, Math.min(d.x1 - 22, d.x0 + B * anteil));
  const Z = merc(plan.ziel);
  // Das Lot beginnt ein Stück HINTER dem Glas: So schließt es auch an runden Gegenständen (Siegel, Ring) ohne Lücke an.
  const lotOben = m.ding && !m.ohneLot ? d.y1 - Math.min(34, (d.y1 - d.y0) * 0.1) : null;

  if (s.kamera === "atlas") {
    // Ein Atlasblatt: der Nordatlantik, flach von oben; Europa steht rechts ganz im Bild, die US-Ostküste links neben dem Gegenstand.
    const bx = mobil ? b.vw * 0.5 : Math.max(m.textRechts + (b.vw - m.textRechts) * 0.46, b.vw * 0.6), by = mobil ? b.vh * 0.5 : b.vh * 0.56;
    const breite = mobil ? b.vw : (b.vw - bx) * 2;
    const ppg = breite / 96 / b.skala;
    const E: Stand = { x: -31, y: mercY(44), fx: bx, fy: by, ppg, neigung: 20 };
    const A: Stand = { ...E, x: -36, y: mercY(43), ppg: ppg * 0.88, neigung: 32 };
    return { kamera: fahrt(A, E, b.vw), ende: E, landung: { x: bx, y: by }, lotOben: null };
  }

  if (s.kamera === "totale" && plan.start && s.ziel !== "london") {
    const S = merc(plan.start.treff), neigung = 47, rechts = b.vw - (mobil ? 42 : Math.max(60, b.vw * 0.044));
    const E = totaleMitLandung(b, Z, S, fx, rechts, fy, neigung);
    const A: Stand = { ...E, x: lerp(E.x, S[0], 0.16), y: E.y, ppg: E.ppg * 1.22, fy: E.fy + 6, neigung: neigung + 9 };
    return { kamera: fahrt(A, E, b.vw), ende: E, landung: { x: fx, y: fy }, lotOben };
  }

  if (s.ziel === "london" && plan.start) {
    // London ist ein Katzensprung: Beide Enden stehen im Bild — der Faden hüpft vom Startland über den Kanal.
    const S = merc(plan.start.treff), links = d.x0 + B * (mobil ? 0.24 : 0.3), E = totaleMitLandung(b, Z, S, links, Math.min(b.vw - 64, links + (mobil ? 150 : 214)), fy, 48);
    const A: Stand = { ...E, x: lerp(E.x, S[0], 0.5), ppg: E.ppg * (s.kamera === "totale" ? 0.86 : 1.16), neigung: 55 };
    return { kamera: fahrt(A, E, b.vw), ende: E, landung: { x: E.fx, y: fy }, lotOben };
  }

  const art = s.kamera === "nah" ? "nah" : "fahrt";
  // „staaten“ zeigt alle drei: Maßstab und Ausschnitt wie über dem ganzen Land.
  const ppg = s.extra === "staaten" ? PPG.fahrt.usa[i] * (mobil ? 1.02 : 1.06) : s.kamera === "totale" ? PPG.fahrt.usa[i] : PPG[art][s.ziel][i];
  const E: Stand = { x: Z[0], y: Z[1], fx, fy, ppg, neigung: s.kamera === "nah" ? 52 : 49 };
  if (s.kamera === "fahrt" && plan.start) {
    const p = plan.start, M = merc(p.mitte);
    const A: Stand = {
      x: M[0], y: M[1], fx: mobil ? b.vw * 0.5 : Math.min((d.x0 + d.x1) / 2, b.vw - 250), fy: mobil ? b.vh * 0.52 : Math.min(b.vh * 0.5, (d.y0 + d.y1) / 2 + 70),
      ppg: mobil ? p.ppg * 0.56 : p.ppg, neigung: 54,
    };
    return { kamera: fahrt(A, E, b.vw), ende: E, landung: { x: fx, y: fy }, lotOben };
  }
  // nah (und jede Szene ohne Flug aus Europa): ein ruhiger Zug hinein, der Landepunkt bleibt unter dem Gegenstand.
  const A: Stand = { ...E, ppg: E.ppg * (s.kamera === "nah" ? 0.6 : 0.8), fx: fx + (mobil ? 6 : 26), fy: fy - 10, neigung: E.neigung - 10 };
  return { kamera: fahrt(A, E, b.vw), ende: E, landung: { x: fx, y: fy }, lotOben };
}

/** Die Totale: Landepunkt genau auf (links, fy), der Start auf der Spalte `rechts`. */
function totaleMitLandung(b: Buehne, A: Punkt, B: Punkt, links: number, rechts: number, fyLandung: number, neigung: number): Stand {
  const k = neueKamera(), q = [0, 0, 1], mitte = { x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2 };
  let fy = fyLandung, e: Einstellung = { ...mitte, fx: (links + rechts) / 2, fy, ppg: 6 };
  for (let i = 0; i < 6; i++) {
    e = totale(b, A, B, links, rechts, fy, neigung, mitte);
    kameraSetzen(b, k, e, neigung);
    projiziere(b, k, A[0], A[1], 0, q);
    fy += fyLandung - q[1];
  }
  return { ...e, neigung };
}

/** Kartenpunkt im Endbild (für Beschriftungen und Sperrzonen). */
export function imEndbild(b: Buehne, e: Stand, o: LonLat, h = 0): [number, number] {
  const m = merc(o), q = projiziere(b, kameraSetzen(b, neueKamera(), e, e.neigung), m[0], m[1], h, [0, 0, 1]);
  return [q[0], q[1]];
}

/** Wie hoch über der Karte der Faden beim Anteil t schwebt (Karteneinheiten). */
export const fadenHoehe = (f: FadenPlan, t: number): number => f.hoch * Math.sin(Math.PI * klemme(t));
