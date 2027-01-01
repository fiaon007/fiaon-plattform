// ═══════════════════════════════════════════════════════════════════════════
// „KONTO ERÖFFNEN“: PRIVAT ODER UNTERNEHMEN (E-699, 01.01.2027)
//
// Ein Blatt für beide Stellen (Kopf der Privat-Seiten und Startseite der Privatkunden); vorher gab es zwei fast gleiche Fenster mit
// Verlaufs-Schrift, Leuchtpunkt und farbigen Symbolkästen. Zwei Zeilen, zwei Wege. Die Ziele sind unverändert.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { globalSeitePfad } from "@shared/fiaon-global-wege";

export interface KontoWahlWorte { titel: string; privat: [string, string]; firma: [string, string]; fuss: string; zu: string }

export const KONTO_WAHL: Record<"de" | "en", KontoWahlWorte> = {
  de: {
    titel: "Wie möchten Sie fortfahren?",
    privat: ["Als Privatkunde", "Kreditkarte für persönliche Nutzung"],
    firma: ["Als Geschäftskunde", "FIAON Global: US-Gesellschaft, Bankzugang, Kapital"],
    fuss: "Kostenlos & unverbindlich · SSL-verschlüsselt", zu: "Schließen",
  },
  en: {
    titel: "How would you like to continue?",
    privat: ["As a private customer", "A credit card for personal use"],
    firma: ["As a business customer", "FIAON Global: US company, banking, capital"],
    fuss: "Free of charge, no obligation · SSL encrypted", zu: "Close",
  },
};

export function KontoWahl({ offen, zu, worte, en = false }: { offen: boolean; zu: () => void; worte?: KontoWahlWorte; en?: boolean }) {
  const blatt = useRef<HTMLDivElement>(null);
  // Die Seite gibt „zu“ bei jedem Zeichnen neu herein; das Fenster soll deshalb nicht neu anfangen (der Fokus spränge zurück).
  const schliessen = useRef(zu);
  schliessen.current = zu;
  useEffect(() => {
    if (!offen) return;
    const vorher = document.activeElement as HTMLElement | null;
    const html = document.documentElement, alt = html.style.overflow;
    html.style.overflow = "hidden";
    blatt.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    const taste = (e: KeyboardEvent) => {
      if (e.key === "Escape") { schliessen.current(); return; }
      if (e.key !== "Tab") return;
      const l = Array.from(blatt.current?.querySelectorAll<HTMLElement>("a, button") ?? []);
      const i = l.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); l[l.length - 1]?.focus(); }
      else if (!e.shiftKey && i === l.length - 1) { e.preventDefault(); l[0]?.focus(); }
    };
    document.addEventListener("keydown", taste);
    return () => { html.style.overflow = alt; document.removeEventListener("keydown", taste); vorher?.focus({ preventScroll: true }); };
  }, [offen]);
  if (!offen) return null;
  const w = worte ?? KONTO_WAHL[en ? "en" : "de"];
  const weg = (href: string, [titel, text]: [string, string]) => (
    <a href={href} className="pri-wahl-weg">
      <span><b>{titel}</b><small>{text}</small></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </a>
  );
  return createPortal(
    <div className="pri-wahl" onClick={(e) => { if (e.target === e.currentTarget) zu(); }}>
      <div ref={blatt} className="pri-wahl-blatt" role="dialog" aria-modal="true" aria-label={w.titel}>
        <button type="button" className="pri-wahl-zu" onClick={zu} aria-label={w.zu}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
        <h2>{w.titel}</h2>
        {weg("/antrag", w.privat)}
        {weg(globalSeitePfad(en ? "en" : "de"), w.firma)}
        <p>{w.fuss}</p>
      </div>
    </div>,
    document.body,
  );
}
