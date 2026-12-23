// DIE ABSCHNITTE DER LEISTUNGSSEITEN (E-633). Jede Art hat eigene Bewegung; welche Form eine Seite nutzt, steht in ihren Daten.
import { Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Abschnitt, Wer } from "@shared/fiaon-felder/typen";
import { Blatt } from "./Blatt";
import { Szene, Pfeil, ruhig, useBild, useDa, useFahrt, useMitte, useWelt } from "./welt";
import { werkzeugVon } from "./werkzeuge";

type A<K extends Abschnitt["art"]> = Extract<Abschnitt, { art: K }>;
const Rahmen = ({ ton, art, id, children, klasse = "" }: { ton: string; art: string; id?: string; children: ReactNode; klasse?: string }) => <section className={`fl-ab a-${art} t-${ton} ${klasse}`} id={id} data-ton={ton}>{children}</section>;
function Kopf({ h2, lead }: { h2: string; lead?: string }) {
  const da = useDa<HTMLDivElement>();
  return <div className="fl-kopf auf" ref={da}><h2>{h2}</h2>{lead && <p>{lead}</p>}</div>;
}

function Satz({ a }: { a: A<"satz"> }) {
  const ref = useRef<HTMLParagraphElement>(null); const w = a.text.split(" ");
  const fahrt = useFahrt<HTMLDivElement>((f) => { const n = Math.round(Math.min(1, Math.max(0, (f - 0.2) / 0.36)) * w.length); ref.current?.childNodes.forEach((c, i) => (c as HTMLElement).classList.toggle("an", i < n)); });
  return <Rahmen ton={a.ton} art="satz"><div ref={fahrt}><p className="gross" ref={ref}>{w.map((x, i) => <span key={i}>{x} </span>)}</p>{a.dazu && <p className="dazu">{a.dazu}</p>}</div></Rahmen>;
}

function Exponat({ a }: { a: A<"exponat"> }) {
  const [aktiv, ref] = useMitte(a.punkte.length); const b = useBild(); const n = a.punkte.length; const band = useRef<HTMLDivElement>(null);
  const stil = a.bild ? { backgroundImage: `url(${b(a.bild)})` } as CSSProperties : undefined;
  if (a.form === "tisch") return (
    <Rahmen ton={a.ton} art="exponat" klasse="tisch"><Kopf h2={a.h2} lead={a.lead} />
      <div className="ex-band" ref={band} style={stil}>{a.punkte.map((p, i) => <figure key={p.titel} style={{ "--d": `${((i * 37) % 5) - 2}` } as CSSProperties}><Blatt d={p.blatt} nr={i + 1} von={n} /><figcaption><b>{p.titel}</b><span>{p.text}</span></figcaption></figure>)}</div>
      <Blaettern band={band} /><p className="fl-vermerk">{a.vermerk}</p>
    </Rahmen>
  );
  return (
    <Rahmen ton={a.ton} art="exponat" klasse="stapel"><Kopf h2={a.h2} lead={a.lead} />
      <div className="ex-gitter">
        <div className="ex-buehne" style={stil} aria-hidden="true"><div className="ex-stapel">{a.punkte.map((p, i) => { const r = i - aktiv; return <div key={p.titel} className={r === 0 ? "vorn" : r < 0 ? "weg" : ""} style={{ "--r": Math.min(3, Math.abs(r)), zIndex: n - Math.abs(r) } as CSSProperties}><Blatt d={p.blatt} nr={i + 1} von={n} /></div>; })}</div></div>
        <ol className="ex-liste">{a.punkte.map((p, i) => <li key={p.titel} ref={ref(i)} className={i === aktiv ? "an" : ""}><div className="klein"><Blatt d={p.blatt} nr={i + 1} von={n} /></div><h3>{p.titel}</h3><p>{p.text}</p></li>)}</ol>
      </div><p className="fl-vermerk">{a.vermerk}</p>
    </Rahmen>
  );
}
function Blaettern({ band }: { band: React.RefObject<HTMLElement> }) {
  const [p, setP] = useState(0);
  useEffect(() => { const el = band.current; if (!el) return; const f = () => setP(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)); el.addEventListener("scroll", f, { passive: true }); return () => el.removeEventListener("scroll", f); }, [band]);
  const los = (d: number) => band.current?.scrollBy({ left: d * Math.min(innerWidth * 0.7, 620), behavior: ruhig() ? "auto" : "smooth" });
  return <div className="fl-blaettern"><i><b style={{ transform: `scaleX(${0.12 + p * 0.88})` }} /></i><button type="button" onClick={() => los(-1)} disabled={p < 0.01} aria-label="Zurück" style={{ transform: "scaleX(-1)" }}><Pfeil /></button><button type="button" onClick={() => los(1)} disabled={p > 0.99} aria-label="Weiter"><Pfeil /></button></div>;
}

function Lagen({ a }: { a: A<"lagen"> }) {
  const [offen, setOffen] = useState(0); const band = useRef<HTMLDivElement>(null); const da = useDa<HTMLDivElement>();
  if (a.form === "streifen") return (
    <Rahmen ton={a.ton} art="lagen" klasse="streifen"><Kopf h2={a.h2} lead={a.lead} />
      <div className="lg-band" ref={band}>{a.punkte.map((p) => <article key={p.titel}>{p.bild && <Szene bild={p.bild} />}<div><h3>{p.titel}</h3><p>{p.text}</p></div></article>)}</div><Blaettern band={band} />
    </Rahmen>
  );
  if (a.form === "paar") return (
    <Rahmen ton={a.ton} art="lagen" klasse="paar"><Kopf h2={a.h2} lead={a.lead} /><div className="lg-paar auf" ref={da}>{a.punkte.map((p) => <div key={p.titel}><h3>{p.titel}</h3><p>{p.text}</p></div>)}</div></Rahmen>
  );
  return (
    <Rahmen ton={a.ton} art="lagen" klasse="zeilen"><Kopf h2={a.h2} lead={a.lead} />
      <div className="lg-zeilen">{a.punkte.map((p, i) => (
        <button type="button" key={p.titel} className={i === offen ? "auf" : ""} aria-expanded={i === offen} onClick={() => setOffen(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOffen(i); }}>
          {p.bild && <Szene bild={p.bild} />}<span className="titel">{p.titel}</span><span className="mehr"><span>{p.text}</span></span>
        </button>
      ))}</div>
    </Rahmen>
  );
}

function Werkzeug({ a, slug }: { a: A<"werkzeug">; slug: string }) {
  const T = werkzeugVon(slug);
  return (
    <Rahmen ton={a.ton} art="werkzeug" id="werkzeug"><Kopf h2={a.h2} lead={a.lead} />
      <Suspense fallback={<div className="wz-laedt" aria-busy="true" />}>{T ? <T /> : <p className="fl-vermerk">Werkzeug folgt.</p>}</Suspense>
      {a.hinweis && <p className="fl-vermerk">{a.hinweis}</p>}
    </Rahmen>
  );
}

function Weg({ a }: { a: A<"weg"> }) {
  const [aktiv, ref] = useMitte(a.schritte.length); const fahrt = useFahrt<HTMLOListElement>();
  if (a.form === "klebend") return (
    <Rahmen ton={a.ton} art="weg" klasse="klebend">
      <div className="wg-halt">{a.schritte.map((s, i) => { const bild = s.bild ?? a.bild; return bild && (i === 0 || s.bild) ? <Szene key={i} bild={bild} klasse={(a.schritte.slice(0, aktiv + 1).reduce((v, x, j) => (j === 0 || x.bild ? j : v), 0)) === i ? "an" : ""} /> : null; })}<div className="wg-nr" aria-hidden="true"><span key={aktiv}>{aktiv + 1}</span><em>{a.schritte[aktiv].zeit}</em></div></div>
      <div className="wg-lauf"><Kopf h2={a.h2} lead={a.lead} /><ol>{a.schritte.map((s, i) => <li key={s.titel} ref={ref(i)} className={i === aktiv ? "an" : ""}>{s.zeit && <span className="zeit">{s.zeit}</span>}<h3>{s.titel}</h3><p>{s.text}</p></li>)}</ol></div>
    </Rahmen>
  );
  return (
    <Rahmen ton={a.ton} art="weg" klasse={a.form}><Kopf h2={a.h2} lead={a.lead} />
      <ol className={`wg-${a.form}`} ref={fahrt} style={{ "--n": a.schritte.length } as CSSProperties}>{a.schritte.map((s, i) => <li key={s.titel} style={{ "--i": i } as CSSProperties}><span className="nr">{i + 1}</span>{s.zeit && <span className="zeit">{s.zeit}</span>}<h3>{s.titel}</h3><p>{s.text}</p></li>)}</ol>
    </Rahmen>
  );
}

const WORT = ["Keine", "Eine", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun", "Zehn", "Elf", "Zwölf"];
function Rollen({ a }: { a: A<"rollen"> }) {
  const [wer, setWer] = useState<Wer | null>(null); const name = { fiaon: "FIAON", partner: a.partner, sie: "Sie" } as const;
  const zahl = (w: Wer) => a.aufgaben.filter((x) => x[1] === w).length; const wahl = (["fiaon", "partner", "sie"] as Wer[]).filter((w) => zahl(w));
  return (
    <Rahmen ton={a.ton} art="rollen"><Kopf h2={a.h2} lead={a.lead} />
      <div className="ro-wahl" role="group" aria-label="Aufgaben filtern">{wahl.map((w) => <button type="button" key={w} aria-pressed={wer === w} onClick={() => setWer(wer === w ? null : w)}><b>{name[w]}</b><span>{WORT[zahl(w)] ?? zahl(w)} {zahl(w) === 1 ? "Aufgabe" : "Aufgaben"}</span></button>)}</div>
      <ul className="ro-liste">{a.aufgaben.map(([t, w]) => <li key={t} className={`${w} ${wer && wer !== w ? "zu" : ""}`}><span>{t}</span><em>{name[w]}</em></li>)}</ul>
    </Rahmen>
  );
}

function Vergleich({ a }: { a: A<"vergleich"> }) {
  return (
    <Rahmen ton={a.ton} art="vergleich"><Kopf h2={a.h2} lead={a.lead} />
      <div className="vg" tabIndex={0} role="region" aria-label={a.h2}><table><thead><tr>{a.kopf.map((k, i) => <th key={i} scope="col" className={i === a.betont ? "ja" : ""}>{k}</th>)}</tr></thead><tbody>{a.zeilen.map((z) => <tr key={z[0]}>{z.map((c, i) => i === 0 ? <th scope="row" key={i}>{c}</th> : <td key={i} className={i === a.betont ? "ja" : ""} data-kopf={a.kopf[i]}>{c}</td>)}</tr>)}</tbody></table></div>
      {a.fuss && <p className="fl-vermerk">{a.fuss}</p>}
    </Rahmen>
  );
}
function Beispiel({ a }: { a: A<"beispiel"> }) {
  const da = useDa<HTMLDListElement>();
  return (
    <Rahmen ton={a.ton} art="beispiel"><Kopf h2={a.h2} lead={a.lead} />
      <dl className="bs auf" ref={da}>{a.zahlen.map((z) => <div key={z.label}><dt>{z.label}</dt><dd>{z.wert}</dd></div>)}</dl>
      {a.text && <div className="bs-text">{a.text.map((t) => <p key={t}>{t}</p>)}</div>}<p className="fl-vermerk">{a.vermerk}</p>
    </Rahmen>
  );
}
function Bildband({ a }: { a: A<"bildband"> }) {
  const f = useFahrt<HTMLElement>(); const da = useDa<HTMLDivElement>();
  return <section className="fl-ab a-bildband" data-ton="nacht" ref={f}><Szene bild={a.bild} film={a.film} alt={a.alt} lage={a.lage} /><div className="auf" ref={da}><p className="gross">{a.satz}</p>{a.zeile && <p>{a.zeile}</p>}</div></section>;
}
function Fakten({ a }: { a: A<"fakten"> }) {
  const da = useDa<HTMLUListElement>();
  return <Rahmen ton={a.ton} art="fakten"><Kopf h2={a.h2} /><ul className={a.punkte.length > 3 ? "auf vier" : "auf"} ref={da}>{a.punkte.map((p) => <li key={p.label}><b>{/\d/.test(p.wert) && p.wert.length < 11 ? p.wert.replace(/ /g, "\u00a0") : p.wert}</b><span>{p.label}</span><a href={p.url} target="_blank" rel="noopener">{p.quelle}</a></li>)}</ul></Rahmen>;
}
function Text({ a }: { a: A<"text"> }) {
  const da = useDa<HTMLDivElement>();
  return <Rahmen ton={a.ton} art="text"><Kopf h2={a.h2} /><div className="tx auf" ref={da}><div>{a.absaetze.map((t) => <p key={t}>{t}</p>)}</div>{a.seite && <aside><h3>{a.seite.titel}</h3><ul>{a.seite.punkte.map((p) => <li key={p}>{p}</li>)}</ul></aside>}</div></Rahmen>;
}
function Honorar({ a }: { a: A<"honorar"> }) {
  const w = useWelt(); const da = useDa<HTMLDivElement>(); if (!w.honorare) return null;
  return (
    <Rahmen ton="papier" art="honorar" id="honorar">
      <div className="ho auf" ref={da}><div className="ho-links"><h2>{a.h2}</h2><p className={`ho-betrag ${a.betrag.length > 9 ? "lang" : ""}`}>{a.betrag}</p><p className="ho-einheit">{a.einheit}</p><p className="ho-satz">{a.satz}</p></div>
        <div className="ho-rechts">{a.stufen && <ul className="ho-stufen">{a.stufen.map((s) => <li key={s.name}><b>{s.name}</b><em>{s.betrag}</em><span>{s.text}</span></li>)}</ul>}
          <div className="ho-listen"><div><h3>Im Honorar enthalten</h3><ul className="ja">{a.enthalten.map((x) => <li key={x}>{x}</li>)}</ul></div><div><h3>Nicht enthalten</h3><ul className="nein">{a.nicht.map((x) => <li key={x}>{x}</li>)}</ul></div></div></div></div>
    </Rahmen>
  );
}
function Grenzen({ a }: { a: A<"grenzen"> }) {
  const da = useDa<HTMLUListElement>();
  return <Rahmen ton={a.ton} art="grenzen"><Kopf h2={a.h2} /><ul className="auf" ref={da}>{a.punkte.map((p) => <li key={p.titel}><h3>{p.titel}</h3><p>{p.text}</p></li>)}</ul></Rahmen>;
}
function Fragen({ a }: { a: A<"fragen"> }) {
  return <Rahmen ton={a.ton} art="fragen"><Kopf h2={a.h2} /><div className="fr">{a.fragen.map((f) => <details key={f.f}><summary>{f.f}<i aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div></Rahmen>;
}

export function AbschnittAnsicht({ a, slug }: { a: Abschnitt; slug: string }) {
  switch (a.art) {
    case "satz": return <Satz a={a} />;
    case "exponat": return <Exponat a={a} />;
    case "lagen": return <Lagen a={a} />;
    case "werkzeug": return <Werkzeug a={a} slug={slug} />;
    case "weg": return <Weg a={a} />;
    case "rollen": return <Rollen a={a} />;
    case "vergleich": return <Vergleich a={a} />;
    case "beispiel": return <Beispiel a={a} />;
    case "bildband": return <Bildband a={a} />;
    case "fakten": return <Fakten a={a} />;
    case "text": return <Text a={a} />;
    case "honorar": return <Honorar a={a} />;
    case "grenzen": return <Grenzen a={a} />;
    case "fragen": return <Fragen a={a} />;
  }
}
