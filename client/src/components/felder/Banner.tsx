// DER BANNER DER STARTSEITE: „DIE TAFEL“ (E-635). Justin, 23.12.2026: „Wir nehmen Banner 1 – aber Banner 1 muss mehr Design
// der jetzigen Startseite haben.“ Darum folgt er Baustein für Baustein dem zweiten Akt der Startseite (E-542) und ihren
// Grundwerten (styles/global-tokens.css, E-510): Kopf in der Mitte mit Tipp-Zeile, darunter EINE Glas-Karte wie das Mandat,
// mit der großen dünnen Zahl, Zeilen an Haarlinien, Pillen „Für wen“. Schrift „FIAON Inter“, keine Feder mit Überschwingen.
// Alle 23 Leistungen stehen mit Namen da; die Tipp-Zeile nennt eine nach der anderen, das Licht gleitet zu ihrer Zeile.
// Liest nur das Verzeichnis (shared/fiaon-felder/register*.ts). Stil: styles/felder-banner.css (Wurzel .lb).
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useHaus, useHaussatz } from "@/components/site/global/hausansicht";
import { useGeste } from "@/components/site/global/geste";
import { ruhig, useVz, useWelt, useWorte } from "./welt";
import "@/styles/global-tokens.css";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/felder-banner.css";

/** Ist der Banner im Bild? `an`: gerade jetzt (die Tipp-Zeile läuft), `da`: schon einmal (Auftakt nur einmal). */
function useSichtbar<T extends HTMLElement>() {
  const ref = useRef<T>(null); const [an, setAn] = useState(false); const [da, setDa] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { setAn(e.isIntersecting); if (e.isIntersecting) setDa(true); }, { threshold: 0.18 }); io.observe(el); return () => io.disconnect(); }, []);
  return [ref, an, da] as const;
}
/** Schmale Ansicht: Die sieben Felder klappen auf, statt nebeneinander zu stehen. */
function useSchmal() {
  const [schmal, setSchmal] = useState(false);
  useEffect(() => { const m = matchMedia("(max-width: 760px)"); const f = () => setSchmal(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return schmal;
}
const Pfeil = () => <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Winkel = () => <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** Die Tipp-Zeile der Startseite (E-442), hier mit allen Leistungen: Der Satz steht, wird gelöscht, der nächste tippt sich.
 *  `fest`: Der Zeiger liegt auf einer Zeile der Tafel — dann steht deren Satz still. `onWechsel` meldet die Leistung. */
function Tipp({ vor, saetze, laeuft, fest, onWechsel }: { vor: string; saetze: string[]; laeuft: boolean; fest: number | null; onWechsel: (i: number) => void }) {
  const [st, setSt] = useState({ i: 0, n: saetze[0].length, tippt: false }); const stand = useRef(st); stand.current = st;
  useEffect(() => { onWechsel(st.i); }, [st.i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (fest !== null) { setSt({ i: fest, n: saetze[fest].length, tippt: false }); return; }
    if (!laeuft || ruhig()) return;
    let { i, n } = stand.current; let modus: "halten" | "loeschen" | "tippen" = n >= saetze[i].length ? "halten" : "tippen"; let uhr = 0;
    const plan = (ms: number) => { uhr = window.setTimeout(schritt, ms); };
    const schritt = () => {
      if (modus === "halten") { modus = "loeschen"; setSt({ i, n, tippt: true }); plan(16); return; }
      if (modus === "loeschen") { if (n > 0) { n = Math.max(0, n - 2); setSt({ i, n, tippt: true }); plan(16); return; } i = (i + 1) % saetze.length; modus = "tippen"; setSt({ i, n: 0, tippt: true }); plan(360); return; }
      if (n < saetze[i].length) { n++; setSt({ i, n, tippt: true }); plan(saetze[i][n - 1] === " " ? 90 : 40 + ((n * 37) % 30)); return; }
      modus = "halten"; setSt({ i, n, tippt: false }); plan(2600);
    };
    plan(modus === "halten" ? 2000 : 60);
    return () => window.clearTimeout(uhr);
  }, [laeuft, fest, saetze]);
  return <p className="lb-tipp" aria-hidden="true">{vor}<b>{saetze[st.i].slice(0, st.n)}</b><i className={st.tippt ? "" : "ruht"} /></p>;
}
/** Die Tipp-Zeile der feinen Startseite (E-698): eine Uhr für alles. Der alte Satz geht, das Licht gleitet zur nächsten Zeile, dann tippt
 *  sich ihr Satz, und 3,4 Sekunden lang steht alles still. Es wird nichts mehr Zeichen für Zeichen gelöscht. */
function TippFein({ vor, saetze, laeuft, fest, onWechsel }: { vor: string; saetze: string[]; laeuft: boolean; fest: number | null; onWechsel: (i: number) => void }) {
  const [st, setSt] = useState({ i: 0, n: saetze[0].length, tippt: false, weg: false }); const stand = useRef(st); stand.current = st;
  useEffect(() => { onWechsel(st.i); }, [st.i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (fest !== null) { setSt({ i: fest, n: saetze[fest].length, tippt: false, weg: false }); return; }
    if (!laeuft || ruhig()) return;
    let { i, n } = stand.current; let uhr = 0;
    const plan = (f: () => void, ms: number) => { uhr = window.setTimeout(f, ms); };
    const halten = () => { setSt({ i, n, tippt: false, weg: false }); plan(hinaus, 3400); };
    const hinaus = () => { setSt({ i, n, tippt: false, weg: true }); plan(weiter, 120); };
    const weiter = () => { i = (i + 1) % saetze.length; n = 0; setSt({ i, n, tippt: true, weg: false }); plan(tippen, 240); };
    const tippen = () => { n++; if (n >= saetze[i].length) { n = saetze[i].length; halten(); return; } setSt({ i, n, tippt: true, weg: false }); plan(tippen, 28); };
    plan(n >= saetze[i].length ? hinaus : tippen, n >= saetze[i].length ? 1600 : 60);
    return () => window.clearTimeout(uhr);
  }, [laeuft, fest, saetze]);
  return <p className="lb-tipp" aria-hidden="true">{vor}<b data-weg={st.weg ? "" : undefined}>{saetze[st.i].slice(0, st.n)}</b><i className={st.tippt ? "" : "ruht"} /></p>;
}
/** Die Zahl läuft einmal von null zum Wert (wie die Zahlen der Startseite). */
function Zaehler({ bis, los }: { bis: number; los: boolean }) {
  const [z, setZ] = useState(bis);
  useEffect(() => {
    if (!los || ruhig()) { setZ(bis); return; }
    const t0 = performance.now(); let id = 0; setZ(0);
    const bild = (t: number) => { const p = Math.min(1, (t - t0 - 250) / 1300); if (p > 0) setZ(Math.round(bis * (1 - Math.pow(1 - p, 4)))); if (p < 1) id = requestAnimationFrame(bild); };
    id = requestAnimationFrame(bild); return () => cancelAnimationFrame(id);
  }, [bis, los]);
  return <span className="ziffern">{z}</span>;
}
const SPALTEN = [["gesellschaften", "strategie"], ["markteintritt", "pruefung", "nachfolge"], ["finanzierung", "digital"]];

export default function Banner() {
  const haus = useHaus(); const w = useWelt(); const t = useHaussatz(useWorte().banner); const vz = useHaussatz(useVz()); const FELDER = vz.felder; const schmal = useSchmal();
  const [ref, an, da] = useSichtbar<HTMLElement>(); const [fest, setFest] = useState<number | null>(null); const [i, setI] = useState(0); const [aus, setAus] = useState(false); const [offen, setOffen] = useState<readonly string[]>(haus ? [] : ["gesellschaften"]);
  const brett = useRef<HTMLDivElement>(null); const zeilen = useRef(new Map<string, HTMLElement>()); const [licht, setLicht] = useState<CSSProperties>({ opacity: 0 }); const [mass, setMass] = useState(0);
  const verben = useMemo(() => FELDER.map((f) => `${f.verb}.`), [FELDER]); const aktiv = FELDER[i].slug;
  useEffect(() => { const el = brett.current; if (!el || typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(() => setMass((m) => m + 1)); ro.observe(el); return () => ro.disconnect(); }, []);
  // Das Licht liegt genau unter der Zeile der genannten Leistung (gemessen ohne Verwandlungen, damit der Auftakt nicht stört).
  const war = useRef({ slug: "", x: -1 });
  useLayoutEffect(() => {
    const el = zeilen.current.get(aktiv), b = brett.current;
    if (!el || !b || schmal) { war.current = { slug: "", x: -1 }; setLicht({ opacity: 0 }); return; }
    let x = 0, y = 0; let e: HTMLElement | null = el; while (e && e !== b) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; }
    const neu: CSSProperties = { opacity: 1, width: el.offsetWidth, height: el.offsetHeight, transform: `translate(${x}px, ${y}px)` };
    if (!haus) { setLicht(neu); return; }
    // Feine Fassung: In derselben Spalte gleitet das Licht. In eine andere Spalte fährt es nie quer über die Karte: Es geht aus und dort wieder an.
    const alt = war.current; war.current = { slug: aktiv, x };
    if (alt.slug === aktiv) { setLicht({ ...neu, transition: "none" }); return; }
    if (Math.abs(alt.x - x) < 4) { setLicht(neu); return; }
    setLicht((l) => ({ ...l, opacity: 0, transition: undefined }));
    const id = window.setTimeout(() => setLicht({ ...neu, transition: "opacity 160ms linear" }), 130);
    return () => window.clearTimeout(id);
  }, [aktiv, mass, schmal, haus]);
  // Feine Fassung: Die Karte kommt einmal 24 px hoch (geste.ts), und der erste Satz tippt sich erst, wenn sie wirklich im Bild steht.
  useGeste(brett, 0.12, 0.08);
  const [bereit, setBereit] = useState(false);
  useEffect(() => {
    const el = brett.current;
    if (!haus || !el || typeof IntersectionObserver === "undefined") return;
    const soll = schmal ? 0.25 : 0.5;
    const io = new IntersectionObserver((alle) => setBereit(alle[alle.length - 1].intersectionRatio >= soll - 0.01), { threshold: [0, soll] });
    io.observe(el); return () => io.disconnect();
  }, [haus, schmal]);
  const TippZeile = haus ? TippFein : Tipp;
  return (
    <section className={`lb ue-schrift ${da ? "an" : ""}`} id="felder" ref={ref} aria-labelledby="lb-h" lang={w.sprache}>
      <div className="lb-rahmen">
        <div className="lb-kopf">
          {!haus && <p className="lb-auge">{t.auge}</p>}
          <h2 className="lb-h2" id="lb-h"><span>{t.h2a}</span><em>{t.h2b}</em></h2>
          <TippZeile vor={t.wir} saetze={verben} laeuft={(haus ? bereit : an) && !aus} fest={fest} onWechsel={setI} />
        </div>
        <div className="lb-buehne">
          <div className="lb-karte" ref={brett} onMouseLeave={() => setFest(null)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFest(null); }}>
            <i className="lb-licht" style={licht} aria-hidden="true" />
            <div className="lb-k-kopf"><span>{t.karteLinks}</span><span>{t.karteRechts}</span></div>
            <div className="lb-rumpf">
              <div className="lb-links">
                <p className="lb-label"><span>{t.label[0]}</span><span>{t.label[1]}</span></p>
                <p className="lb-zahl" aria-label={t.anzahl(FELDER.length)}><Zaehler bis={FELDER.length} los={da && !haus} /><span className="einheit" aria-hidden="true">{t.einheit}</span></p>
                <p className="lb-satz">{t.satz}</p>
                <div className="lb-posten"><p className="lb-label">{t.haupt}</p>{FELDER.filter((f) => f.haupt).map((f) => <a key={f.slug} href={w.zu(f.slug)}><b>{f.name}</b><Pfeil /><span>{f.zeile}</span></a>)}</div>
              </div>
              <div className="lb-felder">{SPALTEN.map((sp, s) => (
                <div key={s} className="lb-spalte">{sp.map((id, k) => { const g = vz.gruppe(id); const liste = vz.felderVon(id); const auf = offen.includes(id); return (
                  <div key={id} className={`lb-feld ${auf ? "offen" : ""}`} style={{ "--k": Math.min(5, s + k), "--o": vz.gruppen.indexOf(g) } as CSSProperties}>
                    <h3>{schmal ? <button type="button" aria-expanded={auf} aria-controls={`lb-${id}`} onClick={() => setOffen((o) => (auf ? o.filter((x) => x !== id) : haus ? [...o, id] : [id]))}><span>{g.name}</span><Winkel /></button> : g.name}</h3>
                    <div className="lb-fach" id={`lb-${id}`}><ul>{liste.map((f) => { const n = FELDER.indexOf(f); return <li key={f.slug}><a href={w.zu(f.slug)} tabIndex={schmal && !auf ? -1 : 0} ref={(e) => { if (e) zeilen.current.set(f.slug, e); else zeilen.current.delete(f.slug); }} className={`${f.slug === aktiv ? "an" : ""} ${f.haupt ? "haupt" : ""}`} {...(haus ? { onPointerMove: (e: PointerEvent) => { if (e.pointerType === "mouse" && (e.movementX || e.movementY)) setFest(n); } } : { onMouseEnter: () => setFest(n) })} onFocus={() => setFest(n)}><span>{f.kurz}</span><Pfeil /></a></li>; })}</ul></div>
                  </div>); })}</div>))}</div>
            </div>
            <div className="lb-k-fuss">
              <div className="lb-fuerwen"><span>{t.fuerWen}</span>{vz.felderVon("branchen").map((f) => <a key={f.slug} className="lb-chip" href={w.zu(f.slug)}>{f.name}</a>)}</div>
              <div className="lb-tun">{!ruhig() && <button type="button" className="lb-halt" aria-pressed={aus} onClick={() => setAus(!aus)}>{t.halt[aus ? 1 : 0]}</button>}<a className="lb-knopf" href={w.uebersicht}>{t.alle}<Pfeil /></a></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
