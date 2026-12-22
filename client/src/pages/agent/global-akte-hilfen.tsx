// ═══════════════════════════════════════════════════════════════════════════
// HILFEN DER GLOBAL-AKTE IM NEUEN OFFICE (E-567, 09.12.2026)
//
// Justin: „JEDE Seite … jeder Knopf … muss 100 % funktionieren, alles richtig übermitteln — achte auch auf Scrollfehler
// (unten bestätigt, oben stand die Meldung …)“. Diese Teile sorgen dafür, dass jede Rückmeldung der Akte im Bild steht:
//
//   MeldungsWeiche   Neue Ansicht: die Meldungen des Rahmens (useMeldung). Alte Ansicht: dieselben hellen Meldungen,
//                    aber per Portal an <body> — dort hängt die Akte in der alten hellen Fläche (backdrop-filter), an der
//                    position:fixed sonst kleben bliebe. useAkteMeldung() ist für beide Ansichten derselbe Aufruf.
//   AkteDialog       Der Office-Dialog (Bausteine) per Portal an <body>: rollt bei langem Inhalt, Esc schließt, Fokus
//                    kehrt zurück. Fehler stehen IM Dialog direkt über den Knöpfen.
//   RueckfrageAnbieter / useRueckfrage   Dieselben Rückfragen wie bisher (Zugang senden, Stichtag, Frist/Dokument
//                    löschen) — im hellen Office-Dialog statt im alten Tailwind-Fenster.
//   Mitlesen         Hülle um die Werkzeuge, die auch das Chefbüro benutzt (Stationen-Editor, Dokumente & Unterschriften).
//                    Ihre Rückmeldungen stehen dort, wo das Werkzeug sie hinschreibt (z. B. ganz oben im Reiter) — die
//                    Hülle liest mit und zeigt jede neue Rückmeldung zusätzlich als Meldung, die immer im Bild ist; bei
//                    einem Fehler rollt sie zum Feld (sonst zur Fehlermeldung des Werkzeugs, z. B. dem Kasten oben mit der
//                    Liste, was fehlt). Am Werkzeug selbst ändert sich nichts (kein Eingriff in seine Wege).
//                    E-607: Steht die Rückmeldung weit weg vom geklickten Knopf („Angaben speichern“ unten, Kasten ganz oben),
//                    steht derselbe Satz zusätzlich direkt unter dem Knopf — die Seite springt nicht mehr weg. Öffnet man eine
//                    Station, bleibt ihr Kopf unter dem Finger (die vorige klappt darüber zu), danach rollt sie ganz ins Bild.
//   StelleMeldung    Bestätigung (.on-gut) bzw. Fehler (.on-fehlertext) direkt am Knopf, der geklickt wurde.
//   rollbereich / haltePlatz   Der Rollbereich des Office und „nichts springt unter dem Finger weg“.
// ═══════════════════════════════════════════════════════════════════════════
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Dialog, ohneBewegung, useMeldung, zeigeFehler } from "./office-neu/bausteine";

export type MeldeArt = "gut" | "fehler";

/** Im Office rollt #root (index.css: html, body, #root mit height 100 % und overflow auto) — nicht das Fenster. */
export function rollbereich(): HTMLElement {
  const r = document.getElementById("root");
  if (r && r.scrollHeight > r.clientHeight + 1 && getComputedStyle(r).overflowY !== "visible") return r;
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}
/** Vor dem Auf- und Zuklappen aufrufen: `el` steht nach dem Neuzeichnen an derselben Stelle im Bild wie vorher — danach `dann`. */
export function haltePlatz(el: HTMLElement, dann?: () => void) {
  const vorher = el.getBoundingClientRect().top;
  window.setTimeout(() => {
    if (el.isConnected) rollbereich().scrollTop += el.getBoundingClientRect().top - vorher;
    dann?.();
  }, 0);
}
const fokusWeg = () => { const a = document.activeElement; return !a || a === document.body; };

/** Ein Haken, der sich beim Erscheinen zeichnet (wie in den Meldungen des Rahmens). */
export function Haken({ groesse = 16 }: { groesse?: number }) {
  return (
    <svg className="r-global-akte-haken" width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

// ── Meldungen: eine Weiche für beide Ansichten ─────────────────────────────────────────────────────────────────
const AkteMeldungCtx = createContext<(text: string, art?: MeldeArt) => void>(() => {});
/** Meldung, die immer im sichtbaren Bild steht — in der neuen UND in der alten Ansicht. */
export const useAkteMeldung = () => useContext(AkteMeldungCtx);

interface EigeneMeldung { id: number; text: string; art: MeldeArt; geht: boolean }

export function MeldungsWeiche({ neu, children }: { neu: boolean; children: ReactNode }) {
  const rahmen = useMeldung();
  const [liste, setListe] = useState<EigeneMeldung[]>([]);
  const naechste = useRef(1);
  const weg = useCallback((id: number) => {
    setListe((l) => l.map((m) => (m.id === id ? { ...m, geht: true } : m)));
    window.setTimeout(() => setListe((l) => l.filter((m) => m.id !== id)), 320);
  }, []);
  const melden = useCallback((text: string, art: MeldeArt = "gut") => {
    if (!text) return;
    if (neu) { rahmen(text, art); return; }
    const id = naechste.current++;
    setListe((l) => [...l.slice(-2), { id, text, art, geht: false }]);
    window.setTimeout(() => weg(id), art === "fehler" ? 7000 : 4200);
  }, [neu, rahmen, weg]);
  return (
    <AkteMeldungCtx.Provider value={melden}>
      {children}
      {!neu && liste.length > 0 && createPortal(
        <div className="on-meldungen r-global-akte-meldungen" role="status" aria-live="polite">
          {liste.map((m) => (
            <div key={m.id} className={`on-meldung${m.art === "fehler" ? " fehler" : ""}${m.geht ? " geht" : ""}`}>
              <span className="on-meldung-zeichen" aria-hidden="true">
                {m.art === "fehler"
                  ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 7v6M12 17h.01" /></svg>
                  : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" /></svg>}
              </span>
              <span>{m.text}</span>
              <button type="button" aria-label="Meldung schließen" onClick={() => weg(m.id)}>×</button>
            </div>
          ))}
        </div>, document.body)}
    </AkteMeldungCtx.Provider>
  );
}

// ── Der Dialog der Akte ────────────────────────────────────────────────────────────────────────────────────────
/**
 * Der Office-Dialog (Bausteine), per Portal an <body> — nie in einer Glasfläche (backdrop-filter macht sie zum Bezug für
 * position:fixed). `consequence` ist der graue Satz, was nach dem Bestätigen passiert; `fehler` steht direkt über den Knöpfen.
 */
export function AkteDialog({ offen, titel, unter, consequence, ja, nein = "Abbrechen", gefaehrlich, busy, sperre, fehler, onConfirm, zu, breit, children }: {
  offen: boolean; titel: string; unter?: ReactNode; consequence?: ReactNode; ja: string; nein?: string; gefaehrlich?: boolean;
  busy?: boolean; sperre?: boolean; fehler?: string; onConfirm: () => void; zu: () => void; breit?: boolean; children?: ReactNode;
}) {
  // E-607: Solange gespeichert wird, bleibt der Dialog offen (Esc, × und daneben klicken warten) — sonst stünde ein Fehler nirgends.
  const zuRef = useRef(zu); zuRef.current = zu;
  const busyRef = useRef(busy); busyRef.current = busy;
  const zuSicher = useCallback(() => { if (!busyRef.current) zuRef.current(); }, []);
  const fehlerRef = useRef<HTMLParagraphElement>(null);
  // Der Knopf war beim Senden gesperrt (der Fokus ging verloren): Er steht danach auf dem Fehlersatz — Tab bleibt im Dialog.
  useEffect(() => {
    if (!offen || busy || !fehler) return;
    const t = window.setTimeout(() => { fehlerRef.current?.scrollIntoView({ block: "nearest" }); if (fokusWeg()) fehlerRef.current?.focus({ preventScroll: true }); }, 40);
    return () => window.clearTimeout(t);
  }, [offen, busy, fehler]);
  if (!offen || typeof document === "undefined") return null;
  return createPortal(
    <Dialog offen titel={titel} unter={unter} zu={zuSicher} breit={breit} label={titel}
            fuss={(
              <>
                <button type="button" className="on-leise-knopf" onClick={zuSicher} disabled={busy}>{nein}</button>
                <button type="button" className={`on-knopf${gefaehrlich ? " r-global-akte-gefahr" : ""}`} onClick={onConfirm} disabled={busy || sperre}>
                  {busy ? "Einen Moment …" : ja}
                </button>
              </>
            )}>
      <div className="r-global-akte-dialog">
        {children}
        {consequence && <p className="r-global-akte-folge"><i className={`on-punkt-farbe ${gefaehrlich ? "warn" : "still"}`} aria-hidden="true" />{consequence}</p>}
        {fehler && <p ref={fehlerRef} className="on-fehlertext r-global-akte-fehler" role="alert" tabIndex={-1}>{fehler}</p>}
      </div>
    </Dialog>,
    document.body,
  );
}

// ── Rückfragen ─────────────────────────────────────────────────────────────────────────────────────────────────
export interface Frage { titel: string; text?: string; folge?: string; ja?: string; nein?: string; gefaehrlich?: boolean }
const RueckfrageCtx = createContext<(f: Frage) => Promise<boolean>>(async () => false);
/** Dieselbe Frage wie useFragen(): `if (!(await fragen({ titel, text }))) return;` — im hellen Office-Dialog. */
export const useRueckfrage = () => useContext(RueckfrageCtx);

export function RueckfrageAnbieter({ children }: { children: ReactNode }) {
  const [offen, setOffen] = useState<(Frage & { antwort: (ja: boolean) => void }) | null>(null);
  const fragen = useCallback((f: Frage) => new Promise<boolean>((antwort) => setOffen({ ...f, antwort })), []);
  const schliessen = (ja: boolean) => { offen?.antwort(ja); setOffen(null); };
  return (
    <RueckfrageCtx.Provider value={fragen}>
      {children}
      <AkteDialog offen={!!offen} titel={offen?.titel ?? ""} unter={offen?.text} consequence={offen?.folge}
                  ja={offen?.ja ?? "Ja, weiter"} nein={offen?.nein ?? "Abbrechen"} gefaehrlich={offen?.gefaehrlich}
                  onConfirm={() => schliessen(true)} zu={() => schliessen(false)} />
    </RueckfrageCtx.Provider>
  );
}

// ── Rückmeldung direkt am Knopf ────────────────────────────────────────────────────────────────────────────────
export interface Stelle { schluessel: string; art: MeldeArt; text: string; n: number }

/**
 * Zeigt die Rückmeldung einer Aktion dort, wo geklickt wurde. Bei einem Fehler rollt die Seite dorthin (zeigeFehler mit dem
 * nächsten Bereich, der [data-stelle] trägt — dann landet der Fokus auf einem Feld mit aria-invalid, falls es eins gibt).
 * Bei Erfolg: Ist der Knopf danach gesperrt oder weg (z. B. „Speichern“ ohne neue Änderung), stünde der Fokus im Nichts —
 * dann nimmt ihn die Bestätigung, und mit Tab geht es an derselben Stelle weiter.
 */
export function StelleMeldung({ stelle, k, nurGut, nurFehler }: {
  stelle: Stelle | null; k: string | ((schluessel: string) => boolean); nurGut?: boolean; nurFehler?: boolean;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const passt = !!stelle && (typeof k === "function" ? k(stelle.schluessel) : stelle.schluessel === k)
    && !(nurGut && stelle.art !== "gut") && !(nurFehler && stelle.art !== "fehler");
  useEffect(() => {
    if (!passt || !stelle) return;
    if (stelle.art === "fehler") {
      zeigeFehler(ref.current?.closest<HTMLElement>("[data-stelle]") ?? ref.current);
      // Gibt es im Block kein rotes Feld, nimmt der Fehlersatz den Fokus (der Knopf war gesperrt — sonst stünde er im Nichts).
      const u = window.setTimeout(() => { if (fokusWeg()) ref.current?.focus({ preventScroll: true }); }, 300);
      return () => window.clearTimeout(u);
    }
    const t = window.setTimeout(() => {
      const a = document.activeElement;
      if (!a || a === document.body) ref.current?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [passt, stelle?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!passt || !stelle) return null;
  return stelle.art === "fehler"
    ? <p ref={ref} className="on-fehlertext r-global-akte-fehler" role="alert" tabIndex={-1}>{stelle.text}</p>
    : <p ref={ref} className="on-gut r-global-akte-gut" role="status" tabIndex={-1}><Haken />{stelle.text}</p>;
}

// ── Mitlesen: Rückmeldungen der geteilten Werkzeuge immer im Bild ──────────────────────────────────────────────
/** Der Text einer Rückmeldung des Werkzeugs — ohne Knopf-Beschriftungen, Listen kurz in Klammern. */
function meldungsText(m: HTMLElement): string {
  const teile: string[] = [];
  m.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) { teile.push(n.textContent ?? ""); return; }
    if (!(n instanceof HTMLElement) || n.tagName === "BUTTON") return;
    if (n.tagName === "UL" || n.tagName === "OL") {
      const punkte = Array.from(n.querySelectorAll("li")).map((li) => (li.textContent ?? "").trim()).filter(Boolean);
      if (punkte.length) teile.push(` (${punkte.join(", ")})`);
      return;
    }
    teile.push(n.textContent ?? "");
  });
  return teile.join("").replace(/\s+/g, " ").trim();
}

/**
 * Hülle um ein geteiltes Werkzeug (GlobalStationen, GlobalFormulare). Liest dessen Rückmeldungen (.gst-meldung) mit und zeigt
 * jede neue zusätzlich als Meldung, die immer im Bild steht. Mit `fangeEntfernen` fragt „Entfernen“ bei Karten und Kreditrahmen
 * im Office-Dialog statt im System-Fenster des Browsers: Der Klick wird angehalten, der Dialog fragt, und erst nach „Entfernen“
 * geht derselbe Klick an das Werkzeug weiter — dessen eigene Rückfrage beantwortet die Hülle für diesen einen Klick mit Ja.
 * Ändert sich das Werkzeug (anderer Knopf), greift die Hülle nicht mehr — dann fragt wieder das Werkzeug selbst. Nichts geht verloren.
 */
export function Mitlesen({ children, fangeEntfernen, className }: { children: ReactNode; fangeEntfernen?: boolean; className?: string }) {
  const melden = useAkteMeldung();
  const meldenRef = useRef(melden);
  meldenRef.current = melden;
  const ref = useRef<HTMLDivElement>(null);
  const [frage, setFrage] = useState<{ knopf: HTMLButtonElement; name: string } | null>(null);
  const durchlassen = useRef(false);
  const letzteAnsage = useRef(0);
  // E-607: der zuletzt geklickte Knopf des Werkzeugs — und die Rückmeldung direkt darunter, wenn die eigene des Werkzeugs weit weg steht.
  const letzterKnopf = useRef<HTMLElement | null>(null);
  const [nah, setNah] = useState<{ ort: HTMLElement; text: string; schlecht: boolean; n: number } | null>(null);
  const nahRef = useRef<HTMLParagraphElement>(null);
  const nahWeg = useRef<() => void>(() => {});
  nahWeg.current = () => { if (nah) { nah.ort.remove(); setNah(null); } };
  useEffect(() => {
    if (!nah) return;
    const t = window.setTimeout(() => {
      nahRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
      if (nah.schlecht || fokusWeg()) nahRef.current?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [nah?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof MutationObserver === "undefined") return;
    /** Eine Rückmeldung des Werkzeugs als Meldung im Bild; ein Fehler rollt zum Feld (Fokus hinein) bzw. zur Meldung selbst —
     *  z. B. „Anzeigen“ ging nicht oder „Formular erzeugen“ sagt, was fehlt (der Kasten steht oben im Bereich). */
    const ansagen = (m: HTMLElement, text: string) => {
      letzteAnsage.current = Date.now();
      const schlecht = m.classList.contains("schlecht");
      // Ein Fehler steht an seiner Stelle und die Seite rollt hin — eine zweite Meldung nur, wenn das Netz weg war.
      if (!schlecht || /keine verbindung/i.test(text)) meldenRef.current(text, schlecht ? "fehler" : "gut");
      const knopf = letzterKnopf.current;
      const ort = knopf?.isConnected && el.contains(knopf) ? knopf.closest<HTMLElement>(".gst-karte") : null;
      if (knopf && ort && !ort.contains(m)) {
        nahWeg.current();
        const stelle = document.createElement("span");
        stelle.className = "r-global-akte-nah";
        knopf.insertAdjacentElement("afterend", stelle);
        setNah({ ort: stelle, text, schlecht, n: Date.now() });
        return;
      }
      if (!schlecht) return;
      m.tabIndex = -1;
      // Nur die Meldung im Fuß einer Station gehört zu deren Feldern (Karten, Kreditrahmen, Uploads haben eigene Meldungen).
      const feld = m.closest(".gst-fuss") ? m.closest(".gst-karte")?.querySelector<HTMLElement>("[aria-invalid='true']") : null;
      zeigeFehler(feld ? (feld.closest<HTMLElement>(".gst-feld") ?? feld) : m);
    };
    const gesehen = new WeakMap<Element, string>();
    const alle = () => Array.from(el.querySelectorAll<HTMLElement>(".gst-meldung"));
    for (const m of alle()) gesehen.set(m, meldungsText(m));
    let uhr = 0;
    const pruefen = () => {
      for (const m of alle()) {
        const text = meldungsText(m);
        if (gesehen.get(m) === text) continue;
        gesehen.set(m, text);
        if (!text) continue;
        ansagen(m, text);
      }
    };
    const beobachter = new MutationObserver(() => { window.clearTimeout(uhr); uhr = window.setTimeout(pruefen, 40); });
    beobachter.observe(el, { childList: true, subtree: true, characterData: true });
    // „Speichern“ einer Station mit DEMSELBEN Fehler wie eben (die Karte prüft vorab, ohne Server): Am Bild ändert sich
    // nichts, also meldet der Beobachter nichts. Dann sagt die Hülle den Fehler noch einmal an — kein Klick ohne Antwort.
    // (Geht der Klick an den Server, leert die Karte ihre Meldung sofort; die Antwort kommt dann über den Beobachter.)
    const klick = (e: MouseEvent) => {
      const knopf = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-fiaon="station-speichern"]');
      const karte = knopf?.closest<HTMLElement>(".gst-karte");
      if (!knopf || !karte || !el.contains(knopf)) return;
      const ab = Date.now();
      window.setTimeout(() => {
        if (letzteAnsage.current >= ab || !karte.isConnected) return;
        const m = karte.querySelector<HTMLElement>(".gst-fuss .gst-meldung.schlecht");
        const text = m ? meldungsText(m) : "";
        if (m && text) ansagen(m, text);
      }, 320);
    };
    // Vor dem Werkzeug (capture): Knopf merken; „Schließen“ am Kasten gibt den Fokus an diesen Knopf zurück; eine Station, die sich
    // öffnet, bleibt mit ihrem Kopf unter dem Finger und rollt dann ganz ins Bild.
    const vorher = (e: MouseEvent) => {
      const ziel = e.target as HTMLElement | null;
      const kopf = ziel?.closest?.<HTMLElement>("button.gst-karte-kopf");
      if (kopf && el.contains(kopf)) {
        haltePlatz(kopf, () => { if (kopf.getAttribute("aria-expanded") === "true") kopf.closest(".gst-karte")?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }); });
        return;
      }
      const knopf = ziel?.closest?.<HTMLElement>("button");
      if (!knopf || !el.contains(knopf) || knopf.closest(".r-global-akte-nah")) return;
      nahWeg.current();
      if (knopf.closest(".gst-meldung")) { const zurueck = letzterKnopf.current; window.setTimeout(() => { if (zurueck?.isConnected && fokusWeg()) zurueck.focus({ preventScroll: true }); }, 40); return; }
      letzterKnopf.current = knopf;
    };
    el.addEventListener("click", klick);
    el.addEventListener("click", vorher, true);
    return () => { beobachter.disconnect(); window.clearTimeout(uhr); el.removeEventListener("click", klick); el.removeEventListener("click", vorher, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = ref.current;
    if (!fangeEntfernen || !el) return;
    const fangen = (e: MouseEvent) => {
      if (durchlassen.current) return;
      const knopf = (e.target as HTMLElement | null)?.closest?.("button");
      if (!knopf || !el.contains(knopf) || !knopf.closest(".gst-kapital-liste .gst-mini")) return;
      if ((knopf.textContent ?? "").trim() !== "Entfernen") return;
      e.preventDefault();
      e.stopPropagation();
      setFrage({ knopf: knopf as HTMLButtonElement, name: (knopf.closest("li")?.querySelector("b")?.textContent ?? "").trim() });
    };
    el.addEventListener("click", fangen, true);
    return () => el.removeEventListener("click", fangen, true);
  }, [fangeEntfernen]);

  const entfernenBestaetigt = () => {
    const f = frage;
    setFrage(null);
    if (!f) return;
    if (!f.knopf.isConnected) { meldenRef.current("Die Liste hat sich inzwischen geändert. Bitte noch einmal auf „Entfernen“ klicken.", "fehler"); return; }
    const vorher = window.confirm;
    durchlassen.current = true;
    window.confirm = () => true;
    try { f.knopf.click(); } finally { window.confirm = vorher; durchlassen.current = false; }
  };

  return (
    <div ref={ref} className={`r-global-akte-werkzeug${className ? ` ${className}` : ""}`}>
      {children}
      {nah && createPortal(<p ref={nahRef} className={nah.schlecht ? "on-fehlertext r-global-akte-fehler" : "on-gut r-global-akte-gut"} role={nah.schlecht ? "alert" : "status"} tabIndex={-1}>{!nah.schlecht && <Haken />}{nah.text}</p>, nah.ort)}
      <AkteDialog offen={!!frage} gefaehrlich titel="Eintrag entfernen?"
                  unter={frage?.name ? `„${frage.name}“ verschwindet aus der Akte — auch beim Kunden.` : "Der Eintrag verschwindet aus der Akte — auch beim Kunden."}
                  ja="Entfernen" onConfirm={entfernenBestaetigt} zu={() => setFrage(null)} />
    </div>
  );
}
