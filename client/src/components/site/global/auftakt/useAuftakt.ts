// ═══════════════════════════════════════════════════════════════════════════
// WANN DER AUFTAKT EINER UNTERSEITE BEGINNT (E-542 Bau-3, A1, 03.12.2026; A6 04.12.2026)
//
// Der Haken setzt am Seitenkopf (header.fd-kopf.at) die Merker — alles Weitere ist Stilblatt und Kartenuhr:
//   data-at="w"       wartet: Der Gegenstand ist noch nicht zu sehen (visibility, seine Fläche steht von Anfang an → CLS 0)
//   data-at="1"       läuft: im selben Augenblick, in dem der Kino-Einstieg data-kino="1" setzt (KinoGlas.tsx wird nur beobachtet)
//   data-at-kurz      Kurzfassung ≈ 1,2 s
//   data-at-halt      angehalten (A6): Der Einwilligungs-Hinweis kam hochkant mitten im Auftakt über den Platz
//   data-at-fertig    alles steht (für Prüfungen und Fotos)
// Fehlt data-at ganz, gilt überall das Endbild — so steht die Seite ohne JS, im Druck, bei „weniger Bewegung“ und wenn jemand mit
// der Tastatur in den Kopf springt.
//
// Hochkant (eine Spalte) liegt die Bühne UNTER den Knöpfen. A6: Der Auftakt beginnt, sobald die Oberkante des Platzes im Bild ist (vorher erst
// ab einem Drittel — am Handy warteten so 13 von 24 Seiten mit leerer Fläche). Liegt beim ersten Besuch der Einwilligungs-Hinweis hochkant über
// dem Platz, wartet der Auftakt auf die Wahl — wie der Hero der Startseite (HeldBuehne.tsx); kommt der Hinweis mitten im Auftakt, hält er an
// und läuft nach der Wahl weiter. Wer ohne Wahl weiterliest, findet beim Zurückscrollen das Endbild. Quer liegt der Hinweis flach unter dem
// Kopf (global-auftakt.css) — dort läuft der Auftakt einfach.
//
// A6: Kommt der Gegenstand (eigener Bündel-Teil) erst nach dem Start an, beginnt seine Bewegung nicht 1,9 s NACH seiner Ankunft (die
// CSS-Verzögerung zählt ab dem Einfügen), sondern so, als wäre er pünktlich gewesen; ist der Auftakt schon weit, steht er gleich im Endbild.
//
// Kurzfassung ohne Browser-Speicher (Lehre aus E-542 Nachtrag 1: vor der Cookie-Wahl wird nichts auf dem Gerät abgelegt): schon gesehen hat,
// wer in diesem Seitenaufruf einen Auftakt sah, neu lädt, mit „Zurück“ kommt oder von einer anderen Seite auf fiaon.com hierher findet.
// ═══════════════════════════════════════════════════════════════════════════
import { useLayoutEffect, useRef, type MutableRefObject, type RefObject } from "react";
import { ruhigGewuenscht } from "../bewegung";
import { AUFTAKT_EINSPALTIG, AUFTAKT_ZEIT, neueAuftaktSteuer, type AuftaktSteuer } from "./auftakt-steuer";

let gesehen = false;
function schonGesehen(): boolean {
  if (gesehen) return true;
  try {
    const art = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
    return art === "reload" || art === "back_forward" || document.referrer.startsWith(`${window.location.origin}/`);
  } catch { return false; }
}

/** So viel vom Platz muss hochkant zu sehen sein, bevor es losgeht — seine Oberkante mit dem Kopf des Gegenstands (A6: vorher 0,34). */
const SICHTBAR_AB = 0.12;
/** Der Einwilligungs-Hinweis (components/site/EinwilligungsHinweis.tsx). */
const HINWEIS = ".ew-karte";
const hochkant = () => typeof window !== "undefined" && !!window.matchMedia?.(AUFTAKT_EINSPALTIG).matches;

/**
 * Nach useKinoEinstieg(kopf) rufen (beide nutzen useLayoutEffect — der Kino-Zustand steht dann schon). Gibt die Steuerung zurück, die
 * <Auftakt> an die Kartenbühne weiterreicht.
 */
export function useAuftakt(kopf: RefObject<HTMLElement | null>): MutableRefObject<AuftaktSteuer> {
  const steuer = useRef<AuftaktSteuer>(neueAuftaktSteuer());
  useLayoutEffect(() => {
    const h = kopf.current;
    if (!h) return;
    const st = steuer.current;
    let aus = false, zeit = 0, rest = 0, seit = 0, wartet = false, gehalten = false;
    let sicht: IntersectionObserver | null = null;
    const hinweisDrueber = () => hochkant() && document.querySelector(HINWEIS) !== null;

    const fertig = () => {
      window.clearTimeout(zeit);
      if (aus) return;
      st.fertig = true;
      h.setAttribute("data-at-fertig", "");
      h.removeAttribute("data-at-halt");
    };
    /** Sofort alles: ohne data-at gilt überall der Grundzustand = das Endbild. */
    const endbild = () => {
      if (aus || st.fertig) return;
      sicht?.disconnect();
      wartet = false; gehalten = false;
      h.removeAttribute("data-at"); h.removeAttribute("data-at-kurz"); h.removeAttribute("data-at-halt");
      if (!st.los) { st.los = true; st.startZeit = performance.now(); }
      gesehen = true;
      st.springeZumEnde();
      fertig();
    };
    const fertigIn = (sek: number) => { rest = sek; seit = performance.now(); zeit = window.setTimeout(fertig, 1000 * sek); };
    const jetzt = () => {
      if (aus || st.los) return;
      // Hochkant liegt der Einwilligungs-Hinweis über dem Platz: erst nach der Wahl (hinweisWache startet dann).
      if (hinweisDrueber()) { wartet = true; return; }
      wartet = false;
      sicht?.disconnect();
      gesehen = true;
      st.los = true;
      st.startZeit = performance.now();
      h.setAttribute("data-at", "1");
      st.starte();
      fertigIn(st.kurz ? AUFTAKT_ZEIT.FERTIG_KURZ : AUFTAKT_ZEIT.FERTIG);
    };
    /** Ist (hochkant) genug vom Platz zu sehen? */
    const platzImBild = (): boolean => {
      const platz = h.querySelector(".at-platz");
      if (!platz) return true;
      const r = platz.getBoundingClientRect(), hoch = r.height || 1;
      return (Math.min(window.innerHeight, r.bottom) - Math.max(0, r.top)) / hoch >= SICHTBAR_AB;
    };
    /** Der Kino-Einstieg hat begonnen. Quer: sofort. Eine Spalte: sobald die Oberkante des Platzes zu sehen ist. */
    const kinoLaeuft = () => {
      if (aus || st.los) return;
      const platz = h.querySelector(".at-platz");
      if (!platz || typeof IntersectionObserver === "undefined" || !hochkant()) {
        const r = h.getBoundingClientRect();
        if (r.bottom < 80) endbild(); else jetzt();
        return;
      }
      sicht?.disconnect();
      sicht = new IntersectionObserver(([e]) => { if (e.isIntersecting) jetzt(); }, { threshold: SICHTBAR_AB });
      sicht.observe(platz);
    };

    // Der Einwilligungs-Hinweis kommt erst nach einem Abruf — vor dem Start, mitten im Auftakt oder gar nicht. Hochkant liegt er über dem Platz.
    const hinweisWache: MutationObserver | null = typeof MutationObserver === "undefined" ? null : new MutationObserver(() => {
      if (aus || st.fertig) { hinweisWache?.disconnect(); return; }
      const drueber = hinweisDrueber();
      if (drueber && st.los && !gehalten) {
        // Mitten im Auftakt: Kartenuhr und CSS-Bewegung halten an, „fertig“ wartet mit.
        gehalten = true;
        h.setAttribute("data-at-halt", "");
        st.halt();
        window.clearTimeout(zeit);
        rest = Math.max(0, rest - (performance.now() - seit) / 1000);
      } else if (!drueber && gehalten) {
        gehalten = false;
        h.removeAttribute("data-at-halt");
        st.weiter();
        fertigIn(rest);
      } else if (!drueber && wartet) {
        if (platzImBild()) jetzt(); else { wartet = false; kinoLaeuft(); }
      }
    });
    hinweisWache?.observe(document.getElementById("root") ?? document.body, { childList: true, subtree: true });
    // Wer ohne Wahl weiterliest (der Kopf verlässt das Bild), findet beim Zurückscrollen das Endbild.
    const kopfWeg = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && (wartet || gehalten)) endbild();
    });
    kopfWeg?.observe(h);

    // Ein Gegenstand, der erst nach dem Start ankommt: so einsetzen, als wäre er pünktlich gewesen (oder gleich im Endbild).
    const platzEl = h.querySelector(".at-platz");
    const spaeterGast = !platzEl || typeof MutationObserver === "undefined" ? null : new MutationObserver((liste) => {
      if (aus || !st.los || h.getAttribute("data-at") !== "1") return;
      for (const m of liste) m.addedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement) || !n.classList.contains("at-g")) return;
        const vergangen = (performance.now() - st.startZeit) / 1000, g = st.kurz ? AUFTAKT_ZEIT.GEGENSTAND_KURZ : AUFTAKT_ZEIT.GEGENSTAND;
        if (st.fertig || vergangen > g + 1.1) { n.setAttribute("data-at-sofort", ""); return; }
        if (vergangen <= 0.25) return;
        if (vergangen < g) { n.style.setProperty("--at-g", `${(g - vergangen).toFixed(2)}s`); return; }
        // Schon über dem Einsatz: gleich los, in den Zeiten der Kurzfassung.
        n.style.setProperty("--at-g", "0s");
        n.style.setProperty("--at-u-s", ".66s"); n.style.setProperty("--at-w-s", ".62"); n.style.setProperty("--m", ".56");
      });
    });
    if (platzEl) spaeterGast?.observe(platzEl, { childList: true });

    // Im Entwicklungsmodus ruft React Effekte doppelt: Der zweite Aufbau beginnt frisch — am selben Objekt, denn die Bühne hält es fest.
    const frisch = () => { Object.assign(st, { ...neueAuftaktSteuer(), starte: st.starte, springeZumEnde: st.springeZumEnde, halt: st.halt, weiter: st.weiter }); };
    const abbau = () => {
      aus = true;
      window.clearTimeout(zeit); hinweisWache?.disconnect(); kopfWeg?.disconnect(); spaeterGast?.disconnect(); sicht?.disconnect();
    };

    if (ruhigGewuenscht()) {
      endbild();
      return () => { abbau(); h.removeAttribute("data-at-fertig"); frisch(); };
    }
    st.kurz = schonGesehen();
    h.setAttribute("data-at", "w");
    h.toggleAttribute("data-at-kurz", st.kurz);

    const kino = new MutationObserver(() => { if (h.getAttribute("data-kino") === "1") { kino.disconnect(); kinoLaeuft(); } });
    if (h.getAttribute("data-kino") === "1" || !h.hasAttribute("data-kino")) kinoLaeuft();
    else kino.observe(h, { attributes: true, attributeFilter: ["data-kino"] });

    // Wer druckt, sieht alles; wer mit der Tastatur hineinspringt, wartet auf nichts (ein Mausklick auf einen Knopf ändert nichts).
    // A6: matches(":focus-visible") wirft in Safari unter 15.4 — dann gilt jeder Fokus als Tastatur.
    const tastatur = (e: FocusEvent) => {
      const el = e.target as Element | null;
      let sichtbar = true;
      try { sichtbar = !!el?.matches?.(":focus-visible"); } catch { sichtbar = true; }
      if (sichtbar) endbild();
    };
    window.addEventListener("beforeprint", endbild);
    h.addEventListener("focusin", tastatur);
    return () => {
      abbau(); kino.disconnect();
      window.removeEventListener("beforeprint", endbild); h.removeEventListener("focusin", tastatur);
      h.removeAttribute("data-at"); h.removeAttribute("data-at-kurz"); h.removeAttribute("data-at-fertig"); h.removeAttribute("data-at-halt");
      frisch();
    };
  }, [kopf]);
  return steuer;
}
