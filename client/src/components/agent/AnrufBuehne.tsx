// ═══════════════════════════════════════════════════════════════════════════
// DIE ANRUFBÜHNE — die Hülle des Softphones, neu gedacht (24.08.2026)
//
// ── DER AUFTRAG (Justin) ───────────────────────────────────────────────────
// „Man drückt in der Akte auf anrufen — dann ruft man den Kunden an und
// unterhält sich mit ihm, tippt Sachen, verschickt Sachen. (Wenn man aktuell
// das Phone minimiert, sieht man es nicht mehr.) … Das gesamte Design vom
// Phone, und wenn man's minimiert, das soll VIEL VIEL moderner, cinematischer
// aussehen und funktional sein — perfekt bedienbar auf Handy und PC. Und lass
// dir was anderes einfallen, weg mit dem Handy, das ist unpraktisch —
// irgendwas 3D mit guten Animationen, Farbverläufen und sowas."
//
// ── WAS VORHER FALSCH WAR, UND ZWAR NICHT NUR OPTISCH ──────────────────────
// Der alte `FiaonGeraet` zeichnete ein Telefon: Titanrahmen, Kantenlicht,
// Displaybett, Glasreflex. Das sah für sich genommen gut aus — aber es machte
// drei Dinge kaputt, die im Alltag zählen:
//
//  1. ES SPERRTE DIE SEITE. Ein Schleier über allem plus
//     `document.body.style.overflow = "hidden"`. Genau währenddessen soll der
//     Mitarbeiter aber in der Akte tippen, Zahlungsdaten schicken, einen
//     Termin buchen. Er konnte es nicht.
//  2. DAS GERÄT IM GERÄT. Am Rechner ein gezeichnetes Telefon mitten im Bild,
//     das den halben Platz für einen Rahmen ausgab, der nichts kann.
//  3. MINIMIEREN HIESS VERSCHWINDEN. Wer zuklappte, sah nicht mehr, dass ein
//     Gespräch läuft. Justin hat genau das gemeldet.
//
// ── WAS DIE BÜHNE STATTDESSEN IST ──────────────────────────────────────────
// Eine schwebende Glaskonsole, die NEBEN der Arbeit liegt statt davor:
//
//  · KEIN SCHLEIER, KEINE SPERRE, solange ein Gespräch läuft. Die Akte bleibt
//    bedienbar — das ist der ganze Punkt. Nur die Wählansicht (Tastatur,
//    Suche) legt sich als eigene Fläche darüber, dort arbeitet ohnehin
//    niemand nebenher.
//  · DREI GRÖSSEN statt auf/zu: `voll` (wählen), `konsole` (im Gespräch,
//    kompakt an der Ecke) und `pille` (minimiert — eine schmale Leiste, die
//    IMMER sichtbar bleibt, mit Name, laufender Zeit, Stumm und Auflegen).
//  · ECHTE TIEFE: Die Konsole steht in einer Perspektive, kippt leicht zum
//    Zeiger, trägt gestaffelte Schatten und darunter ein langsam wanderndes
//    Farbfeld („Aurora"), das durch das Glas schimmert. Nicht gemalt —
//    gerechnet.
//  · Am Handy ist sie eine Lade von unten, die nur so hoch wird wie ihr
//    Inhalt. Minimiert bleibt eine Leiste über dem Daumen stehen.
//
// Kurz: Das Telefon ist kein Gegenstand mehr, den man ansieht, sondern eine
// Fläche, an der man arbeitet, während man spricht.
// ═══════════════════════════════════════════════════════════════════════════

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { telefon } from "@/lib/office-zustand";
import "@/styles/anruf-buehne.css";

export type BuehnenGroesse = "voll" | "konsole" | "pille";

/** E-567: Liegt gerade ein anderes Fenster über allem? Dann gehören Escape und Tab diesem Fenster, nicht dem Telefon. */
function anderesFensterOffen(): boolean {
  if (typeof document === "undefined") return false;
  return !!document.querySelector(
    ".on-dialog, .agent-scope[role='dialog'][aria-modal='true'], .fi-ebene, .ru-karte, .ef, .fi-tel-voll, .on-suche, .on-blatt, .tt-hintergrund, .of-modal-hintergrund, .r-gemeinsam-tan",
  );
}

export function AnrufBuehne({
  offen, groesse, onZu, onGroesse, kopf, children, titel, imGespraech: vonAussen,
}: {
  offen: boolean;
  /** `voll` = wählen · `konsole` = im Gespräch · `pille` = minimiert. */
  groesse: BuehnenGroesse;
  onZu: () => void;
  onGroesse: (g: BuehnenGroesse) => void;
  /** Was in der minimierten Leiste steht — Name, Zeit, zwei Knöpfe. */
  kopf?: ReactNode;
  children: ReactNode;
  titel: string;
  /** E-567: Läuft gerade ein Gespräch? Nur für die Beschriftung des Knopfs „−“ (Verkleinern vs. Zuklappen).
   *  Nicht angegeben: Der Stand des Telefons gilt (office-zustand). */
  imGespraech?: boolean;
}) {
  const [drin, setDrin] = useState(false);
  const [schmal, setSchmal] = useState(
    () => typeof window !== "undefined" && window.innerWidth <= 700,
  );
  const [zieht, setZieht] = useState(0);
  const buehne = useRef<HTMLDivElement | null>(null);
  // ── E-585 Nachtrag 11 (18.12.2026): VERSCHIEBEN ─────────────────────────────
  // Justin: „Ich will das Handy verschieben können, wohin ich will.“ Am Rechner: an der oberen Zeile
  // (Status, Gesprächskopf) greifen und ziehen; die Stelle bleibt gemerkt (je Telefon und kleine Leiste),
  // Doppelklick auf die Zeile = zurück an den Standardplatz. Am Handy bleibt das Vollbild.
  const [pos, setPos] = useState<{ x: number; y: number } | null>(() => positionLesen("fiaon-tel-pos"));
  const [pillePos, setPillePos] = useState<{ x: number; y: number } | null>(() => positionLesen("fiaon-tel-pille-pos"));
  const pille = useRef<HTMLDivElement | null>(null);
  const zuletzt = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const messen = () => {
      setSchmal(window.innerWidth <= 700);
      // Nach dem Verkleinern des Fensters darf das Telefon nicht außerhalb liegen.
      setPos((p) => (p ? klemmen(p, buehne.current) : p));
      setPillePos((p) => (p ? klemmen(p, pille.current) : p));
    };
    window.addEventListener("resize", messen);
    return () => window.removeEventListener("resize", messen);
  }, []);

  // Einen Rahmen später einhängen, sonst sieht der Browser keinen Übergang.
  useEffect(() => {
    if (!offen) { setDrin(false); return; }
    const t = window.setTimeout(() => setDrin(true), 20);
    return () => window.clearTimeout(t);
  }, [offen]);

  // ── DIE SEITE WIRD NUR IN DER WÄHLANSICHT GESPERRT ───────────────────────
  // VORHER galt die Sperre immer. Wer telefonierte, konnte in der Akte weder
  // scrollen noch tippen — bei einem Werkzeug, dessen Zweck genau das ist.
  // NACHHER nur bei `voll`: Dort liegt die Tastatur über allem, und dahinter
  // soll niemand blättern.
  useEffect(() => {
    if (!offen || groesse !== "voll") return;
    const vorher = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = vorher; };
  }, [offen, groesse]);

  // Escape: aus der Wählansicht heraus zumachen, im Gespräch nur verkleinern.
  // Ein versehentliches Escape darf kein laufendes Gespräch beenden.
  // E-567: Liegt ein anderes Fenster obenauf (Rückfrage, Dialog, Termin-Popup, Rundgang, Einführung, Suche …), gehört das
  // Escape DIESEM Fenster — vorher schloss ein Druck zwei Dinge auf einmal (Fenster zu UND Telefon verkleinert).
  useEffect(() => {
    if (!offen) return;
    const taste = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (e.defaultPrevented || anderesFensterOffen()) return;
      if (groesse === "voll") onZu(); else onGroesse("pille");
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [offen, groesse, onZu, onGroesse]);

  // ── E-567: DIE WÄHLANSICHT IST EIN FENSTER — der Fokus geht hinein und beim Schließen dorthin zurück ──────────────
  // Vorher blieb der Tastatur-Fokus hinter dem Schleier (auf dem runden Knopf oder in der Akte). Jetzt springt er auf
  // die Fläche selbst (kein Eingabefeld — am Handy ginge sonst die Tastatur auf), Tab bleibt im Fenster.
  useEffect(() => {
    if (!offen || groesse !== "voll") return;
    const vorher = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => {
      const el = buehne.current;
      if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
    }, 60);
    const tab = (e: KeyboardEvent) => {
      const el = buehne.current;
      if (e.key !== "Tab" || !el || anderesFensterOffen()) return;
      const f = Array.from(el.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex='-1'])"))
        .filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const erstes = f[0], letztes = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === erstes || document.activeElement === el)) { e.preventDefault(); letztes.focus(); }
      else if (!e.shiftKey && document.activeElement === letztes) { e.preventDefault(); erstes.focus(); }
    };
    window.addEventListener("keydown", tab);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", tab);
      if (vorher && document.contains(vorher) && !buehne.current?.contains(vorher)) vorher.focus?.({ preventScroll: true });
    };
  }, [offen, groesse]);

  // Die Konsole neigt sich zum Zeiger — nur auf Geräten mit echtem Zeiger.
  // Am Telefon stünde sie nach der ersten Berührung dauerhaft schief.
  const neigen = (e: React.MouseEvent) => {
    const el = buehne.current;
    if (!el || schmal || groesse !== "konsole") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ab-neig-y", `${(x * 6).toFixed(2)}deg`);
    el.style.setProperty("--ab-neig-x", `${(-y * 4).toFixed(2)}deg`);
  };
  const geradeStellen = () => {
    const el = buehne.current;
    if (!el) return;
    el.style.removeProperty("--ab-neig-y");
    el.style.removeProperty("--ab-neig-x");
  };

  /** Ziehen starten — nur an der Griffzeile, nie auf Knöpfen/Feldern, nicht am Handy. */
  const ziehenStart = (e: React.PointerEvent, art: "telefon" | "pille") => {
    if (schmal || e.button !== 0) return;
    const ziel = e.target as HTMLElement;
    if (ziel.closest("button, a, input, select, textarea, summary, label, [role='option'], [contenteditable='true']")) return;
    if (art === "telefon" && !ziel.closest(".fi-tel-statuszeile, .ab-griff, .fi-tel-voll-kopf, .fi-tel-kontext")) return;
    const el = art === "telefon" ? buehne.current : pille.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - r.left, dy = e.clientY - r.top;
    const setzen = art === "telefon" ? setPos : setPillePos;
    let bewegt = false;
    const bewegen = (ev: PointerEvent) => {
      if (!bewegt && Math.abs(ev.clientX - e.clientX) + Math.abs(ev.clientY - e.clientY) < 4) return;
      bewegt = true;
      ev.preventDefault();
      const p = klemmen({ x: ev.clientX - dx, y: ev.clientY - dy }, el);
      zuletzt.current = p;
      setzen(p);
    };
    const los = () => {
      window.removeEventListener("pointermove", bewegen);
      window.removeEventListener("pointerup", los);
      document.documentElement.classList.remove("ab-zieht");
      if (bewegt && zuletzt.current) positionMerken(art === "telefon" ? "fiaon-tel-pos" : "fiaon-tel-pille-pos", zuletzt.current);
    };
    document.documentElement.classList.add("ab-zieht");
    window.addEventListener("pointermove", bewegen, { passive: false });
    window.addEventListener("pointerup", los);
  };
  const zurueckSetzen = (e: React.MouseEvent, art: "telefon" | "pille") => {
    const ziel = e.target as HTMLElement;
    if (ziel.closest("button, a, input, select, textarea")) return;
    if (art === "telefon" && !ziel.closest(".fi-tel-statuszeile, .ab-griff, .fi-tel-voll-kopf, .fi-tel-kontext")) return;
    (art === "telefon" ? setPos : setPillePos)(null);
    positionMerken(art === "telefon" ? "fiaon-tel-pos" : "fiaon-tel-pille-pos", null);
  };
  const ortStil = (p: { x: number; y: number } | null): React.CSSProperties | undefined =>
    p && !schmal ? { left: p.x, top: p.y, right: "auto", bottom: "auto", margin: 0, transform: "none" } : undefined;

  if (!offen) return null;

  /** Das wandernde Farbfeld hinter dem Glas — der „cinematische" Teil. */
  const aurora = (
    <div className="ab-aurora" aria-hidden="true">
      <i className="ab-aurora-a" /><i className="ab-aurora-b" /><i className="ab-aurora-c" />
    </div>
  );

  // ── MINIMIERT: die Leiste, die nie verschwindet ─────────────────────────
  if (groesse === "pille") {
    return createPortal(
      <div ref={pille} className={`ab-pille${schmal ? " schmal" : ""}`} data-drin={drin ? "1" : "0"}
           role="region" aria-label={`${titel} – minimiert`} data-verschoben={pillePos && !schmal ? "1" : "0"}
           style={ortStil(pillePos)}
           onPointerDown={(e) => ziehenStart(e, "pille")} onDoubleClick={(e) => zurueckSetzen(e, "pille")}>
        {aurora}
        <button type="button" className="ab-pille-auf" onClick={() => onGroesse("konsole")}
                aria-label="Telefon wieder öffnen">
          <span className="ab-welle" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        </button>
        <div className="ab-pille-inhalt">{kopf}</div>
      </div>,
      document.body,
    );
  }

  // E-567: Der Knopf „−“ sagt, was er wirklich tut — im Gespräch verkleinert er (das Gespräch läuft weiter),
  // sonst klappt er das Telefon nur zu (beim Ergebnis geht es über den runden Knopf weiter).
  const imGespraech = vonAussen ?? (groesse !== "voll" && telefon.gespraechLaeuft());
  const kleinText = imGespraech ? "Verkleinern – das Gespräch läuft weiter" : "Zuklappen – später geht es hier weiter";
  const inhalt = (
    <div ref={buehne}
         className={`ab-flaeche ${groesse}${schmal ? " schmal" : ""}`}
         data-drin={drin ? "1" : "0"}
         role="dialog" aria-modal={groesse === "voll" ? "true" : undefined} aria-label={titel}
         tabIndex={-1}
         onMouseMove={neigen} onMouseLeave={geradeStellen}
         data-verschoben={pos && !schmal ? "1" : "0"}
         onPointerDown={(e) => ziehenStart(e, "telefon")} onDoubleClick={(e) => zurueckSetzen(e, "telefon")}
         style={zieht ? { transform: `translateY(${zieht}px)`, transition: "none" } : ortStil(pos)}>
      {aurora}

      {/* Der Griff: am Handy zum Ziehen, am Rechner die Knopfzeile. */}
      <div className="ab-griff"
           onTouchStart={(e) => { (e.currentTarget as any)._start = e.touches[0].clientY; }}
           onTouchMove={(e) => {
             const s = (e.currentTarget as any)._start ?? 0;
             setZieht(Math.max(0, e.touches[0].clientY - s));
           }}
           onTouchEnd={() => {
             // Ziehen VERKLEINERT, es beendet nichts. Ein laufendes Gespräch
             // darf niemals an einer Wischgeste hängen.
             // E-567: In der Wählansicht (kein Gespräch) klappt das Ziehen das Telefon zu — vorher federte es nur zurück
             // (onGroesse("konsole") setzte „offen“ wieder auf true).
             if (zieht > 100) { if (groesse === "voll") onZu(); else onGroesse("pille"); }
             setZieht(0);
           }}>
        <span className="ab-griff-strich" aria-hidden="true" />
        <div className="ab-griff-knoepfe">
          <button type="button" className="ab-klein" onClick={() => onGroesse("pille")}
                  title={kleinText} aria-label={imGespraech ? "Verkleinern" : "Zuklappen"}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14" /></svg>
          </button>
          <button type="button" className="ab-klein" onClick={onZu}
                  title="Schließen" aria-label="Schließen">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      </div>

      <div className="ab-inhalt">{children}</div>
    </div>
  );

  return createPortal(
    <>
      {/* Der Schleier NUR beim Wählen. Im Gespräch bleibt die Akte offen —
          das ist der Kern des Umbaus. */}
      {/* E-567: Ein Klick auf den Schleier klappt die Wählansicht zu (vorher tat er nichts — onGroesse("konsole")
          setzte „offen“ wieder auf true). Der Schleier steht nur beim Wählen, nie im Gespräch. */}
      {groesse === "voll" && <div className="ab-schleier" onClick={() => (groesse === "voll" ? onZu() : onGroesse("konsole"))} aria-hidden="true" />}
      {inhalt}
    </>,
    document.body,
  );
}

/** Gemerkte Stelle lesen (nur am Rechner sinnvoll; fehlerhafte Werte = Standardplatz). */
function positionLesen(schluessel: string): { x: number; y: number } | null {
  try {
    const j = JSON.parse(localStorage.getItem(schluessel) || "null");
    return j && Number.isFinite(j.x) && Number.isFinite(j.y) ? { x: Number(j.x), y: Number(j.y) } : null;
  } catch { return null; }
}
function positionMerken(schluessel: string, p: { x: number; y: number } | null): void {
  try { if (p) localStorage.setItem(schluessel, JSON.stringify(p)); else localStorage.removeItem(schluessel); } catch { /* nur für diese Sitzung */ }
}
/** Im sichtbaren Fenster halten: mindestens 8 px Rand, oben nie unter den Fensterrand. */
function klemmen(p: { x: number; y: number }, el: HTMLElement | null): { x: number; y: number } {
  const b = el?.offsetWidth ?? 380, h = el?.offsetHeight ?? 120;
  const maxX = Math.max(8, window.innerWidth - b - 8);
  const maxY = Math.max(8, window.innerHeight - Math.min(h, 120) - 8);
  return { x: Math.round(Math.min(Math.max(8, p.x), maxX)), y: Math.round(Math.min(Math.max(8, p.y), maxY)) };
}
