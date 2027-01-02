// ═══════════════════════════════════════════════════════════════════════════
// E-662 (Justin 29.12.2026): DIE GEFÜHRTE PRÜFUNG — /business/pruefung/<token> und /business/angebot/<token>, solange der Schalter an ist
//
// Eine Frage je Bildschirm: Person → Anschrift → Code aus der SMS → Vorhaben → Zahlen → Gesellschaft (neu mit Bundesstaat oder bestehend) →
// Name → US-Bankkonto und US-Kreditkarte (E-669) → Kapital mit Konditionen →
// Gesamtprüfung → eine Unterschrift (E-665, 30.12.2026). Preise stehen in EINEM ruhigen Satz direkt am Knopf (pruefKostenSatz).
// Nach jeder Phase läuft eine sichtbare Prüfung; die Haken kommen vom Server (server/lib/fiaon-pruef-phasen.ts) und stehen nur für
// wirklich Geprüftes. Speichern, Rahmen und Unterschrift nutzen die bestehenden Wege der Fassung C (kapital-angaben, kapital-rahmen,
// annehmen) — derselbe Vertrag, derselbe Fingerabdruck, dieselbe Annahme durch uns. „Alles auf einer Seite“ führt zur bisherigen Seite.
// Jede Phase ist eine <section aria-label id="phase-…">: so misst useAngebotLesen von selbst, wer wo wie lange war.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  kapitalCEur, kapitalCEurCent, kapitalCLaufzeiten, kapitalCPlan, kapitalCRahmenEuroCents, kapitalCStaffelHonorarCents, kapitalCUsd,
  type KapitalCAnnahmeEingabe, type KapitalCKundenSicht,
} from "@shared/fiaon-global-angebot-kapital-c";
import { BEGLEIT_LLC_TEXTE, llcNameFehler, llcVollname, type BegleitLlcWahl } from "@shared/fiaon-global-angebot-begleit";
import { globalWiderrufsbelehrung } from "@shared/fiaon-global-widerruf";
import {
  PRUEF_BRANCHEN, PRUEF_EINKOMMEN, PRUEF_LEISTE, PRUEF_STAATEN, PRUEF_TEXTE as T, PRUEF_UMSATZ, PRUEF_ZWECKE, US_STAATEN, euroLesen, leistungenText, namensVorschlaege, pruefFastTrackText, pruefKonditionen, pruefKostenAbsaetze, pruefLeistungsText, pruefStaat, vorhabenPruefen, vorhabenSatz, zahlenPruefen,
  type PruefErgebnis, type Wahl,
} from "@shared/fiaon-pruef-phasen";
import { ANGEBOT_AUFRUF_HINWEIS } from "@shared/fiaon-global-angebot";
import { PRUEF_LEITUNG_HINWEIS, PRUEF_SPEICHER_HINWEIS, PRUEF_TEAM_HINWEIS, PRUEF_TEAM_UNTERSCHRIFT, PRUEF_WILLKOMMEN, pruefStelle, type PruefEntwurf } from "@shared/fiaon-pruef-stand";
import { NAME_TEXTE, namensVorschlag, titelStufe, vertragsNamePruefen } from "@shared/fiaon-namen-titel";
import { hotlineFuer } from "@shared/fiaon-firma";
import UnterschriftFeld, { type UnterschriftStand } from "@/components/angebot-firma/UnterschriftFeld";
import VertragsLeser from "@/components/angebot-firma/VertragsLeser";
import { usePruefStand } from "@/lib/pruef-stand";
import { einblendenBeimScrollen, sanftZu, seitenWechsel } from "@/lib/seiten-wechsel";
import { WEG_FEIN } from "@/lib/weg-kleid";
import { Bogen } from "@/components/pruef/Bogen";
import { MarkeGlobal } from "@/components/angebot-firma/marke";
import "@/styles/global-angebot-firma.css";
import "@/styles/business-pruefung-phasen.css";

type Schritt = "start" | "person" | "anschrift" | "handy" | "vorhaben" | "zahlen" | "gesellschaft" | "name" | "leistungen" | "kapital" | "unterschrift";
const FOLGE: Schritt[] = ["start", "person", "anschrift", "handy", "vorhaben", "zahlen", "gesellschaft", "name", "leistungen", "kapital", "unterschrift"];
/** Welche Nummer der Leiste gehört zum Schritt? (−1 = Start) */
const LEISTE: Record<Schritt, number> = { start: -1, person: 0, anschrift: 0, handy: 0, vorhaben: 1, zahlen: 1, gesellschaft: 1, name: 1, leistungen: 2, kapital: 2, unterschrift: 3 };
/** Wie weit der laufende Abschnitt der Leiste gefüllt ist: am Anfang schnell, damit der Weg kurz wirkt. */
const ANTEIL: Record<Schritt, number> = { start: 0, person: 0.35, anschrift: 0.7, handy: 0.92, vorhaben: 0.35, zahlen: 0.58, gesellschaft: 0.78, name: 0.92, leistungen: 0.4, kapital: 0.7, unterschrift: 0.6 };
const BLENDET = ".ph-uebersicht > div, .ph-lesen, .ph-zusatz, .ph-schnell, .ph-kondition, .ph-refunding, .gaf-signatur, .ph-frage, .ph-rueckruf, .ph-tag, .ph-weg li";
/** Im feinen Kleid erscheint Lesetext nie nachträglich. */
const einblenden = (wurzel: HTMLElement | null) => (WEG_FEIN ? () => {} : einblendenBeimScrollen(wurzel, BLENDET));
/** Die Halte auf dem Bogen: Anfrage und die vier Abschnitte der Leiste. */
const HALTE = [0, 0.25, 0.5, 0.75, 1] as const;
/** Die Wortmarke im Kopf: im feinen Kleid dieselbe wie auf der Website. */
export const Marke = () => (WEG_FEIN ? <p className="ph-marke"><MarkeGlobal hoehe={17} /></p> : <p className="ph-marke">FIAON <i>Global</i></p>);
/** „250.000 US-$“: im feinen Kleid steht die Währung klein neben der Zahl. Der Text bleibt derselbe. */
function Zahl({ text }: { text: string }) {
  const i = text.search(/\s\S*$/);
  return WEG_FEIN && i > 0 ? <>{text.slice(0, i)}<small>{text.slice(i)}</small></> : <>{text}</>;
}
/** Was die Prüfung zeigt, bis der Server antwortet. */
const LAEUFT: Record<"person" | "gesellschaft" | "kapital", string[]> = {
  person: ["Angaben werden geprüft", "Anschrift wird abgeglichen", "E-Mail-Adresse wird geprüft", "Wohnsitz wird geprüft"],
  gesellschaft: ["Schreibweise wird geprüft", "Geschützte Begriffe werden gesucht", "Bundesstaat wird zugeordnet"],
  kapital: ["Person", "Handynummer", "Vorhaben", "Gesellschaft", "Konto und Karte", "Kapital", "Monatsrate", "Unterlagen"],
};
const TITEL_LAUF = { person: "Wir prüfen Ihre Angaben", gesellschaft: "Wir prüfen Ihre Gesellschaft", kapital: T.gesamt.titel } as const;
/** `werte`: die eigene Angabe zum Punkt, der gerade läuft (nur Anzeige) · `zeilen`: andere Punkte als in LAEUFT, bis der Server antwortet. */
type Lauf = { art: "person" | "gesellschaft" | "kapital"; ergebnis: PruefErgebnis | null; werte?: string[]; zeilen?: string[] };
const LAND_NAME = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz" } as const;
type Werte = NonNullable<KapitalCKundenSicht["angaben"]>["werte"];
type Vorschlag = { strasse: string; plz: string; ort: string; land: "DE" | "AT" | "CH"; vollstaendig: boolean };

const ruhigeBewegung = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const isoZuDe = (iso: string) => { const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const deZuIso = (de: string) => { const m = de.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : ""; };
/** „14031988“ → „14.03.1988“ beim Tippen; wer Punkte selbst setzt oder löscht, wird nicht gestört. */
const datumTippen = (neu: string, alt: string) => {
  if (neu.length < alt.length) return neu;
  const z = neu.replace(/[^\d.]/g, "");
  if (/\.\d{0,1}\./.test(z) || /^\d\./.test(z)) return z.slice(0, 10);
  const n = z.replace(/\D/g, "").slice(0, 8);
  return n.length > 4 ? `${n.slice(0, 2)}.${n.slice(2, 4)}.${n.slice(4)}` : n.length > 2 ? `${n.slice(0, 2)}.${n.slice(2)}` : n;
};

export function Haken({ groesse = 12 }: { groesse?: number }) {
  return <svg width={groesse} height={groesse} viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.4 4.8 9 10 3.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function Uhr() {
  return <svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8.1" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M9 4.8V9l2.8 1.7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

/** Ein Eingabefeld mit Beschriftung und Fehlerzeile. */
function Feld({ id, titel, fehler, breit, children }: { id: string; titel: string; fehler?: string | null; breit?: boolean; children: ReactNode }) {
  return (
    <div className={`ph-feld${breit ? " breit" : ""}${fehler ? " fehlt" : ""}`}>
      <label htmlFor={id}>{titel}</label>
      {children}
      {fehler && <p className="ph-feld-fehler" id={`${id}-f`}>{fehler}</p>}
    </div>
  );
}

export function Schloss() {
  return <svg width="13" height="15" viewBox="0 0 13 15" aria-hidden="true"><rect x="1" y="6.2" width="11" height="8" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M3.6 6V4.2a2.9 2.9 0 0 1 5.8 0V6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>;
}
/** Drei ruhige Zeichen (E-669): Bankhaus, Karte, Blitz. */
const Bankhaus = () => <svg className="ph-zeichen" viewBox="0 0 28 28" aria-hidden="true"><path d="M4 11 14 5l10 6v1.6H4zM6.5 13v8M11.5 13v8M16.5 13v8M21.5 13v8M4 23.5h20" /></svg>;
const Karte = () => <svg className="ph-zeichen" viewBox="0 0 28 28" aria-hidden="true"><rect x="3.5" y="6.5" width="21" height="15" rx="3" /><path d="M3.5 11.5h21M7.5 17.5h5" /></svg>;
const Blitz = () => <svg className="ph-zeichen" viewBox="0 0 28 28" aria-hidden="true"><path d="M15.5 4 7 15.5h6L12.5 24 21 12.5h-6z" /></svg>;
/** Antworten zum Antippen: eine oder mehrere. */
function Auswahl({ id, titel, hinweis, liste, wert, mehrere, fehler, onWahl }: { id: string; titel: string; hinweis?: string; liste: readonly Wahl[]; wert: string[]; mehrere?: boolean; fehler?: string; onWahl: (w: string[]) => void }) {
  return (
    <fieldset className={`ph-frage${fehler ? " fehlt" : ""}`} id={id} tabIndex={-1}>
      <legend>{titel}{hinweis && <small>{hinweis}</small>}</legend>
      <div className="ph-chips" role={mehrere ? "group" : "radiogroup"} aria-label={titel}>
        {liste.map((x) => { const an = wert.includes(x.wert); return (
          <button key={x.wert} type="button" role={mehrere ? "checkbox" : "radio"} aria-checked={an} className={an ? "an" : ""} onClick={() => onWahl(mehrere ? (an ? wert.filter((w) => w !== x.wert) : [...wert, x.wert]) : [x.wert])}>{x.text}</button>
        ); })}
      </div>
      {fehler && <p className="ph-feld-fehler" role="alert">{fehler}</p>}
    </fieldset>
  );
}

/** Straße mit Vorschlägen beim Tippen (dieselbe Quelle wie im Antrag). */
function Anschrift({ wert, land, fehler, onTippen, onWahl }: { wert: string; land: string; fehler: string | null; onTippen: (v: string) => void; onWahl: (v: Vorschlag, strasse: string) => void }) {
  const [liste, setListe] = useState<Vorschlag[]>([]);
  const [aktiv, setAktiv] = useState(-1);
  const zeit = useRef<number | null>(null);
  const ab = useRef<AbortController | null>(null);
  useEffect(() => () => { if (zeit.current) window.clearTimeout(zeit.current); ab.current?.abort(); }, []);
  const suchen = (q: string) => {
    if (zeit.current) window.clearTimeout(zeit.current);
    if (q.trim().length < 3) { setListe([]); return; }
    zeit.current = window.setTimeout(async () => {
      ab.current?.abort(); const c = new AbortController(); ab.current = c;
      try {
        const r = await fetch(`/api/fiaon/adresse?q=${encodeURIComponent(q.trim())}&land=${encodeURIComponent(land || "DE")}`, { signal: c.signal });
        const j = await r.json().catch(() => null);
        // E-669: Kommt die Antwort spät, ist der Kunde schon im nächsten Feld. Dann bleibt die Liste zu, sonst verdeckt sie Ort und Knopf.
        if (document.activeElement?.id !== "ph-strasse") return;
        const l: Vorschlag[] = Array.isArray(j?.vorschlaege) ? j.vorschlaege.slice(0, 5) : [];
        setListe(l); setAktiv(l.length ? 0 : -1);
      } catch { /* weitertippen geht immer */ }
    }, 180);
  };
  const schliessen = () => { if (zeit.current) window.clearTimeout(zeit.current); ab.current?.abort(); setListe([]); };
  const nehmen = (v: Vorschlag) => {
    const nr = wert.match(/\s(\d+\s?[a-zA-Z]?(?:[/-]\d+)?)\s*$/);
    onWahl(v, v.vollstaendig ? v.strasse : nr ? `${v.strasse} ${nr[1].trim()}` : `${v.strasse} `);
    setListe([]);
  };
  return (
    <Feld id="ph-strasse" titel={T.person.strasse} fehler={fehler} breit>
      <input id="ph-strasse" value={wert} autoComplete="street-address" maxLength={160} role="combobox" aria-autocomplete="list" aria-expanded={liste.length > 0} aria-controls="ph-strasse-liste"
        aria-invalid={!!fehler || undefined} aria-describedby={fehler ? "ph-strasse-f" : undefined}
        onChange={(e) => { onTippen(e.target.value); suchen(e.target.value); }} onBlur={() => window.setTimeout(() => { if (document.activeElement?.id !== "ph-strasse") schliessen(); }, 150)}
        onKeyDown={(e) => {
          if (e.key === "Escape") { schliessen(); return; }
          if (!liste.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((a) => Math.min(a + 1, liste.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((a) => Math.max(a - 1, 0)); }
          else if (e.key === "Enter" && aktiv >= 0) { e.preventDefault(); nehmen(liste[aktiv]); }
        }} />
      {liste.length > 0 && (
        <ul className="ph-vorschlaege" id="ph-strasse-liste" role="listbox">
          {liste.map((v, i) => (
            <li key={`${v.strasse}|${v.plz}|${v.ort}`} role="option" aria-selected={i === aktiv} className={i === aktiv ? "aktiv" : ""} onMouseDown={(e) => { e.preventDefault(); nehmen(v); }}>
              <b>{v.strasse}</b><span>{[v.plz, v.ort].filter(Boolean).join(" ")}</span>
            </li>
          ))}
        </ul>
      )}
    </Feld>
  );
}

/** Wie lange ein Punkt im Mittel dauert (ms). Bis 30.12.2026 waren es 620, Justin: „viel zu schnell“. */
const TAKT = { person: 1800, gesellschaft: 1800, kapital: 1100 } as const;
/** Kein Punkt dauert genau gleich lang, so läuft die Prüfung ruhig statt wie ein Metronom. */
const RHYTHMUS = [0.85, 1.25, 1.05, 0.9, 1.15, 0.95, 1.1];
/**
 * DIE PRÜFUNG, SICHTBAR: ein Ring, der sich ohne Stufen schließt, die Prozentzahl darin, darüber die Angabe, um die es gerade geht, darunter
 * die Punkte. Der Ablauf startet, sobald der Schritt abgeschickt ist; einen Haken gibt es erst mit der Antwort des Servers. Braucht er länger,
 * wird der Ring langsamer und wartet. Ring, Zahl und Balken schreibt requestAnimationFrame direkt (kein Neuzeichnen je Bild).
 */
function PruefLauf({ lauf, knopf, onWeiter }: { lauf: Lauf; knopf: string; onWeiter: () => void }) {
  const [fertig, setFertig] = useState(0);
  const [alle, setAlle] = useState(false);
  const punkte = lauf.ergebnis?.punkte ?? null;
  const zeilen = punkte ? punkte.map((p) => p.laeuft) : lauf.zeilen ?? LAEUFT[lauf.art];
  const wert = lauf.art === "kapital" ? punkte?.[fertig]?.text : lauf.werte?.[fertig];
  const da = useRef({ anzahl: zeilen.length, antwort: false }); da.current = { anzahl: zeilen.length, antwort: !!punkte };
  const weiter = useRef<HTMLButtonElement>(null), ring = useRef<SVGCircleElement>(null), bogen = useRef<HTMLDivElement>(null), zahl = useRef<HTMLElement>(null), liste = useRef<HTMLUListElement>(null);
  const u = 2 * Math.PI * 54;
  useEffect(() => {
    if (ruhigeBewegung()) return;
    let bild = 0, i = 0, start = performance.now(), vorher = start, gezeigt = 0;
    const lauft = (jetzt: number) => {
      const { anzahl, antwort } = da.current; const t = (jetzt - start) / (TAKT[lauf.art] * RHYTHMUS[i % RHYTHMUS.length]);
      const teil = i >= anzahl ? 0 : antwort ? Math.min(1, t) : 0.9 * (1 - Math.exp(-1.7 * t));
      gezeigt += Math.max(0, (i + teil) / anzahl - gezeigt) * (1 - Math.exp(-(jetzt - vorher) / 220)); vorher = jetzt;
      ring.current?.style.setProperty("stroke-dashoffset", String(u * (1 - gezeigt))); bogen.current?.style.setProperty("--weg-t", gezeigt.toFixed(4));
      if (zahl.current) zahl.current.textContent = String(Math.round(gezeigt * 100));
      liste.current?.style.setProperty("--ph-teil", teil.toFixed(3));
      if (i < anzahl && antwort && t >= 1) { i += 1; start = jetzt; setFertig(i); }
      if (i >= anzahl && gezeigt > 0.996) { ring.current?.style.setProperty("stroke-dashoffset", "0"); bogen.current?.style.setProperty("--weg-t", "1"); setAlle(true); return; }
      bild = requestAnimationFrame(lauft);
    };
    bild = requestAnimationFrame(lauft);
    return () => cancelAnimationFrame(bild);
  }, [lauf.art, u]);
  useEffect(() => { if (punkte && ruhigeBewegung()) { setFertig(punkte.length); setAlle(true); } }, [punkte]);
  // E-669: Ist die Prüfung durch, gleitet die Seite von selbst zum Knopf — am Handy lag er unter dem Rand, und der Kunde wartete.
  useEffect(() => { if (alle) { weiter.current?.focus({ preventScroll: true }); sanftZu("ph-lauf-weiter", 850); } }, [alle]);
  return (
    <div className={`ph-lauf ${lauf.art}${alle ? " fertig" : ""}`} data-fiaon="pruef-lauf">
      {WEG_FEIN ? (
        <div className="ph-flug" aria-hidden="true">
          <Bogen ref={bogen} art="lauf" t={alle ? 1 : 0} />
          <p className="ph-flug-zahl"><b ref={zahl}>{alle ? 100 : 0}</b><span>%</span></p>
        </div>
      ) : <div className="ph-ring" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <defs><linearGradient id="ph-ring-farbe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#288dfa" /><stop offset="1" stopColor="#1d4ed8" /></linearGradient></defs>
          <circle className="ph-ring-bahn" cx="60" cy="60" r="54" />
          <circle className="ph-ring-licht" cx="60" cy="60" r="54" />
          <circle ref={ring} className="ph-ring-stand" cx="60" cy="60" r="54" stroke="url(#ph-ring-farbe)" strokeDasharray={u} style={{ strokeDashoffset: alle ? 0 : undefined }} strokeDashoffset={u} />
          <path className="ph-ring-haken" d="M41 61.5 54.5 75 80 47.5" />
        </svg>
        <p className="ph-ring-zahl"><b ref={zahl}>0</b><span>%</span></p>
      </div>}
      <h1 className="ph-titel klein ph-wechsel" key={alle ? "fertig" : "laeuft"} aria-live="polite">{alle ? lauf.ergebnis!.titel : TITEL_LAUF[lauf.art]}</h1>
      <div className="ph-schau">
        {alle ? <p className="ph-text ph-wechsel">{lauf.ergebnis!.satz}</p>
          : wert ? <p className="ph-wert ph-wechsel" key={`w${fertig}`}><span>{wert}</span></p>
            : <p className="ph-text ph-wechsel" key="t">{lauf.art === "kapital" ? T.gesamt.text : "Das dauert nur einen Moment."}</p>}
      </div>
      <ul className="ph-punkte" ref={liste}>
        {zeilen.map((z, i) => {
          const p = i < fertig ? punkte?.[i] : undefined;
          return (
            <li key={i} className={p ? (p.stand === "gut" ? "gut" : "offen") : i === fertig ? "laeuft" : ""}>
              <span className="ph-punkt" aria-hidden="true">{p?.stand === "gut" ? <Haken /> : null}</span>
              <span className={p ? "ph-wechsel" : undefined} key={p ? "da" : "laeuft"}>{p ? p.text : z}</span>
            </li>
          );
        })}
      </ul>
      <button type="button" ref={weiter} id="ph-lauf-weiter" className="ph-knopf" onClick={onWeiter} disabled={!alle} data-fiaon="pruef-weiter">{knopf}</button>
    </div>
  );
}

export type PhasenSchicken = (pfad: string, body: Record<string, unknown>) => Promise<{ ok: boolean; j: any }>;
export default function BusinessPruefungPhasen({ sicht: vomServer, token, onAngenommen, onNeuLaden, vorfuehrung }: {
  sicht: KapitalCKundenSicht; token: string; onAngenommen: (antwort: unknown) => void; onNeuLaden: () => void;
  /** E-665: Vorführung mit einem erfundenen Kunden — eigener Weg zum Server, nichts wird gespeichert. */
  vorfuehrung?: { schicken: PhasenSchicken } | null;
}) {
  const [neu, setNeu] = useState<KapitalCKundenSicht | null>(null);
  useEffect(() => { setNeu(null); }, [vomServer]);
  const sicht = neu ?? vomServer;
  const S = sicht.seite, A = sicht.annahme, k = sicht.konditionen, RA = sicht.rahmen ?? null, BS = sicht.phasen?.bestand ?? null;
  const api = `/api/fiaon/global/angebot/${encodeURIComponent(token)}`;
  const nurSchau = !!vomServer.vorschauLeitung, team = !!vomServer.teamSitzung && !nurSchau;
  const selbstBestand = sicht.phasen?.selbstBestand !== false;

  // ── E-672: Der Stand liegt auf dem Server (vomServer.stand) — auf jedem Gerät, bis zur letzten Eingabe. Der Browser-Speicher darunter gilt nur
  //    noch für Besuche von vor E-672 und ohne Verbindung (nie Personendaten) ──
  const merk = `fiaon-pruefung-${sicht.ref}`;
  const SD = vorfuehrung ? null : vomServer.stand ?? null;
  const E = useMemo<PruefEntwurf>(() => SD?.entwurf ?? {}, []); // eslint-disable-line react-hooks/exhaustive-deps
  const alt = useMemo(() => { if (vorfuehrung || SD?.da || vomServer.vorschauLeitung) return null; try { return JSON.parse(window.localStorage.getItem(merk) || "null") as { schritt?: Schritt; llc?: BegleitLlcWahl; jahre?: number; ft?: boolean; staat?: string; karte?: boolean } | null; } catch { return null; } }, [merk]);

  const schonDa = !!sicht.angaben && !sicht.angaben.fehlen;
  // Wo geht es weiter? EINE Rechnung für Seite, Mail, Office und Chefbüro (pruefStelle). null = noch nichts begonnen.
  const stelle = useMemo<Schritt | null>(() => {
    if (!SD) return null;
    if (SD.da || !schonDa || !alt?.schritt || alt.schritt === "start") return SD.stelle;
    const name = !!alt.llc?.wunsch?.trim();
    return pruefStelle(alt.schritt, { ...SD.lage, gesellschaft: SD.lage.gesellschaft || (name && FOLGE.indexOf(alt.schritt) > FOLGE.indexOf("name")), gesamt: alt.schritt === "unterschrift" }, { ...E, ...(name ? { art: "neu" as const, llc: alt.llc, ...(alt.staat ? { staat: alt.staat } : {}) } : {}) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [schritt, setSchritt] = useState<Schritt>(stelle ?? "start");
  const [willkommen, setWillkommen] = useState(!!stelle);
  const [lauf, setLauf] = useState<Lauf | null>(null);
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState("");
  const [feldFehler, setFeldFehler] = useState<Record<string, string>>({});
  const [falle, setFalle] = useState("");

  const AG = sicht.angaben;
  const [werte, setWerte] = useState<Werte>(() => namensVorschlag({ vorname: "", nachname: "", geburtsdatum: "", geburtsort: "", staatsangehoerigkeit: "", strasse: "", plz: "", ort: "", land: "DE", ...(AG?.werte ?? {}), ...(E.person ? (({ geboren: g, ...p }) => ({ ...p, geburtsdatum: deZuIso(g) || AG?.werte.geburtsdatum || "" }))(E.person) : {}) } as Werte, AG?.werte ?? { vorname: "", nachname: "" }));
  // E-682: Sieht der Nachname wie ein Titel aus, bestätigt der Kunde ihn wie im Reisepass. Geschaut wird beim Verlassen des Feldes, nicht bei jeder Taste.
  const [nameOk, setNameOk] = useState(!!AG?.nameBestaetigt);
  const [nachGeprueft, setNachGeprueft] = useState(werte.nachname);
  const nameFraglich = (nachname: string) => !!AG?.nameFrage || titelStufe(nachname) === "unsicher";
  const nameTippen = (teil: Partial<Werte>) => { setWerte((w) => ({ ...w, ...teil })); setNameOk(false); };
  const [geboren, setGeboren] = useState(() => E.person?.geboren ?? isoZuDe(AG?.werte.geburtsdatum ?? ""));
  const [art, setArt] = useState<"neu" | "bestand" | null>(BS && !selbstBestand ? "bestand" : E.art ?? (BS ? "bestand" : alt?.llc?.wunsch ? "neu" : null));
  const [llc, setLlc] = useState<BegleitLlcWahl>(() => E.llc ?? (BS ? null : alt?.llc ?? sicht.llcVorschlag) ?? { wunsch: "", alternative1: "", alternative2: "" });
  // E-669: Bundesstaat der neuen Gesellschaft und die Leistungen (US-Bankkonto immer, US-Kreditkarte nach Wunsch)
  const [staat, setStaat] = useState<string>(() => pruefStaat(E.staat ?? alt?.staat ?? (sicht.phasen?.leistungen && !BS ? sicht.phasen.staat : ""))?.schluessel ?? "");
  const [karte, setKarte] = useState<boolean>(() => E.karte ?? sicht.phasen?.leistungen?.karte ?? alt?.karte ?? true);
  const [ausweichAuf, setAusweichAuf] = useState(!!(E.llc ?? alt?.llc)?.alternative1);
  const [bestand, setBestand] = useState(() => E.bestand ?? { name: BS?.name ?? "", bundesstaat: BS?.bundesstaat ?? "", eingetragenAm: "" });
  const [usd, setUsd] = useState<number>(() => (RA && E.usd && E.usd >= RA.minUsd && E.usd <= RA.maxUsd ? E.usd : RA?.gewaehltUsd ?? 0));
  const rahmenDa = useRef(RA?.gewaehltUsd);
  useEffect(() => { if (RA && rahmenDa.current !== RA.gewaehltUsd) { rahmenDa.current = RA.gewaehltUsd; setUsd(RA.gewaehltUsd); } }, [RA?.gewaehltUsd]); // eslint-disable-line react-hooks/exhaustive-deps
  const laufzeiten = kapitalCLaufzeiten(k);
  const [jahre, setJahre] = useState<number>(() => [E.jahre, alt?.jahre].find((x): x is number => !!x && laufzeiten.includes(x)) ?? k.laufzeitVorschlagJahre);
  const F = S.fastTrack ?? null;
  const [ft, setFt] = useState<boolean>(E.ft ?? alt?.ft === true);
  // E-665: Code aus der SMS, Vorhaben, Zahlen
  const HS = sicht.phasen?.handy ?? null;
  const [handy, setHandy] = useState<{ stand: "nummer" | "code" | "fertig"; maske: string | null; eigene: boolean; nummer: string; code: string }>(() => ({ stand: HS?.bestaetigt ? "fertig" : SD?.codeOffen ? "code" : "nummer", maske: HS?.maske ?? null, eigene: !HS?.maske || !!E.handy?.nummer, nummer: E.handy?.nummer ?? "", code: "" }));
  const [warte, setWarte] = useState(0);
  useEffect(() => { if (warte <= 0) return; const z = window.setTimeout(() => setWarte((n) => n - 1), 1000); return () => window.clearTimeout(z); }, [warte]);
  const [ohneCode, setOhneCode] = useState(false);
  const [vorhaben, setVorhaben] = useState<{ branche: string; zwecke: string[] }>(() => E.vorhaben ?? sicht.phasen?.vorhaben ?? { branche: "", zwecke: [] });
  const [zahlen, setZahlen] = useState<{ umsatz: string; einkommen: string; kredite: boolean | null; rateEur: string; restEur: string }>(() => {
    if (E.zahlen) return E.zahlen;
    const z = sicht.phasen?.zahlen; const t = (n: number | null | undefined) => (n == null ? "" : n.toLocaleString("de-DE"));
    return { umsatz: z?.umsatz ?? "", einkommen: z?.einkommen ?? "", kredite: z ? z.kredite : null, rateEur: t(z?.rateEur), restEur: t(z?.restEur) };
  });
  const [sofort, setSofort] = useState(false);
  const [sig, setSig] = useState<UnterschriftStand>({ da: false, eingabe: null });
  const [zeigeFehlt, setZeigeFehlt] = useState(false);
  const [allesAuf, setAllesAuf] = useState(false);
  const [textAuf, setTextAuf] = useState<"info" | "widerruf" | null>(null);
  const leser = useRef<((anker: string | null) => void) | null>(null);
  const kopf = useRef<HTMLDivElement>(null);

  // E-672: Jede Eingabe und jeder Schritt geht von selbst zum Server; was er noch nicht kennt (Browser-Speicher von früher), gleich mit.
  const entwurf: PruefEntwurf = {
    person: { vorname: werte.vorname, nachname: werte.nachname, geboren, geburtsort: werte.geburtsort ?? "", staatsangehoerigkeit: werte.staatsangehoerigkeit ?? "", strasse: werte.strasse, plz: werte.plz, ort: werte.ort, land: (werte.land || "DE") as "DE" | "AT" | "CH" },
    handy: { nummer: handy.nummer }, vorhaben, zahlen, ...(art ? { art } : {}), ...(staat ? { staat } : {}), llc: { wunsch: llc.wunsch, alternative1: llc.alternative1 ?? "", alternative2: llc.alternative2 ?? "" }, bestand, karte, usd, jahre, ft,
  };
  // Steht das Ergebnis einer Prüfung da, ist er schon beim nächsten Schritt; der Server weiß es ebenfalls.
  const standSchritt: Schritt = lauf?.ergebnis ? (lauf.art === "person" ? (handy.stand === "fertig" ? "vorhaben" : "handy") : lauf.art === "gesellschaft" ? "leistungen" : "unterschrift") : schritt === "handy" && handy.stand === "fertig" ? "vorhaben" : schritt;
  const gespeichert = usePruefStand({ token, art: "phasen", schritt: standSchritt, pause: sendet, entwurf, aktiv: !vorfuehrung && !nurSchau && !!SD, falle, neu: alt?.schritt && stelle ? ["art", "staat", "llc", "karte", "jahre", "ft"] : undefined });
  useEffect(() => { if (schritt === "start" || vorfuehrung) return; try { window.localStorage.setItem(merk, JSON.stringify({ schritt, llc, jahre, ft, staat, karte })); } catch { /* ohne Speicher geht es auch */ } }, [merk, schritt, llc, jahre, ft, staat, karte]);

  // ── Der Zurück-Knopf des Handys geht einen Schritt zurück statt aus der Seite ──
  const laufDa = useRef<Schritt | null>(null);
  const nachLauf = useRef(false); if (lauf) nachLauf.current = true;
  useEffect(() => { laufDa.current = lauf ? schritt : null; }, [lauf, schritt]);
  const hier = useRef<Schritt>("start"); hier.current = schritt;
  // Auf der Startseite (über „Zurück“) führt der Knopf zum letzten Schritt, an dem er in diesem Besuch war.
  const [weiterBei, setWeiterBei] = useState<Schritt | null>(stelle);
  useEffect(() => { if (schritt !== "start") setWeiterBei(schritt); }, [schritt]);
  const richtung = (s: Schritt) => (FOLGE.indexOf(s) < FOLGE.indexOf(hier.current) ? "zurueck" as const : "vor" as const);
  const gehe = useCallback((s: Schritt, ersetzen = false) => {
    setWillkommen(false);
    seitenWechsel(richtung(s), () => { setLauf(null); setFehler(""); setFeldFehler({}); setSchritt(s); });
    try { window.history[ersetzen ? "replaceState" : "pushState"]({ phasenSchritt: s }, ""); } catch { /* egal */ }
  }, []);
  useEffect(() => {
    try { window.history.replaceState({ phasenSchritt: "start" }, ""); } catch { /* egal */ }
    const h = (e: PopStateEvent) => {
      // „Zurück“ während oder nach einem Prüflauf schließt nur den Lauf: Der Kunde steht wieder in demselben Schritt.
      if (laufDa.current) { window.history.pushState({ phasenSchritt: laufDa.current }, ""); seitenWechsel("zurueck", () => { setLauf(null); setFehler(""); }); return; }
      const s = (e.state as { phasenSchritt?: Schritt } | null)?.phasenSchritt;
      if (s === hier.current) return; // E-669: „Zurück“ hat nur den Vertrag geschlossen, der Kunde bleibt an der Unterschrift
      if (s) seitenWechsel(richtung(s), () => { setLauf(null); setFehler(""); setFeldFehler({}); setSchritt(s); }); };
    window.addEventListener("popstate", h);
    // E-672: Die Seite öffnet immer genau an seiner Stelle. Die Schritte davor liegen in der Liste des Browsers, damit „Zurück“ einen Schritt zurückgeht.
    if (stelle) for (const s of FOLGE.slice(1, FOLGE.indexOf(stelle) + 1)) if (s !== "name" || art !== "bestand") try { window.history.pushState({ phasenSchritt: s }, ""); } catch { /* egal */ }
    return () => window.removeEventListener("popstate", h);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); kopf.current?.focus({ preventScroll: true }); }, [schritt, !!lauf]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!lauf) return einblenden(kopf.current); }, [schritt, !!lauf]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const vorher = document.title; document.title = T.seitenTitel;
    let r = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]'); const frisch = !r;
    if (!r) { r = document.createElement("meta"); r.name = "robots"; document.head.appendChild(r); }
    const rv = r.content; r.content = "noindex, nofollow";
    document.documentElement.classList.add("fg-dokument", "ph-dokument");
    return () => { document.title = vorher; if (frisch) r!.remove(); else r!.content = rv; document.documentElement.classList.remove("fg-dokument", "ph-dokument"); };
  }, []);

  const schicken: PhasenSchicken = async (pfad, body) => {
    if (vorfuehrung) return vorfuehrung.schicken(pfad, body);
    try {
      const r = await fetch(`${api}/${pfad}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, falle }) });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) return { ok: true, j };
      return { ok: false, j: j ?? { error: T.allgemein } };
    } catch { return { ok: false, j: { error: T.netz } }; }
  };
  const FELD: Record<string, string> = { wunsch: "wunsch", alternative1: "alternative1", alternative2: "alternative2" };
  const scheitern = (j: any) => { if (laufDa.current) seitenWechsel("zurueck", () => setLauf(null)); else setLauf(null); if (j?.feld) setFeldFehler({ [FELD[j.feld] ?? j.feld]: String(j.error) }); else setFehler(String(j?.error || T.allgemein)); };

  // ── Schritt 1: Person ──
  const personWeiter = (e: FormEvent) => {
    e.preventDefault();
    const f: Record<string, string> = {};
    if (werte.vorname.trim().length < 2) f.vorname = "Bitte tragen Sie Ihren Vornamen ein.";
    if (werte.nachname.trim().length < 2) f.nachname = "Bitte tragen Sie Ihren Nachnamen ein.";
    const nurTitel = vertragsNamePruefen(werte).nurTitel;
    if (nurTitel && !f[nurTitel]) f[nurTitel] = NAME_TEXTE.nurTitel[nurTitel];
    setNachGeprueft(werte.nachname);
    const iso = deZuIso(geboren); const heute = new Date();
    if (!iso || Number.isNaN(Date.parse(iso)) || isoZuDe(iso) !== isoZuDe(new Date(`${iso}T12:00:00Z`).toISOString().slice(0, 10))) f.geburtsdatum = "Bitte im Format TT.MM.JJJJ.";
    else if (iso > `${heute.getFullYear() - 18}-${String(heute.getMonth() + 1).padStart(2, "0")}-${String(heute.getDate()).padStart(2, "0")}`) f.geburtsdatum = "Die Prüfung ist ab 18 Jahren möglich.";
    if (!f.vorname && !f.nachname && nameFraglich(werte.nachname) && !nameOk) f.nameok = NAME_TEXTE.fehlt;
    setFeldFehler(f);
    if (Object.keys(f).length) { document.getElementById(`ph-${Object.keys(f)[0]}`)?.focus(); return; }
    setWerte((w) => ({ ...w, geburtsdatum: iso }));
    gehe("anschrift");
  };
  const anschriftWeiter = async (e: FormEvent) => {
    e.preventDefault();
    if (sendet) return;
    const f: Record<string, string> = {};
    if (!/\d/.test(werte.strasse) || werte.strasse.trim().length < 4) f.strasse = "Bitte Straße und Hausnummer eintragen.";
    if (!/^\d{4,5}$/.test(werte.plz.trim())) f.plz = "Bitte prüfen.";
    if (werte.ort.trim().length < 2) f.ort = "Bitte den Ort eintragen.";
    setFeldFehler(f); setFehler("");
    if (Object.keys(f).length) { document.getElementById(`ph-${Object.keys(f)[0]}`)?.focus(); return; }
    if (nurSchau) { setFehler(T.vorschau); return; }
    // Der Haken wird nicht zwischengespeichert: Wer hier neu einsteigt, bestätigt seinen Namen einen Schritt vorher.
    if (nameFraglich(werte.nachname) && !nameOk) { setNachGeprueft(werte.nachname); setFeldFehler({ nameok: NAME_TEXTE.fehlt }); setSchritt("person"); return; }
    setSendet(true);
    const schau = [`${werte.vorname} ${werte.nachname} · ${isoZuDe(werte.geburtsdatum) || werte.geburtsdatum}`, `${werte.strasse.trim()}, ${werte.plz.trim()} ${werte.ort.trim()}`, sicht.phasen?.mail ?? "", LAND_NAME[werte.land as keyof typeof LAND_NAME] ?? ""];
    const gewechselt = seitenWechsel("vor", () => setLauf({ art: "person", ergebnis: null, werte: schau }));
    const a = await schicken("kapital-angaben", { ...werte, nameWiePass: nameOk });
    await gewechselt; // Erst der Wechsel, dann die Antwort (lib/seiten-wechsel.ts).
    if (!a.ok) {
      setSendet(false); scheitern(a.j);
      if (["vorname", "nachname", "geburtsdatum"].includes(String(a.j?.feld))) setSchritt("person");
      return;
    }
    setNeu(a.j as KapitalCKundenSicht);
    const p = await schicken("pruef-phase", { phase: "person" });
    setSendet(false);
    if (!p.ok) { scheitern(p.j); return; }
    setLauf({ art: "person", ergebnis: p.j.ergebnis, werte: schau });
  };

  // ── Die Handynummer: Code anfordern, eingeben, fertig (oder ohne Code weiter, dann klären wir es am Telefon) ──
  const nachPerson = () => gehe(handy.stand === "fertig" ? "vorhaben" : "handy");
  const codeHolen = async (e?: FormEvent) => {
    e?.preventDefault();
    if (sendet) return;
    if (nurSchau) { setFehler(T.vorschau); return; }
    if (handy.eigene && handy.nummer.replace(/\D/g, "").length < 8) { setFeldFehler({ handy: "Bitte tragen Sie Ihre Handynummer ein." }); document.getElementById("ph-handy")?.focus(); return; }
    setFeldFehler({}); setFehler(""); setSendet(true);
    const r = await schicken("pruef-phase", { phase: "handy-code", ...(handy.eigene ? { nummer: handy.nummer } : {}) });
    setSendet(false);
    if (!r.ok) { scheitern(r.j); if (r.j?.ohneMoeglich) setOhneCode(true); return; }
    if (r.j.bestaetigt) { setHandy((h) => ({ ...h, stand: "fertig", maske: r.j.maske ?? h.maske })); gehe("vorhaben"); return; }
    setHandy((h) => ({ ...h, stand: "code", maske: r.j.maske ?? h.maske, code: "" })); setWarte(30); setOhneCode(!!r.j.ausfall);
    if (r.j.ausfall) setFehler(T.handy.ausfall);
  };
  const codePruefen = async (code: string) => {
    if (sendet) return;
    if (code.length !== 6) { setFeldFehler({ code: "Bitte geben Sie alle sechs Ziffern ein." }); return; }
    setFeldFehler({}); setFehler(""); setSendet(true);
    const r = await schicken("pruef-phase", { phase: "handy-pruefen", code });
    setSendet(false);
    if (!r.ok) { setHandy((h) => ({ ...h, code: "" })); scheitern(r.j); if (r.j?.ohneMoeglich) setOhneCode(true); document.getElementById("ph-code")?.focus(); return; }
    if (r.j.sicht) setNeu(r.j.sicht as KapitalCKundenSicht);
    setHandy((h) => ({ ...h, stand: "fertig", maske: r.j.maske ?? h.maske }));
  };
  const ohneCodeWeiter = async () => {
    if (sendet) return; setSendet(true);
    const r = await schicken("pruef-phase", { phase: "handy-ohne", ...(handy.stand === "nummer" && handy.eigene && handy.nummer.trim() ? { nummer: handy.nummer } : {}) }); setSendet(false);
    if (r.ok) gehe("vorhaben"); else scheitern(r.j);
  };

  // ── Vorhaben und Zahlen ──
  const frageFehler = (feld: string, error: string) => { setFeldFehler({ [feld]: error }); const el = document.getElementById(`ph-${feld}`); el?.scrollIntoView({ block: "center", behavior: ruhigeBewegung() ? "auto" : "smooth" }); el?.focus({ preventScroll: true }); };
  const speichern = async (phase: "vorhaben" | "zahlen", body: Record<string, unknown>, p: { ok: true } | { ok: false; error: string; feld: string }, danach: Schritt) => {
    if (sendet) return;
    if (!p.ok) { frageFehler(p.feld, p.error); return; }
    if (nurSchau) { setFehler(T.vorschau); return; }
    setFeldFehler({}); setFehler(""); setSendet(true);
    const r = await schicken("pruef-phase", { phase, ...body });
    setSendet(false);
    if (!r.ok) { if (r.j?.feld) frageFehler(String(r.j.feld), String(r.j.error)); else scheitern(r.j); return; }
    gehe(danach);
  };
  const vorhabenWeiter = (e: FormEvent) => { e.preventDefault(); void speichern("vorhaben", vorhaben, vorhabenPruefen(vorhaben), "zahlen"); };
  const zahlenWeiter = (e: FormEvent) => { e.preventDefault(); void speichern("zahlen", zahlen, zahlenPruefen(zahlen), "gesellschaft"); };

  // ── Gesellschaft ──
  const wunschFehler = llcNameFehler(llc.wunsch, true);
  const gesellschaftWeiter = async (e: FormEvent) => {
    e.preventDefault();
    if (sendet || !art) return;
    // Neue Gesellschaft: erst der Bundesstaat, dann ein eigener Bildschirm für den Namen. Geprüft wird beides zusammen.
    if (art === "neu" && schritt === "gesellschaft") {
      if (!staat) { frageFehler("staaten", "Bitte wählen Sie einen Bundesstaat."); return; }
      gehe("name"); return;
    }
    const fest = !!BS && !selbstBestand;
    if (art === "neu" && wunschFehler) { setFeldFehler({ wunsch: wunschFehler }); document.getElementById("ph-wunsch")?.focus(); return; }
    if (nurSchau) { setFehler(T.vorschau); return; }
    if (fest || (art === "bestand" && BS && bestand.name === BS.name && bestand.bundesstaat === BS.bundesstaat && !bestand.eingetragenAm)) { gehe("leistungen"); return; }
    setFeldFehler({}); setFehler(""); setSendet(true);
    const ausweich = [llc.alternative1, llc.alternative2].map((x) => String(x ?? "").trim()).filter(Boolean);
    const schau = art === "bestand"
      ? { werte: [bestand.name.trim(), `Eingetragen ${bestand.eingetragenAm}`, bestand.bundesstaat], zeilen: ["Name wird geprüft", "Eintragung wird gerechnet", "Registerabgleich wird vorbereitet"] }
      : { werte: [llcVollname(llc.wunsch), llcVollname(llc.wunsch), pruefStaat(staat) ? `${pruefStaat(staat)!.name} · ${pruefStaat(staat)!.fuer}` : "", ausweich.map((x) => llcVollname(x)).join(" · ")], zeilen: [...LAEUFT.gesellschaft, ...(ausweich.length ? ["Ausweichnamen werden geprüft"] : [])] };
    const gewechselt = seitenWechsel("vor", () => setLauf({ art: "gesellschaft", ergebnis: null, ...schau }));
    const r = await schicken("pruef-phase", { phase: "gesellschaft", art, ...(art === "neu" ? { llc, bundesstaat: staat } : { bestand }) });
    await gewechselt;
    setSendet(false);
    if (!r.ok) { scheitern(r.j); if (r.j?.code === "STAAT") gehe("gesellschaft", true); return; }
    if (r.j.sicht) setNeu(r.j.sicht as KapitalCKundenSicht);
    setLauf({ art: "gesellschaft", ergebnis: r.j.ergebnis, ...schau });
  };

  // ── US-Bankkonto und US-Kreditkarte (E-669) ──
  const leistungenWeiter = async (e: FormEvent) => {
    e.preventDefault();
    if (sendet) return;
    if (nurSchau) { setFehler(T.vorschau); return; }
    setFehler(""); setSendet(true);
    const r = await schicken("pruef-phase", { phase: "leistungen", karte });
    setSendet(false);
    if (r.ok) gehe("kapital"); else scheitern(r.j);
  };

  // ── Schritt 3: Kapital ──
  const cents = RA ? kapitalCRahmenEuroCents(usd, k.kursUsdJeEur) : k.betragCents;
  const plan = useMemo(() => kapitalCPlan({ ...k, betragCents: cents }, jahre), [k, cents, jahre]);
  const kapitalWeiter = async (e: FormEvent) => {
    e.preventDefault();
    if (sendet) return;
    if (nurSchau) { setFehler(T.vorschau); return; }
    setFehler(""); setSendet(true); const gewechselt = seitenWechsel("vor", () => setLauf({ art: "kapital", ergebnis: null }));
    if (RA && usd !== RA.gewaehltUsd) {
      const r = await schicken("kapital-rahmen", { usd });
      await gewechselt;
      if (!r.ok) { setSendet(false); scheitern(r.j); return; }
      setNeu(r.j as KapitalCKundenSicht); setSig({ da: false, eingabe: null });
    }
    const g = await schicken("pruef-phase", { phase: "gesamt", laufzeitJahre: jahre, ...(BS ? {} : { llc }) });
    await gewechselt;
    setSendet(false);
    if (!g.ok) {
      scheitern(g.j);
      if (g.j?.code === "ANGABEN") gehe("person", true);
      if (g.j?.code === "VORHABEN") gehe("vorhaben", true);
      if (g.j?.code === "LLC") { setArt("neu"); gehe("name", true); }
      return;
    }
    setLauf({ art: "kapital", ergebnis: g.j.ergebnis });
  };

  // ── Schritt 4: Unterschrift ──
  // „Bitte unterschreiben Sie“ verschwindet, sobald die Unterschrift da ist. Vorher stand es rot über dem Knopf, obwohl der Kunde schon unterschrieben hatte.
  useEffect(() => { if (sig.da) setFehler((f) => (f === A.unterschrift.fehlt ? "" : f)); }, [sig.da, A.unterschrift.fehlt]);
  const starten = async () => {
    if (sendet) return;
    if (nurSchau) { setFehler(T.vorschau); return; }
    if (team) { setFehler(PRUEF_TEAM_UNTERSCHRIFT); return; }
    if (!sicht.annahmeBereit) { setFehler(sicht.gesperrtGrund || A.gesperrt); return; }
    if ((!sofort && !S.widerruf.aus) || !sig.da || !sig.eingabe) {
      setZeigeFehlt(true); setFehler(!sig.da ? A.unterschrift.fehlt : "Bitte setzen Sie noch den Haken.");
      document.getElementById(!sig.da ? "gaf-unterschrift" : "ph-sofort")?.scrollIntoView({ block: "center", behavior: ruhigeBewegung() ? "auto" : "smooth" });
      return;
    }
    setSendet(true); setFehler("");
    const eingabe: KapitalCAnnahmeEingabe = { textHash: sicht.textHash, llc, laufzeitJahre: jahre, gelesen: true, sofortBeginn: true, unterschrift: sig.eingabe, ...(F ? { fastTrack: ft } : {}) };
    const r = await schicken("annehmen", eingabe as unknown as Record<string, unknown>);
    setSendet(false);
    if (r.ok) { try { window.localStorage.removeItem(merk); } catch { /* egal */ } seitenWechsel("vor", () => onAngenommen(r.j)); return; }
    if (r.j?.code === "GEAENDERT") { onNeuLaden(); setFehler("Ihre Unterlagen haben sich eben aktualisiert. Bitte tippen Sie noch einmal auf den Knopf."); return; }
    setFehler(String(r.j?.error || T.allgemein));
  };

  const nr = LEISTE[schritt];
  const hotline = hotlineFuer(werte.land || "DE");
  const zeilen = (F && sicht.uebersichtJe ? sicht.uebersichtJe[ft ? "mit" : "ohne"] : sicht.uebersicht).zeilen;
  const heuteCents = F ? (ft ? F.heuteCents.mit : F.heuteCents.ohne) : null;
  const wert = (label: string) => zeilen.find((z) => z.label.startsWith(label))?.wert ?? "";
  const name = BS ? BS.name : llcVollname(llc.wunsch);
  const honorar = RA ? kapitalCStaffelHonorarCents(RA.gewaehltUsd, k.kursUsdJeEur, RA.staffel) : null;
  const honorarZeile = zeilen.find((z) => z.wert.includes("Erfolgshonorar"));
  const eurAus = (t: string) => t.match(/[\d.]+(?:,\d{2})?\s€/)?.[0] ?? "";
  const buergschaft = !!honorarZeile && /Bürgschaft/.test(honorarZeile.label);
  const kosten = pruefKostenAbsaetze({
    annahme: heuteCents != null ? kapitalCEur(heuteCents) : eurAus(wert("Fällig mit unserer")),
    leistung: pruefLeistungsText({ bestand: !!BS, karte, fastTrack: !!F && ft }),
    zahlbar: A.unterKnopf.match(/zahlbar (.+?) per Überweisung/)?.[1] ?? "sofort",
    honorar: honorarZeile ? (honorar != null ? kapitalCEur(honorar) : eurAus(honorarZeile.wert)) : null, buergschaft, honorarTage: sicht.phasen?.honorarTage ?? undefined,
    honorarWann: !honorarZeile ? "" : buergschaft ? `${BS ? "nach der Übernahme und " : ""}mit der Ausstellung der Bürgschaft für Ihre Finanzierung` : honorarZeile.label.charAt(0).toLowerCase() + honorarZeile.label.slice(1),
    jahr: eurAus(wert("Ab dem zweiten")),
  });
  const widerruf = useMemo(() => globalWiderrufsbelehrung("de", S.widerruf.hotline ? "hotline" : "alt"), [S.widerruf.hotline]);
  const schnellPreis = F ? kapitalCEur(F.heuteCents.mit - F.heuteCents.ohne) : "";
  const staatHier = sicht.phasen?.staat ?? "";

  const zurueck = () => { if (lauf) { seitenWechsel("zurueck", () => setLauf(null)); return; } const i = FOLGE.indexOf(schritt); if (i > 0) window.history.back(); };

  return (
    <div className="ph-seite" data-fiaon="pruefung-phasen" data-schritt={lauf ? `lauf-${lauf.art}` : schritt}>
      <header className="ph-kopf">
        <div className="ph-kopf-zeile"><Marke /><p className="ph-sicher" data-fiaon="pruef-gespeichert" data-stand={gespeichert}>{gespeichert === "gespeichert" ? <><Haken groesse={13} />Automatisch gespeichert</> : gespeichert === "offen" ? "Speichert, sobald Sie wieder Netz haben" : <><Schloss />{T.sicher}</>}</p></div>
        {WEG_FEIN && !lauf && <Bogen art="kopf" legt={nachLauf.current} halte={HALTE} t={nr < 0 ? 0 : (nr + ANTEIL[schritt]) / 4} />}
        <ol className="ph-leiste" aria-label="Ihre Schritte">
          <li className="da"><span className="ph-leiste-strich" aria-hidden="true" /><span className="ph-leiste-text">{T.anfrage}</span></li>
          {PRUEF_LEISTE.map((l, i) => { const da = i < nr, jetzt = i === nr, teil = da ? 1 : jetzt ? (lauf?.ergebnis ? Math.max(0.96, ANTEIL[schritt]) : ANTEIL[schritt]) : 0; return (
            <li key={l.phase} className={da ? "da" : jetzt ? "jetzt" : ""} aria-current={jetzt ? "step" : undefined}><span className="ph-leiste-strich" aria-hidden="true" style={{ ["--teil" as string]: teil }} /><span className="ph-leiste-text">{l.kurz}</span></li>
          ); })}
        </ol>
      </header>

      <main className="ph-mitte" ref={kopf} tabIndex={-1}>
        <input className="ph-falle" tabIndex={-1} autoComplete="off" aria-hidden="true" value={falle} onChange={(e) => setFalle(e.target.value)} name="firma_webseite" />
        {nurSchau || team ? <p className="ph-willkommen intern" data-fiaon="pruef-intern">{nurSchau ? PRUEF_LEITUNG_HINWEIS : PRUEF_TEAM_HINWEIS}</p>
          : willkommen && !lauf && <p className="ph-willkommen" role="status" data-fiaon="pruef-willkommen"><Haken />{PRUEF_WILLKOMMEN}</p>}

        {lauf ? (
          <section className="ph-karte" id={`phase-pruefung-${lauf.art}`} aria-label={`Prüfung ${PRUEF_LEISTE[Math.max(0, nr)].kurz}`}>
            <PruefLauf key={lauf.art} lauf={lauf} knopf={lauf.art === "kapital" ? "Zur Unterschrift" : T.weiter}
              onWeiter={() => (lauf.art === "person" ? nachPerson() : gehe(lauf.art === "gesellschaft" ? "leistungen" : "unterschrift"))} />
          </section>
        ) : schritt === "start" ? (
          <section className="ph-karte ph-start" id="phase-start" aria-label="Start der Prüfung">
            <p className="ph-auge">{T.start.auge}<span className="ph-vorgang">Vorgang {sicht.ref}</span></p>
            <h1 className="ph-titel">{sicht.kundeAnrede.replace(/,\s*$/, "")},<br />{T.start.titel.charAt(0).toLowerCase() + T.start.titel.slice(1)}</h1>
            <p className="ph-text gross">{T.start.text}</p>
            <ul className="ph-vorschau">{T.start.punkte.map((p, i) => <li key={p} style={{ animationDelay: `${0.35 + i * 0.12}s` }}><span>{i + 1}</span>{p}</li>)}</ul>
            <button type="button" className="ph-knopf" onClick={() => gehe(weiterBei ?? "person")} data-fiaon="pruef-start">{weiterBei ? T.start.weiter : T.start.knopf}</button>
            <p className="ph-unter">{T.start.dauer}</p>
          </section>
        ) : schritt === "person" ? (
          <section className="ph-karte" id="phase-person" aria-label="Ihre Person">
            <form onSubmit={personWeiter} noValidate>
              <h1 className="ph-titel klein">{T.person.titel}</h1><p className="ph-text">{T.person.text}</p>
              <div className="ph-felder">
                <Feld id="ph-vorname" titel={T.person.vorname} fehler={feldFehler.vorname}><input id="ph-vorname" value={werte.vorname} autoComplete="given-name" maxLength={80} aria-invalid={!!feldFehler.vorname || undefined} onChange={(e) => nameTippen({ vorname: e.target.value })} /></Feld>
                <Feld id="ph-nachname" titel={T.person.nachname} fehler={feldFehler.nachname}><input id="ph-nachname" value={werte.nachname} autoComplete="family-name" maxLength={80} aria-invalid={!!feldFehler.nachname || undefined} onChange={(e) => nameTippen({ nachname: e.target.value })} onBlur={() => setNachGeprueft(werte.nachname)} /></Feld>
                <Feld id="ph-geburtsdatum" titel={T.person.geburtsdatum} fehler={feldFehler.geburtsdatum} breit><input id="ph-geburtsdatum" value={geboren} inputMode="numeric" autoComplete="bday" placeholder="TT.MM.JJJJ" maxLength={10} aria-invalid={!!feldFehler.geburtsdatum || undefined} onChange={(e) => setGeboren(datumTippen(e.target.value, geboren))} /></Feld>
              </div>
              {nameFraglich(nachGeprueft) && <>
                <label className={`ph-zusatz${nameOk ? " an" : ""}${feldFehler.nameok && !nameOk ? " fehlt" : ""}`} data-fiaon="pruef-name-wie-pass"><input id="ph-nameok" type="checkbox" checked={nameOk} aria-invalid={(!!feldFehler.nameok && !nameOk) || undefined} aria-describedby={feldFehler.nameok && !nameOk ? "ph-nameok-f" : undefined} onChange={(e) => setNameOk(e.target.checked)} /><span className="ph-kasten" aria-hidden="true"><Haken /></span><span>{NAME_TEXTE.frage} {NAME_TEXTE.grund}</span></label>
                {feldFehler.nameok && !nameOk && <p className="ph-feld-fehler" id="ph-nameok-f" role="alert">{feldFehler.nameok}</p>}
              </>}
              {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
              <div className="ph-fuss-knoepfe"><button type="submit" className="ph-knopf">{T.weiter}</button></div>
            </form>
          </section>
        ) : schritt === "anschrift" ? (
          <section className="ph-karte" id="phase-anschrift" aria-label="Ihre Anschrift">
            <form onSubmit={anschriftWeiter} noValidate>
              <h1 className="ph-titel klein">{T.person.adresseTitel}</h1><p className="ph-text">{T.person.adresseText}</p>
              <div className="ph-laender" role="radiogroup" aria-label={T.person.land}>
                {(AG?.texte.laender ?? []).map((l) => <button key={l.wert} type="button" role="radio" aria-checked={werte.land === l.wert} className={werte.land === l.wert ? "an" : ""} onClick={() => setWerte({ ...werte, land: l.wert as Werte["land"] })}>{l.text}</button>)}
              </div>
              <div className="ph-felder">
                <Anschrift wert={werte.strasse} land={werte.land} fehler={feldFehler.strasse ?? null} onTippen={(v) => setWerte((w) => ({ ...w, strasse: v }))}
                  onWahl={(v, strasse) => { setWerte((w) => ({ ...w, strasse, plz: v.plz || w.plz, ort: v.ort, land: v.land })); setFeldFehler({}); }} />
                <Feld id="ph-plz" titel={T.person.plz} fehler={feldFehler.plz}><input id="ph-plz" value={werte.plz} inputMode="numeric" autoComplete="postal-code" maxLength={5} aria-invalid={!!feldFehler.plz || undefined} onChange={(e) => setWerte({ ...werte, plz: e.target.value })} /></Feld>
                <Feld id="ph-ort" titel={T.person.ort} fehler={feldFehler.ort}><input id="ph-ort" value={werte.ort} autoComplete="address-level2" maxLength={90} aria-invalid={!!feldFehler.ort || undefined} onChange={(e) => setWerte({ ...werte, ort: e.target.value })} /></Feld>
              </div>
              {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
              <div className="ph-fuss-knoepfe"><button type="submit" className={`ph-knopf${sendet ? " sendet" : ""}`} disabled={sendet} data-fiaon="pruef-person">{T.person.knopf}</button><button type="button" className="ph-leise" onClick={zurueck}>{T.zurueck}</button></div>
            </form>
          </section>
        ) : schritt === "handy" ? (
          <section className="ph-karte" id="phase-handy" aria-label="Ihre Handynummer">
            {handy.stand === "fertig" ? (
              <div className="ph-bestaetigt ph-auf">
                <span className="ph-siegel" aria-hidden="true"><Haken groesse={34} /></span>
                <h1 className="ph-titel klein" aria-live="polite">{T.handy.fertig}</h1><p className="ph-text">{handy.maske}</p>
                <button type="button" className="ph-knopf" autoFocus onClick={() => gehe("vorhaben")} data-fiaon="pruef-handy-weiter">{T.handy.weiter}</button>
              </div>
            ) : handy.stand === "code" ? (
              <form onSubmit={(e) => { e.preventDefault(); void codePruefen(handy.code); }} noValidate>
                <h1 className="ph-titel klein">{T.handy.codeTitel}</h1><p className="ph-text">{T.handy.codeText(handy.maske ?? "Ihre Nummer")}</p>
                <div className={`ph-code${feldFehler.code ? " fehlt" : ""}`}>
                  <label htmlFor="ph-code">{T.handy.code}</label>
                  <input id="ph-code" value={handy.code} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6} autoFocus disabled={sendet} placeholder="······" aria-invalid={!!feldFehler.code || undefined} aria-describedby={feldFehler.code ? "ph-code-f" : undefined}
                    onChange={(e) => { const c = e.target.value.replace(/\D/g, "").slice(0, 6); setHandy((h) => ({ ...h, code: c })); setFeldFehler({}); if (c.length === 6) void codePruefen(c); }} />
                  {feldFehler.code && <p className="ph-feld-fehler" id="ph-code-f" role="alert">{feldFehler.code}</p>}
                </div>
                {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
                <div className="ph-fuss-knoepfe">
                  <button type="submit" className={`ph-knopf${sendet ? " sendet" : ""}`} disabled={sendet || handy.code.length !== 6} data-fiaon="pruef-code">{T.handy.pruefen}</button>
                  <button type="button" className="ph-leise" disabled={warte > 0 || sendet} onClick={() => void codeHolen()}>{warte > 0 ? T.handy.wartet(warte) : T.handy.nochmal}</button>
                  <button type="button" className="ph-leise" disabled={sendet} onClick={() => { setHandy((h) => ({ ...h, stand: "nummer", eigene: true, code: "" })); setFeldFehler({}); setFehler(""); window.setTimeout(() => document.getElementById("ph-handy")?.focus(), 30); }} data-fiaon="pruef-andere-nummer">{T.handy.andere}</button>
                  {(ohneCode || warte === 0) && <button type="button" className="ph-leise" disabled={sendet} onClick={() => void ohneCodeWeiter()} data-fiaon="pruef-ohne-code">{T.handy.ohne}</button>}
                </div>
                <p className="ph-unter ph-schutz"><Schloss />{T.handy.bild}</p>
              </form>
            ) : (
              <form onSubmit={codeHolen} noValidate>
                <h1 className="ph-titel klein">{T.handy.titel}</h1><p className="ph-text">{T.handy.text}</p>
                {!handy.eigene && handy.maske ? (
                  <div className="ph-nummer"><span>{T.handy.anLabel}</span><b>{handy.maske}</b><button type="button" className="ph-link" onClick={() => { setHandy((h) => ({ ...h, eigene: true })); window.setTimeout(() => document.getElementById("ph-handy")?.focus(), 30); }}>{T.handy.andere}</button>{feldFehler.handy && <p className="ph-feld-fehler" role="alert">{feldFehler.handy}</p>}</div>
                ) : (
                  <div className="ph-felder"><Feld id="ph-handy" titel={T.handy.nummer} fehler={feldFehler.handy} breit><input id="ph-handy" type="tel" value={handy.nummer} inputMode="tel" autoComplete="tel" maxLength={40} placeholder={werte.land === "AT" ? "0664 1234567" : werte.land === "CH" ? "079 123 45 67" : "0151 12345678"} aria-invalid={!!feldFehler.handy || undefined} onChange={(e) => { setHandy((h) => ({ ...h, nummer: e.target.value })); setFeldFehler({}); }} /></Feld></div>
                )}
                {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
                <div className="ph-fuss-knoepfe">
                  <button type="submit" className={`ph-knopf${sendet ? " sendet" : ""}`} disabled={sendet} data-fiaon="pruef-code-senden">{sendet ? T.handy.sendet : T.handy.senden}</button>
                  {ohneCode && <button type="button" className="ph-leise" disabled={sendet} onClick={() => void ohneCodeWeiter()} data-fiaon="pruef-ohne-code">{T.handy.ohneKurz}</button>}
                  <button type="button" className="ph-leise" onClick={zurueck}>{T.zurueck}</button>
                </div>
              </form>
            )}
          </section>
        ) : schritt === "vorhaben" ? (
          <section className="ph-karte" id="phase-vorhaben" aria-label="Ihr Vorhaben">
            <form onSubmit={vorhabenWeiter} noValidate>
              <h1 className="ph-titel klein">{T.vorhaben.titel}</h1><p className="ph-text">{T.vorhaben.text}</p>
              <Auswahl id="ph-branche" titel={T.vorhaben.branche} liste={PRUEF_BRANCHEN} wert={[vorhaben.branche]} fehler={feldFehler.branche} onWahl={(w) => { setVorhaben((v) => ({ ...v, branche: w[0] })); setFeldFehler({}); if (!vorhaben.zwecke.length) sanftZu("ph-zwecke"); }} />
              <Auswahl id="ph-zwecke" titel={T.vorhaben.zweck} hinweis={T.vorhaben.zweckHinweis} liste={PRUEF_ZWECKE} wert={vorhaben.zwecke} mehrere fehler={feldFehler.zwecke} onWahl={(w) => { setVorhaben((v) => ({ ...v, zwecke: w })); setFeldFehler({}); }} />
              {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
              <div className="ph-fuss-knoepfe"><button type="submit" className={`ph-knopf${sendet ? " sendet" : ""}`} disabled={sendet} data-fiaon="pruef-vorhaben">{T.vorhaben.knopf}</button><button type="button" className="ph-leise" onClick={zurueck}>{T.zurueck}</button></div>
            </form>
          </section>
        ) : schritt === "zahlen" ? (
          <section className="ph-karte" id="phase-zahlen" aria-label="Ihre Zahlen">
            <form onSubmit={zahlenWeiter} noValidate>
              <h1 className="ph-titel klein">{T.zahlen.titel}</h1><p className="ph-text">{T.zahlen.text}</p>
              <Auswahl id="ph-umsatz" titel={T.zahlen.umsatz} liste={PRUEF_UMSATZ} wert={[zahlen.umsatz]} fehler={feldFehler.umsatz} onWahl={(w) => { setZahlen((z) => ({ ...z, umsatz: w[0] })); setFeldFehler({}); if (!zahlen.einkommen) sanftZu("ph-einkommen"); }} />
              <Auswahl id="ph-einkommen" titel={T.zahlen.einkommen} liste={PRUEF_EINKOMMEN} wert={[zahlen.einkommen]} fehler={feldFehler.einkommen} onWahl={(w) => { setZahlen((z) => ({ ...z, einkommen: w[0] })); setFeldFehler({}); if (zahlen.kredite === null) sanftZu("ph-kredite"); }} />
              <Auswahl id="ph-kredite" titel={T.zahlen.kredite} liste={[{ wert: "nein", text: T.zahlen.nein }, { wert: "ja", text: T.zahlen.ja }]} wert={[zahlen.kredite === null ? "" : zahlen.kredite ? "ja" : "nein"]} fehler={feldFehler.kredite} onWahl={(w) => { setZahlen((z) => ({ ...z, kredite: w[0] === "ja" })); setFeldFehler({}); sanftZu("ph-zahlen-weiter", 260); }} />
              {zahlen.kredite && (
                <div className="ph-felder ph-auf">
                  {([["rateEur", T.zahlen.rate], ["restEur", T.zahlen.rest]] as const).map(([feld, titel]) => (
                    <Feld key={feld} id={`ph-${feld}`} titel={titel} fehler={feldFehler[feld]}><span className="ph-euro"><input id={`ph-${feld}`} value={zahlen[feld]} inputMode="numeric" autoComplete="off" maxLength={14} placeholder={feld === "rateEur" ? T.zahlen.platz : "z. B. 12.000"} aria-invalid={!!feldFehler[feld] || undefined}
                      onChange={(e) => { setZahlen((z) => ({ ...z, [feld]: e.target.value })); setFeldFehler({}); }} onBlur={() => setZahlen((z) => { const n = euroLesen(z[feld]); return n === null ? z : { ...z, [feld]: n.toLocaleString("de-DE") }; })} /><em aria-hidden="true">€</em></span></Feld>
                  ))}
                </div>
              )}
              {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
              <div className="ph-fuss-knoepfe"><button type="submit" className={`ph-knopf${sendet ? " sendet" : ""}`} disabled={sendet} id="ph-zahlen-weiter" data-fiaon="pruef-zahlen">{T.zahlen.knopf}</button><button type="button" className="ph-leise" onClick={zurueck}>{T.zurueck}</button></div>
            </form>
          </section>
        ) : schritt === "gesellschaft" ? (
          <section className="ph-karte" id="phase-gesellschaft" aria-label="Ihre Gesellschaft">
            <form onSubmit={gesellschaftWeiter} noValidate>
              <h1 className="ph-titel klein">{T.gesellschaft.titel}</h1>
              <div className="ph-wahl" role="radiogroup" aria-label={T.gesellschaft.titel}>
                {([["neu", T.gesellschaft.neu, T.gesellschaft.neuText], ["bestand", T.gesellschaft.bestand, T.gesellschaft.bestandText]] as const).map(([w, titel, text]) => (
                  <button key={w} type="button" role="radio" aria-checked={art === w} className={art === w ? "an" : ""} disabled={!selbstBestand && !!BS && w === "neu"} data-fiaon={`pruef-art-${w}`}
                    onClick={() => { setArt(w); setFeldFehler({}); setFehler(""); sanftZu(w === "neu" ? "ph-staaten" : "ph-gesellschaft-weiter", 260); }}><span className="ph-wahl-punkt" aria-hidden="true"><Haken /></span><b>{titel}</b><span>{text}</span></button>
                ))}
              </div>
              {art === "neu" && (
                <div className={`ph-auf ph-staaten${feldFehler.staaten ? " fehlt" : ""}`} id="ph-staaten" tabIndex={-1}>
                  <h2 className="ph-h2">{T.gesellschaft.staatTitel}</h2><p className="ph-text">{T.gesellschaft.staatText}</p>
                  <div className="ph-wahl" role="radiogroup" aria-label={T.gesellschaft.staatTitel}>
                    {PRUEF_STAATEN.map((x) => { const an = staat === x.schluessel; return (
                      <button key={x.schluessel} type="button" role="radio" aria-checked={an} className={`ph-staat${an ? " an" : ""}`} data-fiaon={`pruef-staat-${x.schluessel}`} onClick={() => { setStaat(x.schluessel); setFeldFehler({}); setFehler(""); sanftZu("ph-gesellschaft-weiter", 320); }}>
                        <span className="ph-wahl-punkt" aria-hidden="true"><Haken /></span>
                        <span className="ph-staat-kurz" aria-hidden="true">{x.kurz}</span>
                        <span className="ph-staat-kopf"><b>{x.name}</b><span>{x.fuer}</span></span>
                        {an && <span className="ph-staat-mehr">{x.plus.map((s) => <span key={s} className="plus"><i aria-hidden="true"><Haken groesse={10} /></i><em className="ph-nur-ton">Vorteil: </em>{s}</span>)}{x.zeit && <span className="zeit"><i aria-hidden="true"><Uhr /></i>{x.zeit}</span>}{x.minus && <span className="minus"><i aria-hidden="true" /><em className="ph-nur-ton">Nachteil: </em>{x.minus}</span>}</span>}
                      </button>
                    ); })}
                  </div>
                  {feldFehler.staaten && <p className="ph-feld-fehler" role="alert">{feldFehler.staaten}</p>}
                </div>
              )}
              {art === "bestand" && (
                <div className="ph-auf">
                  <h2 className="ph-h2">{T.gesellschaft.bestandTitel}</h2>
                  {BS && !selbstBestand ? <p className="ph-fest">{BS.name}<span>{BS.bundesstaat}</span></p> : (
                    <div className="ph-felder">
                      <Feld id="ph-bestandName" titel={T.gesellschaft.bestandName} fehler={feldFehler.bestandName} breit><input id="ph-bestandName" value={bestand.name} placeholder={T.gesellschaft.bestandNamePlatz} autoComplete="organization" maxLength={110} onChange={(e) => setBestand({ ...bestand, name: e.target.value })} /></Feld>
                      <Feld id="ph-bestandStaat" titel={T.gesellschaft.bestandStaat} fehler={feldFehler.bestandStaat}><select id="ph-bestandStaat" value={bestand.bundesstaat} onChange={(e) => setBestand({ ...bestand, bundesstaat: e.target.value })}><option value="">Bitte wählen</option>{US_STAATEN.map((s) => <option key={s}>{s}</option>)}</select></Feld>
                      <Feld id="ph-bestandSeit" titel={T.gesellschaft.bestandSeit} fehler={feldFehler.bestandSeit}>
                        <input id="ph-bestandSeit" inputMode="numeric" placeholder="MM.JJJJ" maxLength={7} value={bestand.eingetragenAm.includes("-") ? bestand.eingetragenAm.split("-").reverse().join(".") : bestand.eingetragenAm}
                          onChange={(e) => { const n = e.target.value.replace(/\D/g, "").slice(0, 6); const t = n.length > 2 ? `${n.slice(0, 2)}.${n.slice(2)}` : n; setBestand({ ...bestand, eingetragenAm: n.length === 6 ? `${n.slice(2)}-${n.slice(0, 2)}` : t }); }} />
                      </Feld>
                    </div>
                  )}
                </div>
              )}
              {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
              <div className="ph-fuss-knoepfe"><button type="submit" className={`ph-knopf${sendet ? " sendet" : ""}`} disabled={sendet || !art} id="ph-gesellschaft-weiter" data-fiaon="pruef-gesellschaft">{art === "neu" ? T.weiter : T.gesellschaft.knopf}</button><button type="button" className="ph-leise" onClick={zurueck}>{T.zurueck}</button></div>
            </form>
          </section>
        ) : schritt === "name" ? (
          <section className="ph-karte" id="phase-name" aria-label="Name Ihrer Gesellschaft">
            <form onSubmit={gesellschaftWeiter} noValidate>
              <h1 className="ph-titel klein">{T.gesellschaft.nameTitel}</h1><p className="ph-text">{T.gesellschaft.nameText}</p>
              <Feld id="ph-wunsch" titel={T.gesellschaft.namePlatz} fehler={feldFehler.wunsch ?? (wunschFehler && llc.wunsch && wunschFehler !== BEGLEIT_LLC_TEXTE.kurz ? wunschFehler : null)} breit>
                <span className="ph-llc"><input id="ph-wunsch" value={llc.wunsch} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={84} onChange={(e) => { setLlc({ ...llc, wunsch: e.target.value }); setFeldFehler({}); }} /><em aria-hidden="true">LLC</em></span>
              </Feld>
              <div className="ph-chips" id="ph-namen" aria-label={T.gesellschaft.vorschlaege}>{namensVorschlaege(werte.nachname).map((v) => <button key={v} type="button" className={llcVollname(llc.wunsch) === llcVollname(v) ? "an" : ""} onClick={() => { setLlc({ ...llc, wunsch: v }); setFeldFehler({}); }}>{v}</button>)}</div>
              {!ausweichAuf ? <button type="button" className="ph-link" onClick={() => setAusweichAuf(true)}>{T.gesellschaft.ausweich}</button> : (
                <div className="ph-felder ph-auf">
                  <p className="ph-text breit">{T.gesellschaft.ausweichText}</p>
                  <Feld id="ph-alternative1" titel={T.gesellschaft.ausweich1} fehler={feldFehler.alternative1}><input id="ph-alternative1" value={llc.alternative1} autoComplete="off" maxLength={84} onChange={(e) => setLlc({ ...llc, alternative1: e.target.value })} /></Feld>
                  <Feld id="ph-alternative2" titel={T.gesellschaft.ausweich2} fehler={feldFehler.alternative2}><input id="ph-alternative2" value={llc.alternative2} autoComplete="off" maxLength={84} onChange={(e) => setLlc({ ...llc, alternative2: e.target.value })} /></Feld>
                </div>
              )}
              {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
              <div className="ph-fuss-knoepfe"><button type="submit" className={`ph-knopf${sendet ? " sendet" : ""}`} disabled={sendet} data-fiaon="pruef-name">{T.gesellschaft.knopf}</button><button type="button" className="ph-leise" onClick={zurueck}>{T.zurueck}</button></div>
            </form>
          </section>
        ) : schritt === "leistungen" ? (
          <section className="ph-karte" id="phase-leistungen" aria-label="US-Bankkonto und US-Kreditkarte">
            <form onSubmit={leistungenWeiter} noValidate>
              <h1 className="ph-titel klein">{T.leistungen.titel}</h1><p className="ph-text">{T.leistungen.text}</p>
              <div className="ph-leistungen">
                <div className="ph-leistung an fest" data-fiaon="pruef-leistung-konto"><span className="ph-kasten" aria-hidden="true"><Haken /></span><Bankhaus /><b>{T.leistungen.konto}</b><em>{T.leistungen.kontoMarke}</em><span className="ph-leistung-text">{T.leistungen.kontoText}</span></div>
                <button type="button" role="checkbox" aria-checked={karte} className={`ph-leistung${karte ? " an" : ""}`} data-fiaon="pruef-leistung-karte" onClick={() => setKarte(!karte)}><span className="ph-kasten" aria-hidden="true"><Haken /></span><Karte /><b>{T.leistungen.karte}</b><span className="ph-leistung-text">{T.leistungen.karteText}</span></button>
              </div>
              {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
              <div className="ph-fuss-knoepfe"><button type="submit" className={`ph-knopf${sendet ? " sendet" : ""}`} disabled={sendet} data-fiaon="pruef-leistungen">{T.leistungen.knopf}</button><button type="button" className="ph-leise" onClick={zurueck}>{T.zurueck}</button></div>
            </form>
          </section>
        ) : schritt === "kapital" ? (
          <section className="ph-karte" id="phase-kapital" aria-label="Ihr Kapital">
            <form onSubmit={kapitalWeiter} noValidate>
              <h1 className="ph-titel klein">{T.kapital.titel}</h1><p className="ph-text">{RA ? T.kapital.text : "So haben wir es mit Ihnen besprochen."}</p>
              <p className="ph-betrag"><b><Zahl text={RA ? kapitalCUsd(usd) : kapitalCEur(cents)} /></b>{RA && <span>rund {kapitalCEur(Math.round(cents / 100_000) * 100_000)}</span>}</p>
              {RA && (
                <div className="ph-regler">
                  <input type="range" min={RA.minUsd} max={RA.maxUsd} step={RA.schrittUsd} value={usd} aria-label="Ihr Kapital in US-Dollar" aria-valuetext={kapitalCUsd(usd)} onChange={(e) => setUsd(Number(e.target.value))}
                    style={{ ["--stand" as string]: `${((usd - RA.minUsd) / Math.max(1, RA.maxUsd - RA.minUsd)) * 100}%` }} />
                  <p><span>{kapitalCUsd(RA.minUsd)}</span><span>{kapitalCUsd(RA.maxUsd)}</span></p>
                </div>
              )}
              <h2 className="ph-h2">{T.kapital.laufzeit}</h2>
              <div className="ph-chips ph-jahre" role="radiogroup" aria-label={T.kapital.laufzeit}>
                {laufzeiten.filter((j) => [5, 7, 10, 12, 15].includes(j) || j === jahre).map((j) => <button key={j} type="button" role="radio" aria-checked={jahre === j} className={jahre === j ? "an" : ""} onClick={() => setJahre(j)}>{WEG_FEIN ? <><b>{j}</b> <span>Jahre</span></> : <>{j} Jahre</>}</button>)}
              </div>
              <div className="ph-rate"><span>{T.kapital.rate}</span><b><Zahl text={kapitalCEurCent(plan.monatsrateCents)} /></b><small>{T.kapital.rateSub(String(k.ratenfreiMonate))}</small></div>
              <div className="ph-konditionen" data-fiaon="pruef-konditionen">
                <h2 className="ph-h2">{T.kapital.konditionenTitel}</h2><p className="ph-text">{T.kapital.konditionenText}</p>
                <ol>{pruefKonditionen(k, jahre).map((x) => <li key={x.wann} className="ph-kondition"><span>{x.wann}</span><b>{x.was}</b><small>{x.text}</small></li>)}</ol>
              </div>
              <div className="ph-refunding" data-fiaon="pruef-refunding">
                <h2 className="ph-h2">{T.kapital.refundingTitel}</h2>
                <div className="ph-stufen" aria-hidden="true">
                  <p style={{ ["--h" as string]: "46%" }}><i /><b>{RA ? kapitalCUsd(usd) : kapitalCEur(cents)}</b><span>{T.kapital.refundingHeute}</span></p>
                  <p style={{ ["--h" as string]: "92%" }}><i /><b>{RA ? kapitalCUsd(usd * 2) : kapitalCEur(cents * 2)}</b><span>{T.kapital.refundingDann}</span></p>
                </div>
                <p className="ph-text">{T.kapital.refundingText}</p>
              </div>
              {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
              <div className="ph-fuss-knoepfe"><button type="submit" className={`ph-knopf${sendet ? " sendet" : ""}`} disabled={sendet} data-fiaon="pruef-kapital">{T.kapital.knopf}</button><button type="button" className="ph-leise" onClick={zurueck}>{T.zurueck}</button></div>
            </form>
          </section>
        ) : (
          <section className="ph-karte ph-ende" id="phase-unterschrift" aria-label="Unterschrift und Start">
            <p className="ph-auge gut"><Haken /> {T.unterschrift.auge}</p>
            <h1 className="ph-titel klein">{T.unterschrift.titel}</h1><p className="ph-text">{T.unterschrift.text}</p>
            <dl className="ph-uebersicht">
              <div><dt>Sie</dt><dd>{werte.vorname} {werte.nachname}<button type="button" className="ph-link" onClick={() => gehe("person")}>{T.unterschrift.aendern}</button></dd></div>
              {vorhaben.branche && vorhaben.zwecke.length > 0 && <div><dt>Vorhaben</dt><dd>{vorhabenSatz(vorhaben)}<button type="button" className="ph-link" onClick={() => gehe("vorhaben")}>{T.unterschrift.aendern}</button></dd></div>}
              <div><dt>Gesellschaft</dt><dd>{name}{staatHier ? `, ${staatHier}` : ""}<button type="button" className="ph-link" onClick={() => gehe("gesellschaft")}>{T.unterschrift.aendern}</button></dd></div>
              <div><dt>Konto und Karte</dt><dd>{leistungenText({ konto: true, karte })}<button type="button" className="ph-link" onClick={() => gehe("leistungen")}>{T.unterschrift.aendern}</button></dd></div>
              <div><dt>Kapital</dt><dd>{RA ? kapitalCUsd(RA.gewaehltUsd) : kapitalCEur(cents)} · {jahre} Jahre · {kapitalCEurCent(plan.monatsrateCents)} im Monat<button type="button" className="ph-link" onClick={() => gehe("kapital")}>{T.unterschrift.aendern}</button></dd></div>
              <div><dt>Ihre Verantwortung</dt><dd>Zahlt Ihre Gesellschaft nicht und springt unsere Bürgin ein, ersetzen Sie ihr den Betrag persönlich.</dd></div>
            </dl>
            <button type="button" className="ph-link" aria-expanded={allesAuf} onClick={() => setAllesAuf(!allesAuf)}>{allesAuf ? T.unterschrift.allesZu : T.unterschrift.alles}</button>
            {allesAuf && <div className="ph-auf"><dl className="ph-uebersicht fein">{zeilen.map((z) => <div key={z.label}><dt>{z.label}</dt><dd>{z.wert}</dd></div>)}</dl></div>}
            <div className="ph-lesen">
              <button type="button" onClick={() => leser.current?.(null)}>{T.unterschrift.lesen}</button>
              <button type="button" aria-expanded={textAuf === "info"} onClick={() => setTextAuf(textAuf === "info" ? null : "info")}>{T.unterschrift.angaben}</button>
              {!S.widerruf.aus && <button type="button" aria-expanded={textAuf === "widerruf"} onClick={() => setTextAuf(textAuf === "widerruf" ? null : "widerruf")}>{T.unterschrift.widerruf}</button>}
            </div>
            {textAuf === "info" && <dl className="ph-uebersicht ph-auf fein">{S.informationen.zeilen.map((z) => <div key={z.titel}><dt>{z.titel}</dt><dd>{z.text}</dd></div>)}</dl>}
            {!S.widerruf.aus && textAuf === "widerruf" && <div className="ph-belehrung ph-auf">{widerruf.abschnitte.map((a) => <div key={a.h}><h3>{a.h}</h3>{a.absaetze.map((x) => <p key={x.slice(0, 40)}>{x}</p>)}</div>)}<h3>{widerruf.formular.titel}</h3><p>{widerruf.formular.hinweis}</p><p>{widerruf.formular.an}</p><ul>{widerruf.formular.zeilen.map((z) => <li key={z}>{z}</li>)}</ul></div>}
            <div className="ph-leser-halter"><VertragsLeser v={S.vertrag} html={sicht.html} annehmen={{ knopf: "Zur Unterschrift", satz: "Ihre Prüfung starten Sie auf der Seite mit Ihrer Unterschrift.", onAnnehmen: () => document.getElementById("gaf-unterschrift")?.scrollIntoView({ block: "center" }) }} pdfs={sicht.vertragPdf ? [{ titel: "Vertrag (PDF)", href: sicht.vertragPdf }] : []} oeffner={leser} huelle="ph-leser" /></div>

            {F && <label className={`ph-schnell${ft ? " an" : ""}`} data-fiaon="pruef-fast-track"><input type="checkbox" checked={ft} onChange={(e) => setFt(e.target.checked)} /><Blitz /><span className="ph-schnell-text"><b>{T.unterschrift.schnell(schnellPreis)}</b><span>{pruefFastTrackText(staatHier)}</span><em>{ft ? T.unterschrift.schnellAn : T.unterschrift.schnellKnopf}</em></span><span className="ph-kasten" aria-hidden="true"><Haken /></span></label>}
            <UnterschriftFeld key={`sig-${sicht.textHash}`} t={A.unterschrift} fehlt={zeigeFehlt && !sig.da} gesperrt={nurSchau || team} onAenderung={setSig} zusatz={<p className="ph-bestaetigung">{A.gelesenVorsatz} „{A.gelesen}“</p>} />
            {!S.widerruf.aus && <label id="ph-sofort" className={`ph-zusatz ph-sofort${sofort ? " an" : ""}${zeigeFehlt && !sofort ? " fehlt" : ""}`}><input type="checkbox" checked={sofort} onChange={(e) => setSofort(e.target.checked)} /><span className="ph-kasten" aria-hidden="true"><Haken /></span><span>{A.sofort}</span></label>}
            <div className="ph-kosten" data-fiaon="pruef-kosten">{kosten.map((x) => <p key={x.slice(0, 24)}>{x}</p>)}</div>
            {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
            <button type="button" className={`ph-knopf gross${sendet ? " sendet" : ""}`} onClick={starten} aria-busy={sendet || undefined} data-fiaon="pruef-unterschreiben">{sendet ? A.knopfSendet : A.knopf}</button>
            <button type="button" className="ph-leise" onClick={zurueck}>{T.zurueck}</button>
          </section>
        )}
      </main>

      <footer className="ph-fuss">
        <p>{T.hilfe} <a href={`tel:${hotline.tel}`}>{hotline.anzeige}</a></p>
        {!vorfuehrung && <p><a href="?ansicht=alles">{T.ansichtAlles}</a></p>}
        {!vorfuehrung && <p>{PRUEF_SPEICHER_HINWEIS}</p>}
        {(schritt === "start" || schritt === "unterschrift") && <p>{ANGEBOT_AUFRUF_HINWEIS}</p>}
        <p>{T.rolle} FIAON LTD, London · <a href="/impressum?bereich=business">Impressum</a> · <a href="/datenschutz?bereich=business">Datenschutz</a></p>
      </footer>
    </div>
  );
}

/** E-665: nach dem Start — „Ihre Prüfung läuft“ und die Wahl der Rückrufzeit. Kein Preis, keine Tabelle: Was jetzt passiert, sonst nichts. */
export interface PhasenEingang { token: string; land: string; zeiten: { wert: string; tag: string; zeit: string; text: string }[]; rueckruf: string | null }
export function PruefEingang({ f, schicken }: { f: { ref: string; email: string; vertragUrl: string | null; phasenEingang: PhasenEingang }; schicken?: PhasenSchicken }) {
  const E = f.phasenEingang, X = T.eingang;
  const [zeiten, setZeiten] = useState(E.zeiten);
  const [gemerkt, setGemerkt] = useState<string | null>(E.rueckruf);
  const [sendet, setSendet] = useState<string | null>(null);
  const [fehler, setFehler] = useState("");
  const hotline = hotlineFuer(E.land || "DE");
  const mitte = useRef<HTMLElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const ruhe = einblenden(mitte.current);
    const vorher = document.title; document.title = T.seitenTitel; document.documentElement.classList.add("fg-dokument", "ph-dokument");
    return () => { ruhe(); document.title = vorher; document.documentElement.classList.remove("fg-dokument", "ph-dokument"); };
  }, []);
  const waehlen = async (w: PhasenEingang["zeiten"][number]) => {
    if (sendet) return; setSendet(w.wert); setFehler("");
    let r: { ok: boolean; j: any };
    if (schicken) r = await schicken("pruef-phase", { phase: "rueckruf", wann: w.wert });
    else try {
      const a = await fetch(`/api/fiaon/global/angebot/${encodeURIComponent(E.token)}/pruef-phase`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phase: "rueckruf", wann: w.wert }) });
      const j = await a.json().catch(() => null); r = { ok: a.ok && !!j?.ok, j };
    } catch { r = { ok: false, j: { error: T.netz } }; }
    setSendet(null);
    if (r.ok) { setGemerkt(String(r.j.text ?? w.text)); return; }
    if (Array.isArray(r.j?.zeiten)) setZeiten(r.j.zeiten);
    setFehler(String(r.j?.error || T.allgemein));
  };
  const tage = zeiten.reduce<{ tag: string; liste: PhasenEingang["zeiten"] }[]>((a, z) => { const l = a[a.length - 1]; if (l?.tag === z.tag) l.liste.push(z); else a.push({ tag: z.tag, liste: [z] }); return a; }, []);
  return (
    <div className="ph-seite" data-fiaon="pruefung-eingang">
      <header className="ph-kopf"><div className="ph-kopf-zeile"><Marke /><p className="ph-sicher"><Schloss />{T.sicher}</p></div></header>
      <main className="ph-mitte" ref={mitte}>
        <section className="ph-karte" aria-label={X.titel}>
          {WEG_FEIN ? <div className="ph-flug ziel" aria-hidden="true"><Bogen art="ziel" t={1} /><Haken groesse={44} /></div> : <span className="ph-siegel links" aria-hidden="true"><Haken groesse={34} /></span>}
          <p className="ph-auge">{X.auge}<span className="ph-vorgang">Vorgang {f.ref}</span></p>
          <h1 className="ph-titel">{X.titel}</h1><p className="ph-text gross">{X.text}</p>
          <ol className="ph-weg">{X.schritte.map((s, i) => <li key={s} className={i === 0 ? "da" : i === 1 ? "jetzt" : ""}><span aria-hidden="true">{i === 0 ? <Haken /> : null}</span>{s}</li>)}</ol>
          <div className="ph-rueckruf" aria-live="polite">
            <h2 className="ph-h2">{gemerkt ? X.gemerkt(gemerkt) : X.wann}</h2>
            {gemerkt ? <button type="button" className="ph-link" onClick={() => setGemerkt(null)}>{X.aendern}</button> : (
              <><p className="ph-text">{X.wannText}</p>
                {tage.map((t) => <div key={t.tag} className="ph-tag"><b>{t.tag}</b><div className="ph-chips">{t.liste.map((z) => <button key={z.wert} type="button" disabled={!!sendet} className={sendet === z.wert ? "an" : ""} onClick={() => void waehlen(z)} data-fiaon="pruef-rueckruf">{z.zeit}</button>)}</div></div>)}</>
            )}
            {fehler && <p className="ph-fehler" role="alert">{fehler}</p>}
          </div>
          <p className="ph-unter ph-links">{X.mail(f.email)}{f.vertragUrl && <> <a href={f.vertragUrl} target="_blank" rel="noreferrer">{X.unterlagen}</a></>}</p>
        </section>
      </main>
      <footer className="ph-fuss"><p>{T.hilfe} <a href={`tel:${hotline.tel}`}>{hotline.anzeige}</a></p><p>{T.rolle} FIAON LTD, London · <a href="/impressum?bereich=business">Impressum</a> · <a href="/datenschutz?bereich=business">Datenschutz</a></p></footer>
    </div>
  );
}

/** E-667: Die Reservierung ist abgelaufen — der Kunde öffnet seine Prüfung selbst noch einmal, statt uns schreiben zu müssen. */
export function PruefWieder({ onOeffnen, sendet }: { onOeffnen: () => void; sendet: boolean }) {
  const W = T.wieder, hotline = hotlineFuer("DE");
  useEffect(() => {
    const vorher = document.title; document.title = T.seitenTitel; document.documentElement.classList.add("fg-dokument", "ph-dokument");
    return () => { document.title = vorher; document.documentElement.classList.remove("fg-dokument", "ph-dokument"); };
  }, []);
  return (
    <div className="ph-seite" data-fiaon="pruefung-wieder">
      <header className="ph-kopf"><div className="ph-kopf-zeile"><Marke /><p className="ph-sicher"><Schloss />{T.sicher}</p></div></header>
      <main className="ph-mitte"><section className="ph-karte" aria-label={W.titel}><div className="ph-start">
        <p className="ph-auge">{W.auge}</p><h1 className="ph-titel">{W.titel}</h1><p className="ph-text gross">{W.text}</p>
        <button type="button" className={`ph-knopf${sendet ? " sendet" : ""}`} disabled={sendet} onClick={onOeffnen} data-fiaon="pruefung-wieder-oeffnen">{W.knopf}</button>
      </div></section></main>
      <footer className="ph-fuss"><p>{T.hilfe} <a href={`tel:${hotline.tel}`}>{hotline.anzeige}</a></p><p>{T.rolle} FIAON LTD, London · <a href="/impressum?bereich=business">Impressum</a> · <a href="/datenschutz?bereich=business">Datenschutz</a></p></footer>
    </div>
  );
}
