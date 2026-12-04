// ═══════════════════════════════════════════════════════════════════════════
// DIE LAGE DES REISEWEGS (E-542 Bau-3, A3; neu gezeichnet von A6, 04.12.2026)
//
// Vorher: eine milchige Glaslinse, links daran die Stationen als Liste — die Prüfer sahen einen Zeitstrahl im Ballon, gut 60 % der Kugel leer
// und im Auftritt eine leere weiße Kugel mitten im Bild. Jetzt ist der Weg selbst das Bild, wie die Überfahrt der Startseite: Ein Lichtfaden
// kommt von rechts oben (fern, haarfein) und zieht in EINEM weiten, ruhigen Bogen durch die Mitte nach unten (kein Zickzack); die Stationen sind
// kleine Lichter auf ihm, die Titel stehen dünn abwechselnd links und rechts. Am Ende liegt das Ziel
// (Urkunde, die Menschen, eine Karte) oder ein Landepunkt, an dem das Lot der Karte hängt.
// Dieselbe Lage für jede Breite: Weil die Titel abwechseln, hat jeder auf seiner Seite den doppelten Abstand — auch am Handy zwei, drei Zeilen.
// Alles in 1/10 em (Breite 460 = 46 em), einmal gerechnet — kein Messen im DOM, kein Nachrutschen.
// ═══════════════════════════════════════════════════════════════════════════
import { band, flugBild, kurve, pfad, type Punkt, type Stueck } from "./zeichnung";

export interface BogenKnoten {
  x: number; y: number;
  /** Auf welcher Seite des Fadens der Titel steht. */
  seite: "links" | "rechts";
  /** Platz für den Titel (von der Perle bis zum Rand). */
  breite: number;
  /** Wann das Licht hier vorbeikommt (0 … 1 des Flugs). */
  t: number;
}
export interface BogenLage {
  /** Höhe des ganzen Felds. */
  H: number;
  knoten: BogenKnoten[];
  /** Wo das Ziel hängt (Mitte oben) — ohne Ziel der Landepunkt am Ende des Fadens. */
  ziel: Punkt;
  pfad: string;
  band: string;
  /** Wo das Licht zu gleichen Zeitschritten steht (SCHRITTE + 1 Punkte) — für Vorhang und Lichtpunkt im Stilblatt. */
  flug: Punkt[];
}

/** Mitte des Wegs; der Bogen beginnt rechts der Mitte, holt bis zur Hälfte nach links aus und kehrt zurück (Pendel). */
const MITTE = 230, RECHTS = 14, AUSHOLEN = 36;
const bogenX = (u: number) => MITTE + RECHTS - AUSHOLEN * Math.sin(Math.PI * u);
/** Abstand zwischen Perle und Titel. */
const LUFT = 26;
/** Abstand der Stationen je Anzahl — mit Ziel etwas enger, damit Weg und Ziel zusammen in den Platz passen. */
const TAKT: Record<number, readonly [number, number]> = { 3: [92, 80], 4: [84, 72], 5: [76, 64], 6: [68, 58], 7: [60, 54], 8: [54, 50], 9: [48, 46], 10: [44, 42] };
/** Was am Ende des Fadens liegt: Abstand der Oberkante unter der letzten Station und wie weit es darunter reicht. */
const ZIEL = { urkunde: [52, 112], gesicht: [50, 150], karte: [48, 132], "karte-gross": [48, 150] } as const;
export type BogenZiel = keyof typeof ZIEL;

export function bogenLage(anzahl: number, was?: BogenZiel): BogenLage {
  const n = Math.max(3, Math.min(10, anzahl));
  const takt = TAKT[n][was ? 1 : 0], y0 = 58;
  // Der erste Titel steht links: Rechts oben kommt der Faden herein.
  const knoten0 = Array.from({ length: n }, (_, i) => {
    const seite: BogenKnoten["seite"] = i % 2 === 0 ? "links" : "rechts";
    const x = bogenX(i / (n - 1));
    return { x, y: y0 + takt * i, seite, breite: seite === "links" ? x - LUFT - 4 : 456 - x - LUFT };
  });
  const letzte = knoten0[n - 1];
  const ende: Punkt = [MITTE, letzte.y + (was ? ZIEL[was][0] : 36)];
  const start: Punkt = [458, 3];
  // Hinein: von fern rechts oben, flach anfangs, dann in einem weiten Bogen zur ersten Station.
  const erste = knoten0[0];
  const vor: Punkt = [erste.x + 70, erste.y - 46];
  const rein: Stueck = [[392, 6], vor, [erste.x, erste.y]];
  // Durch die Stationen: weiche Kurve (Catmull-Rom) auf dem Pendel — je Abschnitt ein Zwischenpunkt, sonst würde sie zwischen den Lichtern gerade.
  const pendel: Punkt[] = [];
  knoten0.forEach((k, i) => {
    pendel.push([k.x, k.y]);
    if (i < n - 1) { const u = (i + 0.5) / (n - 1); pendel.push([bogenX(u), k.y + takt / 2]); }
  });
  const alle: Punkt[] = [...pendel, ende];
  const stuecke: Stueck[] = [rein];
  for (let i = 0; i < alle.length - 1; i++) {
    const v = i === 0 ? vor : alle[i - 1], s = alle[i], t = alle[i + 1], w = alle[Math.min(alle.length - 1, i + 2)];
    stuecke.push([[s[0] + (t[0] - v[0]) / 6, s[1] + (t[1] - v[1]) / 6], [t[0] - (w[0] - s[0]) / 6, t[1] - (w[1] - s[1]) / 6], t]);
  }
  const punkte = kurve(start, stuecke);
  const flug = flugBild(punkte);
  return {
    H: was ? ende[1] + ZIEL[was][1] : ende[1] + 22,
    knoten: knoten0.map((k) => ({ ...k, t: flug.zeitBei([k.x, k.y]) })),
    ziel: ende,
    pfad: pfad(start, stuecke), band: band(punkte, 0.5, 2.6),
    flug: flug.punkte,
  };
}
