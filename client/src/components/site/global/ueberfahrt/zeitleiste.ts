// ═══════════════════════════════════════════════════════════════════════════
// DIE ZEITLEISTE DER ÜBERFAHRT — ERSATZ FÜR GSAP (E-542, Kern, 01.12.2026)
//
// Was ist das? Ein Drehbuch aus Bausteinen („Zahl X geht ab Sekunde 2,6 in 1,25 s mit der Kurve ‚kamera‘ auf 48“)
// und eine Uhr, die es abspielt. Der Zustand ist eine REINE Funktion der Zeit: zustandBei(t). Daraus folgt alles,
// was der Prototyp mit GSAP mühsam hatte: Springen (Überspringen, „weniger Bewegung“, Kurzfassung für
// Wiederkehrer), Tempo (Handy 0,9) und Prüfbilder bei genau 2,5 s — auch ohne Browser prüfbar.
//
// Regeln wie GSAP .to(): Fehlt „von“, beginnt ein Baustein beim Wert, den seine Zahl zu seinem Start hat. Ein
// Baustein ohne Kurve läuft mit power1.out (GSAP-Standard). Dauer 0 = Sprung beim Start. Überlappen sich zwei
// Bausteine derselben Zahl, gilt ab seinem Start der später beginnende (ueberlappungen() findet solche Stellen).
//
// Die Uhr: requestAnimationFrame („mal mir das nächste Bild“), hält bei verborgenem Tab an, deckelt jeden Schritt
// auf 50 ms (kein Sprung nach einer Pause), kennt Tempo, Sprung ans Ende und Abbruch.
// ═══════════════════════════════════════════════════════════════════════════
import { STANDARD_KURVE, type Kurve } from "./kurven";

/** Ein Baustein des Drehbuchs. Zeiten in Sekunden. */
export interface Baustein<Z extends string = string> {
  /** Welche Zahl des Zustands sich bewegt. */
  zahl: Z;
  /** Start in Sekunden ab Beginn. */
  ab: number;
  /** Dauer in Sekunden; 0 = Sprung beim Start. */
  dauer: number;
  /** Zielwert. */
  nach: number;
  /** Startwert. Fehlt er: der Wert der Zahl beim Start des Bausteins (wie GSAP .to()). Gesetzt: wie fromTo mit immediateRender:false. */
  von?: number;
  /** Fehlt sie: power1.out. */
  kurve?: Kurve;
}

export type Zustand<Z extends string> = Record<Z, number>;

interface Fest<Z extends string> { zahl: Z; ab: number; dauer: number; nach: number; von: number; kurve: Kurve }

export interface Zeitleiste<Z extends string> {
  /** Ende in Sekunden (letzter Baustein oder ausdrücklich gesetzt). */
  readonly ende: number;
  readonly start: Readonly<Zustand<Z>>;
  /** Die Bausteine mit aufgelöstem Startwert, je Zahl nach Start sortiert. */
  readonly bausteine: readonly Readonly<Fest<Z>>[];
  /** Der ganze Zustand zur Zeit t (schreibt in `ziel`, wenn gegeben — dann ohne neue Objekte je Bild). */
  zustandBei(t: number, ziel?: Zustand<Z>): Zustand<Z>;
  /** Eine Zahl zur Zeit t. */
  wert(zahl: Z, t: number): number;
}

const anteil = (b: Fest<string>, t: number): number => {
  if (b.dauer <= 0) return 1;
  const q = (t - b.ab) / b.dauer;
  return q <= 0 ? 0 : q >= 1 ? 1 : q;
};
const auswerten = (b: Fest<string>, t: number): number => {
  const q = anteil(b, t);
  // Bei q = 1 genau den Zielwert, nicht von + (nach − von) · 1 (Rundungsrest).
  return q >= 1 ? b.nach : b.von + (b.nach - b.von) * b.kurve(q);
};
function wertIn<Z extends string>(liste: readonly Fest<Z>[], startwert: number, t: number): number {
  let gilt: Fest<Z> | null = null;
  for (const b of liste) { if (b.ab <= t) gilt = b; else break; }
  return gilt ? auswerten(gilt, t) : startwert;
}

/** Baut aus Startzustand und Bausteinen die Zeitleiste. Bausteine mit gleichem Start: der spätere in der Liste gilt. */
export function baueZeitleiste<Z extends string>(start: Zustand<Z>, bausteine: readonly Baustein<Z>[], ende?: number): Zeitleiste<Z> {
  const jeZahl = new Map<Z, Fest<Z>[]>();
  const sortiert = bausteine.map((b, i) => ({ b, i })).sort((a, c) => a.b.ab - c.b.ab || a.i - c.i);
  const alle: Fest<Z>[] = [];
  for (const { b } of sortiert) {
    if (!(b.zahl in start)) throw new Error(`Zeitleiste: unbekannte Zahl ${String(b.zahl)}`);
    if (!(b.dauer >= 0) || !Number.isFinite(b.ab)) throw new Error(`Zeitleiste: Baustein ${String(b.zahl)} ohne gültige Zeit`);
    const liste = jeZahl.get(b.zahl) ?? [];
    const von = b.von ?? wertIn(liste, start[b.zahl], b.ab);
    const fest: Fest<Z> = { zahl: b.zahl, ab: b.ab, dauer: b.dauer, nach: b.nach, von, kurve: b.kurve ?? STANDARD_KURVE };
    liste.push(fest);
    jeZahl.set(b.zahl, liste);
    alle.push(fest);
  }
  const schluss = ende ?? alle.reduce((m, b) => Math.max(m, b.ab + b.dauer), 0);
  const zahlen = Object.keys(start) as Z[];
  return {
    ende: schluss,
    start: { ...start },
    bausteine: alle,
    zustandBei(t, ziel) {
      const aus = ziel ?? ({} as Zustand<Z>);
      for (const z of zahlen) {
        const liste = jeZahl.get(z);
        aus[z] = liste ? wertIn(liste, start[z], t) : start[z];
      }
      return aus;
    },
    wert(zahl, t) {
      const liste = jeZahl.get(zahl);
      return liste ? wertIn(liste, start[zahl], t) : start[zahl];
    },
  };
}

/** Findet Bausteine derselben Zahl, die sich zeitlich überschneiden (im Drehbuch meist ein Versehen). */
export function ueberlappungen<Z extends string>(bausteine: readonly Baustein<Z>[]): { zahl: Z; erster: number; zweiter: number }[] {
  const aus: { zahl: Z; erster: number; zweiter: number }[] = [];
  for (let i = 0; i < bausteine.length; i++) {
    for (let j = i + 1; j < bausteine.length; j++) {
      const a = bausteine[i], b = bausteine[j];
      if (a.zahl !== b.zahl) continue;
      const [frueh, spaet] = a.ab <= b.ab ? [a, b] : [b, a];
      if (spaet.ab < frueh.ab + frueh.dauer - 1e-9) aus.push({ zahl: a.zahl, erster: i, zweiter: j });
    }
  }
  return aus;
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE UHR
// ═══════════════════════════════════════════════════════════════════════════

/** Was die Uhr vom Browser braucht — für den Prüfstand ohne Browser austauschbar. */
export interface UhrUmgebung {
  bildAnfordern(fn: (zeitstempel: number) => void): number;
  bildAbbrechen(id: number): void;
  jetzt(): number;
  verborgen(): boolean;
  /** Meldet jeden Wechsel sichtbar/verborgen; gibt die Abmeldung zurück. */
  beiSichtwechsel(fn: () => void): () => void;
}

export function browserUmgebung(): UhrUmgebung {
  return {
    bildAnfordern: (fn) => requestAnimationFrame(fn),
    bildAbbrechen: (id) => cancelAnimationFrame(id),
    jetzt: () => performance.now(),
    verborgen: () => typeof document !== "undefined" && document.visibilityState === "hidden",
    beiSichtwechsel: (fn) => {
      if (typeof document === "undefined") return () => {};
      document.addEventListener("visibilitychange", fn);
      return () => document.removeEventListener("visibilitychange", fn);
    },
  };
}

export interface UhrOptionen {
  /** Wird mit der Zeit in Sekunden aufgerufen — bei jedem Bild, bei los() und bei jedem Sprung. */
  beiBild: (t: number) => void;
  /** Ende in Sekunden; dort hält die Uhr und ruft einmal beiEnde. Ohne Ende läuft sie, bis halt() kommt. */
  ende?: number;
  beiEnde?: () => void;
  /** 1 = Echtzeit, 0,9 = langsamer (Handy), 1,25 = schneller (Kurzfassung). */
  tempo?: number;
  /** Höchstens so viele Millisekunden je Bild (Standard 50) — nach einem Ruckler springt nichts. */
  deckelMs?: number;
  umgebung?: UhrUmgebung;
}

export interface Uhr {
  readonly zeit: number;
  readonly laeuft: boolean;
  readonly fertig: boolean;
  tempo: number;
  /** Startet (oder setzt fort) — ab `ab` Sekunden, wenn gegeben. Zeichnet sofort ein Bild. */
  los(ab?: number): void;
  /** Hält an (bleibt bei der jetzigen Zeit). */
  halt(): void;
  /** Setzt die Zeit und zeichnet ein Bild; läuft danach weiter, wenn sie lief. Erreicht der Sprung das Ende: fertig. */
  springe(t: number): void;
  /** Sprung ans Ende (Überspringen, Hero verlässt das Bild, „weniger Bewegung“). */
  springeZumEnde(): void;
  /** Für immer stoppen, alle Zuhörer abmelden (React-Abbau). */
  abbrechen(): void;
}

export function neueUhr(o: UhrOptionen): Uhr {
  const u = o.umgebung ?? browserUmgebung();
  const ende = o.ende ?? Infinity;
  const deckel = o.deckelMs ?? 50;
  let tempo = o.tempo ?? 1;
  let t = 0, letzt = 0, raf = 0;
  let laeuft = false, gewollt = false, fertig = false, weg = false;

  const stoppen = () => {
    if (raf) u.bildAbbrechen(raf);
    raf = 0;
    laeuft = false;
  };
  const amEnde = () => {
    t = ende;
    stoppen();
    gewollt = false;
    if (!fertig) { fertig = true; o.beiBild(t); o.beiEnde?.(); }
  };
  const schritt = (stempel: number) => {
    raf = 0;
    if (!laeuft || weg) return;
    const dt = Math.max(0, Math.min(deckel, stempel - letzt));
    letzt = stempel;
    t += (dt / 1000) * tempo;
    if (t >= ende) { amEnde(); return; }
    o.beiBild(t);
    if (laeuft) raf = u.bildAnfordern(schritt);
  };
  const anfahren = () => {
    if (laeuft || weg || fertig || u.verborgen()) return;
    laeuft = true;
    letzt = u.jetzt();
    raf = u.bildAnfordern(schritt);
  };
  const abmelden = u.beiSichtwechsel(() => {
    if (weg) return;
    if (u.verborgen()) stoppen();
    else if (gewollt) anfahren();
  });

  return {
    get zeit() { return t; },
    get laeuft() { return laeuft; },
    get fertig() { return fertig; },
    get tempo() { return tempo; },
    set tempo(v: number) { tempo = v > 0 ? v : tempo; },
    los(ab) {
      if (weg) return;
      if (ab !== undefined) { t = Math.max(0, ab); fertig = false; }
      if (t >= ende) { amEnde(); return; }
      gewollt = true;
      o.beiBild(t);
      anfahren();
    },
    halt() { gewollt = false; stoppen(); },
    springe(neu) {
      if (weg) return;
      t = Math.max(0, neu);
      if (t >= ende) { amEnde(); return; }
      fertig = false;
      o.beiBild(t);
    },
    springeZumEnde() {
      if (weg || !Number.isFinite(ende)) return;
      amEnde();
    },
    abbrechen() {
      if (weg) return;
      weg = true;
      stoppen();
      gewollt = false;
      abmelden();
    },
  };
}
