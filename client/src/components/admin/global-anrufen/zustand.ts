// ═══════════════════════════════════════════════════════════════════════════
// LEADS ANRUFEN — die Zustandsmaschine der Seite (E-611, 21.12.2026)
//
// Rein: kein React, kein Netz, keine Uhr (die Zeit kommt als Parameter). Geprüft von
// scripts/pruef-global-dialer-zustand.ts — ohne Browser, ohne Datenbank.
//
// bereit → waehlt → klingelt → gespraech → nachbereitung → bereit (nächster Lead)
//
// WARUM EINE MASCHINE: Das Telefon hängt außerhalb der Seite und meldet sich nur über Fensterereignisse. Die kommen
// doppelt, zu spät oder von einem anderen Gespräch (die Hotline klingelt auf demselben Gerät). Ohne feste Übergänge
// spränge die Seite mitten im Gespräch zum nächsten Lead oder hielte einen Hotline-Anruf für ihren eigenen.
// Drei Regeln, die hier stehen und nirgends sonst:
//   1. Zu Ende ist ein Gespräch NUR mit „fiaon-anruf-ende“ — „aktiv: false“ allein reicht nie. (Bleibt das Ende ganz aus, weil das Telefon
//      abgebaut wurde, räumt „verloren“ auf — erst nach zwei Sekunden Stille.)
//   2. Gewählt wird nur mit Klick; während eines Gesprächs nimmt die Maschine kein zweites an.
//   3. Justins Hand gewinnt: Was er im Formular angefasst hat, überschreibt die KI nicht mehr.
// ═══════════════════════════════════════════════════════════════════════════
import {
  DIALER_ERGEBNIS_TEXT, DIALER_GRUPPEN, DIALER_QUELLE, dialerSortieren,
  type AnrufAbgelehntDetail, type AnrufEndeDetail, type AnrufStandDetail, type DialerAnruf, type DialerErgebnis,
  type DialerGruppe, type DialerKey, type DialerLead, type DialerOffen, type DialerZeile,
} from "@shared/fiaon-global-dialer";
import { berlinJetzt, dauerWort, tagPlus, tagWort, uhrAusMinuten, uhrzeit } from "./formate";

// ── Der Anruf ────────────────────────────────────────────────────────────────
export type Phase = "bereit" | "waehlt" | "klingelt" | "gespraech" | "nachbereitung";

/** Wen wir anrufen — festgehalten beim Klick, damit ein Blick auf einen anderen Lead nichts verwechselt. */
export interface Ziel { key: DialerKey; firmaId: number | null; angebotId: number | null; titel: string; nummer: string }
/** Ein Gespräch, das Justin schon verlassen hat, während die KI noch schreibt. */
export interface Nachlauf { callId: number; key: DialerKey; titel: string; seit: number }

export interface Zustand {
  phase: Phase;
  ziel: Ziel | null;
  callId: number | null;
  /** Hat das Telefon auf unseren Klick überhaupt reagiert? */
  bestaetigt: boolean;
  /** Ab wann gesprochen wird (ms) — vorher läuft keine Uhr. */
  beginn: number | null;
  endeAm: number | null;
  dauerSek: number | null;
  verbunden: boolean;
  mitAufnahme: boolean;
  /** Was Justin während des Gesprächs mitschreibt; wandert in die Nachbereitung, nie zum nächsten Lead. */
  notiz: string;
  hinweis: { key: DialerKey | null; text: string } | null;
  /** Die Leitung ist mit einem anderen Gespräch belegt (Hotline, Rückruf aus dem Telefon). */
  fremd: boolean;
  nachlauf: Nachlauf[];
  /** Eine Notiz, die sich nicht speichern ließ — sie bleibt sichtbar stehen, bis Justin sie woanders hat. */
  rettung: { titel: string; text: string } | null;
}

export const START: Zustand = {
  phase: "bereit", ziel: null, callId: null, bestaetigt: false, beginn: null, endeAm: null, dauerSek: null,
  verbunden: false, mitAufnahme: false, notiz: "", hinweis: null, fremd: false, nachlauf: [], rettung: null,
};
/** Zurück auf Anfang — was über den einen Anruf hinaus gilt, bleibt stehen. */
const vonVorn = (z: Zustand, neu: Partial<Zustand> = {}): Zustand => ({ ...START, fremd: z.fremd, nachlauf: z.nachlauf, rettung: z.rettung, ...neu });

export type Ereignis =
  | { art: "anrufen"; ziel: Ziel; jetzt: number }
  | { art: "stand"; detail: AnrufStandDetail; jetzt: number }
  | { art: "ende"; detail: AnrufEndeDetail; jetzt: number }
  | { art: "abgelehnt"; detail: AnrufAbgelehntDetail }
  | { art: "keine-antwort" }
  /** Das Telefon ist weg, ohne sich zu verabschieden (Seite verlassen, abgemeldet). */
  | { art: "verloren"; jetzt: number }
  /** Ein Angebot hat inzwischen eine Karte: Das Gespräch gehört jetzt unter deren Schlüssel. */
  | { art: "umzug"; von: DialerKey; nach: DialerKey }
  | { art: "notiz"; text: string }
  /** `kiFertig`: Zu diesem Gespräch kommt von der KI nichts mehr — es ist gelesen, oder es gibt nichts zu lesen. */
  | { art: "weiter"; jetzt: number; kiFertig?: boolean }
  | { art: "rettung"; wert: Zustand["rettung"] };

const RANG: Record<Phase, number> = { bereit: 0, waehlt: 1, klingelt: 2, gespraech: 3, nachbereitung: 4 };
/** Wählt, klingelt oder spricht. */
export const amTelefon = (p: Phase): boolean => p === "waehlt" || p === "klingelt" || p === "gespraech";

export const SATZ_KEINE_ANTWORT = "Das Telefon hat nicht reagiert. Versuch es bitte noch einmal.";
export const SATZ_VERLOREN = "Die Verbindung zum Telefon ist weg. Der Anruf ist beendet.";
export const SATZ_FRUEH_AUFGELEGT = "Aufgelegt, bevor es geklingelt hat. Nichts eingetragen.";

/** Wir wissen nur, dass es vorbei ist: War es verbunden, liest die KI trotzdem mit. */
const alsBeendet = (z: Zustand, jetzt: number): Zustand => {
  const verbunden = z.phase === "gespraech";
  return { ...z, phase: "nachbereitung", fremd: false, hinweis: null, endeAm: jetzt, dauerSek: verbunden && z.beginn ? Math.max(0, Math.round((jetzt - z.beginn) / 1000)) : 0, verbunden, mitAufnahme: verbunden };
};

/** So lange gilt ein gemerktes Gespräch nach dem Neuladen (Stunden). */
const GEMERKT_STD = 12;
/** Was über das Neuladen hinweg im Tab liegen bleibt — am iPhone wirft Safari einen Tab auch von selbst weg. */
export function merkzettel(z: Zustand, jetzt: number): string | null {
  if (z.phase === "bereit" && !z.rettung) return null;
  const { phase, ziel, callId, beginn, endeAm, dauerSek, verbunden, mitAufnahme, notiz, rettung } = z;
  return JSON.stringify({ phase, ziel, callId, beginn, endeAm, dauerSek, verbunden, mitAufnahme, notiz, rettung, am: jetzt });
}
/**
 * Nach dem Neuladen: Das beendete Gespräch steht wieder zum Eintragen da, samt Mitschrift. Lief es noch, hat das Neuladen es beendet. Ohne
 * Anruf-Kennung bleibt wenigstens der geschriebene Text („nicht gespeichert“).
 */
export function ausMerkzettel(roh: string | null, start: Zustand, jetzt: number): Zustand {
  let m: any = null;
  try { m = roh ? JSON.parse(roh) : null; } catch { m = null; }
  if (!m || typeof m !== "object" || !(jetzt - Number(m.am) < GEMERKT_STD * 3_600_000)) return start;
  const rettung = m.rettung?.text ? { titel: String(m.rettung.titel ?? ""), text: String(m.rettung.text) } : null;
  const ziel = m.ziel && /^[ka]\d+$/.test(String(m.ziel.key)) ? m.ziel as Ziel : null;
  const notiz = String(m.notiz ?? "");
  if (!ziel) return { ...start, rettung };
  if (!Number.isInteger(m.callId) || m.callId <= 0) return { ...start, rettung: rettung ?? (notiz.trim() ? { titel: ziel.titel, text: notiz.trim() } : null) };
  const z: Zustand = {
    ...start, rettung, ziel, callId: m.callId, notiz, bestaetigt: true, phase: m.phase, beginn: Number(m.beginn) || null, endeAm: Number(m.endeAm) || null,
    dauerSek: Number.isFinite(m.dauerSek) && m.dauerSek !== null ? Number(m.dauerSek) : null, verbunden: m.verbunden === true, mitAufnahme: m.mitAufnahme === true,
  };
  return m.phase === "nachbereitung" ? z : amTelefon(m.phase) ? alsBeendet(z, Number(m.am)) : { ...start, rettung };
}

/** Das verlassene Gespräch merken, bis der Server es unter „wartet auf dich“ führt. */
function mitNachlauf(z: Zustand, jetzt: number, kiFertig = false): Nachlauf[] {
  // Hat niemand abgenommen, lief keine Aufnahme oder ist die KI schon durch, kommt nichts nach — „schreibt noch“ wäre dann falsch.
  if (z.phase !== "nachbereitung" || z.callId === null || !z.ziel || !z.verbunden || !z.mitAufnahme || kiFertig) return z.nachlauf;
  const callId = z.callId;
  return [{ callId, key: z.ziel.key, titel: z.ziel.titel, seit: jetzt }, ...z.nachlauf.filter((n) => n.callId !== callId)].slice(0, 20);
}

export function weiterschalten(z: Zustand, e: Ereignis): Zustand {
  switch (e.art) {
    case "anrufen":
      if (amTelefon(z.phase) || z.fremd) return z;
      // Derselbe Lead noch einmal: Was schon mitgeschrieben ist, gehört weiter dazu. Zu einem anderen wandert es nie.
      return vonVorn(z, { phase: "waehlt", ziel: e.ziel, nachlauf: mitNachlauf(z, e.jetzt), notiz: z.phase === "nachbereitung" && z.ziel?.key === e.ziel.key ? z.notiz : "" });

    case "stand": {
      const d = e.detail;
      if (d.quelle !== DIALER_QUELLE) {
        // Ein fremdes Gespräch belegt nur die Leitung. Das eigene bleibt davon unberührt.
        const fremd = d.aktiv && !amTelefon(z.phase);
        return fremd === z.fremd ? z : { ...z, fremd };
      }
      if (!d.aktiv) return z.fremd ? { ...z, fremd: false } : z; // das Ende meldet allein „fiaon-anruf-ende“
      if (z.phase === "nachbereitung") return z;                  // verspätete Meldung zum beendeten Gespräch
      // Meldet sich das Telefon erst, nachdem wir schon aufgegeben hatten, muss es derselbe Lead sein. Läuft unser Anruf, gehört
      // jede Meldung dazu — auch wenn der Server inzwischen eine Firmenkarte zur Nummer gefunden hat (Angebot ohne Karte).
      if (!z.ziel || (z.phase === "bereit" && d.firmaId !== z.ziel.firmaId)) return z.fremd ? z : { ...z, fremd: true };
      const phase: Phase = d.phase !== "bereit" && RANG[d.phase] > RANG[z.phase] ? d.phase : z.phase;
      return {
        ...z, phase, fremd: false, bestaetigt: true, hinweis: null, callId: d.callId ?? z.callId,
        beginn: z.beginn ?? (phase === "gespraech" ? e.jetzt : null),
      };
    }

    case "ende": {
      const d = e.detail;
      if (d.quelle !== DIALER_QUELLE || !amTelefon(z.phase) || !z.ziel) return z;
      const callId = d.callId ?? z.callId;
      if (callId === null) return vonVorn(z, { ziel: z.ziel, hinweis: { key: z.ziel.key, text: SATZ_FRUEH_AUFGELEGT } });
      return { ...z, phase: "nachbereitung", callId, fremd: false, hinweis: null, endeAm: e.jetzt, dauerSek: d.dauerSek, verbunden: d.verbunden, mitAufnahme: d.mitAufnahme };
    }

    case "abgelehnt": {
      const d = e.detail;
      if (d.quelle !== DIALER_QUELLE) return z;
      const hinweis = { key: z.ziel?.key ?? null, text: d.grund || SATZ_KEINE_ANTWORT };
      // Spricht er schon, war nur der ZWEITE Wählversuch gemeint — das laufende Gespräch bleibt stehen.
      return z.phase === "waehlt" || z.phase === "klingelt" ? vonVorn(z, { ziel: z.ziel, hinweis }) : { ...z, hinweis };
    }

    case "keine-antwort":
      if (z.phase !== "waehlt" || z.bestaetigt || !z.ziel) return z;
      // `ziel` bleibt stehen: Meldet sich das Telefon doch noch, gehört der Anruf weiter zu diesem Lead.
      return vonVorn(z, { ziel: z.ziel, hinweis: { key: z.ziel.key, text: SATZ_KEINE_ANTWORT } });

    case "umzug":
      return z.ziel?.key !== e.von || e.von === e.nach ? z : { ...z, ziel: { ...z.ziel, key: e.nach, firmaId: e.nach.startsWith("k") ? Number(e.nach.slice(1)) : z.ziel.firmaId } };

    case "verloren":
      if (!amTelefon(z.phase) || !z.ziel) return z;
      return z.callId === null ? vonVorn(z, { ziel: z.ziel, hinweis: { key: z.ziel.key, text: SATZ_VERLOREN } }) : alsBeendet(z, e.jetzt);

    case "notiz":
      return z.notiz === e.text ? z : { ...z, notiz: e.text };

    case "weiter":
      if (amTelefon(z.phase)) return z;
      return vonVorn(z, { nachlauf: mitNachlauf(z, e.jetzt, e.kiFertig) });

    case "rettung":
      return { ...z, rettung: e.wert };
  }
}

/** Wie viele verlassene Gespräche die KI noch schreibt: jünger als 2,5 Minuten und vom Server noch nicht als fertig gemeldet. */
export function nachlaufOffen(nachlauf: readonly Nachlauf[], offen: readonly DialerOffen[], jetzt: number): Nachlauf[] {
  return nachlauf.filter((n) => jetzt - n.seit < 150_000 && !offen.some((o) => o.callId === n.callId && !o.kiLaeuft));
}
/** Was oben „auf dich wartet“: alles vom Server, außer dem Gespräch vor ihm und denen, bei denen die KI gerade noch schreibt. */
export function wartende(offen: readonly DialerOffen[], nachlauf: readonly Nachlauf[], ohne: readonly (number | null)[]): DialerOffen[] {
  return offen.filter((o) => !ohne.includes(o.callId) && !(o.kiLaeuft && nachlauf.some((n) => n.callId === o.callId)));
}

// ── Die Reihe ────────────────────────────────────────────────────────────────
const PLATZ = new Map<DialerGruppe, number>(DIALER_GRUPPEN.map((g, i) => [g.key, i]));
const ANRUFBAR = new Set<DialerGruppe>(DIALER_GRUPPEN.filter((g) => g.anrufbar).map((g) => g.key));
export const istAnrufbar = (g: DialerGruppe): boolean => ANRUFBAR.has(g);

/** Eine Zeile an ihrem Platz in der Liste. `gruppe` ist der Abschnitt, unter dem sie steht. */
export interface Platz { zeile: DialerZeile; gruppe: DialerGruppe }

/** Die Reihenfolge des Vertrags (dialerSortieren); in jeder Gruppe steht vorn, wer jetzt dran ist. */
export function reiheOrdnen(zeilen: readonly DialerZeile[]): Platz[] {
  return dialerSortieren(zeilen)
    .sort((a, b) => (PLATZ.get(a.gruppe) ?? 99) - (PLATZ.get(b.gruppe) ?? 99) || Number(b.dran) - Number(a.dran))
    .map((zeile) => ({ zeile, gruppe: zeile.gruppe }));
}

/**
 * Während eines Gesprächs sortiert die Liste nie um: Jeder bleibt auf seinem Platz, nur sein Inhalt wird frisch.
 * Wer neu dazukommt, erscheint, sobald das Gespräch eingetragen ist.
 */
export function reiheHalten(alt: readonly Platz[], neu: readonly DialerZeile[]): Platz[] {
  const frisch = new Map(neu.map((z) => [z.key, z]));
  return alt.map((p) => ({ gruppe: p.gruppe, zeile: frisch.get(p.zeile.key) ?? p.zeile }));
}

export type Filter = DialerGruppe | null;
/**
 * Ohne Filter: alle, die jetzt dran sind. Mit Filter: die ganze Gruppe, auch wer erst später wieder dran ist. `bleibt`: der Lead, an dem gerade
 * gearbeitet wird — er behält seinen Platz, auch wenn die Technik „nicht erreicht“ schon eingetragen hat und er damit nicht mehr dran ist.
 */
export function reiheFiltern(reihe: readonly Platz[], filter: Filter, bleibt: DialerKey | null = null): Platz[] {
  return filter ? reihe.filter((p) => p.gruppe === filter) : reihe.filter((p) => (istAnrufbar(p.gruppe) && p.zeile.dran) || p.zeile.key === bleibt);
}

/** So frisch muss ein heißer neuer Lead sein, damit er vorgeht (Minuten seit dem Eingang). */
const EILIG_NEU_MIN = 60;
/**
 * Wer geht jedem anderen vor? Zuerst ein zugesagter Rückruf, dessen Uhrzeit da ist, dann ein heißer Lead, der sich eben erst gemeldet hat. Sonst liefe
 * „Nächster“ nach unten weiter, während oben jemand auf seinen Anruf wartet.
 */
export function eiligerLead(reihe: readonly Platz[], key: DialerKey | null, uebersprungen: ReadonlySet<string>, jetzt: number): { zeile: DialerZeile; warum: "rueckruf" | "neu" } | null {
  const frei = reihe.map((p) => p.zeile).filter((z) => z.key !== key && z.dran && istAnrufbar(z.gruppe) && z.waehlbar !== null && !uebersprungen.has(z.key));
  const rueckruf = frei.filter((z) => z.faelligUm).sort((a, b) => Date.parse(a.faelligUm!) - Date.parse(b.faelligUm!))[0];
  if (rueckruf) return { zeile: rueckruf, warum: "rueckruf" };
  const neu = frei.filter((z) => z.gruppe === "neu" && z.temperatur === "heiss" && jetzt - Date.parse(z.eingangAm) < EILIG_NEU_MIN * 60_000)[0];
  return neu ? { zeile: neu, warum: "neu" } : null;
}

/**
 * Der nächste Lead nach diesem: zuerst, wer eilig ist, dann weiter unten, dann von vorn. Übersprungene und nicht wählbare Nummern kommen nicht dran.
 * `danach`: wer beim letzten Mal unter ihm stand — steht der Lead selbst nicht mehr in der Reihe, geht es trotzdem dort weiter und nicht von vorn.
 */
export function naechsterLead(reihe: readonly Platz[], key: DialerKey | null, uebersprungen: ReadonlySet<string>, opt: { jetzt?: number; danach?: readonly DialerKey[] } = {}): DialerKey | null {
  const eilig = opt.jetzt !== undefined ? eiligerLead(reihe, key, uebersprungen, opt.jetzt) : null;
  if (eilig) return eilig.zeile.key;
  const i = key ? reihe.findIndex((p) => p.zeile.key === key) : -1;
  const ab = i < 0 && opt.danach ? reihe.findIndex((p) => p.zeile.key === opt.danach!.find((k) => reihe.some((q) => q.zeile.key === k))) : -1;
  const folge = i >= 0 ? [...reihe.slice(i + 1), ...reihe.slice(0, i)] : ab > 0 ? [...reihe.slice(ab), ...reihe.slice(0, ab)] : reihe;
  return folge.find(({ zeile: z }) => z.key !== key && z.dran && istAnrufbar(z.gruppe) && z.waehlbar !== null && !uebersprungen.has(z.key))?.zeile.key ?? null;
}

/** „Heute um 10:42 schon angerufen: Mailbox (Vorname)“ — damit niemand zweimal am Tag gestört wird. */
export function heuteSchonAngerufen(z: Pick<DialerZeile, "letzterAnruf">, jetzt: number): string | null {
  const l = z.letzterAnruf;
  if (!l || !l.am) return null;
  const am = Date.parse(l.am);
  if (Number.isNaN(am) || berlinJetzt(am).tag !== berlinJetzt(jetzt).tag) return null;
  const wort = (DIALER_ERGEBNIS_TEXT as Record<string, string>)[l.ergebnis] ?? null;
  return `Heute um ${uhrzeit(l.am)} schon angerufen${l.von ? ` von ${l.von}` : ""}${wort ? `: ${wort}` : ""}.`;
}

// ── Die Nachbereitung ────────────────────────────────────────────────────────
export const ABFRAGE_TAKT_MS = 3_000;
export const ABFRAGE_HOECHSTENS_SEK = 120;
/** Danach fragt die Seite nur noch gelegentlich — lange Gespräche brauchen länger, und er sitzt vielleicht noch davor. */
export const ABFRAGE_SPAETER_MS = 15_000;
const ABFRAGE_ENDE_SEK = 60 * 60;

/** schreibt = KI läuft · vorschlag = KI fertig · niemand = nicht abgenommen · technik = steht schon da · ohne = keine KI · spaeter · fertig */
export type Ansicht = "schreibt" | "vorschlag" | "niemand" | "technik" | "ohne" | "spaeter" | "fertig";
export interface EndeKurz { verbunden: boolean; mitAufnahme: boolean }

export function ansichtAus(a: DialerAnruf | null, wartetSek: number, ende: EndeKurz | null): Ansicht {
  if (a?.uebernommenAm) return "fertig";
  if (a?.kiStatus === "fertig" && a.ki) return "vorschlag";
  // Eingetragen von der Technik — oder von Justin, der zum Berichtigen zurückkommt.
  if (a?.ergebnis?.von === "technik" || a?.ergebnis?.von === "justin") return "technik";
  if (ende && !ende.verbunden) return "niemand";
  if (a && (a.kiStatus === "entfaellt" || a.kiStatus === "fehler" || a.kiStatus === "fertig")) return "ohne";
  if (ende && !ende.mitAufnahme) return "ohne";
  // Die KI macht Pause: „schreibt mit …“ wäre falsch.
  if (a?.kiHinweis && a.kiStatus === "wartet") return "spaeter";
  return wartetSek >= ABFRAGE_HOECHSTENS_SEK ? "spaeter" : "schreibt";
}

/** In wie vielen Millisekunden lohnt sich die nächste Abfrage? null = nie mehr. Zwei Minuten lang alle drei Sekunden, danach alle fünfzehn. */
export function abfrageIn(a: DialerAnruf | null, wartetSek: number): number | null {
  if (wartetSek >= ABFRAGE_ENDE_SEK) return null;
  if (a && (a.uebernommenAm || a.ergebnis?.von === "technik" || (a.kiStatus !== "wartet" && a.kiStatus !== "laeuft"))) return null;
  return wartetSek < ABFRAGE_HOECHSTENS_SEK ? ABFRAGE_TAKT_MS : ABFRAGE_SPAETER_MS;
}

export type Wahl = "interesse" | "rueckruf" | "nicht_erreicht" | "mailbox" | "kein_interesse" | "nummer_falsch" | "termin";
/** „Rückruf“ ist für den Server Interesse mit Datum — ein eigenes Ergebnis dafür gibt es im Haus nicht. */
export const WAHLEN: readonly { key: Wahl; text: string; ergebnis: DialerErgebnis }[] = [
  { key: "interesse", text: "Interesse", ergebnis: "erreicht_interesse" },
  { key: "rueckruf", text: "Rückruf …", ergebnis: "erreicht_interesse" },
  { key: "nicht_erreicht", text: "Nicht erreicht", ergebnis: "nicht_erreicht" },
  { key: "mailbox", text: "Mailbox", ergebnis: "mailbox" },
  { key: "kein_interesse", text: "Kein Interesse", ergebnis: "erreicht_kein_interesse" },
  { key: "nummer_falsch", text: "Falsche Nummer", ergebnis: "nummer_falsch" },
];
/** Steht nur zur Wahl, wenn es im Gespräch wirklich fiel — der Server verlangt dazu einen Termin im Kalender. */
export const WAHL_TERMIN = { key: "termin" as Wahl, text: "Termin vereinbart", ergebnis: "erreicht_termin" as DialerErgebnis };

export function ergebnisZurWahl(w: Wahl): DialerErgebnis {
  return (w === "termin" ? WAHL_TERMIN : WAHLEN.find((x) => x.key === w)!).ergebnis;
}
export function wahlAusErgebnis(e: DialerErgebnis | null, mitRueckruf: boolean): Wahl | null {
  if (!e) return null;
  if (e === "erreicht_interesse") return mitRueckruf ? "rueckruf" : "interesse";
  if (e === "erreicht_termin") return "termin";
  return WAHLEN.find((x) => x.ergebnis === e)?.key ?? null;
}
/**
 * Nur hier nimmt der Server einen Rückruf an (shared/fiaon-lead-takt.ts, RUECKRUF_ERGEBNISSE). „Termin vereinbart“ gehört dazu: Steht der Termin noch
 * nicht im Kalender, macht der Server aus der genannten Zeit einen Rückruf — ohne sie endete „Übernehmen“ dort immer mit einem Fehler.
 */
export const rueckrufErlaubt = (w: Wahl | null): boolean => w === "interesse" || w === "rueckruf" || w === "nicht_erreicht" || w === "mailbox" || w === "termin";

export interface Rueckruf { tag: string; zeit: string | null }
export interface Formular {
  wahl: Wahl | null;
  notiz: string;
  rueckruf: Rueckruf | null;
  /** Welche Aufgaben der KI übernommen werden (Nummern in ki.aufgaben). */
  aufgaben: number[];
  nachfassStoppen: boolean;
  /** Was Justin selbst angefasst hat — das überschreibt die KI nicht mehr. */
  hand: { wahl: boolean; notiz: boolean; rueckruf: boolean; aufgaben: boolean; nachfass: boolean };
}
export const formularStart = (notiz = ""): Formular => ({
  wahl: null, notiz, rueckruf: null, aufgaben: [], nachfassStoppen: false,
  hand: { wahl: false, notiz: notiz.trim().length > 0, rueckruf: false, aufgaben: false, nachfass: false },
});

/** Trägt ein, was Server und KI wissen — nur in die Felder, die Justin noch nicht angefasst hat. */
export function formularFuellen(f: Formular, a: DialerAnruf): Formular {
  const ki = a.ki;
  const rueckruf = f.hand.rueckruf ? f.rueckruf : ki?.rueckruf ? { tag: ki.rueckruf.tag, zeit: ki.rueckruf.zeit } : f.rueckruf;
  return {
    ...f,
    rueckruf,
    wahl: f.hand.wahl ? f.wahl : wahlAusErgebnis(a.ergebnis?.wert ?? ki?.ergebnis ?? null, !!rueckruf) ?? f.wahl,
    notiz: f.hand.notiz ? f.notiz : ki?.notiz ?? f.notiz,
    aufgaben: f.hand.aufgaben || !ki ? f.aufgaben : ki.aufgaben.map((_, i) => i),
    nachfassStoppen: f.hand.nachfass || !ki ? f.nachfassStoppen : ki.keinKontakt,
  };
}

export function formularFehlt(f: Formular): string | null {
  if (!f.wahl) return "Wähl oben aus, wie es lief.";
  if (f.wahl === "rueckruf" && !f.rueckruf) return "Wähl noch aus, wann du zurückrufst.";
  return null;
}

export interface ErgebnisRumpf { ergebnis: DialerErgebnis; notiz?: string; rueckrufTag?: string; rueckrufZeit?: string }
export interface UebernehmenRumpf extends ErgebnisRumpf { aufgaben: number[]; nachfassStoppen: boolean }

export function ergebnisRumpf(w: Wahl, notiz: string, rueckruf: Rueckruf | null): ErgebnisRumpf {
  const r = rueckrufErlaubt(w) ? rueckruf : null;
  return {
    ergebnis: ergebnisZurWahl(w),
    ...(notiz.trim() ? { notiz: notiz.trim() } : {}),
    ...(r ? { rueckrufTag: r.tag, ...(r.zeit ? { rueckrufZeit: r.zeit } : {}) } : {}),
  };
}
export function uebernehmenRumpf(f: Formular): UebernehmenRumpf | null {
  if (!f.wahl || formularFehlt(f)) return null;
  // „Interesse“ ohne Rückruf heißt ohne Rückruf — ein weggeklicktes Datum darf nicht heimlich mitgehen.
  return { ...ergebnisRumpf(f.wahl, f.notiz, f.rueckruf), aufgaben: [...f.aufgaben].sort((a, b) => a - b), nachfassStoppen: f.nachfassStoppen };
}

/** Die Haken-Zeile nach dem Speichern: was der Server meldet, sonst was wir geschickt haben. */
export function quittungZeilen(antwort: { ok?: unknown; erledigt?: unknown; anruf?: { erledigt?: unknown } | null }, rumpf: ErgebnisRumpf, heute: string): string[] {
  const vom = Array.isArray(antwort.erledigt) ? antwort.erledigt : Array.isArray(antwort.anruf?.erledigt) ? antwort.anruf!.erledigt as unknown[] : [];
  const saetze = vom.map((x) => String(x ?? "").trim()).filter(Boolean);
  if (saetze.length) return saetze;
  return [
    DIALER_ERGEBNIS_TEXT[rumpf.ergebnis],
    ...(rumpf.rueckrufTag ? [`Rückruf ${tagWort(rumpf.rueckrufTag, heute)}${rumpf.rueckrufZeit ? `, ${rumpf.rueckrufZeit}` : ""}`] : []),
  ];
}

// ── Rückruf: schnelle Zeiten ─────────────────────────────────────────────────
const AB = 8 * 60;
const BIS = 20 * 60;
/** Der Server nimmt halbe Stunden von 08:00 bis 20:00. Für heute nur, was noch kommt. */
export function rueckrufZeiten(tag: string, jetzt: number): string[] {
  const j = berlinJetzt(jetzt);
  const aus: string[] = [];
  for (let m = AB; m <= BIS; m += 30) if (tag !== j.tag || m > j.minuten) aus.push(uhrAusMinuten(m));
  return aus;
}
export interface RueckrufSchnell extends Rueckruf { key: "heute" | "morgen" | "drei"; text: string }
export function rueckrufSchnell(jetzt: number): RueckrufSchnell[] {
  const j = berlinJetzt(jetzt);
  const aus: RueckrufSchnell[] = [];
  // „Heute später“ = in rund zwei Stunden, auf die halbe Stunde. Abends rückt es an 20:00 heran, danach gibt es kein „heute“ mehr.
  const wunsch = Math.min(BIS, Math.max(AB, Math.ceil((j.minuten + 120) / 30) * 30));
  if (wunsch - j.minuten >= 20) aus.push({ key: "heute", text: `Heute ${uhrAusMinuten(wunsch)}`, tag: j.tag, zeit: uhrAusMinuten(wunsch) });
  aus.push({ key: "morgen", text: "Morgen 10:00", tag: tagPlus(j.tag, 1), zeit: "10:00" });
  aus.push({ key: "drei", text: `In 3 Tagen, ${tagWort(tagPlus(j.tag, 3), j.tag)}`, tag: tagPlus(j.tag, 3), zeit: null });
  return aus;
}
export const RUECKRUF_HOECHSTENS_TAGE = 120;

/** „Gespräch · 4:12“ bzw. „Anruf“ — die Augenzeile der Nachbereitung. */
export function gespraechsZeile(dauerSek: number | null, verbunden: boolean): string {
  return verbunden && dauerSek ? `Gespräch · ${dauerWort(dauerSek)}` : "Anruf";
}

// ── Wer ist das? ─────────────────────────────────────────────────────────────
/** Antworten, die allein nichts sagen. */
const LEER = /^(beides|noch offen|etwas anderes|sp[äa]ter|keine angabe|ich informiere mich)/i;
/**
 * Eine Zeile unter dem Namen: was die Firma macht, was er vorhat, welcher Rahmen. Alles steht auch weiter unten — hier sieht Justin es in zwei
 * Sekunden, und im Gespräch muss er nicht danach rollen.
 */
export function kurzProfil(lead: Pick<DialerLead, "check" | "antworten">): string[] {
  const satz = String(lead.check?.firma ?? "").split(/(?<=[.!?])\s/)[0].replace(/[.\s]+$/, "").trim();
  const antwort = (re: RegExp) => lead.antworten.find((a) => re.test(a.frage) && a.antwort.trim() && !LEER.test(a.antwort.trim()))?.antwort.trim() ?? "";
  const rahmen = antwort(/kapitalrahmen/i);
  const vorhaben = lead.antworten.find((a) => /\bplanen\b|wof[üu]r|vorhaben/i.test(a.frage) && !/kapitalrahmen/i.test(a.frage) && a.antwort.trim() && !LEER.test(a.antwort.trim()))?.antwort.trim() ?? "";
  return [satz, vorhaben, rahmen].filter(Boolean).map((t) => (t.length > 90 ? `${t.slice(0, 89).trimEnd()}…` : t));
}
