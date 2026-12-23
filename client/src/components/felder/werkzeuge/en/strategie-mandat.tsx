// Zwölf-Wochen-Plan: Stundenbedarf je Vorhaben wird der Reihe nach auf die Wochen verteilt; höchstens zwei Vorhaben laufen gleichzeitig.
import { useMemo, useState, type CSSProperties } from "react";
import { Regler, Wahl } from "./teile";
import "../strategie-mandat.css";

interface Vorhaben { id: string; n: string; h: [number, number, number]; e: [string, string, string] }
const V: Vorhaben[] = [
  { id: "ziel", n: "Shorten payment terms", h: [6, 10, 8], e: ["Sort open items", "Agree new terms", "Introduce a reminder run"] },
  { id: "kalk", n: "Recalculate what you charge", h: [12, 10, 8], e: ["Recalculate twenty jobs", "Set up the costing", "Brief the sales team"] },
  { id: "fuehrung", n: "Second management level", h: [10, 20, 16], e: ["Tasks and authority", "Talks and induction", "Handover in daily work"] },
  { id: "sortiment", n: "Cut the product range", h: [10, 14, 12], e: ["Margin per item", "Drop list and sell-off", "Reorganise the warehouse"] },
  { id: "markt", n: "Prepare a new market", h: [16, 20, 14], e: ["Customers and competitors", "Costs and legal form", "Paper for decision"] },
  { id: "bank", n: "Prepare a bank meeting", h: [10, 12, 6], e: ["Figures and plans", "Forecast for three years", "File and meeting date"] },
  { id: "ablauf", n: "Streamline one process", h: [8, 18, 10], e: ["Follow one job through", "Trial the new process", "Write it down, train people"] },
  { id: "nachfolge", n: "Arrange your succession", h: [8, 14, 12], e: ["Clarify the family’s wishes", "Gather the documents", "Set the timetable"] },
];
const TEMPO = { mitte: 2, eins: 1 } as const;
interface Stueck { v: Vorhaben; e: number; von: number; bis: number }
/** Verteilt die Stunden je Woche gleichmäßig auf die laufenden Vorhaben. Gibt Anfang und Ende jeder Etappe in Wochen zurück (auch über zwölf hinaus). */
function plane(wahl: Vorhaben[], je: number, zugleich: number) {
  const rest = wahl.map((v) => [...v.h]); const aus: Stueck[] = []; const beginn = wahl.map(() => [-1, -1, -1]); let woche = 0;
  while (rest.some((r) => r.some((x) => x > 0)) && woche < 60) {
    let vorrat = je; let t = 0;
    while (vorrat > 0.001) {
      const laufend = rest.map((r, i) => i).filter((i) => rest[i].some((x) => x > 0)).slice(0, zugleich); if (!laufend.length) break;
      const etappe = laufend.map((i) => rest[i].findIndex((x) => x > 0)); const anteil = Math.min(vorrat / laufend.length, ...laufend.map((i, k) => rest[i][etappe[k]]));
      laufend.forEach((i, k) => { const e = etappe[k]; if (beginn[i][e] < 0) beginn[i][e] = woche + t / je; rest[i][e] -= anteil; if (rest[i][e] <= 0.001) { rest[i][e] = 0; aus.push({ v: wahl[i], e, von: beginn[i][e], bis: woche + (t + anteil * laufend.length) / je }); } });
      vorrat -= anteil * laufend.length; t += anteil * laufend.length;
    }
    woche++;
  }
  return aus;
}
export default function ZwoelfWochen() {
  const [ids, setIds] = useState<string[]>(["ziel", "fuehrung", "sortiment"]); const [je, setJe] = useState(9); const [tempo, setTempo] = useState<keyof typeof TEMPO>("mitte");
  const wahl = ids.map((i) => V.find((v) => v.id === i)!); const summe = wahl.reduce((s, v) => s + v.h.reduce((a, b) => a + b, 0), 0); const frei = je * 12; const fehlt = summe - frei; const noetig = Math.ceil(summe / 12);
  const st = useMemo(() => plane(ids.map((i) => V.find((v) => v.id === i)!), je, TEMPO[tempo]), [ids, je, tempo]); const ende = Math.max(0, ...st.map((x) => x.bis));
  const um = (id: string) => setIds(ids.includes(id) ? ids.filter((x) => x !== id) : ids.length < 3 ? [...ids, id] : ids);
  return (
    <div className="st">
      <div className="st-wahl"><p id="st-frage">What would you like to move forward? <span>{ids.length} of 3 chosen</span></p><div role="group" aria-labelledby="st-frage">{V.map((v) => { const an = ids.includes(v.id); return <button type="button" key={v.id} aria-pressed={an} disabled={!an && ids.length === 3} onClick={() => um(v.id)}><b>{v.n}</b><small>{v.h.reduce((a, b) => a + b, 0)} hours</small></button>; })}</div></div>
      <div className="st-ein"><Regler label="Hours a week, you and your team" wert={je} min={2} max={20} format={(n) => `${n} hrs`} onChange={setJe} /><Wahl label="How would you like to proceed?" wert={tempo} onChange={setTempo} optionen={[{ w: "mitte", t: "Two tracks", z: "Two projects run side by side" }, { w: "eins", t: "One after the other", z: "A first result sooner" }]} /></div>
      <div className="st-plan">
        <div className="st-kopf" aria-live="polite">{!ids.length ? <b>Choose a first project.</b> : fehlt > 0 ? <><b>Too much for twelve weeks.</b><span>You are {fehlt} hours short. With {noetig} hours a week it would fit, or you move one project to the next quarter.</span></> : <><b>That fits.</b><span>{summe} of {frei} hours are planned, finished in week {Math.min(12, Math.ceil(ende - 0.01))}. {frei - summe >= je * 2 ? "There is room left for whatever gets in the way." : "There is not much room left; one large job would push the plan back."}</span></>}</div>
        <div className="st-raster">
          <div className="st-wochen" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <span key={i} className={i % 2 ? "g" : ""}>{i + 1}</span>)}</div>
          {wahl.map((v) => <div className="st-spur" key={v.id}><p>{v.n}</p><div>{st.filter((x) => x.v.id === v.id && x.von < 12).map((x) => <i key={x.e} className={`e${x.e} ${x.bis > 12 ? "ab" : ""}`} style={{ "--v": x.von, "--b": Math.min(12, x.bis) - x.von } as CSSProperties} title={x.v.e[x.e]}><span>{x.v.e[x.e]}</span></i>)}</div><ol>{v.e.map((e, k) => { const x = st.find((y) => y.v.id === v.id && y.e === k)!; const a = Math.floor(x.von + 0.01) + 1, b = Math.max(a, Math.ceil(x.bis - 0.01)); return <li key={e} className={b > 12 ? "ab" : ""}><span>{e}</span><em>{b > 12 ? "after week twelve" : a === b ? `Week ${a}` : `Weeks ${a} to ${b}`}</em></li>; })}</ol></div>)}
          <div className="st-termine"><p>Sessions</p><div aria-label="Sessions in weeks 2, 4, 6, 8, 10 and 12">{[2, 4, 6, 8, 10, 12].map((w) => <u key={w} style={{ "--v": w } as CSSProperties} />)}</div></div>
        </div>
      </div>
    </div>
  );
}
