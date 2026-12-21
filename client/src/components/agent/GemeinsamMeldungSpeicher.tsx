// ═══════════════════════════════════════════════════════════════════════════
// DER SPEICHER DER GEMEINSAMEN MELDUNGEN (E-567, 10.12.2026)
//
// Ohne Gestaltung, ohne CSS — damit Telefon (auch im Chefbüro eingebaut), Aufgaben-Karte und Termin-Erinnerung ihn
// nehmen können, ohne Stile mitzuschleppen. Gezeichnet wird er von GemeinsamMeldungen.tsx (eingebaut in SoftphoneHost).
// Auf Modulebene: Er überlebt jeden Raumwechsel — die Meldung nach „Ergebnis speichern → Akte“ bleibt stehen.
// ═══════════════════════════════════════════════════════════════════════════

export type GemeinsamArt = "gut" | "fehler" | "hinweis";
export interface GemeinsamEintrag { id: number; text: string; art: GemeinsamArt; geht: boolean }

let liste: GemeinsamEintrag[] = [];
let naechste = 1;
const hoerer = new Set<() => void>();
const benachrichtigen = () => { hoerer.forEach((h) => h()); };

export const meldungsSpeicher = {
  abonnieren: (h: () => void) => { hoerer.add(h); return () => { hoerer.delete(h); }; },
  lesen: () => liste,
  schliessen(id: number) {
    if (!liste.some((m) => m.id === id && !m.geht)) return;
    liste = liste.map((m) => (m.id === id ? { ...m, geht: true } : m));
    benachrichtigen();
    window.setTimeout(() => { liste = liste.filter((m) => m.id !== id); benachrichtigen(); }, 320);
  },
};

/**
 * Eine Meldung, die immer im Bild steht — auch außerhalb des Rahmens und über einen Raumwechsel hinweg.
 * „gut“ = erledigt (Haken), „fehler“ = hat nicht geklappt (bleibt länger stehen), „hinweis“ = gut zu wissen.
 * Ohne eingebaute Ebene (z. B. im Chefbüro) passiert nichts — dort zeigt jedes Teil seine Rückmeldung selbst.
 */
export function gemeinsamMelden(text: string, art: GemeinsamArt = "gut"): void {
  const t = String(text || "").trim();
  if (!t || typeof window === "undefined") return;
  // Dieselbe Meldung zweimal nebeneinander sagt nichts Neues.
  if (liste.some((m) => m.text === t && !m.geht)) return;
  const id = naechste++;
  liste = [...liste.filter((m) => !m.geht).slice(-2), { id, text: t, art, geht: false }];
  benachrichtigen();
  window.setTimeout(() => meldungsSpeicher.schliessen(id), art === "fehler" ? 8000 : art === "hinweis" ? 6500 : 4800);
}
