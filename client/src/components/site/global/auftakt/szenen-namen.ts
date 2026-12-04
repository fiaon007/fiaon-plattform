// ═══════════════════════════════════════════════════════════════════════════
// WO DIE NAMEN STEHEN — NIE EINE LINIE DURCH DIE SCHRIFT (E-542 Bau-3, A1, 03.12.2026)
//
// Dieselbe Regel wie auf der Startseite (ueberfahrt/held-schild.ts): Jeder Name probiert seine Plätze der Reihe nach und nimmt den ersten,
// in dem weder Faden noch Bodenspur, Lot, Gegenstand, Text oder ein anderer Name liegt. Findet er keinen, bleibt er weg — lieber ein Wort
// weniger als eines, durch das ein Strich läuft. Gerechnet wird einmal je Vermessen für das Endbild; die Namen fahren mit ihrem Ort mit.
// ═══════════════════════════════════════════════════════════════════════════
import { kameraSetzen, merc, neueKamera, projiziere, type Buehne, type Kamera, type LonLat } from "../karte/projektion";
import type { Stueck } from "../karte/daten";
import type { Rechteck } from "../karte/zeichnen";
import { ORTE } from "../karte/orte";
import { bahnImBild, hoehenUeber, kreuzt, zuNah, type Zug } from "../ueberfahrt/held-schild";
import type { AuftaktMasse, NamePlan, SzenenLage, SzenenPlan } from "./szenen";

/** l = Schrift rechts vom Punkt · r = links vom Punkt · m = mittig. */
export type NamenAnker = "l" | "r" | "m";
export interface NamenOrt { /** true: x/y sind Bildpunkte; false: Versatz gegen den projizierten Ort. */ fest: boolean; x: number; y: number; an: NamenAnker; sichtbar: boolean }
export interface NamenMass { b: number; h: number }

const rahmen = (x: number, y: number, an: NamenAnker, m: NamenMass): Rechteck => {
  const x0 = an === "l" ? x : an === "r" ? x - m.b : x - m.b / 2;
  return { x0, x1: x0 + m.b, y0: y - m.h / 2, y1: y + m.h / 2 };
};
/** Plätze um den Landepunkt: dicht rechts, dicht links, darunter — sonst weiter hinaus (bei „nah“ liegt der Name neben dem großen Umriss im Meer). */
const ANKER_ZIEL: readonly (readonly [number, number, NamenAnker])[] = [
  [15, 0, "l"], [15, 7, "l"], [15, 13, "l"], [14, 20, "l"], [22, 4, "l"], [28, 4, "l"], [28, 14, "l"], [36, 6, "l"], [-15, 0, "r"], [-15, 9, "r"], [-15, -9, "r"], [0, 26, "m"],
  ...[46, 58, 70, 82, 96, 112, 128, 146].flatMap((x): [number, number, NamenAnker][] => [[x, 4, "l"], [x, 16, "l"], [x, 28, "l"]]),
  ...[30, 48, 70, 96].map((x): [number, number, NamenAnker] => [-x, 4, "r"]), [15, -12, "l"], [0, 36, "m"],
];
/** Liegt der Punkt in der Fläche (Linienzug im Bild)? */
const inFlaeche = (z: Zug, x: number, y: number): boolean => { let d = false; for (let i = 0, j = z.length - 2; i < z.length; j = i, i += 2) if (z[i + 1] > y !== z[j + 1] > y && x < ((z[j] - z[i]) * (y - z[i + 1])) / (z[j + 1] - z[i + 1]) + z[i]) d = !d; return d; };
/** Weiter weg von der Stelle, an der der Faden das Bild verlässt, steht das Schild der Herkunft nicht — es gehörte sonst zu nichts. */
const SCHILD_WEIT = 170;
/** Freie Stellen für „Atlantik“ und „USA“, der Reihe nach. */
const MEER: readonly LonLat[] = [ORTE.atlantik, [-50, 33], [-58, 31], [-34, 42], [-62, 35], [-46, 41], [-30, 33], [-66, 30], [-25, 46], [-40, 28]];
const LAND: readonly LonLat[] = [[-101, 34.6], [-107, 37], [-90, 44], [-104, 45.5], [-85, 39.5], [-99, 31.5]];

export function namenLage(b: Buehne, plan: SzenenPlan, lage: SzenenLage, m: AuftaktMasse, masse: ReadonlyMap<string, NamenMass>, kueste: readonly Stueck[], umriss: readonly Stueck[] = []): Map<string, NamenOrt> {
  const aus = new Map<string, NamenOrt>();
  const k: Kamera = kameraSetzen(b, neueKamera(), lage.ende, lage.ende.neigung), q = [0, 0, 1];
  const bild = (o: LonLat): [number, number] => { const p = merc(o); projiziere(b, k, p[0], p[1], 0, q); return [q[0], q[1]]; };
  const zuege: Zug[] = [], flaechen: Zug[] = [];
  for (const w of plan.zufluesse) { const z: number[] = []; for (const pt of w.pts) { projiziere(b, k, pt[0], pt[1], 0, q); z.push(q[0], q[1]); } zuege.push(z); }
  for (const f of plan.faeden) { const z = bahnImBild(b, k, f.weg, f.hoch); zuege.push(z.bogen); if (f.art === "licht") zuege.push(z.boden); }
  // Der Umriss des Ziels (Florida, Delaware …): Sein Name steht neben der Küste, nie auf ihr.
  for (const st of umriss) { const z: number[] = []; for (let i = 0; i < st.p.length; i += 2) { projiziere(b, k, st.p[i], st.p[i + 1], 0, q); z.push(q[0], q[1]); } z.push(z[0], z[1]); zuege.push(z); flaechen.push(z); }
  if (lage.lotOben !== null) zuege.push([lage.landung.x, lage.lotOben, lage.landung.x + 0.01, lage.landung.y]);
  const sperren: Rechteck[] = [];
  if (m.ding) sperren.push({ x0: m.ding.x0 - 14, x1: m.ding.x1 + 14, y0: m.ding.y0 - 10, y1: m.ding.y1 + 12 });
  // A5: der ganze Gegenstand, nicht nur sein Fuß — sonst lag „Atlantik“ auf der Linse einer Bahn oder neben „Ein Ansprechpartner“.
  if (m.ganz) sperren.push({ x0: m.ganz.x0 - 14, x1: m.ganz.x1 + 14, y0: m.ganz.y0 - 10, y1: m.ganz.y1 + 12 });
  if (!b.mobil) sperren.push({ x0: -1e4, x1: m.textRechts + 16, y0: -1e4, y1: m.textUnten + 16 });
  if (m.winkel) sperren.push(m.winkel);
  const oben = b.mobil ? 14 : m.kopf + 22, rand = b.mobil ? 14 : 24;
  const imBild = (r: Rechteck) => r.x0 >= rand && r.x1 <= b.vw - rand && r.y0 >= oben && r.y1 <= b.vh - (b.mobil ? 26 : 34);
  const frei = (r: Rechteck, luft: number) => imBild(r) && !zuege.some((z) => kreuzt(z, r, luft)) && !sperren.some((s) => zuNah(r, s, luft))
    && !flaechen.some((z) => inFlaeche(z, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2)); // nie auf der Schraffur
  const setze = (n: NamePlan, x: number, y: number, an: NamenAnker, r: Rechteck, fest = false) => { aus.set(n.schluessel, { fest, x, y, an, sichtbar: true }); sperren.push(r); };
  const weg = (n: NamePlan) => aus.set(n.schluessel, { fest: false, x: 0, y: 0, an: "l", sichtbar: false });

  // Reihenfolge = Rang: erst das Ziel, dann Wege und Staaten, dann die Herkunft, zuletzt Land und Meer.
  const rang: Record<NamePlan["art"], number> = { ziel: 0, staat: 1, weg: 1, schild: 2, stadt: 3, land: 4, meer: 5 };
  for (const n of [...plan.namen].sort((a, c) => rang[a.art] - rang[c.art])) {
    const mass = masse.get(n.schluessel) ?? { b: 80, h: 18 };
    const [x, y] = bild(n.ort);
    if (n.art === "stadt") { aus.set(n.schluessel, { fest: false, x: 11, y: 0, an: "l", sichtbar: true }); continue; }
    if (n.art === "ziel" || n.art === "staat" || n.art === "weg") {
      let plaetze: (readonly [number, number, NamenAnker])[] = [...ANKER_ZIEL];
      // Wyoming ist ein Rechteck im Land: Der Name steht über seiner Nordgrenze (wie auf der Startseite), sonst darunter.
      if (Math.abs(n.ort[0] - ORTE.wyoming[0]) < 0.01) { const nord = bild(ORTE.wyomingNord)[1] - y - 14, sued = bild([ORTE.wyoming[0], 41])[1] - y + 15; plaetze = [[0, nord, "m"], [-18, nord, "m"], [18, nord, "m"], [0, sued, "m"], [-20, sued, "m"]]; }
      if (n.art === "weg") plaetze = [[-13, 0, "r"], [-13, 5, "r"], [-13, -5, "r"], [-13, 9, "r"], [14, 12, "l"]];
      if (n.schluessel === "w-fiaon" || (n.zusatz && n.art === "ziel")) plaetze = [[-15, 0, "r"], [-15, -5, "r"], [15, 14, "l"], [-15, 14, "r"], [-15, -10, "r"], [0, 34, "m"], [15, 22, "l"]];
      // Der Faden kommt bei London von rechts unten: Dort steht der Name links vom Punkt.
      if (plan.szene.ziel === "london" && n.art === "ziel") plaetze = [[-15, 0, "r"], [-15, -8, "r"], [-15, 8, "r"], ...plaetze];
      const luft = [6, 3, 0];
      let gefunden = false;
      for (const l of luft) {
        for (const [dx, dy, an] of plaetze) { const r = rahmen(x + dx, y + dy, an, mass); if (frei(r, l)) { setze(n, dx, dy, an, r); gefunden = true; break; } }
        if (gefunden) break;
      }
      if (!gefunden) weg(n);
      continue;
    }
    if (n.art === "schild") {
      if (b.mobil && plan.szene.extra === "drei-wege") { weg(n); continue; } // am Handy gehört der Platz den Namen der drei Wege
      if (x > 40 && x < b.vw - 20 && y > oben && y < b.vh - 30) {
        // Unter dem Startpunkt, rechtsbündig — von dort laufen Faden und Bodenspur nach links oben weg.
        let ok = false;
        // London: rechts neben dem Startpunkt — darunter laufen die Zuflüsse aus München und Zürich.
        if (plan.szene.ziel === "london") for (const [dx, dy] of [[15, -16], [15, 0], [15, 16], [26, 26], [15, -30]] as const) {
          const r = rahmen(x + dx, y + dy, "l", mass);
          if (frei(r, 3)) { setze(n, dx, dy, "l", r); ok = true; break; }
        }
        if (!ok) for (const [dx, dy] of [[12, 27], [0, 27], [12, 34], [0, 40], [12, -26], [0, -34]] as const) {
          const rechts = Math.min(b.vw - rand, x + dx + mass.b / 2), r = rahmen(rechts, y + dy + (n.zusatz ? 8 : 0), "r", mass);
          if (frei(r, 4)) { setze(n, rechts - x, dy + (n.zusatz ? 8 : 0), "r", r); ok = true; break; }
        }
        if (!ok) weg(n);
        continue;
      }
      // Am Bildrand: so nah wie möglich an der Stelle, an der der Faden das Bild verlässt; Küstenlinien im Wort kosten Punkte, schließen aber nicht aus.
      const f = plan.faden, rechts = b.vw - rand;
      if (b.mobil || !f) { weg(n); continue; }
      // Wo verlässt der Faden das Bild — rechts, oder (dicht an Florida) schon oben?
      const hinaus = hoehenUeber(bahnImBild(b, k, f.weg, f.hoch).bogen, b.vw - 3, b.vw + 3)?.[0] ?? oben, am = Math.max(oben + 20, hinaus);
      const kuestenY: number[] = [];
      for (const st of kueste) for (let i = 0; i < st.p.length; i += 2) { projiziere(b, k, st.p[i], st.p[i + 1], 0, q); if (q[0] > rechts - mass.b - 4 && q[0] < rechts + 4 && q[1] > 0 && q[1] < b.vh) kuestenY.push(q[1]); }
      let best = Infinity, yBest = 0;
      for (let yy = Math.max(oben + 12, Math.ceil(am - SCHILD_WEIT)); yy <= Math.min(b.vh - 40, am + SCHILD_WEIT); yy += 2) {
        const r = rahmen(rechts, yy, "r", mass);
        if (!frei(r, 8)) continue;
        let kosten = Math.abs(yy - am);
        for (const ky of kuestenY) if (ky > r.y0 - 3 && ky < r.y1 + 3) kosten += 2.2;
        if (kosten < best) { best = kosten; yBest = yy; }
      }
      if (best < Infinity) setze(n, rechts, yBest, "r", rahmen(rechts, yBest, "r", mass), true); else weg(n);
      continue;
    }
    // Land und Meer: die erste freie Stelle im Bild
    let gesetzt = false;
    for (const o of n.art === "meer" ? MEER : LAND) {
      const [ox, oy] = bild(o), r = rahmen(ox, oy, "m", mass);
      if (frei(r, 10)) { setze(n, ox - x, oy - y, "m", r); gesetzt = true; break; }
    }
    if (!gesetzt) weg(n);
  }
  return aus;
}
