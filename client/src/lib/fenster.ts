// ═══════════════════════════════════════════════════════════════════════════
// EIN FENSTER ÜBER DER SEITE — das Verhalten, einmal für alle (E-699 Teil 8)
//
// Solange ein Fenster offen ist, steht die Seite dahinter still, die Tabulatortaste bleibt im Fenster, Escape
// schließt. Beim Schließen kommt der Fokus dorthin zurück, wo er vorher war. Der Fokus geht beim Öffnen auf das
// Fenster selbst, nie auf den Knopf, der etwas bucht: Ein zweites Enter soll nichts auslösen.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, type RefObject } from "react";

const FOKUSSIERBAR = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, iframe, [tabindex]:not([tabindex='-1'])";

export function useFenster(kasten: RefObject<HTMLElement>, zu: () => void, { offen = true, fest = false, schritt }: {
  offen?: boolean;
  /** Während etwas läuft, schließt Escape nicht. */
  fest?: boolean;
  /** Wechselt der Inhalt des Fensters und mit ihm der Knopf, auf dem der Fokus lag, holt das Fenster ihn zurück. */
  schritt?: unknown;
} = {}) {
  const lage = useRef({ zu, fest });
  lage.current = { zu, fest };

  useEffect(() => {
    if (!offen) return;
    const vorher = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const alt = { html: html.style.overflow, body: document.body.style.overflow, rinne: html.style.getPropertyValue("scrollbar-gutter") };
    // Wo der Rollbalken Platz nimmt, bleibt dieser Platz frei. Sonst springt die Seite beim Öffnen zur Seite.
    if (window.innerWidth > html.clientWidth) html.style.setProperty("scrollbar-gutter", "stable");
    html.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    const zeit = window.setTimeout(() => { const k = kasten.current; if (k && !k.contains(document.activeElement)) k.focus({ preventScroll: true }); }, 30);
    const taste = (e: KeyboardEvent) => {
      if (e.key === "Escape") { if (!lage.current.fest) { e.preventDefault(); lage.current.zu(); } return; }
      const k = kasten.current;
      if (e.key !== "Tab" || !k) return;
      const ziele = Array.from(k.querySelectorAll<HTMLElement>(FOKUSSIERBAR)).filter((x) => x.getClientRects().length > 0);
      if (!ziele.length) { e.preventDefault(); return; }
      const aktiv = document.activeElement, erstes = ziele[0], letztes = ziele[ziele.length - 1];
      if (!k.contains(aktiv)) { e.preventDefault(); erstes.focus(); }
      else if (e.shiftKey && (aktiv === erstes || aktiv === k)) { e.preventDefault(); letztes.focus(); }
      else if (!e.shiftKey && aktiv === letztes) { e.preventDefault(); erstes.focus(); }
    };
    document.addEventListener("keydown", taste);
    return () => {
      window.clearTimeout(zeit);
      document.removeEventListener("keydown", taste);
      html.style.overflow = alt.html; document.body.style.overflow = alt.body;
      if (alt.rinne) html.style.setProperty("scrollbar-gutter", alt.rinne); else html.style.removeProperty("scrollbar-gutter");
      try { vorher?.focus?.({ preventScroll: true }); } catch { /* das Element gibt es nicht mehr */ }
    };
  }, [offen, kasten]);

  useEffect(() => {
    if (!offen || schritt === undefined) return;
    const zeit = window.setTimeout(() => { const k = kasten.current; if (k && !k.contains(document.activeElement)) k.focus({ preventScroll: true }); }, 90);
    return () => window.clearTimeout(zeit);
  }, [offen, schritt, kasten]);
}
