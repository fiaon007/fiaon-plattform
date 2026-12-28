import { useState } from "react";
import { Ergebnis, Lauf, Regler, Werk, Zeilen, euro, zahl } from "./teile";
import "./industrie.css";

const VOR_ORT = 1400; // Annahme: Kosten eines Einsatzes durch das Team im Land
/** Ganze Einsätze im Jahr: Anzeige, Beträge und Wendepunkt rechnen mit derselben Zahl. Die Linien im Bild bleiben ungerundet. */
const einsaetze = (m: number, e: number) => Math.max(1, Math.round(m * e));
export default function Wendepunkt() {
  const [n, setN] = useState(24); const [e, setE] = useState(2.4); const [k, setK] = useState(7900); const [s, setS] = useState(300000);
  const anzahl = einsaetze(n, e), flug = anzahl * k, stand = s + anzahl * VOR_ORT; const wende = k > VOR_ORT ? s / (e * (k - VOR_ORT)) : Infinity; const max = Math.min(120, Math.max(30, Math.ceil((Math.max(n, Number.isFinite(wende) ? Math.min(wende, 90) : 0) * 1.35) / 10) * 10));
  const hoch = Math.max(max * e * k, s + max * e * VOR_ORT) * 1.04; const x = (m: number) => (m / max) * 100, y = (v: number) => 100 - (v / hoch) * 100; const da = wende <= max; const besser = stand < flug;
  let ab = 1; while (ab <= 120 && s + einsaetze(ab, e) * VOR_ORT >= einsaetze(ab, e) * k) ab++; // erste Maschinenzahl, bei der der Standort weniger kostet
  return (
    <Werk klasse="breit ind" links={<>
      <Regler label="Ihre Maschinen in den USA" wert={n} min={1} max={80} format={(v) => zahl(v)} onChange={setN} />
      <Regler label="Einsätze je Maschine im Jahr" wert={e} min={0.4} max={8} schritt={0.2} format={(v) => zahl(v, 1)} onChange={setE} />
      <Regler label="Kosten je Einsatz aus Europa" wert={k} min={2500} max={18000} schritt={100} format={euro} onChange={setK} hilfe="Flug, Unterkunft, Mietwagen, Reisetage und Arbeitszeit." />
      <Regler label="Eigener Standort im Jahr" wert={s} min={90000} max={900000} schritt={10000} format={euro} onChange={setS} hilfe="Gehälter, Fahrzeug, Lagerfläche, Versicherung, Verwaltung." />
    </>} rechts={<>
      <Ergebnis label="Ihr Wendepunkt" zeile={ab > 120 ? "Bei diesen Zahlen bleibt die Entsendung auf absehbare Zeit der vernünftige Weg." : n >= ab ? "Sie haben ihn erreicht. Der eigene Standort kostet weniger als die Entsendung." : `Ihnen fehlen noch ${zahl(ab - n)} ${ab - n === 1 ? "Maschine" : "Maschinen"}. Bis dahin kostet die Entsendung weniger.`}>{ab > 120 ? "Noch weit" : <><Lauf wert={ab} format={(v) => zahl(Math.round(v))} /> <small>{ab === 1 ? "Maschine" : "Maschinen"}</small></>}</Ergebnis>
      <div className="ind-bild" role="img" aria-label={`Bei ${n} ${n === 1 ? "Maschine" : "Maschinen"} kostet die Entsendung ${euro(flug)} im Jahr, der eigene Standort ${euro(stand)}.`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {da && <path className="vorteil" d={`M${x(wende)} ${y(wende * e * k)}L100 ${y(max * e * k)}L100 ${y(s + max * e * VOR_ORT)}Z`} />}
          <line className="flug" x1="0" y1="100" x2="100" y2={y(max * e * k)} /><line className="stand" x1="0" y1={y(s)} x2="100" y2={y(s + max * e * VOR_ORT)} /><line className="hier" x1={x(n)} x2={x(n)} y1="0" y2="100" />
        </svg>
        {da && <i className="punkt" style={{ left: `${x(wende)}%`, top: `${y(wende * e * k)}%` }} />}<i className="ich flug" style={{ left: `${x(n)}%`, top: `${y(n * e * k)}%` }} /><i className="ich stand" style={{ left: `${x(n)}%`, top: `${y(s + n * e * VOR_ORT)}%` }} />
        <span className="hierlabel" style={x(n) > 62 ? { right: `${100 - x(n)}%` } : { left: `${x(n)}%` }}>Sie heute: {zahl(n)}</span>
        <div className="achse"><span>0</span><span>{zahl(max / 2)}</span><span>{zahl(max)} Maschinen</span></div>
      </div>
      <div className="ind-paar"><div className={besser ? "" : "gut"}><span><i className="flug" />Aus Europa entsenden</span><b><Lauf wert={flug} /></b></div><div className={besser ? "gut" : ""}><span><i className="stand" />Eigener Standort</span><b><Lauf wert={stand} /></b></div></div>
      <Zeilen z={[["Einsätze im Jahr", zahl(anzahl)], [besser ? "Unterschied zugunsten des Standorts" : "Unterschied zugunsten der Entsendung", `${euro(Math.abs(flug - stand))} im Jahr`]]} />
    </>} />
  );
}
