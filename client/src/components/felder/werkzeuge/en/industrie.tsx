import { useState } from "react";
import { Ergebnis, Lauf, Regler, Werk, Zeilen, euro, zahl } from "./teile";
import "../industrie.css";

const VOR_ORT = 1400; // Annahme: Kosten eines Einsatzes durch das Team im Land
/** Ganze Einsätze im Jahr: Anzeige, Beträge und Wendepunkt rechnen mit derselben Zahl. Die Linien im Bild bleiben ungerundet. */
const einsaetze = (m: number, e: number) => Math.max(1, Math.round(m * e));
export default function Wendepunkt() {
  const [n, setN] = useState(24); const [e, setE] = useState(2.4); const [k, setK] = useState(7900); const [s, setS] = useState(300000);
  const anzahl = einsaetze(n, e), flug = anzahl * k, stand = s + anzahl * VOR_ORT; const wende = k > VOR_ORT ? s / (e * (k - VOR_ORT)) : Infinity; const max = Math.min(120, Math.max(30, Math.ceil((Math.max(n, Number.isFinite(wende) ? Math.min(wende, 90) : 0) * 1.35) / 10) * 10));
  const hoch = Math.max(max * e * k, s + max * e * VOR_ORT) * 1.04; const x = (m: number) => (m / max) * 100, y = (v: number) => 100 - (v / hoch) * 100; const da = wende <= max; const besser = stand < flug;
  let ab = 1; while (ab <= 120 && s + einsaetze(ab, e) * VOR_ORT >= einsaetze(ab, e) * k) ab++; // erste Maschinenzahl, bei der der Standort weniger kostet
  return (
    <Werk klasse="breit ind" links={<>
      <Regler label="Your machines in the US" wert={n} min={1} max={80} format={(v) => zahl(v)} onChange={setN} />
      <Regler label="Call-outs per machine per year" wert={e} min={0.4} max={8} schritt={0.2} format={(v) => zahl(v, 1)} onChange={setE} />
      <Regler label="Cost per call-out from Europe" wert={k} min={2500} max={18000} schritt={100} format={euro} onChange={setK} hilfe="Flight, accommodation, hire car, travel days and working time." />
      <Regler label="Site of your own, per year" wert={s} min={90000} max={900000} schritt={10000} format={euro} onChange={setS} hilfe="Salaries, vehicle, storage space, insurance, administration." />
    </>} rechts={<>
      <Ergebnis label="Your break-even point" zeile={ab > 120 ? "With these figures, sending engineers from Europe remains the sensible route for the foreseeable future." : n >= ab ? "You have reached it. A site of your own costs less than sending engineers." : `You are still ${zahl(ab - n)} ${ab - n === 1 ? "machine" : "machines"} short. Until then, sending engineers costs less.`}>{ab > 120 ? "Still far off" : <><Lauf wert={ab} format={(v) => zahl(Math.round(v))} /> <small>{ab === 1 ? "machine" : "machines"}</small></>}</Ergebnis>
      <div className="ind-bild" role="img" aria-label={`With ${n} ${n === 1 ? "machine" : "machines"}, sending engineers from Europe costs ${euro(flug)} per year, a site of your own ${euro(stand)}.`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {da && <path className="vorteil" d={`M${x(wende)} ${y(wende * e * k)}L100 ${y(max * e * k)}L100 ${y(s + max * e * VOR_ORT)}Z`} />}
          <line className="flug" x1="0" y1="100" x2="100" y2={y(max * e * k)} /><line className="stand" x1="0" y1={y(s)} x2="100" y2={y(s + max * e * VOR_ORT)} /><line className="hier" x1={x(n)} x2={x(n)} y1="0" y2="100" />
        </svg>
        {da && <i className="punkt" style={{ left: `${x(wende)}%`, top: `${y(wende * e * k)}%` }} />}<i className="ich flug" style={{ left: `${x(n)}%`, top: `${y(n * e * k)}%` }} /><i className="ich stand" style={{ left: `${x(n)}%`, top: `${y(s + n * e * VOR_ORT)}%` }} />
        <span className="hierlabel" style={x(n) > 62 ? { right: `${100 - x(n)}%` } : { left: `${x(n)}%` }}>You today: {zahl(n)}</span>
        <div className="achse"><span>0</span><span>{zahl(max / 2)}</span><span>{zahl(max)} machines</span></div>
      </div>
      <div className="ind-paar"><div className={besser ? "" : "gut"}><span><i className="flug" />Sending from Europe</span><b><Lauf wert={flug} format={euro} /></b></div><div className={besser ? "gut" : ""}><span><i className="stand" />Site of your own</span><b><Lauf wert={stand} format={euro} /></b></div></div>
      <Zeilen z={[["Call-outs per year", zahl(anzahl)], [besser ? "Difference in favour of the site" : "Difference in favour of sending from Europe", `${euro(Math.abs(flug - stand))}\u00a0per\u00a0year`]]} />
    </>} />
  );
}
