// Kosten-Check: fünf Kostenblöcke als Leitungen mit Namensschild. Breite = Jahresbetrag, blaue Leitung = zuerst ansehen (Betrag × Abstand zum letzten Vergleich).
import { useState } from "react";
import { Lauf, Regler, Wahl, Werk, euro, zahl } from "./teile";
import "./kosten-check.css";

const BLOCK = [
  { n: "Energie", start: 42000, max: 200000, f: "Zuerst lesen wir die letzte Jahresabrechnung und suchen das Ende der Laufzeit." },
  { n: "Telefon und Internet", start: 6000, max: 60000, f: "Zuerst rufen wir jeden Anschluss einmal an und notieren, wer abhebt." },
  { n: "Versicherungen", start: 18000, max: 120000, f: "Zuerst legen wir alle Policen nebeneinander und sehen, welches Risiko zweimal vorkommt." },
  { n: "Zahlungsgebühren", start: 9000, max: 100000, f: "Zuerst teilen wir die Gebühren durch den Kartenumsatz und vergleichen das mit Ihrem Vertrag." },
  { n: "Software und Wartung", start: 12000, max: 100000, f: "Zuerst gleichen wir die Zugänge mit der Liste Ihrer heutigen Mitarbeiter ab." },
];
/** w = Gewicht in der Reihenfolge, t = Antwort am Knopf, g = Grund in der Rangliste */
const ALTER = [{ w: 1, t: "unter einem Jahr", g: "vor Kurzem verglichen" }, { w: 2, t: "ein bis drei Jahre", g: "vor ein bis drei Jahren verglichen" }, { w: 3, t: "länger oder nie", g: "lange nicht verglichen" }];
const betrag = (i: number, n: number) => (n >= BLOCK[i].max ? `über ${euro(BLOCK[i].max)}` : euro(n));

export default function KostenCheck() {
  const [k, setK] = useState(BLOCK.map((b) => b.start)); const [alter, setAlter] = useState([2, 3, 3, 2, 1]); const [auf, setAuf] = useState(0); const [ann, setAnn] = useState(6);
  const summe = k.reduce((a, b) => a + b, 0); const rang = BLOCK.map((_, i) => i).sort((a, b) => k[b] * alter[b] - k[a] * alter[a] || a - b); const erst = rang[0];
  const setze = <T,>(l: T[], i: number, v: T) => l.map((x, j) => (j === i ? v : x));
  // Leitungen: links gestapelt mit Platz für die Schilder, rechts zu einem Rohr zusammengeführt
  const H = 384, RAND = 14, br = k.map((x) => (summe ? Math.max(1.5, (x / summe) * 160) : 1.5)); const gesamt = br.reduce((a, b) => a + b, 0); let l = RAND, r = H / 2 - gesamt / 2;
  const rohre = br.map((b) => { const y1 = l + b / 2, y2 = r + b / 2; l += b + (H - 2 * RAND - gesamt) / 4; r += b; return { b, y1, y2 }; });
  const art = (i: number) => `${i === erst ? "erst" : ""} ${auf === i ? "hier" : ""} ${k[i] ? "" : "leer"}`;
  return (
    <Werk klasse="breit kc-werk" links={
      <div className="kc-bloecke">{BLOCK.map((b, i) => (
        <div key={b.n} role="group" aria-label={b.n} className={`kc-block ${auf === i ? "hier" : ""}`} onPointerEnter={() => setAuf(i)} onFocusCapture={() => setAuf(i)}>
          <Regler label={b.n} wert={k[i]} min={0} max={b.max} schritt={b.max >= 100000 ? 1000 : 500} format={(n) => betrag(i, n)} onChange={(v) => setK(setze(k, i, v))} />
          <Wahl label="Wie lange ist der letzte Vergleich her?" optionen={ALTER} wert={alter[i]} onChange={(w) => setAlter(setze(alter, i, w))} />
        </div>))}</div>
    } rechts={<>
      <div className="kc-bild">
        <svg className="kc-rohre" viewBox={`0 0 640 ${H}`} role="img" aria-label={`Fünf Kostenblöcke, zusammen ${euro(summe)} im Jahr. Zuerst ansehen: ${BLOCK[erst].n}.`}>
          {rohre.map((q, i) => { const d = `M0 ${q.y1.toFixed(1)}H250C420 ${q.y1.toFixed(1)} 420 ${q.y2.toFixed(1)} 550 ${q.y2.toFixed(1)}H640`; return <g key={BLOCK[i].n} className={art(i)}><path className="rohr" d={d} strokeWidth={q.b} /><path className="fluss" d={d} strokeWidth={Math.max(1, Math.min(2.4, q.b / 4))} /></g>; })}
        </svg>
        {rohre.map((q, i) => <span key={BLOCK[i].n} className={`kc-schild ${art(i)}`} style={{ top: `${((q.y1 / H) * 100).toFixed(2)}%` }} aria-hidden="true">{BLOCK[i].n}<b>{betrag(i, k[i])}</b></span>)}
      </div>
      <div className="kc-summe"><span>Laufende Kosten im Jahr</span><b><Lauf wert={summe} /></b></div>
      <div className="kc-folge"><p>In dieser Reihenfolge würden wir hinsehen</p>
        <ol className="kc-rang">{rang.map((i, p) => <li key={BLOCK[i].n} className={p === 0 ? "erst" : ""}><i>{p + 1}</i><span><b>{BLOCK[i].n}</b><small>{ALTER.find((a) => a.w === alter[i])?.g}</small></span><em>{summe ? zahl((k[i] / summe) * 100) : 0}{"\u00a0"}%<small> der Kosten</small></em></li>)}</ol>
      </div>
      <p className="kc-frage" key={erst}>{BLOCK[erst].f}</p>
      <div className="wz-hinweis kc-ann"><Regler label="Ihre Annahme: So viel niedriger wären neue Angebote" wert={ann} min={0} max={20} format={(n) => `${n} %`} onChange={setAnn} /><p>Träfe das zu, wären es <b><Lauf wert={(summe * ann) / 100} /></b> weniger im Jahr. Ob es zutrifft, zeigt erst der Vergleich.</p></div>
    </>} />
  );
}
