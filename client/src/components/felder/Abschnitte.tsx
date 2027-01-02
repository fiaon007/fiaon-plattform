// DIE ABSCHNITTE DER LEISTUNGSSEITEN (E-633). Jede Art hat eigene Bewegung; welche Form eine Seite nutzt, steht in ihren Daten.
// Seit E-645: Augenzeile über jeder Überschrift, Inhalte gleiten gestaffelt ein, Zahlen zählen einmal hoch, nichts hängt am Bildlauf.
import { Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Abschnitt, Wer } from "@shared/fiaon-felder/typen";
import { Blatt } from "./Blatt";
import { Saetze, Szene, Pfeil, Zaehl, mass, ruhig, titel, useBild, useDa, useMitte, useWelt, useWorte } from "./welt";
import { werkzeugVon } from "./werkzeuge";

type A<K extends Abschnitt["art"]> = Extract<Abschnitt, { art: K }>;
const nr = (i: number) => ({ "--i": i } as CSSProperties);
const Rahmen = ({ ton, art, id, children, klasse = "" }: { ton: string; art: string; id?: string; children: ReactNode; klasse?: string }) => <section className={`fl-ab a-${art} t-${ton} ${klasse}`} id={id} data-ton={ton}>{children}</section>;
/** Kopf eines Abschnitts: Überschrift und Vorspann. Das kleine Etikett darüber ist seit dem 02.01.2027 weg (E-699); seine Worte nennt weiter „Auf dieser Seite“. */
function Kopf({ a, lead }: { a: Abschnitt & { h2: string }; lead?: string }) {
  const da = useDa<HTMLDivElement>();
  return <div className={lead ? "fl-kopf gleit" : "fl-kopf ohne gleit"} ref={da}><h2><Saetze text={titel(a.h2)} /></h2>{lead && <p className="vor">{lead}</p>}</div>;
}

function Satz({ a, id }: { a: A<"satz">; id?: string }) {
  const da = useDa<HTMLDivElement>("0px 0px -28% 0px"); const w = a.text.split(" ");
  return <Rahmen ton={a.ton} art="satz" id={id}><div className="sz" ref={da} style={{ "--n": w.length } as CSSProperties}><p className="gross">{w.map((x, i) => <span key={i} style={nr(i)}>{x} </span>)}</p>{a.dazu && <p className="dazu">{a.dazu}</p>}</div></Rahmen>;
}

function Exponat({ a, id }: { a: A<"exponat">; id?: string }) {
  const [aktiv, ref] = useMitte(a.punkte.length); const b = useBild(); const wt = useWorte(); const n = a.punkte.length; const band = useRef<HTMLDivElement>(null);
  const stil = a.bild ? { backgroundImage: `url("${b(a.form === "tisch" ? a.bild : `${a.bild}-h`)}")` } as CSSProperties : undefined;
  if (a.form === "tisch") return (
    <Rahmen ton={a.ton} art="exponat" klasse="tisch" id={id}><Kopf a={a} lead={a.lead} />
      <div className="ex-band" ref={band} style={stil}>{a.punkte.map((p, i) => <figure key={p.titel} style={{ "--d": `${((i * 37) % 5) - 2}`, "--i": i } as CSSProperties}><Blatt d={p.blatt} nr={i + 1} von={n} /><figcaption><b>{p.titel}</b><span>{p.text}</span></figcaption></figure>)}</div>
      <Blaettern band={band} /><p className="fl-vermerk">{a.vermerk}</p>
    </Rahmen>
  );
  return (
    <Rahmen ton={a.ton} art="exponat" klasse="stapel" id={id}><Kopf a={a} lead={a.lead} />
      <div className="ex-gitter">
        <div className="ex-buehne" aria-hidden="true"><div className="ex-grund" style={stil} /><div className="ex-stapel">{a.punkte.map((p, i) => { const r = i - aktiv; return <div key={p.titel} className={r === 0 ? "vorn" : r < 0 ? "weg" : ""} style={{ "--r": Math.min(3, Math.abs(r)), zIndex: n - Math.abs(r) } as CSSProperties}><Blatt d={p.blatt} nr={i + 1} von={n} /></div>; })}</div>
          <p className="ex-zahl"><b key={aktiv}>{aktiv + 1}</b><span>{wt.von} {n}</span><i>{a.punkte.map((p, i) => <u key={p.titel} className={i === aktiv ? "an" : i < aktiv ? "war" : ""} />)}</i></p></div>
        <ol className="ex-liste">{a.punkte.map((p, i) => <li key={p.titel} ref={ref(i)} className={i === aktiv ? "an" : ""}><div className="klein"><Blatt d={p.blatt} nr={i + 1} von={n} /></div><span className="nr">{wt.blatt} {i + 1}</span><h3>{p.titel}</h3><p>{p.text}</p></li>)}</ol>
      </div><p className="fl-vermerk">{a.vermerk}</p>
    </Rahmen>
  );
}
function Blaettern({ band }: { band: React.RefObject<HTMLElement> }) {
  const wt = useWorte();
  const [p, setP] = useState(0); const [kann, setKann] = useState(true);
  // Passt alles ins Bild (drei Karten am PC), gibt es nichts zu blättern: Linie und Pfeile bleiben dann weg.
  useEffect(() => { const el = band.current; if (!el) return; const f = () => { const weit = el.scrollWidth - el.clientWidth; setKann(weit > 8); setP(el.scrollLeft / Math.max(1, weit)); }; f(); el.addEventListener("scroll", f, { passive: true }); const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(f) : null; ro?.observe(el); return () => { el.removeEventListener("scroll", f); ro?.disconnect(); }; }, [band]);
  const los = (d: number) => band.current?.scrollBy({ left: d * Math.min(innerWidth * 0.7, 620), behavior: ruhig() ? "auto" : "smooth" });
  return <div className="fl-blaettern" hidden={!kann}><i><b style={{ transform: `scaleX(${0.12 + p * 0.88})` }} /></i><button type="button" onClick={() => los(-1)} disabled={p < 0.01} aria-label={wt.zurueck} className="zurueck"><Pfeil /></button><button type="button" onClick={() => los(1)} disabled={p > 0.99} aria-label={wt.weiter}><Pfeil /></button></div>;
}

function Lagen({ a, id }: { a: A<"lagen">; id?: string }) {
  const [offen, setOffen] = useState(0); const band = useRef<HTMLDivElement>(null); const da = useDa<HTMLDivElement>();
  if (a.form === "streifen") return (
    <Rahmen ton={a.ton} art="lagen" klasse="streifen" id={id}><Kopf a={a} lead={a.lead} />
      <div className="lg-band" ref={band}>{a.punkte.map((p, i) => <article key={p.titel} style={nr(i)}>{p.bild && <Szene bild={p.bild} hoch breite="(max-width: 900px) 84vw, 29vw" />}<div><h3>{titel(p.titel)}</h3><p>{p.text}</p></div></article>)}</div><Blaettern band={band} />
    </Rahmen>
  );
  if (a.form === "paar") return (
    <Rahmen ton={a.ton} art="lagen" klasse="paar" id={id}><Kopf a={a} lead={a.lead} /><div className="lg-paar gleit" ref={da}>{a.punkte.map((p) => <div key={p.titel}><h3>{titel(p.titel)}</h3><p>{p.text}</p></div>)}</div></Rahmen>
  );
  return (
    <Rahmen ton={a.ton} art="lagen" klasse="zeilen" id={id}><Kopf a={a} lead={a.lead} />
      <div className="lg-zeilen gleit" ref={da}>{a.punkte.map((p, i) => (
        <button type="button" key={p.titel} className={i === offen ? "auf" : ""} aria-expanded={i === offen} onClick={() => setOffen(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOffen(i); }}>
          {p.bild && <Szene bild={p.bild} breite="(max-width: 900px) 100vw, 60vw" />}<span className="titel">{titel(p.titel)}</span><span className="mehr"><span>{p.text}</span></span>
        </button>
      ))}</div>
    </Rahmen>
  );
}

function Werkzeug({ a, slug, id }: { a: A<"werkzeug">; slug: string; id?: string }) {
  const { sprache } = useWelt(); const wt = useWorte(); const T = werkzeugVon(slug, sprache); const da = useDa<HTMLDivElement>("0px 0px -8% 0px");
  return (
    <Rahmen ton={a.ton} art="werkzeug" id={id ?? "werkzeug"}><Kopf a={a} lead={a.lead} />
      <div className="wz-rahmen auf" ref={da}><Suspense fallback={<div className="wz-laedt" aria-busy="true" />}>{T ? <T /> : <p className="fl-vermerk">{wt.werkzeugFolgt}</p>}</Suspense></div>
      {a.hinweis && <p className="fl-vermerk">{a.hinweis}</p>}
    </Rahmen>
  );
}

function Weg({ a, id }: { a: A<"weg">; id?: string }) {
  const [aktiv, ref] = useMitte(a.schritte.length); const da = useDa<HTMLOListElement>("0px 0px -18% 0px"); const wt = useWorte(); const n = a.schritte.length;
  if (a.form === "klebend") return (
    <Rahmen ton={a.ton} art="weg" klasse="klebend" id={id}>
      <div className="wg-halt">{a.schritte.map((s, i) => { const bild = s.bild ?? a.bild; return bild && (i === 0 || s.bild) ? <Szene key={i} bild={bild} hoch breite="(max-width: 900px) 100vw, 50vw" klasse={(a.schritte.slice(0, aktiv + 1).reduce((v, x, j) => (j === 0 || x.bild ? j : v), 0)) === i ? "an" : ""} /> : null; })}
        <div className="wg-nr" aria-hidden="true"><span key={aktiv}>{aktiv + 1}</span><em>{`${wt.schritt} ${aktiv + 1} ${wt.von} ${n}`}</em><i>{a.schritte.map((s, i) => <u key={s.titel} className={i === aktiv ? "an" : i < aktiv ? "war" : ""} />)}</i></div></div>
      <div className="wg-lauf"><Kopf a={a} lead={a.lead} /><ol>{a.schritte.map((s, i) => <li key={s.titel} ref={ref(i)} className={i === aktiv ? "an" : ""}><span className="zeit">{s.zeit ?? `${wt.schritt} ${i + 1}`}</span><h3>{s.titel}</h3><p>{s.text}</p></li>)}</ol></div>
    </Rahmen>
  );
  return (
    <Rahmen ton={a.ton} art="weg" klasse={a.form} id={id}><Kopf a={a} lead={a.lead} />
      <ol className={`wg-${a.form}`} ref={da} style={{ "--n": n } as CSSProperties}>{a.schritte.map((s, i) => <li key={s.titel} style={nr(i)}><span className="nr">{i + 1}</span>{s.zeit && <span className="zeit">{s.zeit}</span>}<h3>{s.titel}</h3><p>{s.text}</p></li>)}</ol>
    </Rahmen>
  );
}

function Rollen({ a, id }: { a: A<"rollen">; id?: string }) {
  const wt = useWorte(); const [wer, setWer] = useState<Wer | null>(null); const name = { fiaon: "FIAON", partner: a.partner, sie: wt.sie } as const; const da = useDa<HTMLUListElement>();
  const zahl = (w: Wer) => a.aufgaben.filter((x) => x[1] === w).length; const wahl = (["fiaon", "partner", "sie"] as Wer[]).filter((w) => zahl(w));
  return (
    <Rahmen ton={a.ton} art="rollen" id={id}><Kopf a={a} lead={a.lead} />
      <div className="ro-wahl" role="group" aria-label={wt.filtern}>{wahl.map((w) => <button type="button" key={w} className={w} aria-pressed={wer === w} onClick={() => setWer(wer === w ? null : w)}><b>{name[w]}</b><span>{wt.zahlwort[zahl(w)] ?? zahl(w)} {wt.aufgabe[zahl(w) === 1 ? 0 : 1]}</span></button>)}</div>
      <ul className="ro-liste reihe" ref={da}>{a.aufgaben.map(([t, w, von], i) => <li key={t} style={nr(i)} className={`${w} ${wer && wer !== w ? "zu" : ""}`}><span>{t}</span><em>{von ?? name[w]}</em></li>)}</ul>
    </Rahmen>
  );
}

function Vergleich({ a, id }: { a: A<"vergleich">; id?: string }) {
  const da = useDa<HTMLDivElement>();
  return (
    <Rahmen ton={a.ton} art="vergleich" id={id}><Kopf a={a} lead={a.lead} />
      <div className="vg reihe" tabIndex={0} role="region" aria-label={a.h2} ref={da}><table><thead><tr>{a.kopf.map((k, i) => <th key={i} scope="col" className={i === a.betont ? "ja" : ""}>{k}</th>)}</tr></thead><tbody>{a.zeilen.map((z, r) => <tr key={z[0]} style={nr(r)}>{z.map((c, i) => i === 0 ? <th scope="row" key={i}>{c}</th> : <td key={i} className={i === a.betont ? "ja" : ""} data-kopf={a.kopf[i]}>{c}</td>)}</tr>)}</tbody></table></div>
      {a.fuss && <p className="fl-vermerk">{a.fuss}</p>}
    </Rahmen>
  );
}
function Beispiel({ a, id }: { a: A<"beispiel">; id?: string }) {
  const da = useDa<HTMLDListElement>(); const da2 = useDa<HTMLDivElement>(); const m = mass(a.zahlen.map((z) => z.wert), true);
  return (
    <Rahmen ton={a.ton} art="beispiel" id={id}><Kopf a={a} lead={a.lead} />
      <dl className="bs gleit" ref={da}>{a.zahlen.map((z) => <div key={z.label}><dt>{z.label}</dt><dd className="fl-mass"><span className="fl-eng" style={m}><Zaehl wert={z.wert} /></span></dd></div>)}</dl>
      {a.text && <div className="bs-text gleit" ref={da2}>{a.text.map((t) => <p key={t}>{t}</p>)}</div>}<p className="fl-vermerk">{a.vermerk}</p>
    </Rahmen>
  );
}
function Bildband({ a }: { a: A<"bildband"> }) {
  const da = useDa<HTMLDivElement>("0px 0px -22% 0px");
  return <section className="fl-ab a-bildband" data-ton="nacht"><div className="band-bild"><Szene bild={a.bild} film={a.film} alt={a.alt} lage={a.lage} lageHandy={a.lageHandy} /></div><div className="gleit" ref={da}><p className="gross"><Saetze text={a.satz} /></p>{a.zeile && <p>{a.zeile}</p>}</div></section>;
}
function Fakten({ a, id }: { a: A<"fakten">; id?: string }) {
  const da = useDa<HTMLUListElement>();
  // Kurze Zahlenwerte bleiben in einer Zeile; alle Werte der Reihe tragen dasselbe Maß und sind deshalb gleich groß.
  const wert = (w: string) => (/\d/.test(w) && w.length < 11 ? w.replace(/ /g, "\u00a0") : w); const m = mass(a.punkte.map((p) => wert(p.wert)));
  return <Rahmen ton={a.ton} art="fakten" id={id}><Kopf a={a} /><ul className={a.punkte.length > 3 ? "gleit vier" : "gleit"} ref={da}>{a.punkte.map((p) => {
    const w = wert(p.wert); const e = p.quelle.lastIndexOf(" ") + 1; // das letzte Wort der Quelle bleibt beim Pfeil, damit er nie allein in der nächsten Zeile steht
    return <li key={p.label}><b className="fl-mass"><span className="fl-eng" style={m}><Zaehl wert={w} /></span></b><span>{p.label}</span><a href={p.url} target="_blank" rel="noopener">{p.quelle.slice(0, e)}<span className="fa-ende">{p.quelle.slice(e)}<Pfeil /></span></a></li>;
  })}</ul></Rahmen>;
}
function Text({ a, id }: { a: A<"text">; id?: string }) {
  const da = useDa<HTMLDivElement>();
  return <Rahmen ton={a.ton} art="text" id={id}><Kopf a={a} /><div className="tx gleit" ref={da}><div>{a.absaetze.map((t) => <p key={t}>{t}</p>)}{a.mehr && <p className="tx-mehr"><a href={a.mehr.ziel}>{a.mehr.text}</a></p>}</div>{a.seite && <aside><h3>{a.seite.titel}</h3><ul>{a.seite.punkte.map((p) => <li key={p}>{p}</li>)}</ul></aside>}</div></Rahmen>;
}
function Umfang({ a, id }: { a: A<"umfang">; id?: string }) {
  const da = useDa<HTMLDivElement>(); const da2 = useDa<HTMLDivElement>(); const wt = useWorte();
  return (
    <Rahmen ton="papier" art="umfang" id={id ?? "umfang"}>
      <div className="ho"><div className="ho-links gleit" ref={da}><h2><Saetze text={titel(a.h2)} /></h2><p className="ho-satz">{a.text}</p></div>
        <div className="ho-rechts gleit" ref={da2}>{a.stufen && (a.stufenArt === "wahl"
          ? <ul className="ho-stufen wahl">{a.stufen.map((s, i) => <li key={s.name} style={nr(i)}><b>{s.name}</b><span>{s.text}</span></li>)}</ul>
          : <ol className="ho-stufen">{a.stufen.map((s, i) => <li key={s.name} style={nr(i)}><b>{s.name}</b><span>{s.text}</span></li>)}</ol>)}
          <div className="ho-listen"><div><h3>{a.listen?.[0] ?? wt.enthalten}</h3><ul className="ja">{a.enthalten.map((x, i) => <li key={x} style={nr(i)}>{x}</li>)}</ul></div><div><h3>{a.listen?.[1] ?? wt.nichtEnthalten}</h3><ul className="nein">{a.nicht.map((x, i) => <li key={x} style={nr(i)}>{x}</li>)}</ul></div></div></div></div>
    </Rahmen>
  );
}
function Grenzen({ a, id }: { a: A<"grenzen">; id?: string }) {
  const da = useDa<HTMLUListElement>();
  return <Rahmen ton={a.ton} art="grenzen" id={id}><Kopf a={a} /><ul className="gleit" ref={da}>{a.punkte.map((p) => <li key={p.titel}><h3>{titel(p.titel)}</h3><p>{p.text}</p></li>)}</ul></Rahmen>;
}
function Fragen({ a, id }: { a: A<"fragen">; id?: string }) {
  const da = useDa<HTMLDivElement>();
  return <Rahmen ton={a.ton} art="fragen" id={id}><Kopf a={a} /><div className="fr gleit eng" ref={da}>{a.fragen.map((f) => <details key={f.f}><summary><span><Saetze text={f.f} /></span><i aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div></Rahmen>;
}

export function AbschnittAnsicht({ a, slug, id }: { a: Abschnitt; slug: string; id?: string }) {
  switch (a.art) {
    case "satz": return <Satz a={a} id={id} />;
    case "exponat": return <Exponat a={a} id={id} />;
    case "lagen": return <Lagen a={a} id={id} />;
    case "werkzeug": return <Werkzeug a={a} slug={slug} id={id} />;
    case "weg": return <Weg a={a} id={id} />;
    case "rollen": return <Rollen a={a} id={id} />;
    case "vergleich": return <Vergleich a={a} id={id} />;
    case "beispiel": return <Beispiel a={a} id={id} />;
    case "bildband": return <Bildband a={a} />;
    case "fakten": return <Fakten a={a} id={id} />;
    case "text": return <Text a={a} id={id} />;
    case "umfang": return <Umfang a={a} id={id} />;
    case "grenzen": return <Grenzen a={a} id={id} />;
    case "fragen": return <Fragen a={a} id={id} />;
  }
}
