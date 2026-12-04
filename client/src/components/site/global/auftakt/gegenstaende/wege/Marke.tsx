// ═══════════════════════════════════════════════════════════════════════════
// DIE ADRESS-MARKE (E-542 Bau-3, A3; neu gezeichnet von A6, 04.12.2026)
//
// Vorher: ein satt blauer Isometrie-Klotz auf einem schrägen Straßenraster über der flachen Karte — zwei Perspektiven, Stock-Look. Jetzt ein
// gläsernes Schild in der Schrift der Urkunde: „REGISTERED AGENT · Im Gründungsstaat · IHRE FIRMA LLC“, mit `telefon` steht die Telefonzeile
// (verdeckte Ziffern) auf demselben Schild — Anschrift und Nummer, überall gleich. Das feine Lot der Karte hängt unter dem Schild und führt zum
// Staat; die Karte setzt dort die gläserne Marke. Keine Straße, keine Adresse, keine Nummer.
// ═══════════════════════════════════════════════════════════════════════════
import type { CSSProperties } from "react";
import { URKUNDE_WOERTER } from "@shared/fiaon-global-ueberfahrt";
import { GLOBAL_AUFTAKT_WEGE_WOERTER } from "@/i18n/global-auftakt-wege";
import type { GegenstandEigenschaften } from "../../typen";
import { Ziffern } from "./Konto";

export function GMarke({ sp, telefon }: GegenstandEigenschaften<"marke">) {
  const t = GLOBAL_AUFTAKT_WEGE_WOERTER[sp].marke, name = URKUNDE_WOERTER[sp].name;
  const h = telefon ? "27" : "20.5";
  return (
    <div className="at-g at-g-marke ue-schrift" data-telefon={telefon ? "" : undefined} aria-hidden="true" style={{ "--at-w-hoehe": h } as CSSProperties}>
      <div className="at-w-feld" style={{ "--hoch": h } as CSSProperties}>
        <div className="at-w-schild" data-at-fuss="">
          <i className="at-w-rahmen" />
          <small>{telefon ? t.adresse : t.agent}</small>
          {!telefon && <span className="at-w-ort">{t.agentOrt}</span>}
          <i className="at-w-strich" />
          <b>{name}</b>
          {telefon && <span className="at-w-tel"><small>{t.telefon}</small><Ziffern gruppen={[3, 3, 4]} /></span>}
          <i className="at-w-glanz" />
        </div>
      </div>
    </div>
  );
}
