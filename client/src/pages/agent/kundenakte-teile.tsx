// ═══════════════════════════════════════════════════════════════════════════
// DIE KUNDENAKTE IM NEUEN OFFICE — kleine Teile (E-567, 10.12.2026)
//
// Vorgabe: „JEDE Seite … jeder Knopf, jedes Eingabefeld … muss 100 % funktionieren … achte auch auf Scrollfehler …
// ALLES muss übersichtlich sein, ALLES muss erklärbar sein“.
//
// VORHER fragte die Akte mit Systemfenstern (window.prompt / window.confirm / window.alert) — am Handy kaum bedienbar,
// nicht im Stil, und eine Rückmeldung stand oft ganz oben in der Akte, während man unten geklickt hatte.
// NACHHER:
//   · FrageDialog / GrundDialog — dieselben Fragen als Office-Dialog (Esc schließt nur den Dialog, Fokus kehrt zurück,
//     Fehler steht im Dialog am Feld). Liegt der Dialog über einer anderen Ebene (Sendefenster), schließt Esc nur ihn.
//   · useKlickStelle + StelleAnzeige — die Bestätigung steht zusätzlich direkt unter dem Knopf, der geklickt wurde
//     (die Meldung, die immer im Bild steht, kommt aus useMeldung).
//   · useInsBild — ein aufgeklappter Bereich rollt ins Bild.
//   · istNeuesOffice — steht die Akte im neuen Office? Im Chefbüro (ZentraleAkte) bleibt alles, wie es war.
// Logik und Server-Aufrufe bleiben bei den Aufrufern — hier entsteht nur Oberfläche.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Dialog, ohneBewegung } from "./office-neu/bausteine";

/** Wo das neue Aussehen gilt: im neuen Rahmen (.on) und im umgebauten Raum Pipeline (.r-kundenakte, auch in der alten Ansicht). */
const NEU_WURZEL = ".on, .r-kundenakte";

/** Steht dieses Element (oder — ohne Element — die Seite) im neuen Office? Im Chefbüro: nein. */
export function istNeuesOffice(el?: Element | null): boolean {
  if (typeof document === "undefined") return false;
  if (el) return !!el.closest(NEU_WURZEL);
  return !!document.querySelector(NEU_WURZEL);
}

/** Dasselbe als Zustand: erst die Seite raten (kein Flackern), dann am Element genau prüfen. */
export function useNeuesOffice(ref: RefObject<HTMLElement | null>): boolean {
  const [neu, setNeu] = useState(() => istNeuesOffice());
  useLayoutEffect(() => { if (ref.current) setNeu(istNeuesOffice(ref.current)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return neu;
}

/** Ein Bereich, der gerade aufgeht, rollt ins Bild (nur so weit wie nötig). */
export function useInsBild(an: boolean, ref: RefObject<HTMLElement | null>, block: ScrollLogicalPosition = "nearest") {
  useEffect(() => {
    if (!an) return;
    const t = window.setTimeout(() => ref.current?.scrollIntoView({ block, behavior: ohneBewegung() ? "auto" : "smooth" }), 70);
    return () => window.clearTimeout(t);
  }, [an]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Esc schließt nur diesen Dialog — auch wenn darunter eine andere Ebene (Sendefenster, Akte) auf Esc hört. */
function useEscZuerst(offen: boolean, zu: () => void) {
  const zuRef = useRef(zu);
  zuRef.current = zu;
  useEffect(() => {
    if (!offen) return;
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault(); e.stopImmediatePropagation();
      zuRef.current();
    };
    window.addEventListener("keydown", h, true);
    return () => window.removeEventListener("keydown", h, true);
  }, [offen]);
}

/** Eine Rückfrage vor einem Schritt, der etwas auslöst (statt window.confirm). */
export function FrageDialog({ offen, titel, text, folge, ja, nein = "Abbrechen", laeuft = false, fehler, onJa, onNein, children }: {
  offen: boolean; titel: string; text?: ReactNode; folge?: ReactNode; ja: string; nein?: string; laeuft?: boolean;
  fehler?: string | null; onJa: () => void; onNein: () => void; children?: ReactNode;
}) {
  useEscZuerst(offen, () => { if (!laeuft) onNein(); });
  return (
    <Dialog offen={offen} titel={titel} zu={() => { if (!laeuft) onNein(); }}
      fuss={<>
        <button type="button" className="on-leise-knopf" disabled={laeuft} onClick={onNein}>{nein}</button>
        <button type="button" className="on-knopf r-kundenakte-dialog-ja" disabled={laeuft} onClick={onJa}>{laeuft ? "Einen Moment …" : ja}</button>
      </>}>
      <div className="r-kundenakte-dialog">
        {text && <p className="r-kundenakte-dialog-text">{text}</p>}
        {folge && <p className="on-hinweis"><i className="on-punkt-farbe still" aria-hidden="true" /><span>{folge}</span></p>}
        {children}
        {fehler && <p className="on-fehlertext" role="alert">{fehler}</p>}
      </div>
    </Dialog>
  );
}

/**
 * Ein Grund, der im Verlauf steht (statt window.prompt): beschriftetes Feld, Mindestlänge, Fehler am Feld.
 * `pflicht = false` lässt — wie vorher das Systemfenster — auch ein leeres Feld zu.
 */
export function GrundDialog({ offen, titel, text, feld = "Grund", platzhalter, mindest = 0, pflicht = false, ja, laeuft = false, fehler, onJa, onNein }: {
  offen: boolean; titel: string; text?: ReactNode; feld?: string; platzhalter?: string; mindest?: number; pflicht?: boolean;
  ja: string; laeuft?: boolean; fehler?: string | null; onJa: (grund: string) => void; onNein: () => void;
}) {
  const [grund, setGrund] = useState("");
  const [eigenerFehler, setEigenerFehler] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  useEffect(() => { if (offen) { setGrund(""); setEigenerFehler(null); } }, [offen]);
  useEscZuerst(offen, () => { if (!laeuft) onNein(); });
  const absenden = (e?: React.FormEvent) => {
    e?.preventDefault();
    const g = grund.trim();
    if ((pflicht || mindest > 0) && g.length < Math.max(1, mindest)) {
      setEigenerFehler(mindest > 1 ? `Bitte mindestens ${mindest} Zeichen — ein kurzer Satz reicht.` : "Bitte einen Grund eintragen.");
      window.setTimeout(() => formRef.current?.querySelector<HTMLElement>("textarea")?.focus(), 20);
      return;
    }
    setEigenerFehler(null);
    onJa(g);
  };
  const zeigeFehler = eigenerFehler ?? fehler ?? null;
  const id = "r-kundenakte-grund";
  return (
    <Dialog offen={offen} titel={titel} zu={() => { if (!laeuft) onNein(); }}
      fuss={<>
        <button type="button" className="on-leise-knopf" disabled={laeuft} onClick={onNein}>Abbrechen</button>
        <button type="button" className="on-knopf r-kundenakte-dialog-ja" disabled={laeuft} onClick={() => absenden()}>{laeuft ? "Einen Moment …" : ja}</button>
      </>}>
      <form ref={formRef} className="r-kundenakte-dialog" onSubmit={absenden}>
        {text && <p className="r-kundenakte-dialog-text">{text}</p>}
        <label className="on-feld" htmlFor={id}>
          <span>{feld}{!pflicht && mindest === 0 ? " (freiwillig)" : ""}</span>
          <textarea id={id} className="on-eingabe" rows={3} maxLength={300} value={grund} placeholder={platzhalter}
            aria-invalid={eigenerFehler ? true : undefined} aria-describedby={zeigeFehler ? `${id}-fehler` : undefined}
            onChange={(e) => { setGrund(e.target.value); if (eigenerFehler) setEigenerFehler(null); }}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) absenden(); }} />
          <small>Steht mit deinem Namen im Verlauf des Kunden.{mindest > 1 ? ` Mindestens ${mindest} Zeichen.` : ""}</small>
        </label>
        {zeigeFehler && <p id={`${id}-fehler`} className="on-fehlertext" role="alert">{zeigeFehler}</p>}
      </form>
    </Dialog>
  );
}

// ── Rückmeldung an der Stelle ────────────────────────────────────────────────
/** Zeilen, unter die eine Bestätigung passt (Knopfreihen der Akte und ihrer Karten). */
const ZEILE = [
  ".pi-reihe", ".pi-situation-tun", ".pi-abschluss-wege", ".pi-ew-feld", ".pi-ohne-termin", ".pi-slot-fuss", ".pi-sek-kopf",
  ".status", ".pi-lade-kopf-tun", ".ak-tun", ".ak-knoepfe", ".kp-tun", ".kk2-tun", ".ba-knoepfe", ".kbk-knoepfe", ".akc-tun",
  ".r-kundenakte-befund-kopf", ".r-kundenakte-fa-tun", ".r-kundenakte-fa-kopf", ".pi-sackgasse", ".pi-kk-bereit",
  // E-607: das Cockpit — die Wege oben, die Knöpfe der Kachel „Als Nächstes“ (dort steht die Bestätigung unter der Kachel).
  ".r-kundenakte-ck-kopf", ".r-kundenakte-ck-raster",
].join(", ");
/** Der Bereich drumherum — falls die Zeile nach dem Klick verschwunden ist (z. B. ein Schritt hat sich geschlossen). */
const BEREICH = ".pi-sek, .pi-situation, .pi-ew, .pi-produkt, .kbk, .kp, .ak, .ba, [data-fa-akte], .r-kundenakte-befund, .gm-panel, .pi-abschluss";

export interface KlickStelle { zeile: Element | null; bereich: Element | null; t: number }
export interface StelleMeldung { art: "gut" | "fehler" | "info"; text: string; n: number }

/** Merkt sich, wo zuletzt geklickt wurde (an die Wurzel der Akte als onClickCapture hängen). */
export function useKlickStelle() {
  const stelle = useRef<KlickStelle | null>(null);
  const merken = (e: React.MouseEvent) => {
    // Klicks in Fenstern am body (Dialoge, Zahlungsdaten senden) zählen nicht als Stelle: dann bleibt der Knopf in der Akte
    // die Stelle, der das Fenster geöffnet hat — die Bestätigung erscheint dort, wo man weiterarbeitet.
    if (!(e.currentTarget as Element).contains(e.target as Node)) return;
    const knopf = (e.target as Element | null)?.closest?.("button, a, [role='button']");
    if (!knopf) return;
    stelle.current = { zeile: knopf.closest(ZEILE) ?? knopf.parentElement, bereich: knopf.closest(BEREICH), t: Date.now() };
  };
  return { stelle, merken };
}

/** Zeigt die letzte Meldung direkt unter der Zeile, in der geklickt wurde — nur im neuen Office. */
export function StelleAnzeige({ meldung, stelle }: { meldung: StelleMeldung | null; stelle: RefObject<KlickStelle | null> }) {
  const [platz, setPlatz] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (!meldung) return;
    const k = stelle.current;
    if (!k || Date.now() - k.t > 20000) { setPlatz(null); return; }
    const div = document.createElement("div");
    div.className = "r-kundenakte-stelle-platz";
    if (k.zeile?.isConnected && k.zeile.parentElement) k.zeile.after(div);
    else if (k.bereich?.isConnected) k.bereich.appendChild(div);
    else { setPlatz(null); return; }
    setPlatz(div);
    const t = window.setTimeout(() => setPlatz(null), meldung.art === "fehler" ? 9000 : 6500);
    return () => { window.clearTimeout(t); div.remove(); };
  }, [meldung?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!platz || !meldung) return null;
  const klasse = meldung.art === "fehler" ? "on-fehlertext r-kundenakte-stelle fehler" : meldung.art === "info" ? "on-hinweis r-kundenakte-stelle info" : "on-gut r-kundenakte-stelle";
  return createPortal(
    <p className={klasse} role={meldung.art === "fehler" ? "alert" : "status"}>
      {meldung.art === "gut" && (
        <svg className="r-kundenakte-haken" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
      )}
      {meldung.art === "info" && <i className="on-punkt-farbe still" aria-hidden="true" />}
      <span>{meldung.text}</span>
    </p>,
    platz,
  );
}

/** Text in die Zwischenablage — ehrlich: true nur, wenn es geklappt hat (mit Rückfall für ältere Browser). */
export async function kopieren(text: string): Promise<boolean> {
  try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; } } catch { /* Rückfall unten */ }
  try {
    const f = document.createElement("textarea");
    f.value = text; f.setAttribute("readonly", ""); f.style.position = "fixed"; f.style.opacity = "0";
    document.body.appendChild(f); f.select();
    const ok = document.execCommand("copy");
    f.remove();
    return ok;
  } catch { return false; }
}
