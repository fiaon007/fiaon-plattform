import { useState, type CSSProperties } from "react";
import { hon } from "@shared/fiaon-felder/honorare";
import { Lauf, euro, dollar } from "./teile";
import { useWelt } from "../welt";
import "./firmenkarten-kapital.css";

// Dieselbe Staffel wie KAPITAL_C_STAFFEL (E-505): jeder Teil hat seinen Satz, zum Kurs in Euro, auf volle zehn Euro, mindestens 2.990 €.
const STUFEN = [{ bis: 100_000, bp: 500 }, { bis: 250_000, bp: 300 }, { bis: 500_000, bp: 200 }, { bis: 1_000_000, bp: 150 }] as const; const KURS = 1.1165;
const STOPPS = [...Array.from({ length: 21 }, (_, i) => 50_000 + i * 10_000), ...Array.from({ length: 15 }, (_, i) => 300_000 + i * 50_000)];
export function honorar(usd: number) { let bp = 0, ab = 0; const teile = STUFEN.map((s) => { const t = Math.max(0, Math.min(usd, s.bis) - ab); bp += t * s.bp; ab = s.bis; return t; }); return { teile, euro: Math.max(2990, Math.round(bp / 10_000 / KURS / 10) * 10) }; }
export default function Rahmen() {
  const [i, setI] = useState(STOPPS.indexOf(250_000)); const usd = STOPPS[i]; const h = honorar(usd); const w = useWelt(); const mio = usd === 1_000_000;
  return (
    <div className="kr">
      <div className="kr-bild" aria-hidden="true">{STUFEN.map((s, k) => <i key={s.bis} style={{ "--g": h.teile[k] / 10_000 } as CSSProperties} className={h.teile[k] ? "an" : ""}><span>{h.teile[k] ? `${String(s.bp / 100).replace(".", ",")} %` : ""}</span></i>)}<em style={{ flex: `${(1_000_000 - usd) / 10_000} 1 0` }} /></div>
      <div className="kr-mitte">
        <p className="kr-label" id="kr-l">Kapitalrahmen Ihrer Gesellschaft</p><p className="kr-gross"><Lauf wert={usd} format={dollar} /></p>
        <input type="range" min={0} max={STOPPS.length - 1} value={i} aria-labelledby="kr-l" aria-valuetext={dollar(usd)} onChange={(e) => setI(+e.target.value)} style={{ "--p": `${(i / (STOPPS.length - 1)) * 100}%` } as CSSProperties} />
        <div className="kr-marken">{[50_000, 100_000, 250_000, 500_000, 1_000_000].map((x) => <button type="button" key={x} aria-pressed={x === usd} onClick={() => setI(STOPPS.indexOf(x))}>{x === 1_000_000 ? "1 Mio." : x.toLocaleString("de-DE")}</button>)}</div>
        <p className="kr-zusatz" key={String(mio)}>{mio ? "Ab diesem Rahmen begleiten wir Sie persönlich in Miami." : "Sie wählen den Rahmen selbst, als Ziel Ihres Mandats."}</p>
      </div>
      <div className="kr-rechts" aria-live="polite">
        {w.honorare ? <><p>Ihr Erfolgshonorar</p><b><Lauf wert={h.euro} format={(n) => euro(Math.round(n / 10) * 10)} /></b><p>fällig mit der Eintragung</p>
          <dl>{STUFEN.map((s, k) => h.teile[k] > 0 && <div key={s.bis}><dt>{dollar(h.teile[k])}</dt><dd>zu {String(s.bp / 100).replace(".", ",")} %</dd></div>)}<div><dt>Gründung und erstes Jahr</dt><dd>{hon("gruendung")}</dd></div><div className="summe"><dt>Zusammen im ersten Jahr</dt><dd>{euro(h.euro + 2799)}</dd></div></dl></> : <p>Ihr Honorar steht als Betrag in Ihrem persönlichen Angebot.</p>}
        <a href={w.angebot} {...(w.extern ? { target: "_blank", rel: "noopener" } : {})}>Angebot anfordern</a>
      </div>
    </div>
  );
}
