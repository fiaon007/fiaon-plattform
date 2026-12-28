import { useState } from "react";
import "../standortbestimmung.css";

const B: { name: string; frage: string; antworten: [string, string, string, string]; hinweis: string }[] = [
  { name: "Liquidity", frage: "How long would your company manage without new income?", antworten: ["A few weeks", "Two to three months", "About half a year", "Longer than half a year"], hinweis: "We look at where money is tied up: unpaid invoices, stock, advance payments." },
  { name: "Earnings", frage: "Do you know which jobs you make money on?", antworten: ["Only at year end", "Roughly", "By line of business", "By job, as we go"], hinweis: "We establish which jobs earn you money and which do not." },
  { name: "Customers", frage: "What happens if your largest customer leaves?", antworten: ["Things become very tight", "A hard year", "We would feel it", "We would make up for it"], hinweis: "We establish how dependent the business is on a few customers." },
  { name: "Offering", frage: "Why do customers choose you?", antworten: ["Mainly because of cost", "Out of habit", "Because of the quality", "Because nobody else offers anything like it"], hinweis: "We establish with you why your most important customers come to you." },
  { name: "Leadership", frage: "How does the business run if you are away for four weeks?", antworten: ["It stops", "It waits for me", "With questions coming back to me", "As always"], hinweis: "We establish which knowledge sits with you alone." },
  { name: "Processes", frage: "How often is the same detail typed in by hand?", antworten: ["All the time", "Several times a day", "Occasionally", "Hardly ever"], hinweis: "We go through one job with you, from the enquiry to the invoice." },
  { name: "Contracts", frage: "Can you find every important contract with its deadline?", antworten: ["Probably not", "After some searching", "Most of them", "All of them, with a reminder"], hinweis: "We read your most important contracts and note the deadlines." },
  { name: "Outlook", frage: "Who will run the company in ten years?", antworten: ["I have not thought about it", "That is open", "There is an idea", "That is settled"], hinweis: "We talk about what you yourself want." },
];
const punkt = (i: number, r: number) => { const w = (i / 8) * Math.PI * 2 - Math.PI / 2; return [200 + Math.cos(w) * r, 200 + Math.sin(w) * r]; };

export default function Selbsttest() {
  const [a, setA] = useState<(number | null)[]>(Array(8).fill(null)); const [i, setI] = useState(0);
  const n = a.filter((x) => x !== null).length; const fertig = n === 8;
  const flaeche = a.map((x, k) => punkt(k, x === null ? 22 : 50 + x * 40).map((z) => z.toFixed(1)).join(",")).join(" ");
  const gesetzt = a.map((x, k) => [x, k] as [number | null, number]).filter((x): x is [number, number] => x[0] !== null).sort((x, y) => x[0] - y[0]);
  const gleich = fertig && gesetzt[0][0] === gesetzt[7][0];
  const waehlen = (v: number) => { const b = [...a]; b[i] = v; setA(b); const naechste = b.findIndex((x) => x === null); if (naechste >= 0) setTimeout(() => setI(naechste), 320); };
  return (
    <div className="so">
      <div className="so-frage">
        {fertig ? (
          <div className="so-ende" key="ende"><p className="so-nr">Your profile</p><h3>{gleich ? "All eight areas are level." : `Strongest: ${B[gesetzt[7][1]].name}. Look first at: ${B[gesetzt[0][1]].name}.`}</h3><p>{gleich ? "Then we begin with liquidity. " : ""}{B[gesetzt[0][1]].hinweis}</p><p>In second place: {B[gesetzt[1][1]].name}. {B[gesetzt[1][1]].hinweis}</p><button type="button" className="so-neu" onClick={() => { setA(Array(8).fill(null)); setI(0); }}>Start again</button></div>
        ) : (
          <div key={i} className="so-karte"><p className="so-nr">{B[i].name}</p><h3>{B[i].frage}</h3><div role="group" aria-label={B[i].frage}>{B[i].antworten.map((t, v) => <button type="button" key={t} aria-pressed={a[i] === v} onClick={() => waehlen(v)}>{t}</button>)}</div></div>
        )}
        <div className="so-stand" role="group" aria-label="Areas">{B.map((b, k) => <button type="button" key={b.name} aria-label={`${b.name}${a[k] === null ? "" : ", answered"}`} aria-current={k === i && !fertig} className={a[k] === null ? "" : "ja"} onClick={() => { if (fertig) { const c = [...a]; c[k] = null; setA(c); } setI(k); }} />)}</div>
      </div>
      <div className="so-profil" aria-live="polite">
        <svg viewBox="-84 -10 568 420" role="img" aria-label={gesetzt.length ? `Profile: ${gesetzt.map(([v, k]) => `${B[k].name} ${v + 1} out of 4`).join(", ")}` : "Profile, still empty"}>
          {[50, 90, 130, 170].map((r) => <polygon key={r} className="netzring" points={B.map((_, k) => punkt(k, r).map((z) => z.toFixed(1)).join(",")).join(" ")} />)}
          {B.map((b, k) => { const [x, y] = punkt(k, 170), [tx, ty] = punkt(k, 190); return <g key={b.name}><line x1="200" y1="200" x2={x} y2={y} className="achse" /><text x={tx} y={ty + 5} textAnchor={tx > 215 ? "start" : tx < 185 ? "end" : "middle"} className={a[k] === null ? "" : "ja"}>{b.name}</text></g>; })}
          <polygon className="flaeche" points={flaeche} style={{ opacity: n ? 1 : 0 }} />
          {a.map((x, k) => { if (x === null) return null; const [px, py] = punkt(k, 50 + x * 40); return <circle key={k} cx={px} cy={py} r="6" className={`p${x}`} />; })}
        </svg>
        <p>{fertig ? "This is how you see your company today. In the business review we set your figures beside it." : n ? `${n} of 8 areas answered` : "Your profile begins with the first answer."}</p>
      </div>
    </div>
  );
}
