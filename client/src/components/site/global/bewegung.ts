// ═══════════════════════════════════════════════════════════════════════════
// BEWEGUNG DER BUSINESS-WELT — EIN AUSLÖSER FÜR ALLE GRAFIKEN (06.10.2026, E-293)
//
// Warum ein eigener Hook: Justin hat an Scroll-gekoppelten Effekten bemängelt,
// dass sie „ekelhaft ruckeln“. Jede Grafik auf /business (Wegleiste, Stern,
// Beleg, Jahresring, Schaubild, Drei Orte) startet deshalb GENAU EINMAL, wenn
// ihr Abschnitt ins Bild kommt — nie an die Scrollposition gekoppelt. Der Hook
// setzt `data-an="1"` am Element und trennt den Beobachter; alles Weitere ist
// CSS (styles/global-grafik.css) mit transform, opacity, stroke-dashoffset und
// clip-path. Bei „weniger Bewegung“ steht der Endzustand sofort, ohne Beobachter.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useLayoutEffect, useSyncExternalStore, type RefObject } from "react";

export const ruhigGewuenscht = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** „Weniger Bewegung“ als Zustand, der Änderungen der Einstellung mitbekommt (28.10.2026, E-442: eine Quelle für
 *  Team-Kachel und Fußnote — sonst konnte die Kachel auf einem KI-Bild stehen bleiben, während der Hinweis verschwand). */
export function useRuhig(): boolean {
  return useSyncExternalStore(
    (melden) => {
      const mq = typeof window !== "undefined" ? window.matchMedia?.("(prefers-reduced-motion: reduce)") : null;
      mq?.addEventListener?.("change", melden);
      return () => mq?.removeEventListener?.("change", melden);
    },
    ruhigGewuenscht,
    () => false,
  );
}

/**
 * Setzt einmal `data-an="1"`, sobald `schwelle` des Elements sichtbar ist (unten 10 % Rand).
 * Für hohe Abschnitte `schwelle = 0` mit eigenem `rand` (z. B. „0px 0px -25% 0px“): Die Schwelle ist ein Anteil der
 * Elementhöhe — bei einem 3.000 px hohen Abschnitt wird ein Anteil am Handy quer nie erreicht (06.10.2026, E-293).
 */
export function useEinmalSichtbar(ref: RefObject<Element | null>, schwelle = 0.35, rand = "0px 0px -10% 0px") {
  // 06.10.2026 (E-293): useLayoutEffect statt useEffect — der Startzustand data-an="0" steht vor dem ersten Bild.
  // Sonst folgen bei einer Grafik, die schon beim Laden im Bild liegt, Endzustand → Startzustand → Ablauf
  // (SternZentrale macht es genauso). Kein Server-Rendering (main.tsx nutzt createRoot), also keine Warnung.
  // Element statt HTMLElement, damit auch SVG-Refs (Rollen-Dreieck) ohne Umwandlung passen.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || el.getAttribute("data-an") === "1") return;
    const an = () => el.setAttribute("data-an", "1");
    if (ruhigGewuenscht() || typeof IntersectionObserver === "undefined") { an(); return; }
    // 06.10.2026 (E-293, Scheibe B): Erst jetzt — mit JS und erlaubter Bewegung — steht der Startzustand (data-an="0":
    // Linien ungezeichnet, Knoten klein). Ohne JS, im Vorab-HTML und bei „weniger Bewegung“ bleibt der Endzustand.
    if (el.getAttribute("data-an") !== "0") el.setAttribute("data-an", "0");
    // E-640: ALLE Meldungen lesen, nicht nur die erste — nach einem schnellen Sprung kommen „draußen“ und „drin“ gebündelt;
    // wer nur die erste liest, lässt den Abschnitt für immer unsichtbar.
    const io = new IntersectionObserver((alle) => {
      if (alle.some((e) => e.isIntersecting)) { an(); io.disconnect(); }
    }, { threshold: schwelle, rootMargin: rand });
    io.observe(el);
    // 06.10.2026 (E-293): Wer per Tastatur hineinkommt (Wegknoten sind Knöpfe), sieht sofort den Endzustand —
    // sonst trägt ein fokussierter Knopf bis zum Auslösen des Beobachters die Deckkraft 0.
    const perFokus = () => { an(); io.disconnect(); };
    el.addEventListener("focusin", perFokus, { once: true });
    // 28.10.2026 (E-442, Gegenprüfung): Wer druckt, ohne vorher zu scrollen, bekommt den Endzustand — sonst blieben
    // Abschnitte (Kacheln „Auf einen Blick“, Pakete, Stern, Bogen) auf dem Papier leer.
    const druckMedium = window.matchMedia?.("print");
    const perDruckMedium = (e: MediaQueryListEvent) => { if (e.matches) perFokus(); };
    window.addEventListener("beforeprint", perFokus);
    druckMedium?.addEventListener?.("change", perDruckMedium);
    return () => {
      io.disconnect(); el.removeEventListener("focusin", perFokus);
      window.removeEventListener("beforeprint", perFokus); druckMedium?.removeEventListener?.("change", perDruckMedium);
    };
  }, [ref, schwelle, rand]);
}

/** Läuft etwas nur, solange es im Bild ist (Uhren, Schleifen)? true = sichtbar und Tab im Vordergrund. */
export function beobachteSichtbar(el: Element, bei: (sichtbar: boolean) => void): () => void {
  let imBild = false;
  const melden = () => bei(imBild && document.visibilityState === "visible");
  const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((alle) => { imBild = alle[alle.length - 1].isIntersecting; melden(); }, { threshold: 0.05 });
  if (io) io.observe(el); else { imBild = true; melden(); }
  document.addEventListener("visibilitychange", melden);
  return () => { io?.disconnect(); document.removeEventListener("visibilitychange", melden); };
}

/**
 * Neigung bei feinem Zeiger (Plakette ±4°, Bauplan 3.4): setzt --nx/--ny (−1 … 1) am Element, gedämpft über
 * requestAnimationFrame; CSS macht daraus rotateX/rotateY mit transition (06.10.2026, E-293). Bei Touch und
 * „weniger Bewegung“ geschieht nichts.
 */
export function useNeigung(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || ruhigGewuenscht() || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0, nx = 0, ny = 0;
    const setzen = () => { raf = 0; el.style.setProperty("--nx", nx.toFixed(3)); el.style.setProperty("--ny", ny.toFixed(3)); };
    const bewegen = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      nx = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width) * 2 - 1));
      ny = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height) * 2 - 1));
      if (!raf) raf = requestAnimationFrame(setzen);
    };
    const weg = () => { nx = 0; ny = 0; if (!raf) raf = requestAnimationFrame(setzen); };
    el.addEventListener("pointermove", bewegen);
    el.addEventListener("pointerleave", weg);
    return () => { if (raf) cancelAnimationFrame(raf); el.removeEventListener("pointermove", bewegen); el.removeEventListener("pointerleave", weg); };
  }, [ref]);
}

/**
 * Ruft `fn` auf, sobald der Ladebildschirm weg ist (html.ld-an, App.tsx) — sofort, wenn er nie da war. Für Auftakte,
 * die per JS laufen (Hero „Ihr Auftrag“, „Der Bogen“); CSS-Auftakte pausieren über `.ld-an … {animation-play-state:paused}`.
 */
export function nachLadebild(fn: () => void): () => void {
  const html = document.documentElement;
  if (!html.classList.contains("ld-an")) { fn(); return () => {}; }
  const mo = new MutationObserver(() => { if (!html.classList.contains("ld-an")) { mo.disconnect(); fn(); } });
  mo.observe(html, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}
