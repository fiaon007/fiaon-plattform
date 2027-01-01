// ═══════════════════════════════════════════════════════════════════════════
// DIE PAKETKARTE (E-699, 01.01.2027)
//
// Je Stufe ein eigenes Metall: Stahlblau, Königsblau, Mitternacht, Schwarzmetall (Justin, 05.10.2026, E-284: „die Kreditkarten viel
// besser, die sehen so billig aus“). Dieselbe Karte steht jetzt auch im Antrag; vorher war sie dort eine Fläche mit wanderndem Verlauf.
// Stil: styles/privatkunden.css (pk-karte)
// ═══════════════════════════════════════════════════════════════════════════
import { FiaonWortmarke } from "@/components/marke/FiaonWortmarke";
import "@/styles/privatkunden.css";

export const METALL: Record<string, { stufe: string; bg: string }> = {
  start: { stufe: "STARTER", bg: "linear-gradient(135deg,#79a8ea 0%,#4579c6 46%,#2b5596 100%)" },
  pro: { stufe: "PRO", bg: "linear-gradient(135deg,#4486ff 0%,#1d4ed8 48%,#122c80 100%)" },
  ultra: { stufe: "ULTRA", bg: "linear-gradient(135deg,#2c4f8c 0%,#172c57 50%,#0a1530 100%)" },
  highend: { stufe: "HIGH END", bg: "linear-gradient(135deg,#454c5a 0%,#1a1f2a 52%,#040609 100%)" },
};

/** Kontaktlos-Zeichen (vier Bögen) — gezeichnet, kein Markenlogo. */
export function Kontaktlos() {
  return (
    <svg className="pk-karte-funk" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M8.5 9.2a4.2 4.2 0 0 1 0 5.6" /><path d="M11.6 7.1a7.4 7.4 0 0 1 0 9.8" /><path d="M14.7 5a10.6 10.6 0 0 1 0 14" /><path d="M17.8 3a13.8 13.8 0 0 1 0 18" />
    </svg>
  );
}

export function PaketKarte({ art, inhaber }: { art: string; inhaber: string }) {
  const m = METALL[art] ?? METALL.pro;
  return (
    <div className={`pk-karte pk-karte-${art}`} style={{ background: m.bg }} aria-hidden="true">
      <span className="pk-karte-wort"><FiaonWortmarke /></span>
      <Kontaktlos />
      <span className="pk-karte-chip" />
      <span className="pk-karte-inhaber" data-lang={inhaber.length > 18 ? "" : undefined}>{inhaber}</span>
      <span className="pk-karte-stufe">{m.stufe}</span>
    </div>
  );
}
