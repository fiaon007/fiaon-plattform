import { useState, type ReactNode } from "react";
import { Ergebnis, Lauf, Regler, Wahl, Werk, Zeilen, euro, zahl } from "./teile";
import "../zahlungsverkehr.css";

/** Referenzkurse der Europäischen Zentralbank vom 23.12.2026, je 1 Euro */
const KURS = { usd: { n: "US dollars", k: "US$", kurs: 1.0678 }, gbp: { n: "pounds sterling", k: "£", kurs: 0.8367 }, chf: { n: "Swiss francs", k: "CHF", kurs: 0.9249 } } as const;
type W = keyof typeof KURS;
/** Britische Schreibweise: Währungszeichen vor der Zahl, bei CHF mit Abstand. */
const mit = (k: string, betrag: string) => (k === "CHF" ? `CHF ${betrag}` : `${k}${betrag}`);
/** Ein Strom: links breit, rechts breit, dazwischen eine weiche Kurve. */
const strom = (x1: number, y1: number, h1: number, x2: number, y2: number, h2: number) => { const m = (x1 + x2) / 2; return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}V${y2 + h2}C${m} ${y2 + h2} ${m} ${y1 + h1} ${x1} ${y1 + h1}Z`; };
function Bild({ ein, aus, direkt, k }: { ein: number; aus: number; direkt: boolean; k: string }) {
  const m = Math.max(ein, aus, 1); const H = 104; const e = Math.max(3, (ein / m) * H), a = Math.max(3, (aus / m) * H); const bleibt = Math.min(e, a); const u = 178;
  return (
    <svg className={`zvw-strom ${direkt ? "direkt" : ""}`} viewBox="0 0 600 250" preserveAspectRatio="none" role="img" aria-label={direkt ? `Income pays for the outgoings in ${k}; only the remainder is exchanged.` : "All income is exchanged into euros, and the outgoings back again."}>
      <line x1="0" x2="600" y1="150" y2="150" />
      {direkt ? <>
        <path className="fremd" d={strom(0, 28, bleibt, 600, 28, bleibt)} />
        {e > a + 1 && <path className="tausch" d={strom(0, 28 + bleibt, e - bleibt, 600, u, Math.min(62, e - bleibt))} />}
        {a > e + 1 && <path className="tausch" d={strom(0, u, Math.min(62, a - bleibt), 600, 28 + bleibt, a - bleibt)} />}
      </> : <>
        <path className="tausch" d={strom(0, 28, e, 300, u, Math.min(62, e * 0.6))} /><path className="tausch b" d={strom(300, u, Math.min(62, a * 0.6), 600, 28, a)} />
      </>}
    </svg>
  );
}
const Feld = ({ k, children }: { k: string; children: ReactNode }) => <div className="zvw-feld"><span>{k}</span>{children}<span>Euro</span></div>;
export default function Waehrungsrechner() {
  const [w, setW] = useState<W>("usd"); const [ein, setEin] = useState(600000); const [aus, setAus] = useState(180000); const [a, setA] = useState(1.2);
  const { k, kurs, n } = KURS[w]; const f = (x: number) => mit(k, zahl(Math.round(x)));
  const alles = ((ein + aus) * a) / 100 / kurs; const rest = (Math.abs(ein - aus) * a) / 100 / kurs; const spart = alles - rest;
  return (
    <Werk klasse="breit zvw" links={<>
      <Wahl label="Your foreign currency" wert={w} onChange={setW} optionen={[{ w: "usd", t: "US dollar" }, { w: "gbp", t: "Sterling" }, { w: "chf", t: "Swiss franc" }]} />
      <Regler label={`Income per year in ${n}`} wert={ein} min={0} max={3000000} schritt={20000} format={f} onChange={setEin} />
      <Regler label={`Outgoings per year in ${n}`} wert={aus} min={0} max={3000000} schritt={20000} format={f} onChange={setAus} />
      <Regler label="Mark-up on the exchange, your assumption" wert={a} min={0.1} max={4} schritt={0.1} format={(x) => `${zahl(x, 1)}%`} onChange={setA} hilfe="The gap between the rate on your settlement note and the reference rate of the same day." />
    </>} rechts={<>
      <Ergebnis label="Difference between the two routes, per year" zeile={spart < 1 ? "Without outgoings and income in the same currency there is nothing to offset. Then the mark-up alone counts." : `This is what it costs to exchange ${f(Math.min(ein, aus))} one way and back again.`}><Lauf wert={spart} format={euro} /></Ergebnis>
      <div className="zvw-paar">
        <div><h3>Exchange every amount</h3><Feld k={k}><Bild ein={ein} aus={aus} direkt={false} k={k} /></Feld><p><b><Lauf wert={alles} format={euro} /></b> exchange costs per year</p></div>
        <div><h3>Exchange only the remainder</h3><Feld k={k}><Bild ein={ein} aus={aus} direkt k={k} /></Feld><p><b><Lauf wert={rest} format={euro} /></b> exchange costs per year</p></div>
      </div>
      <Zeilen z={[["Exchanged, first route", f(ein + aus)], ["Exchanged, second\u00a0route", f(Math.abs(ein - aus))], ["Reference rate of 23 December 2026", `€1 = ${mit(k, zahl(kurs, 4))}`], ["Calculated over five years", euro(spart * 5)]]} />
    </>} />
  );
}
