// EINE LEISTUNGSSEITE IM A-STIL (E-633): Bühne, Abschnitte aus den Daten, verwandte Leistungen, Schluss mit Team.
import { feld, gruppe } from "@shared/fiaon-felder/register";
import type { FeldSeite as Daten } from "@shared/fiaon-felder/typen";
import { AbschnittAnsicht } from "./Abschnitte";
import Held, { HANDLUNG } from "./Held";
import { Fuss, Kopf } from "./Rahmen";
import { Pfeil, Szene, useBild, useDa, useWelt } from "./welt";
import "@/styles/felder.css";

const TEAM = [["justin", "Justin Schwarzott", "Gründer · Geschäftsführer"], ["florentine", "Florentine Lombardi", "Geschäftsführerin"], ["daniel", "Daniel Stripling", "Gesellschafter · Leitung Vertrieb"]] as const;

export function Schluss({ h2, text, bild, handlung = "gespraech" }: { h2: string; text: string; bild: string; handlung?: "gespraech" | "angebot" }) {
  const w = useWelt(); const da = useDa<HTMLDivElement>();
  return (
    <section className="fl-schluss" data-ton="nacht"><Szene bild={bild} />
      <div className="worte auf" ref={da}><h2>{h2}</h2><p>{text}</p><a className="fl-knopf" href={handlung === "angebot" ? w.angebot : w.gespraech} {...(w.extern ? { target: "_blank", rel: "noopener" } : {})}>{HANDLUNG[handlung].titel}<Pfeil /></a></div>
      <div className="fl-team">{TEAM.map(([k, n, r]) => <figure key={k}><img src={`${w.bilder}/${k}.jpg`} alt={k === "justin" ? `Porträt ${n}, mit KI aus echten Fotos erstellt` : `Porträt ${n}`} loading="lazy" /><figcaption><b>{n}</b>{r.split(" · ").map((z) => <span key={z}>{z}</span>)}{k === "justin" && <span>Porträt mit KI erstellt</span>}</figcaption></figure>)}</div>
    </section>
  );
}
export default function FeldSeite({ s }: { s: Daten }) {
  const f = feld(s.slug); const w = useWelt(); const b = useBild();
  return (
    <div className="fl"><Kopf handlung={s.handlung} />
      <main><Held s={s} krume={{ gruppe: gruppe(f.gruppe).name, name: f.name }} />
        {s.abschnitte.map((a, i) => <AbschnittAnsicht key={i} a={a} slug={s.slug} />)}
        <section className="fl-verwandt" data-ton="nacht"><h2>Das passt dazu.</h2><div className="fl-tri">{s.verwandt.map((k) => { const v = feld(k); return <a key={k} href={w.zu(k)}><img src={b(v.bild)} alt="" style={{ objectPosition: v.lage }} loading="lazy" /><div><b>{v.name}</b><span>{v.zeile}</span></div></a>; })}</div></section>
        <Schluss {...s.schluss} handlung={s.handlung} />
        {s.quellen && <section className="fl-quellen"><p>Quellen dieser Seite, Stand Dezember 2026</p><ul>{s.quellen.map((q) => <li key={q.url}><a href={q.url} target="_blank" rel="noopener">{q.titel}</a></li>)}</ul></section>}
      </main><Fuss />
    </div>
  );
}
