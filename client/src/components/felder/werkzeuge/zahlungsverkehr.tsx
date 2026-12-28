import { useState, type ReactNode } from "react";
import { Ergebnis, Lauf, Regler, Wahl, Werk, Zeilen, euro, zahl } from "./teile";
import "./zahlungsverkehr.css";

/** Referenzkurse der Europäischen Zentralbank vom 23.12.2026, je 1 Euro */
const KURS = { usd: { n: "US-Dollar", k: "US-$", kurs: 1.0678 }, gbp: { n: "Pfund", k: "£", kurs: 0.8367 }, chf: { n: "Franken", k: "CHF", kurs: 0.9249 } } as const;
type W = keyof typeof KURS;
/** Ein Strom: links breit, rechts breit, dazwischen eine weiche Kurve. */
const strom = (x1: number, y1: number, h1: number, x2: number, y2: number, h2: number) => { const m = (x1 + x2) / 2; return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}V${y2 + h2}C${m} ${y2 + h2} ${m} ${y1 + h1} ${x1} ${y1 + h1}Z`; };
function Bild({ ein, aus, direkt, k }: { ein: number; aus: number; direkt: boolean; k: string }) {
  const m = Math.max(ein, aus, 1); const H = 104; const e = Math.max(3, (ein / m) * H), a = Math.max(3, (aus / m) * H); const bleibt = Math.min(e, a); const u = 178;
  return (
    <svg className={`zvw-strom ${direkt ? "direkt" : ""}`} viewBox="0 0 600 250" preserveAspectRatio="none" role="img" aria-label={direkt ? `Einnahmen bezahlen die Ausgaben in ${k}, nur der Rest wird getauscht.` : "Alle Einnahmen werden in Euro getauscht, die Ausgaben wieder zurück."}>
      <line x1="0" x2="600" y1="150" y2="150" />
      {direkt ? <>
        <path className="fremd" d={strom(0, 28, bleibt, 600, 28, bleibt)} />
        {e > a + 1 && <path className="tausch" d={strom(0, 28 + bleibt, e - bleibt, 600, u, Math.min(62, e - bleibt))} />}
        {a > e + 1 && <path className="tausch" d={strom(0, u, Math.min(62, a - bleibt), 600, 28 + bleibt, a - bleibt)} />}
      </> : <>
        <path className="tausch" d={strom(0, 28, e, 300, u, Math.min(62, e * 0.6))} /><path className="tausch b" d={strom(300, u, Math.min(62, a * 0.6), 600, 28, a)} />
      </>}
    </svg>
  );
}
const Feld = ({ k, children }: { k: string; children: ReactNode }) => <div className="zvw-feld"><span>{k}</span>{children}<span>Euro</span></div>;
export default function Waehrungsrechner() {
  const [w, setW] = useState<W>("usd"); const [ein, setEin] = useState(600000); const [aus, setAus] = useState(180000); const [a, setA] = useState(1.2);
  const { k, kurs, n } = KURS[w]; const f = (x: number) => `${zahl(Math.round(x))} ${k}`;
  const alles = ((ein + aus) * a) / 100 / kurs; const rest = (Math.abs(ein - aus) * a) / 100 / kurs; const spart = alles - rest;
  return (
    <Werk klasse="breit zvw" links={<>
      <Wahl label="Ihre fremde Währung" wert={w} onChange={setW} optionen={[{ w: "usd", t: "US-Dollar" }, { w: "gbp", t: "Pfund" }, { w: "chf", t: "Franken" }]} />
      <Regler label={`Einnahmen im Jahr in ${n}`} wert={ein} min={0} max={3000000} schritt={20000} format={f} onChange={setEin} />
      <Regler label={`Ausgaben im Jahr in ${n}`} wert={aus} min={0} max={3000000} schritt={20000} format={f} onChange={setAus} />
      <Regler label="Aufschlag beim Tausch, Ihre Annahme" wert={a} min={0.1} max={4} schritt={0.1} format={(x) => `${zahl(x, 1)} %`} onChange={setA} hilfe="Abstand zwischen dem Kurs Ihrer Abrechnung und dem Referenzkurs desselben Tages." />
    </>} rechts={<>
      <Ergebnis label="Unterschied zwischen beiden Wegen, im Jahr" zeile={spart < 1 ? "Ohne Ausgaben und Einnahmen in derselben Währung gibt es nichts zu verrechnen. Dann zählt allein der Aufschlag." : `So viel kostet es, ${f(Math.min(ein, aus))} hin- und wieder zurückzutauschen.`}><Lauf wert={spart} /></Ergebnis>
      <div className="zvw-paar">
        <div><h3>Jeden Betrag tauschen</h3><Feld k={k}><Bild ein={ein} aus={aus} direkt={false} k={k} /></Feld><p><b><Lauf wert={alles} /></b> Tauschkosten im Jahr</p></div>
        <div><h3>Nur den Rest tauschen</h3><Feld k={k}><Bild ein={ein} aus={aus} direkt k={k} /></Feld><p><b><Lauf wert={rest} /></b> Tauschkosten im Jahr</p></div>
      </div>
      <Zeilen z={[["Getauscht, erster Weg", f(ein + aus)], ["Getauscht, zweiter Weg", f(Math.abs(ein - aus))], ["Referenzkurs vom 23.12.2026", `1 € = ${zahl(kurs, 4)} ${k}`], ["Auf fünf Jahre gerechnet", euro(spart * 5)]]} />
    </>} />
  );
}
