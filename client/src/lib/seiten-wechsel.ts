// E-667 (30.12.2026): EIN Seitenwechsel für die geführte Prüfung — die alte Karte geht zur Seite, die neue kommt nach, die Höhe wandert mit.
// Kann der Browser es nicht (oder wünscht der Kunde weniger Bewegung), wechselt die Seite wie vorher. Gestaltung: ::view-transition-… in
// client/src/styles/business-pruefung-phasen.css.
import { flushSync } from "react-dom";

type Uebergang = { finished: Promise<unknown>; ready: Promise<unknown>; updateCallbackDone: Promise<unknown> };
/** Das Versprechen ist eingelöst, sobald `tun` gelaufen ist. Wer danach mit einer Server-Antwort weitermacht, wartet darauf: Eine schnelle
    Antwort überholte sonst den Wechsel, der setzte den Stand zurück, und die Prüfung blieb für immer bei 30 Prozent stehen (02.01.2027). */
export function seitenWechsel(richtung: "vor" | "zurueck", tun: () => void): Promise<void> {
  const d = document as Document & { startViewTransition?: (f: () => void) => Uebergang };
  if (!d.startViewTransition || document.visibilityState !== "visible" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { tun(); return Promise.resolve(); }
  let getan = false, melden = () => {};
  const gewechselt = new Promise<void>((r) => { melden = r; });
  // Die Richtung erst setzen, wenn das alte Bild aufgenommen ist: Sonst beginnt die alte Karte ihre Einblendung von vorn und ist sofort weg.
  const einmal = () => { if (getan) return; getan = true; document.documentElement.dataset.phWechsel = richtung; try { flushSync(tun); } finally { melden(); } };
  try {
    const u = d.startViewTransition(einmal);
    // Ein schneller zweiter Klick bricht den ersten Übergang ab: Das ist gewollt und kein Fehler im Protokoll.
    for (const p of [u.ready, u.finished, u.updateCallbackDone]) p.catch(() => {});
  } catch { if (!getan) { getan = true; tun(); } melden(); }
  return gewechselt;
}

/** Holt ein Element ruhig in den Blick, wenn es unten aus dem Bild ragt — nie nach oben, nie ohne Grund. */
export function sanftZu(id: string, nach = 180): void {
  window.setTimeout(() => {
    const el = document.getElementById(id); if (!el) return;
    const r = el.getBoundingClientRect(), hoehe = window.innerHeight;
    if (r.bottom <= hoehe - 24 || r.top < 0) return;
    const ruhig = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: Math.min(r.top - 88, r.bottom - hoehe + 40), behavior: ruhig ? "auto" : "smooth" });
  }, nach);
}

/** Was unterhalb des Bildes liegt, blendet beim Hinscrollen EINMAL ein. Nur dieses Skript versteckt etwas: Läuft es nicht, ist alles da. */
export function einblendenBeimScrollen(wurzel: HTMLElement | null, was: string): () => void {
  if (!wurzel || typeof IntersectionObserver === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return () => {};
  const unten = Array.from(wurzel.querySelectorAll<HTMLElement>(was)).filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.94);
  const io = new IntersectionObserver((e) => { for (const x of e) if (x.isIntersecting || x.boundingClientRect.top < 0) { x.target.classList.remove("ph-wartet"); io.unobserve(x.target); } }, { rootMargin: "0px 0px -5% 0px" });
  unten.forEach((el) => { el.classList.add("ph-wartet", "ph-blendet"); io.observe(el); });
  return () => { io.disconnect(); unten.forEach((el) => el.classList.remove("ph-wartet", "ph-blendet")); };
}
