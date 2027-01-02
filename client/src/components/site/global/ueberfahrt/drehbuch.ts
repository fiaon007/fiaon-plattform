// ═══════════════════════════════════════════════════════════════════════════
// DAS DREHBUCH DER ÜBERFAHRT — EINE ZEITTABELLE (E-542, Hero, 01.12.2026)
//
// Justin (01.12.2026) zu V2: „das Design gefällt mir sehr gut, die Animation kann ruhig ein wenig länger sein“. Darum steht hier
// das Drehbuch „lang“ (Analyse 2_prototyp_v2.md, Abschnitt 3.2/3.3): fertig nach 8,8 s am Rechner (vorher 5,8 s) und — mit
// Tempo 0,9 für alle Karten-Spuren — nach ≈ 7,9 s am Handy. Mehr Zeit bekommen Kamera, Flug, Landung und Urkunde, NICHT der
// Text: Zeile 2 kommt früh (0,55 s) und bekommt bei der Landung nur einen Lichtzug; Unterzeile 0,85 s, Knöpfe 0,94 s.
//
// „Länger / kürzer“ heißt: nur diese Datei ändern. Alles ist eine reine Funktion der Zeit (zeitleiste.ts): Sprung ans Ende,
// Kurzfassung für Wiederkehrer (ab 4,10 s mit Tempo 1,25 ≈ 3,8 s) und Prüfbilder bei genau 2,5 s fallen dabei von selbst ab.
// Die Text-Spur läuft als CSS-Animation (Compositor) — ihre Zeiten stehen auch hier und gehen als CSS-Variablen an den Hero.
// ═══════════════════════════════════════════════════════════════════════════
// Nur Typen — diese Tabelle lädt der Text des Heros im Seiten-Bündel; die Kurven selbst löst drehbuch-kurven.ts in den
// nachgeladenen Teilen auf (D11: kein Kern-Code im Startseiten-Bündel).
import type { KurvenName } from "./kurven";

/** Eine Kurve beim Namen (kurven.ts, K) — „glas.zurueck“ ist „glas“ rückwärts (GSAP „yoyo“). */
export type DrehKurve = KurvenName | "glas.zurueck";
/** Ein Baustein des Drehbuchs: wie Baustein (zeitleiste.ts), nur mit dem NAMEN der Kurve. */
export interface DrehBaustein<Z extends string = string> { zahl: Z; ab: number; dauer: number; nach: number; von?: number; kurve?: DrehKurve }

// ═══ Der Hero ═══════════════════════════════════════════════════════════════
/** Der Zustand des Heros: jede Zahl, die sich bewegt (Karte, Flug, Orte, Staaten, Urkunde, Lichtzug, Puls). */
export const HELD_START = {
  k1: 0, k2: 0, neig: 56, gitter: 0.35, land: 0.8, dachLinie: 0, dach: 0, schimmer: 0,
  o0: 0, o1: 0, o2: 0, notiz: 0, schild: 0, meer: 0, zu: 0, funken: 0, p: 0, licht: 0, lot: 0,
  st0: 0, st1: 0, st2: 0, schraffur: 0, ring: 0, ringS: 0.35, leitAuf: 0,
  uOp: 0, uRx: 62, uSc: 0.95, uY: 10, tipp: 0, caret: 0, glanz: -40, sgS: 1.55, sgO: 0, sgR: -28, welle: 0,
  zLicht: 0, puls0: 1, puls1: 1, puls2: 1,
};
export type HeldZahl = keyof typeof HELD_START;
export type HeldZustand = Record<HeldZahl, number>;

export const HELD = {
  /** Ab hier ist der Hero fertig: data-hero-fertig, Ruhe, Neigen zum Zeiger. */
  FERTIG: 8.8,
  /** Ende der Ruhe-Spuren (Küsten-Schimmer, einmal der Puls der Punkte) — danach steht die Uhr. */
  ENDE: 11.6,
  /** Handy und Tablet hochkant: jede Karten-Spur dauert 90 % ihrer Länge — fertig nach 8,8 × 0,9 ≈ 7,9 s (heldTempo). */
  TEMPO_HANDY: 0.9,
  /** Wiederkehrer in derselben Sitzung: ab der Fahrt auf Delaware, schneller — ≈ (8,8 − 4,1) / 1,25 = 3,8 s. */
  KURZ_AB: 4.1,
  KURZ_TEMPO: 1.25,
  /** Ein Buchstabe der Namenszeile „IHRE FIRMA LLC“ (vorher 44 ms). */
  TIPP_S: 0.075,
  /**
   * Leistungs-Notbremse: Mittel der ersten 45 Bilder über 40 ms → Sprung ans Ende. Ein einzelner Hänger beim Laden zählt
   * höchstens 100 ms (sonst fiele der Auftakt auch auf schnellen Rechnern aus), und nach 2,5 s wird in jedem Fall entschieden.
   */
  NOTBREMSE_BILDER: 45,
  NOTBREMSE_MS: 40,
  NOTBREMSE_HAENGER_MS: 100,
  NOTBREMSE_SPAETESTENS_MS: 2500,
  /** Kommen die Kartendaten später als so viele Sekunden nach dem Start, steht die Karte gleich im Endbild. */
  KARTE_SPAETESTENS: 1.2,
} as const;
// Achtung Tempo: Die Uhr (zeitleiste.ts) zählt Drehbuch-Sekunden, Tempo < 1 heißt dort LANGSAMER. Das Handy soll aber früher
// fertig sein (Analyse 3.5: „Tempo 0,9 für alle Karten-Spuren“ = jede Spur auf 90 % ihrer Länge, fertig ≈ 7,9 s). Darum läuft
// die Uhr am Handy mit 1 / 0,9 ≈ 1,11 — nicht mit 0,9 (das gäbe 9,8 s).
/** Tempo der Uhr: am Handy laufen die Karten-Spuren auf 90 % ihrer Länge (fertig ≈ 7,9 s), sonst Echtzeit. */
export const heldTempo = (mobil: boolean, kurz: boolean): number => (kurz ? HELD.KURZ_TEMPO : 1) * (mobil ? 1 / HELD.TEMPO_HANDY : 1);

const b = (zahl: HeldZahl, ab: number, dauer: number, nach: number, kurve?: DrehKurve, von?: number): DrehBaustein<HeldZahl> => ({ zahl, ab, dauer, nach, kurve, von });

/**
 * Das Drehbuch „lang“ (Rechner, Tempo 1,0). Das Schild „Frankfurt · München · Zürich“ gehört zur Totale (`notiz`) und geht mit
 * der Kamera; im Endbild steht es wieder, jetzt am Bildrand (`schild`) — am Handy nicht (`mobil`, rechts ist kein Platz). So
 * kreuzt es auf der Fahrt keine Linie (held-schild.ts; bis 02.12. wanderte es mit und lag mitten auf der Bahn).
 * `zeichen`: Länge der Namenszeile (DE „IHRE FIRMA LLC“ = 14, EN „YOUR COMPANY LLC“ = 16) — je 75 ms.
 */
export function heldDrehbuch(mobil: boolean, zeichen: number): DrehBaustein<HeldZahl>[] {
  const tippDauer = Math.max(1, zeichen) * HELD.TIPP_S;
  const liste: DrehBaustein<HeldZahl>[] = [
    // ── Bild 1 — „Von hier aus“: Frankfurt · München · Zürich (0,00 – 1,90) ──
    b("gitter", 0, 1.8, 1, "power1.out"),
    b("land", 0, 1.2, 1, "power1.out"),
    b("dachLinie", 0, 1.3, 1, "power2.out"),
    b("dach", 0.45, 0.9, 1, "power1.out"),
    b("o0", 0.4, 0.7, 1, "power2.out"), b("o1", 0.58, 0.7, 1, "power2.out"), b("o2", 0.76, 0.7, 1, "power2.out"),
    b("funken", 1.0, 0.25, 1, "power1.out"),
    b("zu", 1.0, 0.9, 1, "power2.inOut"),
    b("licht", 1.75, 0.45, 1, "power2.out"),
    // ── Bild 2 — die Totale (1,90 – 4,10; sie steht 3,30 – 4,10) ──
    b("k1", 1.9, 1.4, 1, "sine.inOut"), b("neig", 1.9, 1.4, 40, "sine.inOut"),
    b("o0", 1.95, 0.45, 0, "power1.in"), b("o1", 1.95, 0.45, 0, "power1.in"), b("o2", 1.95, 0.45, 0, "power1.in"),
    b("p", 2.05, 3.4, 1, "sine.inOut"),
    b("lot", 2.25, 0.8, 1, "power1.out"),
    b("notiz", 2.8, 0.7, 1, "power1.out"),
    b("meer", 2.9, 1.0, 0.8, "power1.out"),
    b("dach", 3.0, 1.2, 0.55, "power1.inOut"),
    // ── Bild 3 — Fahrt auf Delaware, Landung bei 5,45 (4,10 – 6,10) ──
    b("k2", 4.1, 1.85, 1, "kamera"), b("neig", 4.1, 1.85, 48, "kamera"),
    b("notiz", 4.1, 0.35, 0, "power1.in"),
    b("st0", 5.1, 0.5, 1, "power2.out"),
    b("zLicht", 5.3, 1.0, 1, "sine.inOut"), // ruhiger als power2.inOut: Der Streifen ist 0,6 s statt 0,35 s in der Zeile zu sehen
    b("licht", 5.4, 0.6, 0, "power1.in"), b("lot", 5.4, 0.6, 0, "power1.in"),
    b("ring", 5.45, 1.4, 0, "power2.out", 0.85), b("ringS", 5.45, 1.4, 2.4, "power2.out", 0.35),
    b("st1", 5.45, 0.5, 1, "power2.out"), b("st2", 5.8, 0.5, 1, "power2.out"),
    b("schraffur", 6.0, 0.8, 1, "power2.out"),
    // ── Bild 4 — die gläserne Urkunde (6,15 – 8,80) ──
    b("uOp", 6.15, 0.35, 1, "power1.out"),
    b("uRx", 6.15, 1.4, 0, "aufstieg"), b("uSc", 6.15, 1.4, 1, "aufstieg"), b("uY", 6.15, 1.4, 0, "aufstieg"),
    b("leitAuf", 6.55, 0.8, 1, "power2.inOut"),
    b("tipp", 7.0, tippDauer, Math.max(1, zeichen), "linear"), b("caret", 7.0, 0, 1), b("caret", 8.3, 0.35, 0, "power1.out"),
    b("glanz", 7.2, 1.5, 330, "power2.inOut", -40),
    b("sgS", 8.05, 0.65, 1, "back.out(1.6)"), b("sgO", 8.05, 0.65, 1, "back.out(1.6)"), b("sgR", 8.05, 0.65, 0, "back.out(1.6)"),
    b("uY", 8.5, 0.11, 1.6, "power1.inOut", 0), b("uY", 8.61, 0.11, 0, "power1.inOut"),
    b("welle", 8.7, 0, 1),
    // ── Ruhe (ab 8,80): Küsten-Schimmer, einmal der Puls der Punkte, die (noch) nicht gewählt sind ──
    b("schimmer", 8.8, 1.4, 1, "power1.out"),
    b("puls0", 10.2, 0.5, 1.6, "glas"), b("puls0", 10.7, 0.5, 1, "glas.zurueck"),
    b("puls1", 10.36, 0.5, 1.6, "glas"), b("puls1", 10.86, 0.5, 1, "glas.zurueck"),
    b("puls2", 10.52, 0.5, 1.6, "glas"), b("puls2", 11.02, 0.5, 1, "glas.zurueck"),
  ];
  // Das Schild am Rand: sobald die Kamera steht (5,95 s) — am Handy braucht die Urkunde den Platz.
  if (!mobil) liste.push(b("schild", 6.0, 0.7, 1, "power1.out"));
  return liste;
}

// ═══ Der Hero der feinen Startseite (E-698, 01.01.2027) ═════════════════════
/**
 * Derselbe Flug, lückenlos geschnitten: Im langen Drehbuch stand von 5,45 bis 6,50 s fast nichts zu sehen (das Licht war gelandet,
 * die Urkunde noch nicht da). Hier wächst sie aus dem Landering. Funken, Küstenschimmer, Glanzzug, Siegelwelle und der Lichtzug über
 * der Überschrift entfallen. Mit Tempo 1,1 steht die Urkunde nach gut 4 s im Bild, und der Hero ist nach ≈ 6,2 s fertig (Handy ≈ 5,6 s):
 * ein wenig länger als die 5,8 s, zu denen Justin am 01.12. „ruhig ein wenig länger“ sagte. Länger oder kürzer heißt: nur TEMPO ändern.
 * Solange die Kamera fährt, steht keine Schrift auf der Karte: Die Städte gehen vorher, „Atlantik“ und das Schild am Rand kommen danach.
 */
export const HELD_FEIN = { ...HELD, FERTIG: 6.8, ENDE: 8.9, KURZ_AB: 2.9, TIPP_S: 0.06, TEMPO: 1.1 } as const;
/** Tempo der Uhr in der feinen Fassung (Drehbuch-Sekunden je Sekunde): Die Kurzfassung für Wiederkehrer läuft wie bisher. */
export const heldTempoFein = (mobil: boolean, kurz: boolean): number => heldTempo(mobil, kurz) * (kurz ? 1 : HELD_FEIN.TEMPO);

export function heldDrehbuchFein(mobil: boolean, zeichen: number): DrehBaustein<HeldZahl>[] {
  const n = Math.max(1, zeichen), getippt = 5.25 + n * HELD_FEIN.TIPP_S, siegel = Math.max(6.12, getippt + 0.03);
  const liste: DrehBaustein<HeldZahl>[] = [
    // ── Frankfurt · München · Zürich ──
    b("gitter", 0, 1.3, 1, "power1.out"), b("land", 0, 0.9, 1, "power1.out"), b("dachLinie", 0, 0.95, 1, "power2.out"), b("dach", 0.3, 0.7, 1, "power1.out"),
    b("o0", 0.25, 0.5, 1, "power2.out"), b("o1", 0.37, 0.5, 1, "power2.out"), b("o2", 0.49, 0.5, 1, "power2.out"),
    b("zu", 0.7, 0.65, 1, "power2.inOut"), b("licht", 1.2, 0.35, 1, "power2.out"),
    // ── Über den Atlantik ──
    b("k1", 1.35, 1.15, 1, "sine.inOut"), b("neig", 1.35, 1.15, 40, "sine.inOut"),
    b("o0", 1.5, 0.35, 0, "power1.in"), b("o1", 1.5, 0.35, 0, "power1.in"), b("o2", 1.5, 0.35, 0, "power1.in"),
    b("p", 1.45, 2.6, 1, "sine.inOut"), b("lot", 1.6, 0.6, 1, "power1.out"),
    b("dach", 2.2, 0.9, 0.55, "power1.inOut"),
    // ── Delaware: Landung bei 4,05 ──
    b("k2", 2.9, 1.6, 1, "kamera"), b("neig", 2.9, 1.6, 48, "kamera"), b("meer", 4.5, 0.6, 0.8, "power1.out"),
    b("st0", 3.75, 0.45, 1, "power2.out"), b("licht", 4.0, 0.5, 0, "power1.in"), b("lot", 4.0, 0.5, 0, "power1.in"),
    b("ring", 4.05, 1.2, 0, "power2.out", 0.85), b("ringS", 4.05, 1.2, 2.4, "power2.out", 0.35),
    b("st1", 4.05, 0.45, 1, "power2.out"), b("st2", 4.3, 0.45, 1, "power2.out"), b("schraffur", 4.45, 0.7, 1, "power2.out"),
    // ── Eine Linie wächst aus dem Punkt, daraus richtet sich das Blatt auf ──
    b("leitAuf", 4.2, 0.5, 1, "power2.inOut"),
    b("uOp", 4.55, 0.14, 1, "linear"), b("uRx", 4.55, 1.2, 0, "power3.out", 48), b("uSc", 4.55, 1.2, 1, "power3.out"), b("uY", 4.55, 1.2, 0, "power3.out"),
    b("tipp", 5.25, n * HELD_FEIN.TIPP_S, n, "linear"), b("caret", 5.25, 0, 1), b("caret", getippt + 0.2, 0.3, 0, "power1.out"),
    // ── Das Siegel drückt sich ein, das Blatt gibt nach ──
    b("sgO", siegel, 0.12, 1, "power1.out"), b("sgS", siegel, 0.26, 1, "power2.inOut", 1.28), b("sgR", siegel, 0.26, 0, "power2.inOut", -10),
    b("uY", siegel + 0.24, 0.1, 1.6, "power1.inOut", 0), b("uY", siegel + 0.34, 0.16, 0, "power1.inOut"),
    // ── Ruhe: einmal der Puls der Punkte, die man wählen kann ──
    b("puls0", 7.6, 0.5, 1.6, "glas"), b("puls0", 8.1, 0.5, 1, "glas.zurueck"),
    b("puls1", 7.72, 0.5, 1.6, "glas"), b("puls1", 8.22, 0.5, 1, "glas.zurueck"),
    b("puls2", 7.84, 0.5, 1.6, "glas"), b("puls2", 8.34, 0.5, 1, "glas.zurueck"),
  ];
  if (!mobil) liste.push(b("schild", 4.5, 0.6, 1, "power1.out"));
  return liste;
}

/**
 * Die Text-Spur (CSS-Animation, startet mit der Karte, sobald das Ladebild geht). Zeiten in Sekunden; der Hero setzt sie als
 * CSS-Variablen (--ue-t-…). Bei 1,30 s steht der zweite Knopf zu 89 % und der erste zu 93 % (Kurve glas) — die Knöpfe sind
 * ohnehin immer bedienbar (Deckkraft sperrt keinen Klick). Geprüft in scripts/pruef-verkaufsmotor.ts (11.12).
 */
export const TEXT_SPUR = {
  auge: { ab: 0.02, dauer: 0.9 },
  wort: { ab: 0.08, dauer: 0.95, staffel: 0.075 },
  zeile2: { ab: 0.55, dauer: 0.9 },
  unter: { ab: 0.85, dauer: 0.95 },
  knopf: { ab: 0.94, dauer: 0.9, staffel: 0.07 },
  weiter: { ab: 1.4, dauer: 1.0 },
} as const;

/** Die Ruhe nach „fertig“ (CSS): der gewählte Punkt atmet 3 × 3,6 s; der Glanzzug über die Urkunde ab 12 s alle 10 s (1,8 s). */
export const RUHE = {
  atmen: { anzahl: 3, dauer: 3.6 },
  glanz: { ab: 12.0, alle: 10, dauer: 1.8 },
  welle: 1.1,
} as const;

/** Die Wahl eines Bundesstaats nach dem Auftakt: neuer Anflug vom Bildrand, Landung, Ring, Hinweislinie, Schraffur. */
export const WAHL_START = { aktiv: 0, p: 1, licht: 0, leit: 1, ring: 0, ringS: 0.35, schild: 1, sch0: 0, sch1: 0, sch2: 0 };
export type WahlZahl = keyof typeof WAHL_START;
export const WAHL = { FLUG: 1.15, LICHT_AUS: 0.45, RING: 1.1, LEIT: 0.5, SCHRAFFUR: 0.6 } as const;
/** Die Spuren eines neuen Anflugs: p0 = Anteil, ab dem die Bahn ins Bild kommt; ziel = 0/1/2 (Schraffur wandert dorthin). */
export function wahlDrehbuch(p0: number, ziel: number, von: Record<"sch0" | "sch1" | "sch2", number>): DrehBaustein<WahlZahl>[] {
  const f = WAHL.FLUG;
  const w = (zahl: WahlZahl, ab: number, dauer: number, nach: number, kurve?: DrehKurve, vonWert?: number): DrehBaustein<WahlZahl> => ({ zahl, ab, dauer, nach, kurve, von: vonWert });
  return [
    w("aktiv", 0, 0, 1, undefined, 0),
    w("p", 0, f, 1, "power2.inOut", p0),
    w("licht", 0, 0, 1, undefined, 0), w("leit", 0, 0, 0, undefined, 0),
    w("sch0", 0, WAHL.SCHRAFFUR, ziel === 0 ? 1 : 0, "power2.out", von.sch0),
    w("sch1", 0, WAHL.SCHRAFFUR, ziel === 1 ? 1 : 0, "power2.out", von.sch1),
    w("sch2", 0, WAHL.SCHRAFFUR, ziel === 2 ? 1 : 0, "power2.out", von.sch2),
    // Das Schild am Rand geht, solange das Licht anfliegt, und steht danach an der freien Stelle der neuen Bahn.
    w("schild", 0, 0.2, 0, "power1.in", 1), w("schild", f + 0.1, 0.6, 1, "power1.out"),
    // Landung
    w("licht", f, WAHL.LICHT_AUS, 0, "power1.in"),
    w("ring", f, WAHL.RING, 0, "power2.out", 0.85), w("ringS", f, WAHL.RING, 2.4, "power2.out", 0.35),
    w("leit", f, WAHL.LEIT, 1, "power2.inOut", 0),
    w("aktiv", f + WAHL.RING, 0, 0),
  ];
}
export const WAHL_ENDE = WAHL.FLUG + WAHL.RING;
/** Feine Fassung: kürzer. Die Schraffur wandert erst, wenn das Licht gleich landet, und dann wechseln auch die Worte der Urkunde (WORTE). */
export const WAHL_FEIN = { FLUG: 0.9, LICHT_AUS: 0.35, RING: 0.9, LEIT: 0.4, SCHRAFFUR: 0.5, WORTE: 0.74 } as const;
export const WAHL_FEIN_ENDE = WAHL_FEIN.FLUG + WAHL_FEIN.RING;
export function wahlDrehbuchFein(p0: number, ziel: number, von: Record<"sch0" | "sch1" | "sch2", number>): DrehBaustein<WahlZahl>[] {
  const f = WAHL_FEIN.FLUG, sch = f - 0.1;
  const w = (zahl: WahlZahl, ab: number, dauer: number, nach: number, kurve?: DrehKurve, vonWert?: number): DrehBaustein<WahlZahl> => ({ zahl, ab, dauer, nach, kurve, von: vonWert });
  return [
    w("aktiv", 0, 0, 1, undefined, 0), w("p", 0, f, 1, "power2.inOut", p0),
    w("licht", 0, 0, 1, undefined, 0), w("leit", 0, 0.16, 0, "power1.in", 1),
    w("sch0", sch, WAHL_FEIN.SCHRAFFUR, ziel === 0 ? 1 : 0, "power2.out", von.sch0),
    w("sch1", sch, WAHL_FEIN.SCHRAFFUR, ziel === 1 ? 1 : 0, "power2.out", von.sch1),
    w("sch2", sch, WAHL_FEIN.SCHRAFFUR, ziel === 2 ? 1 : 0, "power2.out", von.sch2),
    w("schild", 0, 0.16, 0, "power1.in", 1), w("schild", f + 0.1, 0.5, 1, "power1.out"),
    w("licht", f, WAHL_FEIN.LICHT_AUS, 0, "power1.in"),
    w("ring", f, WAHL_FEIN.RING, 0, "power2.out", 0.85), w("ringS", f, WAHL_FEIN.RING, 2.4, "power2.out", 0.35),
    w("leit", f, WAHL_FEIN.LEIT, 1, "power2.inOut", 0),
    w("aktiv", f + WAHL_FEIN.RING, 0, 0),
  ];
}

// ═══ Der zweite Akt — die Urkunde wendet sich zum Mandat ════════════════════
/** Zwei Stufen: ab ZEIGEN (12 % im Bild) erscheint die Urkunde und wartet bei WARTE, ab SCHWELLE (55 %) wendet sie sich. Drehung 1,60 s, Ziffern-Staffel 0,08 s (Analyse 3.7). */
export const AKT_START = {
  kOp: 0, kY: 70, kRx: 16, glanz: -40, dreh: 0,
  z0: 0, z1: 0, z2: 0, z3: 0, z4: 0, z5: 0, satz: 0, r0: 0, r1: 0, fuss: 0,
};
export type AktZahl = keyof typeof AKT_START;
export const AKT = { ZEIGEN: 0.12, WARTE: 1.2, SCHWELLE: 0.55, WENDE_AB: 1.25, WENDE: 1.6, ZIFFERN: 6, ENDE: 3.7 } as const;
export function aktDrehbuch(): DrehBaustein<AktZahl>[] {
  const a = (zahl: AktZahl, ab: number, dauer: number, nach: number, kurve?: DrehKurve, von?: number): DrehBaustein<AktZahl> => ({ zahl, ab, dauer, nach, kurve, von });
  return [
    a("kOp", 0, 1.2, 1, "glas"), a("kY", 0, 1.2, 0, "glas"), a("kRx", 0, 1.2, 0, "glas"),
    // bis 460 %: Auf der hochkanten Urkunde (Handy) blieb der schräge Streifen bei 360 % unten rechts im Bild stehen
    a("glanz", 0.3, 1.4, 460, "power2.inOut", -40),
    a("dreh", AKT.WENDE_AB, AKT.WENDE, 180, "wende"),
    ...([0, 1, 2, 3, 4, 5] as const).map((i) => a(`z${i}` as AktZahl, 2.05 + i * 0.08, 1.1, 1, "glas")),
    a("satz", 2.4, 0.9, 1, "glas"),
    a("r0", 2.5, 0.9, 1, "glas"), a("r1", 2.6, 0.9, 1, "glas"),
    a("fuss", 2.85, 0.8, 1, "glas"),
  ];
}
