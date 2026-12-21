// ═══════════════════════════════════════════════════════════════════════════
// LEADS ANRUFEN — der Anruf überlebt den Seitenwechsel (E-611, 21.12.2026)
//
// Das Telefon hängt an der App und legt beim Wechsel der Chefbüro-Seite nicht auf. Läge der Stand nur in der Seite, wäre
// er weg, sobald Justin im Gespräch kurz in eine Akte schaut — und das Ende käme an, während niemand zuhört.
// Darum steht er hier, einmal je Browser-Tab, und die Fensterereignisse werden ab dem ersten Öffnen dauerhaft gehört.
// Kein React-Kontext, aus demselben Grund wie in lib/office-zustand.ts.
//
// Dazu drei Dinge, die sonst nirgends hingehören:
//   · DAS NEULADEN. Ein Merkzettel im sessionStorage hält das Gespräch samt Mitschrift fest (zustand.ts, merkzettel).
//   · DIE SPERRZEIT. „Anrufen“, „Auflegen“ und „Noch einmal anrufen“ liegen fast an derselben Stelle und wechseln sofort. Ein
//     Doppelklick auf „Auflegen“ rief denselben Menschen wieder an. Nach jedem Wechsel ruhen beide Knöpfe deshalb kurz.
//   · DAS ENDE, DAS NIE KOMMT. Verschwindet das Telefon, ohne sich zu melden, stünde hier für immer „Im Gespräch“.
// ═══════════════════════════════════════════════════════════════════════════
import { useSyncExternalStore } from "react";
import { DIALER_QUELLE, type AnrufAbgelehntDetail, type AnrufEndeDetail, type AnrufStandDetail, type AnrufenDetail, type DialerKey, type DialerZeile } from "@shared/fiaon-global-dialer";
import { telefon, telefonKlingelt } from "@/lib/office-zustand";
import { notizSichern } from "./netz";
import { START, amTelefon, ausMerkzettel, merkzettel, weiterschalten, type Ereignis, type Formular, type Zustand } from "./zustand";

const MERKZETTEL = "cga-gespraech";
const lesen = (): string | null => { try { return window.sessionStorage.getItem(MERKZETTEL); } catch { return null; } };
function merken(z: Zustand): void {
  try {
    const m = merkzettel(z, Date.now());
    if (m) window.sessionStorage.setItem(MERKZETTEL, m); else window.sessionStorage.removeItem(MERKZETTEL);
  } catch { /* privates Fenster */ }
}

// Wird die Seite mitten in einem Hotline-Gespräch geöffnet, ist die Leitung schon belegt.
const anfang: Zustand = { ...START, fremd: telefon.gespraechLaeuft() };
let zustand: Zustand = typeof window === "undefined" ? anfang : ausMerkzettel(lesen(), anfang, Date.now());
const hoerer = new Set<() => void>();

// ── Die Sperrzeit ───────────────────────────────────────────────────────────
/** So lange ruhen „Anrufen“ und „Auflegen“, nachdem an dieser Stelle etwas anderes erschienen ist (ein schneller Doppelklick braucht rund 0,3 s). */
const RUHE_MS = 700;
let ruheBis = 0;
let wechselAm = 0;
let gezeigt: string | null | undefined;
const ruheHoerer = new Set<() => void>();
function ruhen(ms: number): void {
  wechselAm = Date.now();
  if (wechselAm + ms <= ruheBis) return;
  ruheBis = wechselAm + ms;
  ruheHoerer.forEach((h) => h());
  window.setTimeout(() => ruheHoerer.forEach((h) => h()), ms + 5);
}
const ruht = (): boolean => Date.now() < ruheBis;
/** Welche Knöpfe stehen gerade da? Zwischen „wählt“, „klingelt“ und „Gespräch“ bleibt es derselbe. */
const knoepfe = (z: Zustand): string => (amTelefon(z.phase) ? "leitung" : z.phase);

function schalten(e: Ereignis): void {
  const neu = weiterschalten(zustand, e);
  if (neu === zustand) return;
  if (knoepfe(neu) !== knoepfe(zustand)) ruhen(RUHE_MS);
  zustand = neu;
  merken(neu);
  hoerer.forEach((h) => h());
}

/** Zu diesem Gespräch schrieb Justin gerade mit, als es endete — dann bekommt das Notizfeld den Cursor, und kein Buchstabe geht daneben. */
let schrieb: { callId: number | null; am: number } | null = null;

/** Sagt das Telefon „nichts läuft“, ohne das Ende zu melden, ist es weg. Zwei Sekunden Geduld: Das Ende kommt sonst gleich hinterher. */
let suchUhr: number | null = null;
function vermissen(): void {
  if (suchUhr !== null || !amTelefon(zustand.phase) || !zustand.bestaetigt) return;
  suchUhr = window.setTimeout(() => {
    suchUhr = null;
    if (amTelefon(zustand.phase) && zustand.bestaetigt && !telefon.gespraechLaeuft()) schalten({ art: "verloren", jetzt: Date.now() });
  }, 2_000);
}

if (typeof window !== "undefined") {
  const detail = <T,>(e: Event): T | null => ((e as CustomEvent).detail ?? null) as T | null;
  window.addEventListener("fiaon-anruf-stand", (e) => { const d = detail<AnrufStandDetail>(e); if (d) { schalten({ art: "stand", detail: d, jetzt: Date.now() }); if (!d.aktiv) vermissen(); } });
  window.addEventListener("fiaon-anruf-ende", (e) => {
    const d = detail<AnrufEndeDetail>(e);
    if (!d) return;
    // Jetzt steht das Feld noch da — nach dem Umschalten ist es weg, und der Cursor läge auf der Seite.
    if (d.quelle === DIALER_QUELLE && document.activeElement?.closest?.(".cga-mitschrift")) schrieb = { callId: d.callId ?? zustand.callId, am: Date.now() };
    schalten({ art: "ende", detail: d, jetzt: Date.now() });
  });
  window.addEventListener("fiaon-anruf-abgelehnt", (e) => { const d = detail<AnrufAbgelehntDetail>(e); if (d) schalten({ art: "abgelehnt", detail: d }); });
}

/** So lange darf das Telefon brauchen, bis es sich meldet. Danach ist der Klick verpufft und der Knopf wieder frei. */
const ANTWORT_MS = 8_000;
let antwortUhr: number | null = null;

export const titelVon = (z: Pick<DialerZeile, "name" | "firma" | "telefon">): string => z.name || z.firma || z.telefon;

// ── Das Formular der Nachbereitung, je Gespräch ─────────────────────────────
export interface MailFeld { betreff: string; text: string; ablegen: boolean }
/** Wer kurz einen anderen Lead ansieht, findet seine Wahl, seine Aufgaben und den umgeschriebenen Mailtext danach wieder. */
const formulare = new Map<number, { f: Formular; mail: MailFeld | null }>();

export const dialer = {
  lesen: (): Zustand => zustand,
  abonnieren(h: () => void) { hoerer.add(h); return () => { hoerer.delete(h); }; },
  /** Ein Klick = es klingelt. Gibt false zurück, wenn die Leitung belegt, die Nummer nicht wählbar oder der Knopf eben erst erschienen ist. */
  anrufen(z: DialerZeile): boolean {
    if (!z.waehlbar || telefon.gespraechLaeuft() || telefonKlingelt.lesen() || ruht()) return false;
    const vorher = zustand;
    // Wer aus einer offenen Nachbereitung heraus den Nächsten anruft, verliert seine Notiz nicht: Sie geht noch schnell an ihren Lead.
    const offen = vorher.phase === "nachbereitung" && vorher.ziel && vorher.ziel.key !== z.key && vorher.notiz.trim() ? { ziel: vorher.ziel, text: vorher.notiz.trim() } : null;
    schalten({ art: "anrufen", jetzt: Date.now(), ziel: { key: z.key, firmaId: z.firmaId, angebotId: z.angebotId, titel: titelVon(z), nummer: z.waehlbar } });
    if (zustand === vorher) return false;
    if (offen) void notizSichern(offen.ziel, offen.text).then((j) => { if (!j.ok) schalten({ art: "rettung", wert: { titel: offen.ziel.titel, text: offen.text } }); });
    const auftrag: AnrufenDetail = {
      nummer: z.waehlbar, personId: z.personId, name: titelVon(z), firmaId: z.firmaId, angebotId: z.angebotId, sofort: true, quelle: DIALER_QUELLE,
    };
    window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: auftrag }));
    if (antwortUhr !== null) window.clearTimeout(antwortUhr);
    antwortUhr = window.setTimeout(() => { antwortUhr = null; schalten({ art: "keine-antwort" }); }, ANTWORT_MS);
    return true;
  },
  auflegen() { if (!ruht()) window.dispatchEvent(new CustomEvent("fiaon-auflegen")); },
  notiz(text: string) { schalten({ art: "notiz", text }); },
  weiter(kiFertig = false) { schalten({ art: "weiter", jetzt: Date.now(), kiFertig }); },
  umziehen(von: DialerKey, nach: DialerKey) { schalten({ art: "umzug", von, nach }); },
  rettungZu() { schalten({ art: "rettung", wert: null }); },

  /** Ein anderer Lead steht da — oder derselbe an einer anderen Stelle (`verrutscht`). Beim ersten Öffnen gibt es nichts zu verwechseln. */
  zeigt(key: string | null) { if (key === gezeigt) return; const erster = gezeigt === undefined; gezeigt = key; if (!erster) ruhen(RUHE_MS); },
  verrutscht() { ruhen(500); },
  /** Wann zuletzt etwas anderes an der Stelle der Knöpfe erschien (für die Tasten). */
  wechselAm: (): number => wechselAm,
  /** Beim Öffnen der Seite: Glaubt sie noch an ein Gespräch, das es nicht mehr gibt? */
  pruefen() { if (!telefon.gespraechLaeuft()) vermissen(); },
  /** Hat er zu diesem Gespräch bis eben mitgeschrieben? Gilt nur einmal. */
  schriebEben(callId: number): boolean { const ja = !!schrieb && schrieb.callId === callId && Date.now() - schrieb.am < 3_000; if (ja) schrieb = null; return ja; },

  formular: (callId: number | null) => (callId === null ? null : formulare.get(callId) ?? null),
  formularMerken(callId: number, wert: { f: Formular; mail: MailFeld | null }) { if (formulare.size > 40 && !formulare.has(callId)) formulare.delete(formulare.keys().next().value as number); formulare.set(callId, wert); },
  formularVergessen(callId: number) { formulare.delete(callId); },
};

export const useDialer = (): Zustand => useSyncExternalStore(dialer.abonnieren, dialer.lesen);
const ruheAbo = (h: () => void) => { ruheHoerer.add(h); return () => { ruheHoerer.delete(h); }; };
/** true, solange „Anrufen“ und „Auflegen“ nach einem Wechsel kurz ruhen. */
export const useRuht = (): boolean => useSyncExternalStore(ruheAbo, ruht);
export const useKlingelt = (): boolean => useSyncExternalStore(telefonKlingelt.abonnieren, telefonKlingelt.lesen);
