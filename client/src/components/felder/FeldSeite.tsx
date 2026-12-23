// EINE LEISTUNGSSEITE IM A-STIL (E-633): Bühne, Abschnitte aus den Daten, verwandte Leistungen, Schluss mit Team.
import type { ReactNode } from "react";
import type { FeldSeite as Daten } from "@shared/fiaon-felder/typen";
import { AbschnittAnsicht } from "./Abschnitte";
import Held from "./Held";
import { Fuss, Kopf } from "./Rahmen";
import { Pfeil, Szene, useBild, useDa, useVz, useWelt, useWorte } from "./welt";
import "@/styles/felder.css";

const TEAM = [["justin", "Justin Schwarzott"], ["florentine", "Florentine Lombardi"], ["daniel", "Daniel Stripling"]] as const;

export function Schluss({ h2, text, bild, handlung = "gespraech" }: { h2: string; text: string; bild: string; handlung?: "gespraech" | "angebot" }) {
  const w = useWelt(); const t = useWorte(); const da = useDa<HTMLDivElement>();
  return (
    <section className="fl-schluss" data-ton="nacht"><Szene bild={bild} />
      <div className="worte auf" ref={da}><h2>{h2}</h2><p>{text}</p><a className="fl-knopf" href={handlung === "angebot" ? w.angebot : w.gespraech} {...(w.extern ? { target: "_blank", rel: "noopener" } : {})}>{t.handlung[handlung].titel}<Pfeil /></a></div>
      <div className="fl-team">{TEAM.map(([k, n]) => <figure key={k}><img src={`${w.bilder}/${k}.jpg`} alt={t.portraet(n, k === "justin")} loading="lazy" /><figcaption><b>{n}</b>{t.team[k].split(" · ").map((z) => <span key={z}>{z}</span>)}{k === "justin" && <span>{t.portraetKi}</span>}</figcaption></figure>)}</div>
    </section>
  );
}
export default function FeldSeite({ s, fuss }: { s: Daten; fuss?: ReactNode }) {
  const vz = useVz(); const f = vz.feld(s.slug); const w = useWelt(); const t = useWorte(); const b = useBild();
  return (
    <div className="fl" lang={w.sprache}><Kopf handlung={s.handlung} />
      <main id="inhalt"><Held s={s} krume={{ gruppe: vz.gruppe(f.gruppe).name, name: f.name }} />
        {s.abschnitte.map((a, i) => <AbschnittAnsicht key={i} a={a} slug={s.slug} />)}
        <section className="fl-verwandt" data-ton="nacht"><h2>{t.passt}</h2><div className="fl-tri">{s.verwandt.map((k) => { const v = vz.feld(k); return <a key={k} href={w.zu(k)}><img src={b(v.bild)} alt="" style={{ objectPosition: v.lage }} loading="lazy" /><div><b>{v.name}</b><span>{v.zeile}</span></div></a>; })}</div></section>
        <Schluss {...s.schluss} handlung={s.handlung} />
        {s.quellen && <section className="fl-quellen"><p>{t.quellen}</p><ul>{s.quellen.map((q) => <li key={q.url}><a href={q.url} target="_blank" rel="noopener">{q.titel}</a></li>)}</ul></section>}
      </main>{fuss ?? <Fuss />}
    </div>
  );
}
