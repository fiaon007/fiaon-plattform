// ═══════════════════════════════════════════════════════════════════════════
// BEWEGUNG (E-617, 23.12.2026) — Auftritte, Wort für Wort, Neigung und Licht der Terminseite
//
// Hausregel (Justin, 28.10.): Inhalte gleiten wie bei Apple, einmal, je Block etwas später — nie an die Scrollposition gekoppelt.
// Bewegt werden nur opacity und transform. „Bewegung reduzieren“ schaltet alles ab (Regeln in terminseite.css).
// ═══════════════════════════════════════════════════════════════════════════
import { Fragment, useEffect, useState, type CSSProperties, type RefObject } from "react";
import { bewegungAus } from "./Striche";

/** Beobachtet alles mit data-auf in der Wurzel und setzt data-da, sobald es ins Bild kommt (auch später Eingefügtes). */
export function useAuftritte(wurzel: RefObject<HTMLElement>, wechsel?: unknown) {
  useEffect(() => {
    const w = wurzel.current; if (!w) return;
    const zeigen = (e: Element) => { (e as HTMLElement).dataset.da = "1"; };
    if (bewegungAus() || typeof IntersectionObserver === "undefined") { w.querySelectorAll("[data-auf]").forEach(zeigen); }
    const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((liste) => { for (const e of liste) if (e.isIntersecting) { zeigen(e.target); io!.unobserve(e.target); } }, { rootMargin: "0px 0px -9% 0px", threshold: 0.01 });
    const suchen = () => w.querySelectorAll("[data-auf]:not([data-da])").forEach((e) => (io ? io.observe(e) : zeigen(e)));
    suchen(); const mo = new MutationObserver(suchen); mo.observe(w, { childList: true, subtree: true });
    return () => { io?.disconnect(); mo.disconnect(); };
  }, [wurzel, wechsel]);
}
/** Eine Überschrift, deren Wörter nacheinander aus der Zeile steigen. */
export function Worte({ text, als: Als = "h2", className, ab = 0 }: { text: string; als?: "h1" | "h2" | "p"; className?: string; ab?: number }) {
  const w = text.split(" ");
  return <Als className={`gs-worte ${className ?? ""}`} data-auf="worte">{w.map((x, i) => <Fragment key={`${x}${i}`}><span><i style={{ "--n": i + ab } as CSSProperties}>{x}</i></span>{i < w.length - 1 ? " " : ""}</Fragment>)}</Als>;
}
/** Der Zeiger als Licht: schreibt --mx/--my (Prozent) und --nx/--ny (−1 … 1), sanft nachgezogen. Auf dem Handy bleibt es ruhig. */
export function useZeigerLicht(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const e = ref.current; if (!e || bewegungAus() || !window.matchMedia?.("(hover: hover)").matches) return;
    let zx = 0.5, zy = 0.4, x = zx, y = zy, r = 0;
    const schritt = () => { x += (zx - x) * 0.11; y += (zy - y) * 0.11; e.style.setProperty("--mx", `${(x * 100).toFixed(2)}%`); e.style.setProperty("--my", `${(y * 100).toFixed(2)}%`); e.style.setProperty("--nx", (x * 2 - 1).toFixed(3)); e.style.setProperty("--ny", (y * 2 - 1).toFixed(3)); r = Math.abs(zx - x) + Math.abs(zy - y) > 0.002 ? requestAnimationFrame(schritt) : 0; };
    const wo = (ev: PointerEvent) => { const b = e.getBoundingClientRect(); zx = (ev.clientX - b.left) / b.width; zy = (ev.clientY - b.top) / b.height; if (!r) r = requestAnimationFrame(schritt); };
    const weg = () => { zx = 0.5; zy = 0.4; if (!r) r = requestAnimationFrame(schritt); };
    e.addEventListener("pointermove", wo); e.addEventListener("pointerleave", weg);
    return () => { cancelAnimationFrame(r); e.removeEventListener("pointermove", wo); e.removeEventListener("pointerleave", weg); };
  }, [ref]);
}
/** Ist das Fenster mindestens so breit? (Zwei Fassungen eines Abschnitts, aber immer nur eine im Dokument.) */
export function useAb(breite: number): boolean {
  const [an, setAn] = useState(() => typeof window !== "undefined" && window.matchMedia(`(min-width: ${breite}px)`).matches);
  useEffect(() => { const m = window.matchMedia(`(min-width: ${breite}px)`); const f = () => setAn(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, [breite]);
  return an;
}
/** Welches Kind steht der Bildmitte am nächsten? (Stunde: das Fenster, Themenkarten: die Wischreihe) */
export function useMitte(ref: RefObject<HTMLElement>, auswahl: string, waagerecht = false, wechsel?: unknown): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    const w = ref.current; if (!w) return;
    let r = 0; const quelle: HTMLElement | Window = waagerecht ? w : window;
    const messen = () => {
      r = 0; const b = w.getBoundingClientRect(); if (!waagerecht && (b.bottom < 0 || b.top > window.innerHeight)) return;
      const mitte = waagerecht ? b.left + b.width / 2 : window.innerHeight / 2; let beste = 0, weg = Infinity;
      w.querySelectorAll(auswahl).forEach((k, i) => { const q = k.getBoundingClientRect(); const d = Math.abs((waagerecht ? q.left + q.width / 2 : q.top + q.height / 2) - mitte); if (d < weg) { weg = d; beste = i; } });
      setN(beste);
    };
    const los = () => { if (!r) r = requestAnimationFrame(messen); };
    // capture: Auf der Plattform scrollt der body, nicht das Fenster; sein Ereignis steigt nicht auf, wird aber auf dem Weg hinab gesehen.
    quelle.addEventListener("scroll", los, { passive: true, capture: true }); messen();
    return () => { cancelAnimationFrame(r); quelle.removeEventListener("scroll", los, { capture: true }); };
  }, [ref, auswahl, waagerecht, wechsel]);
  return n;
}
/** Kurzer Haken nach dem Auswählen: gibt den Schlüssel zurück, der gerade gefeiert wird. */
export function useBlitz(ms = 1050): [string | null, (k: string) => void] {
  const [k, setK] = useState<string | null>(null);
  useEffect(() => { if (!k) return; const t = window.setTimeout(() => setK(null), ms); return () => window.clearTimeout(t); }, [k, ms]);
  return [k, setK];
}
