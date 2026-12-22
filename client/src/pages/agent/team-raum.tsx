// ═══════════════════════════════════════════════════════════════════════════
// DER RAUM „TEAM“ IM NEUEN OFFICE (E-567, 09.12.2026) — /agent/flur und /agent/space in EINEM Raum
//
// Justin, 09.12.2026: „Mischung aus B und C … nichts mehr Blaues … JEDE Seite, jeder Knopf, jedes Eingabefeld muss
// 100 % funktionieren … achte auf Scrollfehler … ALLES muss übersichtlich und erklärbar sein“.
//
// VORHER zwei Seiten mit je eigener Hülle: der Flur („Wer ist da“) und der Team-Feed (dunkle Bühne, Parallax, Kipp-Effekt).
// Jeder Wechsel baute den ganzen Rahmen neu auf. NACHHER EIN Raum (diese Datei), beide Adressen bleiben:
//   C (Kacheln): oben eine große dünne Zeile „3 im Team online.“, darunter Kacheln mit je einer dünnen Zahl
//      (Online · Pause · Neu im Feed) und die eigenen Tageszahlen (Ziel des Rundgangs: .sp-tagesleiste).
//   B (Arbeitsplatz): Rechner breit — links die Liste „Wer ist da“, rechts der Feed. Rechner schmal — „Wer ist da“
//      als kleine Karte über dem Feed (aufklappbar). Handy — Umschalter „Team-Feed · Wer ist da“ (ohne Seitenwechsel).
//
// Die Wege zum Server sind dieselben wie vorher (server/routes/fiaon-space.ts, fiaon-office.ts). Drei Fehler sind behoben:
//   · Daumen zurücknehmen schickt jetzt { art: null } — vorher blieb der Daumen auf dem Server stehen.
//   · Nach einer Aktion werden ALLE geladenen Beiträge neu geholt (?limit=…), nicht nur Seite 1 — nichts springt mehr.
//   · Die Zahl „neu“ wird gelesen, BEVOR der Feed lädt (das Laden markiert den Feed als gelesen).
// Rückmeldungen stehen immer im Bild: als Meldung (useMeldung) UND an der Stelle, an der geklickt wurde.
// Keine Namen von Kunden oder Mitarbeitern in diesem Code (das Repo ist öffentlich).
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Link } from "wouter";
import { api } from "./shared";
import { useOffice } from "./OfficeShell";
import { useNeueSeite, Seitenkopf, Leer, Dialog, Zahl, zeigeFehler, zeigeOben, useMeldung, istHandy, ohneBewegung } from "./office-neu/bausteine";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGANG_TEAM, RUNDGANG_TEAM_TITEL } from "./rundgang-team";
import { FiaonWortmarke } from "@/components/marke/FiaonWortmarke";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-team.css";

// ── Datenformen (wie der Server sie liefert: server/lib/fiaon-space.ts, server/routes/fiaon-office.ts) ──────────
interface Kommentar {
  id: number; agentId: number | null; text: string; am: string;
  name: string | null; avatar: string | null; antwortAuf: number | null; bearbeitet: boolean; meiner: boolean;
}
interface Post {
  id: number; autorAgentId: number | null; autorTyp: string; autorName: string | null; autorAvatar: string | null;
  text: string; angepinnt: boolean; autoArt: string | null; am: string; akteRef: string | null; aktePerson: number | null;
  hatBild: boolean; bearbeitet: boolean; meiner: boolean; bearbeitbarBis: string | null;
  reaktionen: Record<string, number>; meine: string | null; kommentare: Kommentar[];
}
interface Ich { id: number; vorname?: string | null; name?: string | null; avatar?: string | null; rolle?: string }
interface Tageszahl { titel: string; wert: string; hinweis?: string }
interface FeedDaten {
  posts: Post[]; darfVerwalten: boolean; hinweis?: string; reaktionen: string[]; ich?: Ich | null; mehr: boolean; tageszahlen?: Tageszahl[];
}
interface Person { id: number; name: string; avatar: string | null; rolle: string; status: string; seit: string | null }
interface AkteTreffer { personId?: number; ref: string; name: string }
type Stand = "laedt" | "ok" | "fehler";
type Ansicht = "leute" | "feed";
type Farbe = "gruen" | "warn" | "still";

const MAX_ZEICHEN = 4000;     // dieselbe Grenze wie pruefeBeitrag() auf dem Server
const STATUS: Record<string, { wort: string; farbe: Farbe }> = {
  da: { wort: "Online", farbe: "gruen" },
  telefon: { wort: "Online · am Telefon", farbe: "gruen" },
  pause: { wort: "Pause", farbe: "warn" },
  weg: { wort: "Offline", farbe: "still" },
};
// Rollenwörter: neutral statt des alten „Bonitätsmanager“ (Global-Zeit) — Wortwahl mit Justin abstimmen.
const ROLLE: Record<string, string> = { vertriebsleiter: "Teamleitung", inkasso: "Forderungen & Zahlungen", onboarding: "Onboarding", agent: "Team" };
// Der Server liefert die erlaubten Arten (`daten.reaktionen`); hier steht nur, WIE eine Art aussieht.
const REAKTIONS_MARKE: Record<string, { titel: string; zeichen: ZeichenName }> = {
  gut: { titel: "Gefällt mir", zeichen: "daumenHoch" },
  schlecht: { titel: "Gefällt mir nicht", zeichen: "daumenRunter" },
};
// Kennwort je Beitrag vom System — sagt in zwei Wörtern, was man da liest.
const ART_MARKE: Record<string, string> = {
  gedanke: "Gedanke des Tages", impuls: "Verkaufs-Impuls", abschluss: "Abschluss", rangliste: "Der Tag in Zahlen",
  woche: "Wochenrückblick", meilenstein: "Meilenstein", rekord: "Rekord", feiertage: "Heute weltweit",
  neuzugang: "Neu im Team", verkuendung: "Ansage", update: "Neu in der Plattform",
};
const FEIER_ARTEN = new Set(["abschluss", "meilenstein", "rekord"]);

// ── Kleine Helfer ────────────────────────────────────────────────────────────────────────────────────────────
const bildAdresse = (id: number) => `/api/fiaon/agent/space/bild/${id}`;
const sanft = (): ScrollBehavior => (ohneBewegung() ? "auto" : "smooth");
function initialen(name?: string | null): string {
  return String(name || "?").trim().split(/\s+/).map((t) => t[0] || "").join("").slice(0, 2).toUpperCase() || "?";
}
/** Wann — in der Sprache, in der Menschen darüber reden. */
function wann(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const min = Math.round((Date.now() - d.getTime()) / 60000);
  if (min < 1) return "gerade eben";
  if (min < 60) return `vor ${min} Min.`;
  if (min < 1440) return `vor ${Math.round(min / 60)} Std.`;
  const t = Math.round(min / 1440);
  if (t === 1) return "gestern";
  if (t < 7) return `vor ${t} Tagen`;
  return d.toLocaleDateString("de-DE", { day: "numeric", month: "long", timeZone: "Europe/Berlin" });
}
/** „09:12“ — Berliner Uhrzeit. */
function uhrzeit(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
}
function volleZeit(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("de-DE", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
}
const zeitwert = (iso: string) => { const t = new Date(iso).getTime(); return Number.isNaN(t) ? 0 : t; };
/** Ist a neuer als b? Gleiche Reihenfolge wie der Server: erst Zeit, dann Kennung. */
function neuerAls(a: { am: string; id: number }, b: { am: string; id: number }): boolean {
  const x = zeitwert(a.am), y = zeitwert(b.am);
  return x > y || (x === y && a.id > b.id);
}
/** Der neueste nicht angepinnte Beitrag — der Anker für „neue Beiträge“. Leerer Feed: alles danach ist neu. */
function obersteVon(posts: Post[]): { id: number; am: string } {
  const p = posts.find((x) => !x.angepinnt);
  return p ? { id: p.id, am: p.am } : { id: 0, am: "1970-01-01T00:00:00Z" };
}
/** Die n neuesten Beiträge anderer — das sind die, die seit dem letzten Besuch dazugekommen sind. */
function neuesteFremde(posts: Post[], n: number): number[] {
  if (n <= 0) return [];
  return posts.filter((p) => !p.meiner).sort((a, b) => (neuerAls(a, b) ? -1 : 1)).slice(0, n).map((p) => p.id);
}
/** Frisch geholt + was davor schon geladen war: War mehr geladen, als eine Abfrage liefert, bleibt der ältere Rest. */
function mischen(alt: FeedDaten | null, frisch: FeedDaten, limit: number): { daten: FeedDaten; rest: boolean } {
  const posts = frisch.posts ?? [];
  if (!alt || alt.posts.length < limit) return { daten: { ...frisch, posts }, rest: false };
  const ids = new Set(posts.map((p) => p.id));
  const letzte = [...posts].reverse().find((p) => !p.angepinnt);
  const aelter = letzte ? alt.posts.filter((p) => !p.angepinnt && !ids.has(p.id) && neuerAls(letzte, p)) : [];
  return { daten: { ...frisch, posts: [...posts, ...aelter], mehr: aelter.length ? alt.mehr : frisch.mehr }, rest: aelter.length > 0 };
}
const autorName = (p: Post) => p.autorName ?? (p.autorTyp === "leitung" ? "Vertriebsleitung" : "FIAON");
function kurz(text: string, n = 140): string {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}
/**
 * Etwas ins Bild holen — nur so weit wie nötig. Unten bleibt der Abstand aus scroll-margin frei (office-raum-team.css:
 * 128 px über Telefon- und Rundgang-Knopf). Von Hand gerechnet: scrollIntoView({block:"nearest"}) beachtet scroll-margin
 * in Chrome nicht (gemessen) — „Senden“ und die Akten-Treffer lagen dann genau unter dem Telefonknopf. Rechnet mit dem
 * sichtbaren Teil des Fensters (am iPhone ohne die Tastatur). Ist das Stück höher als das Bild, bleibt sein Anfang sichtbar.
 */
function insBild(el: Element | null | undefined) {
  if (!el || typeof window === "undefined") return;
  const b = el.getBoundingClientRect();
  if (!b.height) return;
  const cs = getComputedStyle(el);
  const abOben = parseFloat(cs.scrollMarginTop) || 0, abUnten = parseFloat(cs.scrollMarginBottom) || 0;
  const vv = window.visualViewport;
  const oben = vv ? vv.offsetTop : 0, unten = vv ? vv.offsetTop + vv.height : window.innerHeight;
  let d = 0;
  if (b.top - abOben < oben) d = b.top - abOben - oben;
  else if (b.bottom + abUnten > unten) d = Math.min(b.bottom + abUnten - unten, b.top - abOben - oben);
  if (Math.abs(d) < 1) return;
  rollBehaelter(el).scrollBy({ top: d, behavior: sanft() });
}
/** Das Element, das die Seite rollt (im Office ist das #root, nicht das Fenster). */
function rollBehaelter(von: Element): HTMLElement {
  for (let e = von.parentElement; e; e = e.parentElement) {
    const oy = getComputedStyle(e).overflowY;
    if ((oy === "auto" || oy === "scroll") && e.scrollHeight > e.clientHeight + 1) return e;
  }
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}
/**
 * Kommen oben im Feed Beiträge dazu, bleibt die Stelle stehen, an der man liest. Chrome und Firefox machen das selbst
 * (Scroll-Anker). Safari und das iPhone kennen das nicht — dort sprang die Karte um Hunderte Pixel. Darum hier von Hand:
 * Anker = das Feld, in dem man schreibt, sonst das oberste sichtbare Stück des Feeds. Vorher messen, ändern, nachrollen.
 */
function stelleHalten(wurzel: HTMLElement | null, aendern: () => void) {
  if (!wurzel || typeof window === "undefined") { aendern(); return; }
  const imBild = (e: Element) => { const b = e.getBoundingClientRect(); return b.height > 0 && b.bottom > 8 && b.top < window.innerHeight; };
  const fokus = document.activeElement instanceof HTMLElement && wurzel.contains(document.activeElement) && imBild(document.activeElement) ? document.activeElement : null;
  const anker = fokus ?? Array.from(wurzel.querySelectorAll<HTMLElement>(".r-team-feed-kopf, .r-team-angepinnt, .r-team-schreiben, .r-team-post")).find(imBild) ?? null;
  if (!anker) { aendern(); return; }
  const behaelter = rollBehaelter(anker);
  const selbst = typeof CSS !== "undefined" && !!CSS.supports?.("overflow-anchor", "auto")
    && getComputedStyle(behaelter).overflowAnchor !== "none" && getComputedStyle(anker).overflowAnchor !== "none";
  if (selbst) { aendern(); return; }
  const vorher = anker.getBoundingClientRect().top;
  flushSync(aendern);
  if (!anker.isConnected) return;
  const d = anker.getBoundingClientRect().top - vorher;
  if (Math.abs(d) > 1) behaelter.scrollTop += d;
}
const netzText = (r: { status?: number; json?: any }) => !r.json || (r.status ?? 0) >= 500;
/** Was am Knopf steht: die Begründung des Servers (z. B. „Das sieht nach einer Telefonnummer aus …“) — bei einer Störung
 *  (500, keine Antwort) aber ein Satz, den jeder versteht, statt „Serverfehler“. */
const fehlerText = (r: { status?: number; json?: any }, standard: string) => (netzText(r) ? standard : String(r.json?.error || standard));

// ── Zeichen: selbst gezeichnet, 1,5-px-Strich, currentColor (AGENTS.md: keine Icon-Bibliothek) ──────────────────
type ZeichenName = "daumenHoch" | "daumenRunter" | "blase" | "mehr" | "nadel" | "bild" | "akte" | "stift" | "winkel" | "kreuz" | "pfeilHoch";
const PFADE: Record<ZeichenName, ReactNode> = {
  daumenHoch: <><path d="M7 10v11" /><path d="M15 5.9 14 10h5.8a2 2 0 0 1 1.9 2.6l-2.3 7.6A2 2 0 0 1 17.5 21.6H4.5a1.5 1.5 0 0 1-1.5-1.5v-8.6A1.5 1.5 0 0 1 4.5 10h2.3a2 2 0 0 0 1.8-1.1L12 2.4a3 3 0 0 1 3 3.5Z" /></>,
  daumenRunter: <><path d="M17 14V3" /><path d="M9 18.1 10 14H4.2a2 2 0 0 1-1.9-2.6l2.3-7.6A2 2 0 0 1 6.5 2.4h13a1.5 1.5 0 0 1 1.5 1.5v8.6a1.5 1.5 0 0 1-1.5 1.5h-2.3a2 2 0 0 0-1.8 1.1L12 21.6a3 3 0 0 1-3-3.5Z" /></>,
  blase: <path d="M7.9 20A9 9 0 1 0 4 16.1L2.5 21.5Z" />,
  mehr: <><circle cx="5.5" cy="12" r="1.1" fill="currentColor" /><circle cx="12" cy="12" r="1.1" fill="currentColor" /><circle cx="18.5" cy="12" r="1.1" fill="currentColor" /></>,
  nadel: <><path d="M12 17v5" /><path d="M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2v.8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.7l-1.8-.9a2 2 0 0 1-1.1-1.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1Z" /></>,
  bild: <><rect x="3" y="3.5" width="18" height="17" rx="3" /><circle cx="9" cy="9.5" r="1.8" /><path d="m21 15.5-3.6-3.6a2 2 0 0 0-2.8 0L6.5 20" /></>,
  akte: <><path d="M14.5 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7.5Z" /><path d="M14 2.5v4a1.5 1.5 0 0 0 1.5 1.5h4" /><path d="M8.5 13h7M8.5 17h5" /></>,
  stift: <><path d="M12 20h8.5" /><path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7.5 18.5l-4 1 1-4Z" /></>,
  winkel: <path d="m6 9 6 6 6-6" />,
  kreuz: <><path d="M17.5 6.5 6.5 17.5" /><path d="m6.5 6.5 11 11" /></>,
  pfeilHoch: <><path d="M12 19V5" /><path d="m5.5 11.5 6.5-6.5 6.5 6.5" /></>,
};
function Zeichen({ n, groesse = 16 }: { n: ZeichenName; groesse?: number }) {
  return (
    <svg className="r-team-zeichen" width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PFADE[n]}
    </svg>
  );
}
function Haken() {
  return <svg className="r-team-haken" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}

/** Ein Gesicht: Bild oder Initialen, auf Wunsch mit Status-Punkt (grün = online, gelb = Pause, grau = offline). */
function Gesicht({ src, name, groesse = 36, punkt }: { src?: string | null; name?: string | null; groesse?: number; punkt?: Farbe }) {
  const [kaputt, setKaputt] = useState(false);
  useEffect(() => { setKaputt(false); }, [src]);
  return (
    <span className="r-team-gesicht" style={{ width: groesse, height: groesse, fontSize: Math.max(11, Math.round(groesse * 0.34)) }}>
      {src && !kaputt ? <img src={src} alt="" onError={() => setKaputt(true)} /> : <span aria-hidden="true">{initialen(name)}</span>}
      {punkt && <i className={`on-punkt-farbe ${punkt}`} aria-hidden="true" />}
    </span>
  );
}
/** FIAON selbst — dieselbe Kachel wie das Favicon: das Monogramm „F“ (E-286), in Graphit. */
function SystemGesicht({ groesse = 42 }: { groesse?: number }) {
  return (
    <span className="r-team-system-gesicht" style={{ width: groesse, height: groesse }} role="img" aria-label="FIAON">
      <FiaonWortmarke variante="f" dekorativ hoehe={Math.round(groesse * 0.46)} farbe="#ffffff" />
    </span>
  );
}

/**
 * Die Zahl „neu im Feed“ beim Betreten. Der Rahmen baut einen Raum beim Laden bis zu dreimal auf (gemessen: alte Fläche →
 * neuer Rahmen → ohne Fläche, binnen 0,1 s). Das erste GET /agent/space markiert den Feed als gelesen — eine spätere
 * Abfrage ergäbe 0. Darum teilen sich alle Aufbauten der ersten Sekunden die zuerst geholte Zahl.
 */
let ersterBlick: { am: number; zahl: Promise<number | null> } | null = null;
/** null = die Zahl kam nicht (dann zeigt die Kachel „–“ statt einer falschen 0). */
function neuBeimBetreten(): Promise<number | null> {
  if (ersterBlick && Date.now() - ersterBlick.am < 5000) return ersterBlick.zahl;
  const zahl = api("/agent/space/ungelesen").then((r) => (r.ok ? Number(r.json?.anzahl) || 0 : null)).catch(() => null);
  ersterBlick = { am: Date.now(), zahl };
  return zahl;
}

/** Eine Kommentarzeile — oberste Ebene wie Antwort, dieselbe Form. */
function KommentarZeile({ k, onAntwort, onWeg }: { k: Kommentar; onAntwort: () => void; onWeg: () => void }) {
  return (
    <div className="r-team-kommentar">
      <Gesicht src={k.avatar} name={k.name ?? "?"} groesse={30} />
      <div className="r-team-kommentar-rest">
        <p className="r-team-blase"><b>{k.name ?? "Jemand"}</b> {k.text}</p>
        <p className="r-team-kommentar-zeit">
          <time dateTime={k.am} title={volleZeit(k.am)}>{wann(k.am)}</time>
          <button type="button" onClick={onAntwort} className="r-team-kommentar-tat">Antworten</button>
          {k.meiner && <button type="button" onClick={onWeg} className="r-team-kommentar-tat">Löschen</button>}
        </p>
      </div>
    </div>
  );
}

/** Eine Person in „Wer ist da“. */
function PersonZeile({ p, ich, i }: { p: Person; ich: boolean; i: number }) {
  const st = STATUS[p.status] ?? STATUS.weg;
  return (
    <li className={`r-team-person st-${p.status}`} style={{ ["--i" as any]: Math.min(i, 12) }}>
      <Gesicht src={p.avatar} name={p.name} groesse={36} punkt={st.farbe} />
      <span className="r-team-person-text">
        <b title={p.name}>{p.name}{ich && <em className="r-team-du"> · du</em>}</b>
        <small>{ROLLE[p.rolle] || "Team"}{p.seit && p.status !== "weg" ? ` · seit ${uhrzeit(p.seit)} Uhr` : ""}</small>
      </span>
      {p.status === "telefon" ? <span className="r-team-person-marke">am Telefon</span> : <span className="on-nur-leser">{st.wort}</span>}
    </li>
  );
}

export function TeamRaum({ start }: { start: Ansicht }) {
  const neuerRahmen = useNeueSeite("Team");
  const { praesenz, vorname } = useOffice();
  const melden = useMeldung();
  const [ansicht, setAnsicht] = useState<Ansicht>(start);   // wirkt nur am Handy — am Rechner steht beides nebeneinander
  const segment = useRef<HTMLElement>(null);
  const wurzel = useRef<HTMLDivElement>(null);
  // Handy, „Wer ist da“ vorn: Der Feed ist versteckt. GET /agent/space würde ihn trotzdem als gelesen markieren (die Zahl
  // am Menüpunkt „Team“ wäre weg, ohne dass jemand die Beiträge gesehen hat). Darum lädt er erst, wenn er gezeigt wird.
  const [aufgeschoben, setAufgeschoben] = useState(() => start === "leute" && istHandy());
  const aufgeschobenRef = useRef(aufgeschoben);
  aufgeschobenRef.current = aufgeschoben;

  // ── Wer ist da (GET /agent/flur, alle 60 s und bei jedem eigenen Statuswechsel) ──────────────────────────────
  const [leute, setLeute] = useState<Person[]>([]);
  const [leuteStand, setLeuteStand] = useState<Stand>("laedt");
  const [leuteAm, setLeuteAm] = useState<string | null>(null);
  const [leuteLeiseFehler, setLeuteLeiseFehler] = useState(false);
  const [leuteLaedt, setLeuteLaedt] = useState(false);
  const [leuteVersuch, setLeuteVersuch] = useState(0);      // „Nochmal versuchen“ ohne Erfolg — sichtbar zählen statt still flackern
  const [offlineAuf, setOfflineAuf] = useState(false);
  const [kurzAuf, setKurzAuf] = useState(false);

  // ── Der Feed ─────────────────────────────────────────────────────────────────────────────────────────────────
  const [daten, setDaten] = useState<FeedDaten | null>(null);
  const datenRef = useRef<FeedDaten | null>(null);
  datenRef.current = daten;
  const [feedStand, setFeedStand] = useState<Stand>("laedt");
  const [feedFehler, setFeedFehler] = useState("");
  const [feedLaedtNeu, setFeedLaedtNeu] = useState(false);
  const [feedVersuch, setFeedVersuch] = useState(0);
  const feedKopf = useRef<HTMLDivElement>(null);
  // Nachladen (unendliches Scrollen)
  const [mehr, setMehr] = useState(true);
  const [laedtMehr, setLaedtMehr] = useState(false);
  const [nachladeFehler, setNachladeFehler] = useState<string | null>(null);
  const fuehler = useRef<HTMLDivElement>(null);
  // Neue Beiträge, während man liest
  const [neue, setNeue] = useState(0);
  const [neueVoll, setNeueVoll] = useState(false);
  const [neuSeitLaden, setNeuSeitLaden] = useState(0);
  const [neuLaedt, setNeuLaedt] = useState(false);
  const [neuFehler, setNeuFehler] = useState<string | null>(null);
  const oberste = useRef<{ id: number; am: string } | null>(null);
  const neuBeimOeffnen = useRef(0);
  const [neuVorher, setNeuVorher] = useState<number | null>(null);   // dieselbe Zahl als Anzeige, solange der Feed nicht geladen ist
  const ersteMarke = useRef(false);
  const [neuIds, setNeuIds] = useState<Set<number>>(() => new Set());
  // Welche „neuen“ Beiträge schon im Bild waren — die Kachel „Neu im Feed“ zählt sie herunter (die Marke „Neu“ bleibt).
  const [gesehen, setGesehen] = useState<Set<number>>(() => new Set());

  // ── Schreiben ────────────────────────────────────────────────────────────────────────────────────────────────
  const [text, setText] = useState("");
  const [gross, setGross] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [fehlerOrt, setFehlerOrt] = useState<"text" | "bild">("text");
  const feld = useRef<HTMLTextAreaElement>(null);
  const komposer = useRef<HTMLDivElement>(null);
  const dateiFeld = useRef<HTMLInputElement>(null);
  const akteKnopf = useRef<HTMLButtonElement>(null);
  const [bild, setBild] = useState<string | null>(null);
  const [akte, setAkte] = useState<{ ref: string; name: string } | null>(null);
  const [akteOffen, setAkteOffen] = useState(false);
  const [akteSuche, setAkteSuche] = useState("");
  const [akteTreffer, setAkteTreffer] = useState<AkteTreffer[]>([]);
  const [akteSucheStand, setAkteSucheStand] = useState<"ruhe" | "sucht" | "ok" | "leer" | "fehler">("ruhe");
  const [akteAktiv, setAkteAktiv] = useState(0);
  const akteFeld = useRef<HTMLInputElement>(null);
  const akteLauf = useRef(0);

  // ── Beiträge: ändern, zurücknehmen, anpinnen, Bild groß ─────────────────────────────────────────────────────
  const [bearbeite, setBearbeite] = useState<number | null>(null);
  const [bearbeiteText, setBearbeiteText] = useState("");
  const [bearbeiteFehler, setBearbeiteFehler] = useState<string | null>(null);
  const [speichert, setSpeichert] = useState(false);
  const [loesche, setLoesche] = useState<Post | null>(null);
  const [loeschFehler, setLoeschFehler] = useState<string | null>(null);
  const [entfernt, setEntfernt] = useState(false);
  const [menue, setMenue] = useState<number | null>(null);
  const [menueUnten, setMenueUnten] = useState(false);      // oben zu wenig Platz → das Menü klappt nach unten auf
  const [pinOffen, setPinOffen] = useState<number | null>(null);
  const [loest, setLoest] = useState<number | null>(null);
  const [pinFehler, setPinFehler] = useState<{ id: number; text: string } | null>(null);
  const [reaktionFehler, setReaktionFehler] = useState<number | null>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [gut, setGut] = useState<{ ort: string; text: string } | null>(null);
  const [gutGeht, setGutGeht] = useState(false);            // die Bestätigung klappt sanft zu, statt den Feed springen zu lassen
  const [frisch, setFrisch] = useState<number | null>(null);
  const [jetzt, setJetzt] = useState(() => Date.now());

  // ── Kommentare ───────────────────────────────────────────────────────────────────────────────────────────────
  const [kommentarZu, setKommentarZu] = useState<number | null>(null);
  const [kommentarText, setKommentarText] = useState("");
  const [antwortAuf, setAntwortAuf] = useState<{ id: number; name: string } | null>(null);
  const [alleKommentare, setAlleKommentare] = useState<Set<number>>(() => new Set());
  const [kommentiert, setKommentiert] = useState(false);
  const [kommentarFehler, setKommentarFehler] = useState<string | null>(null);
  const kommentarFeld = useRef<HTMLInputElement>(null);
  const [kommentarFrage, setKommentarFrage] = useState<{ id: number; postId: number; text: string } | null>(null);
  const [kommentarLoeschFehler, setKommentarLoeschFehler] = useState<string | null>(null);
  const [kommentarLoescht, setKommentarLoescht] = useState(false);

  // ═══ Laden ═══════════════════════════════════════════════════════════════════════════════════════════════════
  const leuteLaden = useCallback(async (laut = false): Promise<boolean> => {
    try {
      const r = await api("/agent/flur");
      if (r.ok) {
        setLeute((r.json?.leute ?? []) as Person[]);
        setLeuteStand("ok"); setLeuteAm(new Date().toISOString()); setLeuteLeiseFehler(false);
        return true;
      }
    } catch { /* unten: Fehler zeigen */ }
    setLeuteStand((s) => (s === "ok" ? s : "fehler"));
    setLeuteLeiseFehler(true);
    if (laut) melden("Die Liste ließ sich nicht laden. Bitte gleich noch einmal.", "fehler");
    return false;
  }, [melden]);
  useEffect(() => {
    void leuteLaden();
    const uhr = window.setInterval(() => void leuteLaden(), 60_000);
    return () => window.clearInterval(uhr);
  }, [leuteLaden]);
  // Eigener Status geändert (unten links bzw. im Menü): sofort hier zeigen und kurz danach vom Server holen —
  // vorher fragte der Flur, BEVOR der Rahmen gespeichert hatte, und zeigte bis zu 60 s den alten Status.
  const erstePraesenz = useRef(true);
  useEffect(() => {
    if (erstePraesenz.current) { erstePraesenz.current = false; return; }
    const ich = datenRef.current?.ich?.id;
    if (ich != null) setLeute((l) => l.map((p) => (p.id === ich ? { ...p, status: praesenz, seit: new Date().toISOString() } : p)));
    const t = window.setTimeout(() => void leuteLaden(), 1500);
    return () => window.clearTimeout(t);
  }, [praesenz]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Erstes Laden (und „Nochmal“): GET /agent/space — markiert den Feed serverseitig als gelesen. */
  const laden = useCallback(async (): Promise<boolean> => {
    try {
      const r = await api("/agent/space");
      if (r.ok && r.json) {
        const d = r.json as FeedDaten;
        const posts = d.posts ?? [];
        setDaten({ ...d, posts }); setMehr(!!d.mehr); setNeue(0); setNeueVoll(false); setNeuSeitLaden(0); setNachladeFehler(null);
        oberste.current = obersteVon(posts);
        if (!ersteMarke.current) { ersteMarke.current = true; setNeuIds(new Set(neuesteFremde(posts, neuBeimOeffnen.current))); }
        setFeedStand("ok"); setFeedFehler("");
        window.dispatchEvent(new Event("agent-space-gelesen"));   // für die Zahl am Menüpunkt „Team“
        return true;
      }
      setFeedFehler(netzText(r) ? "" : String(r.json?.error || ""));
    } catch { setFeedFehler("Keine Verbindung zum Server."); }
    setFeedStand((s) => (s === "ok" ? s : "fehler"));
    return false;
  }, []);

  /**
   * Nach einer Aktion: ALLE geladenen Beiträge neu holen (?limit=…, höchstens 100) — nicht nur Seite 1. So bleibt die Stelle,
   * an der man gerade liest, und kein nachgeladener Beitrag verschwindet.
   */
  const auffrischen = useCallback(async (): Promise<boolean> => {
    const alt = datenRef.current;
    const limit = Math.min(100, Math.max(25, (alt?.posts.length ?? 0) + 5));
    try {
      const r = await api(`/agent/space?limit=${limit}`);
      if (!r.ok || !r.json) return false;
      const frischDaten = { ...(r.json as FeedDaten), posts: (r.json.posts ?? []) as Post[] };
      const { daten: d, rest } = mischen(alt, frischDaten, limit);
      // Kommen oben Beiträge dazu, bleibt die Stelle stehen, an der man gerade liest oder schreibt (auch in Safari).
      stelleHalten(wurzel.current, () => {
        if (alt) {
          const bekannt = new Set(alt.posts.map((p) => p.id));
          const dazu = frischDaten.posts.filter((p) => !bekannt.has(p.id) && !p.meiner).map((p) => p.id);
          if (dazu.length) setNeuIds((s) => { const n = new Set(s); dazu.forEach((id) => n.add(id)); return n; });
        }
        setDaten(d);
        if (!rest) setMehr(!!frischDaten.mehr);
        setNeue(0); setNeueVoll(false); setNeuSeitLaden(0); setFeedStand("ok");
      });
      oberste.current = obersteVon(d.posts);
      window.dispatchEvent(new Event("agent-space-gelesen"));
      return true;
    } catch { return false; }
  }, []);

  // Zuerst die Zahl „neu“ holen, DANN den Feed laden — das Laden markiert den Feed als gelesen, danach wäre sie 0.
  const lebt = useRef(true);
  const feedGestartet = useRef(false);
  const feedStarten = useCallback(async () => {
    if (feedGestartet.current) return;
    feedGestartet.current = true;
    const zahl = await neuBeimBetreten();
    if (!lebt.current) { feedGestartet.current = false; return; }
    neuBeimOeffnen.current = zahl ?? 0; setNeuVorher(zahl);
    await laden();
  }, [laden]);
  useEffect(() => {
    lebt.current = true;
    if (aufgeschobenRef.current) {
      // Nur die Zahl — der Feed selbst kommt, sobald er zu sehen ist (Umschalter, Kachel, „Beitrag schreiben“).
      void neuBeimBetreten().then((zahl) => { if (lebt.current && !feedGestartet.current) { neuBeimOeffnen.current = zahl ?? 0; setNeuVorher(zahl); } });
    } else void feedStarten();
    const uhr = window.setInterval(async () => {
      try { const r = await api("/agent/space/ungelesen"); if (lebt.current && r.ok) setNeuSeitLaden(Number(r.json?.anzahl) || 0); } catch { /* nächster Versuch in 60 s */ }
    }, 60_000);
    return () => { lebt.current = false; window.clearInterval(uhr); };
  }, [feedStarten]);
  // Der aufgeschobene Feed lädt, sobald er zu sehen ist: Umschalter „Team-Feed“, Kachel, „Beitrag schreiben“ — oder das
  // Fenster wird so breit, dass Liste und Feed nebeneinander stehen.
  useEffect(() => {
    if (!aufgeschoben) return;
    const los = () => { setAufgeschoben(false); void feedStarten(); };
    if (ansicht === "feed" || !istHandy()) { los(); return; }
    const mq = window.matchMedia?.("(max-width: 899px)");
    const wechsel = () => { if (!mq?.matches) los(); };
    mq?.addEventListener?.("change", wechsel);
    return () => mq?.removeEventListener?.("change", wechsel);
  }, [aufgeschoben, ansicht, feedStarten]);

  // „Neue Beiträge“: alle zwei Minuten nachsehen — eine ruhige Zeile über dem Feed statt Einfügen. Angepinnte zählen nicht.
  useEffect(() => {
    const uhr = window.setInterval(async () => {
      if (document.hidden || !oberste.current) return;
      try {
        const r = await api("/agent/space?limit=5");
        const oben = oberste.current;
        if (!r.ok || !oben) return;
        const frische = ((r.json?.posts ?? []) as Post[]).filter((p) => !p.angepinnt);
        const n = frische.filter((p) => neuerAls(p, oben)).length;
        setNeue(n); setNeueVoll(n > 0 && n === frische.length);
      } catch { /* nächster Versuch in zwei Minuten */ }
    }, 120_000);
    return () => window.clearInterval(uhr);
  }, []);

  // Unendliches Scrollen: Beobachter am Fuß, 400 px Vorlauf. Fehler bleiben stehen (mit „Nochmal“), statt still aufzuhören.
  const nachladen = useCallback(async () => {
    if (laedtMehr || !mehr || nachladeFehler || !daten?.posts?.length) return;
    setLaedtMehr(true);
    const letzter = daten.posts[daten.posts.length - 1].id;
    try {
      const r = await api(`/agent/space?vor=${letzter}`);
      if (!r.ok) { setNachladeFehler(fehlerText(r, "Ältere Beiträge ließen sich gerade nicht laden.")); return; }
      const dazu = (r.json?.posts ?? []) as Post[];
      setMehr(!!r.json.mehr && dazu.length > 0);
      setDaten((d) => d && { ...d, posts: [...d.posts, ...dazu.filter((p) => !d.posts.some((x) => x.id === p.id))] });
    } catch { setNachladeFehler("Keine Verbindung – ältere Beiträge ließen sich nicht laden."); }
    finally { setLaedtMehr(false); }
  }, [daten, laedtMehr, mehr, nachladeFehler]);
  useEffect(() => {
    const ziel = fuehler.current;
    if (!ziel) return;
    const beobachter = new IntersectionObserver((e) => { if (e[0]?.isIntersecting) void nachladen(); }, { rootMargin: "400px" });
    beobachter.observe(ziel);
    return () => beobachter.disconnect();
  }, [nachladen]);

  // Akten-Suche, entprellt (280 ms) — nur die jüngste Antwort zählt.
  useEffect(() => {
    if (akteSuche.trim().length < 2) { setAkteTreffer([]); setAkteSucheStand("ruhe"); return; }
    setAkteSucheStand("sucht");
    const lauf = ++akteLauf.current;
    const uhr = window.setTimeout(async () => {
      try {
        const r = await api(`/agent/space/akte-suche?q=${encodeURIComponent(akteSuche)}`);
        if (lauf !== akteLauf.current) return;
        const t = (r.ok ? r.json.treffer ?? [] : []) as AkteTreffer[];
        setAkteTreffer(t); setAkteAktiv(0);
        setAkteSucheStand(r.ok ? (t.length ? "ok" : "leer") : "fehler");
      } catch { if (lauf === akteLauf.current) { setAkteTreffer([]); setAkteSucheStand("fehler"); } }
    }, 280);
    return () => window.clearTimeout(uhr);
  }, [akteSuche]);
  // Die Suche geht auf: Fokus ins Feld und den ganzen Block ins Bild — Treffer erscheinen darunter, nie unter dem Rand
  // oder unter dem Telefonknopf.
  useEffect(() => {
    if (!akteOffen) return;
    const t = window.setTimeout(() => { akteFeld.current?.focus({ preventScroll: true }); insBild(document.getElementById("r-team-aktesuche")); }, 30);
    return () => window.clearTimeout(t);
  }, [akteOffen]);
  // Treffer, „keine Akte gefunden“ oder ein Fehler sind da: auch die ins Bild holen.
  useEffect(() => {
    if (akteSucheStand !== "ok" && akteSucheStand !== "leer" && akteSucheStand !== "fehler") return;
    const t = window.setTimeout(() => insBild(document.getElementById("r-team-aktesuche")), 20);
    return () => window.clearTimeout(t);
  }, [akteSucheStand, akteTreffer]);

  // Kurze Rückmeldungen an der Stelle verschwinden von selbst; die Uhr für „Ändern · noch N Min.“ läuft leise mit.
  // Die Bestätigung an der Stelle klappt nach gut 4 s sanft zu (statt zu verschwinden) — so springt nichts darunter.
  useEffect(() => {
    setGutGeht(false);
    if (!gut) return;
    const t1 = window.setTimeout(() => setGutGeht(true), 4200);
    const t2 = window.setTimeout(() => { setGut(null); setGutGeht(false); }, ohneBewegung() ? 4200 : 4650);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [gut]);
  useEffect(() => { if (frisch == null) return; const t = window.setTimeout(() => setFrisch(null), 2600); return () => window.clearTimeout(t); }, [frisch]);
  useEffect(() => { if (reaktionFehler == null) return; const t = window.setTimeout(() => setReaktionFehler(null), 6000); return () => window.clearTimeout(t); }, [reaktionFehler]);
  useEffect(() => { const t = window.setInterval(() => setJetzt(Date.now()), 30_000); return () => window.clearInterval(t); }, []);

  // Steht der Beitrag ganz oben im Bild, ist über „…“ kein Platz: Dann klappt das Menü nach unten auf. Vorher ging es
  // nach oben aus dem Bild, und der Fokus rollte die Seite um gut 500 px.
  useLayoutEffect(() => {
    if (menue == null) return;
    const b = document.getElementById(`r-team-mehr-${menue}`)?.getBoundingClientRect();
    setMenueUnten(!!b && b.top < 170);
  }, [menue]);
  // Das Menü „…“: Esc schließt (Fokus zurück auf „…“), Klick daneben schließt, Pfeiltasten gehen durch die Punkte.
  useEffect(() => {
    if (menue == null) return;
    const id = menue;
    const knopf = () => document.getElementById(`r-team-mehr-${id}`);
    const punkte = () => Array.from(document.querySelectorAll<HTMLElement>(`#r-team-menue-${id} [role="menuitem"]`));
    const t = window.setTimeout(() => { punkte()[0]?.focus({ preventScroll: true }); insBild(document.getElementById(`r-team-menue-${id}`)); }, 20);
    const taste = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); setMenue(null); knopf()?.focus(); return; }
      if (e.key === "Tab") { setMenue(null); return; }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const l = punkte(); if (!l.length) return;
        e.preventDefault();
        const i = l.indexOf(document.activeElement as HTMLElement);
        l[(i + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length]?.focus();
      }
    };
    const zeiger = (e: PointerEvent) => {
      const z = e.target as Node;
      if (document.getElementById(`r-team-menue-${id}`)?.contains(z) || knopf()?.contains(z)) return;
      setMenue(null);
    };
    window.addEventListener("keydown", taste);
    document.addEventListener("pointerdown", zeiger);
    return () => { window.clearTimeout(t); window.removeEventListener("keydown", taste); document.removeEventListener("pointerdown", zeiger); };
  }, [menue]);

  // Kommentare: Entwurf und „Antwort an …“ gehören zu EINEM Beitrag — klappt ein anderer auf, fängt das Feld leer an.
  // Der aufgeklappte Faden rollt ins Bild, wenn er unten aus dem Fenster ragt — so weit, dass das Feld und „Senden“ frei
  // über Telefon- und Rundgang-Knopf stehen (die neuesten Kommentare stehen direkt darüber).
  const vorigerFaden = useRef<number | null>(null);
  useEffect(() => {
    if (vorigerFaden.current !== kommentarZu) { setKommentarText(""); setAntwortAuf(null); setKommentarFehler(null); }
    vorigerFaden.current = kommentarZu;
    if (kommentarZu == null) return;
    const t = window.setTimeout(() => {
      const f = document.getElementById(`r-team-faden-${kommentarZu}`);
      insBild(f?.querySelector(".r-team-kommentar-eingabe") ?? f);
    }, 80);
    return () => window.clearTimeout(t);
  }, [kommentarZu]);
  // „Antwort abbrechen“: der Knopf ist danach weg — der Fokus geht ins Kommentarfeld statt ins Leere.
  const vorigeAntwort = useRef<{ id: number; name: string } | null>(null);
  useEffect(() => {
    const vor = vorigeAntwort.current;
    vorigeAntwort.current = antwortAuf;
    if (vor && !antwortAuf && kommentarZu != null && (document.activeElement === document.body || !document.activeElement)) kommentarFeld.current?.focus({ preventScroll: true });
  }, [antwortAuf]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ändern beendet (Speichern oder Abbrechen): der Fokus geht zurück auf „…“ des Beitrags.
  const vorigesAendern = useRef<number | null>(null);
  useEffect(() => {
    const vor = vorigesAendern.current;
    vorigesAendern.current = bearbeite;
    if (vor != null && bearbeite == null) window.setTimeout(() => document.getElementById(`r-team-mehr-${vor}`)?.focus({ preventScroll: true }), 30);
  }, [bearbeite]);

  // Rückfrage „Beitrag zurücknehmen?“ zu: Fehlertext weg, Fokus zurück auf „…“ — gibt es den Beitrag nicht mehr,
  // übernimmt entfernen() (die nächste Karte bekommt den Fokus).
  const vorigeFrage = useRef<Post | null>(null);
  useEffect(() => {
    const vor = vorigeFrage.current;
    vorigeFrage.current = loesche;
    if (!vor || loesche) return;
    setLoeschFehler(null);
    window.setTimeout(() => document.getElementById(`r-team-mehr-${vor.id}`)?.focus({ preventScroll: true }), 40);
  }, [loesche]);

  // „Bild entfernen“ / „Akte entfernen“: Der Knopf ist danach weg. Der Fokus geht auf „Bild“ bzw. „Akte“ (dort hängt man
  // ein neues an) — nicht ins Leere, sonst verliert man mit der Tastatur seine Stelle.
  const vorigesBild = useRef<string | null>(null);
  useEffect(() => {
    const vor = vorigesBild.current;
    vorigesBild.current = bild;
    if (vor && !bild && gross && (!document.activeElement || document.activeElement === document.body)) dateiFeld.current?.focus({ preventScroll: true });
  }, [bild]); // eslint-disable-line react-hooks/exhaustive-deps
  const vorigeAkte = useRef<{ ref: string; name: string } | null>(null);
  useEffect(() => {
    const vor = vorigeAkte.current;
    vorigeAkte.current = akte;
    if (vor && !akte && gross && (!document.activeElement || document.activeElement === document.body)) akteKnopf.current?.focus({ preventScroll: true });
  }, [akte]); // eslint-disable-line react-hooks/exhaustive-deps

  // Angepinnten Beitrag aufgeklappt: Text und „Nicht mehr anpinnen“ ins Bild holen (am Handy lag beides unter dem Rand).
  useEffect(() => {
    if (pinOffen == null) return;
    const t = window.setTimeout(() => insBild(document.getElementById(`r-team-pin-${pinOffen}`)), 40);
    return () => window.clearTimeout(t);
  }, [pinOffen]);

  // „Neu im Feed“ zählt herunter: Ein neuer Beitrag gilt als angesehen, wenn er anderthalb Sekunden gut sichtbar im Bild
  // war (bei sehr hohen Karten: 40 % der Fensterhöhe). Die Marke „Neu“ an der Karte bleibt.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const offen = (daten?.posts ?? []).filter((p) => !p.angepinnt && neuIds.has(p.id) && !gesehen.has(p.id));
    if (!offen.length) return;
    const uhren = new Map<Element, number>();
    const io = new IntersectionObserver((eintraege) => {
      for (const e of eintraege) {
        const id = Number((e.target as HTMLElement).dataset.post);
        const genug = e.isIntersecting && (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= (e.rootBounds?.height ?? window.innerHeight) * 0.4);
        const uhr = uhren.get(e.target);
        if (genug && uhr == null) uhren.set(e.target, window.setTimeout(() => setGesehen((s) => new Set(s).add(id)), 1500));
        if (!genug && uhr != null) { window.clearTimeout(uhr); uhren.delete(e.target); }
      }
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    offen.forEach((p) => { const el = document.getElementById(`r-team-post-${p.id}`); if (el) io.observe(el); });
    return () => { io.disconnect(); uhren.forEach((t) => window.clearTimeout(t)); };
  }, [daten, neuIds, gesehen]);

  // ═══ Aktionen ════════════════════════════════════════════════════════════════════════════════════════════════
  const feldHoeheZurueck = () => { if (feld.current) feld.current.style.height = ""; };
  const schreibenAbbrechen = () => {
    setGross(false); setText(""); setFehler(null); setBild(null); setAkte(null); setAkteSuche(""); setAkteOffen(false);
    feldHoeheZurueck();
    // „Abbrechen“ ist danach weg — der Fokus bleibt an der Stelle (auf dem Kasten „Neuer Beitrag“), nicht im Leeren.
    // Nur für diesen Moment fokussierbar: Ein Klick in den Kasten soll ihn sonst nicht „aktiv“ aussehen lassen.
    window.setTimeout(() => {
      const k = komposer.current;
      if (!k) return;
      k.setAttribute("tabindex", "-1");
      k.addEventListener("blur", () => k.removeAttribute("tabindex"), { once: true });
      k.focus({ preventScroll: true });
    }, 0);
  };
  /** „Beitrag schreiben“: zum Feld, aufklappen, Fokus — im selben Klick, damit am iPhone die Tastatur aufgeht. */
  const zumSchreiben = () => {
    flushSync(() => { setAnsicht("feed"); setGross(true); setMenue(null); });
    feld.current?.focus({ preventScroll: true });
    // Am Handy in die Mitte (die Tastatur kommt von unten); am Rechner nur so weit wie nötig.
    if (istHandy()) komposer.current?.scrollIntoView({ block: "center", behavior: sanft() });
    else insBild(komposer.current);   // „Teilen“ steht dann frei über Telefon- und Rundgang-Knopf
  };
  const neueZeigen = async () => {
    setNeuLaedt(true); setNeuFehler(null);
    // Ist der Feed noch gar nicht da (er kam nicht), lädt „anzeigen“ ihn ganz — mit den Marken „Neu“.
    const ok = datenRef.current ? await auffrischen() : await laden();
    setNeuLaedt(false);
    if (!ok) {
      // An der Stelle (unter der Zeile) UND als Meldung — auch in der alten Ansicht sieht man so, was los ist.
      const t = "Die neuen Beiträge ließen sich nicht laden. Bitte noch einmal.";
      setNeuFehler(t); melden(t, "fehler");
      // Der Knopf war während des Ladens gesperrt — der Fokus kommt zurück auf ihn (ein Enter versucht es neu).
      window.setTimeout(() => { if (!document.activeElement || document.activeElement === document.body) document.querySelector<HTMLElement>(".r-team-neu-zeile")?.focus({ preventScroll: true }); }, 30);
    }
    zeigeOben(feedKopf.current);
  };
  const zumFeed = () => {
    setAnsicht("feed");
    // Feed noch nicht geladen (am Handy aufgeschoben, oder er kam nicht): laden statt auffrischen.
    if (!datenRef.current) {
      if (feedStand === "fehler") void nochmalLaden();
      window.requestAnimationFrame(() => zeigeOben(feedKopf.current));
      return;
    }
    if (Math.max(neue, neuSeitLaden) > 0) { void neueZeigen(); return; }
    window.requestAnimationFrame(() => zeigeOben(feedKopf.current));
  };
  // Jede Ansicht merkt sich ihre Stelle: Wer im Feed liest, kurz „Wer ist da“ antippt und zurückkommt, steht wieder dort.
  const stelle = useRef<Partial<Record<Ansicht, number>>>({});
  const wechseln = (a: Ansicht) => (e: React.MouseEvent) => {
    e.preventDefault();               // kein Seitenwechsel: die Hülle bleibt stehen, nichts lädt neu
    const s = segment.current;
    if (a === ansicht) { if (s && s.getBoundingClientRect().top < 0) s.scrollIntoView({ block: "start", behavior: sanft() }); return; }
    if (s) stelle.current[ansicht] = rollBehaelter(s).scrollTop;
    flushSync(() => setAnsicht(a));
    if (!s) return;
    const gemerkt = stelle.current[a];
    if (gemerkt !== undefined) rollBehaelter(s).scrollTop = gemerkt;
    else if (s.getBoundingClientRect().top < 0) s.scrollIntoView({ block: "start", behavior: sanft() });
  };
  /** Fehler beim Teilen: Fokus auf das Feld bzw. den Knopf, um den es geht — und die Fehlerzeile samt „Teilen“ frei ins Bild.
   *  Vorher stand der ganze (hohe) Kasten mittig, und „Teilen“ lag unter dem Telefonknopf. */
  const fehlerZeigen = () => window.setTimeout(() => {
    const k = komposer.current;
    if (!k) return;
    k.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus({ preventScroll: true });
    insBild(k.querySelector(".r-team-fehler") ?? k);
  }, 60);

  const senden = async () => {
    if (busy) return;
    setBusy(true); setFehler(null);
    try {
      const r = await api("/agent/space", {
        method: "POST",
        body: JSON.stringify({ text, bild, akteRef: akte?.ref ?? null }),
      });
      if (!r.ok) {
        const t = fehlerText(r, "Der Beitrag ließ sich gerade nicht teilen. Dein Text ist noch da – bitte gleich noch einmal.");
        // Geht es um das Bild („zu groß“, „Nur JPEG, PNG oder WebP“), steht der Fehler am Knopf „Bild“, nicht am Text.
        const amBild = !!bild && !netzText(r) && /Bild|JPEG|PNG|WebP/i.test(t);
        setFehlerOrt(amBild ? "bild" : "text"); setFehler(t); fehlerZeigen();
        melden(t, "fehler");
        return;
      }
      setText(""); setGross(false); setBild(null); setAkte(null); setAkteSuche(""); setAkteOffen(false);
      feldHoeheZurueck();
      melden("Geteilt – dein Beitrag steht jetzt oben im Feed.");
      setGut({ ort: "komposer", text: "Geteilt. Dein Beitrag steht direkt darunter." });
      await auffrischen();
      if (r.json?.id) {
        const id = Number(r.json.id);
        setFrisch(id);
        // Der Knopf „Teilen“ ist weg (das Feld klappt zu) — der Fokus geht auf den neuen Beitrag, nicht ins Leere.
        // Mit Bild und langem Text war das Feld bis zu 970 px hoch. Klappt es zu, lag die Bestätigung oben außer Sicht —
        // darum erst den neuen Beitrag, dann das Feld mit „Geteilt.“ ins Bild holen (das Feld gewinnt, der Beitrag folgt direkt).
        window.setTimeout(() => {
          const post = document.getElementById(`r-team-post-${id}`);
          post?.focus({ preventScroll: true });
          const k = komposer.current;
          if (k && k.getBoundingClientRect().top < 8) k.scrollIntoView({ block: "start", behavior: sanft() }); else insBild(k);
        }, 60);
      }
    } catch {
      const t = "Keine Verbindung zum Server – dein Text ist noch da. Bitte noch einmal.";
      setFehlerOrt("text"); setFehler(t); fehlerZeigen(); melden(t, "fehler");
    } finally { setBusy(false); }
  };

  // Bild wählen — verkleinert im Browser (höchstens 1400 px), bevor irgendetwas hochgeht.
  const bildWaehlen = async (datei: File) => {
    setFehler(null);
    if (!/^image\/(jpeg|png|webp)$/.test(datei.type)) {
      setFehlerOrt("bild"); setFehler("Nur JPEG, PNG oder WebP."); fehlerZeigen(); return;
    }
    const bitmap = await createImageBitmap(datei).catch(() => null);
    if (!bitmap) { setFehlerOrt("bild"); setFehler("Das Bild konnte nicht gelesen werden."); fehlerZeigen(); return; }
    const max = 1400;
    const faktor = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const leinwand = document.createElement("canvas");
    leinwand.width = Math.round(bitmap.width * faktor);
    leinwand.height = Math.round(bitmap.height * faktor);
    leinwand.getContext("2d")?.drawImage(bitmap, 0, 0, leinwand.width, leinwand.height);
    setBild(leinwand.toDataURL("image/jpeg", 0.82));
    setGross(true);
  };
  const akteWaehlen = (t: AkteTreffer) => {
    setAkte({ ref: t.ref, name: t.name }); setAkteSuche(""); setAkteTreffer([]); setAkteOffen(false);
    window.setTimeout(() => feld.current?.focus({ preventScroll: true }), 30);
  };
  const akteTasten = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && akteTreffer.length) { e.preventDefault(); setAkteAktiv((i) => Math.min(akteTreffer.length - 1, i + 1)); }
    else if (e.key === "ArrowUp" && akteTreffer.length) { e.preventDefault(); setAkteAktiv((i) => Math.max(0, i - 1)); }
    else if (e.key === "Enter" && akteTreffer[akteAktiv]) { e.preventDefault(); akteWaehlen(akteTreffer[akteAktiv]); }
    else if (e.key === "Escape") { e.preventDefault(); setAkteSuche(""); setAkteOffen(false); feld.current?.focus(); }
  };

  const speichern = async (postId: number) => {
    if (speichert) return;
    setSpeichert(true); setBearbeiteFehler(null);
    // Nur den kleinen Ändern-Block ansteuern: Eine Karte mit Bild und offenem Faden ist höher als das Fenster — mittig
    // gerollt lagen Feld und Fehler sonst über dem Rand.
    const block = () => document.querySelector<HTMLElement>(`#r-team-post-${postId} .r-team-aendern`);
    try {
      const r = await api(`/agent/space/${postId}`, {
        method: "PATCH", body: JSON.stringify({ text: bearbeiteText }),
      });
      if (!r.ok) {
        const t = fehlerText(r, "Die Änderung ließ sich gerade nicht speichern. Bitte gleich noch einmal.");
        setBearbeiteFehler(t); zeigeFehler(block());
        melden(t, "fehler");   // auch bei 400 — die Meldung steht sicher im Bild
        return;
      }
      // Den einen Beitrag austauschen — nichts anderes bewegt sich.
      const neuText = bearbeiteText.trim();
      setDaten((d) => d && { ...d, posts: d.posts.map((p) => (p.id === postId ? { ...p, text: neuText, bearbeitet: true } : p)) });
      setBearbeite(null);
      melden("Gespeichert – dein Beitrag ist geändert.");
      setGut({ ort: `post-${postId}`, text: "Gespeichert." });
      void auffrischen();
    } catch {
      const t = "Keine Verbindung zum Server – die Änderung ist noch nicht gespeichert.";
      setBearbeiteFehler(t); zeigeFehler(block()); melden(t, "fehler");
    } finally { setSpeichert(false); }
  };

  const entfernen = async (postId: number) => {
    if (entfernt || postId < 0) return;
    setEntfernt(true); setLoeschFehler(null);
    const eigener = !!loesche?.meiner;
    try {
      const r = await api(`/agent/space/${postId}`, { method: "DELETE" });
      if (!r.ok) {
        // Der Grund steht im offenen Fenster. Eine Meldung zusätzlich läge unscharf hinter dem Schleier — nur bei Störungen.
        const t = fehlerText(r, "Der Beitrag ließ sich gerade nicht entfernen. Bitte gleich noch einmal.");
        setLoeschFehler(t);
        if (netzText(r)) melden(t, "fehler");
        return;
      }
      // Die nächste Karte übernimmt den Fokus — man landet nicht im Leeren.
      const liste = (datenRef.current?.posts ?? []).filter((p) => !p.angepinnt);
      const i = liste.findIndex((p) => p.id === postId);
      const naechster = liste[i + 1] ?? liste[i - 1] ?? null;
      setLoesche(null);
      setDaten((d) => d && { ...d, posts: d.posts.filter((p) => p.id !== postId) });
      melden(eigener ? "Zurückgenommen – der Beitrag ist aus dem Feed." : "Entfernt – der Beitrag ist für alle weg.");
      window.setTimeout(() => {
        const el = naechster ? document.getElementById(`r-team-post-${naechster.id}`) : feedKopf.current;
        el?.focus?.({ preventScroll: true });
        insBild(el);
      }, 60);
      void auffrischen();
    } catch {
      const t = "Keine Verbindung zum Server – der Beitrag ist noch da.";
      setLoeschFehler(t); melden(t, "fehler");
    } finally { setEntfernt(false); }
  };
  const loeschenSchliessen = () => { if (entfernt) return; setLoesche(null); };
  /** „Zurücknehmen“/„Entfernen“ im Menü „…“: Menü zu, Rückfrage auf. */
  const loeschenFragen = (p: Post) => { setMenue(null); setLoeschFehler(null); setLoesche(p); };

  const loesen = async (postId: number) => {
    if (loest != null) return;
    setLoest(postId); setPinFehler(null);
    try {
      const r = await api(`/agent/space/${postId}/anpinnen`, {
        method: "POST", body: JSON.stringify({ an: false }),
      });
      if (!r.ok) {
        const t = fehlerText(r, "Das Anpinnen ließ sich gerade nicht lösen. Bitte gleich noch einmal.");
        setPinFehler({ id: postId, text: t });
        if (netzText(r)) melden(t, "fehler");
        window.setTimeout(() => insBild(document.getElementById(`r-team-pin-${postId}`)), 30);
        return;
      }
      setPinOffen(null);
      melden("Nicht mehr angepinnt – der Beitrag steht jetzt im Feed.");
      await auffrischen();
      // Der Knopf ist weg (der Beitrag steht jetzt im Feed) — der Fokus geht auf den Kopf des Feeds, nicht ins Leere.
      window.setTimeout(() => { if (!document.activeElement || document.activeElement === document.body) feedKopf.current?.focus({ preventScroll: true }); }, 30);
    } catch {
      const t = "Keine Verbindung zum Server – der Beitrag ist noch angepinnt.";
      setPinFehler({ id: postId, text: t }); melden(t, "fehler");
    } finally { setLoest(null); }
  };

  const kommentarWeg = async (id: number) => {
    if (kommentarLoescht || id < 0) return;
    const frage = kommentarFrage;
    setKommentarLoescht(true); setKommentarLoeschFehler(null);
    try {
      const r = await api(`/agent/space/kommentar/${id}`, { method: "DELETE" });
      if (!r.ok) {
        const t = fehlerText(r, "Der Kommentar ließ sich gerade nicht löschen. Bitte gleich noch einmal.");
        setKommentarLoeschFehler(t);
        if (netzText(r)) melden(t, "fehler");   // der Grund steht schon im Fenster
        return;
      }
      setKommentarFrage(null);
      setDaten((d) => d && { ...d, posts: d.posts.map((p) => (p.id === frage?.postId ? { ...p, kommentare: p.kommentare.filter((k) => k.id !== id) } : p)) });
      melden("Kommentar gelöscht.");
      window.setTimeout(() => kommentarFeld.current?.focus({ preventScroll: true }), 60);
      void auffrischen();
    } catch {
      const t = "Keine Verbindung zum Server – der Kommentar ist noch da.";
      setKommentarLoeschFehler(t); melden(t, "fehler");
    } finally { setKommentarLoescht(false); }
  };
  const kommentarFrageSchliessen = () => { if (kommentarLoescht) return; setKommentarFrage(null); setKommentarLoeschFehler(null); };

  const reagieren = async (postId: number, art: string) => {
    const vorher = datenRef.current?.posts.find((p) => p.id === postId);
    if (!vorher) return;
    // Zweiter Klick auf denselben Daumen nimmt ihn zurück: { art: null } — so kennt es der Server.
    const ziel = vorher.meine === art ? null : art;
    setReaktionFehler(null);
    // Sofort umschalten, dann senden — eine Reaktion darf nicht überlegen.
    setDaten((d) => d && {
      ...d,
      posts: d.posts.map((p) => {
        if (p.id !== postId) return p;
        const war = p.meine;
        const z = { ...p.reaktionen };
        if (war) z[war] = Math.max(0, (z[war] || 1) - 1);
        if (ziel) z[ziel] = (z[ziel] || 0) + 1;
        return { ...p, reaktionen: z, meine: ziel };
      }),
    });
    try {
      const r = await api(`/agent/space/${postId}/reaktion`, {
        method: "POST", body: JSON.stringify({ art: ziel }),
      });
      if (!r.ok) throw new Error(String(r.json?.error || ""));
    } catch {
      setDaten((d) => d && { ...d, posts: d.posts.map((p) => (p.id === postId ? { ...p, reaktionen: vorher.reaktionen, meine: vorher.meine } : p)) });
      setReaktionFehler(postId);
      melden("Der Daumen ließ sich nicht speichern. Bitte noch einmal.", "fehler");
    }
  };

  const kommentieren = async (postId: number) => {
    if (kommentiert) return;
    const t = kommentarText.trim();
    if (t.length < 2) { setKommentarFehler("Schreib mindestens zwei Zeichen."); kommentarFeld.current?.focus(); return; }
    setKommentiert(true); setKommentarFehler(null);
    // Nur den kleinen Eingabe-Block ansteuern: Ein langer Faden ist höher als das Fenster — mittig gerollt lagen Feld und
    // Fehler sonst unter dem Rand.
    const eingabe = () => document.querySelector<HTMLElement>(`#r-team-faden-${postId} .r-team-kommentar-eingabe`);
    try {
      const r = await api(`/agent/space/${postId}/kommentar`, {
        method: "POST", body: JSON.stringify({ text: kommentarText, antwortAuf: antwortAuf?.id ?? null }),
      });
      if (!r.ok) {
        const f = fehlerText(r, "Der Kommentar ließ sich gerade nicht senden. Er ist noch im Feld – bitte gleich noch einmal.");
        setKommentarFehler(f); zeigeFehler(eingabe());
        melden(f, "fehler");   // auch bei 400 — die Meldung steht sicher im Bild
        return;
      }
      // Sofort zeigen (die neuesten Kommentare stehen immer sichtbar unten), danach vom Server bestätigen lassen.
      const ich = datenRef.current?.ich;
      const neu: Kommentar = {
        id: Number(r.json?.id) || -Date.now(), agentId: ich?.id ?? null, text: t, am: new Date().toISOString(),
        name: ich?.vorname || ich?.name || "Du", avatar: ich?.avatar ?? null, antwortAuf: antwortAuf?.id ?? null, bearbeitet: false, meiner: true,
      };
      setDaten((d) => d && { ...d, posts: d.posts.map((p) => (p.id === postId ? { ...p, kommentare: [...p.kommentare, neu] } : p)) });
      setKommentarText(""); setAntwortAuf(null);
      melden("Kommentar gesendet.");
      // Weiterschreiben, ohne zu suchen: Der neue Kommentar schiebt das Feld nach unten — es bleibt im Bild.
      window.setTimeout(() => { kommentarFeld.current?.focus({ preventScroll: true }); insBild(eingabe()); }, 30);
      void auffrischen();
    } catch {
      const f = "Keine Verbindung zum Server – dein Kommentar ist noch im Feld.";
      setKommentarFehler(f); zeigeFehler(eingabe()); melden(f, "fehler");
    } finally { setKommentiert(false); }
  };
  const antwortSetzen = (id: number, name: string | null) => {
    setAntwortAuf({ id, name: name ?? "Jemand" });
    window.setTimeout(() => kommentarFeld.current?.focus(), 0);
  };
  const kommentarFragen = (k: Kommentar, postId: number) => { setKommentarLoeschFehler(null); setKommentarFrage({ id: k.id, postId, text: k.text }); };

  // „Nochmal versuchen“: klappt es wieder nicht, steht das sichtbar da (mit Zähler) — vorher flackerte nur der Knopftext.
  const nochmalLaden = async () => {
    setFeedLaedtNeu(true);
    const ok = await laden();
    setFeedLaedtNeu(false);
    setFeedVersuch((v) => (ok ? 0 : v + 1));
    if (!ok) melden("Der Feed lässt sich noch nicht laden. Bitte gleich noch einmal.", "fehler");
  };
  const leuteNochmal = async () => {
    setLeuteLaedt(true);
    const ok = await leuteLaden(true);
    setLeuteLaedt(false);
    setLeuteVersuch((v) => (ok ? 0 : v + 1));
  };

  // Fehler im offenen Fenster bzw. beim Lösen: Die Knöpfe waren während der Anfrage gesperrt, der Fokus fiel ins Leere
  // (Tab lief hinter das Fenster). Jetzt geht er zurück auf „Ja, …“ bzw. „Nicht mehr anpinnen“ — ein Enter versucht es neu.
  useEffect(() => {
    if (!entfernt && loeschFehler && loesche) document.querySelector<HTMLElement>(".r-team-dialog-ja")?.focus({ preventScroll: true });
  }, [entfernt, loeschFehler]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!kommentarLoescht && kommentarLoeschFehler && kommentarFrage) document.querySelector<HTMLElement>(".r-team-dialog-ja")?.focus({ preventScroll: true });
  }, [kommentarLoescht, kommentarLoeschFehler]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (loest == null && pinFehler) document.getElementById(`r-team-loesen-${pinFehler.id}`)?.focus({ preventScroll: true });
  }, [loest, pinFehler]);

  // ═══ Was angezeigt wird ══════════════════════════════════════════════════════════════════════════════════════
  const alle: Post[] = daten?.posts ?? [];
  const angepinnte = alle.filter((p) => p.angepinnt).slice(0, 2);   // höchstens zwei, wie der Server
  const posts = alle.filter((p) => !p.angepinnt);
  const ich = daten?.ich ?? null;
  const online = useMemo(() => leute.filter((p) => p.status === "da" || p.status === "telefon"), [leute]);
  const pause = useMemo(() => leute.filter((p) => p.status === "pause"), [leute]);
  const weg = useMemo(() => leute.filter((p) => !["da", "telefon", "pause"].includes(p.status)), [leute]);
  const ichOnline = ich != null && online.some((p) => p.id === ich.id);
  const neuWartet = Math.max(neue, neuSeitLaden);
  // „Neu im Feed“: Ist der Feed geladen, zählen die neuen Karten, die noch nicht im Bild waren (+ was noch nicht geladen
  // ist). Ist er noch nicht da (am Handy aufgeschoben, oder er kam nicht), zählt die Zahl vom Server.
  const neuUngesehen = posts.filter((p) => neuIds.has(p.id) && !gesehen.has(p.id)).length;
  const neuGesamt = daten ? neuUngesehen + neuWartet : Math.max(neuVorher ?? 0, neuSeitLaden);
  const neuBekannt = !!daten || neuVorher != null || neuSeitLaden > 0;
  const tageszahlen = daten?.tageszahlen ?? [];
  const lightboxPost = lightbox ? alle.find((p) => bildAdresse(p.id) === lightbox) ?? null : null;
  const getrimmt = text.trim().length;
  const zaehlerText = getrimmt === 0 ? "Mindestens 3 Zeichen."
    : getrimmt < 3 ? `Noch ${3 - getrimmt} Zeichen, dann kannst du teilen.`
    : `${text.length.toLocaleString("de-DE")} / ${MAX_ZEICHEN.toLocaleString("de-DE")} Zeichen`;
  const statusSatz = `${neuerRahmen
    ? "Deinen Status (Online oder Pause) stellst du unten links bei deinem Namen ein – am Handy im Menü."
    : "Deinen Status (Online oder Pause) stellst du oben rechts im Kopf ein."} Wer online ist, bekommt Anrufe und neue Kunden. Wer abgemeldet ist, ist offline.`;
  const titel: ReactNode = leuteStand !== "ok" ? "Wer ist gerade da?"
    : online.length === 0 ? "Gerade ist niemand online."
    : online.length === 1 && ichOnline ? "Nur du bist gerade online."
    : <><Zahl n={online.length} /> im Team online.</>;
  const standText = leuteAm ? `Stand ${uhrzeit(leuteAm)} Uhr${leuteLeiseFehler ? " · gerade keine Verbindung" : ""}` : "";

  return (
    <div className="on-seite r-team" data-ansicht={ansicht} data-fiaon="team" ref={wurzel}>
      <Seitenkopf
        auge="Team"
        titel={titel}
        unter="Wer da ist, wer Pause macht – und was alle bewegt."
        tun={(
          <button type="button" className="on-leise-knopf r-team-schreiben-knopf" onClick={zumSchreiben}>
            <Zeichen n="stift" />Beitrag schreiben
          </button>
        )}
      />

      {/* ── C · die Kacheln ─────────────────────────────────────────────────────────────────────────────────── */}
      <div className="r-team-kacheln">
        <section className="r-team-kachelgruppe r-team-kacheln-team" aria-labelledby="r-team-kg-team">
          <h2 className="r-team-gruppe-titel" id="r-team-kg-team">Gerade im Team</h2>
          <div className="r-team-kachelreihe">
            <div className="on-kennzahl r-team-kachel" style={{ ["--i" as any]: 0 }}>
              <span>Online</span>
              <div className="r-team-kachel-unten">
                <b>{leuteStand === "ok" ? <Zahl n={online.length} /> : "–"}</b>
                <small>{leuteStand === "fehler" ? "nicht abrufbar" : leuteStand !== "ok" ? "wird geladen" : ichOnline ? "mit dir" : "erreichbar"}</small>
              </div>
            </div>
            <div className="on-kennzahl r-team-kachel" style={{ ["--i" as any]: 1 }}>
              <span>Pause</span>
              <div className="r-team-kachel-unten">
                <b>{leuteStand === "ok" ? <Zahl n={pause.length} /> : "–"}</b>
                <small>{leuteStand === "fehler" ? "nicht abrufbar" : "kurz weg"}</small>
              </div>
            </div>
            <Link href="/agent/space" className={`on-kennzahl r-team-kachel r-team-kachel-feed${neuGesamt > 0 ? " blau" : ""}`}
                  style={{ ["--i" as any]: 2 }}
                  aria-label={`Neu im Feed: ${neuBekannt ? neuGesamt : "gerade unbekannt"}${neuWartet > 0 ? `, davon ${neuWartet}${neueVoll ? " oder mehr" : ""} noch nicht geladen` : neuGesamt > 0 ? " seit deinem letzten Besuch, noch nicht angesehen" : ""} – zum Feed`}
                  title={neuWartet > 0 ? "Neue Beiträge holen und zum Feed springen" : neuGesamt > 0 ? "Neu seit deinem letzten Besuch. Die Zahl sinkt, sobald du die Beiträge angesehen hast." : "Zum Feed"}
                  onClick={(e) => { e.preventDefault(); zumFeed(); }}>
              <span>Neu im Feed</span>
              <div className="r-team-kachel-unten">
                <b>{neuBekannt ? <Zahl n={neuGesamt} /> : "–"}</b>
                <small className="r-team-kachel-weiter">
                  {neuWartet > 0 ? "Neue holen ›" : neuGesamt > 0
                    ? <><span className="r-team-nur-breit">seit deinem Besuch ›</span><span className="r-team-nur-handy">Ansehen ›</span></>
                    : "Zum Feed ›"}
                </small>
              </div>
            </Link>
          </div>
        </section>
        {/* Ziel des Rundgangs (Schritt „Deine Zahlen“) — die Klasse heißt so seit dem alten Feed und bleibt allein stehen. */}
        <div className="sp-tagesleiste">
          <section className="r-team-kachelgruppe r-team-tageszahlen" aria-labelledby="r-team-kg-zahlen">
            <h2 className="r-team-gruppe-titel" id="r-team-kg-zahlen">Deine Zahlen</h2>
            <div className="r-team-kachelreihe r-team-kachelreihe-zahlen">
              {feedStand === "laedt" && !daten && !aufgeschoben && [0, 1, 2].map((i) => <div key={i} className="on-skelett r-team-kachel-skelett" aria-hidden="true" />)}
              {daten && tageszahlen.map((z, i) => (
                <div key={z.titel} className="on-kennzahl still r-team-kachel" style={{ ["--i" as any]: i + 3 }}>
                  <span>{z.titel}</span>
                  <div className="r-team-kachel-unten">
                    {/* Beträge werden nie abgeschnitten: lange Werte („12.345,67 €“) werden kleiner, bis sie ganz passen. */}
                    <b title={z.wert} className={z.wert.length > 4 ? "passt" : undefined} style={{ ["--zeichen" as any]: Math.max(1, z.wert.length) }}>{z.wert}</b>
                    {z.hinweis && <small title={z.hinweis}>{z.hinweis}</small>}
                  </div>
                </div>
              ))}
              {aufgeschoben && !daten && (
                <p className="r-team-kachel-leer">
                  <span>Deine Zahlen kommen mit dem Team-Feed.</span>
                  <button type="button" className="on-text-knopf r-team-kachel-leer-knopf" onClick={zumFeed}>Feed öffnen ›</button>
                </p>
              )}
              {(feedStand === "fehler" && !daten) || (daten && tageszahlen.length === 0) ? (
                <p className="r-team-kachel-leer">{daten ? "Für heute gibt es noch keine Zahlen." : "Deine Zahlen lassen sich gerade nicht laden."}</p>
              ) : null}
            </div>
          </section>
        </div>
      </div>

      {/* Handy: der Umschalter. Beide Adressen bleiben (Strg-/⌘-Klick öffnet sie neu) — ein normaler Tipp wechselt nur hier. */}
      <nav className="r-team-segment" aria-label="Teil des Raums" ref={segment}>
        <Link href="/agent/space" aria-current={ansicht === "feed" ? "true" : undefined} aria-controls="r-team-feed" onClick={wechseln("feed")}>
          Team-Feed{neuGesamt > 0 && <em>{neuGesamt} neu</em>}
        </Link>
        <Link href="/agent/flur" aria-current={ansicht === "leute" ? "true" : undefined} aria-controls="r-team-leute" onClick={wechseln("leute")}>
          Wer ist da{leuteStand === "ok" && <em>{online.length} online</em>}
        </Link>
      </nav>

      {/* ── B · links „Wer ist da“, rechts der Feed ─────────────────────────────────────────────────────────── */}
      <div className="r-team-flaeche">
        <section id="r-team-leute" className="r-team-leute r-team-panel" data-offen={kurzAuf ? "1" : "0"} aria-label="Wer ist da">
          {/* Rechner schmal: die kleine Karte über dem Feed — antippen klappt die ganze Liste auf. */}
          <button type="button" className="r-team-leute-kurz" aria-expanded={kurzAuf} aria-controls="r-team-leute-voll" onClick={() => setKurzAuf((v) => !v)}>
            <span className="r-team-stapel" aria-hidden="true">
              {[...online, ...pause].slice(0, 7).map((p) => <Gesicht key={p.id} src={p.avatar} name={p.name} groesse={32} punkt={(STATUS[p.status] ?? STATUS.weg).farbe} />)}
            </span>
            <span className="r-team-leute-kurz-text">
              <b>Wer ist da</b>
              {/* Rechner schmal: Hier steht auch, wie frisch die Liste ist (die Kopfzeile „Stand …“ ist dort ausgeblendet). */}
              <small>{leuteStand === "ok" ? `${online.length} online · ${pause.length} Pause · ${weg.length} offline${standText ? ` · ${standText}` : ""}` : leuteStand === "fehler" ? "Gerade nicht abrufbar" : "Wird geladen …"}</small>
            </span>
            <span className="r-team-leute-kurz-tun">{kurzAuf ? "Zuklappen" : "Alle ansehen"}<Zeichen n="winkel" /></span>
          </button>

          <div className="r-team-leute-voll" id="r-team-leute-voll">
            <header className="r-team-leute-kopf">
              <h2>Wer ist da</h2>
              {standText && <small>{standText}</small>}
            </header>
            {leuteStand === "laedt" && (
              <div className="r-team-leute-laedt" aria-busy="true" aria-label="Die Liste wird geladen">
                {[0, 1, 2, 3].map((i) => <div key={i} className="on-skelett r-team-zeile-skelett" />)}
              </div>
            )}
            {leuteStand === "fehler" && (
              <div className="r-team-still" role="alert">
                <b>Die Liste lässt sich gerade nicht laden.</b>
                <p>Das heißt nicht, dass niemand da ist – es fehlt nur die Antwort vom Server.</p>
                <button type="button" className="on-knopf klein" disabled={leuteLaedt} onClick={() => void leuteNochmal()}>{leuteLaedt ? "Lädt …" : "Nochmal versuchen"}</button>
                {leuteVersuch > 0 && !leuteLaedt && <p className="on-fehlertext">Noch keine Antwort ({leuteVersuch}. Versuch). Warte kurz und versuch es dann noch einmal.</p>}
              </div>
            )}
            {leuteStand === "ok" && (
              <>
                <div className="r-team-gruppe">
                  <h3 className="r-team-gruppe-kopf"><i className="on-punkt-farbe gruen" aria-hidden="true" />Online<em>{online.length}</em></h3>
                  {online.length === 0
                    ? <p className="r-team-gruppe-leer">Gerade ist niemand online.</p>
                    : <ul className="r-team-personen">{online.map((p, i) => <PersonZeile key={p.id} p={p} ich={p.id === ich?.id} i={i} />)}</ul>}
                </div>
                <div className="r-team-gruppe">
                  <h3 className="r-team-gruppe-kopf"><i className="on-punkt-farbe warn" aria-hidden="true" />Pause<em>{pause.length}</em></h3>
                  {pause.length === 0
                    ? <p className="r-team-gruppe-leer">Gerade macht niemand Pause.</p>
                    : <ul className="r-team-personen">{pause.map((p, i) => <PersonZeile key={p.id} p={p} ich={p.id === ich?.id} i={i} />)}</ul>}
                </div>
                <div className="r-team-gruppe">
                  <h3 className="r-team-gruppe-h">
                    <button type="button" className="r-team-gruppe-kopf r-team-gruppe-knopf" aria-expanded={offlineAuf} aria-controls="r-team-offline"
                            onClick={() => setOfflineAuf((v) => !v)}>
                      <i className="on-punkt-farbe still" aria-hidden="true" />Offline<em>{weg.length}</em>
                      <span className="r-team-gruppe-tun">{offlineAuf ? "zuklappen" : "zeigen"}<Zeichen n="winkel" groesse={14} /></span>
                    </button>
                  </h3>
                  {offlineAuf && (weg.length === 0
                    ? <p className="r-team-gruppe-leer" id="r-team-offline">Alle sind da.</p>
                    : <ul className="r-team-personen" id="r-team-offline">{weg.map((p, i) => <PersonZeile key={p.id} p={p} ich={p.id === ich?.id} i={i} />)}</ul>)}
                </div>
              </>
            )}
            <p className="r-team-status-satz"><i className="on-punkt-farbe blau" aria-hidden="true" />{statusSatz}</p>
          </div>
        </section>

        <section id="r-team-feed" className="r-team-feed r-team-panel" aria-labelledby="r-team-feed-titel">
          <div className="r-team-feed-kopf" ref={feedKopf} tabIndex={-1}>
            <h2 id="r-team-feed-titel">Team-Feed</h2>
            <p>Was alle angeht: Ansagen, Erfolge, Fragen.</p>
          </div>

          {/* ── Angepinnt: höchstens zwei, aufklappbar ─────────────────────────────────────────────────────── */}
          {angepinnte.length > 0 && (
            <section className="r-team-angepinnt" aria-label="Angepinnt">
              <h3 className="r-team-klein-titel"><Zeichen n="nadel" groesse={14} />Angepinnt</h3>
              {angepinnte.map((p) => {
                const offen = pinOffen === p.id;
                return (
                  <div key={p.id} className={`r-team-pin${offen ? " offen" : ""}`}>
                    {/* Zu: die erste Zeile. Offen: wer und wann + „Zuklappen“ — der Text steht darunter (nicht doppelt). */}
                    <button type="button" className="r-team-pin-knopf" aria-expanded={offen} aria-controls={`r-team-pin-${p.id}`}
                            onClick={() => setPinOffen(offen ? null : p.id)}>
                      {offen
                        ? <span className="r-team-pin-text ist-offen">{autorName(p)} · <time dateTime={p.am} title={volleZeit(p.am)}>{wann(p.am)}</time></span>
                        : <span className="r-team-pin-text">{p.text.split("\n")[0].slice(0, 120)}</span>}
                      {offen && <span className="r-team-pin-zu">Zuklappen</span>}
                      <span className="r-team-pin-pfeil"><Zeichen n="winkel" /></span>
                    </button>
                    {offen && (
                      <div className="r-team-pin-inhalt" id={`r-team-pin-${p.id}`}>
                        <p className="r-team-text">{p.text}</p>
                        {daten?.darfVerwalten && (
                          <button type="button" id={`r-team-loesen-${p.id}`} className="on-leise-knopf klein" disabled={loest === p.id} onClick={() => void loesen(p.id)}>
                            {loest === p.id ? "Wird gelöst …" : "Nicht mehr anpinnen"}
                          </button>
                        )}
                        {pinFehler?.id === p.id && <p className="on-fehlertext" role="alert">{pinFehler.text}</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {/* ── Schreiben: „Was läuft bei dir?“ ────────────────────────────────────────────────────────────── */}
          <div ref={komposer} className={`r-team-schreiben${gross ? " ist-gross" : ""}`} data-fiaon="team-schreiben"
               role="group" aria-label="Neuer Beitrag">
            <div className="r-team-schreiben-kopf">
              <Gesicht src={ich?.avatar ?? null} name={ich?.name ?? ich?.vorname ?? vorname} groesse={40} />
              <textarea
                ref={feld}
                value={text}
                maxLength={MAX_ZEICHEN}
                onChange={(e) => {
                  setText(e.target.value);
                  if (fehler && fehlerOrt === "text") setFehler(null);
                  e.target.style.height = "auto";
                  e.target.style.height = `${Math.min(320, e.target.scrollHeight)}px`;
                }}
                onFocus={() => setGross(true)}
                onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && getrimmt >= 3 && !busy) { e.preventDefault(); void senden(); } }}
                placeholder="Was läuft bei dir?"
                rows={1}
                className="r-team-feld"
                aria-label="Beitrag schreiben"
                aria-invalid={!!fehler && fehlerOrt === "text"}
                aria-describedby="r-team-schreiben-zaehler"
              />
            </div>

            {bild && (
              <div className="r-team-vorschau">
                <img src={bild} alt="Gewähltes Bild" />
                <button type="button" className="r-team-rund-klein" onClick={() => setBild(null)} aria-label="Bild entfernen" title="Bild entfernen">
                  <Zeichen n="kreuz" />
                </button>
              </div>
            )}

            {akte && (
              <div className="r-team-akte-wahl">
                <span className="r-team-akte-zeichen" aria-hidden="true"><Zeichen n="akte" /></span>
                <span className="r-team-akte-rest">
                  <b>Akte {akte.ref} hängt dran</b>
                  <small>Im Feed erscheint nur die Referenz (die Nummer der Akte) – kein Name, kein Betrag.</small>
                </span>
                <button type="button" className="r-team-rund-klein" onClick={() => setAkte(null)} aria-label="Akte entfernen" title="Akte entfernen">
                  <Zeichen n="kreuz" />
                </button>
              </div>
            )}

            {gross && (
              <div className="r-team-schreiben-fuss">
                {akteOffen && !akte && (
                  <div className="r-team-aktesuche" id="r-team-aktesuche">
                    <label className="on-feld">
                      <span>Akte suchen – Name oder Referenz (Nummer der Akte)</span>
                      <input ref={akteFeld} className="on-eingabe" value={akteSuche} onChange={(e) => setAkteSuche(e.target.value)} onKeyDown={akteTasten}
                             placeholder="Mindestens 2 Zeichen …" role="combobox" aria-autocomplete="list" aria-expanded={akteTreffer.length > 0}
                             aria-controls="r-team-akte-liste" aria-activedescendant={akteTreffer.length ? `r-team-akte-${akteAktiv}` : undefined}
                             aria-invalid={akteSucheStand === "fehler"} />
                    </label>
                    {akteSucheStand === "sucht" && <p className="r-team-klein" role="status">Sucht …</p>}
                    {akteSucheStand === "leer" && <p className="r-team-klein" role="status">Keine Akte gefunden. Du findest nur Akten, die du sehen darfst.</p>}
                    {akteSucheStand === "fehler" && <p className="on-fehlertext" role="alert">Die Suche klappt gerade nicht. Bitte gleich noch einmal.</p>}
                    {akteTreffer.length > 0 && (
                      <div className="r-team-akte-liste" role="listbox" id="r-team-akte-liste" aria-label="Gefundene Akten">
                        {akteTreffer.map((t, i) => (
                          <button key={t.ref} id={`r-team-akte-${i}`} type="button" role="option" aria-selected={i === akteAktiv}
                                  className={i === akteAktiv ? "an" : ""} onMouseEnter={() => setAkteAktiv(i)} onClick={() => akteWaehlen(t)}>
                            <b>{t.name}</b><span>{t.ref}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <p className="r-team-hinweis"><i className="on-punkt-farbe still" aria-hidden="true" />
                  {daten?.hinweis || "Keine Kundendaten hier."} Geht es um einen Kunden? Häng die Akte an.
                </p>
                {fehler && <p className="on-fehlertext r-team-fehler" role="alert">{fehler}</p>}

                <div className="r-team-werkzeuge">
                  <label className="on-leise-knopf klein r-team-bildknopf">
                    <Zeichen n="bild" />Bild
                    <input ref={dateiFeld} type="file" accept="image/jpeg,image/png,image/webp" className="r-team-datei" aria-label="Bild anhängen (JPEG, PNG oder WebP)"
                           aria-invalid={!!fehler && fehlerOrt === "bild"}
                           onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void bildWaehlen(f); }} />
                  </label>
                  {!akte && (
                    <button ref={akteKnopf} type="button" className="on-leise-knopf klein r-team-akteknopf" aria-expanded={akteOffen} aria-controls="r-team-aktesuche"
                            title={akteOffen ? "Aktensuche schließen" : "Eine Akte anhängen – im Feed steht dann nur ihre Nummer"}
                            onClick={() => setAkteOffen((v) => !v)}>
                      <Zeichen n="akte" />Akte
                    </button>
                  )}
                  <span className="r-team-zaehler" id="r-team-schreiben-zaehler">{zaehlerText}</span>
                  <span className="r-team-werkzeuge-rechts">
                    <button type="button" className="on-leise-knopf klein" disabled={busy} onClick={schreibenAbbrechen}>Abbrechen</button>
                    <button type="button" className="on-knopf klein" disabled={busy || getrimmt < 3} title="Teilen (⌘ oder Strg + Enter)"
                            onClick={() => void senden()}>
                      {busy ? "Wird geteilt …" : "Teilen"}
                    </button>
                  </span>
                </div>
              </div>
            )}
            {gut?.ort === "komposer" && (
              <div className={`r-team-gut-huelle${gutGeht ? " geht" : ""}`}><div><p className="on-gut r-team-gut" role="status"><Haken />{gut.text}</p></div></div>
            )}
          </div>

          {/* ── Neue Beiträge, während man liest: eine ruhige Zeile, nichts klebt ─────────────────────────────── */}
          <div aria-live="polite" className="r-team-neu-huelle">
            {neuWartet > 0 && (
              <button type="button" className="r-team-neu-zeile" disabled={neuLaedt} onClick={() => void neueZeigen()}>
                <Zeichen n="pfeilHoch" />
                {neuLaedt ? "Holt die neuen Beiträge …" : `${neuWartet}${neueVoll ? "+" : ""} ${neuWartet === 1 && !neueVoll ? "neuer Beitrag" : "neue Beiträge"} – anzeigen`}
              </button>
            )}
            {neuFehler && neuWartet > 0 && !neuLaedt && <p className="on-fehlertext r-team-neu-fehler" role="alert">{neuFehler}</p>}
          </div>

          {/* ── Der Feed ───────────────────────────────────────────────────────────────────────────────────── */}
          {feedStand === "laedt" && !daten && (
            <div className="r-team-feed-laedt" aria-busy="true" aria-label="Der Feed wird geladen">
              {[0, 1, 2].map((i) => <div key={i} className="on-skelett r-team-post-skelett" />)}
            </div>
          )}
          {feedStand === "fehler" && !daten && (
            <div className="r-team-still" role="alert">
              <b>Der Feed lässt sich gerade nicht laden.</b>
              <p>{feedFehler ? `${feedFehler} ` : ""}Meistens hilft es, kurz zu warten und es noch einmal zu versuchen. Schreiben geht trotzdem.</p>
              <button type="button" className="on-knopf klein" disabled={feedLaedtNeu} onClick={() => void nochmalLaden()}>{feedLaedtNeu ? "Lädt …" : "Nochmal versuchen"}</button>
              {feedVersuch > 0 && !feedLaedtNeu && <p className="on-fehlertext">Noch keine Antwort ({feedVersuch}. Versuch). Warte kurz und versuch es dann noch einmal.</p>}
            </div>
          )}
          {daten && posts.length === 0 && (
            <div className="r-team-leer-karte">
              <Leer titel="Noch keine Beiträge" text="Schreib den ersten – einen Erfolg, eine Frage, einen Gedanken. Das ganze Team liest mit."
                    knopf={<button type="button" className="on-knopf" onClick={zumSchreiben}>Beitrag schreiben</button>} />
            </div>
          )}

          {posts.map((p, i) => {
            const system = p.autorTyp === "system" || !!p.autoArt;
            const feier = !!p.autoArt && FEIER_ARTEN.has(p.autoArt);
            const art = p.autoArt ? ART_MARKE[p.autoArt] : undefined;
            const autor = autorName(p);
            // Minuten, die das Ändern noch geht (der Server erlaubt 15). „jetzt“ tickt alle 30 s und zeichnet neu.
            const rest = p.meiner && p.bearbeitbarBis ? Math.min(15, Math.ceil((new Date(p.bearbeitbarBis).getTime() - Math.max(jetzt, Date.now())) / 60000)) : 0;
            const darfAendern = rest > 0;
            const darfWeg = p.meiner || !!daten?.darfVerwalten;
            const fadenOffen = kommentarZu === p.id;
            return (
              <article key={p.id} id={`r-team-post-${p.id}`} data-post={p.id} tabIndex={-1} aria-labelledby={`r-team-autor-${p.id}`}
                       className={`r-team-post${system ? " ist-system" : ""}${frisch === p.id ? " ist-frisch" : ""}${menue === p.id ? " menue-offen" : ""}`}
                       style={{ ["--i" as any]: Math.min(i, 8) }}>
                <header className="r-team-post-kopf">
                  {system ? <SystemGesicht /> : <Gesicht src={p.autorAvatar} name={autor} groesse={42} />}
                  <div className="r-team-post-wer">
                    <p className="r-team-autor" id={`r-team-autor-${p.id}`}>
                      <span className="r-team-autor-name">{autor}</span>
                      {p.autorTyp === "leitung" && p.autorName && <span className="r-team-chip">Leitung</span>}
                      {system && <span className="r-team-chip" title="Diesen Beitrag schreibt die Plattform selbst">Automatisch</span>}
                    </p>
                    <p className="r-team-meta">
                      <time dateTime={p.am} title={volleZeit(p.am)}>{wann(p.am)}</time>
                      {p.bearbeitet && <span>bearbeitet</span>}
                      {art && <span className="r-team-art"><i className={`on-punkt-farbe ${feier ? "gruen" : "blau"}`} aria-hidden="true" />{art}</span>}
                      {/* „Neu“ ohne Farbpunkt — Grün heißt im Raum „online“ bzw. Erfolg. */}
                      {neuIds.has(p.id) && <span className="on-marke-chip r-team-neu-marke" title="Neu seit deinem letzten Besuch">Neu</span>}
                    </p>
                  </div>
                </header>

                {bearbeite === p.id ? (
                  <div className="r-team-aendern">
                    <label className="on-feld">
                      <span>Beitrag ändern{rest > 0 ? ` – noch ${rest} Min. möglich` : " – die 15 Minuten zum Ändern sind um, Speichern klappt nicht mehr"}</span>
                      <textarea className="on-eingabe r-team-aendern-feld" value={bearbeiteText} maxLength={MAX_ZEICHEN} rows={4} autoFocus
                                aria-invalid={!!bearbeiteFehler}
                                onChange={(e) => { setBearbeiteText(e.target.value); setBearbeiteFehler(null); }}
                                onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); setBearbeite(null); } }} />
                    </label>
                    <p className="r-team-klein">
                      {bearbeiteText.trim().length < 3 ? `Noch ${3 - bearbeiteText.trim().length} Zeichen, dann kannst du speichern.` : `${bearbeiteText.length.toLocaleString("de-DE")} / ${MAX_ZEICHEN.toLocaleString("de-DE")} Zeichen`}
                    </p>
                    {bearbeiteFehler && <p className="on-fehlertext" role="alert">{bearbeiteFehler}</p>}
                    <div className="r-team-knoepfe">
                      <button type="button" className="on-leise-knopf klein" disabled={speichert} onClick={() => setBearbeite(null)}>Abbrechen</button>
                      <button type="button" className="on-knopf klein" disabled={speichert || bearbeiteText.trim().length < 3} onClick={() => void speichern(p.id)}>
                        {speichert ? "Speichert …" : "Speichern"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="r-team-text">{p.text}</p>
                )}
                {gut?.ort === `post-${p.id}` && (
                  <div className={`r-team-gut-huelle${gutGeht ? " geht" : ""}`}><div><p className="on-gut r-team-gut" role="status"><Haken />{gut.text}</p></div></div>
                )}

                {p.hatBild && (
                  <button type="button" className="r-team-bild" aria-label={`Bild von ${autor} groß ansehen`}
                          onClick={() => setLightbox(bildAdresse(p.id))}>
                    <img src={bildAdresse(p.id)} alt="" loading="lazy" />
                    <span className="r-team-bild-hinweis" aria-hidden="true">Groß ansehen</span>
                  </button>
                )}

                {p.akteRef && (
                  <Link href={`/agent/kunden?ref=${encodeURIComponent(p.akteRef)}`} className="r-team-akte"
                        title="Öffnet die Akte im Raum Pipeline – wenn du sie sehen darfst.">
                    <span className="r-team-akte-zeichen" aria-hidden="true"><Zeichen n="akte" /></span>
                    <span className="r-team-akte-rest"><b>Akte öffnen</b><small>{p.akteRef}</small></span>
                    <span className="r-team-akte-pfeil" aria-hidden="true">›</span>
                  </Link>
                )}

                <div className="r-team-post-fuss">
                  {(daten?.reaktionen ?? []).map((art2) => {
                    const m = REAKTIONS_MARKE[art2] ?? { titel: art2, zeichen: "daumenHoch" as ZeichenName };
                    const n = p.reaktionen[art2] ?? 0;
                    const an = p.meine === art2;
                    return (
                      <button key={art2} type="button" className="r-team-reaktion" aria-pressed={an}
                              title={an ? `${m.titel} – nochmal klicken nimmt ihn zurück` : m.titel}
                              aria-label={`${m.titel}${n > 0 ? `, ${n}` : ""}${an ? " – nochmal klicken nimmt ihn zurück" : ""}`}
                              onClick={() => void reagieren(p.id, art2)}>
                        <Zeichen n={m.zeichen} groesse={17} />
                        {/* Der Platz für die Zahl bleibt immer frei — so steht „Kommentieren“ in jedem Beitrag an derselben Stelle. */}
                        <span key={n} className="r-team-zaehl" aria-hidden={n > 0 ? undefined : true}>{n > 0 ? n : ""}</span>
                      </button>
                    );
                  })}
                  <button type="button" className="r-team-kommentar-knopf" aria-expanded={fadenOffen} aria-controls={`r-team-faden-${p.id}`}
                          onClick={() => setKommentarZu(kommentarZu === p.id ? null : p.id)}>
                    <Zeichen n="blase" />
                    {p.kommentare.length > 0 ? `${p.kommentare.length} ${p.kommentare.length === 1 ? "Kommentar" : "Kommentare"}` : "Kommentieren"}
                  </button>
                  {darfWeg && (
                    <div className="r-team-mehr-huelle">
                      <button type="button" id={`r-team-mehr-${p.id}`} className="r-team-mehr" aria-haspopup="menu" aria-expanded={menue === p.id}
                              aria-controls={menue === p.id ? `r-team-menue-${p.id}` : undefined}
                              aria-label="Weitere Aktionen zum Beitrag" title="Weitere Aktionen: ändern oder entfernen"
                              onClick={() => setMenue(menue === p.id ? null : p.id)}>
                        <Zeichen n="mehr" groesse={18} />
                      </button>
                      {menue === p.id && (
                        <div className={`r-team-menue${menueUnten ? " unten" : ""}`} role="menu" id={`r-team-menue-${p.id}`} aria-label="Aktionen zum Beitrag">
                          {darfAendern && (
                            <button type="button" role="menuitem"
                                    onClick={() => { setBearbeiteText(p.text); setBearbeiteFehler(null); setMenue(null); setBearbeite(p.id); }}>
                              <span>Ändern</span><small>noch {rest} Min.</small>
                            </button>
                          )}
                          <button type="button" role="menuitem" onClick={() => loeschenFragen(p)}>
                            <span>{p.meiner ? "Zurücknehmen" : "Entfernen"}</span><small>{p.meiner ? "dein Beitrag" : "für alle"}</small>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {reaktionFehler === p.id && <p className="on-fehlertext r-team-fuss-fehler" role="alert">Der Daumen ließ sich nicht speichern. Bitte noch einmal.</p>}

                {/* ── Kommentare: die neuesten sichtbar, ältere auf Klick ─────────────────────────────────── */}
                {fadenOffen && (() => {
                  const ids = new Set(p.kommentare.map((k) => k.id));
                  const oben = p.kommentare.filter((k) => !k.antwortAuf || !ids.has(k.antwortAuf));
                  const alleAuf = alleKommentare.has(p.id);
                  const sichtbar = alleAuf ? oben : oben.slice(-3);
                  const verborgen = oben.length - sichtbar.length;
                  return (
                    <div className="r-team-faden" id={`r-team-faden-${p.id}`}>
                      {verborgen > 0 && (
                        <button type="button" className="r-team-aeltere" onClick={() => setAlleKommentare((m) => new Set(m).add(p.id))}>
                          {verborgen === 1 ? "1 älteren Kommentar anzeigen" : `${verborgen} ältere Kommentare anzeigen`}
                        </button>
                      )}
                      {oben.length === 0 && <p className="r-team-faden-leer">Noch kein Kommentar. Schreib den ersten.</p>}
                      {sichtbar.map((k) => {
                        const antworten = p.kommentare.filter((x) => x.antwortAuf === k.id);
                        return (
                          <div key={k.id} className="r-team-zweig">
                            <KommentarZeile k={k} onAntwort={() => antwortSetzen(k.id, k.name)} onWeg={() => kommentarFragen(k, p.id)} />
                            {antworten.length > 0 && (
                              <div className="r-team-antworten">
                                {antworten.map((x) => (
                                  <KommentarZeile key={x.id} k={x} onAntwort={() => antwortSetzen(k.id, x.name)} onWeg={() => kommentarFragen(x, p.id)} />
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      <div className="r-team-kommentar-eingabe">
                        {antwortAuf && (
                          <p className="r-team-antwort-hinweis">
                            Antwort an <b>{antwortAuf.name}</b>
                            <button type="button" className="r-team-text-knopf" onClick={() => setAntwortAuf(null)}>Antwort abbrechen</button>
                          </p>
                        )}
                        <div className="r-team-kommentar-neu">
                          <Gesicht src={ich?.avatar ?? null} name={ich?.name ?? ich?.vorname ?? vorname} groesse={30} />
                          <input ref={kommentarFeld} className="on-eingabe r-team-kommentar-feld" value={kommentarText} maxLength={MAX_ZEICHEN}
                                 aria-label={antwortAuf ? `Antwort an ${antwortAuf.name}` : "Kommentar schreiben"} aria-invalid={!!kommentarFehler}
                                 placeholder={antwortAuf ? `Antwort an ${antwortAuf.name} …` : "Etwas dazu sagen …"}
                                 onChange={(e) => { setKommentarText(e.target.value); setKommentarFehler(null); }}
                                 onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void kommentieren(p.id); } }} />
                          <button type="button" className="on-knopf klein r-team-senden" disabled={kommentiert || kommentarText.trim().length < 2}
                                  onClick={() => void kommentieren(p.id)}>
                            {kommentiert ? "Sendet …" : "Senden"}
                          </button>
                        </div>
                        {kommentarFehler
                          ? <p className="on-fehlertext" role="alert">{kommentarFehler}</p>
                          : <p className="r-team-klein">{kommentarText.trim().length === 1 ? "Noch 1 Zeichen." : "Enter oder „Senden“ schickt den Kommentar ab."}</p>}
                      </div>
                    </div>
                  );
                })()}
              </article>
            );
          })}

          {/* Der Fühler fürs Nachladen — unsichtbar, 400 px Vorlauf. */}
          <div ref={fuehler} aria-hidden="true" className="r-team-fuehler" />
          {laedtMehr && <p className="r-team-lade" role="status">Lädt ältere Beiträge …</p>}
          {nachladeFehler && (
            <div className="r-team-nachlade-fehler" role="alert">
              <p className="on-fehlertext">{nachladeFehler}</p>
              <button type="button" className="on-leise-knopf klein" onClick={() => setNachladeFehler(null)}>Nochmal</button>
            </div>
          )}
          {!mehr && posts.length > 10 && <p className="r-team-ende">Das sind alle Beiträge.</p>}
        </section>
      </div>

      {/* ── Die Fenster: der Baustein Dialog hängt sich selbst an <body> (über Telefon- und Rundgang-Knopf). Der Inhalt
           trägt die Marke .r-team-dialog — daran hängen Fokusring, Knopfgrößen am Handy und „Bild groß“ (office-raum-team.css). */}
      <Dialog offen={!!loesche} zu={loeschenSchliessen}
              titel={loesche?.meiner ? "Beitrag zurücknehmen?" : "Beitrag entfernen?"}
              unter={loesche?.meiner
                ? "Er verschwindet aus dem Feed – mit allen Daumen und Kommentaren."
                : "Er verschwindet für alle. Das wird mit deinem Namen festgehalten."}
              fuss={(
                <>
                  <button type="button" className="on-leise-knopf" disabled={entfernt} onClick={() => setLoesche(null)}>Behalten</button>
                  <button type="button" className="on-knopf r-team-dialog-ja" disabled={entfernt} onClick={() => void entfernen(loesche?.id ?? -1)}>
                    {entfernt ? "Einen Moment …" : loesche?.meiner ? "Ja, zurücknehmen" : "Ja, entfernen"}
                  </button>
                </>
              )}>
        <div className="r-team-dialog">
          {loesche && <p className="r-team-zitat">„{kurz(loesche.text)}“</p>}
          {loeschFehler && <p className="on-fehlertext" role="alert">{loeschFehler}</p>}
        </div>
      </Dialog>

      <Dialog offen={!!kommentarFrage} zu={kommentarFrageSchliessen} titel="Kommentar löschen?"
              unter="Er verschwindet für alle. Antworten anderer darauf bleiben stehen."
              fuss={(
                <>
                  <button type="button" className="on-leise-knopf" disabled={kommentarLoescht} onClick={kommentarFrageSchliessen}>Behalten</button>
                  <button type="button" className="on-knopf r-team-dialog-ja" disabled={kommentarLoescht} onClick={() => void kommentarWeg(kommentarFrage?.id ?? -1)}>
                    {kommentarLoescht ? "Einen Moment …" : "Ja, löschen"}
                  </button>
                </>
              )}>
        <div className="r-team-dialog">
          {kommentarFrage && <p className="r-team-zitat">„{kurz(kommentarFrage.text)}“</p>}
          {kommentarLoeschFehler && <p className="on-fehlertext" role="alert">{kommentarLoeschFehler}</p>}
        </div>
      </Dialog>

      <Dialog offen={!!lightbox} zu={() => setLightbox(null)} breit label="Bild groß"
              titel="Bild" unter={lightboxPost ? `Aus dem Beitrag von ${autorName(lightboxPost)}` : undefined}
              fuss={<button type="button" className="on-leise-knopf" onClick={() => setLightbox(null)}>Schließen</button>}>
        <div className="r-team-dialog r-team-dialog-bild">
          {lightbox && <img src={lightbox} alt={lightboxPost ? `Bild aus dem Beitrag von ${autorName(lightboxPost)}` : "Bild aus dem Beitrag"} className="r-team-gross-bild" />}
        </div>
      </Dialog>

      <Rundgang raum="team" titel={RUNDGANG_TEAM_TITEL} schritte={RUNDGANG_TEAM} />
    </div>
  );
}
