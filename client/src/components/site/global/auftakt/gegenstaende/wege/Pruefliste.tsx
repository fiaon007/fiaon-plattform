// ═══════════════════════════════════════════════════════════════════════════
// DIE PRÜFLISTE — EIN GLASBLATT, AUF DEM SICH DIE PUNKTE NACHEINANDER ABHAKEN (E-542 Bau-3, A3, 03.12.2026)
//
// Dieselbe Bahn, nur senkrecht: Das Licht läuft an den Kreisen hinunter, bei jedem zieht sich ein Haken wie mit der Feder.
// Gedacht für acht Punkte („Anbieter prüfen“), trägt 3 bis 10. Die Haken sind Linien, keine Kästchen.
// ═══════════════════════════════════════════════════════════════════════════
import type { CSSProperties } from "react";

export function Pruefliste({ stationen }: { stationen: readonly string[] }) {
  const n = stationen.length;
  return (
    <div className="at-w-feld at-w-liste" data-eng={n > 8 ? "" : undefined} style={{ "--n": n } as CSSProperties}>
      <i className="at-w-blatt hinten" />
      <div className="at-w-blatt vorn">
        <i className="at-w-rahmen" />
        {stationen.map((t, i) => (
          <div key={i} className="at-w-punkt" style={{ "--i": i } as CSSProperties}>
            <i className="at-w-schnur" /><i className="at-w-funke" /><span className="at-w-ring" />
            <span className="at-w-haken"><span><svg viewBox="0 0 30 26" aria-hidden="true" focusable="false"><path d="M6.4 13.6c2.1 1.7 3.7 3.8 5.1 6.5C14.6 13.4 19 7.6 26 3.2" /></svg></span></span>
            <span className="at-w-titel">{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
