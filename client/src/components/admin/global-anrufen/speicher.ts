// ═══════════════════════════════════════════════════════════════════════════
// LEADS ANRUFEN — der Anruf überlebt den Seitenwechsel (E-611, 21.12.2026)
//
// Das Telefon hängt an der App und legt beim Wechsel der Chefbüro-Seite nicht auf. Läge der Stand nur in der Seite, wäre
// er weg, sobald Justin im Gespräch kurz in eine Akte schaut — und das Ende käme an, während niemand zuhört.
// Darum steht er hier, einmal je Browser-Tab, und die Fensterereignisse werden ab dem ersten Öffnen dauerhaft gehört.
// Kein React-Kontext, aus demselben Grund wie in lib/office-zustand.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { useSyncExternalStore } from "react";
import { DIALER_QUELLE, type AnrufAbgelehntDetail, type AnrufEndeDetail, type AnrufStandDetail, type AnrufenDetail, type DialerZeile } from "@shared/fiaon-global-dialer";
import { telefon } from "@/lib/office-zustand";
import { notizSichern } from "./netz";
import { START, weiterschalten, type Ereignis, type Zustand } from "./zustand";

// Wird die Seite mitten in einem Hotline-Gespräch geöffnet, ist die Leitung schon belegt.
let zustand: Zustand = { ...START, fremd: telefon.gespraechLaeuft() };
const hoerer = new Set<() => void>();
function schalten(e: Ereignis): void {
  const neu = weiterschalten(zustand, e);
  if (neu === zustand) return;
  zustand = neu;
  hoerer.forEach((h) => h());
}

if (typeof window !== "undefined") {
  const detail = <T,>(e: Event): T | null => ((e as CustomEvent).detail ?? null) as T | null;
  window.addEventListener("fiaon-anruf-stand", (e) => { const d = detail<AnrufStandDetail>(e); if (d) schalten({ art: "stand", detail: d, jetzt: Date.now() }); });
  window.addEventListener("fiaon-anruf-ende", (e) => { const d = detail<AnrufEndeDetail>(e); if (d) schalten({ art: "ende", detail: d, jetzt: Date.now() }); });
  window.addEventListener("fiaon-anruf-abgelehnt", (e) => { const d = detail<AnrufAbgelehntDetail>(e); if (d) schalten({ art: "abgelehnt", detail: d }); });
}

/** So lange darf das Telefon brauchen, bis es sich meldet. Danach ist der Klick verpufft und der Knopf wieder frei. */
const ANTWORT_MS = 8_000;
let antwortUhr: number | null = null;

export const titelVon = (z: Pick<DialerZeile, "name" | "firma" | "telefon">): string => z.name || z.firma || z.telefon;

export const dialer = {
  lesen: (): Zustand => zustand,
  abonnieren(h: () => void) { hoerer.add(h); return () => { hoerer.delete(h); }; },
  /** Ein Klick = es klingelt. Gibt false zurück, wenn die Leitung belegt oder die Nummer nicht wählbar ist. */
  anrufen(z: DialerZeile): boolean {
    if (!z.waehlbar || telefon.gespraechLaeuft()) return false;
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
  auflegen() { window.dispatchEvent(new CustomEvent("fiaon-auflegen")); },
  notiz(text: string) { schalten({ art: "notiz", text }); },
  weiter(kiFertig = false) { schalten({ art: "weiter", jetzt: Date.now(), kiFertig }); },
  rettungZu() { schalten({ art: "rettung", wert: null }); },
};

export const useDialer = (): Zustand => useSyncExternalStore(dialer.abonnieren, dialer.lesen);
