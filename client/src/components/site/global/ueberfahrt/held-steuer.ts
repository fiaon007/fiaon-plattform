// ═══════════════════════════════════════════════════════════════════════════
// DIE STEUERUNG ZWISCHEN HERO-TEXT UND HERO-BÜHNE (E-542, Hero, 01.12.2026)
//
// Der Text des Heros (HeldUeberfahrt.tsx) liegt im Seiten-Bündel — er steht sofort da (LCP). Die Bühne mit Karte, Uhr und
// Urkunde (HeldBuehne.tsx) kommt als eigener Bündel-Teil nach (D11: Kern-Code und Kartendaten nicht im Startseiten-Bündel).
// Beide teilen sich diese kleine Steuerung: Der Text meldet „Ladebild weg“ (los), die Bühne trägt ihre Uhr ein.
// ═══════════════════════════════════════════════════════════════════════════
export interface HeldSteuer {
  /** Das Ladebild ist weg und die Text-Spur läuft (data-kino="1"). */
  los: boolean;
  /** Wann die Text-Spur begann (performance.now()). */
  startZeit: number;
  /** Ist der Auftakt fertig (≥ 8,8 s oder übersprungen)? */
  fertig: boolean;
  /** Von der Bühne eingetragen: startet die Uhr, sobald alles da ist (sonst nichts). */
  starteUhr: () => void;
  /** Von der Bühne eingetragen: Sprung ans Ende (Überspringen, „weniger Bewegung“, Drucken). */
  springeZumEnde: () => void;
}

export const neueHeldSteuer = (): HeldSteuer => ({ los: false, startZeit: 0, fertig: false, starteUhr: () => {}, springeZumEnde: () => {} });
