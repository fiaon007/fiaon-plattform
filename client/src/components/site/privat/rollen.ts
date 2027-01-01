// ═══════════════════════════════════════════════════════════════════════════
// DAS ROLLEN DER PRIVAT-SEITEN (E-699, 01.01.2027)
//
// index.css lässt #root rollen (für App und Office). Auf dem Telefon blieb dadurch die Adressleiste des Browsers stehen, ein Tipp auf
// die Uhr führte nicht nach oben, und 100vh war höher als das Bild. Die Seiten der Privat-Welt rollen jetzt im Dokument, wie die
// Global-Seiten seit E-192 (html.fg-dokument). Eigene Klasse, weil an fg-dokument Regeln hängen, die nur für Global gelten.
// Wer die Rollstelle braucht, fragt hier: So stimmt der Wert auch auf Seiten, die noch in #root rollen.
// ═══════════════════════════════════════════════════════════════════════════
import { useLayoutEffect } from "react";

export const ruhig = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const rollStelle = () => Math.max(window.scrollY, document.getElementById("root")?.scrollTop ?? 0);

/** Die Seite rollt im Dokument, solange sie gezeigt wird. Vor dem ersten Bild gesetzt: kein Verrutschen. */
export function useDokument(an: boolean) {
  useLayoutEffect(() => {
    if (!an) return;
    document.documentElement.classList.add("pri-dokument");
    return () => document.documentElement.classList.remove("pri-dokument");
  }, [an]);
}

/** Die Leiste weicht beim Herunterrollen aus und kommt beim Hochrollen wieder. Nie bei offenem Menü, nie bei „weniger Bewegung“. */
export function useWeichen(kopf: React.RefObject<HTMLElement>, offen: boolean) {
  useLayoutEffect(() => {
    const el = kopf.current;
    if (!el) return;
    let bild = 0, letzt = rollStelle();
    const messen = () => {
      bild = 0;
      const y = rollStelle();
      el.toggleAttribute("data-fest", y > 12);
      if (offen || ruhig() || y < 160 || y < letzt - 4) el.removeAttribute("data-weg");
      else if (y > letzt + 4) el.setAttribute("data-weg", "");
      letzt = y;
    };
    const planen = () => { if (!bild) bild = requestAnimationFrame(messen); };
    messen();
    // capture: Ereignisse von #root steigen nicht auf, sie lassen sich nur auf dem Weg nach unten hören.
    document.addEventListener("scroll", planen, { passive: true, capture: true });
    return () => { document.removeEventListener("scroll", planen, { capture: true }); cancelAnimationFrame(bild); };
  }, [kopf, offen]);
}
