// DAS MUSTERBLATT — ein Arbeitsergebnis zum Ansehen, in Text und SVG gebaut (E-633). Alle Maße in em: Das Blatt skaliert mit seiner Breite.
import type { Blatt as BlattDaten, BlattTeil } from "@shared/fiaon-felder/typen";
import { fein } from "./feinsatz";
import { useWelt, useWorte } from "./welt";

/** Reine Zahl, auch mit Währung oder Prozent: bekommt gleich breite Ziffern. „W-9, liegt bei“ oder „18.400 US-$“ nicht. */
const istZahl = (c: string) => /\d/.test(c) && !/[A-Za-zÄÖÜäöüß]{2,}-|[A-Za-zÄÖÜäöüß]{3,}/.test(c);

function Teil({ x }: { x: BlattTeil }) {
  const { ampel } = useWorte();
  switch (x.t) {
    case "text": return <p>{fein(x.s)}</p>;
    case "zwischen": return <h4>{x.s}</h4>;
    case "liste": return <ul className="bl-liste">{x.z.map((z) => <li key={z}>{fein(z)}</li>)}</ul>;
    case "ampel": return <ul className="bl-ampel">{x.z.map(([n, f]) => <li key={n}><span>{n}</span><i className={f}>{ampel[f]}</i></li>)}</ul>;
    case "balken": return <ul className="bl-balken">{x.z.map(([n, w, l]) => <li key={n}><span>{n}</span><b><i style={{ width: `${w}%` }} /></b><em>{l}</em></li>)}</ul>;
    case "tabelle": return (
      <table className="bl-tab">{x.kopf && <thead><tr>{x.kopf.map((k, i) => <th key={i}>{k}</th>)}</tr></thead>}<tbody>{x.z.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={istZahl(c) ? "zahl" : undefined}>{c}</td>)}</tr>)}</tbody></table>
    );
    case "kurve": {
      const alle = [...x.p, ...(x.p2 ?? [])]; const max = Math.max(...alle), min = Math.min(0, ...alle);
      const weg = (p: number[]) => p.map((v, i) => `${i ? "L" : "M"}${((i / (p.length - 1)) * 300).toFixed(1)} ${(96 - ((v - min) / (max - min || 1)) * 88).toFixed(1)}`).join("");
      return (
        <div className="bl-kurve"><svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">{min < 0 && <path d={`M0 ${96 - ((0 - min) / (max - min)) * 88}H300`} className="null" />}{x.p2 && <path d={weg(x.p2)} className="zwei" />}<path d={weg(x.p)} className="eins" /></svg><span>{x.von}</span><span>{x.bis}</span></div>
      );
    }
    case "plan": return (
      <div className="bl-plan" style={{ "--n": x.spalten.length } as React.CSSProperties}>
        <div className="kopf"><span />{x.spalten.map((s) => <span key={s}>{s}</span>)}</div>
        {x.z.map(([n, von, dauer]) => <div className="zeile" key={n}><span>{n}</span><i style={{ gridColumn: `${von + 1} / span ${dauer}` }} /></div>)}
      </div>
    );
    case "zahl": return <p className="bl-zahl"><b>{x.w}</b><span>{x.l}</span></p>;
    case "haken": return <ul className="bl-haken">{x.z.map(([n, ok]) => <li key={n} className={ok ? "ok" : ""}>{n}</li>)}</ul>;
    case "stempel": return <p className="bl-stempel">{x.s}</p>;
  }
}
export function Blatt({ d, nr, von }: { d: BlattDaten; nr?: number; von?: number }) {
  const { bilder } = useWelt(); const { muster, erfunden } = useWorte();
  return (
    <div className="bl"><div className="bl-in">
      <div className="bl-kopf"><img src={`${bilder}/fiaon-global-wortmarke-navy.svg`} alt="" /><span>{muster}</span></div>
      <h3>{d.titel}</h3>{d.unter && <p className="bl-unter">{d.unter}</p>}
      <div className="bl-teile">{d.teile.map((x, i) => <Teil key={i} x={x} />)}</div>
      <div className="bl-fuss"><span>{erfunden}</span>{nr && <span>{nr} / {von}</span>}</div>
    </div></div>
  );
}
