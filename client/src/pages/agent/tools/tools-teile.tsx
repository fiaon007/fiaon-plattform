// ═══════════════════════════════════════════════════════════════════════════
// TOOLS — gemeinsame Teile der fünf Werkzeug-Seiten (E-567, 09.12.2026)
//
// Justin: „Mischung aus B und C … jeder Knopf, jedes Eingabefeld … 100 % … ALLES muss erklärbar sein“.
//   WERKZEUG_LISTE   die Werkzeuge — Kacheln der Übersicht, Reiter oben, Export WERKZEUGE (index.tsx)
//   ToolsReiter      Werkzeug-Reiter oben auf jeder Seite: wechseln ohne Umweg, die Adressen bleiben
//   WahlKarte        eine Antwort zum Antippen (Titel + Untertitel, aria-pressed) — außerhalb jeder
//                    Render-Funktion, damit der Fokus beim Antippen nicht verloren geht
//   Frage            eine Frage mit Nummer (wird zum Haken, sobald beantwortet)
//   Betrag           Euro-Betrag, der bei einer Änderung sanft zählt (ohne Bewegung: sofort)
//   markieren        Text markieren — wenn Kopieren nicht geht, reicht dann ⌘C
//   useErgebnisZeigen  steht ein neues Ergebnis außer Sicht (einspaltig: unter den Fragen), rollt die Seite sanft hin —
//                    nie, während du in einem Feld tippst oder einen Regler ziehst (dann erst, wenn du es verlässt)
//   Leerstand        „Hier erscheint gleich …“ im Ergebnis-Bereich
//   AmOrt            Bestätigung an der Stelle der Arbeit (zusätzlich zur Meldung, die immer im Bild steht)
//   einspaltig / nachRollen  kleine Helfer: Ist die Seite einspaltig (unter 1100 px)? Aufgeklapptes ganz ins Bild holen.
//   rollenUnterMeldungen  ins Bild rollen und oben Platz für offene Meldungen lassen (am Handy stehen sie oben)
//   meldungenSchliessen   alte, passende Meldungen schließen (kein doppelter Fehler, kein alter Fehler neben „Gespeichert“)
// Aussehen: client/src/styles/office-raum-tools.css (Präfix .r-tools-). Kein Blau, Farbe nur als Punkt.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject, type SyntheticEvent } from "react";
import { Link } from "wouter";
import { Package, Headset, Scale, Target, BookOpen, ArrowUpRight, X } from "lucide-react";
import { ARTEN } from "@shared/fiaon-leitfaeden";
import { ohneBewegung } from "../office-neu/bausteine";
import "@/styles/office-raum-tools.css";

/** Einspaltig wie im CSS (unter 1100 px): Ergebnis und Gesprächsakte stehen dann UNTER den Eingaben, nicht daneben. */
export const einspaltig = () => typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 1099px)").matches;

/** Wo enden die Meldungen oben im Bild? Am Handy stehen sie oben (dann ihr unterer Rand), am Rechner unten (dann 0). */
const meldungenOben = () => {
  const s = typeof document !== "undefined" ? document.querySelector<HTMLElement>(".on-meldungen")?.getBoundingClientRect() : null;
  return s && s.height >= 8 && s.top < window.innerHeight / 2 ? s.bottom : 0;
};

/**
 * E-567 (Prüfung 2): Rollt etwas ins Bild — und lässt dabei oben Platz für offene Meldungen. VORHER rollte die Seite am
 * Handy den Kunden-Bereich, den Budget-Regler oder den Kopf des Ergebnisses genau unter die Meldung oben (Zahl, Feld und
 * Überschrift waren bis zu 7 s verdeckt). NACHHER wird der Meldungs-Stapel gemessen (wie im Feed) und der Abstand oben
 * nur für diesen Sprung vergrößert; ohne Meldung gilt der Abstand aus dem CSS.
 */
export function rollenUnterMeldungen(el: HTMLElement | null, block: ScrollLogicalPosition = "start") {
  if (!el) return;
  el.style.scrollMarginTop = "";
  const frei = meldungenOben();
  if (frei) {
    const basis = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    if (frei + 14 > basis) el.style.scrollMarginTop = `${Math.round(frei + 14)}px`;
  }
  el.scrollIntoView({ block, behavior: ohneBewegung() ? "auto" : "smooth" });
}

/** Schließt offene Meldungen, deren Text passt (über ihr eigenes „×“) — so stehen nach einem neuen Versuch nicht zwei
 *  Fehler übereinander, und nach dem Erfolg steht kein alter Fehler mehr neben „Gespeichert“. */
export function meldungenSchliessen(passt: (text: string) => boolean) {
  if (typeof document === "undefined") return;
  document.querySelectorAll<HTMLElement>(".on-meldung:not(.geht)").forEach((m) => {
    const text = m.querySelector(":scope > span:nth-of-type(2)")?.textContent ?? "";
    if (passt(text)) m.querySelector<HTMLButtonElement>(":scope > button")?.click();
  });
}

/** Eine neu erschienene Frage (über ihre id) ins Bild holen — nur so weit wie nötig; steht sie schon im Bild, rollt nichts. */
export function frageZeigen(anker: string) {
  window.setTimeout(() => document.getElementById(anker)?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }), 60);
}

/** Für <details>: Klappt etwas am unteren Rand auf, rollt die Seite nur so weit, dass die Antwort ganz zu sehen ist. */
export function nachRollen(ev: SyntheticEvent<HTMLDetailsElement>) {
  const d = ev.currentTarget;
  if (!d.open) return;
  window.requestAnimationFrame(() => d.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }));
}

export interface Werkzeug {
  href: string; reiter: string; Icon: typeof Package; titel: string; text: string; hinweis: string;
  /** Eine dünne Zahl auf der Kachel (aus dem Code, keine Abfrage) und ihr Wort darunter. */
  zahl?: number; zahlText: string; extern?: boolean;
}

// E-567: VORHER nannte die Kachel „Gesprächs-Begleiter“ nur vier Gesprächsarten — es sind ARTEN.length Leitfäden.
export const WERKZEUG_LISTE: Werkzeug[] = [
  { href: "/agent/tools/paketfinder", reiter: "Paketfinder", Icon: Package, titel: "Paketfinder", text: "Vier Fragen aus dem Gespräch – das passende Paket, die Rate, deine Provision und drei fertige Sätze.", hinweis: "Im Gespräch", zahl: 4, zahlText: "Fragen" },
  { href: "/agent/tools/gespraech", reiter: "Gespräch", Icon: Headset, titel: "Gesprächs-Begleiter", text: "Leitfäden mit Timer, Abhak-Schritten und Einwänden – am Ende mit einem Klick ins Kontaktprotokoll.", hinweis: "Während des Anrufs", zahl: ARTEN.length, zahlText: "Leitfäden" },
  { href: "/agent/tools/recht", reiter: "Recht", Icon: Scale, titel: "Rechtsrechner", text: "Löschfrist, Verjährung und Inkassokosten – mit dem Satz, den du dem Kunden vorliest.", hinweis: "Wenn der Kunde fragt", zahl: 3, zahlText: "Rechner" },
  { href: "/agent/tools/tagescheck", reiter: "Tages-Check", Icon: Target, titel: "Tages-Check", text: "Dein Tag in Zahlen – und wen du jetzt anrufen solltest, mit Anruf-Knopf.", hinweis: "Morgens und zwischendurch", zahl: 5, zahlText: "Abschlüsse als Tagesziel" },
  { href: "/ratgeber", reiter: "Ratgeber", Icon: BookOpen, titel: "Ratgeber", text: "Alle öffentlichen Ratgeber-Artikel – zum Nachschlagen oder um dem Kunden im Gespräch einen Link zu schicken.", hinweis: "Zum Nachschlagen", zahlText: "", extern: true },
];

/** Die Werkzeug-Reiter oben: Übersicht · Paketfinder · Gespräch · Recht · Tages-Check · Ratgeber ↗ (Links — die Adressen bleiben). */
export function ToolsReiter({ aktiv }: { aktiv: string }) {
  const ref = useRef<HTMLElement>(null);
  // Am Handy rollen die Reiter waagerecht. E-567 (Prüfung): VORHER stand der aktive Reiter immer mittig — „Übersicht“
  // rutschte dabei links aus dem Bild (harte Kante). NACHHER rollt die Zeile nur, wenn der aktive Reiter nicht ganz zu
  // sehen ist, und blendet nur dort weich aus, wo es wirklich weitergeht (links und/oder rechts).
  const [kanten, setKanten] = useState({ links: false, rechts: false });
  useEffect(() => {
    const box = ref.current; const t = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !t || box.scrollWidth <= box.clientWidth) return;
    const tr = t.getBoundingClientRect(); const br = box.getBoundingClientRect();
    if (tr.right > br.right - 34) box.scrollLeft += tr.right - br.right + 34;
    else if (tr.left < br.left) box.scrollLeft -= br.left - tr.left;
  }, [aktiv]);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const pruefen = () => setKanten((k) => {
      const links = box.scrollLeft > 2; const rechts = box.scrollLeft + box.clientWidth < box.scrollWidth - 2;
      return k.links === links && k.rechts === rechts ? k : { links, rechts };
    });
    pruefen();
    box.addEventListener("scroll", pruefen, { passive: true });
    window.addEventListener("resize", pruefen);
    return () => { box.removeEventListener("scroll", pruefen); window.removeEventListener("resize", pruefen); };
  }, []);
  const liste: { href: string; reiter: string; extern?: boolean }[] = [{ href: "/agent/tools", reiter: "Übersicht" }, ...WERKZEUG_LISTE];
  return (
    <nav ref={ref} className="on-reiter r-tools-reiter" aria-label="Werkzeuge" data-links={kanten.links || undefined} data-rechts={kanten.rechts || undefined}>
      {liste.map((w) => (w.extern ? (
        <a key={w.href} href={w.href} target="_blank" rel="noreferrer" className="r-tools-reiter-extern" title="Öffnet die öffentlichen Ratgeber-Artikel in einem neuen Tab">
          {w.reiter}<ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" /><span className="on-nur-leser"> (öffnet in neuem Tab)</span>
        </a>
      ) : (
        <Link key={w.href} href={w.href} aria-current={aktiv === w.href ? "page" : undefined}>{w.reiter}</Link>
      )))}
    </nav>
  );
}

/** Der kleine Haken (wird gezeichnet, sobald etwas gewählt ist). */
export function Haken({ groesse = 12 }: { groesse?: number }) {
  return <svg className="r-tools-haken-zeichen" width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}

/** Eine Antwort zum Antippen: Titel, Untertitel, Haken. aria-pressed sagt dem Vorlese-Programm, was gewählt ist. */
export function WahlKarte<T extends string>({ wert, an, setzen, b, s }: { wert: T; an: T | ""; setzen: (v: T) => void; b: string; s?: string }) {
  return (
    <button type="button" className="r-tools-wahl" aria-pressed={an === wert} onClick={() => setzen(wert)}>
      <span className="r-tools-wahl-text"><b>{b}</b>{s && <small>{s}</small>}</span>
      <span className="r-tools-wahl-haken" aria-hidden="true"><Haken /></span>
    </button>
  );
}

/** Eine Frage mit Nummer. Ist sie beantwortet, wird die Nummer zum Haken. `anker`: id, damit die Seite eine neu
 *  erscheinende Frage ins Bild holen kann (Bauanleitung §3: öffnet ein Klick etwas weiter unten, dorthin rollen). */
export function Frage({ nr, titel, hinweis, fertig, anker, children }: { nr?: number; titel: ReactNode; hinweis?: ReactNode; fertig?: boolean; anker?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div id={anker} className={`r-tools-frage${fertig ? " fertig" : ""}`} role="group" aria-labelledby={id}>
      <h3 id={id}>
        {nr != null && <span className="r-tools-nr" aria-hidden="true">{fertig ? <Haken groesse={11} /> : nr}</span>}
        <span>{titel}</span>
      </h3>
      {hinweis && <p className="r-tools-frage-hinweis">{hinweis}</p>}
      {children}
    </div>
  );
}

/** Zählt sanft vom alten zum neuen Wert (einmal, 0,5 s; ohne Bewegung sofort). */
export function useZaehlen(ziel: number) {
  const [w, setW] = useState(() => (ohneBewegung() ? ziel : 0));
  const jetzt = useRef(w);
  jetzt.current = w;
  useEffect(() => {
    if (ohneBewegung()) { setW(ziel); return; }
    const von = jetzt.current;
    if (von === ziel) return;
    const t0 = performance.now(); let raf = 0;
    const schritt = (t: number) => { const p = Math.min(1, (t - t0) / 520); const e = 1 - Math.pow(1 - p, 3); setW(Math.round(von + (ziel - von) * e)); if (p < 1) raf = requestAnimationFrame(schritt); };
    raf = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf);
  }, [ziel]);
  return w;
}

/** Ein Euro-Betrag in Cent, der bei jeder Änderung sanft zählt. */
export function Betrag({ cents }: { cents: number }) {
  const w = useZaehlen(Math.round(cents));
  return <>{(w / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</>;
}

/** Markiert den Text eines Elements — wenn Kopieren nicht geht, reicht danach ⌘C (Windows: Strg+C). */
export function markieren(el: HTMLElement | null) {
  if (!el) return;
  try { const r = document.createRange(); r.selectNodeContents(el); const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(r); } catch { /* dann nur die Meldung */ }
}
/** Der Hinweis passt zum Gerät: am Handy (Finger) lange tippen, am Rechner die Tastenkombination. */
export const KOPIER_FEHLER = typeof window !== "undefined" && !!window.matchMedia?.("(pointer: coarse)").matches
  ? "Kopieren ging nicht – der Text ist jetzt markiert. Tipp lange darauf und wähl „Kopieren“."
  : "Kopieren ging nicht – der Text ist jetzt markiert. Drück ⌘C (Windows: Strg+C).";

/** Steht gerade ein Feld (Text, Zahl, Datum, Regler, Auswahl) im Fokus? Dann wird getippt oder gezogen — nicht rollen. */
const feldImFokus = () => {
  const a = typeof document !== "undefined" ? document.activeElement : null;
  return !!a && a instanceof HTMLElement && a.matches('input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]');
};

/**
 * Zeigt ein neues Ergebnis, wenn es außer Sicht steht (einspaltig steht es UNTER den Fragen).
 * E-567 (Prüfung): VORHER sprang die Seite nur am Handy (unter 900 px, obwohl schon unter 1100 px einspaltig) und nur
 * EINMAL je Seite — ein späteres Ergebnis (andere Marke, anderes Paket) lag dann still unter dem Bild; und schon die
 * erste getippte Ziffer riss die Seite vom Feld weg. NACHHER:
 *   · jedes neue Ergebnis (`schluessel` wechselt) wird geprüft — gerollt wird nur, wenn sein Anfang nicht im Bild ist;
 *   · solange ein Feld im Fokus ist (tippen, Datum wählen, Regler ziehen) oder `warten` gilt (z. B. ein Betrag mit
 *     Hinweis), wartet der Sprung — er kommt, sobald du das Feld verlässt bzw. der Hinweis weg ist;
 *   · ein leeres Ergebnis (`schluessel` = "") setzt zurück, ein ausgeblendeter Rechner rollt nie;
 *   · `ansage` (z. B. eine Meldung): Muss der Sprung warten, weil du gerade tippst, und steht das Ergebnis außer Sicht,
 *     sagt die Seite EINMAL, wo es steht — die Meldung steht immer im Bild.
 */
export function useErgebnisZeigen(schluessel: string, ziel: RefObject<HTMLElement>, warten = false, ansage?: () => void) {
  const offen = useRef(false);
  const angesagt = useRef(false);
  const wartenRef = useRef(warten);
  wartenRef.current = warten;
  const ansageRef = useRef(ansage);
  ansageRef.current = ansage;
  const versuchen = useRef<() => void>(() => {});
  versuchen.current = () => {
    if (!offen.current || wartenRef.current) return;
    const el = ziel.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0 && r.top === 0) { offen.current = false; return; } // ausgeblendet (anderer Rechner)
    const ausserSicht = r.top > (window.visualViewport?.height ?? window.innerHeight) - 120;
    if (feldImFokus()) {
      if (ausserSicht && !angesagt.current) { angesagt.current = true; ansageRef.current?.(); }
      return;
    }
    offen.current = false; angesagt.current = false;
    // Prüfung 2: unter offene Meldungen (am Handy oben) — sonst lag die Meldung über Chip und Paketname bzw. Datum.
    if (ausserSicht) rollenUnterMeldungen(el, "start");
  };
  useEffect(() => {
    if (!schluessel) { offen.current = false; angesagt.current = false; return; }
    offen.current = true;
    const t = window.setTimeout(() => versuchen.current(), 80);
    return () => window.clearTimeout(t);
  }, [schluessel]);
  useEffect(() => { if (!warten) { const t = window.setTimeout(() => versuchen.current(), 80); return () => window.clearTimeout(t); } }, [warten]);
  useEffect(() => {
    // Feld verlassen: kurz warten, bis der Fokus angekommen ist (springt er ins nächste Feld, wird weiter gewartet).
    let t = 0;
    const raus = () => { window.clearTimeout(t); t = window.setTimeout(() => versuchen.current(), 60); };
    document.addEventListener("focusout", raus);
    return () => { document.removeEventListener("focusout", raus); window.clearTimeout(t); };
  }, []);
}

/** Am Rechner rollt das Ergebnis in seiner eigenen Spalte. Wechselt sein Inhalt (anderes Paket, andere Marke), steht es
 *  wieder oben — sonst sähe man nach einem Wechsel die Mitte des neuen Ergebnisses statt seiner Überschrift. */
export function useObenBeiWechsel(anker: RefObject<HTMLElement>, schluessel: string) {
  useEffect(() => {
    const k = anker.current?.closest<HTMLElement>(".r-tools-klebt");
    if (k && k.scrollTop > 0) k.scrollTop = 0;
  }, [schluessel]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** „Hier erscheint gleich …“ — der Ergebnis-Bereich, bevor alles beantwortet ist. */
export function Leerstand({ titel, text, offen }: { titel: ReactNode; text: ReactNode; offen?: string[] }) {
  return (
    <div className="r-tools-leerstand">
      <span className="r-tools-leerstand-zeichen" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7.5V12l3 2" /></svg>
      </span>
      <b>{titel}</b>
      <p>{text}</p>
      {offen && offen.length > 0 && (
        <ul className="r-tools-offen" aria-label="Noch offen">
          {offen.map((o) => <li key={o}><i className="on-punkt-farbe still" aria-hidden="true" />{o}</li>)}
        </ul>
      )}
    </div>
  );
}

/** Bestätigung an der Stelle der Arbeit — mit „×“ zum Schließen (die Meldung im Bild kommt zusätzlich über useMeldung). */
export function AmOrt({ text, zu }: { text: ReactNode; zu?: () => void }) {
  return (
    <p className="on-gut r-tools-gut" role="status">
      <span className="r-tools-gut-zeichen" aria-hidden="true"><Haken groesse={15} /></span>
      <span>{text}</span>
      {zu && <button type="button" className="r-tools-gut-zu" onClick={zu} aria-label="Bestätigung schließen" title="Schließen"><X size={15} /></button>}
    </p>
  );
}

// E-567 (Prüfung): „AmKoerper“ ist weg — der Dialog-Baustein hängt sich selbst an <body>, der Umschlag blieb leer.
