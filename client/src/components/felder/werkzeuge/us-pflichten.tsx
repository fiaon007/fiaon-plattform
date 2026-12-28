import { useMemo, useState } from "react";
import { Haken, Wahl } from "./teile";
import "./us-pflichten.css";

type Staat = "de" | "fl" | "wy"; type Art = "irs" | "staat" | "agent";
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
interface Frist { m: number; t: number; art: Art; name: string; text: string; ohneTag?: boolean; vonM?: number; stelle?: string }
const FARBE: Record<Art, string> = { irs: "#6cb0ff", staat: "#ffffff", agent: "#8fa9c4" };
const STELLE: Record<Art, string> = { irs: "IRS", staat: "Bundesstaat", agent: "Registered Agent" };
/** Winkel eines Tages im Jahreskreis (Januar oben). */
const winkel = (m: number, t: number) => ((m + (t - 1) / 30.5) / 12) * Math.PI * 2 - Math.PI / 2;
const ort = (w: number, r: number) => [200 + Math.cos(w) * r, 200 + Math.sin(w) * r] as const;
const bogen = (a: number, b: number, r: number) => { const [x1, y1] = ort(a, r), [x2, y2] = ort(b, r); return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`; };

export function fristen(staat: Staat, monat: number, mehrere: boolean, konten: boolean, helfer: boolean): Frist[] {
  const f: Frist[] = [];
  if (helfer) f.push({ m: 0, t: 31, art: "irs", name: "Form 1099-NEC", text: "Zahlungen an Auftragnehmer in den USA, ab der jährlichen Schwelle der IRS" });
  if (mehrere) f.push({ m: 2, t: 15, art: "irs", name: "Form 1065", text: "Erklärung der Personengesellschaft, statt Form 5472" });
  else f.push({ m: 3, t: 15, art: "irs", name: "Form 5472 mit Form 1120", text: "Geld, das zwischen Ihnen und der LLC geflossen ist. Mit Form 7004 verlängerbar bis 15. Oktober" });
  if (konten) f.push({ m: 3, t: 15, art: "irs", name: "Meldung der Auslandskonten (FBAR)", text: "An die US\u2011Behörde FinCEN, automatisch verlängert bis 15. Oktober", stelle: "FinCEN" });
  if (staat === "de") f.push({ m: 5, t: 1, art: "staat", name: "Jahressteuer Delaware (Annual Tax)", text: "Für das vorangegangene Kalenderjahr" });
  if (staat === "fl") f.push({ m: 4, t: 1, vonM: 0, art: "staat", name: "Jahresbericht Florida (Annual Report)", text: "Einreichung ab 1. Januar möglich" });
  if (staat === "wy") f.push({ m: monat, t: 1, art: "staat", name: "Jahresbericht Wyoming (Annual Report)", text: "Erster Tag des Gründungsmonats, mit Abgabe (License Tax)" });
  f.push({ m: monat, t: 1, art: "agent", ohneTag: true, name: "Registered Agent verlängern", text: "Nimmt im Bundesstaat amtliche Post für die LLC an. Verlängert wird meist zum Jahrestag der Gründung" });
  return f;
}
export default function FristenRing() {
  const heute = useMemo(() => new Date(), []); const [staat, setStaat] = useState<Staat>("de"); const [monat, setMonat] = useState(8); const [mehrere, setMehrere] = useState(false); const [konten, setKonten] = useState(false); const [helfer, setHelfer] = useState(false);
  const jahr = heute.getFullYear();
  const liste = fristen(staat, monat, mehrere, konten, helfer).map((f) => { const d = new Date(jahr, f.m, f.ohneTag ? 28 : f.t, 23, 59); const j = d < heute ? jahr + 1 : jahr; const tag = new Date(j, f.m, f.t); if (f.art === "irs" && tag.getDay() % 6 === 0) tag.setDate(tag.getDate() + (tag.getDay() === 6 ? 2 : 1)); return { ...f, j, m: tag.getMonth(), t: tag.getDate(), wann: tag.getTime() }; }).sort((a, b) => a.wann - b.wann);
  const n = liste[0]; const datum = (f: Frist & { j: number }) => (f.ohneTag ? `${MONATE[f.m]} ${f.j}` : `${f.t}. ${MONATE[f.m]} ${f.j}`); const jetzt = winkel(heute.getMonth(), heute.getDate());
  return (
    <div className="ring">
      <div className="ring-wahl">
        <Wahl label="Bundesstaat" wert={staat} onChange={setStaat} optionen={[{ w: "de", t: "Delaware" }, { w: "fl", t: "Florida" }, { w: "wy", t: "Wyoming" }]} />
        <Wahl label="Eigentümer der LLC" wert={mehrere ? "m" : "e"} onChange={(x) => setMehrere(x === "m")} optionen={[{ w: "e", t: "Eine Person oder Firma" }, { w: "m", t: "Mehrere Gesellschafter" }]} />
        <div><p className="ring-frage">Trifft das zu?</p><Haken label="Konten außerhalb der USA" zeile={"an einem Tag des Jahres zusammen mehr als 10.000\u00a0US-$"} an={konten} onChange={setKonten} /><Haken label="Zahlungen an Auftragnehmer in den USA" zeile="etwa freie Mitarbeiter oder Agenturen" an={helfer} onChange={setHelfer} /></div>
      </div>
      <div className="ring-bild">
        <svg viewBox="0 0 400 400" role="group" aria-label="Gründungsmonat wählen, Termine im Jahreskreis">
          <circle cx="200" cy="200" r="139" className="bahn" />
          {MONATE.map((m, i) => { const a = winkel(i, 1), b = winkel(i, 31), [x, y] = ort((a + b) / 2, 176); return (
            <g key={m} role="button" tabIndex={0} aria-pressed={monat === i} aria-label={`Gegründet im ${m}`} className={`monat ${monat === i ? "ja" : ""}`} onClick={() => setMonat(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setMonat(i); } }}>
              <path d={bogen(a + 0.012, b - 0.012, 176)} /><text x={x} y={y + 4.6}>{m.slice(0, 3)}</text></g>); })}
          {liste.filter((f) => f.vonM !== undefined).map((f) => <path key={f.name} className="spanne" d={bogen(winkel(f.vonM!, 1), winkel(f.m, f.t), 139)} />)}
          <line className="heute" x1={ort(jetzt, 122)[0]} y1={ort(jetzt, 122)[1]} x2={ort(jetzt, 156)[0]} y2={ort(jetzt, 156)[1]} />
          {liste.map((f) => { const doppelt = f.name.includes("FBAR") || (f.art === "agent" && staat === "wy"); return <circle key={f.name} className={`punkt ${f === n ? "naechste" : ""}`} r={f === n ? 9 : 7} cx={0} cy={0} fill={FARBE[f.art]} style={{ transform: `translate(${ort(winkel(f.m, f.ohneTag ? 15 : f.t), doppelt ? 121 : 139).map((z) => `${z.toFixed(1)}px`).join(",")})` }} />; })}
        </svg>
        <div className="ring-mitte" aria-live="polite" key={n.name + n.j}><span>Nächster Termin</span><b>{n.ohneTag ? MONATE[n.m] : `${n.t}. ${MONATE[n.m]}`}</b><em>{n.name}</em></div>
        <p className="ring-hilfe">Tippen Sie im Ring auf den Monat der Gründung. Der Strich zeigt heute.</p>
      </div>
      <ol className="ring-liste">{liste.map((f) => <li key={f.name} style={{ "--f": FARBE[f.art] } as React.CSSProperties}><time>{datum(f)}</time><b>{f.name}</b><p>{f.text}</p><em>{f.stelle ?? STELLE[f.art]}</em></li>)}</ol>
    </div>
  );
}
