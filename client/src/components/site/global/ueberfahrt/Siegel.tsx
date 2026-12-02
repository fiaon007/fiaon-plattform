// ═══════════════════════════════════════════════════════════════════════════
// DAS SIEGEL DER URKUNDE (E-542, Kern, 01.12.2026)
//
// Eigene Zeichnung (kein Amtssiegel): Rand mit 72 Zacken, Text im Ring, Stern mit 16 Spitzen. Der Ringtext kommt
// als Eigenschaft (shared/fiaon-global-ueberfahrt.ts, siegelText) — auf der Österreich-Seite ohne
// „Unternehmensberatung“. Kennungen mit useId(): Auf einer Seite stehen bis zu drei Siegel (Hero, Vorder- und
// Rückseite im zweiten Akt), jedes braucht eigene Kennungen für Verlauf und Ringpfad.
// ═══════════════════════════════════════════════════════════════════════════
import { useId } from "react";
import { siegelGeometrie } from "./urkunde-zeichnung";

export function Siegel({ text, className }: { text: string; className?: string }) {
  const id = `ue-sg-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const g = siegelGeometrie();
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-f`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#eef5ff" />
          <stop offset="1" stopColor="#d6e6ff" />
        </radialGradient>
        <path id={`${id}-r`} d="M50 50m-35.5 0a35.5 35.5 0 1 1 71 0a35.5 35.5 0 1 1 -71 0" />
      </defs>
      <circle cx="50" cy="50" r="48" fill={`url(#${id}-f)`} stroke="rgba(40,141,250,.45)" strokeWidth=".6" />
      <path d={g.zacken} stroke="rgba(29,78,216,.42)" strokeWidth=".7" />
      <circle cx="50" cy="50" r="41.5" fill="none" stroke="rgba(29,78,216,.35)" strokeWidth=".5" />
      {/* geometricPrecision: Sonst rechnet Chrome die Schriftgröße aus der Lage auf dem Bildschirm — und merkt sich den Wert vom
          Augenblick, in dem die Urkunde hochkant steht (90°). Der Ringtext stand danach fast eine Sekunde lang zu groß und war
          abgeschnitten (gemessen 02.12.2026, zweiter Akt). So liegt er immer in den Einheiten der Zeichnung. */}
      <text fontSize="6" fontWeight="500" letterSpacing=".95" fill="rgba(29,78,216,.75)" textRendering="geometricPrecision">
        <textPath href={`#${id}-r`} startOffset="1.5%">{text}</textPath>
      </text>
      <circle cx="50" cy="50" r="28.5" fill="none" stroke="rgba(29,78,216,.32)" strokeWidth=".5" />
      <path d={g.stern} fill="rgba(40,141,250,.16)" stroke="rgba(29,78,216,.6)" strokeWidth=".6" strokeLinejoin="round" />
      <circle cx="50" cy="50" r="2" fill="rgba(29,78,216,.7)" />
    </svg>
  );
}
