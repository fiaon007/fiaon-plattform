// Gemeinsame Bedienteile der Werkzeuge (E-633): Regler, Wahl, Haken, laufende Zahl, Rahmen. Alles mit Tastatur bedienbar, Flächen ab 44 px.
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { fein } from "../feinsatz";
import { ruhig } from "../welt";

export const zahl = (n: number, stellen = 0) => n.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
export const euro = (n: number) => `${zahl(Math.round(n))}\u00a0€`;
export const dollar = (n: number) => `${zahl(Math.round(n))}\u00a0US\u2011$`;

/** Zwei Spalten: links bedienen, rechts das Ergebnis (klebt am PC). */
export const Werk = ({ links, rechts, klasse = "" }: { links: ReactNode; rechts: ReactNode; klasse?: string }) => <div className={`wz ${klasse}`}><div className="wz-links">{links}</div><div className="wz-rechts" aria-live="polite">{rechts}</div></div>;

export function Regler({ label, wert, min, max, schritt = 1, format = (n) => zahl(n), onChange, hilfe }: { label: string; wert: number; min: number; max: number; schritt?: number; format?: (n: number) => string; onChange: (n: number) => void; hilfe?: string }) {
  const id = useId();
  return (
    <div className="wz-regler"><label htmlFor={id}>{fein(label)}</label><output htmlFor={id}>{format(wert)}</output>
      <input id={id} type="range" min={min} max={max} step={schritt} value={wert} aria-valuetext={format(wert)} onChange={(e) => onChange(+e.target.value)} style={{ "--p": `${((wert - min) / (max - min)) * 100}%` } as CSSProperties} />{hilfe && <small>{fein(hilfe)}</small>}</div>
  );
}
export function Wahl<T extends string | number>({ label, optionen, wert, onChange, form = "reihe" }: { label: string; optionen: { w: T; t: string; z?: string }[]; wert: T | null; onChange: (w: T) => void; form?: "reihe" | "liste" }) {
  return <fieldset className={`wz-wahl ${form}`}><legend>{fein(label)}</legend><div data-n={optionen.length}>{optionen.map((o) => <button type="button" key={o.w} aria-pressed={o.w === wert} onClick={() => onChange(o.w)}><b>{fein(o.t)}</b>{o.z && <span>{fein(o.z)}</span>}</button>)}</div></fieldset>;
}
export function Haken({ label, an, onChange, zeile }: { label: string; an: boolean; onChange: (an: boolean) => void; zeile?: string }) {
  return <button type="button" role="checkbox" aria-checked={an} className="wz-haken" onClick={() => onChange(!an)}><i aria-hidden="true" /><span><b>{fein(label)}</b>{zeile && <em>{fein(zeile)}</em>}</span></button>;
}
/** Eine Zahl, die zum neuen Wert läuft. */
export function Lauf({ wert, format = euro }: { wert: number; format?: (n: number) => string }) {
  const [z, setZ] = useState(wert); const von = useRef(wert);
  useEffect(() => {
    if (ruhig()) { setZ(wert); von.current = wert; return; }
    const a = von.current, t0 = performance.now(); let id = 0;
    const bild = (t: number) => { const p = Math.min(1, (t - t0) / 520), e = 1 - Math.pow(1 - p, 4); const v = a + (wert - a) * e; von.current = v; setZ(v); if (p < 1) id = requestAnimationFrame(bild); };
    id = requestAnimationFrame(bild); return () => cancelAnimationFrame(id);
  }, [wert]);
  return <>{format(z)}</>;
}
export const Ergebnis = ({ label, children, zeile }: { label: string; children: ReactNode; zeile?: string }) => <div className="wz-ergebnis"><span>{fein(label)}</span><b>{children}</b>{zeile && <em>{fein(zeile)}</em>}</div>;
export const Zeilen = ({ z }: { z: [string, ReactNode][] }) => <dl className="wz-zeilen">{z.map(([a, b]) => <div key={a}><dt>{fein(a)}</dt><dd>{typeof b === "string" ? fein(b) : b}</dd></div>)}</dl>;
