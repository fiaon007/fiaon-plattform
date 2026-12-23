// Arbeitgeberkosten in den USA. Gesetzliche Werte 2027: Social Security 6,2 % bis 192.300 US-$, Medicare 1,45 % (ssa.gov);
// FUTA netto 0,6 % auf 7.000 US-$ (irs.gov, Topic 759); Florida neue Arbeitgeber 2,7 % auf 7.000 US-$ (floridarevenue.com). Der Rest sind Annahmen am Regler.
import { useState, type CSSProperties } from "react";
import { Lauf, Regler, Wahl, Werk, dollar, zahl } from "./teile";
import "../mitarbeiter-usa.css";

const GRENZE = 192300;
const proz = (n: number, s = 1) => `${zahl(n, s)}%`;
export default function Arbeitgeberkosten() {
  const [lohn, setLohn] = useState(85000); const [staat, setStaat] = useState<"fl" | "x">("fl"); const [satz, setSatz] = useState(3); const [basis, setBasis] = useState(12000);
  const [kv, setKv] = useState(600); const [rente, setRente] = useState(3); const [unfall, setUnfall] = useState(0.5);
  const sozial = Math.min(lohn, GRENZE) * 0.062 + lohn * 0.0145; const alv = Math.min(lohn, 7000) * 0.006 + (staat === "fl" ? Math.min(lohn, 7000) * 0.027 : Math.min(lohn, basis) * (satz / 100));
  const unf = lohn * (unfall / 100), vers = kv * 12, alt = lohn * (rente / 100); const extra = sozial + alv + unf + vers + alt, summe = lohn + extra;
  const teile: [string, number, string][] = [["Salary", lohn, "g"], ["Social Security and Medicare", sozial, "a"], ["Unemployment insurance", alv, "b"], ["Workers’ compensation", unf, "c"], ["Health insurance", vers, "d"], ["Retirement plan", alt, "e"]];
  return (
    <Werk klasse="breit" links={<>
      <Regler label="Annual salary, gross" wert={lohn} min={35000} max={250000} schritt={1000} format={dollar} onChange={setLohn} />
      <Wahl label="Where is the work done?" wert={staat} onChange={setStaat} optionen={[{ w: "fl", t: "Florida", z: "Rate for new employers" }, { w: "x", t: "Another state", z: "Set the rate yourself" }]} />
      {staat === "x" && <div className="mu-staat"><Regler label="State unemployment insurance" wert={satz} min={0.5} max={6} schritt={0.1} format={(n) => proz(n)} onChange={setSatz} /><Regler label="calculated on the first" wert={basis} min={7000} max={70000} schritt={1000} format={dollar} onChange={setBasis} /></div>}
      <p className="mu-annahme">Your assumptions</p>
      <Regler label="Health insurance contribution per month" wert={kv} min={0} max={1800} schritt={50} format={dollar} onChange={setKv} />
      <Regler label="Retirement plan contribution" wert={rente} min={0} max={8} schritt={0.5} format={(n) => proz(n)} onChange={setRente} />
      <Regler label="Workers’ compensation insurance" wert={unfall} min={0.1} max={8} schritt={0.1} format={(n) => proz(n)} onChange={setUnfall} hilfe="Office work is usually below one per cent, trades and installation work well above." />
    </>} rechts={<>
      <div className="wz-ergebnis"><span>Costs in the first year</span><b><Lauf wert={summe} format={dollar} /></b><em>{dollar(summe / 12)} per month, {proz((extra / lohn) * 100)} above the salary</em></div>
      <div className="mu-balken" role="img" aria-label={teile.map(([n, w]) => `${n} ${dollar(w)}`).join(", ")}>{teile.map(([n, w, k]) => <i key={n} className={k} style={{ "--w": `${(w / summe) * 100}%` } as CSSProperties} />)}</div>
      <dl className="mu-liste">{teile.map(([n, w, k]) => <div key={n}><dt><i className={k} />{n}</dt><dd>{dollar(w)}</dd></div>)}</dl>
      <div className="wz-hinweis"><p>{lohn > GRENZE ? `Above ${dollar(GRENZE)}, only the Medicare share is still due.` : staat === "fl" ? "In Florida, workers’ compensation is mandatory outside the construction industry from four employees; company owners are included in the count." : "The state notifies you in writing of the rate and the wage base after registration."}</p></div>
    </>} />
  );
}
