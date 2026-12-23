// Nachfolge: bereinigtes Ergebnis × angenommene Faktor-Spanne − Schulden. Fünf Punkte verschieben die Spanne, jeder zeigt seinen Betrag.
import { useState, type CSSProperties } from "react";
import { Lauf, Regler, euro } from "./teile";
import "./nachfolge.css";

const PUNKTE = [
  { t: "Der Betrieb läuft vier Wochen ohne mich", nein: "Eine zweite Person in die Kalkulation und zu den wichtigsten Kunden mitnehmen." },
  { t: "Kein Kunde bringt mehr als ein Viertel des Umsatzes", nein: "Den größten Kunden vertraglich binden und zwei kleinere ausbauen." },
  { t: "Ein Teil der Aufträge kommt jedes Jahr wieder", nein: "Wartung, Rahmenverträge oder feste Abnahmen vereinbaren." },
  { t: "Drei Jahresabschlüsse liegen geordnet vor", nein: "Privates aus den Büchern nehmen und Einmaliges kennzeichnen." },
  { t: "Die Schlüsselpersonen möchten bleiben", nein: "Mit ihnen sprechen, bevor es ein Käufer tut." },
];
const BASIS = 2.5, STUFE = 0.4, SPANNE = 0.5; // Annahmen, stehen auch im Hinweis unter dem Werkzeug
const rund = (n: number) => Math.round(n / 5000) * 5000;
const f1 = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function Wertspanne() {
  const [gewinn, setGewinn] = useState(140000); const [eigen, setEigen] = useState(50000); const [markt, setMarkt] = useState(90000); const [schuld, setSchuld] = useState(60000); const [an, setAn] = useState([false, true, true, true, false]);
  const bereinigt = gewinn + eigen - markt; const m = BASIS + STUFE * an.filter(Boolean).length; const u = m - SPANNE, o = m + SPANNE; const traegt = bereinigt > 0;
  const von = Math.max(0, rund(bereinigt * u - schuld)), bis = Math.max(0, rund(bereinigt * o - schuld)); const max = Math.max(1, rund(Math.max(0, bereinigt) * (BASIS + STUFE * 5 + SPANNE) - schuld));
  const p = (n: number) => `${Math.min(100, (n / max) * 100)}%`; const jeder = rund(Math.max(0, bereinigt) * STUFE);
  return (
    <div className="nf">
      <div className="nf-oben" aria-live="polite">
        <p className="nf-l">Wertspanne nach diesen Annahmen</p>
        {traegt && bis > 0 ? <p className="nf-wert"><span><Lauf wert={von} /></span><i>bis</i><span><Lauf wert={bis} /></span></p> : <p className="nf-leer">{traegt ? "Die Schulden zehren den Wert auf. Ein Gespräch lohnt sich trotzdem." : "Nach einem marktüblichen Gehalt bleibt kein Ergebnis. Der Wert liegt dann in Kunden, Maschinen und Menschen."}</p>}
        {traegt && bis > 0 && <div className="nf-skala" aria-hidden="true" style={{ "--von": p(von), "--bis": p(bis) } as CSSProperties}><b /><span>0 €</span><span>{euro(max)}</span></div>}
        <p className="nf-weg">{euro(bereinigt).replace("-", "−")} bereinigtes Ergebnis, mal {f1(u)} bis {f1(o)}, abzüglich {euro(schuld)} Bankschulden</p>
      </div>
      <div className="nf-unten">
        <div className="nf-zahlen">
          <h3>Vier Zahlen zu Ihrem Betrieb</h3>
          <Regler label="Gewinn vor Steuern im Jahr" wert={gewinn} min={0} max={800000} schritt={10000} format={euro} onChange={setGewinn} hilfe="Mittel aus den letzten drei Jahren" />
          <Regler label="Ihr eigenes Gehalt aus dem Betrieb" wert={eigen} min={0} max={250000} schritt={5000} format={euro} onChange={setEigen} hilfe="Bei Einzelunternehmen: null, wenn Sie nur entnehmen" />
          <Regler label="Bankschulden des Betriebs" wert={schuld} min={0} max={1000000} schritt={10000} format={euro} onChange={setSchuld} />
          <Regler label="Gehalt für eine fremde Geschäftsführung" wert={markt} min={50000} max={200000} schritt={5000} format={euro} onChange={setMarkt} hilfe="Annahme. So viel müsste ein Käufer für Ihre Arbeit bezahlen." />
        </div>
        <div className="nf-punkte">
          <h3>Fünf Punkte, die den Wert bewegen</h3>
          <ul>{PUNKTE.map((x, i) => <li key={x.t} className={an[i] ? "ja" : ""}><button type="button" role="checkbox" aria-checked={an[i]} onClick={() => setAn(an.map((y, j) => (j === i ? !y : y)))}><i aria-hidden="true" /><b>{x.t}</b><em>{jeder ? `${an[i] ? "enthalten" : "noch offen"}: ${euro(jeder)}` : an[i] ? "erfüllt" : "noch offen"}</em></button>{!an[i] && <p>{x.nein}</p>}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}
