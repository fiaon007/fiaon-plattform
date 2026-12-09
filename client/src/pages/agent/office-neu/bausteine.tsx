// ═══════════════════════════════════════════════════════════════════════════
// BAUSTEINE DES NEUEN OFFICE (E-567, 09.12.2026) — für JEDEN Raum
//
// Jeder Raum im neuen Stil nimmt diese Teile, damit alles gleich aussieht und sich gleich verhält:
//   useNeueSeite("Titel")  — meldet die Seite als „im neuen Stil gebaut“ (sonst läuft sie in der alten dunklen Fläche)
//   <Seite>, <Seitenkopf>, <Karte>, <Leer>, <Dialog>, <Zahl>
//   useMeldung()           — Meldung, die IMMER im sichtbaren Bild steht (nie oben, während man unten klickt)
//   zeigeFehler(el)        — Fehler im Formular: an die Stelle scrollen und das Feld in den Fokus nehmen
// Klassen und Aussehen: client/src/styles/office-bausteine.css (+ office-neu.css für Knöpfe, Felder, Punkte).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useOffice } from "../OfficeShell";
import "@/styles/office-neu.css";
import "@/styles/office-bausteine.css";

export { useMeldung } from "../OfficeNeuRahmen";

/** Ohne Bewegung (Systemeinstellung „Bewegung reduzieren“). */
export const ohneBewegung = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
/** Handy-Breite (wie die Bausteine: unter 900 px). */
export const istHandy = () => typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 899px)").matches;

/**
 * Meldet die Seite als „im neuen Stil gebaut“ und setzt den Titel. In der ALTEN Ansicht steht die Seite in der hellen
 * Fläche des alten Rahmens (die Farben gelten überall) — die Seite ruft dort NICHT dunkel(true) auf.
 */
export function useNeueSeite(titel: string) {
  const { neu, titel: setTitel, neuerRahmen } = useOffice();
  useEffect(() => { setTitel(titel); if (neuerRahmen) neu(true); }, [neuerRahmen]); // eslint-disable-line react-hooks/exhaustive-deps
  return neuerRahmen;
}

/** Fehler im Formular: an die Stelle scrollen und das (ungültige) Feld in den Fokus nehmen — nie eine Meldung, die man nicht sieht. */
export function zeigeFehler(el: HTMLElement | null) {
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" });
  window.setTimeout(() => { const f = el.querySelector<HTMLElement>("[aria-invalid='true']") ?? el; f.focus?.({ preventScroll: true }); }, 250);
}
/** Nach dem Speichern: die Bestätigung oben in einem Bereich sichtbar machen. */
export function zeigeOben(el: HTMLElement | null) {
  el?.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" });
}

export function Seite({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`on-seite${className ? ` ${className}` : ""}`}>{children}</div>;
}

export function Seitenkopf({ auge, titel, unter, tun }: { auge?: ReactNode; titel: ReactNode; unter?: ReactNode; tun?: ReactNode }) {
  return (
    <header className="on-seitenkopf">
      <div className="on-seitenkopf-text">
        {auge && <span className="on-auge">{auge}</span>}
        <h1 className="on-titel">{titel}</h1>
        {unter && <p className="on-unter">{unter}</p>}
      </div>
      {tun && <div className="on-kopf-tun">{tun}</div>}
    </header>
  );
}

export function Karte({ titel, hinweis, zahl, rechts, children, still, flach, i, className, id }: {
  titel?: ReactNode; hinweis?: ReactNode; zahl?: number | string; rechts?: ReactNode; children?: ReactNode; still?: boolean; flach?: boolean; i?: number; className?: string; id?: string;
}) {
  return (
    <section id={id} className={`on-karte${still ? " still" : ""}${flach ? " flach" : ""}${className ? ` ${className}` : ""}`} style={i != null ? ({ ["--i" as any]: i }) : undefined}>
      {(titel || zahl != null || rechts) && (
        <div className="on-karte-kopf">
          <div>{titel && <h2>{titel}</h2>}{hinweis && <p>{hinweis}</p>}</div>
          {rechts ?? (zahl != null && <span className="on-karte-zahl">{typeof zahl === "number" ? <Zahl n={zahl} /> : zahl}</span>)}
        </div>
      )}
      {children}
    </section>
  );
}

export function Leer({ titel, text, knopf }: { titel: ReactNode; text?: ReactNode; knopf?: ReactNode }) {
  return (
    <div className="on-leer">
      <span className="on-leer-zeichen" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
      </span>
      <b>{titel}</b>
      {text && <p>{text}</p>}
      {knopf}
    </div>
  );
}

/** Eine Zahl, die beim ersten Erscheinen hochzählt (einmal; ohne Bewegung sofort). */
export function Zahl({ n }: { n: number }) {
  const [w, setW] = useState(() => (ohneBewegung() ? n : 0));
  const jetzt = useRef(w);
  jetzt.current = w;
  useEffect(() => {
    if (ohneBewegung()) { setW(n); return; }
    const von = jetzt.current; const t0 = performance.now(); let raf = 0;
    const schritt = (t: number) => { const p = Math.min(1, (t - t0) / 650); const e = 1 - Math.pow(1 - p, 3); setW(Math.round(von + (n - von) * e)); if (p < 1) raf = requestAnimationFrame(schritt); };
    raf = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return <>{w.toLocaleString("de-DE")}</>;
}

/**
 * Ein Dialog: am Rechner mittig, am Handy als Blatt von unten. Esc schließt, der Hintergrund rollt nicht mit,
 * der Fokus springt hinein und beim Schließen dorthin zurück, wo er vorher war.
 */
export function Dialog({ offen, titel, unter, zu, children, fuss, breit, label }: {
  offen: boolean; titel: ReactNode; unter?: ReactNode; zu: () => void; children: ReactNode; fuss?: ReactNode; breit?: boolean; label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!offen) return;
    const vorher = document.activeElement as HTMLElement | null;
    const r = document.documentElement; const ueber = r.style.overflow; r.style.overflow = "hidden";
    const t = window.setTimeout(() => { ref.current?.querySelector<HTMLElement>("input, select, textarea, button:not([data-zu])")?.focus({ preventScroll: true }); }, 30);
    const taste = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); zu(); return; }
      if (e.key !== "Tab" || !ref.current) return;
      const f = Array.from(ref.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"));
      if (!f.length) return;
      const erstes = f[0], letztes = f[f.length - 1];
      if (e.shiftKey && document.activeElement === erstes) { e.preventDefault(); letztes.focus(); }
      else if (!e.shiftKey && document.activeElement === letztes) { e.preventDefault(); erstes.focus(); }
    };
    window.addEventListener("keydown", taste);
    return () => { window.clearTimeout(t); window.removeEventListener("keydown", taste); r.style.overflow = ueber; vorher?.focus?.({ preventScroll: true }); };
  }, [offen]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!offen) return null;
  // E-567: im body statt im Rahmen — sonst lag das Fenster unter Telefon- und Rundgang-Knopf (eigener Stapel im Rahmen)
  // und in der alten Ansicht an der Weichzeichner-Fläche.
  return createPortal(
    <>
      <div className="on-dialog-schleier" onClick={zu} aria-hidden="true" />
      <div ref={ref} className={`on-dialog${breit ? " breit" : ""}`} role="dialog" aria-modal="true" aria-label={label ?? (typeof titel === "string" ? titel : undefined)}>
        <div className="on-dialog-kopf">
          <div><h2>{titel}</h2>{unter && <p>{unter}</p>}</div>
          <button type="button" className="on-rund" data-zu onClick={zu} aria-label="Schließen"><X size={16} /></button>
        </div>
        {children}
        {fuss && <div className="on-dialog-fuss">{fuss}</div>}
      </div>
    </>,
    document.body,
  );
}
