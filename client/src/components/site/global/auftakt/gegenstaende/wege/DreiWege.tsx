// ═══════════════════════════════════════════════════════════════════════════
// DREI WEGE NEBENEINANDER (E-542 Bau-3, A6, 04.12.2026)
//
// /business/vergleich verspricht „Drei Wege im Vergleich“ — vorher zeigte der Kopf einen Unterlagen-Stapel, die drei Wege waren nur feine Fäden
// mit kleinen Namen ganz unten am Bildrand. Jetzt sind die drei Wege der Gegenstand: drei gläserne Bahnen nebeneinander, oben ihr Name (Wortlaut
// der Vergleichstabelle). Alle drei führen zur Urkunde — „Der Unterschied liegt nicht in der Gründung selbst, sondern in allem danach“ (Lead):
//   Selbst gründen      der Weg verknotet sich in acht Schlingen (acht Anlaufstellen, Kennziffer der Seite), dann die Urkunde
//   Gründungsdienst     glatt bis zur Urkunde — danach nichts mehr
//   FIAON Global        glatt bis zur Urkunde und weiter: Unterlagen, Konto — ein Mandat
// Kein Anbietername, keine Zahl im Bild. Der Faden der Karte bleibt einfach; sein Lot hängt unter dem Konto der dritten Bahn.
// Eine gläserne Tafel trägt die drei Bahnen (feine Trennlinien, oben die Namen) — keine drei Säulen, die sich wie eine Preistabelle läsen.
// ═══════════════════════════════════════════════════════════════════════════
import type { CSSProperties } from "react";
import type { GegenstandEigenschaften } from "../../typen";
import { Siegel } from "../../../ueberfahrt/Siegel";
import { Ziffern } from "./Konto";

/** Feld 460 × 440 (1/10 em): Mitte der drei Bahnen, wo der Faden beginnt, wo die Urkunde sitzt. */
const MITTEN = [78, 230, 382] as const;
const OBEN = 84, URKUNDE = 206;
/** Acht Schlingen — so viele Anlaufstellen nennt die Seite („8 Anlaufstellen“). */
const SCHLINGEN = 8;

/**
 * Eine gestreckte Zykloide hinunter (Trochoide): Y = y0 + r·θ − d·sin θ, X = x0 − d·cos θ. Weil d > r, läuft der Faden in jeder Runde ein
 * Stück zurück und schlingt sich — acht Runden, acht Schlingen.
 */
function schlingen(x: number, y0: number, y1: number): string {
  const r = (y1 - y0) / (SCHLINGEN * 2 * Math.PI), d = r * 3.3, schritte = SCHLINGEN * 28;
  let pfad = "";
  for (let i = 0; i <= schritte; i++) {
    const th = (i / schritte) * SCHLINGEN * 2 * Math.PI;
    pfad += `${i ? "L" : "M"}${(x - d * Math.cos(th)).toFixed(1)} ${(y0 + r * th - d * Math.sin(th)).toFixed(1)}`;
  }
  return pfad;
}

const t = (y: number) => (y / 440).toFixed(3);

export function GDreiWege({ wege }: GegenstandEigenschaften<"dreiwege">) {
  const [x1, x2, x3] = MITTEN;
  return (
    <div className="at-g at-g-dreiwege ue-schrift" aria-hidden="true" style={{ "--at-w-hoehe": "44" } as CSSProperties}>
      <div className="at-w-feld" style={{ "--hoch": "44" } as CSSProperties}>
        <div className="at-w-dw-tafel"><i className="at-w-rahmen" /><i className="at-w-glanz" /></div>
        {wege.map((name, i) => (
          <div key={name} className="at-w-dw-bahn" data-wer={i === 2 ? "fiaon" : i === 1 ? "dienst" : "selbst"} style={{ "--m": (MITTEN[i] / 10).toFixed(1), "--i": i } as CSSProperties}>
            <i className="at-w-rahmen" />
            <span className="at-w-dw-name">{name}</span>
          </div>
        ))}
        <div className="at-w-vorhang"><div>
          <svg className="at-w-dw-faeden" viewBox="0 0 460 440" preserveAspectRatio="none" focusable="false">
            <path className="selbst" d={`${schlingen(x1, OBEN, URKUNDE - 22)}L${x1} ${URKUNDE}`} />
            <path className="dienst" d={`M${x2} ${OBEN}V${URKUNDE}`} />
            <path className="fiaon" d={`M${x3} ${OBEN}V378`} />
          </svg>
        </div></div>
        {MITTEN.map((m, i) => (
          <span key={i} className="at-w-dw-urkunde" style={{ "--m": (m / 10).toFixed(1), "--y": (URKUNDE / 10).toFixed(1), "--t": t(URKUNDE) } as CSSProperties}>
            <i className="at-w-rahmen" /><Siegel text="" />
          </span>
        ))}
        <span className="at-w-dw-stapel" style={{ "--m": (x3 / 10).toFixed(1), "--y": "28.4", "--t": t(284) } as CSSProperties}><i /><i /><i /></span>
        <span className="at-w-dw-konto" data-at-fuss="" style={{ "--m": (x3 / 10).toFixed(1), "--y": "35.4", "--t": t(354) } as CSSProperties}>
          <i className="at-w-dw-band" /><Ziffern gruppen={[4, 4]} />
        </span>
      </div>
    </div>
  );
}
