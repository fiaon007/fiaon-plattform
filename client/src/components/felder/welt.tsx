// BERATUNGSFELDER — gemeinsame Welt der Leistungsseiten (E-633): Verweise, Schalter, Bewegung.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { FELD_UEBERSICHT, feldPfad, type FeldSprache } from "@shared/fiaon-felder/pfade";
import { verzeichnisIn } from "@shared/fiaon-felder/register-en";
import { WORTE } from "@shared/fiaon-felder/worte";

export interface FeldWeltWerte {
  sprache: FeldSprache;
  /** Adresse einer Leistungsseite. */
  zu: (slug: string) => string;
  uebersicht: string;
  /** Startseite von FIAON Global. */
  start: string;
  gespraech: string;
  angebot: string;
  /** Dieselbe Seite in der anderen Sprache (für den Sprachwechsel). */
  schwester?: string;
  /** Pfad zu Bildern und Filmen. */
  bilder: string;
  extern?: boolean;
}
/** Die Werte auf fiaon.com: „Gespräch“ und „Angebot“ führen zum Kalender und zum Honorarrechner der Startseite. */
export const feldWelt = (sprache: FeldSprache, schwester?: string): FeldWeltWerte => {
  const en = sprache === "en"; const start = en ? "/en" : "/";
  return { sprache, zu: (s) => feldPfad(s, sprache), uebersicht: feldPfad(FELD_UEBERSICHT, sprache), start, gespraech: `${start}#gespraech`, angebot: `${start}#konfigurator`, schwester, bilder: "/felder" };
};
export const FeldWelt = createContext<FeldWeltWerte>(feldWelt("de"));
export const useWelt = () => useContext(FeldWelt);
/** Die Wörter der Bauteile und das Verzeichnis in der Sprache der Seite. */
export const useWorte = () => WORTE[useWelt().sprache];
export const useVz = () => verzeichnisIn(useWelt().sprache);
export const useBild = () => { const { bilder } = useWelt(); return (n: string, klein = false) => `${bilder}/${n}${klein ? "-s" : ""}.webp`; };

export const ruhig = (): boolean => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Setzt die Klasse „da“, sobald das Element ins Bild kommt (einmal). */
export function useDa<T extends HTMLElement>(rand = "0px 0px -12% 0px"): RefObject<T> {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    if (ruhig()) { el.classList.add("da"); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("da"); io.unobserve(e.target); } }), { rootMargin: rand });
    io.observe(el);
    return () => io.disconnect();
  }, [rand]);
  return ref;
}

// Eine Messung je Bild für alle Elemente mit Fahrt: --f läuft von 0 (Oberkante am unteren Bildrand) bis 1 (Unterkante am oberen Bildrand),
// --k von 0 bis 1, während das Element am oberen Rand klebt.
const fahrer = new Map<HTMLElement, ((f: number, k: number) => void) | undefined>();
let bild = 0;
function messen() {
  bild = 0; const h = window.innerHeight;
  fahrer.forEach((ruf, el) => {
    const r = el.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (h - r.top) / (h + r.height)));
    const k = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - h)));
    if (r.bottom < -h || r.top > 2 * h) return;
    el.style.setProperty("--f", f.toFixed(4)); el.style.setProperty("--k", k.toFixed(4)); ruf?.(f, k);
  });
}
const planen = () => { if (!bild) bild = requestAnimationFrame(messen); };
export function useFahrt<T extends HTMLElement>(ruf?: (f: number, k: number) => void): RefObject<T> {
  const ref = useRef<T>(null); const letzter = useRef(ruf); letzter.current = ruf;
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (ruhig()) { el.style.setProperty("--f", ".5"); el.style.setProperty("--k", "1"); letzter.current?.(0.5, 1); return; }
    if (!fahrer.size) { addEventListener("scroll", planen, { passive: true }); addEventListener("resize", planen); }
    fahrer.set(el, (f, k) => letzter.current?.(f, k)); planen();
    return () => { fahrer.delete(el); if (!fahrer.size) { removeEventListener("scroll", planen); removeEventListener("resize", planen); } };
  }, []);
  return ref;
}

/** Welcher Punkt einer Liste steht gerade in der Bildmitte? */
export function useMitte(anzahl: number): [number, (i: number) => (el: HTMLElement | null) => void] {
  const [aktiv, setAktiv] = useState(0); const els = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const i = els.current.indexOf(e.target as HTMLElement); if (i >= 0) setAktiv(i); } }), { rootMargin: "-48% 0px -48% 0px" });
    els.current.forEach((e) => e && io.observe(e));
    return () => io.disconnect();
  }, [anzahl]);
  return [aktiv, (i) => (el) => { els.current[i] = el; }];
}

export const Pfeil = ({ runter = false }: { runter?: boolean }) => (
  <svg className="fl-pfeil" viewBox="0 0 24 24" aria-hidden="true" style={runter ? { transform: "rotate(90deg)" } : undefined}><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
);

/** Bild oder stiller Film (läuft nur im Bild und nur mit erlaubter Bewegung). */
export function Szene({ bild, film, alt = "", lage, eilig = false, klasse = "" }: { bild: string; film?: string; alt?: string; lage?: string; eilig?: boolean; klasse?: string }) {
  const b = useBild(); const { bilder } = useWelt(); const v = useRef<HTMLVideoElement>(null); const [laeuft, setLaeuft] = useState(false);
  useEffect(() => {
    const el = v.current; if (!el || ruhig()) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!el.src) el.src = `${bilder}/${film}.mp4`; el.play().then(() => setLaeuft(true)).catch(() => {}); } else el.pause(); }, { rootMargin: "10% 0px" });
    io.observe(el); return () => io.disconnect();
  }, [film, bilder]);
  const stil = lage ? { objectPosition: lage } : undefined;
  return (
    <div className={`fl-szene ${klasse}`}>
      <img src={b(bild)} srcSet={`${b(bild, true)} 960w, ${b(bild)} 2200w`} sizes="100vw" alt={alt} style={stil} loading={eilig ? "eager" : "lazy"} decoding="async" {...(eilig ? { fetchpriority: "high" } as object : {})} />
      {film && <video ref={v} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} style={stil} className={laeuft ? "an" : ""} />}
    </div>
  );
}
