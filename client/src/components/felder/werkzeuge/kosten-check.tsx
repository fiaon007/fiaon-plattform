// Kosten-Check: fünf Kostenblöcke als Leitungen. Breite = Jahresbetrag, helle Leitung = zuerst ansehen (Betrag × Alter des letzten Vergleichs).
import { useState } from "react";
import { Lauf, Regler, Werk, euro, zahl } from "./teile";
import "./kosten-check.css";

const BLOCK = [
  { n: "Energie", start: 42000, max: 200000, f: "Zuerst lesen wir die letzte Jahresabrechnung und suchen das Ende der Laufzeit." },
  { n: "Telefon und Internet", start: 6000, max: 60000, f: "Zuerst rufen wir jeden Anschluss einmal an und notieren, wer abhebt." },
  { n: "Versicherungen", start: 18000, max: 120000, f: "Zuerst legen wir alle Policen nebeneinander und sehen, welches Risiko zweimal vorkommt." },
  { n: "Zahlungsgebühren", start: 9000, max: 100000, f: "Zuerst teilen wir die Gebühren durch den Kartenumsatz und vergleichen das mit Ihrem Vertrag." },
  { n: "Software und Wartung", start: 12000, max: 100000, f: "Zuerst gleichen wir die Zugänge mit der Liste Ihrer heutigen Mitarbeiter ab." },
];
const ALTER = [["dieses Jahr", 1], ["zwei bis drei Jahre", 2], ["länger oder nie", 3]] as const;

export default function KostenCheck() {
  const [k, setK] = useState(BLOCK.map((b) => b.start)); const [alter, setAlter] = useState([2, 3, 3, 2, 1]); const [auf, setAuf] = useState(0); const [ann, setAnn] = useState(6);
  const summe = k.reduce((a, b) => a + b, 0); const rang = BLOCK.map((_, i) => i).sort((a, b) => k[b] * alter[b] - k[a] * alter[a] || a - b); const erst = rang[0];
  const setze = <T,>(l: T[], i: number, v: T) => l.map((x, j) => (j === i ? v : x));
  // Leitungen: links gestapelt mit Abstand, rechts zu einem Rohr zusammengeführt
  const H = 220, br = k.map((x) => (summe ? Math.max(1.5, (x / summe) * H) : 1.5)); const gesamt = br.reduce((a, b) => a + b, 0); let l = 6, r = 200 - gesamt / 2;
  const rohre = br.map((b) => { const y1 = l + b / 2, y2 = r + b / 2; l += b + (400 - 12 - gesamt) / 4; r += b; return { b, y1, y2 }; });
  return (
    <Werk klasse="breit kc" links={
      <div className="kc-bloecke">{BLOCK.map((b, i) => (
        <div key={b.n} className={`kc-block ${auf === i ? "hier" : ""}`} onPointerEnter={() => setAuf(i)} onFocusCapture={() => setAuf(i)}>
          <Regler label={b.n} wert={k[i]} min={0} max={b.max} schritt={b.max >= 100000 ? 1000 : 500} format={(n) => (n >= b.max ? `über ${zahl(b.max)} €` : euro(n))} onChange={(v) => setK(setze(k, i, v))} />
          <div className="kc-alter" role="group" aria-label={`${b.n}: letzter Vergleich`}>{ALTER.map(([t, w]) => <button type="button" key={t} aria-pressed={alter[i] === w} onClick={() => setAlter(setze(alter, i, w))}>{t}</button>)}</div>
        </div>))}<p className="kc-legende">Unter jedem Regler: Wann haben Sie zuletzt verglichen?</p></div>
    } rechts={<>
      <svg className="kc-rohre" viewBox="0 0 640 400" role="img" aria-label={`Fünf Kostenblöcke, zusammen ${euro(summe)} im Jahr. Zuerst ansehen: ${BLOCK[erst].n}.`}>
        {rohre.map((q, i) => { const d = `M0 ${q.y1.toFixed(1)}H40C250 ${q.y1.toFixed(1)} 250 ${q.y2.toFixed(1)} 440 ${q.y2.toFixed(1)}H640`; const kl = `${i === erst ? "erst" : ""} ${auf === i ? "hier" : ""} ${k[i] ? "" : "leer"}`; return <g key={BLOCK[i].n} className={kl}><path className="rohr" d={d} strokeWidth={q.b} /><path className="fluss" d={d} strokeWidth={Math.max(1, Math.min(2.4, q.b / 4))} /></g>; })}
      </svg>
      <div className="kc-summe"><span>Laufende Kosten im Jahr</span><b><Lauf wert={summe} /></b></div>
      <ol className="kc-rang">{rang.map((i, p) => <li key={BLOCK[i].n} className={p === 0 ? "erst" : ""}><i>{p + 1}</i><span>{BLOCK[i].n}</span><em>{summe ? zahl((k[i] / summe) * 100) : 0} %<small> der Kosten</small></em></li>)}</ol>
      <p className="kc-frage" key={erst}>{BLOCK[erst].f}</p>
      <div className="wz-hinweis kc-ann"><Regler label="Ihre Annahme: So weit liegen heutige Konditionen unter Ihren" wert={ann} min={0} max={20} format={(n) => `${n} %`} onChange={setAnn} /><p>Träfe Ihre Annahme zu, wären das <b><Lauf wert={(summe * ann) / 100} /></b> im Jahr. Ob sie zutrifft, zeigen erst Ihre Verträge.</p></div>
    </>} />
  );
}
