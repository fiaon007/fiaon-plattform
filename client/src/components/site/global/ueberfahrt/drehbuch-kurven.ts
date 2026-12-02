// ═══════════════════════════════════════════════════════════════════════════
// DREHBUCH → ZEITLEISTE: die Kurven-Namen auflösen (E-542, Hero, 01.12.2026)
//
// drehbuch.ts nennt Kurven beim Namen (so bleibt die Tabelle frei von Kern-Code und darf im Seiten-Bündel liegen). Hier werden
// die Namen zu den Formeln aus kurven.ts — nur in den nachgeladenen Teilen (Hero-Bühne, zweiter Akt).
// ═══════════════════════════════════════════════════════════════════════════
import { K, type Kurve } from "./kurven";
import type { Baustein } from "./zeitleiste";
import type { DrehBaustein, DrehKurve } from "./drehbuch";

const glasZurueck: Kurve = (q) => 1 - K.glas(1 - q);

/** Name → Formel; ohne Namen bleibt die Kurve leer (die Zeitleiste nimmt dann power1.out wie GSAP). */
export function kurveVon(name?: DrehKurve): Kurve | undefined {
  if (name === undefined) return undefined;
  return name === "glas.zurueck" ? glasZurueck : K[name];
}

/** Die Bausteine eines Drehbuchs mit echten Kurven — fertig für baueZeitleiste(). */
export function mitKurven<Z extends string>(liste: readonly DrehBaustein<Z>[]): Baustein<Z>[] {
  return liste.map((b) => ({ zahl: b.zahl, ab: b.ab, dauer: b.dauer, nach: b.nach, von: b.von, kurve: kurveVon(b.kurve) }));
}
