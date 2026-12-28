import { useState, type CSSProperties } from "react";
import { Ergebnis, Haken, Lauf, Regler, Werk, Zeilen, euro, zahl } from "./teile";
import "../finanzleitung-auf-zeit.css";

const N = 13;
/** Beträge mit echtem Minuszeichen */
const geld = (n: number) => (Math.round(n) < 0 ? `−${euro(-n)}` : euro(n));
/** Kontostand am Ende jeder Woche. verzug = so viele Wochen kommt am Anfang noch kein Geld herein. */
function verlauf(k: number, ein: number, aus: number, verzug: number, gross: number, woche: number, teile: number): number[] {
  let s = k; return Array.from({ length: N }, (_, i) => { const w = i + 1; s += (w > verzug ? ein : 0) - aus; for (let j = 0; j < teile; j++) if (w === woche + j * 4) s -= gross / teile; return s; });
}
const tief = (v: number[]) => { const m = Math.min(...v); return { m, w: v.indexOf(m) + 1 }; };
/** Der Satz unter dem tiefsten Stand. Er nennt den ganzen Zeitraum, in dem Geld fehlt, und nicht nur die tiefste Woche. */
function lage(v: number[], aus: number): string {
  const t = tief(v), minus = v.flatMap((n, i) => (n < 0 ? [i + 1] : [])), a = minus[0], z = minus[minus.length - 1];
  if (!minus.length) return t.m < aus * 2 ? `In week ${t.w} the account covers less than two weeks of outgoings. A plan is worthwhile here.` : `In week ${t.w}. Even then, more than two weeks of outgoings are covered.`;
  const wann = a === z ? `In week ${a} there is a shortfall.` : z === a + 1 ? `In weeks ${a} and ${z} there is a shortfall.` : z - a + 1 > minus.length ? `From week ${a} there is a shortfall more than once.` : z === N ? `From week ${a} there is a shortfall.` : `From week ${a} to week ${z} there is a shortfall.`;
  return `${wann} ${a === 1 ? "That belongs on the table today." : "Anyone who sees that today still has time to act."}`;
}
export default function Cockpit() {
  const [k, setK] = useState(140000); const [ein, setEin] = useState(48000); const [aus, setAus] = useState(45000); const [vz, setVz] = useState(2); const [g, setG] = useState(90000); const [w, setW] = useState(6);
  const [teilen, setTeilen] = useState(false); const [frueh, setFrueh] = useState(false); const [zeig, setZeig] = useState<number | null>(null);
  const alt = verlauf(k, ein, aus, vz, g, w, 1); const geaendert = teilen || frueh; const jetzt = geaendert ? verlauf(k, ein, aus, frueh ? Math.max(0, vz - 1) : vz, g, w, teilen ? 3 : 1) : alt;
  const t = tief(jetzt), ta = tief(alt); const alle = [...alt, ...jetzt, k, 0]; const max = Math.max(...alle), min = Math.min(...alle); const spanne = max - min || 1; const H = 300, B = 780;
  const y = (n: number) => 14 + ((max - n) / spanne) * (H - 28); const x = (i: number) => (i / N) * B; const pfad = (v: number[]) => [k, ...v].map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join("");
  const null0 = y(0); const spaet = teilen ? [w, w + 4, w + 8].filter((q) => q > N).length : 0; const punkt = zeig ?? t.w;
  return (
    <Werk klasse="breit faw" links={<>
      <Regler label="Bank balance today" wert={k} min={0} max={600000} schritt={5000} format={euro} onChange={setK} />
      <Regler label="Income per week" wert={ein} min={2000} max={250000} schritt={1000} format={euro} onChange={setEin} />
      <Regler label="Outgoings per week" wert={aus} min={2000} max={250000} schritt={1000} format={euro} onChange={setAus} />
      <Regler label="Weeks until the first payment arrives" wert={vz} min={0} max={6} format={(n) => zahl(n)} onChange={setVz} hilfe="For this long customers are not yet paying, while your costs keep running." />
      <Regler label="One large invoice" wert={g} min={0} max={500000} schritt={5000} format={euro} onChange={setG} />
      <Regler label="Due in week" wert={w} min={1} max={N} format={(n) => zahl(n)} onChange={setW} />
    </>} rechts={<>
      <Ergebnis label="Lowest bank balance in thirteen weeks" zeile={lage(jetzt, aus)}><i className={`faw-tief ${t.m < 0 ? "rot" : ""}`}><Lauf wert={t.m} format={geld} /></i></Ergebnis>
      <figure className="faw-bild" onMouseLeave={() => setZeig(null)}>
        <svg viewBox={`0 0 ${B} ${H}`} role="img" aria-label={`Bank balance over time. Lowest balance ${geld(t.m)} in week ${t.w}.`} preserveAspectRatio="none">
          <defs><clipPath id="faw-o"><rect x="0" y="0" width={B} height={Math.max(0, null0)} /></clipPath><clipPath id="faw-u"><rect x="0" y={null0} width={B} height={Math.max(0, H - null0)} /></clipPath></defs>
          <path className="flaeche" clipPath="url(#faw-o)" d={`${pfad(jetzt)}V${null0}H0Z`} /><path className="flaeche minus" clipPath="url(#faw-u)" d={`${pfad(jetzt)}V${null0}H0Z`} />
          <line className="null" x1="0" x2={B} y1={null0} y2={null0} />
          {geaendert && <path className="vorher" d={pfad(alt)} />}<path className="linie" d={pfad(jetzt)} /><line className="zeiger" x1={x(punkt)} x2={x(punkt)} y1="0" y2={H} />
        </svg>
        <span className={`faw-punkt ${jetzt[punkt - 1] < 0 ? "rot" : ""}`} style={{ "--x": `${(punkt / N) * 100}%`, "--y": `${(y(jetzt[punkt - 1]) / H) * 100}%` } as CSSProperties} aria-hidden="true" />
        <div className="faw-wochen" role="group" aria-label="View a week">{jetzt.map((n, i) => <button type="button" key={i} className={`${i + 1 === punkt ? "an" : ""} ${n < 0 ? "rot" : ""}`} aria-label={`Week ${i + 1}: ${geld(n)}`} onMouseEnter={() => setZeig(i + 1)} onFocus={() => setZeig(i + 1)} onClick={() => setZeig(i + 1)}>{i + 1}</button>)}</div>
        <figcaption><b>Week {punkt}</b><span>{geld(jetzt[punkt - 1])}</span>{geaendert && <em>before {geld(alt[punkt - 1])}</em>}</figcaption>
      </figure>
      <div className="faw-griffe"><p>What can be changed</p><Haken label="Large invoice in three parts" zeile="A third each, four weeks apart" an={teilen} onChange={setTeilen} /><Haken label="Customers pay one week sooner" zeile="Shorter payment terms, earlier reminder" an={frueh} onChange={setFrueh} /></div>
      <Zeilen z={[["Bank balance at the end of week thirteen", geld(jetzt[N - 1])], ...(geaendert ? ([["Lowest balance, before", `${geld(ta.m)} in week ${ta.w}`], ["Headroom gained", euro(t.m - ta.m)]] as [string, string][]) : []), ...(spaet ? ([["Still outstanding after week thirteen", euro((g / 3) * spaet)]] as [string, string][]) : [])]} />
    </>} />
  );
}
