// KOPF, MENÜ, FUSS UND HANDLUNGSLEISTE DER LEISTUNGSSEITEN (E-633)
import { useEffect, useState } from "react";
import { GRUPPEN, GRUPPEN_WEITERE, felderVon } from "@shared/fiaon-felder/register";
import { Pfeil, useBild, useWelt } from "./welt";
import { HANDLUNG } from "./Held";

const MENUE = [...GRUPPEN, ...GRUPPEN_WEITERE];
export function Kopf({ handlung = "gespraech" }: { handlung?: "gespraech" | "angebot" }) {
  const w = useWelt(); const b = useBild(); const [offen, setOffen] = useState(false); const [g, setG] = useState(0); const [weg, setWeg] = useState(false); const [glas, setGlas] = useState(false); const [hand, setHand] = useState(false);
  useEffect(() => {
    let letzt = scrollY;
    const f = () => { const y = scrollY; setGlas(y > 60); setHand(y > innerHeight * 0.9 && y < document.documentElement.scrollHeight - innerHeight * 2); if (Math.abs(y - letzt) > 5) { setWeg(y > letzt && y > 160); letzt = y; } };
    addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => { document.documentElement.style.overflow = offen ? "hidden" : ""; const k = (e: KeyboardEvent) => e.key === "Escape" && setOffen(false); addEventListener("keydown", k); return () => { removeEventListener("keydown", k); document.documentElement.style.overflow = ""; }; }, [offen]);
  const ziel = w.extern ? { target: "_blank", rel: "noopener" } : {}; const adresse = handlung === "angebot" ? w.angebot : w.gespraech;
  return (
    <>
      <div className={`fl-leiste ${weg && !offen ? "weg" : ""} ${glas && !offen ? "glas" : ""}`}>
        <a className="marke" href={w.uebersicht} aria-label="FIAON Global, alle Leistungen"><img src={`${w.bilder}/fiaon-global-wortmarke-weiss.svg`} alt="FIAON Global" /></a>
        <a className="ruf" href={adresse} {...ziel}>{HANDLUNG[handlung].titel}</a>
        <button type="button" aria-expanded={offen} aria-controls="fl-menue" onClick={() => setOffen(!offen)}>{offen ? "Schließen" : "Leistungen"}<i aria-hidden="true" /></button>
      </div>
      <nav id="fl-menue" className={`fl-menue ${offen ? "offen" : ""}`} aria-label="Alle Leistungen" aria-hidden={!offen}>
        <div className="gruppen">{MENUE.map((x, i) => <button type="button" key={x.id} className={i === g ? "an" : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setG(i)} onFocus={() => setG(i)} onClick={() => setG(i)}>{x.name}</button>)}</div>
        <div className="rechts">{offen && MENUE.map((x, i) => <img key={x.id} src={b(x.bild)} alt="" className={i === g ? "an" : ""} />)}<ul>{felderVon(MENUE[g].id).map((f) => <li key={f.slug}><a href={w.zu(f.slug)} onClick={() => setOffen(false)}><b>{f.name}</b><span>{f.zeile}</span></a></li>)}</ul></div>
      </nav>
      <a className={`fl-hand ${hand && !offen ? "da" : ""}`} href={adresse} {...ziel}>{HANDLUNG[handlung].titel}<Pfeil /></a>
    </>
  );
}
export function Fuss() {
  const w = useWelt(); const f = "https://www.fiaon.com";
  return (
    <footer className="fl-fuss"><div className="spalten">{MENUE.map((g) => <div key={g.id}><h3>{g.name}</h3><ul>{felderVon(g.id).map((x) => <li key={x.slug}><a href={w.zu(x.slug)}>{x.kurz}</a></li>)}</ul></div>)}</div>
      <div className="unten"><span>FIAON LTD, London</span><a href={`${f}/impressum?bereich=business`}>Impressum</a><a href={`${f}/datenschutz?bereich=business`}>Datenschutz</a><span>Szenen mit KI erstellt.</span></div></footer>
  );
}
