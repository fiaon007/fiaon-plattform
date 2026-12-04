// ═══════════════════════════════════════════════════════════════════════════
// DIE ZEITEN DER AUFTAKTE — EINE TABELLE (E-542 Bau-3, A1, 03.12.2026)
//
// Alles ist eine reine Funktion der Zeit (ueberfahrt/zeitleiste.ts): Sprung ans Ende, Kurzfassung und Prüfbilder bei genau 1,4 s fallen von
// selbst ab. Der rote Faden aller Szenen (Bauplan Abschnitt 2):
//   0,0 – 1,2   Gradnetz und Küsten ziehen sich, die Kontur des Startlands zeichnet sich als EIN Strich
//   0,9 – 2,4   der Lichtfaden quert den Atlantik, die Kamera fährt mit
//   1,9         der Gegenstand steigt auf (Stilblatt, --at-g) · 2,35 Landung: Ring, Punkt, Umriss, dann das Lot
//   bis 3,6     der eigene Moment der Szene (Punkte, drei Staaten, Adress-Marke …) · 3,9 Ruhe
// „Länger / kürzer“ heißt: nur diese Datei und AUFTAKT_ZEIT ändern.
// ═══════════════════════════════════════════════════════════════════════════
import type { AuftaktSzene } from "./typen";
import { K, type Kurve } from "../ueberfahrt/kurven";
import { baueZeitleiste, type Baustein, type Zeitleiste } from "../ueberfahrt/zeitleiste";

/** Jede Zahl, die sich bewegt. */
export const SZENE_START = {
  kam: 0, gitter: 0, land: 0, schimmer: 0,
  linie: 0, fuell: 0, o0: 0, o1: 0, o2: 0, zu: 0, funken: 0,
  p: 0, p1: 0, p2: 0, licht: 0, zurueck: 0,
  st0: 0, st1: 0, st2: 0, staat: 0, schraff: 0,
  punkt: 0, ring: 0, ringS: 0.35, schein: 0, lot: 0,
  name: 0, schild: 0, meer: 0, extra: 0, marke: 0,
};
export type SzeneZahl = keyof typeof SZENE_START;
export type SzeneZustand = Record<SzeneZahl, number>;

/** Wann das Licht landet. */
export const LANDUNG = 2.35;
/** Ende aller Spuren der Karte (data-at-fertig setzt der Haken zur selben Zeit). */
export const SZENE_ENDE = 3.9;
/** Kurzfassung: ab hier, schneller — (3,9 − 1,95) / 1,6 ≈ 1,2 s. */
export const KURZ_AB = 1.95;
export const KURZ_TEMPO = 1.6;

const b = (zahl: SzeneZahl, ab: number, dauer: number, nach: number, kurve?: Kurve, von?: number): Baustein<SzeneZahl> => ({ zahl, ab, dauer, nach, kurve, von });

export function szenenZeitleiste(s: AuftaktSzene): Zeitleiste<SzeneZahl> {
  const L = LANDUNG, flug = s.start !== "usa" && s.kamera !== "atlas";
  const liste: Baustein<SzeneZahl>[] = [];

  if (s.kamera === "atlas") {
    // Das Atlasblatt: Das Netz zieht sich langsam über das ganze Bild, das Land kommt dazu, das Blatt legt sich flach.
    liste.push(
      b("gitter", 0, 2.4, 1, K["power1.out"]), b("land", 0.15, 1.8, 1, K["power1.out"]),
      b("kam", 0, 3.5, 1, K["power2.out"]), b("linie", 0.9, 1.5, 1, K["power2.inOut"]), b("fuell", 1.6, 1.2, 0.8, K["power1.out"]),
      b("o0", 2.0, 0.8, 1, K["power2.out"]), b("meer", 1.7, 1.2, 1, K["power1.out"]), b("schimmer", 2.4, 1.4, 1, K["power1.out"]),
    );
    return baueZeitleiste(SZENE_START, liste, SZENE_ENDE);
  }

  liste.push(b("gitter", 0, 1.6, 1, K["power1.out"]), b("land", 0, 1.05, 1, K["power1.out"]));
  if (flug) {
    if (s.kamera === "fahrt") {
      liste.push(
        b("linie", 0.08, 1.0, 1, K["power2.inOut"]), b("fuell", 0.45, 0.7, 1, K["power1.out"]), b("fuell", 1.4, 0.9, 0.55, K["power1.inOut"]),
        b("o0", 0.42, 0.5, 1, K["power2.out"]), b("o1", 0.54, 0.5, 1, K["power2.out"]), b("o2", 0.66, 0.5, 1, K["power2.out"]),
        b("o0", 1.22, 0.34, 0, K["power1.in"]), b("o1", 1.22, 0.34, 0, K["power1.in"]), b("o2", 1.22, 0.34, 0, K["power1.in"]),
        b("funken", 0.72, 0.2, 1, K["power1.out"]), b("zu", 0.72, 0.5, 1, K["power2.inOut"]),
        b("licht", 1.02, 0.3, 1, K["power2.out"]),
        b("kam", 1.0, 1.72, 1, K.kamera), b("p", 1.06, L - 1.06, 1, K["sine.inOut"]),
      );
    } else if (s.kamera === "totale") {
      liste.push(
        b("kam", 0, 3.0, 1, K["power2.out"]),
        b("linie", 0.12, 1.0, 1, K["power2.inOut"]), b("fuell", 0.5, 0.8, 1, K["power1.out"]),
        b("zu", 0.7, 0.4, 1, K["power2.inOut"]), b("licht", 0.85, 0.3, 1, K["power2.out"]),
        b("p", 0.95, L - 0.95, 1, K["sine.inOut"]), b("schild", 0.75, 0.7, 1, K["power1.out"]),
      );
    } else {
      liste.push(
        b("kam", 0, 3.0, 1, K["power2.out"]), b("licht", 0.95, 0.3, 1, K["power2.out"]), b("p", 0.95, L - 0.95, 1, K["power1.inOut"]),
        // Nur bei London liegt das Startland mit im Bild: Kontur und Zuflüsse wie in der Totale.
        b("linie", 0.12, 1.0, 1, K["power2.inOut"]), b("fuell", 0.5, 0.8, 1, K["power1.out"]), b("zu", 0.6, 0.45, 1, K["power2.inOut"]),
      );
    }
    if (s.kamera !== "totale") liste.push(b("schild", 2.8, 0.7, 1, K["power1.out"]));
    liste.push(b("licht", L, 0.45, 0, K["power1.in"]));
    if (s.extra === "drei-wege") liste.push(b("p1", 1.0, 1.9, 1, K["sine.inOut"]), b("p2", 0.98, 1.55, 1, K["sine.inOut"]));
    // „zwei-laender“: Das Licht kehrt einmal zurück nach Deutschland — dort setzt sich die Marke.
    if (s.extra === "zwei-laender") liste.push(b("zurueck", L + 0.1, 0.95, 1, K["sine.inOut"]), b("marke", L + 0.9, 0.6, 1, K["back.out(1.6)"]));
  } else {
    liste.push(b("kam", 0, 3.0, 1, K["power2.out"]));
  }
  // Landung: Ring geht auf, der Punkt füllt sich, der Umriss steht schon — dann Schraffur, Lot und Name.
  const l = flug ? L : 1.7;
  if (s.extra === "staaten") {
    liste.push(b("st0", l - 0.25, 0.5, 1, K["power2.out"]), b("st1", l + 0.1, 0.5, 1, K["power2.out"]), b("st2", l + 0.45, 0.5, 1, K["power2.out"]));
  } else {
    liste.push(b("staat", s.kamera === "nah" ? 0.7 : l - 0.35, s.kamera === "nah" ? 0.9 : 0.5, 1, K["power2.out"]), b("schraff", l + 0.12, 0.8, 1, K["power2.out"]));
  }
  liste.push(
    b("punkt", l - 0.02, 0.3, 1, K["back.out(1.6)"]), b("ring", l, 1.2, 0, K["power2.out"], 0.85), b("ringS", l, 1.2, 2.6, K["power2.out"], 0.35),
    b("schein", l - 0.05, 0.9, 1, K["power1.out"]), b("lot", l + 0.2, 0.55, 1, K["power2.inOut"]),
    b("name", l + 0.12, 0.6, 1, K["power1.out"]), b("meer", l - 0.2, 1.0, 1, K["power1.out"]),
    b("extra", l + 0.02, 1.25, 1, K["power1.out"]), b("schimmer", l + 0.4, 1.1, 1, K["power1.out"]),
  );
  if (s.extra === "marke") liste.push(b("marke", l - 0.05, 0.62, 1, K["back.out(1.6)"]));
  return baueZeitleiste(SZENE_START, liste, SZENE_ENDE);
}
