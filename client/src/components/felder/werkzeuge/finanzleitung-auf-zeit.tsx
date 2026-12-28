import { useState, type CSSProperties } from "react";
import { Ergebnis, Haken, Lauf, Regler, Werk, Zeilen, euro } from "./teile";
import "./finanzleitung-auf-zeit.css";

const N = 13;
/** Beträge mit echtem Minuszeichen */
const geld = (n: number) => (Math.round(n) < 0 ? `−${euro(-n)}` : euro(n));
/** Kontostand am Ende jeder Woche. verzug = so viele Wochen kommt am Anfang noch kein Geld herein. */
function verlauf(k: number, ein: number, aus: number, verzug: number, gross: number, woche: number, teile: number): number[] {
  let s = k; return Array.from({ length: N }, (_, i) => { const w = i + 1; s += (w > verzug ? ein : 0) - aus; for (let j = 0; j < teile; j++) if (w === woche + j * 4) s -= gross / teile; return s; });
}
const tief = (v: number[]) => { const m = Math.min(...v); return { m, w: v.indexOf(m) + 1 }; };
/** Der Satz unter dem tiefsten Stand. Er nennt den ganzen Zeitraum, in dem Geld fehlt, und nicht nur die tiefste Woche. */
function lage(v: number[], aus: number): string {
  const t = tief(v), minus = v.flatMap((n, i) => (n < 0 ? [i + 1] : [])), a = minus[0], z = minus[minus.length - 1];
  if (!minus.length) return t.m < aus * 2 ? `In Woche ${t.w} reicht das Konto für weniger als zwei Wochen Ausgaben. Hier lohnt ein Plan.` : `In Woche ${t.w}. Auch dann sind mehr als zwei Wochen Ausgaben gedeckt.`;
  const wann = a === z ? `In Woche ${a} fehlt Geld.` : z === a + 1 ? `In Woche ${a} und ${z} fehlt Geld.` : z - a + 1 > minus.length ? `Ab Woche ${a} fehlt mehrmals Geld.` : z === N ? `Ab Woche ${a} fehlt Geld.` : `Von Woche ${a} bis Woche ${z} fehlt Geld.`;
  return `${wann} ${a === 1 ? "Das gehört heute auf den Tisch." : "Wer das heute sieht, hat noch Zeit zu handeln."}`;
}
export default function Cockpit() {
  const [k, setK] = useState(140000); const [ein, setEin] = useState(48000); const [aus, setAus] = useState(45000); const [vz, setVz] = useState(2); const [g, setG] = useState(90000); const [w, setW] = useState(6);
  const [teilen, setTeilen] = useState(false); const [frueh, setFrueh] = useState(false); const [zeig, setZeig] = useState<number | null>(null);
  const alt = verlauf(k, ein, aus, vz, g, w, 1); const geaendert = teilen || frueh; const jetzt = geaendert ? verlauf(k, ein, aus, frueh ? Math.max(0, vz - 1) : vz, g, w, teilen ? 3 : 1) : alt;
  const t = tief(jetzt), ta = tief(alt); const alle = [...alt, ...jetzt, k, 0]; const max = Math.max(...alle), min = Math.min(...alle); const spanne = max - min || 1; const H = 300, B = 780;
  const y = (n: number) => 14 + ((max - n) / spanne) * (H - 28); const x = (i: number) => (i / N) * B; const pfad = (v: number[]) => [k, ...v].map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join("");
  const null0 = y(0); const spaet = teilen ? [w, w + 4, w + 8].filter((q) => q > N).length : 0; const punkt = zeig ?? t.w;
  return (
    <Werk klasse="breit faw" links={<>
      <Regler label="Kontostand heute" wert={k} min={0} max={600000} schritt={5000} format={euro} onChange={setK} />
      <Regler label="Einnahmen je Woche" wert={ein} min={2000} max={250000} schritt={1000} format={euro} onChange={setEin} />
      <Regler label="Ausgaben je Woche" wert={aus} min={2000} max={250000} schritt={1000} format={euro} onChange={setAus} />
      <Regler label="Wochen bis zum ersten Zahlungseingang" wert={vz} min={0} max={6} onChange={setVz} hilfe="So lange zahlen Kunden noch nicht, während Ihre Kosten weiterlaufen." />
      <Regler label="Eine große Rechnung" wert={g} min={0} max={500000} schritt={5000} format={euro} onChange={setG} />
      <Regler label="Fällig in Woche" wert={w} min={1} max={N} onChange={setW} />
    </>} rechts={<>
      <Ergebnis label="Tiefster Kontostand in dreizehn Wochen" zeile={lage(jetzt, aus)}><i className={`faw-tief ${t.m < 0 ? "rot" : ""}`}><Lauf wert={t.m} format={geld} /></i></Ergebnis>
      <figure className="faw-bild" onMouseLeave={() => setZeig(null)}>
        <svg viewBox={`0 0 ${B} ${H}`} role="img" aria-label={`Verlauf des Kontostands. Tiefster Stand ${geld(t.m)} in Woche ${t.w}.`} preserveAspectRatio="none">
          <defs><clipPath id="faw-o"><rect x="0" y="0" width={B} height={Math.max(0, null0)} /></clipPath><clipPath id="faw-u"><rect x="0" y={null0} width={B} height={Math.max(0, H - null0)} /></clipPath></defs>
          <path className="flaeche" clipPath="url(#faw-o)" d={`${pfad(jetzt)}V${null0}H0Z`} /><path className="flaeche minus" clipPath="url(#faw-u)" d={`${pfad(jetzt)}V${null0}H0Z`} />
          <line className="null" x1="0" x2={B} y1={null0} y2={null0} />
          {geaendert && <path className="vorher" d={pfad(alt)} />}<path className="linie" d={pfad(jetzt)} /><line className="zeiger" x1={x(punkt)} x2={x(punkt)} y1="0" y2={H} />
        </svg>
        <span className={`faw-punkt ${jetzt[punkt - 1] < 0 ? "rot" : ""}`} style={{ "--x": `${(punkt / N) * 100}%`, "--y": `${(y(jetzt[punkt - 1]) / H) * 100}%` } as CSSProperties} aria-hidden="true" />
        <div className="faw-wochen" role="group" aria-label="Woche ansehen">{jetzt.map((n, i) => <button type="button" key={i} className={`${i + 1 === punkt ? "an" : ""} ${n < 0 ? "rot" : ""}`} aria-label={`Woche ${i + 1}: ${geld(n)}`} onMouseEnter={() => setZeig(i + 1)} onFocus={() => setZeig(i + 1)} onClick={() => setZeig(i + 1)}>{i + 1}</button>)}</div>
        <figcaption><b>Woche {punkt}</b><span>{geld(jetzt[punkt - 1])}</span>{geaendert && <em>vorher {geld(alt[punkt - 1])}</em>}</figcaption>
      </figure>
      <div className="faw-griffe"><p>Was sich ändern lässt</p><Haken label="Große Rechnung in drei Teilen" zeile="Je ein Drittel, im Abstand von vier Wochen" an={teilen} onChange={setTeilen} /><Haken label="Kunden zahlen eine Woche früher" zeile="Kürzeres Zahlungsziel, frühere Erinnerung" an={frueh} onChange={setFrueh} /></div>
      <Zeilen z={[["Kontostand am Ende von Woche dreizehn", geld(jetzt[N - 1])], ...(geaendert ? ([["Tiefster Stand, vorher", `${geld(ta.m)} in Woche ${ta.w}`], ["Gewonnener Spielraum", euro(t.m - ta.m)]] as [string, string][]) : []), ...(spaet ? ([["Noch offen nach Woche dreizehn", euro((g / 3) * spaet)]] as [string, string][]) : [])]} />
    </>} />
  );
}
