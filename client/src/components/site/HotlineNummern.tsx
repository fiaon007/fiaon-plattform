// ═══════════════════════════════════════════════════════════════════════════
// ALLE FIAON-HOTLINES — überall, wo eine Nummer steht (E-585 Nachtrag 5, 18.12.2026)
//
// Justin: „Auf JEDER Seite, wo eine Nummer steht, muss die neue Nummer stehen — so viele Nummern wie möglich.“
// Die Nummern kommen aus EINER Quelle (shared/fiaon-firma.ts → FIAON_HOTLINES). Kommt ein Land dazu,
// zeigt es jede Stelle von selbst. Jede Nummer ist ein tel:-Link (am Handy: Tipp = Anruf).
//   art="zeile"  → „DE <Nummer> · US <Nummer>“                 (Fuß, Fließtext)
//   art="liste"  → je Nummer eine Zeile mit Landname          (Kontakt-Karten, Hilfe)
// Gestaltung bewusst leise: das Länderkürzel klein und matt vor der Nummer, Farbe erbt vom Ort.
// ═══════════════════════════════════════════════════════════════════════════
import { Fragment } from "react";
import { FIAON_HOTLINES } from "@shared/fiaon-firma";

const LAND_STIL = { fontSize: "0.74em", letterSpacing: "0.08em", opacity: 0.62, fontWeight: 500, marginRight: "0.4em" } as const;

export function HotlineNummern({ en = false, art = "zeile", trenner = "·", linkKlasse, landKlasse }: {
  en?: boolean;
  art?: "zeile" | "liste";
  trenner?: string;
  /** Klasse für jeden Nummern-Link (z. B. die des Ortes, damit Farbe und Unterstreichung passen). */
  linkKlasse?: string;
  landKlasse?: string;
}) {
  if (art === "liste") {
    return (
      <span className="hl-liste" style={{ display: "flex", flexDirection: "column", gap: "0.15em" }}>
        {FIAON_HOTLINES.map((h) => (
          <a key={h.tel} href={`tel:${h.tel}`} className={linkKlasse} lang="en"
             aria-label={`${en ? "Call" : "Anrufen"}: ${h.anzeige} (${en ? h.landEn : h.landDe})`}
             style={{ whiteSpace: "nowrap" }}>
            <span className={landKlasse} style={LAND_STIL}>{en ? h.landEn : h.landDe}</span>{h.anzeige}
          </a>
        ))}
      </span>
    );
  }
  return (
    <>
      {FIAON_HOTLINES.map((h, i) => (
        <Fragment key={h.tel}>
          {i > 0 && trenner && <span aria-hidden="true" className="hl-trenner"> {trenner} </span>}
          <a href={`tel:${h.tel}`} className={linkKlasse} style={{ whiteSpace: "nowrap" }}
             aria-label={`${en ? "Call" : "Anrufen"}: ${h.anzeige} (${en ? h.landEn : h.landDe})`}>
            <span className={landKlasse} style={LAND_STIL}>{h.land}</span>{h.anzeige}
          </a>
        </Fragment>
      ))}
    </>
  );
}
