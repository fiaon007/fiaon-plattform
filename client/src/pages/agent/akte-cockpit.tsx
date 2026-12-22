// ═══════════════════════════════════════════════════════════════════════════
// DIE PRIVAT-AKTE ALS „COCKPIT“ (E-607 Variante B, 21.12.2026)
//
// Entscheidung 19.12.2026: Variante B. Oben steht, wer es ist und wo der Fall steht, daneben die Wege zum Kunden (Anrufen, WhatsApp,
// E-Mail …). Darunter EINE dunkle Kachel „Als Nächstes“ mit dem einen nächsten Schritt, vier dünne Zahlen und fünf Reiter:
//   Überblick · Antrag & Daten · Geld · Gespräche & Mails · Dokumente
//
// VORHER acht Reiter (Überblick · Sein Antrag · Zahlungen & Raten · Gespräche · E-Mails · Dokumente · Aktivität · Daten).
// NACHHER fünf — jede Funktion ist noch da, sie steht nur im passenden Reiter. Alte Adressen (?reiter=mails, daten, zahlungen,
// aktivitaet) führen weiter an die richtige Stelle (RUECKWEG unten).
//
// DER SCHALTER: Das Cockpit gibt es NUR im neuen Office-Rahmen (Vorfahre mit der Klasse „on“). Das Chefbüro (ZentraleAkte) und die alte
// Ansicht bekommen aus pipeline.tsx weiter die bisherige Akte — ein eigener Zweig im Aufbau, keine umgebogenen Klassen.
//
// Diese Datei enthält nur Aufbau und Reiter-Adresse. Alle Daten, Server-Aufrufe und Handler bleiben in pipeline.tsx.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MutableRefObject, type ReactNode, type RefObject } from "react";
import { letztesGespraech, naechsterRueckruf, type AkteKopf as AkteKopfDaten } from "@shared/fiaon-angebotsliste";
import { ohneBewegung } from "./office-neu/bausteine";
import "@/styles/office-raum-kundenakte-cockpit.css";

// ── Der Schalter ─────────────────────────────────────────────────────────────
/** Die Wurzel des neuen Office-Rahmens (OfficeNeuRahmen). Nur darin gibt es das Cockpit. */
const RAHMEN = ".on";

/**
 * Steht die Akte im neuen Rahmen? Als Fläche in der Seite (`alsSeite`) wird zuerst geraten (kein Flackern, keine doppelten Abrufe),
 * danach genau geprüft. Eine Lade hängt am body und gilt erst als „neu“, wenn der Raum sie in den Rahmen stellt.
 */
export function useCockpit(wurzel: RefObject<HTMLElement | null>, alsSeite: boolean): boolean {
  const [an, setAn] = useState(() => alsSeite && typeof document !== "undefined" && !!document.querySelector(RAHMEN));
  useLayoutEffect(() => { if (wurzel.current) setAn(!!wurzel.current.closest(RAHMEN)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return an;
}

// ── Die Reiter ───────────────────────────────────────────────────────────────
export const COCKPIT_REITER: { key: string; label: string; kurz: string; hilfe: string }[] = [
  { key: "ueberblick", label: "Überblick", kurz: "Überblick", hilfe: "Das Wichtigste für das Gespräch und das Ergebnis danach" },
  { key: "antrag", label: "Antrag & Daten", kurz: "Antrag", hilfe: "Stammdaten, sein Antrag, Konto und Karte, Portal, Kündigung" },
  { key: "geld", label: "Geld", kurz: "Geld", hilfe: "Verwendungszweck, Buchungen und Raten" },
  { key: "gespraeche", label: "Gespräche & Mails", kurz: "Gespräche", hilfe: "Verlauf, Anrufe, E-Mails, WhatsApp und alles, was passiert ist" },
  { key: "dokumente", label: "Dokumente", kurz: "Dokumente", hilfe: "Ausweis, Kontoauszug, Bonitätsauskunft und Auswertungen" },
];

/** Alte Reiter und Sprungziele → neuer Reiter + Stelle darin (Adressen von früher und Sprünge aus den Karten). */
const RUECKWEG: Record<string, [string, string | null]> = {
  daten: ["antrag", "daten"], konto: ["antrag", "konto"],
  zahlungen: ["geld", null], mails: ["gespraeche", "mails"], aktivitaet: ["gespraeche", "aktivitaet"], whatsapp: ["gespraeche", "whatsapp"],
};

const adresseReiter = (): string | null => {
  try { return new URLSearchParams(window.location.search).get("reiter"); } catch { return null; }
};
let offeneAkten = 0;

export interface AkteReiterStand {
  reiter: string;
  /** Welche Reiter schon offen waren — sie bleiben gebaut (nur versteckt), damit Getipptes nicht verloren geht. */
  besucht: ReadonlySet<string>;
  /** Wechselt den Reiter (alte Namen gehen auch) und springt auf Wunsch an eine Stelle darin. */
  gehe: (key: string) => void;
}

/**
 * Der offene Reiter — in der Adresse als ?reiter=… (Überblick = ohne). Ein Klick legt einen Schritt im Browser-Verlauf an: „Zurück“ führt
 * zum vorigen Reiter. Schreibt die umgebende Seite die Adresse selbst (`onReiter`, Chefbüro), bleibt es dabei.
 */
export function useAkteReiter({ an, personId, start, zusatz, onReiter }: {
  an: boolean; personId: number; start?: string; zusatz: string[]; onReiter?: (key: string) => void;
}): AkteReiterStand {
  const deuten = (roh: string | null | undefined): [string, string | null] => {
    if (roh && RUECKWEG[roh]) return RUECKWEG[roh];
    if (roh && (COCKPIT_REITER.some((t) => t.key === roh) || zusatz.includes(roh))) return [roh, null];
    return ["ueberblick", null];
  };
  const erster = useRef<[string, string | null] | null>(null);
  if (!erster.current) erster.current = deuten(start ?? (typeof window !== "undefined" ? adresseReiter() : null));
  const [reiter, setReiter] = useState(erster.current[0]);
  const [besucht, setBesucht] = useState<ReadonlySet<string>>(() => new Set([erster.current![0]]));
  const [sprung, setSprung] = useState<{ teil: string; n: number } | null>(() => (erster.current![1] ? { teil: erster.current![1]!, n: 1 } : null));

  const zeigen = (key: string, teil: string | null) => {
    setReiter(key);
    setBesucht((b) => (b.has(key) ? b : new Set(b).add(key)));
    if (teil) setSprung((s) => ({ teil, n: (s?.n ?? 0) + 1 }));
  };
  const gehe = (roh: string) => {
    const [key, teil] = deuten(roh);
    zeigen(key, teil);
    if (onReiter) { onReiter(key); return; }
    if (key === reiter) return;
    try {
      const u = new URL(window.location.href);
      if (key === "ueberblick") u.searchParams.delete("reiter"); else u.searchParams.set("reiter", key);
      window.history.pushState(null, "", `${u.pathname}${u.search}${u.hash}`);
    } catch { /* ohne Adresse geht es auch */ }
  };

  // Browser „Zurück“/„Vor“: der Reiter folgt der Adresse (nur wenn es noch um denselben Menschen geht).
  useEffect(() => {
    if (!an || onReiter) return;
    const h = () => {
      const p = new URLSearchParams(window.location.search);
      if (p.get("person") && Number(p.get("person")) !== Number(personId)) return;
      const [key, teil] = deuten(p.get("reiter"));
      zeigen(key, teil);
    };
    window.addEventListener("popstate", h);
    return () => window.removeEventListener("popstate", h);
  }, [an, personId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sprung an eine Stelle im Reiter — erst, wenn sie gebaut ist.
  useEffect(() => {
    if (!an || !sprung) return;
    const t = window.setTimeout(() => zurStelle(sprung.teil), 90);
    return () => window.clearTimeout(t);
  }, [an, sprung?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  // Akte zu → der Reiter verschwindet aus der Adresse (sonst ginge die nächste Akte mit dem alten Reiter auf).
  useEffect(() => {
    if (!an || onReiter) return;
    offeneAkten++;
    return () => {
      offeneAkten--;
      window.setTimeout(() => {
        if (offeneAkten > 0) return;
        const u = new URL(window.location.href);
        if (!u.searchParams.get("reiter") || u.searchParams.get("person")) return;
        u.searchParams.delete("reiter");
        window.history.replaceState(null, "", `${u.pathname}${u.search}${u.hash}`);
      }, 0);
    };
  }, [an]); // eslint-disable-line react-hooks/exhaustive-deps

  return { reiter, besucht, gehe };
}

/** Rollt eine Stelle der Akte (data-teil) an den Anfang des Bildes. */
export function zurStelle(teil: string) {
  const el = Array.from(document.querySelectorAll<HTMLElement>(`.r-kundenakte-ck [data-teil="${teil}"]`)).find((x) => x.offsetParent !== null);
  el?.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" });
}

// ── Angebot · Rückruf · letztes Gespräch (E-579) aus dem, was die Akte schon geladen hat ───────────────────────────────
const berlinTag = (iso: string): string | null => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
};
const berlinZeit = (iso: string): string => new Date(iso).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });

export function kopfAusAkte({ paket, weitere, rueckrufAm, wiedervorlage, termin, verlauf }: {
  paket: { ref: string; bezeichnung: string; zahlungText: string; bezahlt: boolean; gemeldet: boolean } | null; weitere: number;
  rueckrufAm: string | null; wiedervorlage: string | null; termin: string | null;
  /** null = lädt noch (dann behauptet die Karte nicht „noch kein Gespräch“). */
  verlauf: { am: string; ergebnis: string; wer: string | null; notiz: string | null }[] | null;
}): AkteKopfDaten {
  const heute = berlinTag(new Date().toISOString())!;
  const kandidaten = [
    ...(rueckrufAm && berlinTag(rueckrufAm) ? [{ tag: berlinTag(rueckrufAm)!, zeit: berlinZeit(rueckrufAm), wer: null, quelle: "karte" as const }] : []),
    ...(wiedervorlage ? [{ tag: String(wiedervorlage).slice(0, 10), zeit: null, wer: null, quelle: "wiedervorlage" as const }] : []),
  ];
  return {
    angebot: paket ? {
      id: 0, ref: paket.ref, art: "paket", status: paket.bezahlt ? "angenommen" : "offen", gruppe: paket.bezahlt ? "angenommen" : "offen",
      gueltigBis: null, angenommenAm: null, auftragRef: null, frist: null,
      zeile: [paket.bezeichnung, paket.zahlungText].filter(Boolean).join(" · "), ton: paket.bezahlt ? "gut" : paket.gemeldet ? "warn" : "still",
      link: null, linkText: null,
    } : null,
    weitereAngebote: weitere,
    rueckruf: naechsterRueckruf(kandidaten, heute),
    termin: termin ? { zeile: `Termin ${termin}`, ton: "warn" } : null,
    gespraech: verlauf ? letztesGespraech(verlauf.map((v) => ({ ...v, quelle: "karte" as const })), heute, berlinTag) : null,
    luecken: [],
  };
}

/**
 * Die drei Kacheln im Überblick: Angebot · Nächster Rückruf · Letztes Gespräch — dieselben Daten und Worte wie die Karte im Raum Firmen
 * (components/agent/AkteKopf.tsx). Eigenes Markup, weil deren Klassen (.ak-text, .ak-zeile) schon der ARAS-Karte dieser Akte gehören und
 * ihr Aussehen sonst auch im Chefbüro verstellen würden.
 */
export function KopfKacheln({ kopf }: { kopf: AkteKopfDaten }) {
  const zeile = (z: { zeile: string; ton: string }) => <span className="r-kundenakte-ck-kachel-zeile"><i className={`on-punkt-farbe ${z.ton === "gut" ? "gruen" : z.ton}`} aria-hidden="true" />{z.zeile}</span>;
  const a = kopf.angebot;
  return (
    <section className="r-kundenakte-ck-kacheln" aria-label="Auf einen Blick" data-fiaon="akte-kopf">
      <div><span className="auge">Angebot</span>
        {a ? <>{zeile(a)}<small>{a.ref}{kopf.weitereAngebote > 0 ? ` · +${kopf.weitereAngebote} weitere${kopf.weitereAngebote === 1 ? "s" : ""}` : ""}</small></> : <small>Noch kein Angebot</small>}
      </div>
      <div><span className="auge">Nächster Rückruf</span>
        {kopf.rueckruf ? zeile(kopf.rueckruf) : <small>Kein Rückruf vereinbart</small>}
        {kopf.termin && zeile(kopf.termin)}
      </div>
      <div><span className="auge">Letztes Gespräch</span>
        {kopf.gespraech ? <>{zeile({ zeile: kopf.gespraech.zeile, ton: "still" })}{kopf.gespraech.notiz && <q>{kopf.gespraech.notiz}</q>}</> : <small>Noch kein Gespräch eingetragen</small>}
      </div>
    </section>
  );
}

// ── Aufbau ───────────────────────────────────────────────────────────────────
export interface CockpitZahl {
  key: string; auge: string; wert: ReactNode; satz?: ReactNode; punkt?: "rot" | "warn" | "gruen" | "blau" | "still" | null;
  /** Antippen öffnet etwas — was, sagt `hilfe` (Tooltip und Vorlesetext). */
  onKlick?: () => void; hilfe?: string;
}

/** Eine dünne Zahl. */
function Kennzahl({ z, i }: { z: CockpitZahl; i: number }) {
  const inhalt = (
    <>
      <span className="auge">{z.auge}</span>
      <b>{z.wert}</b>
      {z.satz != null && <small>{z.punkt && <i className={`on-punkt-farbe ${z.punkt}`} aria-hidden="true" />}<span>{z.satz}</span></small>}
    </>
  );
  const stil = { ["--i" as string]: i } as React.CSSProperties;
  return z.onKlick
    ? <button type="button" className="r-kundenakte-ck-zahl" data-zahl={z.key} style={stil} onClick={z.onKlick} title={z.hilfe}>{inhalt}<span className="on-nur-leser"> – {z.hilfe}</span></button>
    : <div className="r-kundenakte-ck-zahl" data-zahl={z.key} style={stil} title={z.hilfe}>{inhalt}</div>;
}

export function AkteCockpit(p: {
  wurzelRef: MutableRefObject<HTMLDivElement | null>;
  /** Vorgangsnummer (FIAON-…) — am Handy steht sie ohne das Wort „Privatkunde“ da. */
  nummer: string | null; name: string; satz: ReactNode; marken: ReactNode;
  /** Die Wege zum Kunden oben rechts (Anrufen, WhatsApp, E-Mail …). */
  wege: ReactNode; schliessen?: ReactNode;
  /** „Nicht mehr kontaktieren“ (E-580): ohne Sperre ein leiser Weg oben rechts, mit Sperre groß zwischen Name und Anruf-Knopf. */
  sperre: ReactNode;
  /** Direkt unter dem Kopf: Leitung, PIN prüfen, Hinweise, Gesprächs-Modus — in jedem Reiter sichtbar. */
  leiste: ReactNode; hinweise: ReactNode;
  lage: { punkt: string; titel: ReactNode; satz: ReactNode; neben?: ReactNode; knoepfe: ReactNode };
  zahlen: CockpitZahl[];
  /** Was gerade aufgeklappt ist (Termin buchen, Nachricht, Paket, Leitfaden …) — unabhängig vom Reiter. */
  arbeit: ReactNode;
  stand: AkteReiterStand; zusatz: { key: string; label: string }[];
  marke: Record<string, ReactNode>;
  tabsRef: MutableRefObject<HTMLDivElement | null>;
  felder: Record<string, ReactNode>;
}) {
  const { reiter, besucht, gehe } = p.stand;
  const alle = [...COCKPIT_REITER, ...p.zusatz.map((z) => ({ key: z.key, label: z.label, kurz: z.label, hilfe: z.label }))];
  const tasten = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const i = Math.max(0, alle.findIndex((t) => t.key === reiter));
    const n = e.key === "Home" ? 0 : e.key === "End" ? alle.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + alle.length) % alle.length;
    gehe(alle[n].key);
    window.requestAnimationFrame(() => document.getElementById(`akte-reiter-${alle[n].key}`)?.focus({ preventScroll: true }));
  };
  return (
    <div className="r-kundenakte-ck" ref={p.wurzelRef} data-fiaon="akte-cockpit">
      <header className="r-kundenakte-ck-kopf">
        <div className="r-kundenakte-ck-wer">
          <span className={`r-kundenakte-ck-auge${p.nummer ? " mit-nummer" : ""}`}><span>Privatkunde{p.nummer ? " · " : ""}</span>{p.nummer}</span>
          <h2>{p.name}</h2>
          <p>{p.satz}</p>
          <div className="r-kundenakte-ck-marken">{p.marken}</div>
        </div>
        {p.sperre}
        <div className="r-kundenakte-ck-wege" data-fiaon="akte-wege">{p.wege}</div>
        {p.schliessen}
      </header>
      <div className="r-kundenakte-ck-leiste">{p.leiste}</div>
      {p.hinweise}

      <div className="r-kundenakte-ck-oben">
        <div className="r-kundenakte-ck-raster">
          <section className="r-kundenakte-ck-lage" aria-label="Als Nächstes" data-fiaon="akte-naechstes">
            <span className="auge"><i className={`on-punkt-farbe ${p.lage.punkt}`} aria-hidden="true" />Als Nächstes</span>
            <h3>{p.lage.titel}</h3>
            <p>{p.lage.satz}</p>
            {p.lage.neben}
            <div className="r-kundenakte-ck-lage-tun">{p.lage.knoepfe}</div>
          </section>
          <div className="r-kundenakte-ck-zahlen" data-fiaon="akte-zahlen">
            {p.zahlen.map((z, i) => <Kennzahl key={z.key} z={z} i={i + 1} />)}
          </div>
        </div>
      </div>

      <div className="r-kundenakte-ck-arbeit">{p.arbeit}</div>

      <div className="pi-lade-tabs r-kundenakte-ck-reiter" role="tablist" aria-label="Bereiche der Akte" ref={p.tabsRef} onKeyDown={tasten}>
        {alle.map((t) => (
          <button key={t.key} type="button" role="tab" id={`akte-reiter-${t.key}`} data-fiaon={`akte-reiter-${t.key}`} aria-selected={reiter === t.key}
            aria-controls={`akte-feld-${t.key}`} tabIndex={reiter === t.key ? 0 : -1} className={`pi-tab${reiter === t.key ? " an" : ""}`} title={t.hilfe} onClick={() => gehe(t.key)}>
            {t.label}{p.marke[t.key] != null && <em>{p.marke[t.key]}</em>}
          </button>
        ))}
      </div>

      {/* Einmal geöffnete Reiter bleiben gebaut und werden nur versteckt: Eine halb getippte Notiz überlebt den Wechsel. */}
      {alle.filter((t) => besucht.has(t.key) || t.key === reiter).map((t) => (
        <div key={t.key} id={`akte-feld-${t.key}`} role="tabpanel" aria-labelledby={`akte-reiter-${t.key}`} hidden={t.key !== reiter}
          className="pi-lade-koerper r-kundenakte-ck-feld" data-reiter={t.key}>
          {p.felder[t.key]}
        </div>
      ))}
    </div>
  );
}

/** Eine Stelle in einem langen Reiter (Ziel der Sprungknöpfe und alter Adressen). */
export function Teil({ name, children }: { name: string; children: ReactNode }) {
  return <div className="r-kundenakte-ck-teil" data-teil={name}>{children}</div>;
}

/** Sprungknöpfe am Anfang eines langen Reiters. */
export function Sprungleiste({ ziele }: { ziele: { teil: string; text: string }[] }) {
  return (
    <nav className="r-kundenakte-ck-sprung" aria-label="In diesem Reiter">
      {ziele.map((z) => <button key={z.teil} type="button" onClick={() => zurStelle(z.teil)}>{z.text}</button>)}
    </nav>
  );
}

/** Hat ein Bereich Angefangenes (Text in einem Feld, eine laufende Datei)? Dann wird er beim Wiederöffnen nicht neu geladen. */
export function hatAngefangenes(feldId: string): boolean {
  const el = document.getElementById(feldId);
  if (!el) return false;
  if (el.querySelector(".ua-laeuft")) return true;
  return Array.from(el.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input:not([type=checkbox]):not([type=radio]):not([type=hidden])")).some((f) => !!f.value.trim());
}
