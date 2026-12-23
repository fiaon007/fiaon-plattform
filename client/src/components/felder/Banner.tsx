// DREI VORSCHLÄGE FÜR DEN BANNER DER STARTSEITE (E-633): 1 „Das Haus“, 2 „Das Panorama“, 3 „Ein Satz“. Alle lesen nur das Verzeichnis.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FELDER, GRUPPEN, feld, felderVon, gruppe } from "@shared/fiaon-felder/register";
import { Pfeil, Szene, ruhig, useBild, useDa, useFahrt, useWelt } from "./welt";
import "@/styles/felder.css"; import "@/styles/felder-banner.css";

/** Ist der Banner im Bild? Dann erst laufen Zeit und Licht. */
function useSichtbar<T extends HTMLElement>() { const ref = useRef<T>(null); const [an, setAn] = useState(false); useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => setAn(e.isIntersecting), { threshold: 0.35 }); io.observe(el); return () => io.disconnect(); }, []); return [ref, an] as const; }

/** Bewegung, die von selbst läuft, lässt sich anhalten (auch ohne Maus). */
const Halt = ({ aus, setAus }: { aus: boolean; setAus: (a: boolean) => void }) => ruhig() ? null : <button type="button" className="bn-halt" aria-pressed={aus} onClick={() => setAus(!aus)}>{aus ? "Bewegung fortsetzen" : "Bewegung anhalten"}</button>;

/** 1 — DAS HAUS: jede Leistung ein Fenster. Es wird Abend, die Fenster gehen an. */
export function BannerHaus() {
  const w = useWelt(); const b = useBild(); const [ref, an] = useSichtbar<HTMLElement>(); const [aktiv, setAktiv] = useState("us-firmengruendung"); const [etage, setEtage] = useState<string | null>(null); const [ruht, setRuht] = useState(false); const [aus, setAus] = useState(false);
  useEffect(() => { if (!an || ruht || aus || ruhig()) return; const id = setInterval(() => setAktiv((a) => { const l = etage ? felderVon(etage) : FELDER; return l[(l.findIndex((f) => f.slug === a) + 1) % l.length].slug; }), 2600); return () => clearInterval(id); }, [an, ruht, aus, etage]);
  const f = feld(aktiv);
  return (
    <section className={`fl bn-haus ${an ? "abend" : ""}`} ref={ref} data-ton="nacht" onMouseLeave={() => setRuht(false)}>
      <div className="bh-text">
        <div><h2>Ein Haus.<br /><span>Dreiundzwanzig Leistungen.</span></h2><p>FIAON begleitet Unternehmen aus Europa und den USA: von der Gesellschaft bis zur Nachfolge, mit einem Ansprechpartner.</p></div>
        <div className="bh-jetzt" aria-live="off"><p>{gruppe(f.gruppe).name}</p><a href={w.zu(f.slug)} key={f.slug}><b>{f.name}</b><span>{f.zeile}</span><em>Leistung ansehen<Pfeil /></em></a></div>
        <div className="bh-etagen" role="group" aria-label="Felder">{GRUPPEN.map((g) => <button type="button" key={g.id} aria-pressed={etage === g.id} onClick={() => { const neu = etage === g.id ? null : g.id; setEtage(neu); setRuht(false); if (neu) setAktiv(felderVon(neu)[0].slug); }}>{g.name}</button>)}<Halt aus={aus} setAus={setAus} /></div>
      </div>
      <div className="bh-front"><div className="bh-gitter">{FELDER.map((x, i) => (
        <a href={w.zu(x.slug)} key={x.slug} aria-label={x.name} className={`${x.haupt ? "gross-f" : ""} ${x.slug === aktiv ? "hell" : ""} ${etage && x.gruppe !== etage ? "aus" : ""}`} style={{ "--i": (i * 7) % 23 } as CSSProperties} onMouseEnter={() => { setAktiv(x.slug); setRuht(true); }} onFocus={() => { setAktiv(x.slug); setRuht(true); }}>
          <img src={b(x.bild, !x.haupt)} alt="" style={{ objectPosition: x.lage }} loading="lazy" />{x.haupt && <span>{x.name}</span>}</a>
      ))}<a className="tuer" href={w.gespraech} aria-label="Gespräch vereinbaren"><span>Gespräch<br />vereinbaren</span></a></div></div>
    </section>
  );
}

/** 2 — DAS PANORAMA: sieben Filme, einer offen. Wandert von selbst weiter, hält bei Berührung an. */
export function BannerPanorama() {
  const w = useWelt(); const [ref, an] = useSichtbar<HTMLElement>(); const [i, setI] = useState(0); const [halt, setHalt] = useState(false); const [aus, setAus] = useState(false);
  useEffect(() => { if (!an || halt || aus || ruhig()) return; const id = setTimeout(() => setI((i + 1) % GRUPPEN.length), 6500); return () => clearTimeout(id); }, [i, an, halt, aus]);
  return (
    <section className={`fl bn-panorama ${an ? "an" : ""} ${halt || aus ? "halt" : ""}`} ref={ref} data-ton="nacht" onMouseEnter={() => setHalt(true)} onMouseLeave={() => setHalt(false)}>
      <div className="bp-kopf"><h2>Dreiundzwanzig Leistungen in sieben Feldern.</h2><div><Halt aus={aus} setAus={setAus} /><a href={w.uebersicht}>Alle Leistungen<Pfeil /></a></div></div>
      <div className="bp-streifen">{GRUPPEN.map((g, k) => { const l = felderVon(g.id); return (
        <div key={g.id} className={k === i ? "offen" : ""} onMouseEnter={() => setI(k)} style={{ "--k": k } as CSSProperties}>
          <Szene bild={g.bild} film={k === i ? g.bild : undefined} />
          <button type="button" aria-expanded={k === i} aria-controls={`bp-${g.id}`} onClick={() => setI(k)} onFocus={() => setI(k)}><span>{g.name}</span></button>
          <div className="bp-inhalt" id={`bp-${g.id}`} aria-hidden={k !== i}><h3>{g.name}</h3><p>{g.satz}</p><ul>{l.map((f, n) => <li key={f.slug} style={{ "--n": n } as CSSProperties} className={f.haupt ? "haupt" : ""}><a href={w.zu(f.slug)} tabIndex={k === i ? 0 : -1}><b>{f.name}</b><Pfeil /></a></li>)}</ul></div>
          <i className="bp-zeit" aria-hidden="true" />
        </div>); })}</div>
    </section>
  );
}

/** 3 — EIN SATZ: alle Leistungen als ein einziger Satz. Beim Scrollen wandert das Licht hindurch, dahinter wechselt der Film. */
export function BannerSatz() {
  const w = useWelt(); const [aktiv, setAktiv] = useState(0); const zeiger = useRef(false);
  const fahrt = useFahrt<HTMLElement>((_, k) => { if (!zeiger.current) setAktiv(Math.min(FELDER.length - 1, Math.floor(k * FELDER.length * 0.999))); });
  const f = FELDER[aktiv]; const bilder = Array.from(new Set([Math.max(0, aktiv - 1), aktiv, Math.min(FELDER.length - 1, aktiv + 1)]));
  return (
    <section className="fl bn-satz" ref={fahrt} data-ton="nacht"><div className="bs-halt">
      <div className="bs-bilder" aria-hidden="true">{bilder.map((k) => <div key={FELDER[k].slug} className={k === aktiv ? "an" : ""}><Szene bild={FELDER[k].bild} film={k === aktiv && FELDER[k].bild !== "nacht" ? (FELDER[k].film ?? FELDER[k].bild) : undefined} lage={FELDER[k].lage} /></div>)}</div>
      <p className="bs-satz" onMouseLeave={() => { zeiger.current = false; }}><span className="bs-wir">Wir </span>{FELDER.map((x, i) => <span key={x.slug}><a href={w.zu(x.slug)} className={`${i === aktiv ? "an" : ""} ${x.haupt ? "haupt" : ""}`} onMouseEnter={() => { zeiger.current = true; setAktiv(i); }} onFocus={() => setAktiv(i)}>{x.verb}</a>{i < FELDER.length - 2 ? ", " : i === FELDER.length - 2 ? " und " : "."}</span>)}</p>
      <div className="bs-fuss"><span key={f.slug}>{f.zeile}</span><a href={w.zu(f.slug)}>{f.name}<Pfeil /></a></div>
    </div></section>
  );
}
