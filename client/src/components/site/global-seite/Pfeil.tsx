// ═══════════════════════════════════════════════════════════════════════════
// DER PFEIL DER GLOBAL-SEITEN (eigene Datei seit 25.11.2026, E-530)
//
// Vorher stand er in pages/site/global-seite.tsx, und die Anzeigen-Landingpage (global-lp.tsx) holte ihn von dort. Damit
// lud jede Landingpage den ganzen Chunk „global-seite“ mit: das Register mit allen Unterseiten und die Rechenmodule der
// Werkzeuge (nach E-530 gzip rund 600 kB), obwohl sie nichts davon zeigt. Jetzt holen beide den Pfeil von hier.
// ═══════════════════════════════════════════════════════════════════════════

export function Pfeil({ groesse = 15 }: { groesse?: number }) {
  return <svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}
