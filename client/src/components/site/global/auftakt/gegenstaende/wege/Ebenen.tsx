// ═══════════════════════════════════════════════════════════════════════════
// GLASPLATTEN ÜBEREINANDER (E-542 Bau-3, A3; neu gezeichnet von A6, 04.12.2026)
//
// Vorher: drei isometrische Rauten mit Punkt-und-Strich-Beschriftung — das bekannte „Ebenen“-Symbol, Infografik statt Glas. Jetzt frontal:
// drei oder vier dicke Glasplatten übereinander, das Fundament unten und am breitesten; man sieht die Kante und die Oberseite, die nach hinten
// flieht. Der Titel ist in die Kante graviert (mit `etikett` davor klein „EBENE 1“), keine Hinweislinien. Die Platten legen sich nacheinander auf.
// ═══════════════════════════════════════════════════════════════════════════
import type { CSSProperties } from "react";
import type { GegenstandEigenschaften } from "../../typen";

/** Höhe des Felds in --e: je Platte 9,4 (Kante und fliehende Oberseite) und etwas Luft für den Schatten der untersten. */
export const ebenenHoehe = (n: number): number => 5 + n * 9.4;

export function GEbenen({ titel, etikett }: GegenstandEigenschaften<"ebenen">) {
  const n = titel.length, h = ebenenHoehe(n).toFixed(1);
  return (
    <div className="at-g at-g-ebenen ue-schrift" aria-hidden="true" style={{ "--at-w-hoehe": h } as CSSProperties}>
      <div className="at-w-feld" style={{ "--n": n, "--hoch": h } as CSSProperties}>
        {titel.map((t, i) => (
          <div key={i} className="at-w-ebene" data-oben={i === n - 1 ? "" : undefined} style={{ "--i": i } as CSSProperties}>
            <i className="at-w-rahmen" />
            {etikett && <small>{`${etikett} ${i + 1}`}</small>}
            <span className="at-w-titel">{t}</span>
            <i className="at-w-glanz" />
          </div>
        ))}
      </div>
    </div>
  );
}
