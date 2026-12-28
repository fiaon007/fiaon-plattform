import { useState } from "react";
import { Ergebnis, Lauf, Regler, Wahl, Werk, Zeilen, euro } from "./teile";
import "./handwerk.css";

type R = "ende" | "zwei" | "laufend";
const KOSTEN = 0.86;
/** Kontostand nur für diesen Auftrag, je Woche. Material: 60 % in Woche eins, 40 % zur Halbzeit; Löhne gleichmäßig; Rechnungen über den bis dahin erbrachten Anteil. */
function verlauf(a: number, m: number, wochen: number, tage: number, r: R) {
  const mat = a * m, lohn = Math.max(0, a * KOSTEN - mat), z = tage / 7; const ende = wochen + z;
  const stellen = r === "ende" ? [wochen] : r === "zwei" ? [wochen / 3, (2 * wochen) / 3, wochen] : Array.from({ length: Math.ceil(wochen / 2) }, (_, i) => Math.min(wochen, (i + 1) * 2));
  // Eine Zahlung zählt erst nach dem Augenblick, in dem sie eingeht. Zwischen zwei Eingängen sinkt der Stand nur: Der tiefste Stand liegt darum genau bei einem Eingang, nicht irgendwo zwischen zwei Zeichenpunkten.
  const stand = (t: number) => a * ((stellen.filter((x) => x + z < t - 1e-9).pop() ?? 0) / wochen) - (t > 0 ? mat * 0.6 : 0) - (t >= wochen / 2 - 1e-9 ? mat * 0.4 : 0) - lohn * Math.min(1, t / wochen);
  const p = Array.from({ length: 121 }, (_, i) => { const t = (i / 120) * (ende + 1); return { t, s: stand(t) }; }); const eingang = stellen.map((x) => x + z);
  return { p, tief: -Math.min(...eingang.map(stand)), wieder: Math.ceil((eingang.filter((t) => stand(t) < -1e-6).pop() ?? ende) - 1e-9) };
}
const NAMEN: Record<R, string> = { ende: "Nur Schlussrechnung", zwei: "Zwei Abschläge", laufend: "Alle zwei Wochen" };
export default function Baustellenkasse() {
  const [a, setA] = useState(96000); const [m, setM] = useState(40); const [w, setW] = useState(6); const [z, setZ] = useState(30); const [r, setR] = useState<R>("ende");
  const jetzt = verlauf(a, m / 100, w, z, r), schluss = verlauf(a, m / 100, w, z, "ende"); const max = schluss.p[schluss.p.length - 1].t; const oben = a * 0.24, unten = -a * 0.92; const x = (t: number) => (t / max) * 600, y = (s: number) => ((oben - s) / (oben - unten)) * 260;
  const pfad = (p: { t: number; s: number }[]) => p.map((q, i) => `${i ? "L" : "M"}${x(q.t).toFixed(1)} ${y(q.s).toFixed(1)}`).join(""); const minus = `${pfad(jetzt.p.map((q) => ({ ...q, s: Math.min(0, q.s) })))}L600 ${y(0)}L0 ${y(0)}Z`;
  return (
    <Werk klasse="breit hwk" links={<>
      <Wahl label="So rechnen Sie ab" wert={r} onChange={setR} form="liste" optionen={[{ w: "ende", t: NAMEN.ende, z: "Eine Rechnung, wenn alles fertig ist" }, { w: "zwei", t: NAMEN.zwei, z: "Nach jedem Drittel der Bauzeit" }, { w: "laufend", t: NAMEN.laufend, z: "Immer für das, was bis dahin steht" }]} />
      <Regler label="Auftragssumme, ohne Umsatzsteuer" wert={a} min={8000} max={400000} schritt={4000} format={euro} onChange={setA} />
      <Regler label="Anteil Material" wert={m} min={10} max={70} schritt={5} format={(n) => `${n} %`} onChange={setM} />
      <Regler label="Bauzeit" wert={w} min={2} max={24} format={(n) => `${n} Wochen`} onChange={setW} />
      <Regler label="Tage, bis Ihr Kunde zahlt" wert={z} min={7} max={75} schritt={1} format={(n) => `${n} Tage`} onChange={setZ} />
    </>} rechts={<>
      <Ergebnis label="So viel strecken Sie höchstens vor" zeile={r === "ende" ? "Und das für jede Baustelle, die gleichzeitig läuft." : schluss.tief - jetzt.tief < 1 ? "Kein Unterschied zur Schlussrechnung: Der erste Abschlag kommt erst an, wenn schon alles vorgestreckt ist. Verkürzen Sie die Zahlungsfrist." : `${euro(schluss.tief - jetzt.tief)} weniger als mit einer einzigen Rechnung am Ende.`}><Lauf wert={jetzt.tief} /></Ergebnis>
      <figure className="hwk-bild"><svg viewBox="0 0 600 260" preserveAspectRatio="none" role="img" aria-label={`Kontostand für diesen Auftrag: tiefster Stand minus ${euro(jetzt.tief)}, dauerhaft im Plus nach ${jetzt.wieder} Wochen.`}>
        <path className="minus" d={minus} />{r !== "ende" && <path className="vorher" d={pfad(schluss.p)} />}<line x1="0" x2="600" y1={y(0)} y2={y(0)} /><path className="jetzt" d={pfad(jetzt.p)} /></svg>
        <span className="null" style={{ top: `${(y(0) / 260) * 100}%` }}>Null</span><span className="bau" style={{ width: `${(w / max) * 100}%` }}>Bauzeit</span><span className="wart" style={{ left: `${(w / max) * 100}%` }}>Warten</span></figure>
      {r !== "ende" && <p className="hwk-legende"><i />Gestrichelt: nur Schlussrechnung</p>}
      <Zeilen z={[["Abrechnung", NAMEN[r]], ["Dauerhaft im Plus nach", `${jetzt.wieder} Wochen`], ["Drei solche Baustellen zugleich", euro(jetzt.tief * 3)]]} />
    </>} />
  );
}
