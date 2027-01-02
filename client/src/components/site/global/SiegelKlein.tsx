// DAS KLEINE SIEGEL DER STARTSEITE (E-698 Teil 5, 02.01.2027)
//
// Dieselbe Zeichnung wie auf der Urkunde im Hero (ueberfahrt/Siegel.tsx: 72 Zacken, Stern mit acht Strahlen), ohne Ringtext, in einer Farbe und mit
// Strichen, die in 72 px noch sauber stehen. Eigene Datei ohne den Überfahrt-Kern: Die Unterseiten laden von hier nur ein paar Zeilen.
const punkt = (r: number, grad: number): string => {
  const w = (grad * Math.PI) / 180;
  return `${(50 + r * Math.sin(w)).toFixed(2)} ${(50 - r * Math.cos(w)).toFixed(2)}`;
};
const ZACKEN = Array.from({ length: 72 }, (_, i) => `M${punkt(45, i * 5)}L${punkt(48.6, i * 5)}`).join("");
const STERN = `M${Array.from({ length: 16 }, (_, i) => punkt(i % 4 === 0 ? 23 : i % 2 === 0 ? 14 : 7, i * 22.5)).join("L")}Z`;

export function SiegelKlein({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" width="72" height="72" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={ZACKEN} />
      <circle cx="50" cy="50" r="42" />
      <circle cx="50" cy="50" r="31" />
      <path d={STERN} fill="currentColor" fillOpacity=".14" />
    </svg>
  );
}
