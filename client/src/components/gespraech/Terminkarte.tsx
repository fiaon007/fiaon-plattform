// ═══════════════════════════════════════════════════════════════════════════
// DIE TERMINKARTE (E-617, 21.12.2026) — der rote Faden der Terminseite und des Partnerbereichs
//
// Eine Karte wie vom Tresen eines guten Büros: Auf der Terminseite schreibt sie sich mit, während der Kunde aussucht; nach der
// Buchung ist sie der Termin. Im Partnerbereich liegt dieselbe Karte mit dem Namen des Kunden. Sie zeigt nur, was schon feststeht —
// leere Felder sind feine Linien, kein „bitte wählen“.
// ═══════════════════════════════════════════════════════════════════════════
import { useRef, type CSSProperties, type ReactNode } from "react";
import { gespraechUhr } from "@shared/fiaon-partner-gespraech";
import { useZeigerLicht } from "./bewegung";
import "@/styles/gespraech.css";

const teil = (iso: string, opt: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", ...opt }).format(new Date(iso));

/** Der Tag als feines Lineal (je Viertelstunde ein Strich); die Zeit des Gesprächs leuchtet darin auf. */
function Tageslineal({ iso, dauerMin }: { iso: string | null; dauerMin: number }) {
  const [h, m] = iso ? gespraechUhr(iso).split(":").map(Number) : [0, 0];
  const von = iso ? Math.min(8, h) : 8, bis = iso ? Math.max(20, Math.ceil(h + (m + dauerMin) / 60)) : 20, beginn = h * 60 + m;
  return (
    <div className="tk-lineal" aria-hidden="true">
      {Array.from({ length: (bis - von) * 4 + 1 }, (_, i) => { const min = von * 60 + i * 15; const an = !!iso && min >= beginn && min <= beginn + dauerMin; return <i key={i} className={`${i % 4 === 0 ? "voll" : ""}${an ? " an" : ""}`} style={{ "--n": Math.abs(min - beginn) / 15 } as CSSProperties} />; })}
    </div>
  );
}

export function Terminkarte({ kopf, name, foto, iso, tag, themen, wie, fuss, gebucht = false, gross = false, neigt = false, dauerMin }: {
  /** kleine Zeile über dem Namen */
  kopf: string; name: string; foto?: string | null;
  /** Beginn; ohne Uhrzeit reicht `tag` („JJJJ-MM-TT“) */
  iso?: string | null; tag?: string | null;
  themen: string[]; wie?: ReactNode; fuss?: ReactNode; gebucht?: boolean; gross?: boolean;
  /** Die Karte neigt sich leicht zum Zeiger, und das Licht wandert mit. */
  neigt?: boolean;
  /** Mit Dauer zeigt die Karte den Tag als Lineal. */
  dauerMin?: number;
}) {
  const ref = useRef<HTMLDivElement>(null); useZeigerLicht(ref);
  const d = iso ?? (tag ? `${tag}T12:00:00Z` : null);
  return (
    <div className={`tk${gebucht ? " tk-gebucht" : ""}${gross ? " tk-gross" : ""}${neigt ? " tk-neigt" : ""}`} data-gespraech="terminkarte" ref={ref}>
      <div className="tk-kopf">
        {foto ? <img src={foto} alt="" className="tk-foto" /> : null}
        <div><small>{kopf}</small><b>{name}</b></div>
        {gebucht && (
          <svg className="tk-siegel" viewBox="0 0 44 44" fill="none" aria-hidden="true">
            <circle cx="22" cy="22" r="20.5" stroke="currentColor" strokeWidth="1" pathLength={100} />
            <path d="M14 22.6l5.6 5.6L30.4 16.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" pathLength={100} />
          </svg>
        )}
      </div>
      <div className="tk-wann">
        {d ? <span key={`t${d.slice(0, 10)}`} className="tk-tag tk-schreibt">{teil(d, { day: "numeric" })}</span> : <i className="tk-linie kurz" />}
        <div>
          {d ? <span key={`m${d.slice(0, 10)}`} className="tk-monat tk-schreibt">{teil(d, { weekday: "long" })}<br />{teil(d, { month: "long" })}</span> : <><i className="tk-linie" /><i className="tk-linie mittel" /></>}
        </div>
        {iso ? <span key={iso} className="tk-uhr tk-schreibt">{gespraechUhr(iso)}</span> : <i className="tk-linie kurz rechts" />}
      </div>
      {dauerMin ? <Tageslineal iso={iso ?? null} dauerMin={dauerMin} /> : null}
      <div className="tk-themen">
        {themen.length ? themen.map((t) => <span key={t} className="tk-schreibt">{t}</span>) : <i className="tk-linie mittel" />}
      </div>
      {(wie || fuss) && <div className="tk-fuss"><span>{wie}</span><span>{fuss}</span></div>}
    </div>
  );
}
