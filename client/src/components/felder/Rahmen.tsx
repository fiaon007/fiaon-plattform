// KOPF, MENÜ, FUSS UND HANDLUNGSLEISTE DER LEISTUNGSSEITEN (E-633; zweisprachig seit E-635; Glaslinie und Lesefortschritt seit E-645)
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { fein } from "./feinsatz";
import { Pfeil, useBild, useVz, useWelt, useWorte } from "./welt";

/** E-679: Kopf und Handy-Knopf sagen auf jeder Leistungsseite „Prüfung starten“ — wie Startseite, Fachseiten und Landingpages. */
export function Kopf() {
  const w = useWelt(); const t = useWorte(); const vz = useVz(); const b = useBild(); const menue = [...vz.gruppen, ...vz.gruppenWeitere];
  const [offen, setOffen] = useState(false); const [g, setG] = useState(0); const [weg, setWeg] = useState(false); const [glas, setGlas] = useState(false); const [hand, setHand] = useState(false);
  useEffect(() => {
    let letzt = scrollY;
    const f = () => { const y = scrollY; setGlas(y > 40); if (Math.abs(y - letzt) > 5) { setWeg(y > letzt && y > 160); letzt = y; } };
    addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);
  // Der schwebende Knopf am Handy zeigt sich nur zwischen Bühne und Schluss — dort stehen dieselben Knöpfe schon im Bild.
  // Er macht auch Platz, solange ein Werkzeug die Mitte des Bildschirms einnimmt: Dort wird getippt, und er läge auf der untersten Zeile.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sicht = new Map<Element, boolean>(); const ziele = Array.from(document.querySelectorAll(".fl-held, .fl-schluss, .fl-fuss, .fg-fuss, footer"));
    const neu = (es: IntersectionObserverEntry[]) => { es.forEach((e) => sicht.set(e.target, e.isIntersecting)); setHand(scrollY > 200 && !Array.from(sicht.values()).some(Boolean)); };
    const io = new IntersectionObserver(neu, { rootMargin: "-8% 0px" }), mitte = new IntersectionObserver(neu, { rootMargin: "-48% 0px" });
    ziele.forEach((z) => io.observe(z)); document.querySelectorAll(".wz-rahmen").forEach((z) => mitte.observe(z)); return () => { io.disconnect(); mitte.disconnect(); };
  }, []);
  // Das offene Menü ist ein eigener Raum: Die Seite dahinter ist stillgelegt (kein Tab hinein), Escape schließt und gibt den Fokus an den Knopf zurück.
  const knopf = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    document.documentElement.style.overflow = offen ? "hidden" : ""; const hinten = Array.from(document.querySelectorAll<HTMLElement>(".fl > main, .fl > footer, .fg-fuss"));
    hinten.forEach((x) => x.toggleAttribute("inert", offen));
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && offen) { setOffen(false); knopf.current?.focus(); } };
    addEventListener("keydown", k); return () => { removeEventListener("keydown", k); document.documentElement.style.overflow = ""; hinten.forEach((x) => x.removeAttribute("inert")); };
  }, [offen]);
  // Eine Gruppe wechselt beim Zeigen mit der Maus und beim Auslösen, nicht schon beim Fokus: sonst erreicht die Tastatur nur die letzte Gruppe.
  // Mit der Tastatur ausgelöst, springt der Fokus in die Liste der Gruppe (am PC rechts, am Handy direkt darunter).
  const wahl = (i: number, e: MouseEvent<HTMLButtonElement>) => { setG(i); if (e.detail !== 0) return; const m = e.currentTarget.closest(".fl-menue"); requestAnimationFrame(() => Array.from(m?.querySelectorAll<HTMLAnchorElement>(".rechts li a, .gr.an .innen a") ?? []).find((a) => a.offsetParent)?.focus()); };
  const ziel = w.extern ? { target: "_blank", rel: "noopener" } : {}; const adresse = w.angebot; const tun = t.handlung.angebot.titel;
  const nr = (i: number) => ({ "--i": i } as CSSProperties);
  return (
    <>
      {/* Wie weit die Seite gelesen ist: eine Haarlinie am oberen Rand, allein vom Browser bewegt (felder.css). */}
      <div className="fl-lese" aria-hidden="true"><i /></div>
      <div className={`fl-leiste ${weg && !offen ? "weg" : ""} ${glas && !offen ? "glas" : ""} ${offen ? "im-menue" : ""}`}>
        <a className="marke" href={w.start} aria-label={t.marke}><img src={`${w.bilder}/fiaon-global-wortmarke-weiss.svg`} alt="FIAON Global" /></a>
        <button type="button" className="wahl" ref={knopf} aria-expanded={offen} aria-controls="fl-menue" onClick={() => setOffen(!offen)}><span>{offen ? t.schliessen : t.leistungen}</span><i aria-hidden="true" /></button>
        <a className="ruf leise" href={w.gespraech} {...ziel}>{t.handlung.gespraech.titel}</a>
        <a className="ruf" href={adresse} {...ziel}>{tun}</a>
      </div>
      <nav id="fl-menue" className={`fl-menue ${offen ? "offen" : ""}`} aria-label={t.menue} aria-hidden={!offen}>
        <div className="gruppen">
          {menue.map((x, i) => (
            <div className={`gr ${i === g ? "an" : ""}`} key={x.id} style={nr(i)}>
              <button type="button" aria-expanded={i === g} onPointerEnter={(e) => e.pointerType === "mouse" && setG(i)} onClick={(e) => wahl(i, e)}>{x.name}</button>
              {/* Am Handy klappt die Liste direkt unter ihrem Feld auf; am PC steht sie rechts im Bild. */}
              <div className="innen"><ul>{vz.felderVon(x.id).map((f) => <li key={f.slug}><a href={w.zu(f.slug)} tabIndex={i === g ? 0 : -1} onClick={() => setOffen(false)}><b>{fein(f.name)}</b><span>{fein(f.zeile)}</span></a></li>)}</ul></div>
            </div>
          ))}
          <p className="unten" style={nr(menue.length)}><a className="alle" href={w.uebersicht} onClick={() => setOffen(false)}>{t.alle}<Pfeil /></a><a href={w.start}>{t.start}</a>{w.schwester && <a href={w.schwester} hrefLang={w.sprache === "en" ? "de" : "en"}>{t.fuss.andere}</a>}</p>
        </div>
        <div className="rechts">
          <div className="schau" aria-hidden="true">{offen && menue.map((x, i) => <img key={x.id} src={b(x.bild)} alt="" className={i === g ? "an" : ""} />)}</div>
          <p className="satz" key={`s${g}`}>{menue[g].satz}</p>
          <ul key={g}>{vz.felderVon(menue[g].id).map((f, i) => <li key={f.slug} style={nr(i)}><a href={w.zu(f.slug)} onClick={() => setOffen(false)}><b>{fein(f.name)}</b><span>{fein(f.zeile)}</span><Pfeil /></a></li>)}</ul>
        </div>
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
