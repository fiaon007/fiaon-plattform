// ═══════════════════════════════════════════════════════════════════════════
// DER MERKER FÜR DIE GLOBAL-STARTANSICHT (E-561, 09.12.2026)
//
// Die Office-Leiste (OfficeShell) baut sich mit jeder Seite neu auf. Welche Räume sie zeigt, hängt daran, ob die Person
// eine Rolle in FIAON Global hat und ob sie die neue oder die alte Ansicht gewählt hat — das weiß der Server
// (GET /agent/global/start/ich). Ohne Merker fragte die Leiste bei jedem Klick, und beim ersten Bild stünde kurz die
// falsche Leiste da.
//
// Deshalb: die letzte Antwort je Konto im localStorage (bleibt auch nach dem Schließen des Fensters — die Wahl
// „Alte Ansicht“ soll beim nächsten Öffnen sofort stimmen). Älter als fünf Minuten → die Leiste fragt im Hintergrund
// nach und berichtigt sich. Die Wahrheit steht am Konto (Server), nicht hier.
//
// Bewusst eine eigene, winzige Datei OHNE Importe — wie global-zugriff.ts.
// ═══════════════════════════════════════════════════════════════════════════
const MERKER = "fiaon_global_start";
export const START_MERKER_FRISCH_MS = 5 * 60_000;

export interface StartMerker { ansichten: string[]; vorgabe: string | null; alt: boolean; am: number }

export function startMerkerLesen(email: string | undefined | null): StartMerker | null {
  try {
    const roh = JSON.parse(window.localStorage.getItem(MERKER) || "null");
    if (!roh || roh.email !== String(email || "") || !Array.isArray(roh.ansichten)) return null;
    return {
      ansichten: roh.ansichten.map((x: unknown) => String(x)),
      vorgabe: typeof roh.vorgabe === "string" ? roh.vorgabe : null,
      alt: roh.alt === true,
      am: Number(roh.am) || 0,
    };
  } catch { return null; }
}

export function startMerkerSchreiben(email: string | undefined | null, m: { ansichten: string[]; vorgabe: string | null; alt: boolean }): void {
  try {
    window.localStorage.setItem(MERKER, JSON.stringify({ email: String(email || ""), ansichten: m.ansichten, vorgabe: m.vorgabe, alt: m.alt, am: Date.now() }));
  } catch { /* ohne Merker fragt die Leiste eben erneut */ }
}
