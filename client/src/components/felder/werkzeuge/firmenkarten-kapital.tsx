import { useState, type CSSProperties } from "react";
import { Lauf, Wahl, dollar } from "./teile";
import { useWelt } from "../welt";
import "./firmenkarten-kapital.css";

// Der Verwendungsplan (E-635, 23.12.2026): Rahmen und Schwerpunkt wählen, die erste Seite der Mappe sehen. Ohne Honorar (Justin: „Keine Honorare“).
// Je fünf Schritte zwischen zwei Marken: So steht der Knopf bei 50, 100, 250, 500 Tausend und einer Million genau über der Zahl.
const STOPPS = [50, 60, 70, 80, 90, 100, 130, 160, 190, 220, 250, 300, 350, 400, 450, 500, 600, 700, 800, 900, 1000].map((x) => x * 1_000);
const POSTEN = [["Ware und Lager", "Angebote Ihrer Lieferanten"], ["Personal", "Stellenplan mit Gehältern"], ["Vertrieb", "Vertriebsplan für zwölf Monate"], ["Reserve", "Zahlungsplan mit dem schwächsten Monat"]] as const;
type Art = "ware" | "personal" | "vertrieb" | "gleich";
const ANTEIL: Record<Art, [number, number, number, number]> = { ware: [50, 20, 18, 12], personal: [18, 50, 20, 12], vertrieb: [20, 22, 46, 12], gleich: [30, 29, 29, 12] };
/** Teilt den Rahmen auf vier Posten; gerundet auf volle tausend, die Reserve nimmt den Rest. */
export function verwendung(usd: number, art: Art) { const a = ANTEIL[art]; const t = a.slice(0, 3).map((p) => Math.round((usd * p) / 100 / 1000) * 1000); return [...t, usd - t.reduce((x, y) => x + y, 0)]; }
export default function Rahmen() {
  const [i, setI] = useState(STOPPS.indexOf(250_000)); const [art, setArt] = useState<Art>("ware"); const usd = STOPPS[i]; const teile = verwendung(usd, art); const w = useWelt(); const mio = usd === 1_000_000;
  return (
    <div className="kr">
      <div className="kr-bild" aria-hidden="true">{POSTEN.map(([n], k) => <i key={n} style={{ "--g": ANTEIL[art][k] } as CSSProperties} className="an"><span>{n.split(" ")[0]}</span></i>)}</div>
      <div className="kr-mitte">
        <p className="kr-label" id="kr-l">Kapitalrahmen Ihrer Gesellschaft</p><p className="kr-gross"><Lauf wert={usd} format={dollar} /></p>
        <input type="range" min={0} max={STOPPS.length - 1} value={i} aria-labelledby="kr-l" aria-valuetext={dollar(usd)} onChange={(e) => setI(+e.target.value)} style={{ "--p": `${(i / (STOPPS.length - 1)) * 100}%` } as CSSProperties} />
        <div className="kr-marken">{[50_000, 100_000, 250_000, 500_000, 1_000_000].map((x, k) => <button type="button" key={x} style={{ "--x": k / 4 } as CSSProperties} aria-pressed={x === usd} onClick={() => setI(STOPPS.indexOf(x))}>{x === 1_000_000 ? "1 Mio." : x.toLocaleString("de-DE")}</button>)}</div>
        <p className="kr-zusatz" key={String(mio)}>{mio ? "Bei diesem Rahmen begleiten wir Sie persönlich in Miami." : "Sie wählen den Rahmen selbst, als Ziel Ihres Mandats."}</p>
        <div className="kr-wofuer"><Wahl label="Wofür vor allem?" wert={art} onChange={setArt} optionen={[{ w: "ware", t: "Ware" }, { w: "personal", t: "Personal" }, { w: "vertrieb", t: "Vertrieb" }, { w: "gleich", t: "Ausgewogen" }]} /></div>
      </div>
      <div className="kr-rechts" aria-live="polite">
        <p>Verwendung</p><b>Seite eins Ihrer Mappe</b>
        <dl>{POSTEN.map(([n, beleg], k) => <div key={n}><dt>{n}<small>{beleg}</small></dt><dd><Lauf wert={teile[k]} format={dollar} /></dd></div>)}</dl>
        <p className="kr-klein">Zu jedem Posten gehört ein Nachweis. Wir stellen ihn mit Ihnen zusammen.</p>
        <a href={w.angebot} {...(w.extern ? { target: "_blank", rel: "noopener" } : {})}>Angebot anfordern</a>
      </div>
    </div>
  );
}
