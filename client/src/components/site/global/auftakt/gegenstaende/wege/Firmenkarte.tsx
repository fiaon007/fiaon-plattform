// ═══════════════════════════════════════════════════════════════════════════
// EINE GLÄSERNE FIRMENKARTE (E-542 Bau-3, A3, 03.12.2026)
//
// Justin (16.10.2026): „eine Kreditkarte reicht“ — darum genau EINE. Chip, Name der Gesellschaft, verdeckte Ziffern. Kein
// Kartennetz, kein Herausgeber, kein Limit, kein FIAON-Zeichen (FIAON gibt keine Karte aus). Nie auf AT-/CH-Seiten (E-488).
// ═══════════════════════════════════════════════════════════════════════════
import type { CSSProperties, ReactNode } from "react";
import { URKUNDE_WOERTER } from "@shared/fiaon-global-ueberfahrt";
import { GLOBAL_AUFTAKT_WEGE_WOERTER } from "@/i18n/global-auftakt-wege";
import type { AuftaktSprache } from "../../typen";
import { Ziffern } from "./Konto";

export function Karte({ sp }: { sp: AuftaktSprache }) {
  return (
    <div className="at-w-karte">
      <i className="at-w-kante" />
      <div className="at-w-flaeche">
        <span className="at-w-kartenart">{GLOBAL_AUFTAKT_WEGE_WOERTER[sp].karte.art}</span>
        <svg className="at-w-chip" viewBox="0 0 52 40" focusable="false"><rect x=".6" y=".6" width="50.8" height="38.8" rx="7" /><path d="M.6 13.5h15.2c2.6 0 4.2 1.6 4.2 4v4.8c0 2.6-1.6 4.2-4.2 4.2H.6M51.4 13.5H36.2c-2.6 0-4.2 1.6-4.2 4v4.8c0 2.6 1.6 4.2 4.2 4.2h15.2M20 18V8.6c0-2-.8-3.4-2.4-4.6L13.4.6M32 18V8.6c0-2 .8-3.4 2.4-4.6L38.6.6M20 22v9.4c0 2-.8 3.4-2.4 4.6l-4.2 3.4M32 22v9.4c0 2 .8 3.4 2.4 4.6l4.2 3.4" /></svg>
        <Ziffern gruppen={[4, 4, 4, 4]} />
        <span className="at-w-kartenname">{URKUNDE_WOERTER[sp].name}</span>
        <i className="at-w-glanz" />
      </div>
    </div>
  );
}

/** Mit Stationen liegt die Karte am Ende der kurzen Bahn (Wege.tsx reicht dafür den Bogen herein — sonst hinge Bahn an Karte an Bahn). */
export function FirmenkarteRahmen({ sp, bahn, hoehe = 34 }: { sp: AuftaktSprache; bahn?: ReactNode; hoehe?: number }) {
  return (
    <div className="at-g at-g-firmenkarte ue-schrift" data-bahn={bahn ? "" : undefined} aria-hidden="true" style={{ "--at-w-hoehe": hoehe.toFixed(1) } as CSSProperties}>
      {bahn ?? <div className="at-w-feld"><i className="at-w-kartenschatten" /><Karte sp={sp} /></div>}
    </div>
  );
}
