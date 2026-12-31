// EINE LEISTUNGSSEITE IM A-STIL (E-633): Bühne, Wegweiser „Auf dieser Seite“, Abschnitte aus den Daten, verwandte Leistungen, Schluss mit Team.
import { useMemo, type CSSProperties, type ReactNode } from "react";
import type { Abschnitt, FeldSeite as Daten } from "@shared/fiaon-felder/typen";
import { mitPortraitStand } from "@shared/fiaon-portraits";
import { AbschnittAnsicht } from "./Abschnitte";
import { fein, feinsatz } from "./feinsatz";
import Held from "./Held";
import { Fuss, Kopf } from "./Rahmen";
import { Pfeil, Saetze, Szene, springe, useBild, useDa, useVz, useWelt, useWorte, useZeigerlicht } from "./welt";
import "@/styles/felder.css";

const TEAM = [["justin", "Justin Schwarzott"], ["florentine", "Florentine Lombardi"], ["daniel", "Daniel Stripling"]] as const;
/** Abschnittsarten mit eigenem Sprungziel; „werkzeug“ und „umfang“ behalten ihre alten Namen (Verweise von außen). */
const ZIEL: Record<string, string> = { werkzeug: "werkzeug", exponat: "k-ergebnis", weg: "k-ablauf", rollen: "k-aufgaben", umfang: "umfang", vergleich: "k-vergleich", fakten: "k-zahlen", beispiel: "k-beispiel", lagen: "k-anlaesse", grenzen: "k-grenzen", fragen: "k-fragen" };
/** Je Abschnitt das Sprungziel (nur das erste seiner Art bekommt eines). */
export function sprungziele(abschnitte: Abschnitt[]): (string | undefined)[] {
  const gehabt = new Set<string>();
  return abschnitte.map((a) => { if (!ZIEL[a.art] || gehabt.has(a.art)) return undefined; gehabt.add(a.art); return ZIEL[a.art]; });
}
const hin = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); springe(document.getElementById(id)); };

/** „Auf dieser Seite“: die Kapitel in der Reihenfolge der Seite. Steht einmal unter der Bühne und klebt nicht. */
function Inhalt({ abschnitte, ziele }: { abschnitte: Abschnitt[]; ziele: (string | undefined)[] }) {
  const t = useWorte(); const da = useDa<HTMLOListElement>("0px 0px -4% 0px");
  // Trägt ein Abschnitt eine eigene Augenzeile („Die Menschen“), heißt auch sein Sprung so; sonst das Wort seiner Art.
  const kapitel = abschnitte.flatMap((a, i) => (ziele[i] ? [{ id: ziele[i]!, name: a.auge || t.kapitel[a.art] }] : []));
  if (kapitel.length < 3) return null;
  return <nav className="fl-inhalt" aria-label={t.inhalt}><p className="fl-auge">{t.inhalt}</p><ol className="gleit eng" ref={da}>{kapitel.map((k) => <li key={k.id}><a href={`#${k.id}`} onClick={hin(k.id)}>{k.name}</a></li>)}</ol></nav>;
}
/** Alle Fotos, die eine Seite schon zeigt — die Karten darunter nehmen dann das zweite Motiv der Leistung (register.ts, `zweit`). */
function bilderDer(s: Daten): Set<string> {
  const n = new Set([s.held.bild, s.schluss.bild, ...(s.held.bilder ?? []).map((x) => x.bild)]);
  for (const a of s.abschnitte as { bild?: string; punkte?: { bild?: string }[]; schritte?: { bild?: string }[] }[]) for (const x of [a, ...(a.punkte ?? []), ...(a.schritte ?? [])]) if (x.bild) n.add(x.bild);
  return n;
}
function Verwandt({ slugs, schon }: { slugs: string[]; schon: Set<string> }) {
  const vz = useVz(); const w = useWelt(); const t = useWorte(); const b = useBild(); const da = useDa<HTMLDivElement>(); const da2 = useDa<HTMLDivElement>();
  return (
    <section className="fl-verwandt" data-ton="nacht"><div className="fl-kopf gleit" ref={da}><p className="fl-auge">{t.auge.verwandt}</p><h2>{t.passt}</h2></div>
      <div className="fl-tri gleit" ref={da2}>{slugs.map((k) => { const v = vz.feld(k); const zweit = !!v.zweit && schon.has(v.bild); return <a key={k} href={w.zu(k)}><img src={b(zweit ? v.zweit! : v.bild)} alt="" style={zweit ? undefined : { objectPosition: v.lage }} loading="lazy" /><div><b><Saetze text={v.name} /></b><span>{fein(v.zeile)}</span><i aria-hidden="true"><Pfeil /></i></div></a>; })}</div>
    </section>
  );
}
/** E-679: Der Schluss jeder Leistungsseite nennt beide Wege, die Prüfung zuerst — dieselbe Reihenfolge wie auf Startseite und Fachseiten. */
export function Schluss({ h2, text, bild }: { h2: string; text: string; bild: string }) {
  const w = useWelt(); const t = useWorte(); const da = useDa<HTMLDivElement>(); const da2 = useDa<HTMLDivElement>();
  return (
    <section className="fl-schluss" data-ton="nacht"><div className="band-bild"><Szene bild={bild} /></div>
      <div className="worte gleit" ref={da}><p className="fl-auge">{t.auge.schluss}</p><h2 className={h2.length > 30 ? "lang" : undefined}><Saetze text={h2} /></h2><p>{text}</p><div className="fl-taten"><a className="fl-knopf" href={w.angebot} {...(w.extern ? { target: "_blank", rel: "noopener" } : {})}>{t.handlung.angebot.titel}<i aria-hidden="true"><Pfeil /></i></a><a className="fl-knopf zweit" href={w.gespraech} {...(w.extern ? { target: "_blank", rel: "noopener" } : {})}>{t.handlung.gespraech.titel}</a></div><small>{t.handlung.angebot.zeile}</small></div>
      <div className="fl-team gleit" ref={da2}>{TEAM.map(([k, n], i) => <figure key={k} style={{ "--i": i } as CSSProperties}><img src={mitPortraitStand(`${w.bilder}/${k}.jpg`)} alt={t.portraet(n, k === "justin")} loading="lazy" /><figcaption><b>{n}</b>{t.team[k].split(" · ").map((z) => <span key={z}>{z}</span>)}{k === "justin" && <span>{t.portraetKi}</span>}</figcaption></figure>)}</div>
    </section>
  );
}
export default function FeldSeite({ s: daten, fuss }: { s: Daten; fuss?: ReactNode }) {
  const s = useMemo(() => feinsatz(daten), [daten]);
  const vz = useVz(); const f = vz.feld(s.slug); const w = useWelt(); const t = useWorte(); const licht = useZeigerlicht<HTMLDivElement>(); const ziele = sprungziele(s.abschnitte);
  return (
    <div className="fl" lang={w.sprache} ref={licht}><Kopf />
      <main id="inhalt"><Held s={s} krume={{ gruppe: vz.gruppe(f.gruppe).name, name: f.name }} />
        <Inhalt abschnitte={s.abschnitte} ziele={ziele} />
        {s.abschnitte.map((a, i) => <AbschnittAnsicht key={i} a={a} slug={s.slug} id={ziele[i]} />)}
        <Verwandt slugs={s.verwandt} schon={bilderDer(s)} />
        <Schluss {...s.schluss} />
        {s.quellen && <section className="fl-quellen"><p>{t.quellen}</p><ul>{s.quellen.map((q) => { const z = q.titel.indexOf("; "); return <li key={q.url}><a href={q.url} target="_blank" rel="noopener">{fein(z < 0 ? q.titel : q.titel.slice(0, z))}</a>{z >= 0 && ` (${fein(q.titel.slice(z + 2))})`}</li>; })}</ul></section>}
      </main>{fuss ?? <Fuss />}
    </div>
  );
}
