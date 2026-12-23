// Nachfolge: bereinigtes Ergebnis × angenommene Faktor-Spanne − Schulden. Fünf Punkte verschieben die Spanne, jeder zeigt seinen Betrag.
import { useState, type CSSProperties } from "react";
import { Lauf, Regler, euro } from "./teile";
import "../nachfolge.css";

const PUNKTE = [
  { t: "The business runs for four weeks without me", nein: "Bring a second person into the costing and along to the most important customers." },
  { t: "No customer brings more than a quarter of turnover", nein: "Tie in the largest customer by contract and build up two smaller ones." },
  { t: "Part of the work comes back every year", nein: "Agree maintenance, framework contracts or fixed purchase volumes." },
  { t: "Three sets of annual accounts are complete and tidy", nein: "Take private items out of the books and mark one-offs." },
  { t: "The key people want to stay", nein: "Talk to them before a buyer does." },
];
const BASIS = 2.5, STUFE = 0.4, SPANNE = 0.5; // Annahmen, stehen auch im Hinweis unter dem Werkzeug
const rund = (n: number) => Math.round(n / 5000) * 5000;
const f1 = (n: number) => n.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function Wertspanne() {
  const [gewinn, setGewinn] = useState(140000); const [eigen, setEigen] = useState(50000); const [markt, setMarkt] = useState(90000); const [schuld, setSchuld] = useState(60000); const [an, setAn] = useState([false, true, true, true, false]);
  const bereinigt = gewinn + eigen - markt; const m = BASIS + STUFE * an.filter(Boolean).length; const u = m - SPANNE, o = m + SPANNE; const traegt = bereinigt > 0;
  const von = Math.max(0, rund(bereinigt * u - schuld)), bis = Math.max(0, rund(bereinigt * o - schuld)); const max = Math.max(1, rund(Math.max(0, bereinigt) * (BASIS + STUFE * 5 + SPANNE) - schuld));
  const p = (n: number) => `${Math.min(100, (n / max) * 100)}%`; const jeder = rund(Math.max(0, bereinigt) * STUFE);
  return (
    <div className="nf">
      <div className="nf-oben" aria-live="polite">
        <p className="nf-l">Value range on these assumptions</p>
        {traegt && bis > 0 ? <p className="nf-wert"><span><Lauf wert={von} format={euro} /></span><i>to</i><span><Lauf wert={bis} format={euro} /></span></p> : <p className="nf-leer">{traegt ? "The debts eat up the value. A conversation is worthwhile all the same." : "After a market-rate salary no earnings remain. The value then lies in customers, machines and people."}</p>}
        {traegt && bis > 0 && <div className="nf-skala" aria-hidden="true" style={{ "--von": p(von), "--bis": p(bis) } as CSSProperties}><b /><span>€0</span><span>{euro(max)}</span></div>}
        <p className="nf-weg">{bereinigt < 0 ? `−${euro(-bereinigt)}` : euro(bereinigt)} adjusted earnings, times {f1(u)} to {f1(o)}, less {euro(schuld)} bank debt</p>
      </div>
      <div className="nf-unten">
        <div className="nf-zahlen">
          <h3>Four figures about your business</h3>
          <Regler label="Profit before tax per year" wert={gewinn} min={0} max={800000} schritt={10000} format={euro} onChange={setGewinn} hilfe="Average of the last three years" />
          <Regler label="Your own salary from the business" wert={eigen} min={0} max={250000} schritt={5000} format={euro} onChange={setEigen} hilfe="For sole traders: zero if you only take drawings" />
          <Regler label="Bank debt of the business" wert={schuld} min={0} max={1000000} schritt={10000} format={euro} onChange={setSchuld} />
          <Regler label="Salary for an outside managing director" wert={markt} min={50000} max={200000} schritt={5000} format={euro} onChange={setMarkt} hilfe="Assumption. This is what a buyer would have to pay for your work." />
        </div>
        <div className="nf-punkte">
          <h3>Five points that move the value</h3>
          <ul>{PUNKTE.map((x, i) => <li key={x.t} className={an[i] ? "ja" : ""}><button type="button" role="checkbox" aria-checked={an[i]} onClick={() => setAn(an.map((y, j) => (j === i ? !y : y)))}><i aria-hidden="true" /><b>{x.t}</b><em>{jeder ? `${an[i] ? "included" : "still open"}: ${euro(jeder)}` : an[i] ? "met" : "still open"}</em></button>{!an[i] && <p>{x.nein}</p>}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}
