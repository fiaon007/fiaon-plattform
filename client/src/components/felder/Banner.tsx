// DREI VORSCHLÄGE FÜR DEN BANNER DER STARTSEITE (E-635): 1 „Das Haus“, 2 „Das Panorama“, 3 „Ein Satz“.
// Justin (23.12.2026): „Der Banner muss vom Design her zur Startseite passen.“ Darum trägt er das Gewand der Startseite
// (helles Glasblau, dünne Schrift, Glas-Karten, runde Knöpfe, einmaliger Glanz) und nicht das der Leistungsseiten.
// Alle drei lesen nur das Verzeichnis. Stil: styles/felder-banner.css (eigene Wurzel .lb, ohne felder.css).
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FELDER, GRUPPEN, feld, felderVon, gruppe } from "@shared/fiaon-felder/register";
import { ruhig, useBild, useFahrt, useWelt } from "./welt";
import "@/styles/felder-banner.css";

/** Ist der Banner im Bild? `an`: gerade jetzt (Zeit und Licht laufen), `da`: schon einmal (Auftakt nur einmal). */
function useSichtbar<T extends HTMLElement>() {
  const ref = useRef<T>(null); const [an, setAn] = useState(false); const [da, setDa] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { setAn(e.isIntersecting); if (e.isIntersecting) setDa(true); }, { threshold: 0.3 }); io.observe(el); return () => io.disconnect(); }, []);
  return [ref, an, da] as const;
}
const Pfeil = () => <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
/** Bewegung, die von selbst läuft, lässt sich anhalten (auch ohne Maus). */
const Halt = ({ aus, setAus }: { aus: boolean; setAus: (a: boolean) => void }) => ruhig() ? null : <button type="button" className="lb-halt" aria-pressed={aus} onClick={() => setAus(!aus)}>{aus ? "Bewegung fortsetzen" : "Bewegung anhalten"}</button>;
const Kopf = ({ id, a, b, text, mitte = false }: { id: string; a: string; b: string; text?: string; mitte?: boolean }) => (
  <div className={`lb-kopf ${mitte ? "mitte" : ""}`}><p className="lb-auge">Leistungen</p><h2 className="lb-h2" id={id}><span>{a}</span><em>{b}</em></h2>{text && <p className="lb-lead">{text}</p>}</div>
);
/** Bild, im offenen Feld mit stillem Film darüber (läuft nur im Bild und nur mit erlaubter Bewegung). */
function Bild({ bild, film }: { bild: string; film?: boolean }) {
  const b = useBild(); const { bilder } = useWelt(); const v = useRef<HTMLVideoElement>(null); const [laeuft, setLaeuft] = useState(false);
  useEffect(() => { const el = v.current; if (!el) return; if (!film || ruhig()) { el.pause(); setLaeuft(false); return; } if (!el.src) el.src = `${bilder}/${bild}.mp4`; el.play().then(() => setLaeuft(true)).catch(() => {}); }, [film, bild, bilder]);
  return <div className="lb-bild"><img src={b(bild)} srcSet={`${b(bild, true)} 960w, ${b(bild)} 2200w`} sizes="(max-width:900px) 100vw, 60vw" alt="" loading="lazy" decoding="async" /><video ref={v} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} className={laeuft ? "an" : ""} /></div>;
}

/** 1 — DAS HAUS: jede Leistung ein Fenster aus Glas. Das Licht wandert von Fenster zu Fenster. */
export function BannerHaus() {
  const w = useWelt(); const b = useBild(); const [ref, an, da] = useSichtbar<HTMLElement>(); const [aktiv, setAktiv] = useState("us-firmengruendung"); const [etage, setEtage] = useState<string | null>(null); const [ruht, setRuht] = useState(false); const [aus, setAus] = useState(false);
  useEffect(() => { if (!an || ruht || aus || ruhig()) return; const id = setInterval(() => setAktiv((a) => { const l = etage ? felderVon(etage) : FELDER; return l[(l.findIndex((f) => f.slug === a) + 1) % l.length].slug; }), 2600); return () => clearInterval(id); }, [an, ruht, aus, etage]);
  const f = feld(aktiv); const ziel = w.extern ? { target: "_blank", rel: "noopener" } : {};
  return (
    <section className={`lb lb-haus ${da ? "an" : ""}`} ref={ref} aria-labelledby="lb-haus-h" onMouseLeave={() => setRuht(false)}>
      <div className="lb-rahmen">
        <div className="lh-text">
          <Kopf id="lb-haus-h" a="Ein Haus." b="Dreiundzwanzig Leistungen." text="FIAON begleitet Unternehmen aus Europa und den USA: von der Gesellschaft bis zur Nachfolge, mit einem Ansprechpartner." />
          <a className="lh-jetzt lb-glas" href={w.zu(f.slug)}><span key={f.slug}><i className="lb-auge">{gruppe(f.gruppe).name}</i><b>{f.name}</b><small>{f.zeile}</small></span><em className="lb-text">Leistung ansehen<Pfeil /></em></a>
          <Halt aus={aus} setAus={setAus} />
        </div>
        <div className="lh-rechts">
          <div className="lh-felder" role="group" aria-label="Felder">{GRUPPEN.map((g) => <button type="button" className="lb-pille" key={g.id} aria-pressed={etage === g.id} onClick={() => { const neu = etage === g.id ? null : g.id; setEtage(neu); setRuht(false); if (neu) setAktiv(felderVon(neu)[0].slug); }}>{g.name}</button>)}</div>
          <div className="lh-gitter">{FELDER.map((x, i) => (
          <a href={w.zu(x.slug)} key={x.slug} aria-label={x.name} className={`${x.haupt ? "gross" : ""} ${x.slug === aktiv ? "hell" : ""} ${etage && x.gruppe !== etage ? "aus" : ""}`} style={{ "--i": (i * 7) % 23 } as CSSProperties} onMouseEnter={() => { setAktiv(x.slug); setRuht(true); }} onFocus={() => { setAktiv(x.slug); setRuht(true); }}>
            <img src={b(x.bild, !x.haupt)} alt="" style={{ objectPosition: x.lage }} loading="lazy" decoding="async" />{x.haupt && <span>{x.name}</span>}</a>
        ))}<a className="lh-tuer" href={w.gespraech} {...ziel} aria-label="Gespräch vereinbaren" style={{ "--i": 23 } as CSSProperties}><span>Gespräch<i> vereinbaren</i></span><Pfeil /></a></div></div>
      </div>
    </section>
  );
}

/** 2 — DAS PANORAMA: sieben Tafeln, eine offen. Wandert von selbst weiter, hält bei Berührung an. */
export function BannerPanorama() {
  const w = useWelt(); const [ref, an, da] = useSichtbar<HTMLElement>(); const [i, setI] = useState(0); const [halt, setHalt] = useState(false); const [aus, setAus] = useState(false);
  useEffect(() => { if (!an || halt || aus || ruhig()) return; const id = setTimeout(() => setI((i + 1) % GRUPPEN.length), 6500); return () => clearTimeout(id); }, [i, an, halt, aus]);
  return (
    <section className={`lb lb-panorama ${da ? "an" : ""} ${an ? "laeuft" : ""} ${halt || aus ? "halt" : ""}`} ref={ref} aria-labelledby="lb-pan-h">
      <div className="lb-rahmen">
        <Kopf id="lb-pan-h" mitte a="Dreiundzwanzig Leistungen" b="in sieben Feldern." />
        <div className="lp-zeile"><a className="lb-text" href={w.uebersicht}>Alle Leistungen<Pfeil /></a><Halt aus={aus} setAus={setAus} /></div>
        <div className="lp-streifen" onMouseEnter={() => setHalt(true)} onMouseLeave={() => setHalt(false)}>{GRUPPEN.map((g, k) => { const l = felderVon(g.id); return (
          <div key={g.id} className={`lp-tafel ${k === i ? "offen" : ""}`} onMouseEnter={() => setI(k)} style={{ "--k": k } as CSSProperties}>
            <Bild bild={g.bild} film={k === i && an} />
            <button type="button" aria-expanded={k === i} aria-controls={`lp-${g.id}`} onClick={() => setI(k)} onFocus={() => setI(k)}><span>{g.name}</span></button>
            <div className="lp-fach"><div className="lp-inhalt lb-glas" id={`lp-${g.id}`} aria-hidden={k !== i}><h3 className="lb-auge">{g.name}</h3><p>{g.satz}</p><ul>{l.map((f, n) => <li key={f.slug} style={{ "--n": n } as CSSProperties} className={f.haupt ? "haupt" : ""}><a href={w.zu(f.slug)} tabIndex={k === i ? 0 : -1}><b>{f.name}</b><Pfeil /></a></li>)}</ul><i className="lp-zeit" aria-hidden="true" /></div></div>
          </div>); })}</div>
      </div>
    </section>
  );
}

/** 3 — EIN SATZ: alle Leistungen als ein einziger Satz. Beim Scrollen wandert das Licht hindurch, die Glas-Karte daneben zeigt die Leistung. */
export function BannerSatz() {
  const w = useWelt(); const b = useBild(); const [aktiv, setAktiv] = useState(0); const zeiger = useRef(false);
  const fahrt = useFahrt<HTMLElement>((_, k) => { if (!zeiger.current) setAktiv(Math.min(FELDER.length - 1, Math.floor(k * FELDER.length * 0.999))); });
  const f = FELDER[aktiv]; const bilder = Array.from(new Set([Math.max(0, aktiv - 1), aktiv, Math.min(FELDER.length - 1, aktiv + 1)]));
  return (
    <section className="lb lb-satz an" ref={fahrt} aria-labelledby="lb-satz-h"><div className="ls-halt"><div className="lb-rahmen">
      <div className="ls-links"><h2 className="lb-auge" id="lb-satz-h">Dreiundzwanzig Leistungen</h2>
        <p className="ls-satz" onMouseLeave={() => { zeiger.current = false; }}><span className="ls-wir">Wir </span>{FELDER.map((x, i) => <span key={x.slug}><a href={w.zu(x.slug)} className={`${i === aktiv ? "an" : ""} ${x.haupt ? "haupt" : ""}`} onMouseEnter={() => { zeiger.current = true; setAktiv(i); }} onFocus={() => setAktiv(i)}>{x.verb}</a>{i < FELDER.length - 2 ? ", " : i === FELDER.length - 2 ? " und " : "."}</span>)}</p></div>
      <a className="ls-karte lb-glas" href={w.zu(f.slug)} tabIndex={-1} aria-hidden="true">
        <span className="ls-bilder">{bilder.map((k) => <img key={FELDER[k].slug} className={k === aktiv ? "an" : ""} src={b(FELDER[k].bild, true)} alt="" style={{ objectPosition: FELDER[k].lage }} decoding="async" />)}</span>
        <span className="ls-text" key={f.slug}><i className="lb-auge">{gruppe(f.gruppe).name}</i><b>{f.name}</b><small>{f.zeile}</small></span>
        <em className="lb-knopf">Leistung ansehen<Pfeil /></em>
        <i className="ls-lauf" style={{ "--p": (aktiv + 1) / FELDER.length } as CSSProperties} />
      </a>
    </div></div></section>
  );
}
