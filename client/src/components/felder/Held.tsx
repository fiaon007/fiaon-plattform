// DIE BÜHNE OBEN — sechs Formen (E-633). Unten zwei Glasfelder: links die Handlung, rechts das Werkzeug der Seite.
import { useState, type CSSProperties } from "react";
import type { FeldSeite } from "@shared/fiaon-felder/typen";
import { Blatt } from "./Blatt";
import { Pfeil, Szene, Worte, ruhig, useBild, useDa, useWelt, useWorte } from "./welt";

/** Wörter steigen nacheinander auf; die Schriftgröße richtet sich nach dem längsten Wort. */
function Haupt({ h1, h1b }: { h1: string; h1b?: string }) {
  const laenge = Math.max(...`${h1} ${h1b ?? ""}`.split(/\s+/).map((w) => w.replace(/\u00ad/g, "").length));
  return <h1 style={{ "--lang": Math.max(9, laenge) } as CSSProperties}><Worte text={h1} />{h1b && <span className="h1b"><Worte text={h1b} ab={h1.split(" ").length} /></span>}</h1>;
}
function Felder({ s }: { s: FeldSeite }) {
  const w = useWelt(); const t = useWorte(); const h = t.handlung[s.handlung ?? "gespraech"];
  return (
    <div className="fl-zwei">
      <a className="hell" href={s.handlung === "angebot" ? w.angebot : w.gespraech} {...(w.extern ? { target: "_blank", rel: "noopener" } : {})}><span className="t"><b>{h.titel}</b><span>{h.zeile}</span></span><i aria-hidden="true"><Pfeil /></i></a>
      <a className="dunkel" href="#werkzeug" onClick={(e) => { e.preventDefault(); document.getElementById("werkzeug")?.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth" }); }}><span className="t"><em>{t.auge.werkzeug}</em><b>{s.held.werkzeug.titel}</b><span>{s.held.werkzeug.zeile}</span></span><i aria-hidden="true"><Pfeil runter /></i></a>
    </div>
  );
}
export default function Held({ s, krume }: { s: FeldSeite; krume: { gruppe: string; name: string } }) {
  const h = s.held; const w = useWelt(); const t = useWorte(); const b = useBild(); const da = useDa<HTMLDivElement>(); const [offen, setOffen] = useState(0);
  const erstes = s.abschnitte.find((a) => a.art === "exponat");
  return (
    <header className={`fl-held f-${h.form}${h.bilder?.some((x) => x.nachweis) ? " portraet" : ""}${Math.max(h.h1.length, h.h1b?.length ?? 0) > 16 ? " lang" : ""}`} data-ton="nacht">
      {h.form === "geteilt" && h.bilder ? (
        <div className="fl-tafeln">{h.bilder.map((x, i) => {
          const inhalt = <><img src={b(x.bild)} alt="" /><span className="t"><b>{x.name}</b><em>{x.zeile}</em></span>{x.nachweis && <small>{x.nachweis}</small>}</>;
          const p = { className: i === offen ? "auf" : "", onMouseEnter: () => setOffen(i), onFocus: () => setOffen(i), style: { "--i": i } as CSSProperties };
          return x.ziel ? <a {...p} key={x.name} href={x.ziel} onClick={(e) => { if (x.ziel!.startsWith("#")) { e.preventDefault(); document.querySelector(x.ziel!)?.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth" }); } }}>{inhalt}</a> : <div {...p} key={x.name}>{inhalt}</div>;
        })}</div>
      ) : <Szene bild={h.bild} film={h.film} alt={h.alt} lage={h.lage} eilig klasse="held-bild" />}
      {h.form === "akte" && erstes && erstes.art === "exponat" && <div className="fl-akte" ref={da} aria-hidden="true">{erstes.punkte.slice(0, 3).reverse().map((p, i, a) => <div key={p.titel} style={{ "--i": a.length - 1 - i } as CSSProperties}><Blatt d={p.blatt} /></div>)}</div>}
      <div className="fl-held-text">
        <p className="fl-krume"><i aria-hidden="true" /><a href={w.uebersicht}>{t.leistungen}</a><span>{krume.gruppe}</span></p>
        <Haupt h1={h.h1} h1b={h.h1b} /><p className="fl-lead">{h.lead}</p>
      </div>
      <Felder s={s} />
    </header>
  );
}
