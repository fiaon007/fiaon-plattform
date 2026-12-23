// KOPF, MENÜ, FUSS UND HANDLUNGSLEISTE DER LEISTUNGSSEITEN (E-633; zweisprachig seit E-635)
import { useEffect, useState } from "react";
import { Pfeil, useBild, useVz, useWelt, useWorte } from "./welt";

export function Kopf({ handlung = "gespraech" }: { handlung?: "gespraech" | "angebot" }) {
  const w = useWelt(); const t = useWorte(); const vz = useVz(); const b = useBild(); const menue = [...vz.gruppen, ...vz.gruppenWeitere];
  const [offen, setOffen] = useState(false); const [g, setG] = useState(0); const [weg, setWeg] = useState(false); const [glas, setGlas] = useState(false); const [hand, setHand] = useState(false);
  useEffect(() => {
    let letzt = scrollY;
    const f = () => { const y = scrollY; setGlas(y > 60); setHand(y > innerHeight * 0.9 && y < document.documentElement.scrollHeight - innerHeight * 2); if (Math.abs(y - letzt) > 5) { setWeg(y > letzt && y > 160); letzt = y; } };
    addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => { document.documentElement.style.overflow = offen ? "hidden" : ""; const k = (e: KeyboardEvent) => e.key === "Escape" && setOffen(false); addEventListener("keydown", k); return () => { removeEventListener("keydown", k); document.documentElement.style.overflow = ""; }; }, [offen]);
  const ziel = w.extern ? { target: "_blank", rel: "noopener" } : {}; const adresse = handlung === "angebot" ? w.angebot : w.gespraech; const tun = t.handlung[handlung].titel;
  return (
    <>
      <div className={`fl-leiste ${weg && !offen ? "weg" : ""} ${glas && !offen ? "glas" : ""}`}>
        <a className="marke" href={w.start} aria-label={t.marke}><img src={`${w.bilder}/fiaon-global-wortmarke-weiss.svg`} alt="FIAON Global" /></a>
        <a className="ruf" href={adresse} {...ziel}>{tun}</a>
        <button type="button" aria-expanded={offen} aria-controls="fl-menue" onClick={() => setOffen(!offen)}>{offen ? t.schliessen : t.leistungen}<i aria-hidden="true" /></button>
      </div>
      <nav id="fl-menue" className={`fl-menue ${offen ? "offen" : ""}`} aria-label={t.menue} aria-hidden={!offen}>
        <div className="gruppen">{menue.map((x, i) => <button type="button" key={x.id} className={i === g ? "an" : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setG(i)} onFocus={() => setG(i)} onClick={() => setG(i)}>{x.name}</button>)}<a className="alle" href={w.uebersicht} onClick={() => setOffen(false)}>{t.alle}<Pfeil /></a></div>
        <div className="rechts">{offen && menue.map((x, i) => <img key={x.id} src={b(x.bild)} alt="" className={i === g ? "an" : ""} />)}<ul>{vz.felderVon(menue[g].id).map((f) => <li key={f.slug}><a href={w.zu(f.slug)} onClick={() => setOffen(false)}><b>{f.name}</b><span>{f.zeile}</span></a></li>)}</ul></div>
      </nav>
      <a className={`fl-hand ${hand && !offen ? "da" : ""}`} href={adresse} {...ziel}>{tun}<Pfeil /></a>
    </>
  );
}
/** Der kleine Fuß der Vorschau. Auf fiaon.com steht stattdessen der Fuß von FIAON Global (pages/site/feld-seite.tsx). */
export function Fuss() {
  const w = useWelt(); const t = useWorte(); const vz = useVz(); const f = "https://www.fiaon.com";
  return (
    <footer className="fl-fuss"><div className="spalten">{[...vz.gruppen, ...vz.gruppenWeitere].map((g) => <div key={g.id}><h3>{g.name}</h3><ul>{vz.felderVon(g.id).map((x) => <li key={x.slug}><a href={w.zu(x.slug)}>{x.kurz}</a></li>)}</ul></div>)}</div>
      <div className="unten"><span>{t.fuss.firma}</span><a href={`${f}/impressum?bereich=business`}>{t.fuss.impressum}</a><a href={`${f}/datenschutz?bereich=business`}>{t.fuss.datenschutz}</a>{w.schwester && <a href={w.schwester} hrefLang={w.sprache === "en" ? "de" : "en"}>{t.fuss.andere}</a>}<span>{t.fuss.ki}</span></div></footer>
  );
}
