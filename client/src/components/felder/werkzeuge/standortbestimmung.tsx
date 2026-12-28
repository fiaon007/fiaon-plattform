import { useState } from "react";
import "./standortbestimmung.css";

const B: { name: string; frage: string; antworten: [string, string, string, string]; hinweis: string }[] = [
  { name: "Liquidität", frage: "Wie lange käme Ihr Unternehmen ohne neue Einnahmen aus?", antworten: ["Wenige Wochen", "Zwei bis drei Monate", "Etwa ein halbes Jahr", "Länger als ein halbes Jahr"], hinweis: "Wir sehen uns an, wo Geld gebunden ist: offene Rechnungen, Lager, Anzahlungen." },
  { name: "Ertrag", frage: "Wissen Sie, an welchem Auftrag Sie verdienen?", antworten: ["Erst am Jahresende", "Ungefähr", "Je Bereich", "Je Auftrag, laufend"], hinweis: "Wir klären, welche Aufträge Ihnen etwas bringen und welche nicht." },
  { name: "Kunden", frage: "Was geschieht, wenn Ihr größter Kunde kündigt?", antworten: ["Es wird sehr eng", "Ein schweres Jahr", "Wir würden es spüren", "Wir gleichen es aus"], hinweis: "Wir klären, wie abhängig der Betrieb von wenigen Kunden ist." },
  { name: "Angebot", frage: "Warum entscheiden sich Kunden für Sie?", antworten: ["Vor allem wegen der Kosten", "Aus Gewohnheit", "Wegen der Qualität", "Weil es kein zweites Angebot dieser Art gibt"], hinweis: "Wir klären mit Ihnen, warum Ihre wichtigsten Kunden zu Ihnen kommen." },
  { name: "Führung", frage: "Wie läuft der Betrieb, wenn Sie vier Wochen fehlen?", antworten: ["Er steht", "Er wartet auf mich", "Mit Rückfragen", "Wie immer"], hinweis: "Wir klären, welches Wissen nur bei Ihnen liegt." },
  { name: "Abläufe", frage: "Wie oft wird dieselbe Angabe von Hand eingetippt?", antworten: ["Ständig", "Mehrmals am Tag", "Gelegentlich", "Kaum"], hinweis: "Wir gehen mit Ihnen einen Auftrag durch, von der Anfrage bis zur Rechnung." },
  { name: "Verträge", frage: "Finden Sie jeden wichtigen Vertrag mit seiner Frist?", antworten: ["Eher nicht", "Mit Suchen", "Die meisten", "Alle, mit Erinnerung"], hinweis: "Wir lesen Ihre wichtigsten Verträge und notieren die Fristen." },
  { name: "Ausblick", frage: "Wer führt das Unternehmen in zehn Jahren?", antworten: ["Darüber habe ich nicht nachgedacht", "Das ist offen", "Es gibt eine Idee", "Das ist geregelt"], hinweis: "Wir sprechen darüber, was Sie selbst möchten." },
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
          <div className="so-ende" key="ende"><p className="so-nr">Ihr Profil</p><h3>{gleich ? "Alle acht Bereiche liegen gleichauf." : `Am stärksten: ${B[gesetzt[7][1]].name}. Zuerst ansehen: ${B[gesetzt[0][1]].name}.`}</h3><p>{gleich ? "Dann beginnen wir bei der Liquidität. " : ""}{B[gesetzt[0][1]].hinweis}</p><p>An zweiter Stelle: {B[gesetzt[1][1]].name}. {B[gesetzt[1][1]].hinweis}</p><button type="button" className="so-neu" onClick={() => { setA(Array(8).fill(null)); setI(0); }}>Noch einmal beginnen</button></div>
        ) : (
          <div key={i} className="so-karte"><p className="so-nr">{B[i].name}</p><h3>{B[i].frage}</h3><div role="group" aria-label={B[i].frage}>{B[i].antworten.map((t, v) => <button type="button" key={t} aria-pressed={a[i] === v} onClick={() => waehlen(v)}>{t}</button>)}</div></div>
        )}
        <div className="so-stand" role="group" aria-label="Bereiche">{B.map((b, k) => <button type="button" key={b.name} aria-label={`${b.name}${a[k] === null ? "" : ", beantwortet"}`} aria-current={k === i && !fertig} className={a[k] === null ? "" : "ja"} onClick={() => { if (fertig) { const c = [...a]; c[k] = null; setA(c); } setI(k); }} />)}</div>
      </div>
      <div className="so-profil" aria-live="polite">
        <svg viewBox="-60 -10 520 420" role="img" aria-label={gesetzt.length ? `Profil: ${gesetzt.map(([v, k]) => `${B[k].name} ${v + 1} von 4`).join(", ")}` : "Profil, noch leer"}>
          {[50, 90, 130, 170].map((r) => <polygon key={r} className="netzring" points={B.map((_, k) => punkt(k, r).map((z) => z.toFixed(1)).join(",")).join(" ")} />)}
          {B.map((b, k) => { const [x, y] = punkt(k, 170), [tx, ty] = punkt(k, 190); return <g key={b.name}><line x1="200" y1="200" x2={x} y2={y} className="achse" /><text x={tx} y={ty + 5} textAnchor={tx > 215 ? "start" : tx < 185 ? "end" : "middle"} className={a[k] === null ? "" : "ja"}>{b.name}</text></g>; })}
          <polygon className="flaeche" points={flaeche} style={{ opacity: n ? 1 : 0 }} />
          {a.map((x, k) => { if (x === null) return null; const [px, py] = punkt(k, 50 + x * 40); return <circle key={k} cx={px} cy={py} r="6" className={`p${x}`} />; })}
        </svg>
        <p>{fertig ? "So sehen Sie Ihr Unternehmen heute. In der Standortbestimmung legen wir Ihre Zahlen daneben." : n ? `${n} von 8 Bereichen beantwortet` : "Ihr Profil entsteht mit der ersten Antwort."}</p>
      </div>
    </div>
  );
}
