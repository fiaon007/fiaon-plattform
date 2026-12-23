// DREI VORSCHLÄGE FÜR DEN BANNER DER STARTSEITE (E-635, zweite Runde): 1 „Die Tafel“, 2 „Die Route“, 3 „Die Mappe“.
// Justin (23.12.2026): „Der Banner muss vom Design her zur Startseite passen“ — und zur ersten hellen Runde mit Foto-Kacheln:
// „Mir gefällt keiner.“ Darum ohne Fotos, nur mit dem, was die Startseite ausmacht: Glas, feine Linien, der blaue Bogen aus
// dem Hero, die Tipp-Zeile, dünne Schrift, einmaliger Glanz. Alle drei lesen nur das Verzeichnis.
// Stil: styles/felder-banner.css (eigene Wurzel .lb, ohne felder.css). Zeichnungen der Mappe: BannerMuster.tsx.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { FELDER, GRUPPEN, felderVon, gruppe } from "@shared/fiaon-felder/register";
import { ruhig, useWelt } from "./welt";
import { Muster } from "./BannerMuster";
import "@/styles/felder-banner.css";

/** Ist der Banner im Bild? `an`: gerade jetzt (Zeit und Licht laufen), `da`: schon einmal (Auftakt nur einmal). */
function useSichtbar<T extends HTMLElement>() {
  const ref = useRef<T>(null); const [an, setAn] = useState(false); const [da, setDa] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { setAn(e.isIntersecting); if (e.isIntersecting) setDa(true); }, { threshold: 0.25 }); io.observe(el); return () => io.disconnect(); }, []);
  return [ref, an, da] as const;
}
const Pfeil = ({ links = false }: { links?: boolean }) => <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" style={links ? { transform: "scaleX(-1)" } : undefined}><path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
/** Bewegung, die von selbst läuft, lässt sich anhalten (auch ohne Maus). */
const Halt = ({ aus, setAus }: { aus: boolean; setAus: (a: boolean) => void }) => ruhig() ? null : <button type="button" className="lb-halt" aria-pressed={aus} onClick={() => setAus(!aus)}>{aus ? "Bewegung fortsetzen" : "Bewegung anhalten"}</button>;
/** Feine Bögen hinter dem Glas: dieselbe Zeichensprache wie die Karte im Hero. */
const Netz = () => <svg className="lb-netz" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path d="M-40 520 Q600 60 1240 420" pathLength={1} /><path d="M-40 380 Q520 -40 1240 250" pathLength={1} /><path className="p" d="M-40 600 Q640 200 1240 560" /><path className="p" d="M120 -20 Q330 300 240 640" /><path className="p" d="M930 -20 Q1120 280 980 640" /><circle cx="258" cy="318" r="4" /><circle cx="1005" cy="268" r="4" /></svg>;
const Kopf = ({ id, a, b, text, mitte = false }: { id: string; a: string; b: string; text?: string; mitte?: boolean }) => (
  <div className={`lb-kopf ${mitte ? "mitte" : ""}`}><p className="lb-auge">Leistungen</p><h2 className="lb-h2" id={id}><span>{a}</span><em>{b}</em></h2>{text && <p className="lb-lead">{text}</p>}</div>
);

// ═══ 1 · DIE TAFEL ══════════════════════════════════════════════════════════════════════════════════════════════════
/** Die Tipp-Zeile der Startseite (E-442), hier mit allen Leistungen: Satz steht, wird gelöscht, der nächste tippt sich.
 *  `fest`: Der Zeiger liegt auf einer Zeile der Tafel — dann steht deren Satz still. `onWechsel` meldet die Leistung. */
function Tipp({ saetze, laeuft, fest, onWechsel }: { saetze: string[]; laeuft: boolean; fest: number | null; onWechsel: (i: number) => void }) {
  const [st, setSt] = useState({ i: 0, n: saetze[0].length, tippt: false }); const stand = useRef(st); stand.current = st;
  useEffect(() => { onWechsel(st.i); }, [st.i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (fest !== null) { setSt({ i: fest, n: saetze[fest].length, tippt: false }); return; }
    if (!laeuft || ruhig()) return;
    let { i, n } = stand.current; let modus: "halten" | "loeschen" | "tippen" = n >= saetze[i].length ? "halten" : "tippen"; let uhr = 0;
    const plan = (ms: number) => { uhr = window.setTimeout(schritt, ms); };
    const schritt = () => {
      if (modus === "halten") { modus = "loeschen"; setSt({ i, n, tippt: true }); plan(16); return; }
      if (modus === "loeschen") { if (n > 0) { n = Math.max(0, n - 2); setSt({ i, n, tippt: true }); plan(16); return; } i = (i + 1) % saetze.length; modus = "tippen"; setSt({ i, n: 0, tippt: true }); plan(240); return; }
      if (n < saetze[i].length) { n++; setSt({ i, n, tippt: true }); plan(saetze[i][n - 1] === " " ? 66 : 28 + ((n * 37) % 26)); return; }
      modus = "halten"; setSt({ i, n, tippt: false }); plan(2100);
    };
    plan(modus === "halten" ? 1700 : 60);
    return () => window.clearTimeout(uhr);
  }, [laeuft, fest, saetze]);
  return <p className="lt-tipp" aria-hidden="true">Wir <b>{saetze[st.i].slice(0, st.n)}</b><i className={st.tippt ? "" : "ruht"} /></p>;
}
const SPALTEN = [["gesellschaften", "pruefung"], ["markteintritt", "nachfolge"], ["finanzierung", "digital"], ["strategie"]];
const VERBEN = FELDER.map((f) => `${f.verb}.`);
/** 1 — DIE TAFEL: alle Leistungen auf einer Glas-Karte. Die Tipp-Zeile nennt eine nach der anderen, das Licht gleitet zur Zeile. */
export function BannerTafel() {
  const w = useWelt(); const [ref, an, da] = useSichtbar<HTMLElement>(); const [fest, setFest] = useState<number | null>(null); const [i, setI] = useState(0); const [aus, setAus] = useState(false);
  const brett = useRef<HTMLDivElement>(null); const zeilen = useRef(new Map<string, HTMLElement>()); const [licht, setLicht] = useState<CSSProperties>({ opacity: 0 }); const [mass, setMass] = useState(0);
  const aktiv = FELDER[i].slug; const ziel = w.extern ? { target: "_blank", rel: "noopener" } : {};
  useEffect(() => { const el = brett.current; if (!el || typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(() => setMass((m) => m + 1)); ro.observe(el); return () => ro.disconnect(); }, []);
  // Das Licht liegt genau über der Zeile der genannten Leistung (gemessen ohne Verwandlungen, damit der Auftakt nicht stört).
  useLayoutEffect(() => { const el = zeilen.current.get(aktiv), b = brett.current; if (!el || !b) return; let x = 0, y = 0; let e: HTMLElement | null = el; while (e && e !== b) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; } setLicht({ opacity: 1, width: el.offsetWidth, height: el.offsetHeight, transform: `translate(${x}px, ${y}px)` }); }, [aktiv, mass]);
  return (
    <section className={`lb lb-tafel ${da ? "an" : ""}`} ref={ref} aria-labelledby="lb-tafel-h"><Netz />
      <div className="lb-rahmen">
        <Kopf id="lb-tafel-h" mitte a="Ein Haus." b="Dreiundzwanzig Leistungen." />
        <Tipp saetze={VERBEN} laeuft={an && !aus} fest={fest} onWechsel={setI} />
        <div className="lt-brett lb-glas" ref={brett} onMouseLeave={() => setFest(null)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFest(null); }}>
          <i className="lt-licht" style={licht} aria-hidden="true" />
          <div className="lt-kopfzeile"><span className="lb-auge">Sieben Felder</span><span>FIAON Global</span></div>
          <div className="lt-spalten">{SPALTEN.map((sp, s) => (
            <div key={s} className="lt-spalte">{sp.map((id, k) => { const g = gruppe(id); return (
              <div key={id} className="lt-feld" style={{ "--k": s + k * 2, "--o": GRUPPEN.indexOf(g) } as CSSProperties}><h3>{g.name}</h3>
                <ul>{felderVon(id).map((f) => { const n = FELDER.indexOf(f); return <li key={f.slug}><a href={w.zu(f.slug)} ref={(e) => { if (e) zeilen.current.set(f.slug, e); else zeilen.current.delete(f.slug); }} className={`${f.slug === aktiv ? "an" : ""} ${f.haupt ? "haupt" : ""}`} onMouseEnter={() => setFest(n)} onFocus={() => setFest(n)}><span>{f.kurz}</span><Pfeil /></a></li>; })}</ul></div>); })}
              {s === SPALTEN.length - 1 && <div className="lt-ruf" style={{ "--k": 6 } as CSSProperties}><p>Sie müssen die passende Leistung nicht kennen. Dafür ist das erste Gespräch da.</p><a className="lb-knopf" href={w.gespraech} {...ziel}>Gespräch vereinbaren</a><a className="lb-text" href={w.uebersicht}>Alle Leistungen<Pfeil /></a></div>}
            </div>))}</div>
          <div className="lt-halt"><Halt aus={aus} setAus={setAus} /></div>
        </div>
      </div>
    </section>
  );
}

// ═══ 2 · DIE ROUTE ══════════════════════════════════════════════════════════════════════════════════════════════════
// Zwei kubische Bögen, glatt verbunden (Sichtfenster 1200 × 280): die Fortsetzung des Flugbogens aus dem Hero.
const BOGEN = [[[30, 214], [250, 252], [380, 66], [600, 118]], [[600, 118], [820, 170], [960, 152], [1170, 44]]];
const PFAD = "M30 214 C250 252 380 66 600 118 S960 152 1170 44";
const kub = (p: number[][], t: number) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
const PUNKTE = (() => { const l: { x: number; y: number; s: number }[] = []; let s = 0; BOGEN.forEach((b, n) => { for (let i = n ? 1 : 0; i <= 120; i++) { const [x, y] = kub(b, i / 120); if (l.length) s += Math.hypot(x - l[l.length - 1].x, y - l[l.length - 1].y); l.push({ x, y, s }); } }); return l; })();
/** Der Ort auf dem Bogen bei Anteil 0 bis 1 seiner Länge. */
const ort = (f: number) => { const s = Math.min(1, Math.max(0, f)) * PUNKTE[PUNKTE.length - 1].s; const i = PUNKTE.findIndex((p) => p.s >= s); if (i <= 0) return PUNKTE[0]; const a = PUNKTE[i - 1], b = PUNKTE[i], t = (s - a.s) / (b.s - a.s || 1); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; };
// Der Weg eines Unternehmens: gründen, eintreten, finanzieren, absichern, führen, entlasten, übergeben.
const ROUTE = ["gesellschaften", "markteintritt", "finanzierung", "pruefung", "strategie", "digital", "nachfolge"].map(gruppe);
const anteil = (k: number) => 0.065 + (k * 0.87) / (ROUTE.length - 1);
/** 2 — DIE ROUTE: Der blaue Bogen läuft weiter, von der Gründung bis zur Nachfolge. Sieben Stationen, das Licht reist mit. */
export function BannerRoute() {
  const w = useWelt(); const [ref, an, da] = useSichtbar<HTMLElement>(); const [i, setI] = useState(0); const [halt, setHalt] = useState(false); const [aus, setAus] = useState(false);
  const voll = useRef<SVGPathElement>(null), glut = useRef<SVGPathElement>(null), licht = useRef<SVGGElement>(null), pos = useRef(0);
  useEffect(() => { if (!an || halt || aus || ruhig()) return; const id = setTimeout(() => setI((i + 1) % ROUTE.length), 5200); return () => clearTimeout(id); }, [i, an, halt, aus]);
  useEffect(() => {
    const ziel = da ? anteil(i) : 0;
    const setze = (p: number) => { pos.current = p; const o = ort(p); for (const el of [voll.current, glut.current]) el?.style.setProperty("stroke-dashoffset", String(1 - p)); licht.current?.setAttribute("transform", `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})`); };
    if (ruhig()) { setze(ziel); return; }
    const von = pos.current, t0 = performance.now(), dauer = 700 + Math.abs(ziel - von) * 1700; let id = 0;
    const bild = (t: number) => { const p = Math.min(1, (t - t0) / dauer), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; setze(von + (ziel - von) * e); if (p < 1) id = requestAnimationFrame(bild); };
    id = requestAnimationFrame(bild); return () => cancelAnimationFrame(id);
  }, [i, da]);
  return (
    <section className={`lb lb-route ${da ? "an" : ""}`} ref={ref} aria-labelledby="lb-route-h">
      <div className="lb-rahmen">
        <Kopf id="lb-route-h" mitte a="Von der Gründung" b="bis zur Nachfolge." text="Dreiundzwanzig Leistungen in sieben Feldern. Ein Ansprechpartner begleitet Sie von Station zu Station." />
        <div className="lr-buehne" onMouseEnter={() => setHalt(true)} onMouseLeave={() => setHalt(false)}>
          <div className="lr-pfad" aria-hidden="true"><svg viewBox="0 0 1200 280" preserveAspectRatio="none" focusable="false">
            <defs><linearGradient id="lr-verlauf" gradientUnits="userSpaceOnUse" x1="30" y1="0" x2="1170" y2="0"><stop offset="0" stopColor="#1d4ed8" /><stop offset="1" stopColor="#3d95ff" /></linearGradient></defs>
            <path className="lr-fern" d="M30 244 C250 282 380 96 600 148 S960 182 1170 74" /><path className="lr-spur" d={PFAD} pathLength={1} />
            <path className="lr-glut" ref={glut} d={PFAD} pathLength={1} /><path className="lr-voll" ref={voll} d={PFAD} pathLength={1} stroke="url(#lr-verlauf)" />
            <g ref={licht} className="lr-licht"><circle r="17" /><circle r="9" /><circle r="4.2" /></g>
          </svg></div>
          <ol className="lr-stationen">{ROUTE.map((g, k) => { const o = ort(anteil(k)); return (
            <li key={g.id} className={`${k === i ? "offen" : ""} ${k < i ? "war" : ""} ${k % 2 || k === ROUTE.length - 1 ? "oben" : "unten"}`} style={{ "--px": (o.x / 12).toFixed(2), "--py": (o.y / 2.8).toFixed(2), "--k": k } as CSSProperties}>
              <button type="button" className="lr-punkt" aria-expanded={k === i} aria-controls={`lr-${g.id}`} onClick={() => setI(k)} onMouseEnter={() => setI(k)} onFocus={() => setI(k)}><i aria-hidden="true" /><span>{g.name}</span></button>
              <div className="lr-fach"><div className="lr-karte lb-glas" id={`lr-${g.id}`} aria-hidden={k !== i}><h3 className="lb-auge">{g.name}</h3><p>{g.satz}</p>
                <ul>{felderVon(g.id).map((f, n) => <li key={f.slug} style={{ "--n": n } as CSSProperties} className={f.haupt ? "haupt" : ""}><a href={w.zu(f.slug)} tabIndex={k === i ? 0 : -1}><b>{f.name}</b><Pfeil /></a></li>)}</ul></div></div>
            </li>); })}</ol>
          <div className="lr-platz" aria-hidden="true" />
        </div>
        <div className="lb-fuss"><a className="lb-knopf" href={w.uebersicht}>Alle Leistungen<Pfeil /></a><Halt aus={aus} setAus={setAus} /></div>
      </div>
    </section>
  );
}

// ═══ 3 · DIE MAPPE ══════════════════════════════════════════════════════════════════════════════════════════════════
/** 3 — DIE MAPPE: ein Stapel Glas-Blätter wie die Urkunde im Hero. Je Leistung ein Blatt mit dem Ergebnis als Zeichnung. */
export function BannerMappe() {
  const w = useWelt(); const [ref, an, da] = useSichtbar<HTMLElement>(); const [i, setI] = useState(0); const [halt, setHalt] = useState(false); const [aus, setAus] = useState(false);
  const zug = useRef<number | null>(null), gezogen = useRef(false); const n = FELDER.length; const geh = (d: number) => setI((x) => (x + d + n) % n);
  useEffect(() => { if (!an || halt || aus || ruhig()) return; const id = setTimeout(() => setI((x) => (x + 1) % n), 3600); return () => clearTimeout(id); }, [i, an, halt, aus, n]);
  const f = FELDER[i];
  return (
    <section className={`lb lb-mappe ${da ? "an" : ""}`} ref={ref} aria-labelledby="lb-mappe-h"><Netz />
      <div className="lb-rahmen">
        <div className="lm-text">
          <Kopf id="lb-mappe-h" a="Jede Leistung endet" b="mit etwas in der Hand." text="Gesellschaft, Bericht, Mappe oder Plan: dreiundzwanzig Leistungen, jede mit einem Ergebnis, das Sie ansehen und weitergeben können." />
          <div className="lm-felder" role="group" aria-label="Felder">{GRUPPEN.map((g) => <button type="button" className="lb-pille" key={g.id} aria-pressed={f.gruppe === g.id} onClick={() => setI(FELDER.findIndex((x) => x.gruppe === g.id))}>{g.name}</button>)}</div>
          <div className="lm-steuer"><button type="button" className="lm-rund" aria-label="Vorherige Leistung" onClick={() => geh(-1)}><Pfeil links /></button><button type="button" className="lm-rund" aria-label="Nächste Leistung" onClick={() => geh(1)}><Pfeil /></button><i className="lm-lauf" style={{ "--p": (i + 1) / n } as CSSProperties} aria-hidden="true" /><Halt aus={aus} setAus={setAus} /></div>
        </div>
        <div className="lm-stapel" onMouseEnter={() => setHalt(true)} onMouseLeave={() => setHalt(false)} onPointerDown={(e) => { zug.current = e.clientX; gezogen.current = false; }} onPointerUp={(e) => { if (zug.current === null) return; const d = e.clientX - zug.current; zug.current = null; if (Math.abs(d) > 44) { gezogen.current = true; geh(d < 0 ? 1 : -1); } }} onPointerCancel={() => { zug.current = null; }}>
          {FELDER.map((x, k) => { const p = (k - i + n) % n; const lage = p === 0 ? "vorn" : p <= 3 ? `h${p}` : p === n - 1 ? "weg" : "fern"; return (
            <a key={x.slug} href={w.zu(x.slug)} className={`lm-blatt ${lage}`} aria-hidden={p !== 0} tabIndex={p === 0 ? 0 : -1} draggable={false} onClick={(e) => { if (gezogen.current) { e.preventDefault(); gezogen.current = false; } else if (p !== 0) { e.preventDefault(); setI(k); } }}>
              <span className="lm-kopf"><i className="lb-auge">{gruppe(x.gruppe).name}</i><i>Muster</i></span>
              <b>{x.name}</b><Muster slug={x.slug} /><small>{x.zeile}</small><em className="lb-text">Leistung ansehen<Pfeil /></em>
            </a>); })}
        </div>
      </div>
    </section>
  );
}
