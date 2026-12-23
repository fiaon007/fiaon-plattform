// DIE ÜBERSICHT „BERATUNGSFELDER“ (E-633): Haus der 23 Leistungen — Wegweiser, zwei Hauptthemen, sieben Felder. Ohne Honorare (Justin, 23.12.2026).
import { useState } from "react";
import { Schluss } from "./FeldSeite";
import { Fuss, Kopf } from "./Rahmen";
import type { ReactNode } from "react";
import { Pfeil, Szene, ruhig, useBild, useDa, useFahrt, useMitte, useVz, useWelt, useWorte } from "./welt";
import { ANLASS_LEISTUNGEN } from "@shared/fiaon-felder/worte";
import { UEBERSICHT_TEXTE } from "@shared/fiaon-felder/global";
import { AbschnittAnsicht } from "./Abschnitte";
import "@/styles/felder.css"; import "@/styles/felder-uebersicht.css";

function Wegweiser() {
  const w = useWelt(); const t = useWorte().uebersicht; const vz = useVz(); const b = useBild(); const [i, setI] = useState(0); const s = ANLASS_LEISTUNGEN[i]; const erste = vz.feld(s[0]);
  return (
    <section className="fl-ab ub-weg t-tiefe" id="wegweiser" data-ton="tiefe"><div className="fl-kopf"><h2>{t.wegH2}</h2><p>{t.wegLead}</p></div>
      <div className="ub-gitter"><div className="ub-saetze" role="tablist" aria-label={t.anlaesseName}>{t.anlaesse.map(([x], k) => <button type="button" role="tab" aria-selected={k === i} aria-controls="ub-antwort" key={x} onClick={() => { setI(k); if (innerWidth < 900) setTimeout(() => document.getElementById("ub-antwort")?.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth", block: "center" }), 60); }}>{x}</button>)}</div>
        <div className="ub-antwort" id="ub-antwort" role="tabpanel" aria-live="polite" key={i}><a className="erste" href={w.zu(erste.slug)}><Szene bild={erste.bild} film={erste.bild === "nacht" ? undefined : erste.film ?? erste.bild} lage={erste.lage} /><div><p>{t.anlaesse[i][1]}</p><b>{erste.name}</b><span>{erste.zeile}</span><Pfeil /></div></a>
          <div className="dann">{s.slice(1).map((k) => { const f = vz.feld(k); return <a key={k} href={w.zu(k)}><img src={b(f.bild, true)} alt="" style={{ objectPosition: f.lage }} /><span>{f.name}</span></a>; })}</div></div></div>
    </section>
  );
}
function Haupt() {
  const w = useWelt(); const t = useWorte(); const vz = useVz(); const f = useFahrt<HTMLElement>();
  return <section className="ub-haupt" ref={f} data-ton="nacht">{vz.felder.filter((x) => x.haupt).map((x) => <a key={x.slug} href={w.zu(x.slug)}><Szene bild={x.bild} film={x.film ?? x.bild} /><div><h2>{x.name}</h2><p>{x.zeile}</p><span>{t.ansehen}<Pfeil /></span></div></a>)}</section>;
}
function Felder() {
  const w = useWelt(); const vz = useVz(); const { gruppen: GRUPPEN, felder: FELDER, feld, felderVon } = vz; const b = useBild(); const [aktiv, ref] = useMitte(GRUPPEN.length); const [blick, setBlick] = useState<string | null>(null);
  const gezeigt = blick ? feld(blick).bild : GRUPPEN[aktiv].bild;
  return (
    <section className="ub-felder" id="felder" data-ton="nacht"><div className="ub-schau" aria-hidden="true">{Array.from(new Set([...GRUPPEN.map((g) => g.bild), ...FELDER.map((x) => x.bild)])).map((x) => <img key={x} src={b(x)} alt="" loading="lazy" className={x === gezeigt ? "an" : ""} />)}</div>
      <div className="ub-liste">{GRUPPEN.map((g, i) => <div key={g.id} ref={ref(i) as never} className={i === aktiv ? "an" : ""}><h2>{g.name}</h2><p>{g.satz}</p><ul>{felderVon(g.id).map((x) => <li key={x.slug}><a href={w.zu(x.slug)} onMouseEnter={() => setBlick(x.slug)} onMouseLeave={() => setBlick(null)} onFocus={() => setBlick(x.slug)} onBlur={() => setBlick(null)}><b>{x.name}</b><span>{x.zeile}</span><Pfeil /></a></li>)}</ul></div>)}</div>
    </section>
  );
}
export default function Uebersicht({ fuss }: { fuss?: ReactNode }) {
  const w = useWelt(); const tw = useWorte(); const t = tw.uebersicht; const vz = useVz(); const u = UEBERSICHT_TEXTE[w.sprache]; const da = useDa<HTMLUListElement>(); const da2 = useDa<HTMLDivElement>(); const f = useFahrt<HTMLElement>(); const ziel = w.extern ? { target: "_blank", rel: "noopener" } : {};
  const hin = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth" }); };
  return (
    <div className="fl" lang={w.sprache}><Kopf />
      <main id="inhalt">
        <header className="fl-held f-weit ub-held" ref={f} data-ton="nacht"><Szene bild="atlantik" alt={t.alt} eilig klasse="held-bild" />
          <div className="fl-held-text"><p className="ub-marke">{t.marke}</p><h1 className="ub-h1"><span>{t.h1a}</span><span className="h1b">{t.h1b}</span></h1><p className="fl-lead">{t.lead}</p></div>
          <div className="fl-zwei"><a className="hell" href={w.gespraech} {...ziel}><b>{tw.handlung.gespraech.titel}</b><span>{tw.handlung.gespraech.zeile}</span><Pfeil /></a><a className="dunkel" href="#wegweiser" onClick={hin("wegweiser")}><b>{t.womit.titel}</b><span>{t.womit.zeile}</span><Pfeil runter /></a></div>
        </header>
        <Haupt /><Wegweiser /><Felder />
        <section className="fl-ab a-grenzen t-tiefe" data-ton="tiefe"><div className="fl-kopf"><h2>{t.gilt}</h2></div><ul className="auf ub-vier" ref={da}>{t.grundsaetze.map(([a, s]) => <li key={a}><h3>{a}</h3><p>{s}</p></li>)}</ul></section>
        <section className="fl-ab ub-weitere t-papier" data-ton="papier"><div className="fl-kopf"><h2>{u.weitereH2}</h2></div><div className="ub-tafel auf" ref={da2}>{vz.gruppenWeitere.map((g) => <div key={g.id}><h3>{g.name}</h3><ul>{vz.felderVon(g.id).map((x) => <li key={x.slug}><a href={w.zu(x.slug)}><span>{x.name}</span><em>{x.zeile}</em></a></li>)}</ul></div>)}</div></section>
        <AbschnittAnsicht a={{ art: "fragen", ton: "nacht", h2: u.fragenH2, fragen: u.fragen.map((x) => ({ ...x })) }} slug="leistungen" />
        <Schluss h2={t.schlussH2} text={t.schlussText} bild="fassade" />
      </main>{fuss ?? <Fuss />}
    </div>
  );
}
