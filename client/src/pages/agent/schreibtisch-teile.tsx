// ═══════════════════════════════════════════════════════════════════════════
// TEILE DES SCHREIBTISCHS (E-567, 09.12.2026) — für /agent/start in der alten Ansicht und „Heute dran“
//
// Der Schreibtisch steht immer im ALTEN Rahmen (Konten ohne FIAON-Global-Rolle und „Alte Ansicht“). Dort wirkt
// useMeldung() nicht — der neue Rahmen fehlt. Darum hier eine eigene Meldung, die genauso aussieht und immer im
// Bild steht (unten am Rechner, oben am Handy, über dem Termin-Band). Im neuen Rahmen nimmt sie dessen Meldung.
//
// Dazu der Arbeitsplatz (B): Liste links, Einzelheiten rechts mit allen Knöpfen. Am Handy: Liste → Einzelheiten
// mit „Zurück“. Pfeiltasten wandern durch die Liste, Esc schließt die Einzelheiten am Handy.
// Aussehen: client/src/styles/office-raum-schreibtisch.css (.r-schreibtisch-…).
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as TastenEreignis, type MutableRefObject, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useMeldung, istHandy, ohneBewegung, Zahl } from "./office-neu/bausteine";

// ── Die Meldung, die immer im Bild steht ─────────────────────────────────────
export type StMeldungArt = "gut" | "fehler";
interface StMeldung { id: number; text: string; art: StMeldungArt; geht: boolean }

/** melden("Gespeichert.") / melden("Ging nicht.", "fehler") — im alten Rahmen eine eigene Meldung, im neuen die des Rahmens. */
export function useStMeldung(neuerRahmen: boolean) {
  const rahmenMelden = useMeldung();
  const [liste, setListe] = useState<StMeldung[]>([]);
  const naechste = useRef(1);
  const schliessen = useCallback((id: number) => {
    setListe((l) => l.map((m) => (m.id === id ? { ...m, geht: true } : m)));
    window.setTimeout(() => setListe((l) => l.filter((m) => m.id !== id)), ohneBewegung() ? 0 : 320);
  }, []);
  const melden = useCallback((text: string, art: StMeldungArt = "gut") => {
    if (neuerRahmen) { rahmenMelden(text, art); return; }
    const id = naechste.current++;
    // Klappt etwas, ist die alte Fehlermeldung überholt. Am Handy steht immer nur die neueste — sonst läge die zweite über „Zurück“.
    setListe((l) => [...(istHandy() ? [] : l.filter((m) => art === "fehler" || m.art !== "fehler").slice(-2)), { id, text, art, geht: false }]);
    window.setTimeout(() => schliessen(id), art === "fehler" ? 7000 : 4200);
  }, [neuerRahmen, rahmenMelden, schliessen]);
  // Im body (Portal): Die helle Fläche des alten Rahmens hat einen Weichzeichner — „fixed“ hinge sonst an ihr statt am Fenster.
  const meldungen = neuerRahmen || typeof document === "undefined" ? null : createPortal(
    <div className="on-meldungen r-schreibtisch-meldungen" role="status" aria-live="polite">
      {liste.map((m) => (
        <div key={m.id} className={`on-meldung${m.art === "fehler" ? " fehler" : ""}${m.geht ? " geht" : ""}`}>
          <span className="on-meldung-zeichen" aria-hidden="true">
            {m.art === "fehler"
              ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 7v6M12 17h.01" /></svg>
              : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" /></svg>}
          </span>
          <span>{m.text}</span>
          <button type="button" aria-label="Meldung schließen" title="Meldung schließen" onClick={() => schliessen(m.id)}>×</button>
        </div>
      ))}
    </div>,
    document.body,
  );
  return { melden, meldungen };
}

// ── Der Arbeitsplatz (B) ─────────────────────────────────────────────────────
export interface StAuswahl {
  gewaehlt: string | null;
  akteOffen: boolean;
  waehlen: (id: string) => void;
  zurueck: () => void;
  tasten: (e: TastenEreignis) => void;
  flaecheRef: RefObject<HTMLDivElement>;
  titelRef: RefObject<HTMLHeadingElement>;
  zeilenId: (id: string) => string;
}

const sanft = (): ScrollBehavior => (ohneBewegung() ? "auto" : "smooth");

/**
 * Wer ist gewählt? Die erste Zeile, bis man eine andere antippt. Verschwindet die gewählte Zeile (erledigt, neu
 * geladen), übernimmt die an derselben Stelle — der Fluss reißt nicht ab. Am Handy öffnet das Antippen die
 * Einzelheiten (oben im Bild); „Zurück“ führt zur Zeile zurück.
 */
export function useStAuswahl(praefix: string, ids: string[], { aktiv = true, melden, still }: {
  /** Ist die Liste gerade zu sehen? Nur dann gibt es Meldungen und einen neuen Fokus. */
  aktiv?: boolean;
  /** Sagt Bescheid, wenn die gewählte Zeile beim Neuladen verschwindet — sonst stünde still ein anderer Kunde da. */
  melden?: (text: string, art?: StMeldungArt) => void;
  /** Steht hier `true`, hat man die Gruppe selbst zugeklappt — dann ohne Meldung. */
  still?: MutableRefObject<boolean>;
} = {}): StAuswahl {
  const selbst = useRef(false); // hat man selbst gewählt (geklickt oder Pfeiltasten)?
  const [gewaehlt, setGewaehlt] = useState<string | null>(ids[0] ?? null);
  const [akteOffen, setAkteOffen] = useState(false);
  const flaecheRef = useRef<HTMLDivElement>(null);
  const titelRef = useRef<HTMLHeadingElement>(null);
  const vorige = useRef<string[]>(ids);
  const schluessel = ids.join("|");
  const zeilenId = useCallback((id: string) => `st-${praefix}-${id.replace(/[^\w-]/g, "_")}`, [praefix]);
  useEffect(() => {
    if (!ids.length) { setGewaehlt(null); setAkteOffen(false); vorige.current = ids; return; }
    if (!gewaehlt || !ids.includes(gewaehlt)) {
      const alt = gewaehlt ? vorige.current.indexOf(gewaehlt) : -1;
      const neu = ids[Math.max(0, Math.min(alt, ids.length - 1))];
      setGewaehlt(neu);
      const zugeklappt = !!still?.current;
      if (gewaehlt && alt >= 0 && aktiv && !zugeklappt) {
        // E-567: VORHER wechselten die Einzelheiten beim Neuladen (alle 2 Minuten) still auf den nächsten Kunden — wer dann
        // „Anrufen“ tippte, rief den falschen an. NACHHER geht am Handy die Liste auf, und eine Meldung sagt, was war.
        melden?.("Der Eintrag ist erledigt oder nicht mehr in der Liste – die nächste Zeile ist gewählt.");
        const warOffen = akteOffen;
        if (warOffen) setAkteOffen(false);
        window.requestAnimationFrame(() => {
          const el = document.getElementById(zeilenId(neu));
          const ohneFokus = !document.activeElement || document.activeElement === document.body;
          if (warOffen) el?.scrollIntoView({ block: "center" });
          if (warOffen || (selbst.current && ohneFokus)) el?.focus({ preventScroll: true });
        });
      }
    }
    if (still) still.current = false;
    vorige.current = ids;
  }, [schluessel]); // eslint-disable-line react-hooks/exhaustive-deps
  const waehlen = useCallback((id: string) => {
    selbst.current = true;
    setGewaehlt(id);
    if (!istHandy()) return;
    setAkteOffen(true);
    // Die Einzelheiten ersetzen am Handy die Liste — oben anfangen, Fokus auf den Namen (Vorleser sagen, was offen ist).
    window.requestAnimationFrame(() => {
      flaecheRef.current?.scrollIntoView({ block: "start", behavior: sanft() });
      titelRef.current?.focus({ preventScroll: true });
    });
  }, []);
  const zurueck = useCallback(() => {
    setAkteOffen(false);
    window.requestAnimationFrame(() => {
      const el = gewaehlt ? document.getElementById(zeilenId(gewaehlt)) : null;
      el?.scrollIntoView({ block: "center", behavior: "auto" });
      el?.focus({ preventScroll: true });
    });
  }, [gewaehlt, zeilenId]);
  const tasten = useCallback((e: TastenEreignis) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key) || !ids.length) return;
    if (!(e.target as HTMLElement)?.classList?.contains("r-schreibtisch-waehlen")) return;
    e.preventDefault();
    selbst.current = true;
    // Von der Zeile aus, die den Fokus hat (mit Tab kommt man auf eine andere als die gewählte).
    const mitFokus = ids.findIndex((id) => zeilenId(id) === (e.target as HTMLElement).id);
    const i = mitFokus >= 0 ? mitFokus : Math.max(0, gewaehlt ? ids.indexOf(gewaehlt) : 0);
    const n = e.key === "Home" ? 0 : e.key === "End" ? ids.length - 1 : Math.max(0, Math.min(ids.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
    setGewaehlt(ids[n]);
    const el = document.getElementById(zeilenId(ids[n]));
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest", behavior: sanft() });
  }, [ids, gewaehlt, zeilenId]);
  return { gewaehlt, akteOffen, waehlen, zurueck, tasten, flaecheRef, titelRef, zeilenId };
}

/** Liste links, Einzelheiten rechts (Baustein .on-arbeitsplatz). Am Handy zeigt die Klasse „akte-offen“ die Einzelheiten. */
export function StFlaeche({ auswahl, label, liste, akte }: { auswahl: StAuswahl; label: string; liste: ReactNode; akte: ReactNode }) {
  return (
    <div ref={auswahl.flaecheRef} className={`on-arbeitsplatz r-schreibtisch-flaeche${auswahl.akteOffen ? " akte-offen" : ""}`}>
      <div className="on-arbeitsplatz-liste r-schreibtisch-liste" onKeyDown={auswahl.tasten}>{liste}</div>
      <section className="on-arbeitsplatz-akte r-schreibtisch-akte" aria-label={`${label}: Einzelheiten`} aria-live="polite"
               onKeyDown={(e) => { if (e.key === "Escape" && auswahl.akteOffen) { e.preventDefault(); auswahl.zurueck(); } }}>
        {akte}
      </section>
    </div>
  );
}

/** Kopf einer Liste: Name, ein Satz, rechts die dünne Zahl. */
export function StListenKopf({ titel, hinweis, zahl, children }: { titel: ReactNode; hinweis?: ReactNode; zahl?: number | string | null; children?: ReactNode }) {
  return (
    <header className="r-schreibtisch-liste-kopf">
      <div className="r-schreibtisch-liste-kopf-text"><h2>{titel}</h2>{hinweis && <p>{hinweis}</p>}</div>
      {zahl != null && <span className="r-schreibtisch-liste-zahl">{typeof zahl === "number" ? <Zahl n={zahl} /> : zahl}</span>}
      {children}
    </header>
  );
}

/**
 * Eine Zeile der Liste. Der Wähl-Knopf deckt die ganze Zeile ab; ein Knopf rechts (z. B. „Anrufen“) liegt darüber.
 * `punkt` = Farbe des kleinen Status-Punkts (rot | warn | gruen | blau | still).
 */
export function StZeile({ auswahl, id, i, marke, markeKlein, titel, text, punkt, tun, leise }: {
  auswahl: StAuswahl; id: string; i: number; marke: ReactNode; markeKlein?: ReactNode; titel: ReactNode; text?: ReactNode;
  punkt?: string; tun?: ReactNode; leise?: boolean;
}) {
  const an = auswahl.gewaehlt === id;
  return (
    <div className={`r-schreibtisch-zeile${an ? " an" : ""}${leise ? " leise" : ""}${tun ? " mit-tun" : ""}`} style={{ ["--i" as any]: Math.min(i, 14) }}>
      <button type="button" id={auswahl.zeilenId(id)} className="r-schreibtisch-waehlen" aria-current={an ? "true" : undefined} onClick={() => auswahl.waehlen(id)}>
        <span className="r-schreibtisch-marke">
          {punkt && <i className={`on-punkt-farbe ${punkt}`} aria-hidden="true" />}
          <b>{marke}</b>
          {markeKlein && <small>{markeKlein}</small>}
        </span>
        <span className="r-schreibtisch-zeile-text">
          <b>{titel}</b>
          {text && <small>{text}</small>}
        </span>
      </button>
      {tun && <span className="r-schreibtisch-zeile-tun">{tun}</span>}
    </div>
  );
}

/** Kleine Gruppen-Überschrift innerhalb einer Liste. */
export function StGruppe({ titel, text, id }: { titel: ReactNode; text?: ReactNode; id?: string }) {
  return (
    <div className="r-schreibtisch-gruppe" id={id}>
      <b>{titel}</b>
      {text && <small>{text}</small>}
    </div>
  );
}

/** Die Einzelheiten rechts — überall gleich gebaut: Auge, große Zeit, Name, Satz, Marken, Notiz, Knöpfe, Tipp. */
export function StAkte({ auswahl, zurueckText, auge, zeit, zeitKlein, titel, text, chips, notiz, knoepfe, tipp, children }: {
  auswahl: StAuswahl; zurueckText: string; auge: ReactNode; zeit?: ReactNode; zeitKlein?: ReactNode; titel: ReactNode; text?: ReactNode;
  chips?: ReactNode; notiz?: string | null; knoepfe?: ReactNode; tipp?: ReactNode; children?: ReactNode;
}) {
  return (
    <div className="r-schreibtisch-akte-innen">
      <button type="button" className="r-schreibtisch-zurueck" onClick={auswahl.zurueck} aria-label={`Zurück zur Liste ${zurueckText}`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        {zurueckText}
      </button>
      <span className="r-schreibtisch-akte-auge">{auge}</span>
      {zeit != null && <div className={`r-schreibtisch-akte-zeit${typeof zeit === "string" && !/^\d/.test(zeit) ? " wort" : ""}`}>{zeit}{zeitKlein && <small>{zeitKlein}</small>}</div>}
      <h2 ref={auswahl.titelRef} tabIndex={-1} className="r-schreibtisch-akte-titel">{titel}</h2>
      {text && <p className="r-schreibtisch-akte-text">{text}</p>}
      {chips && <div className="r-schreibtisch-chips">{chips}</div>}
      {notiz && (
        <div className="r-schreibtisch-notiz">
          <span>Notiz</span>
          <p>{notiz}</p>
        </div>
      )}
      {children}
      {knoepfe && <div className="r-schreibtisch-knoepfe">{knoepfe}</div>}
      {tipp && <p className="r-schreibtisch-tipp"><i className="on-punkt-farbe blau" aria-hidden="true" />{tipp}</p>}
    </div>
  );
}

/** Graue Platzhalter, solange die Liste lädt (kein „leer“, das gleich wieder verschwindet). */
export function StSkelett({ zeilen = 3, label }: { zeilen?: number; label: string }) {
  return (
    <div className="on-karte r-schreibtisch-skelett-karte" aria-busy="true" aria-label={label}>
      <div className="on-skelett r-schreibtisch-skelett kopf" />
      {Array.from({ length: zeilen }, (_, i) => <div key={i} className="on-skelett r-schreibtisch-skelett" style={{ ["--i" as any]: i }} />)}
    </div>
  );
}

/** Pfeil nach rechts (für „… öffnen ›“). */
export function StPfeil() {
  return <svg className="r-schreibtisch-pfeil" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>;
}

/** Haken (zeichnet sich, ohne Bewegung sofort fertig). */
export function StHaken() {
  return <svg className="r-schreibtisch-haken" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}
