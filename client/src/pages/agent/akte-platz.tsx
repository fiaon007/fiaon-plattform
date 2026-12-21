// ═══════════════════════════════════════════════════════════════════════════
// DER PLATZ FÜR DIE PRIVAT-AKTE (E-567, 21.12.2026) — Bestand, Collections, Leitung
//
// VORHER öffnete jeder dieser drei Räume die gemeinsame Akte (export Akte in pipeline.tsx) als dunkle Lade über der Seite
// (Portal an den body, Schleier, Scroll-Sperre). Meldungen lagen darunter, der Kopf des Office malte darüber.
// NACHHER steht die Akte wie in der Pipeline als Fläche rechts neben der Liste (alsSeite) — dieselbe Akte, dasselbe
// Cockpit, nur ein anderer Platz. Am Handy und am schmalen Rechner: Liste → Akte mit „‹ Zurück“ → dieselbe Stelle.
// Hier steht NUR der Platz (Fläche, Band, Leer-/Fehlerblatt, Esc, Rollen). Die Akte selbst bleibt in pipeline.tsx.
// Aussehen: client/src/styles/office-raum-akteplatz.css (Präfix .r-akteplatz-). Die Akte bringt ihr Kleid aus
// office-raum-kundenakte.css mit — dafür steht sie in einer Hülle mit den Klassen, die das dort verlangt.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, FileText, Phone, X } from "lucide-react";
import { ohneBewegung } from "./office-neu/bausteine";
import "@/styles/office-raum-akteplatz.css";

/** Ab hier steht der Arbeitsplatz einspaltig (wie die Pipeline): Liste → Akte mit „Zurück“. */
export const EINSPALTIG = "(max-width: 1099px)";
export const einspaltig = () => typeof window !== "undefined" && !!window.matchMedia?.(EINSPALTIG).matches;

/** Nach oben — im Office rollt #root, nicht das Fenster (wie in pipeline.tsx). */
export function nachOben(sofort = false) {
  const behavior: ScrollBehavior = sofort || ohneBewegung() ? "auto" : "smooth";
  const r = document.getElementById("root");
  if (r && r.scrollHeight > r.clientHeight + 1) r.scrollTo({ top: 0, behavior });
  window.scrollTo({ top: 0, behavior });
}

/**
 * Die Fläche an den oberen Rand holen, damit die Akte die ganze Höhe hat. Am Rechner nur, wenn Kopf und Kacheln noch
 * darüber stehen (danach klebt die Akte-Spalte ohnehin oben); einspaltig ersetzt die Akte die Liste — sie beginnt oben.
 */
export function insBildOben(el: HTMLElement | null) {
  if (!el) return;
  const top = el.getBoundingClientRect().top;
  if (einspaltig() ? Math.abs(top) < 10 : top < 140) return;
  el.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" });
}

/** Der Anruf — derselbe Weg wie überall (Ereignis fiaon-anrufen, das Telefon hängt an der App). */
export function anrufen(nummer: string | null | undefined, personId: number, name: string, rateId?: number | null) {
  if (!nummer) return;
  window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer, personId, name, ...(rateId ? { rateId } : {}) } }));
}

/**
 * Esc schließt die Akte (nicht, wenn ein Fenster offen ist oder gerade getippt wird), die Akte beginnt bei jedem Wechsel oben,
 * die Fenster der Akte am body bekommen das neue Aussehen auch in der alten Ansicht (wie in pipeline.tsx).
 */
export function useAktePlatz(offen: number | null, zu: () => void) {
  const akteRef = useRef<HTMLElement | null>(null);
  const flaecheRef = useRef<HTMLDivElement | null>(null);
  const zuRef = useRef(zu);
  zuRef.current = zu;
  useLayoutEffect(() => { document.body.classList.add("r-kundenakte-koerper"); return () => document.body.classList.remove("r-kundenakte-koerper"); }, []);
  useEffect(() => {
    if (offen == null) return;
    const taste = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const ziel = e.target as HTMLElement | null;
      if (ziel && (/^(INPUT|TEXTAREA|SELECT)$/.test(ziel.tagName) || ziel.isContentEditable)) return;
      if (document.querySelector('[role="dialog"], [aria-modal="true"], .on-schleier, .on-dialog-schleier, .ru-karte, .ba-schleier, .pi-dub-hintergrund, .pi-mehr-menue, .fi-ebene')) return;
      zuRef.current();
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [offen]);
  // Wechsel der Person: am Rechner rollt die Spalte nach oben; einspaltig beginnt die Akte oben im Bild.
  useEffect(() => {
    if (offen == null) return;
    if (akteRef.current && !einspaltig()) akteRef.current.scrollTop = 0;
    window.requestAnimationFrame(() => insBildOben(flaecheRef.current));
  }, [offen]);
  return { akteRef, flaecheRef };
}

/** Nach dem Schließen: die Zeile, aus der die Akte kam, steht wieder im Bild und hat den Fokus — nie ins Leere. */
export function zurZeile(id: string | number | null | undefined) {
  window.requestAnimationFrame(() => {
    const z = id != null ? document.getElementById(`r-akteplatz-z-${id}`) : null;
    if (z) { z.scrollIntoView({ block: "center", behavior: "auto" }); z.focus({ preventScroll: true }); }
    else if (einspaltig()) nachOben(true);
  });
}

/** Die Fläche: links die Liste, rechts die Akte. Ohne Liste steht die Akte über die ganze Breite. */
export function Flaeche({ offen, liste, akte, flaecheRef, akteRef, label = "Akte", className }: {
  offen: boolean; liste?: ReactNode; akte: ReactNode; flaecheRef?: React.Ref<HTMLDivElement>; akteRef?: React.Ref<HTMLElement>; label?: string; className?: string;
}) {
  return (
    <div ref={flaecheRef} className={`r-akteplatz-flaeche${offen ? " akte-offen" : ""}${liste ? "" : " einzeln"}${className ? ` ${className}` : ""}`}>
      {liste && <section className="r-akteplatz-liste">{liste}</section>}
      <section className="r-akteplatz-akte" ref={akteRef} id="r-akteplatz-akte" aria-label={label}>{akte}</section>
    </div>
  );
}

/** Der Kopf über der Akte: „‹ Liste“ (einspaltig), Platz in der Liste, ‹ ›, ×. */
export function AkteBand({ zurueck, onZu, auge, vorige, naechste, extra }: {
  zurueck: string; onZu: () => void; auge?: ReactNode; vorige?: (() => void) | null; naechste?: (() => void) | null; extra?: ReactNode;
}) {
  return (
    <div className="r-akteplatz-band">
      <button type="button" className="r-akteplatz-zurueck" onClick={onZu}><ChevronLeft size={16} strokeWidth={2} aria-hidden="true" /> {zurueck}</button>
      <span className="r-akteplatz-band-auge">{auge ?? "Akte"}</span>
      {extra}
      {(vorige !== undefined || naechste !== undefined) && (
        <span className="r-akteplatz-band-pfeile">
          <button type="button" className="r-akteplatz-rund" disabled={!vorige} onClick={() => vorige?.()} aria-label="Vorige Zeile" title="Vorige Zeile"><ChevronLeft size={16} /></button>
          <button type="button" className="r-akteplatz-rund" disabled={!naechste} onClick={() => naechste?.()} aria-label="Nächste Zeile" title="Nächste Zeile"><ChevronRight size={16} /></button>
        </span>
      )}
      <button type="button" className="r-akteplatz-rund r-akteplatz-schliessen" onClick={onZu} aria-label="Akte schließen" title="Akte schließen (Esc)"><X size={16} /></button>
    </div>
  );
}

/** Die Hülle um die Akte — mit den Klassen, unter denen die Akte (office-raum-kundenakte.css) als helle Fläche steht. */
export function AkteHuelle({ children }: { children: ReactNode }) {
  return <div className="r-kundenakte r-akteplatz-huelle"><div className="r-kundenakte-akte-wurzel">{children}</div></div>;
}

/** Rechts, solange niemand gewählt ist. */
export function AkteLeer({ titel, text, punkte, knopf }: { titel: string; text: string; punkte?: string[]; knopf?: ReactNode }) {
  return (
    <div className="r-akteplatz-leer">
      <span className="r-akteplatz-leer-zeichen" aria-hidden="true"><FileText size={20} strokeWidth={1.6} /></span>
      <b>{titel}</b>
      <p>{text}</p>
      {knopf}
      {punkte && punkte.length > 0 && (
        <ul>{punkte.map((p) => <li key={p}><i className="on-punkt-farbe still" aria-hidden="true" />{p}</li>)}</ul>
      )}
    </div>
  );
}

/** Die Akte lädt oder ging nicht auf — mit Grund und einem Weg hinaus. */
export function AkteFehlt({ laedt, titel, text, onZu, nochmal }: { laedt: boolean; titel?: string; text?: string; onZu: () => void; nochmal?: () => void }) {
  return (
    <div className="r-akteplatz-fehlt" role={laedt ? undefined : "alert"} aria-busy={laedt || undefined}>
      {laedt ? <><span className="on-skelett r-akteplatz-skelett" /><span className="on-skelett r-akteplatz-skelett kurz" /></> : (
        <>
          <b>{titel ?? "Akte nicht gefunden"}</b>
          <p>{text ?? "Dieser Kunde gehört nicht zu deinem Bestand oder die Kennung stimmt nicht."}</p>
          <span className="r-akteplatz-fehlt-tun">
            {nochmal && <button type="button" className="on-knopf" onClick={nochmal}>Nochmal laden</button>}
            <button type="button" className="on-leise-knopf" onClick={onZu}>Schließen</button>
          </span>
        </>
      )}
    </div>
  );
}

/** ↑/↓ in einer Liste: der Fokus wandert von Zeile zu Zeile; am breiten Rechner geht die Akte gleich mit. */
export function zeilenTasten(e: KeyboardEvent<HTMLElement>, waehlen?: (el: HTMLElement) => void) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const ziel = e.target as HTMLElement;
  if (!ziel.classList.contains("r-akteplatz-waehlen")) return;
  const alle = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(".r-akteplatz-waehlen"));
  const n = alle[alle.indexOf(ziel) + (e.key === "ArrowDown" ? 1 : -1)];
  if (!n) return;
  e.preventDefault();
  n.focus();
  if (waehlen && !einspaltig()) waehlen(n);
}

/** Eine Zeile: Punkt, Name, zwei Zeilen Text, rechts eine kurze Marke — dahinter eigene Knöpfe (Anrufen …). */
export function Zeile({ id, an, punkt, titel, unter, meta, rechts, onWaehlen, tun, i, extraKlasse, label }: {
  id: string | number; an: boolean; punkt: string; titel: ReactNode; unter?: ReactNode; meta?: ReactNode; rechts?: ReactNode;
  onWaehlen: () => void; tun?: ReactNode; i?: number; extraKlasse?: string; label?: string;
}) {
  return (
    <li className={`r-akteplatz-zeile${an ? " an" : ""}${extraKlasse ? ` ${extraKlasse}` : ""}`} style={i != null ? ({ ["--i" as any]: Math.min(i, 14) }) : undefined}>
      <button type="button" id={`r-akteplatz-z-${id}`} className="r-akteplatz-waehlen" aria-current={an ? "true" : undefined}
        aria-controls="r-akteplatz-akte" aria-label={label} onClick={onWaehlen}>
        <i className={`on-punkt-farbe ${punkt}`} aria-hidden="true" />
        <span className="r-akteplatz-zeile-text">
          <b>{titel}</b>
          {unter && <span className="unter">{unter}</span>}
          {meta && <span className="meta">{meta}</span>}
        </span>
        {rechts && <span className="r-akteplatz-zeile-rechts">{rechts}</span>}
      </button>
      {tun && <span className="r-akteplatz-zeile-tun">{tun}</span>}
    </li>
  );
}

/** Der runde Hörer in der Zeile — grau, wenn die Nummer fehlt (der Grund steht im Titel). */
export function Hoerer({ nummer, name, hinweis, onClick }: { nummer: string | null | undefined; name: string; hinweis?: string | null; onClick: () => void }) {
  return (
    <button type="button" className="r-akteplatz-tel" disabled={!nummer} onClick={onClick}
      aria-label={nummer ? `${name} anrufen` : `${name} ist nicht anrufbar`} title={nummer ? `Anrufen: ${nummer}` : (hinweis || "nicht anrufbar")}>
      <Phone size={15} strokeWidth={1.8} />
    </button>
  );
}
