import { useState } from "react";
import { Pfeil, useWelt } from "../../welt";
import "../erstgespraech.css";

type A = { t: string; wer: string; punkte: [number, string][]; mit: string[]; frage: string };
const L: A[] = [
  { t: "Forming a US company", wer: "Justin Schwarzott or Florentine Lombardi", frage: "What should the company in the US do that your present business cannot?",
    punkte: [[4, "Your business and your plan for the US"], [9, "Customers, goods, travel, staff on site"], [9, "Delaware, Florida or Wyoming"], [5, "Costs in the first year and after"], [3, "Next step"]], mit: ["Three possible names", "Your present legal form", "Your tax adviser’s name"] },
  { t: "Capital and business credit cards in the US", wer: "Justin Schwarzott", frage: "What is the capital meant to do, and how does it flow back?",
    punkte: [[5, "Your project and the amount"], [8, "Income, turnover, existing commitments"], [9, "What institutions in the US want to see"], [5, "Sequence and fee"], [3, "Next step"]], mit: ["The range you have in mind, in US dollars", "Annual income, roughly", "Current instalments per month"] },
  { t: "Entering a new market", wer: "Justin Schwarzott", frage: "Who in the new market has ever asked you for an invoice?",
    punkte: [[5, "Product and enquiries so far"], [9, "Customs, liability, insurance, staff"], [8, "Export, a partner or a company of your own"], [5, "What needs settling first"], [3, "Next step"]], mit: ["Turnover abroad, if any", "Two customers you would like to win", "Who in your business would have time for it"] },
  { t: "Preparing financing at home", wer: "Florentine Lombardi", frage: "What would your bank ask first?",
    punkte: [[5, "Project, amount, timing"], [9, "Annual accounts and the current year"], [8, "Grants, before the first contract is awarded"], [5, "Which file is needed"], [3, "Next step"]], mit: ["Latest annual accounts", "Quotation for the investment", "Date of the bank meeting"] },
  { t: "Succession, sale or acquisition", wer: "Justin Schwarzott", frage: "What should be exactly as it is today on the day after the handover?",
    punkte: [[6, "Your business and what you want"], [9, "Family, team, buyer, time frame"], [7, "Value and financing, in outline"], [5, "What has to be put in order first"], [3, "Next step"]], mit: ["Turnover and profit for the last three years", "Who already knows about it", "The year you have in mind"] },
  { t: "Checking a business partner", wer: "Florentine Lombardi", frage: "What about this transaction makes you hesitate?",
    punkte: [[5, "Who it is and what it is about"], [8, "What you already know, and from where"], [9, "Which sources are open"], [5, "A brief check or a thorough one"], [3, "Next step"]], mit: ["Full company name and country", "Draft of the contract", "Date by which you are expected to say yes"] },
  { t: "Establishing where my company stands", wer: "Florentine Lombardi", frage: "Which worry do you take home with you in the evening?",
    punkte: [[6, "How the business runs today"], [9, "Cash, customers, leadership, contracts"], [7, "What is connected and what is not"], [5, "Business review or a single project"], [3, "Next step"]], mit: ["Latest annual accounts", "Number of employees", "Three things that keep being left undone"] },
];
export default function Tagesordnung() {
  const [i, setI] = useState(0); const [kopiert, setK] = useState(false); const w = useWelt(); const a = L[i]; let zeit = 0;
  const text = `Initial call: ${a.t}\n\n${a.punkte.map(([m, p]) => `${m} min  ${p}`).join("\n")}\n\nHave to hand:\n${a.mit.map((m) => `- ${m}`).join("\n")}\n\nQuestion in advance: ${a.frage}`;
  const kopieren = async () => { try { await navigator.clipboard.writeText(text); } catch { const f = document.createElement("textarea"); f.value = text; document.body.append(f); f.select(); document.execCommand("copy"); f.remove(); } setK(true); setTimeout(() => setK(false), 2400); };
  return (
    <div className="egw">
      <div className="egw-wahl" role="group" aria-label="Your subject">{L.map((x, k) => <button type="button" key={x.t} aria-pressed={k === i} onClick={() => { setI(k); setK(false); }}><b>{x.t}</b></button>)}</div>
      <div className="egw-karte" aria-live="polite">
        <div className="egw-kopf"><h3>Agenda</h3><span>Thirty minutes with {a.wer}</span></div>
        <ol key={i}>{a.punkte.map(([m, p], k) => { const von = zeit; zeit += m; return <li key={p} style={{ "--von": von / 30, "--m": m / 30, "--k": k } as React.CSSProperties}><span>{String(von).padStart(2, "0")}</span><b>{p}</b><i aria-hidden="true" /></li>; })}</ol>
        <div className="egw-unten"><div><h4>Have to hand</h4><ul>{a.mit.map((m) => <li key={m}>{m}</li>)}</ul></div><div><h4>A question we will ask you</h4><p>{a.frage}</p></div></div>
        <div className="egw-taten"><a href={w.gespraech} {...(w.extern ? { target: "_blank", rel: "noopener" } : {})}>Arrange a call on this<Pfeil /></a><button type="button" onClick={kopieren}>{kopiert ? "Copied" : "Copy agenda"}</button></div>
      </div>
    </div>
  );
}
