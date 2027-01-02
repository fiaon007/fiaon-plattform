// DER WEG ALS EINE LINIE (E-699, 02.01.2027) — nur im feinen Kleid (lib/weg-kleid.ts).
// Derselbe Bogen wie auf der Startseite: Im Kopf liegt er flach und trägt die fünf Halte der Prüfung, im Prüflauf richtet er sich auf und füllt
// sich, am Ende steht er voll. `t` läuft von 0 bis 1; die Linie ist eine Parabel, darum liegt der Punkt bei x = t und y = 1 − 4·t·(1 − t)
// immer genau auf ihr, in jeder Breite und Höhe. `legt`: Nach dem Prüflauf legt sich die stehende Linie wieder in den Kopf.
// Gestaltung: styles/weg/pruefung.css.
import { forwardRef, type CSSProperties } from "react";

const LINIE = "M0 100 Q50 -100 100 100";
export const Bogen = forwardRef<HTMLDivElement, { t: number; halte?: readonly number[]; art: "kopf" | "lauf" | "ziel" | "laedt"; legt?: boolean }>(function Bogen({ t, halte = [], art, legt }, ref) {
  return (
    <div ref={ref} className={`ph-bogen ${art}${legt ? " legt" : ""}`} aria-hidden="true" style={{ "--weg-t": t } as CSSProperties}>
      <svg className="bahn" viewBox="0 0 100 100" preserveAspectRatio="none"><path d={LINIE} /></svg>
      <svg className="gang" viewBox="0 0 100 100" preserveAspectRatio="none"><path d={LINIE} /></svg>
      {halte.map((p) => <i key={p} className={t >= p - 0.001 ? "da" : ""} style={{ "--p": p } as CSSProperties} />)}
      <span className="punkt" />
    </div>
  );
});
