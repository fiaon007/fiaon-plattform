// ═══════════════════════════════════════════════════════════════════════════
// RAUM „CALENDAR“ — GEMEINSAME TEILE (E-567, 09.12.2026)
//
// Für den eigenen Kalender (calendar.tsx) und den Teamkalender (calendar-team.tsx):
//   Seitenblatt   — das Blatt rechts (Woche, Team): Esc schließt, der Fokus bleibt drin und kehrt beim Schließen zurück.
//   useRueckfrage — Rückfragen im Office-Dialog statt im Browserfenster (vorher window-Rückfragen, oben am Rand).
//   useIstHandy   — Handy-Breite (unter 900 px, wie der neue Rahmen) und folgt dem Drehen/Ziehen des Fensters.
//   Haken, Gut, FehlerText — die Rückmeldung an der Stelle, an der geklickt wurde.
//   Farben        — Art des Termins und Person nur als kleiner Punkt, ohne Blau (Bauanleitung E-567 §4).
// Aussehen: client/src/styles/office-raum-kalender.css (Präfix .r-kalender-).
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Dialog, ohneBewegung } from "./office-neu/bausteine";
import { useOffice } from "./OfficeShell";
import { terminArtAusQuelle } from "@shared/fiaon-termin-art";

/** Handy-Breite wie die Bausteine (unter 900 px) — als Zustand, damit die Ansicht beim Drehen mitgeht. */
export function useIstHandy(): boolean {
  const abfrage = "(max-width: 899px)";
  const [handy, setHandy] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(abfrage).matches);
  useEffect(() => {
    const m = window.matchMedia?.(abfrage);
    if (!m) return;
    const neu = () => setHandy(m.matches);
    neu();
    m.addEventListener?.("change", neu);
    return () => m.removeEventListener?.("change", neu);
  }, []);
  return handy;
}

/**
 * Darf Esc dieses Blatt schließen? Nur, wenn nichts darüber offen ist: die Rückfrage (Office-Dialog), die Suche ⌘K
 * oder der Rundgang. Sonst schloss ein Esc für die Suche auch gleich das Blatt darunter (Inventur, Risiko 11).
 */
export function escFrei(): boolean {
  return typeof document === "undefined" || !document.querySelector(".on-dialog, .on-suche, .ru-karte");
}

/**
 * Der Knopf, der etwas geöffnet hat — gemerkt im Moment des Öffnens (beim Zeichnen), BEVOR ein Feld mit autoFocus den
 * Fokus übernimmt. Sonst „merkt“ sich das Blatt das Feld und der Fokus fällt beim Schließen ins Leere.
 */
export function useOeffner(offen: boolean) {
  const ref = useRef<HTMLElement | null>(null);
  const war = useRef(false);
  if (offen && !war.current && typeof document !== "undefined") ref.current = document.activeElement as HTMLElement | null;
  war.current = offen;
  return ref;
}

/** Sanft scrollen (ohne Bewegung: springen). */
export function sanft(): ScrollBehavior { return ohneBewegung() ? "auto" : "smooth"; }

export function Haken({ size = 16 }: { size?: number }) {
  return (
    <svg className="r-kalender-haken" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

/** Die Bestätigung an der Stelle, an der geklickt wurde (zusätzlich zur Meldung im Bild). */
export function Gut({ text, id }: { text: string; id?: string }) {
  return <p className="on-gut r-kalender-gut" role="status" id={id}><Haken />{text}</p>;
}

/** Ein Fehler direkt am Knopf bzw. Feld. */
export function FehlerText({ text, id }: { text: string; id?: string }) {
  return <p className="on-fehlertext r-kalender-fehler" role="alert" id={id}>{text}</p>;
}

// ── Farben: nur als kleiner Punkt, nie Blau ─────────────────────────────────────────────────────────────────
/** Die Art eines Termins als Schlüssel für den Farbpunkt (data-art, Farben in office-raum-kalender.css). */
export function artSchluessel(ein: { terminArt?: string | null; art?: string; buchungsquelle?: string; quelle?: string }): string {
  if (ein.terminArt) return ein.terminArt;
  if (ein.art === "verlauf") return "rueckruf";
  return terminArtAusQuelle(ein.buchungsquelle ?? ein.quelle).art;
}
/**
 * Acht ruhige Töne je Person (Teamkalender) — ohne Blau, Farbe nur als Punkt.
 * E-567 Fix-Runde 1: ohne die Zustands-Farben (Grün = frei/online, Bernstein = belegt/überfällig, Rot = Fehler) — vorher stand
 * bei einer Person ein grüner Personen-Punkt neben dem grünen „online“-Punkt. Und die Farbe hängt an der PERSON (ihrer
 * Kennung), nicht am Listenplatz: Dieselbe Kollegin hat bei jedem Betrachter dieselbe Farbe (vorher bei Ben grün, bei Cara bernstein).
 */
export const PERSON_FARBEN = ["#1d1d1f", "#6e6e73", "#9b4d96", "#a2845e", "#d97757", "#6b8e23", "#48484a", "#b5838d"] as const;
export function personFarbe(personId: number): string {
  const n = PERSON_FARBEN.length;
  const i = Math.abs(Math.trunc(Number(personId) || 0));
  return PERSON_FARBEN[i % n];
}

// ── Das Blatt rechts ────────────────────────────────────────────────────────────────────────────────────────
/**
 * Ein Blatt, das von rechts hereinkommt (am Handy: die ganze Fläche, mit „Zurück“). Esc schließt (nur wenn keine
 * Rückfrage oder Suche darüber liegt), Tab bleibt im Blatt, beim Schließen kehrt der Fokus zum auslösenden Knopf zurück.
 * Der Hintergrund schließt erst nach 400 ms — ein Doppelklick auf den Knopf öffnet und schließt nicht gleich wieder.
 * In der alten Ansicht hängt das Blatt direkt am body (die helle Fläche dort würde es sonst einfangen).
 */
export function Seitenblatt({ offen, titel, auge, label, zu, zurueck, children }: {
  offen: boolean; titel: ReactNode; auge?: ReactNode; label: string; zu: () => void;
  /**
   * E-567 Fix-Runde 1: wohin der Fokus beim Schließen geht, wenn der Öffner keiner ist — z. B. „Für Kollegen eintragen“ nach
   * einem Klick in eine freie Stelle der Spalte (eine Fläche, kein Knopf): vorher fiel der Fokus dann ins Leere.
   */
  zurueck?: () => HTMLElement | null;
  children: ReactNode;
}) {
  const { neuerRahmen } = useOffice();
  const ref = useRef<HTMLDivElement>(null);
  const kopf = useRef<HTMLHeadingElement>(null);
  const offenSeit = useRef(0);
  const zuRef = useRef(zu);
  zuRef.current = zu;
  const zurueckRef = useRef(zurueck);
  zurueckRef.current = zurueck;
  const oeffner = useOeffner(offen);
  useEffect(() => {
    if (!offen) return;
    offenSeit.current = Date.now();
    const vorher = oeffner.current;
    const r = document.documentElement; const ueber = r.style.overflow; r.style.overflow = "hidden";
    // E-567 Fix-Runde 1: Solange das Blatt offen ist, tritt der schwebende Rundgang-Knopf zurück (er lag ÜBER dem Blatt und
    // hätte einen Rundgang auf die verschwommenen Teile dahinter gestartet). Die Klasse gehört dem Raum (Präfix r-kalender-).
    document.body.classList.add("r-kalender-blatt-offen");
    // Fokus ins Blatt: steht schon ein Feld im Fokus (autoFocus), bleibt er dort — sonst auf die Überschrift.
    const t = window.setTimeout(() => {
      if (ref.current && !ref.current.contains(document.activeElement)) kopf.current?.focus({ preventScroll: true });
    }, 40);
    const taste = (e: KeyboardEvent) => {
      if (!escFrei() || !ref.current) return;
      if (e.key === "Escape") { e.preventDefault(); zuRef.current(); return; }
      if (e.key !== "Tab") return;
      const f = Array.from(ref.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex='-1'])"))
        .filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const erstes = f[0], letztes = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === erstes || document.activeElement === kopf.current)) { e.preventDefault(); letztes.focus(); }
      else if (!e.shiftKey && document.activeElement === letztes) { e.preventDefault(); erstes.focus(); }
    };
    window.addEventListener("keydown", taste);
    return () => {
      window.clearTimeout(t); window.removeEventListener("keydown", taste); r.style.overflow = ueber;
      document.body.classList.remove("r-kalender-blatt-offen");
      const ziel = vorher && vorher !== document.body && vorher.isConnected ? vorher : zurueckRef.current?.() ?? null;
      ziel?.focus?.({ preventScroll: true });
    };
  }, [offen]);
  if (!offen) return null;
  const inhalt = (
    <>
      <div className="r-kalender-blatt-schleier" aria-hidden="true" onClick={() => { if (Date.now() - offenSeit.current >= 400) zu(); }} />
      <div ref={ref} className="r-kalender-blatt" role="dialog" aria-modal="true" aria-label={label}>
        <div className="r-kalender-blatt-kopf">
          <button type="button" className="r-kalender-zurueck r-kalender-blatt-zurueck" data-zu onClick={zu}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
            Zurück
          </button>
          <div className="r-kalender-blatt-titel">
            {auge && <span className="r-kalender-auge">{auge}</span>}
            <h2 ref={kopf} tabIndex={-1}>{titel}</h2>
          </div>
          <button type="button" className="on-rund r-kalender-blatt-x" data-zu onClick={zu} aria-label="Schließen" title="Schließen (Esc)"><X size={16} /></button>
        </div>
        <div className="r-kalender-blatt-inhalt">{children}</div>
      </div>
    </>
  );
  return neuerRahmen ? inhalt : createPortal(<div className="r-kalender-portal">{inhalt}</div>, document.body);
}

// ── Rückfragen im Office-Dialog ─────────────────────────────────────────────────────────────────────────────
export interface Rueckfrage { titel: string; text?: string; folge?: string; ja: string; nein?: string }
/**
 * `const [fragen, frageDialog] = useRueckfrage();` — `if (!(await fragen({ titel, text, ja }))) return;`
 * Esc und der Hintergrund heißen „Nein“; der Fokus steht zuerst auf „Abbrechen“ und kehrt danach zurück.
 */
export function useRueckfrage(): [(f: Rueckfrage) => Promise<boolean>, ReactNode] {
  const { neuerRahmen } = useOffice();
  const [offen, setOffen] = useState<(Rueckfrage & { antwort: (ja: boolean) => void }) | null>(null);
  const fragen = useCallback((f: Rueckfrage) => new Promise<boolean>((antwort) => setOffen({ ...f, antwort })), []);
  const schliessen = (ja: boolean) => { offen?.antwort(ja); setOffen(null); };
  const dialog = (
    <Dialog offen={!!offen} titel={offen?.titel ?? ""} unter={offen?.text} label={offen?.titel} zu={() => schliessen(false)}
            fuss={<>
              <button type="button" className="on-leise-knopf" onClick={() => schliessen(false)}>{offen?.nein ?? "Abbrechen"}</button>
              <button type="button" className="on-knopf" onClick={() => schliessen(true)}>{offen?.ja ?? "Ja"}</button>
            </>}>
      {offen?.folge ? <p className="on-hinweis r-kalender-folge"><i className="on-punkt-farbe warn" aria-hidden="true" />{offen.folge}</p> : null}
    </Dialog>
  );
  if (!offen) return [fragen, null];
  return [fragen, neuerRahmen || typeof document === "undefined" ? dialog : createPortal(<div className="r-kalender-portal">{dialog}</div>, document.body)];
}
