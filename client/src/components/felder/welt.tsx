// BERATUNGSFELDER — gemeinsame Welt der Leistungsseiten (E-633): Verweise, Schalter, Bewegung.
// Bewegung seit E-645 (24.12.2026): Jede läuft genau einmal, wenn ihr Abschnitt ins Bild kommt — nichts hängt mehr per
// JavaScript an der Scrollposition (Justin: Scroll-gekoppelte Effekte „ruckeln“). Tiefe am Bildlauf macht nur noch CSS
// (animation-timeline in felder.css), das Licht unter dem Zeiger eine Messung je Bild.
import { createContext, Fragment, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { FELD_UEBERSICHT, feldPfad, type FeldSprache } from "@shared/fiaon-felder/pfade";
import { verzeichnisIn } from "@shared/fiaon-felder/register-en";
import { WORTE } from "@shared/fiaon-felder/worte";
import { mitPortraitStand } from "@shared/fiaon-portraits";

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
// Porträts (p-…) tragen den Stand der Team-Fotos: Sie liegen unter festem Namen und werden 30 Tage zwischengespeichert (E-645).
/** Ein Satz in Sinn-Stücken: getrennt am Komma, wenn davor und danach mindestens zwei Wörter stehen. Muss die Zeile brechen, bricht sie dort und
 *  nicht mitten im Gedanken („Zwei Formulare, / ein Unterschied.“ statt „Zwei Formulare, ein / Unterschied.“). */
const teile = (x: string): string[] => {
  const w = x.split(" "); const r: string[] = []; let von = 0;
  w.forEach((y, i) => { if (y.endsWith(",") && i > von && w.length - i > 2) { r.push(w.slice(von, i + 1).join(" ")); von = i + 1; } });
  return [...r, w.slice(von).join(" ")];
};
/** Überschrift satzweise (E-645): Jeder Satz wird ein eigenes Stück, das beisammen bleibt. Getrennt wird nur an „Satzzeichen, Leerzeichen,
 *  Großbuchstabe“ — ohne Rückblick und ohne Unicode-Klassen im Suchmuster (ältere Safari, Typprüfung mit altem Ziel). Der Text bleibt Zeichen für Zeichen derselbe. */
export function Saetze({ text }: { text: string }) {
  const t: string[] = []; let von = 0;
  for (let i = 0; i < text.length - 2; i++) if (".?!".includes(text[i]) && text[i + 1] === " " && /[A-ZÄÖÜ]/.test(text[i + 2])) { t.push(text.slice(von, i + 1)); von = i + 2; }
  t.push(text.slice(von));
  // „US-Gesellschaft“, „E-2-Visum“: Nach einer kurzen Vorsilbe mit Bindestrich bricht die Zeile nicht. Nur sehr lange Wörter
  // („US-Einwanderungsanwalt“) dürfen es am Handy, sonst liefen sie über den Rand.
  const fest = (x: string) => x.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}{/^[A-Za-zÄÖÜäöü]{1,3}-[A-Za-zÄÖÜäöü0-9]/.test(w) ? <span className={w.length > 17 ? "fl-fest lang" : "fl-fest"}>{w}</span> : w}</Fragment>);
  const satz = (x: string) => { const st = teile(x); return st.length < 2 ? fest(x) : st.map((y, i) => <Fragment key={i}>{i > 0 && " "}<span className="fl-teil">{fest(y)}</span></Fragment>); };
  return t.length < 2 ? <>{satz(text)}</> : <>{t.map((x, i) => <Fragment key={i}>{i > 0 && " "}<span className="fl-satz">{satz(x)}</span></Fragment>)}</>;
}
/** Bilder, die unter altem Namen neu gesetzt wurden: Der Stand sorgt dafür, dass der Browser die neue Datei holt (30 Tage Zwischenspeicher). */
const BILD_STAND: Record<string, string> = { delaware: "2026-12-28", "delaware-f": "2026-12-28", florida: "2026-12-28", stadt: "2026-12-24", terrasse: "2026-12-24", etage: "2026-12-24", tisch: "2026-12-25-2" };
/** Filme, die am 24.12.2026 neu geschnitten wurden (vor und zurück statt Überblendung am Schleifen-Ende, die Doppelbilder zeigte), und die zwei ältesten, am 28.12. in voller Schärfe neu erzeugt. */
const FILM_NEU = new Set(["delaware", "florida"]);
const FILM_STAND = new Set(["stadt", "terrasse", "miami", "wyoming", "bibliothek", "dachstuhl", "lager", "rechner", "sessel", "strasse", "treppe", "zahnrad"]);
export const useBild = () => { const { bilder } = useWelt(); return (n: string, klein = false) => { const u = `${bilder}/${n}${klein ? "-s" : ""}.webp`; return n.startsWith("p-") ? mitPortraitStand(u) : BILD_STAND[n] ? `${u}?v=${BILD_STAND[n]}` : u; }; };

export const ruhig = (): boolean => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Setzt die Klasse „da“, sobald das Element ins Bild kommt (einmal). Wer per Tastatur hineinkommt oder druckt, sieht sofort den Endzustand. */
export function useDa<T extends HTMLElement>(rand = "0px 0px -12% 0px"): RefObject<T> {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const an = () => el.classList.add("da");
    if (ruhig() || typeof IntersectionObserver === "undefined") { an(); return; }
    // Alle Meldungen lesen: Nach einem schnellen Sprung kommen „draußen“ und „drin“ gebündelt (E-640).
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { an(); io.disconnect(); } }, { rootMargin: rand });
    io.observe(el);
    const sofort = () => { an(); io.disconnect(); };
    el.addEventListener("focusin", sofort, { once: true }); addEventListener("beforeprint", sofort);
    return () => { io.disconnect(); el.removeEventListener("focusin", sofort); removeEventListener("beforeprint", sofort); };
  }, [rand]);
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

/** Licht unter dem Zeiger: setzt --kx/--ky/--kl auf der Fläche mit data-zl, über der der Zeiger steht. Eine Messung je Bild, nur mit Maus. */
export function useZeigerlicht<T extends HTMLElement>(): RefObject<T> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const wurzel = ref.current; if (!wurzel || ruhig() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let bild = 0; let x = 0, y = 0; let ziel: Element | null = null; let letzte: HTMLElement | null = null;
    const aus = () => { letzte?.style.setProperty("--kl", "0"); letzte = null; };
    const zeichne = () => {
      bild = 0; const z = ziel?.closest?.<HTMLElement>("[data-zl]") ?? null;
      if (letzte && letzte !== z) aus();
      if (z) { const r = z.getBoundingClientRect(); z.style.setProperty("--kx", `${(x - r.left).toFixed(0)}px`); z.style.setProperty("--ky", `${(y - r.top).toFixed(0)}px`); z.style.setProperty("--kl", "1"); letzte = z; }
    };
    const f = (e: PointerEvent) => { x = e.clientX; y = e.clientY; ziel = e.target as Element; if (!bild) bild = requestAnimationFrame(zeichne); };
    const weg = () => { if (bild) { cancelAnimationFrame(bild); bild = 0; } ziel = null; aus(); };
    wurzel.addEventListener("pointermove", f, { passive: true }); wurzel.addEventListener("pointerleave", weg);
    return () => { wurzel.removeEventListener("pointermove", f); wurzel.removeEventListener("pointerleave", weg); if (bild) cancelAnimationFrame(bild); };
  }, []);
  return ref;
}

/** Wörter, die nacheinander aufsteigen (Bühne). `ab`: Platz des ersten Wortes in der Reihe. */
export function Worte({ text, ab = 0 }: { text: string; ab?: number }) {
  return <>{text.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="w"><span style={{ "--i": ab + i } as CSSProperties}>{w}</span></span></Fragment>)}</>;
}

// Breite der Zeichen in der Titelschrift, in Geviert (Newsreader 300 mit Laufweite −0,045 em; im Browser gemessen, je Gruppe der größte Wert).
const ZEICHEN_BREITE: [string, number][] = [["MW", .955], ["m", .815], ["w%", .75], ["OQHNUGDÖÜ", .744], ["AXKCVYTÄ", .672], ["REZBßLPF", .602], ["0123456789$€£", .555],
  ["pdn+×−hvboöquüykxS§", .532], ["gaäe–cz", .465], ["srf/", .36], ["tJI-\u2011", .288], [";i()l:j \u00a0.’,'·!", .221]];
/** Für die großen Werte einer Kartenreihe: Breite des längsten untrennbaren Teils aller Werte (ganz = jeder Wert bleibt in einer Zeile) als --b.
 *  Die Karten verkleinern die Schrift nur dann, wenn ein Wert sonst über den Rand liefe, und dann alle gleich (felder.css, .fl-mass und .fl-eng). */
export function mass(werte: string[], ganz = false): CSSProperties {
  const b = (t: string) => { let s = 0; for (let i = 0; i < t.length; i++) s += ZEICHEN_BREITE.find(([z]) => z.includes(t[i]))?.[1] ?? .96; return s; };
  return { "--b": Math.max(...werte.flatMap((w) => (ganz ? [w] : w.split(" "))).map(b)).toFixed(2) } as CSSProperties;
}
/** Ein großer Wert: Seine Zeichen steigen nacheinander auf, sobald die Karte im Bild steht (Klasse „da“ der Kartenreihe, felder.css .fl-zaehl).
 *  Bis zum 27.12.2026 zählte die Zahl hoch und zeigte unterwegs falsche Beträge, auch bei Strafen und Gebühren mit amtlicher Quelle. Jetzt steht nie
 *  ein anderer Wert da als der richtige. Vorlesende Programme lesen den Wert als ein Stück, das Drucken braucht keine Sonderbehandlung. */
export function Zaehl({ wert }: { wert: string }) {
  let n = 0;
  return <span className="fl-zaehl"><span aria-hidden="true">{wert.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="zw">{(/\d/.test(w) ? Array.from(w) : [w]).map((z, k) => <span key={k} className="zf" style={{ "--z": n++ } as CSSProperties}>{z}</span>)}</span></Fragment>)}</span><span className="fl-nur">{wert}</span></span>;
}

/** Sprung zu einem Abschnitt der Seite: rollt hin und setzt den Fokus dorthin, damit Tastatur und Vorlese-Programm am Ziel weitermachen. */
export const springe = (ziel: Element | null) => { if (!(ziel instanceof HTMLElement)) return; ziel.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth" }); if (!ziel.hasAttribute("tabindex")) ziel.tabIndex = -1; ziel.focus({ preventScroll: true }); };

export const Pfeil = ({ runter = false }: { runter?: boolean }) => (
  <svg className="fl-pfeil" viewBox="0 0 24 24" aria-hidden="true" style={runter ? { transform: "rotate(90deg)" } : undefined}><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
);

/** Bild oder stiller Film (läuft nur im Bild und nur mit erlaubter Bewegung). */
/** Filme, deren Anfang einen anderen Ausschnitt zeigt als das Standbild gleichen Namens. Dort steht beim Laden das erste Filmbild (…-f.webp), sonst
 *  blendet der Film über ein verschobenes Bild und man sieht kurz beide. Neuer Film: Versatz messen, bei Bedarf Startbild ablegen und hier eintragen. */
const FILM_ANFANG = new Set(["atlantik", "belege", "bibliothek", "dachstuhl", "delaware", "florida", "koffer", "laden", "lager", "muenzen", "praegung", "rechner", "sessel", "staatshaus", "tisch", "treppe", "wyoming", "zettel"]);
export function Szene({ bild, film, alt = "", lage, lageHandy, eilig = false, klasse = "" }: { bild: string; film?: string; alt?: string; lage?: string; lageHandy?: string; eilig?: boolean; klasse?: string }) {
  const b = useBild(); const { bilder } = useWelt(); const v = useRef<HTMLVideoElement>(null); const [laeuft, setLaeuft] = useState(false);
  useEffect(() => {
    const el = v.current; if (!el || ruhig()) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!el.src) el.src = `${bilder}/${film}.mp4${film && FILM_NEU.has(film) ? "?v=2026-12-28" : film && FILM_STAND.has(film) ? "?v=2026-12-24" : ""}`; el.play().then(() => setLaeuft(true)).catch(() => {}); } else el.pause(); }, { rootMargin: "10% 0px" });
    io.observe(el); return () => io.disconnect();
  }, [film, bilder]);
  const stil = lage || lageHandy ? ({ "--lage": lage, "--lage-h": lageHandy } as CSSProperties) : undefined; const start = film && FILM_ANFANG.has(film) ? `${film}-f` : bild;
  return (
    <div className={`fl-szene ${klasse}`} style={stil}>
      <img src={b(start)} srcSet={`${b(start, true)} 960w, ${b(start)} ${start === bild ? 2200 : 1600}w`} sizes="100vw" alt={alt} loading={eilig ? "eager" : "lazy"} decoding="async" {...(eilig ? { fetchpriority: "high" } as object : {})} />
      {film && <video ref={v} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} className={laeuft ? "an" : ""} />}
    </div>
  );
}
