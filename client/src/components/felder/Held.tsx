// DIE BÜHNE OBEN — sechs Formen (E-633). Unten zwei Glasfelder: links die Handlung, rechts das Werkzeug der Seite.
import { useState, type CSSProperties } from "react";
import type { FeldSeite } from "@shared/fiaon-felder/typen";
import { Blatt } from "./Blatt";
import { Pfeil, Szene, Worte, istPortraet, springe, useBild, useDa, useWelt, useWorte } from "./welt";

/** Wörter steigen nacheinander auf; die Schriftgröße richtet sich nach dem längsten Wort. */
function Haupt({ h1, h1b }: { h1: string; h1b?: string }) {
  const laenge = Math.max(...`${h1} ${h1b ?? ""}`.split(/\s+/).map((w) => w.replace(/\u00ad/g, "").length));
  return <h1 style={{ "--lang": Math.max(9, laenge) } as CSSProperties}><Worte text={h1} />{h1b && <span className="h1b"><Worte text={h1b} ab={h1.split(" ").length} /></span>}</h1>;
}
/** Zwei Wege aus der Bühne: die Prüfung und das Werkzeug der Seite. Seit dem 02.01.2027 Knöpfe wie auf allen Seiten, vorher zwei große Glasfelder. */
export function Taten({ haupt, zweit }: { haupt: { text: string; href: string; extern?: boolean }; zweit: { text: string; ziel: string } }) {
  return (
    <p className="fl-taten"><a className="fl-knopf" href={haupt.href} {...(haupt.extern ? { target: "_blank", rel: "noopener" } : {})}>{haupt.text}<Pfeil /></a>
      <a className="fl-knopf zweit" href={`#${zweit.ziel}`} onClick={(e) => { e.preventDefault(); springe(document.getElementById(zweit.ziel)); }}>{zweit.text}<Pfeil runter /></a></p>
  );
}
export default function Held({ s, krume }: { s: FeldSeite; krume: { gruppe: string; name: string } }) {
  const h = s.held; const w = useWelt(); const t = useWorte(); const b = useBild(); const da = useDa<HTMLDivElement>(); const [offen, setOffen] = useState(0);
  const erstes = s.abschnitte.find((a) => a.art === "exponat");
  return (
    <header className={`fl-held f-${h.form}${h.bilder?.some((x) => x.nachweis) ? " portraet" : ""}${Math.max(h.h1.length, h.h1b?.length ?? 0) > 16 ? " lang" : ""}`} data-ton="nacht" data-bild={h.bild}>
      {h.form === "geteilt" && h.bilder ? (
        <div className="fl-tafeln">{h.bilder.map((x, i) => {
          const inhalt = <><img src={b(istPortraet(x.bild) ? x.bild : `${x.bild}-h`)} alt="" /><span className="t"><b>{x.name}</b><em>{x.zeile}</em></span>{x.nachweis && <small>{x.nachweis}</small>}</>;
          const p = { className: i === offen ? "auf" : "", onMouseEnter: () => setOffen(i), onFocus: () => setOffen(i), style: { "--i": i } as CSSProperties };
          return x.ziel ? <a {...p} key={x.name} href={x.ziel} onClick={(e) => { if (x.ziel!.startsWith("#")) { e.preventDefault(); springe(document.querySelector(x.ziel!)); } }}>{inhalt}</a> : <div {...p} key={x.name}>{inhalt}</div>;
        })}</div>
      ) : <Szene bild={h.bild} film={h.film} alt={h.alt} lage={h.lage} lageHandy={h.lageHandy} eilig klasse="held-bild" />}
      {h.form === "akte" && erstes && erstes.art === "exponat" && <div className="fl-akte" ref={da} aria-hidden="true">{erstes.punkte.slice(0, 3).reverse().map((p, i, a) => <div key={p.titel} style={{ "--i": a.length - 1 - i } as CSSProperties}><Blatt d={p.blatt} /></div>)}</div>}
      <div className="fl-held-text">
        <p className="fl-krume"><a href={w.uebersicht}>{t.leistungen}</a><span>{krume.gruppe}</span></p>
        <Haupt h1={h.h1} h1b={h.h1b} /><p className="fl-lead">{h.lead}</p>
        <Taten haupt={{ text: t.handlung.angebot.titel, href: w.angebot, extern: w.extern }} zweit={{ text: h.werkzeug.titel, ziel: "werkzeug" }} />
      </div>
    </header>
  );
}
