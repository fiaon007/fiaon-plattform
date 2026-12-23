// Zwölf-Wochen-Plan: Stundenbedarf je Vorhaben wird der Reihe nach auf die Wochen verteilt; höchstens zwei Vorhaben laufen gleichzeitig.
import { useMemo, useState, type CSSProperties } from "react";
import { Regler, Wahl } from "./teile";
import "./strategie-mandat.css";

interface Vorhaben { id: string; n: string; h: [number, number, number]; e: [string, string, string] }
const V: Vorhaben[] = [
  { id: "ziel", n: "Zahlungsziele verkürzen", h: [6, 10, 8], e: ["Offene Posten ordnen", "Neue Bedingungen vereinbaren", "Mahnlauf einführen"] },
  { id: "kalk", n: "Verkaufspreise neu rechnen", h: [12, 10, 8], e: ["Zwanzig Aufträge nachrechnen", "Kalkulation aufstellen", "Vertrieb einweisen"] },
  { id: "fuehrung", n: "Zweite Führungsebene", h: [10, 20, 16], e: ["Aufgaben und Befugnisse", "Gespräche und Einarbeitung", "Übergabe im Alltag"] },
  { id: "sortiment", n: "Sortiment kürzen", h: [10, 14, 12], e: ["Marge je Artikel", "Streichliste und Abverkauf", "Lager neu ordnen"] },
  { id: "markt", n: "Neuen Markt vorbereiten", h: [16, 20, 14], e: ["Kunden und Wettbewerb", "Kosten und Rechtsform", "Vorlage zum Beschluss"] },
  { id: "bank", n: "Bankgespräch vorbereiten", h: [10, 12, 6], e: ["Zahlen und Vorhaben", "Planung für drei Jahre", "Mappe und Termin"] },
  { id: "ablauf", n: "Einen Ablauf entlasten", h: [8, 18, 10], e: ["Auftrag begleiten", "Neuen Ablauf erproben", "Aufschreiben, schulen"] },
  { id: "nachfolge", n: "Nachfolge ordnen", h: [8, 14, 12], e: ["Wünsche der Familie klären", "Unterlagen sammeln", "Zeitplan festlegen"] },
];
const TEMPO = { mitte: 2, eins: 1 } as const;
interface Stueck { v: Vorhaben; e: number; von: number; bis: number }
/** Verteilt die Stunden je Woche gleichmäßig auf die laufenden Vorhaben. Gibt Anfang und Ende jeder Etappe in Wochen zurück (auch über zwölf hinaus). */
function plane(wahl: Vorhaben[], je: number, zugleich: number) {
  const rest = wahl.map((v) => [...v.h]); const aus: Stueck[] = []; const beginn = wahl.map(() => [-1, -1, -1]); let woche = 0;
  while (rest.some((r) => r.some((x) => x > 0)) && woche < 60) {
    let vorrat = je; let t = 0;
    while (vorrat > 0.001) {
      const laufend = rest.map((r, i) => i).filter((i) => rest[i].some((x) => x > 0)).slice(0, zugleich); if (!laufend.length) break;
      const etappe = laufend.map((i) => rest[i].findIndex((x) => x > 0)); const anteil = Math.min(vorrat / laufend.length, ...laufend.map((i, k) => rest[i][etappe[k]]));
      laufend.forEach((i, k) => { const e = etappe[k]; if (beginn[i][e] < 0) beginn[i][e] = woche + t / je; rest[i][e] -= anteil; if (rest[i][e] <= 0.001) { rest[i][e] = 0; aus.push({ v: wahl[i], e, von: beginn[i][e], bis: woche + (t + anteil * laufend.length) / je }); } });
      vorrat -= anteil * laufend.length; t += anteil * laufend.length;
    }
    woche++;
  }
  return aus;
}
export default function ZwoelfWochen() {
  const [ids, setIds] = useState<string[]>(["ziel", "fuehrung", "sortiment"]); const [je, setJe] = useState(9); const [tempo, setTempo] = useState<keyof typeof TEMPO>("mitte");
  const wahl = ids.map((i) => V.find((v) => v.id === i)!); const summe = wahl.reduce((s, v) => s + v.h.reduce((a, b) => a + b, 0), 0); const frei = je * 12; const fehlt = summe - frei; const noetig = Math.ceil(summe / 12);
  const st = useMemo(() => plane(ids.map((i) => V.find((v) => v.id === i)!), je, TEMPO[tempo]), [ids, je, tempo]); const ende = Math.max(0, ...st.map((x) => x.bis));
  const um = (id: string) => setIds(ids.includes(id) ? ids.filter((x) => x !== id) : ids.length < 3 ? [...ids, id] : ids);
  return (
    <div className="st">
      <div className="st-wahl"><p id="st-frage">Womit möchten Sie weiterkommen? <span>{ids.length} von 3 gewählt</span></p><div role="group" aria-labelledby="st-frage">{V.map((v) => { const an = ids.includes(v.id); return <button type="button" key={v.id} aria-pressed={an} disabled={!an && ids.length === 3} onClick={() => um(v.id)}><b>{v.n}</b><small>{v.h.reduce((a, b) => a + b, 0)} Stunden</small></button>; })}</div></div>
      <div className="st-ein"><Regler label="Stunden je Woche, Sie und Ihr Team" wert={je} min={2} max={20} format={(n) => `${n} Std.`} onChange={setJe} /><Wahl label="Wie möchten Sie vorgehen?" wert={tempo} onChange={setTempo} optionen={[{ w: "mitte", t: "Zwei Spuren", z: "Zwei Vorhaben laufen nebeneinander" }, { w: "eins", t: "Eins nach dem anderen", z: "Früher ein erstes Ergebnis" }]} /></div>
      <div className="st-plan">
        <div className="st-kopf" aria-live="polite">{!ids.length ? <b>Wählen Sie ein erstes Vorhaben.</b> : fehlt > 0 ? <><b>Zu viel für zwölf Wochen.</b><span>Es fehlen {fehlt} Stunden. Mit {noetig} Stunden je Woche ginge es auf, oder Sie verschieben ein Vorhaben auf das nächste Quartal.</span></> : <><b>Das passt.</b><span>{summe} von {frei} Stunden sind verplant, fertig in Woche {Math.min(12, Math.ceil(ende - 0.01))}. {frei - summe >= je * 2 ? "Es bleibt Luft für das, was dazwischenkommt." : "Viel Luft bleibt nicht, ein großer Auftrag würde den Plan verschieben."}</span></>}</div>
        <div className="st-raster">
          <div className="st-wochen" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <span key={i} className={i % 2 ? "g" : ""}>{i + 1}</span>)}</div>
          {wahl.map((v) => <div className="st-spur" key={v.id}><p>{v.n}</p><div>{st.filter((x) => x.v.id === v.id && x.von < 12).map((x) => <i key={x.e} className={`e${x.e} ${x.bis > 12 ? "ab" : ""}`} style={{ "--v": x.von, "--b": Math.min(12, x.bis) - x.von } as CSSProperties} title={x.v.e[x.e]}><span>{x.v.e[x.e]}</span></i>)}</div><ol>{v.e.map((e, k) => { const x = st.find((y) => y.v.id === v.id && y.e === k)!; const a = Math.floor(x.von + 0.01) + 1, b = Math.max(a, Math.ceil(x.bis - 0.01)); return <li key={e} className={b > 12 ? "ab" : ""}><span>{e}</span><em>{b > 12 ? "nach Woche zwölf" : a === b ? `Woche ${a}` : `Woche ${a} bis ${b}`}</em></li>; })}</ol></div>)}
          <div className="st-termine"><p>Gespräche</p><div aria-label="Gespräche in Woche 2, 4, 6, 8, 10 und 12">{[2, 4, 6, 8, 10, 12].map((w) => <u key={w} style={{ "--v": w } as CSSProperties} />)}</div></div>
        </div>
      </div>
    </div>
  );
}
