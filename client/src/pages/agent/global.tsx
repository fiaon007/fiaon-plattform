// ═══════════════════════════════════════════════════════════════════════════
// /agent/global — DIE AUFTRÄGE VON FIAON GLOBAL (17.09.2026, E-188)
//
// Justin (17.09.2026): „Mach alles fix fertig, keine Platzhalter." Die Pakete
// von FIAON Global versprechen einen eigenen Dokumentenraum, einen
// Pflichtenkalender, einen festen Ansprechpartner und einen monatlichen
// Durchgang. Der Kunde hat dafür seine Seite „Mein Auftrag" — und die Person,
// die das alles LIEFERT (zuständig: die Vertriebsleitung), hat
// dieses Werkzeug: hier die Liste, unter /agent/global/:ref die Akte.
//
// ── WAS DIE LISTE BEANTWORTET ──────────────────────────────────────────────
//   · Wo liegt Geld ohne Arbeit? „Bezahlt, nicht gestartet" steht ganz oben.
//   · Welche Frist kommt als Nächstes? Danach wird sortiert, dann nach Alter.
//   · Was fehlt je Auftrag? Offene Unterlagen, nächster Schritt, Stichtag.
// Geld wird hier nicht gebucht — der Zahlungseingang läuft über den einen Weg
// des Hauses und startet den Auftrag von selbst.
//
// ── WER DAS SIEHT ──────────────────────────────────────────────────────────
// Die zuständige Person des Auftrags, die Vertriebsleitung, Admin/Chef. Alle
// anderen bekommen vom Server 403 — dann sagt die Seite das in einem Satz, und
// die Leiste zeigt den Raum gar nicht erst (OfficeShell). Der Server zu dieser
// Seite: GET /api/fiaon/agent/global/auftraege. Reine Logik (Lesen, Sortieren,
// Zählen) liegt in global-logik.ts und wird von scripts/pruef-global-office.ts
// geprüft.
//
// ── E-567 (09.12.2026): IM NEUEN OFFICE-STIL ─────────────────────────────────
// Justin: „Mischung aus B und C … nichts mehr Blaues … JEDE Seite … jeder Knopf … 100 % funktionieren … Scrollverhalten“.
// VORHER: dunkle Fläche, acht Spalten je Zeile, Erklärungen nur im Tooltip, nach der Akte begann die Liste von vorn,
//   „Aktualisieren“ bestätigte nichts und ließ bei einem Fehler Kacheln und Liste verschwinden.
// NACHHER:
//   C oben  — vier Kacheln mit dünner Zahl; „Bezahlt – Start fehlt“, „Offen, unbezahlt“, „In Arbeit“ setzen den Filter.
//   B unten — Filter und Suche oben im Arbeitsplatz, links die Liste (Punkt, Firma, Leistung · nächster Schritt, Hinweis),
//             rechts die Vorschau mit allem, was vorher im Tooltip stand, und „Akte öffnen“. Am Handy: Liste → Vorschau,
//             „Zurück“ führt an dieselbe Stelle der Liste.
//   Filter, Suche und der gewählte Auftrag bleiben gemerkt (sessionStorage, 60 Minuten) — nach der Akte geht es dort weiter.
//   „Aktualisieren“ zeigt „Stand hh:mm Uhr“ und eine Meldung; scheitert es, bleibt die Liste stehen (Meldung + Satz am Knopf).
//   Leise nachladen wie die Startseite: alle zwei Minuten und beim Zurückkommen ins Fenster.
// Die Seite schreibt weiterhin nichts — nur GET. Rundgang-Ziele bleiben: .gl-zahlen, .gl-leiste, .gl-tafel, .gl-angebote-link.
// Aussehen: client/src/styles/office-raum-global.css (Präfix .r-global-) auf den Bausteinen aus office-neu/bausteine.
//
// ── E-567 FIX-RUNDE 1 (10.12.2026, drei Prüfer) ─────────────────────────────
// VORHER → NACHHER:
//   · Klick auf „Aktualisieren“ während des leisen Nachladens ging verloren → er zeigt sofort „Lädt …“ und bekommt Haken/Meldung.
//   · Die Liste rollte in sich (Box in Box), Zeilen wurden gequetscht, die Vorschau stand oben fest und änderte sich außer Bild →
//     die Liste läuft mit der Seite, die Vorschau bleibt in ihrer Spalte im Bild (wie die Startseite).
//   · Suche/Filter ließen die Seite springen → der Arbeitsplatz hält seine Höhe, sobald gefiltert wurde.
//   · Zurück aus der Akte stand die Zeile am Rechner unter dem Bildrand → sie kommt ins Bild und hat den Fokus — aber nur,
//     wenn man wirklich aus der Akte kommt (über die Leiste beginnt die Seite oben).
//   · Handy: Die Zurück-Geste schließt die Vorschau (eigener Verlaufseintrag), statt den Raum zu verlassen.
//   · Rundgang: kein Knopf, solange die Handy-Vorschau offen ist (seine Ziele sind dann versteckt); sperrt der Server die
//     offenen Angebote (Back Office), steht der Schritt dazu mittig statt ins Leere zu zeigen.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as TastenEreignis, type MutableRefObject, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { AgentShell, api, useAgentInfo } from "./shared";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import {
  type GlobalZeile, type GlobalFilter, FILTER_TEXT, STATUS_TEXT, ETAPPEN_TITEL, JAHRESBETREUUNG_MARKE, LAND_NAME,
  zeilenLesen, sortiere, kopfZahlen, filtere, tagText, fristLage, euroText, berlinTag,
} from "./global-logik";
import { globalZugriffMerken } from "./global-zugriff";
import { useNeueSeite, useMeldung, Seitenkopf, Zahl, istHandy, ohneBewegung } from "./office-neu/bausteine";
import "@/styles/office-rundgang.css";
import "@/styles/office-global.css";
import "@/styles/office-raum-global.css";

type Zustand = "laedt" | "ok" | "kein_zugriff" | "nicht_da" | "fehler";
type LadeArt = "erst" | "knopf" | "leise";
type Ton = "rot" | "warn" | "blau" | "gruen" | "still";
/** Die Liste der offenen Angebote: noch keine Antwort · freigegeben · vom Server gesperrt (403) · Antwort ging schief. */
type AngeboteStand = "unbekannt" | "da" | "gesperrt" | "fehler";

export default function AgentGlobalPage() { return <AgentShell><ListeInnen /></AgentShell>; }

/** „Etappe 2 von 4: Die erste Firmenkarte“ — Etappe 0 = noch nichts begonnen, 5 = alles fertig. */
function etappenSatz(etappe: number): string {
  const titel = ETAPPEN_TITEL[Math.min(5, Math.max(0, etappe))] ?? "";
  return etappe <= 0 ? `Noch vor Etappe 1: ${titel}` : etappe >= 5 ? "Alle vier Etappen abgeschlossen" : `Etappe ${etappe} von 4: ${titel}`;
}

/** Die Vier-Punkt-Leiste: Etappe 1–4. Etappe 0 = noch nichts begonnen, 5 = alles fertig. */
export function EtappenPunkte({ etappe }: { etappe: number }) {
  const lesbar = etappenSatz(etappe);
  return (
    <span className="gl-punkte" role="img" aria-label={lesbar} title={lesbar}>
      {[1, 2, 3, 4].map((nr) => <i key={nr} className={nr < etappe ? "fertig" : nr === etappe ? "jetzt" : ""} />)}
    </span>
  );
}

// ── Kurze Namen und Erklärungen für den Filter ──────────────────────────────
// FILTER_TEXT (global-logik.ts) behält seine sechs langen Namen — sie stehen als Erklärung am Knopf (aria-label, title).
const FILTER_KURZ: Record<GlobalFilter, string> = {
  laufend: "Laufend", offen: "Unbezahlt", bezahlt: "Start fehlt", gestartet: "In Arbeit", abgeschlossen: "Fertig", alle: "Alle",
};
const FILTER_ERKLAERT: Record<GlobalFilter, string> = {
  laufend: "Alles, was noch Arbeit braucht – ohne Abgeschlossene und Stornierte.",
  offen: "Unterschrieben, aber noch nicht bezahlt.",
  bezahlt: "Das Geld ist da, das Startgespräch fehlt noch.",
  gestartet: "Gestartete Aufträge, an denen gerade gearbeitet wird.",
  abgeschlossen: "Fertig betreute Aufträge.",
  alle: "Jeder Auftrag – auch abgeschlossene und stornierte.",
};

// ── Merker: Filter, Suche und Auswahl überleben den Weg in die Akte und zurück ──
const MERKER = "fiaon_global_liste";
const MERKER_MS = 60 * 60_000;
/** gewaehlt = nur eine Zeile, die die Person selbst gewählt hat; zurueck = sie ist eben in die Akte gegangen (einmal zurückholen);
 *  ag = der Server sperrt ihr die offenen Angebote (dann kein Platzhalter im Kopf und der Rundgang-Schritt steht mittig). */
interface Merker { filter?: GlobalFilter; suche?: string; gewaehlt?: string | null; alle?: boolean | null; zurueck?: boolean; ag?: boolean }
function merkerLesen(email: string | null | undefined): Merker {
  try {
    const m = JSON.parse(window.sessionStorage.getItem(MERKER) || "null");
    if (!m || m.email !== String(email || "") || Date.now() - Number(m.am) > MERKER_MS) return {};
    return {
      filter: FILTER_TEXT.some(([k]) => k === m.filter) ? (m.filter as GlobalFilter) : undefined,
      suche: typeof m.suche === "string" ? m.suche.slice(0, 120) : undefined,
      gewaehlt: typeof m.gewaehlt === "string" && m.gewaehlt ? m.gewaehlt : null,
      alle: typeof m.alle === "boolean" ? m.alle : null,
      zurueck: m.zurueck === true,
      ag: m.ag === true,
    };
  } catch { return {}; }
}
function merkerSchreiben(email: string | null | undefined, m: Merker): void {
  try { window.sessionStorage.setItem(MERKER, JSON.stringify({ ...m, email: String(email || ""), am: Date.now() })); } catch { /* ohne Merker beginnt die Liste eben von vorn */ }
}
/** Die Zeile ist zurückgeholt — der Merker vergisst „zurueck“, alles andere bleibt (auch die Zeit). */
function merkerZurueckErledigt(): void {
  try {
    const m = JSON.parse(window.sessionStorage.getItem(MERKER) || "null");
    if (m && m.zurueck) window.sessionStorage.setItem(MERKER, JSON.stringify({ ...m, zurueck: false }));
  } catch { /* egal */ }
}

// ── Woher kommt man? Nur „zurück aus der Akte“ holt die gemerkte Zeile ins Bild — ein Ortswechsel über die Leiste beginnt oben ──
// wouter meldet jeden eigenen Ortswechsel als Ereignis (pushState/replaceState), der Browser das Zurück als popstate.
let ortJetzt = typeof window !== "undefined" ? window.location.pathname : "";
let ortDavor = "";
if (typeof window !== "undefined") {
  const ortMerken = () => { if (window.location.pathname !== ortJetzt) { ortDavor = ortJetzt; ortJetzt = window.location.pathname; } };
  for (const ereignis of ["pushState", "replaceState", "popstate"]) window.addEventListener(ereignis, ortMerken);
}
/** Der Ort davor — auch dann richtig, wenn der Ortswechsel gerade läuft und das Ereignis noch nicht gemeldet ist. */
const ausDerAkte = () => /^\/agent\/global\/[^/]+/.test(window.location.pathname !== ortJetzt ? ortJetzt : ortDavor);

// ── Handy: Die offene Vorschau hat einen eigenen Eintrag im Verlauf (gleiche Adresse) — so schließt die Zurück-Geste sie ──
const VORSCHAU_EINTRAG = "rGlobalVorschau";
function verlaufVorschau(): string | null {
  try { const s = window.history.state; return s && typeof s === "object" && typeof s[VORSCHAU_EINTRAG] === "string" ? s[VORSCHAU_EINTRAG] : null; } catch { return null; }
}

// ── Kleine Helfer für die Anzeige ───────────────────────────────────────────
/** „14:05“ — Berliner Zeit über formatToParts (nie Number(format()), das ergab im Haus schon NaN). */
function uhrzeit(ms: number): string {
  if (!ms) return "";
  const teile = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms));
  const t = (art: string) => teile.find((x) => x.type === art)?.value ?? "";
  return `${t("hour")}:${t("minute")}`;
}
/** Klassen zusammensetzen. Die Ziele des Rundgangs stehen so je als eigenes Wort in Anführungszeichen ("gl-zahlen" …) —
 *  daran erkennt der Prüfstand (scripts/pruef-e567-raeume.ts, pruef-global-office.ts), dass es sie weiter gibt. */
const kl = (...namen: (string | false | null | undefined)[]) => namen.filter(Boolean).join(" ");
/** Der Rollbereich des Office ist #root (index.css: html, body, #root mit height 100 % und overflow auto) — nicht das Fenster. */
function rollbereich(): HTMLElement {
  const r = document.getElementById("root");
  if (r && r.scrollHeight > r.clientHeight + 1 && getComputedStyle(r).overflowY !== "visible") return r;
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}
const zeilenId = (ref: string) => `r-global-z-${ref.replace(/[^A-Za-z0-9_-]/g, "_")}`;
const leistungKurz = (z: GlobalZeile) => z.paketName.replace(/^FIAON\s+/i, "");
/** Ein Text vom Server als ganzer Satz (mit Punkt am Ende). */
const satz = (t: string) => (/[.!?…]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);
const unterlagenText = (n: number) => (n === 1 ? "1 Unterlage fehlt" : `${n} Unterlagen fehlen`);
const alterText = (n: number) => (n <= 0 ? "heute angelegt" : n === 1 ? "seit 1 Tag" : `seit ${n} Tagen`);

/** Der Farbpunkt einer Zeile: rot = Frist heute/vorbei, gelb = Start fehlt oder Frist ≤ 30 Tage, dunkel = in Arbeit, grün = fertig, grau = wartet/storniert. */
function zeilenTon(z: GlobalZeile, heute: string): Ton {
  if (z.status === "abgeschlossen") return "gruen";
  if (z.status === "storniert") return "still";
  const lage = fristLage(z.naechsteFrist?.faelligAm ?? null, heute);
  if (lage.ton === "rot") return "rot";
  if (z.status === "bezahlt" || lage.ton === "warn") return "warn";
  if (z.status === "gestartet") return "blau";
  return "still";
}
/** Der kurze Hinweis rechts in der Zeile — das Dringendste zuerst. */
function zeilenHinweis(z: GlobalZeile, heute: string): string {
  if (z.status === "bezahlt") return "Start fehlt";
  if (z.status === "abgeschlossen") return "fertig";
  if (z.status === "storniert") return "storniert";
  const lage = fristLage(z.naechsteFrist?.faelligAm ?? null, heute);
  if (lage.ton !== "still" && lage.text) return lage.text.includes("überfällig") ? "Frist vorbei" : `Frist ${lage.text}`;
  if (z.status === "offen") return "unbezahlt";
  if (z.offeneUnterlagen) return z.offeneUnterlagen === 1 ? "1 fehlt" : `${z.offeneUnterlagen} fehlen`;
  return z.alterTage <= 0 ? "neu" : z.alterTage === 1 ? "1 Tag alt" : `${z.alterTage} Tage alt`;
}

function Haken() {
  return <svg className="r-global-haken" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}
function Pfeil({ links }: { links?: boolean }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={links ? "M15 18l-6-6 6-6" : "M9 6l6 6-6 6"} /></svg>;
}
function Drehpfeil({ an }: { an: boolean }) {
  return (
    <svg className={`r-global-dreh${an ? " an" : ""}`} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 11a8 8 0 0 0-14.9-3.9L4 9" /><path d="M4 4v5h5" /><path d="M4 13a8 8 0 0 0 14.9 3.9L20 15" /><path d="M20 20v-5h-5" />
    </svg>
  );
}
function Lupe() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.6-3.6" /></svg>;
}
function Globus() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="3.8" ry="9" /><path d="M3.6 9h16.8M3.6 15h16.8" />
    </svg>
  );
}

/** Ein ruhiger Kasten für Zustände ohne Liste (kein Zugriff, nicht freigeschaltet, Fehler): ein Satz, ein Knopf.
 *  Führt ein Klick hierher (z. B. „Aktualisieren“ → 403), bekommt der Kasten den Fokus — sonst stünde er auf dem verschwundenen Knopf. */
function Ruhig({ titel, rolle, kastenRef, children }: { titel: string; rolle: "status" | "alert"; kastenRef?: MutableRefObject<HTMLElement | null>; children: ReactNode }) {
  return (
    <section className="r-global-still" role={rolle} ref={kastenRef} tabIndex={-1}>
      <span className="r-global-still-zeichen" aria-hidden="true"><Globus /></span>
      <b>{titel}</b>
      {children}
    </section>
  );
}

function ListeInnen() {
  const neuerRahmen = useNeueSeite("Global");
  const { agent } = useAgentInfo();
  const melden = useMeldung();
  const [, navigate] = useLocation();
  const anfang = useMemo(() => merkerLesen(agent?.email), []); // eslint-disable-line react-hooks/exhaustive-deps

  const [zustand, setZustand] = useState<Zustand>("laedt");
  const [fehlerText, setFehlerText] = useState("");
  const [zeilen, setZeilen] = useState<GlobalZeile[]>([]);
  const [filter, setFilter] = useState<GlobalFilter>(anfang.filter ?? "laufend");
  const [suche, setSuche] = useState(anfang.suche ?? "");
  const [laedtNeu, setLaedtNeu] = useState(false);
  const [gewaehlt, setGewaehlt] = useState<string | null>(anfang.gewaehlt ?? null);
  const [alle, setAlle] = useState<boolean | null>(anfang.alle ?? null);
  const [geladenAm, setGeladenAm] = useState(0);
  const [aktFehler, setAktFehler] = useState("");          // „Aktualisieren“ ging nicht — der Satz am Knopf
  const [aktGut, setAktGut] = useState(false);             // „Aktualisieren“ hat geklappt — kurz „Aktualisiert“ am Knopf
  const [leiseFehler, setLeiseFehler] = useState(false);   // das leise Nachladen ging nicht — die Standzeile sagt es (die Liste bleibt)
  const [nochmalFehler, setNochmalFehler] = useState(0);   // „Noch einmal laden“ ging wieder nicht — Uhrzeit des Versuchs
  const [mobilAkte, setMobilAkte] = useState(false);       // Handy: die Vorschau steht als eigene Seite
  const [ansage, setAnsage] = useState("");                // für Vorleser: Trefferzahl nach Filter/Suche (kurz nach dem letzten Tippen)

  const zustandRef = useRef(zustand);
  zustandRef.current = zustand;
  const mobilAkteRef = useRef(mobilAkte);
  mobilAkteRef.current = mobilAkte;
  const geladenRef = useRef(0);
  const laeuft = useRef(false);
  const knopfWartet = useRef(false);                      // „Aktualisieren“ kam, während schon (leise) geladen wurde
  const fehlerAm = useRef(0);                             // wann „Aktualisieren“ zuletzt scheiterte (für „Jetzt hat es geklappt“)
  const platzRef = useRef<HTMLElement>(null);
  const akteRef = useRef<HTMLElement>(null);
  const akteTitelRef = useRef<HTMLHeadingElement>(null);
  const kastenRef = useRef<HTMLElement | null>(null);
  const listeScroll = useRef(-1);                         // Handy: wo die Liste stand, als die Vorschau aufging (-1 = unbekannt)
  const filterGeklickt = useRef<"kachel" | "chip" | null>(null);
  const selbstGewaehlt = useRef(!!anfang.gewaehlt);       // nur eine selbst gewählte Zeile wird gemerkt (nicht die erste von allein)
  const segmentRef = useRef<HTMLDivElement>(null);
  const sucheRef = useRef<HTMLInputElement>(null);
  const fokusListe = useRef(false);                       // nach „Alle zeigen“: der Fokus geht an die gewählte Zeile, nicht ins Leere
  const fokusKasten = useRef(false);                      // nach einem Klick, der im Kasten endet (403/404): Fokus in den Kasten
  const vorschauEintrag = useRef(false);                  // Handy: die offene Vorschau hat einen eigenen Verlaufseintrag
  const vorschauAusVerlauf = useRef<string | null>(verlaufVorschau());   // per Zurück auf den Eintrag einer offenen Vorschau gekommen
  // Zurück aus der Akte (und nur dann): die gemerkte Zeile einmal ins Bild holen. Über die Leiste aus einem anderen Raum
  // beginnt die Seite oben (Ortswechsel) — Filter, Suche und Auswahl bleiben trotzdem gemerkt.
  const zurueckholen = useRef(!!(anfang.zurueck && anfang.gewaehlt && ausDerAkte()));

  const laden = useCallback(async (art: LadeArt = "knopf") => {
    if (laeuft.current) {
      // Läuft schon ein Laden (leise alle 2 Minuten oder beim Zurückkommen ins Fenster), geht ein Klick nicht verloren:
      // Der Knopf zeigt sofort „Lädt …“, und die laufende Antwort bekommt die Rückmeldung des Knopfs (Haken und Meldung — oder den Fehler).
      if (art === "knopf" && !knopfWartet.current) { knopfWartet.current = true; setLaedtNeu(true); setAktFehler(""); setAktGut(false); }
      return;
    }
    laeuft.current = true;
    knopfWartet.current = false;
    const vorher = zustandRef.current;
    if (art !== "leise") setLaedtNeu(true);
    if (art === "knopf") { setAktFehler(""); setAktGut(false); }
    // Erst wenn die Antwort da ist, steht fest, ob sie einem Klick gilt — der Klick kann während des leisen Ladens kommen.
    const alsKnopf = () => art === "knopf" || knopfWartet.current;
    const fehlschlag = (text: string) => {
      if (art === "leise" && !alsKnopf()) { if (vorher === "ok") setLeiseFehler(true); return; }   // leise: die Liste bleibt, wie sie ist
      const grund = satz(text || "Der Server hat nicht geantwortet.");
      if (vorher === "ok") {                                        // „Aktualisieren“: die Liste bleibt stehen
        fehlerAm.current = Date.now();
        setAktFehler(grund);
        melden(`Aktualisieren ging nicht: ${grund}`, "fehler");
        return;
      }
      setFehlerText(text); setZustand("fehler");
      if (vorher === "fehler") { setNochmalFehler(Date.now()); melden("Auch dieser Versuch ging nicht.", "fehler"); }
    };
    try {
      const r = await api("/agent/global/auftraege");
      const knopf = alsKnopf();
      if (r.ok) {
        const jetzt = Date.now();
        setZeilen(zeilenLesen(r.json)); setAlle(r.json?.alle === true); setZustand("ok"); setGeladenAm(jetzt); setNochmalFehler(0);
        setAktFehler(""); setLeiseFehler(false);                     // jede gelungene Antwort macht einen alten Fehlersatz hinfällig
        geladenRef.current = jetzt;
        globalZugriffMerken(agent?.email, true);
        if (knopf && vorher === "ok") {
          setAktGut(true);
          melden(Date.now() - fehlerAm.current < 8000 ? `Jetzt hat es geklappt – die Liste ist aktuell (Stand ${uhrzeit(jetzt)} Uhr).` : `Liste ist aktuell – Stand ${uhrzeit(jetzt)} Uhr.`);
        }
        if (knopf && vorher === "fehler") { fokusListe.current = true; melden(`Die Aufträge sind da – Stand ${uhrzeit(jetzt)} Uhr.`); }
      }
      else if (r.status === 403) {
        setZustand("kein_zugriff"); globalZugriffMerken(agent?.email, false);
        if (knopf) { fokusKasten.current = true; melden("Diese Liste ist für dich nicht freigegeben.", "fehler"); }
      }
      else if (r.status === 404) {
        setZustand("nicht_da");
        if (knopf) { fokusKasten.current = true; melden("Diese Liste gibt es auf dem Server gerade nicht.", "fehler"); }
      }
      else fehlschlag(String(r.json?.error || ""));
    } catch { fehlschlag("Keine Verbindung zum Server."); }
    laeuft.current = false;
    knopfWartet.current = false;
    setLaedtNeu(false);
  }, [agent?.email, melden]);
  useEffect(() => { void laden("erst"); }, [laden]);
  // Frisch halten, ohne zu stören (wie die Startseite): alle zwei Minuten und beim Zurückkommen ins Fenster.
  useEffect(() => {
    const leise = () => {
      if (document.visibilityState !== "visible" || Date.now() - geladenRef.current < 60_000) return;
      if (zustandRef.current === "ok" || zustandRef.current === "fehler") void laden("leise");
    };
    const takt = window.setInterval(leise, 120_000);
    window.addEventListener("focus", leise);
    return () => { window.clearInterval(takt); window.removeEventListener("focus", leise); };
  }, [laden]);
  // „Aktualisiert“ steht ein paar Sekunden am Knopf, dann wieder „Stand …“.
  useEffect(() => { if (!aktGut) return; const t = window.setTimeout(() => setAktGut(false), 4000); return () => window.clearTimeout(t); }, [aktGut]);
  // Endet ein Klick im ruhigen Kasten (403/404), steht der Fokus dort — der Knopf, der ihn hatte, ist weg.
  useEffect(() => {
    if (!fokusKasten.current || (zustand !== "kein_zugriff" && zustand !== "nicht_da")) return;
    fokusKasten.current = false;
    kastenRef.current?.focus();
  }, [zustand]);

  // E-554: Link „Offene Angebote (n)“ — nur, wenn der Server die Liste freigibt (Leitung und Global-Rolle; 403 sonst).
  // E-567: nach jedem Laden neu gezählt (vorher nur einmal); ein kurzer Fehler lässt die letzte Zahl stehen.
  // Bis zur ersten Antwort hält ein Platzhalter die Stelle im Kopf frei (sonst rückt „Aktualisieren“ am Handy zur Seite).
  const [angeboteZahl, setAngeboteZahl] = useState<number | null>(null);
  const [angeboteStand, setAngeboteStand] = useState<AngeboteStand>(anfang.ag ? "gesperrt" : "unbekannt");
  useEffect(() => {
    if (zustand !== "ok") return;
    let an = true;
    api("/agent/global/angebote").then((r) => {
      if (!an) return;
      const da = r.ok && Array.isArray(r.json?.zeilen);
      setAngeboteZahl((alt) => (da ? r.json.zeilen.length : r.status === 403 ? null : alt));
      setAngeboteStand((alt) => (da ? "da" : r.status === 403 ? "gesperrt" : alt === "unbekannt" ? "fehler" : alt));
    }).catch(() => { if (an) setAngeboteStand((alt) => (alt === "unbekannt" ? "fehler" : alt)); });
    return () => { an = false; };
  }, [zustand, geladenAm]);
  // Rundgang: Sperrt der Server die offenen Angebote (Back Office), gibt es den Knopf nicht — der Schritt dazu steht dann mittig
  // (sein Text beginnt mit „Wenn du FIAON Global führst“), statt ins Leere zu zeigen. Nur bei echter 403, die Schrittzahl bleibt gleich.
  const schritte = useMemo(
    () => RUNDGAENGE.global.schritte.map((s) => (angeboteStand === "gesperrt" && s.ziel === ".gl-angebote-link" ? { ...s, ziel: undefined } : s)),
    [angeboteStand],
  );

  // „heute“ wird bei jedem Laden neu bestimmt — so stimmen „morgen“ und „überfällig“ auch nach Mitternacht.
  const heute = useMemo(() => berlinTag(), [geladenAm]); // eslint-disable-line react-hooks/exhaustive-deps
  const zahlen = useMemo(() => kopfZahlen(zeilen, heute), [zeilen, heute]);
  const sichtbar = useMemo(() => sortiere(filtere(zeilen, filter, suche)), [zeilen, filter, suche]);
  // Die Zahlen im Filter zählen MIT der Suche — Filter und Liste widersprechen sich nie.
  const jeFilter = useMemo(() => {
    const aus = {} as Record<GlobalFilter, number>;
    for (const [k] of FILTER_TEXT) aus[k] = filtere(zeilen, k, suche).length;
    return aus;
  }, [zeilen, suche]);
  const ohneSuche = useMemo(() => filtere(zeilen, filter, "").length, [zeilen, filter]);
  // Sobald einmal gefiltert oder gesucht wurde, hält der Arbeitsplatz seine Höhe (bis die Seite verlassen wird): Wird die Liste
  // kürzer, springt die Seite sonst unter dem Mauszeiger bzw. dem tippenden Finger nach oben.
  const gehalten = useRef(false);
  if (filter !== "laufend" || suche !== "") gehalten.current = true;
  // Vorleser hören die neue Trefferzahl kurz nach dem letzten Tippen — nicht bei jedem Buchstaben, und nicht schon beim Öffnen.
  const startSchluessel = useRef(`${filter}|${suche}`);
  const ansageAn = useRef(false);
  if (`${filter}|${suche}` !== startSchluessel.current) ansageAn.current = true;
  useEffect(() => {
    if (zustand !== "ok" || !ansageAn.current) return;
    const n = sichtbar.length;
    const t = window.setTimeout(() => setAnsage(suche.trim()
      ? `${n === 1 ? "1 Auftrag passt" : `${n} Aufträge passen`} zur Suche „${suche.trim()}“.`
      : `${FILTER_KURZ[filter]}: ${n === 1 ? "1 Auftrag" : `${n} Aufträge`}.`), 700);
    return () => window.clearTimeout(t);
  }, [filter, suche, sichtbar.length, zustand]);

  // ── Welche Zeile ist gewählt? Verschwindet sie (neu geladen, anderer Stand), übernimmt die an ihrer Stelle ──
  const vorigeRefs = useRef<string[]>([]);
  const vorigerFilter = useRef(`${filter}|${suche}`);
  let zeile: GlobalZeile | null = sichtbar.find((z) => z.ref === gewaehlt) ?? null;
  if (!zeile && mobilAkte) zeile = zeilen.find((z) => z.ref === gewaehlt) ?? null;   // Handy: die offene Vorschau bleibt stehen
  if (!zeile && sichtbar.length) {
    const gleich = vorigerFilter.current === `${filter}|${suche}`;
    const alt = gleich && gewaehlt ? vorigeRefs.current.indexOf(gewaehlt) : -1;
    zeile = sichtbar[Math.max(0, Math.min(alt, sichtbar.length - 1))];
  }
  useEffect(() => {
    vorigeRefs.current = sichtbar.map((z) => z.ref);
    vorigerFilter.current = `${filter}|${suche}`;
    if (zeile && zeile.ref !== gewaehlt) setGewaehlt(zeile.ref);
  });
  // Der Merker: „zurueck“ bleibt stehen, bis die Zeile wirklich zurückgeholt ist — hängt der Rahmen die Seite beim ersten
  // Besuch noch einmal neu ein, geht der Rücksprung so nicht verloren.
  useEffect(() => {
    merkerSchreiben(agent?.email, { filter, suche, gewaehlt: selbstGewaehlt.current ? gewaehlt : null, alle, zurueck: zurueckholen.current, ag: angeboteStand === "gesperrt" });
  }, [filter, suche, gewaehlt, alle, angeboteStand, agent?.email]);

  const weich = (): ScrollBehavior => (ohneBewegung() ? "auto" : "smooth");
  /** Nur so weit rollen wie nötig — unten bleiben 104 px frei: Dort stehen Telefon- und Rundgang-Knopf fest. */
  const freiRollen = (el: HTMLElement, behavior: ScrollBehavior = "auto") => {
    const r = el.getBoundingClientRect(), unten = window.innerHeight - 104;
    const d = r.top < 16 ? r.top - 16 : r.bottom > unten ? Math.min(r.bottom - unten, r.top - 16) : 0;
    if (Math.abs(d) > 1) rollbereich().scrollBy({ top: d, behavior });
  };
  /** Die Zeile ins Bild holen (nur wenn nötig) und ihr den Fokus geben — Pfeiltasten und Enter arbeiten dann sofort weiter. */
  const zeileZeigen = (ref: string | null | undefined, block: ScrollLogicalPosition, behavior: ScrollBehavior = "auto") => {
    const el = ref ? document.getElementById(zeilenId(ref)) : null;
    if (!el) return;
    el.focus({ preventScroll: true });
    const r = el.getBoundingClientRect();
    if (r.top >= 8 && r.bottom <= window.innerHeight - 104) return;
    if (block === "nearest") freiRollen(el, behavior); else el.scrollIntoView({ block, behavior });
  };

  // Handy: Per Zurück (z. B. aus der Akte) auf den Eintrag einer offenen Vorschau gekommen → die Vorschau steht wieder da.
  useEffect(() => {
    const ref = vorschauAusVerlauf.current;
    if (zustand !== "ok" || !ref) return;
    vorschauAusVerlauf.current = null;
    if (!istHandy() || !zeilen.some((z) => z.ref === ref)) return;
    zurueckholen.current = false; merkerZurueckErledigt();
    selbstGewaehlt.current = true; setGewaehlt(ref);
    listeScroll.current = -1;                  // wo die Liste stand, ist unbekannt → beim Schließen kommt die Zeile ins Bild
    vorschauEintrag.current = true;            // dieser Eintrag IST der Vorschau-Eintrag: Zurück schließt die Vorschau
    setMobilAkte(true);
    window.requestAnimationFrame(() => { rollbereich().scrollTo({ top: 0 }); akteTitelRef.current?.focus({ preventScroll: true }); });
  }, [zustand]); // eslint-disable-line react-hooks/exhaustive-deps
  // Zurück aus der Akte: die gemerkte Zeile ins Bild holen und ihr den Fokus geben (Rechner und Handy). Nur einmal.
  useEffect(() => {
    if (zustand !== "ok" || !zurueckholen.current) return;
    zurueckholen.current = false;
    const ref = anfang.gewaehlt;
    window.requestAnimationFrame(() => { zeileZeigen(ref, "center"); merkerZurueckErledigt(); });
  }, [zustand]); // eslint-disable-line react-hooks/exhaustive-deps

  const merkenJetzt = () => merkerSchreiben(agent?.email, { filter, suche, gewaehlt: zeile?.ref ?? gewaehlt, alle, zurueck: true, ag: angeboteStand === "gesperrt" });
  const oeffneAkte = (ref: string) => {
    merkerSchreiben(agent?.email, { filter, suche, gewaehlt: ref, alle, zurueck: true, ag: angeboteStand === "gesperrt" });
    navigate(`/agent/global/${encodeURIComponent(ref)}`);
  };
  // Rechner: Die Vorschau bleibt in ihrer Spalte im Bild. Ein neuer Auftrag beginnt oben in der Vorschau; läge ihr Kopf doch
  // einmal über dem Bildrand (ganz unten auf der Seite), rollt die Seite ihn ins Bild — ohne die gewählte Zeile zu verlieren.
  const vorschauNachWahl = (ref: string) => {
    window.requestAnimationFrame(() => {
      const a = akteRef.current;
      if (!a || istHandy()) return;
      if (a.scrollTop > 0) a.scrollTop = 0;
      const oben = a.getBoundingClientRect().top;
      if (oben >= 0) return;
      const z = document.getElementById(zeilenId(ref));
      const platz = z ? window.innerHeight - 12 - z.getBoundingClientRect().bottom : 0;
      const schub = Math.min(16 - oben, Math.max(0, platz));
      if (schub > 0) rollbereich().scrollBy({ top: -schub, behavior: weich() });
    });
  };
  const waehlen = (ref: string) => {
    selbstGewaehlt.current = true;
    setGewaehlt(ref);
    if (istHandy()) {
      listeScroll.current = rollbereich().scrollTop;
      setMobilAkte(true);
      try {
        const s = window.history.state;
        window.history.pushState({ ...(s && typeof s === "object" ? s : {}), [VORSCHAU_EINTRAG]: ref }, "");
        vorschauEintrag.current = true;
      } catch { vorschauEintrag.current = false; }
      window.requestAnimationFrame(() => { rollbereich().scrollTo({ top: 0 }); akteTitelRef.current?.focus({ preventScroll: true }); });
    } else vorschauNachWahl(ref);
  };
  /** Handy: zurück in die Liste — an dieselbe Stelle, die Zeile im Bild und mit Fokus. */
  const listeZeigen = () => {
    vorschauEintrag.current = false;
    setMobilAkte(false);
    const ref = zeile?.ref;
    window.requestAnimationFrame(() => {
      if (listeScroll.current >= 0) rollbereich().scrollTo({ top: listeScroll.current });
      zeileZeigen(ref, "center");
    });
  };
  const listeZeigenRef = useRef(listeZeigen);
  listeZeigenRef.current = listeZeigen;
  // „Zurück zur Liste“ geht denselben Weg wie die Zurück-Geste des Handys (der Verlaufseintrag der Vorschau wird verbraucht).
  const zurueck = () => {
    if (vorschauEintrag.current && verlaufVorschau()) {
      window.history.back();
      window.setTimeout(() => { if (mobilAkteRef.current) listeZeigenRef.current(); }, 450);   // falls der Browser nicht zurückgeht
      return;
    }
    listeZeigen();
  };
  // Die Zurück-Geste (Android-Taste, Wischen in iOS) schließt die Vorschau — sie verlässt den Raum nicht.
  useEffect(() => {
    const zurueckGeste = () => { if (mobilAkteRef.current && !verlaufVorschau()) listeZeigenRef.current(); };
    window.addEventListener("popstate", zurueckGeste);
    return () => window.removeEventListener("popstate", zurueckGeste);
  }, []);

  // Eine Kachel setzt den Filter. Liegt die Liste darunter außer Sicht (Handy), rollt sie ins Bild.
  // Ein Filter-Knopf am Handy: Liegt der Anfang der Liste unter dem Bildrand, rollt die Leiste nach oben — sonst sähe man das Ergebnis nicht.
  useEffect(() => {
    const wer = filterGeklickt.current;
    if (!wer) return;
    filterGeklickt.current = null;
    const el = platzRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (wer === "kachel") { if (r.top > window.innerHeight * 0.55 || r.top < 0) el.scrollIntoView({ block: "start", behavior: weich() }); return; }
    const liste = el.querySelector<HTMLElement>(".r-global-liste");
    if (liste && liste.getBoundingClientRect().top > window.innerHeight - 140) el.scrollIntoView({ block: "start", behavior: weich() });
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handy: Der gewählte Filter-Chip rollt in der Chip-Reihe ins Bild (auch wenn eine Kachel ihn gesetzt hat).
  useEffect(() => {
    const seg = segmentRef.current;
    if (!seg || seg.scrollWidth <= seg.clientWidth + 1) return;
    const b = seg.querySelector<HTMLElement>('button[aria-pressed="true"]');
    if (!b) return;
    const links = b.offsetLeft - 16, rechts = b.offsetLeft + b.offsetWidth - seg.clientWidth + 36;
    if (seg.scrollLeft > links) seg.scrollTo({ left: Math.max(0, links), behavior: weich() });
    else if (seg.scrollLeft < rechts) seg.scrollTo({ left: rechts, behavior: weich() });
  }, [filter, zustand]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nach „Alle zeigen“ / nach dem gelungenen „Noch einmal laden“: Fokus an die gewählte Zeile — und sie ins Bild (nie ein Fokus außer Sicht).
  useEffect(() => {
    if (!fokusListe.current) return;
    fokusListe.current = false;
    zeileZeigen(zeile?.ref, "nearest", weich());
  });
  const sucheLeeren = () => { setSuche(""); sucheRef.current?.focus({ preventScroll: true }); };

  // Pfeil hoch/runter wechselt die Zeile, Pos1/Ende springen, Enter öffnet die Akte.
  const tasten = (e: TastenEreignis<HTMLDivElement>) => {
    if (!sichtbar.length) return;
    const i = Math.max(0, sichtbar.findIndex((z) => z.ref === zeile?.ref));
    if (e.key === "Enter") { e.preventDefault(); oeffneAkte(sichtbar[i].ref); return; }
    const n = e.key === "ArrowDown" ? Math.min(sichtbar.length - 1, i + 1) : e.key === "ArrowUp" ? Math.max(0, i - 1) : e.key === "Home" ? 0 : e.key === "End" ? sichtbar.length - 1 : -1;
    if (n < 0) return;
    e.preventDefault();
    const z = sichtbar[n];
    selbstGewaehlt.current = true;
    setGewaehlt(z.ref);
    const el = document.getElementById(zeilenId(z.ref));
    el?.focus({ preventScroll: true });
    if (el) freiRollen(el);
    vorschauNachWahl(z.ref);
  };

  const stand = uhrzeit(geladenAm);
  // Die Leitung und das Back Office sehen alle Aufträge (der Server sagt es mit alle: true), sonst die eigenen.
  const mitListe = zustand === "ok" || zustand === "laedt";
  const titel = mitListe && alle !== null ? (alle ? "Alle Global-Aufträge" : "Deine Global-Aufträge") : "Global-Aufträge";
  const unter = mitListe ? "Oben steht, was heute Arbeit braucht. Wähl einen Auftrag – dann siehst du alles dazu." : "Hier stehen die Aufträge von FIAON Global – mit Stand, nächstem Schritt und Fristen.";
  const kachelKlick = (k: GlobalFilter) => { filterGeklickt.current = "kachel"; return k; };
  const chipKlick = (k: GlobalFilter) => { if (k !== filter) filterGeklickt.current = "chip"; return k; };
  /** Fuß einer Filter-Kachel: bei 0 nur „Gerade keiner“ (der Knopf bleibt), sonst „In der Liste zeigen ›“ bzw. der Haken. */
  const kachelFuss = (n: number, an: boolean) => (n === 0
    ? <em className="r-global-kachel-fuss still">Gerade keiner</em>
    : <em className="r-global-kachel-fuss">{an ? <><Haken />Wird unten gezeigt</> : <>In der Liste zeigen<i aria-hidden="true">›</i></>}</em>);

  return (
    <div className={`on-seite r-global${mobilAkte ? " akte-offen" : ""}${neuerRahmen ? "" : " im-alten-rahmen"}`} data-fiaon="global-liste">
      <Seitenkopf
        auge="FIAON Global · Aufträge"
        titel={titel}
        unter={unter}
        tun={zustand === "ok" ? (
          <div className="r-global-tun">
            <div className="r-global-tun-reihe">
              {angeboteZahl !== null ? (
                <Link href="/agent/global-angebote" className={kl("gl-angebote-link", "on-leise-knopf")} aria-label={`Offene Angebote: ${angeboteZahl}`}>
                  Offene Angebote<em className="r-global-anzahl">{angeboteZahl}</em>
                </Link>
              ) : angeboteStand === "unbekannt" ? (
                // Platzhalter mit demselben (unsichtbaren) Inhalt wie der Knopf — so ist er genau gleich breit.
                <span className={kl("on-leise-knopf", "r-global-angebote-platz")} aria-hidden="true">Offene Angebote<em className="r-global-anzahl">0</em></span>
              ) : null}
              <button type="button" className="on-leise-knopf r-global-neu" aria-disabled={laedtNeu} onClick={() => void laden()}>
                <Drehpfeil an={laedtNeu} />{laedtNeu ? "Lädt …" : "Aktualisieren"}
              </button>
            </div>
            {/* Angesagt wird die Meldung unten (sie ist eine Live-Region) — der Satz hier steht nur für die Augen am Knopf. */}
            {aktFehler
              ? <p className="on-fehlertext r-global-stand-fehler">Aktualisieren ging nicht: {aktFehler} Die Liste zeigt den Stand von {stand} Uhr.</p>
              : <p className={`r-global-stand${aktGut ? " gut" : ""}`}>
                  {aktGut ? <><Haken />Aktualisiert · Stand {stand} Uhr</>
                    : leiseFehler ? <><i className="on-punkt-farbe warn" aria-hidden="true" />Stand {stand} Uhr · Nachladen ging gerade nicht</>
                    : <>Stand {stand} Uhr · lädt alle 2 Minuten von selbst</>}
                </p>}
          </div>
        ) : undefined}
      />

      {zustand === "laedt" && (
        <div className={kl("gl-tafel", "r-global-laedt")} aria-busy="true" aria-label="Aufträge werden geladen">
          <div className="r-global-laedt-kacheln">{[0, 1, 2, 3].map((i) => <div key={i} className="on-skelett r-global-skelett-kachel" />)}</div>
          <div className="on-skelett r-global-skelett-platz" />
        </div>
      )}

      {zustand === "kein_zugriff" && (
        <Ruhig titel="Dieser Raum gehört der Person, die für FIAON Global zuständig ist." rolle="status" kastenRef={kastenRef}>
          {/* E-556 Runde 2 (08.12.2026, Funde K13/T13): vorher „… liegt der Leitfaden und der Auftragslink“ — den Knopf gibt es seit
              E-556 nicht mehr. Nachher die Knöpfe, die der Raum Firmen wirklich zeigt. */}
          <p>Du siehst ihn, sobald dir ein Global-Auftrag zugeteilt ist. Fragt ein Unternehmen bei dir nach der US-Struktur: Im Raum Firmen liegen der Leitfaden, „Angebot gemeinsam öffnen“ und der Honorarrechner-Link.</p>
          <Link href="/agent/firmen" className="on-knopf">Zum Raum Firmen <Pfeil /></Link>
        </Ruhig>
      )}

      {zustand === "nicht_da" && (
        <Ruhig titel="Diese Seite gibt es auf dem Server noch nicht." rolle="status" kastenRef={kastenRef}>
          <p>Neue Global-Aufträge liegen bis dahin als Aufgabe bei der zuständigen Person.</p>
          <Link href="/agent/aufgaben" className="on-leise-knopf">Zu den Aufgaben <Pfeil /></Link>
        </Ruhig>
      )}

      {zustand === "fehler" && (
        <Ruhig titel="Die Aufträge lassen sich gerade nicht laden." rolle="alert" kastenRef={kastenRef}>
          <p>{satz(fehlerText || "Der Server hat nicht geantwortet.")} Es ist nichts verloren — versuch es gleich noch einmal.</p>
          <button type="button" className="on-knopf" aria-disabled={laedtNeu} onClick={() => void laden()}>
            <Drehpfeil an={laedtNeu} />{laedtNeu ? "Lädt …" : "Noch einmal laden"}
          </button>
          {nochmalFehler > 0 && !laedtNeu && (
            <p className="on-fehlertext" key={nochmalFehler}>Auch der Versuch um {uhrzeit(nochmalFehler)} Uhr ging nicht. Prüf deine Verbindung oder versuch es in einer Minute noch einmal.</p>
          )}
        </Ruhig>
      )}

      {zustand === "ok" && (
        <>
          {/* ── C · DIE VIER KACHELN — drei davon setzen den Filter ── */}
          <section className={kl("gl-zahlen", "on-kennzahlen", "r-global-kacheln")} aria-label="Überblick">
            <button type="button" className="on-kennzahl r-global-kachel" style={{ ["--i" as any]: 1 }} aria-pressed={filter === "bezahlt"}
                    onClick={() => setFilter(kachelKlick(filter === "bezahlt" ? "laufend" : "bezahlt"))}>
              <span>Bezahlt – Start fehlt</span>
              <i className={`on-punkt-farbe ${zahlen.bezahlt ? "warn" : "still"} r-global-kachel-punkt`} aria-hidden="true" />
              <b><Zahl n={zahlen.bezahlt} /></b>
              <small>{zahlen.bezahlt ? "Geld ist da — Startgespräch führen" : "nichts liegt ohne Arbeit"}</small>
              {kachelFuss(zahlen.bezahlt, filter === "bezahlt")}
            </button>
            <button type="button" className="on-kennzahl r-global-kachel" style={{ ["--i" as any]: 2 }} aria-pressed={filter === "offen"}
                    onClick={() => setFilter(kachelKlick(filter === "offen" ? "laufend" : "offen"))}>
              <span>Offen, unbezahlt</span>
              <i className="on-punkt-farbe still r-global-kachel-punkt" aria-hidden="true" />
              <b><Zahl n={zahlen.offen} /></b>
              <small>{zahlen.offen ? (zeilen.some((z) => z.status === "offen" && z.betragCents == null) ? "warten auf die Überweisung" : `${euroText(zahlen.offenCents)} warten auf die Überweisung`) : "keiner wartet auf Zahlung"}</small>
              {kachelFuss(zahlen.offen, filter === "offen")}
            </button>
            <button type="button" className="on-kennzahl r-global-kachel" style={{ ["--i" as any]: 3 }} aria-pressed={filter === "gestartet"}
                    onClick={() => setFilter(kachelKlick(filter === "gestartet" ? "laufend" : "gestartet"))}>
              <span>In Arbeit</span>
              <i className={`on-punkt-farbe ${zahlen.inArbeit ? "blau" : "still"} r-global-kachel-punkt`} aria-hidden="true" />
              <b><Zahl n={zahlen.inArbeit} /></b>
              <small>gestartete Aufträge</small>
              {kachelFuss(zahlen.inArbeit, filter === "gestartet")}
            </button>
            <div className="on-kennzahl r-global-kachel nur-info" style={{ ["--i" as any]: 4 }}>
              <span>Fristen in 30 Tagen</span>
              <i className={`on-punkt-farbe ${zahlen.fristen30 ? "rot" : "still"} r-global-kachel-punkt`} aria-hidden="true" />
              <b><Zahl n={zahlen.fristen30} /></b>
              <small>{zahlen.fristen30 ? "Frist in den nächsten 30 Tagen oder schon vorbei" : "keine Frist in den nächsten 30 Tagen"}</small>
              <em className="r-global-kachel-fuss">Nach „Start fehlt“ kommt die nächste Frist zuerst</em>
            </div>
          </section>

          {/* ── B · DER ARBEITSPLATZ: Filter und Suche, links die Liste, rechts die Vorschau ──
              Rundgang-Ziel „gl-tafel“ ist die Liste (dann steht die Karte daneben); ohne einen einzigen Auftrag der ganze Platz. */}
          <section ref={platzRef} aria-label="Aufträge"
                   className={kl("on-arbeitsplatz", "r-global-platz", zeilen.length === 0 && "gl-tafel", mobilAkte && "akte-offen", (zeilen.length === 0 || sichtbar.length === 0) && "leer", gehalten.current && zeilen.length > 0 && "gehalten")}>
            <div className={kl("gl-leiste", "r-global-leiste")}>
              <div ref={segmentRef} className="on-segment r-global-segment" role="group" aria-label="Nach Stand filtern">
                {FILTER_TEXT.map(([k, t]) => (
                  <button key={k} type="button" aria-pressed={filter === k} aria-label={`${FILTER_KURZ[k]}${FILTER_KURZ[k] === t ? "" : ` (${t})`}: ${jeFilter[k] ?? 0}`} title={`${t} – ${FILTER_ERKLAERT[k]}`} onClick={() => setFilter(chipKlick(k))}>
                    {FILTER_KURZ[k]}<em>{jeFilter[k] ?? 0}</em>
                  </button>
                ))}
              </div>
              <div className="r-global-suche">
                <label className="on-suchfeld">
                  <Lupe />
                  <span className="on-nur-leser">Aufträge durchsuchen</span>
                  <input ref={sucheRef} type="search" value={suche} onChange={(e) => setSuche(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape" && suche) { e.preventDefault(); setSuche(""); } }}
                         placeholder="Firma, Name, Ort, Referenz, Leistung …" />
                </label>
                {suche && (
                  <button type="button" className="r-global-suche-leeren" aria-label="Suche leeren" title="Suche leeren" onClick={sucheLeeren}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                )}
              </div>
              <p className="r-global-filter-satz">
                {suche.trim()
                  ? <><b>{sichtbar.length === 1 ? "1 Auftrag" : `${sichtbar.length} Aufträge`} von {ohneSuche}</b> {sichtbar.length === 1 ? "passt" : "passen"} zu „{suche.trim()}“. <button type="button" className="on-text-knopf" onClick={sucheLeeren}>Suche leeren</button></>
                  : <><b>{FILTER_KURZ[filter]} · {sichtbar.length === 1 ? "1 Auftrag" : `${sichtbar.length} Aufträge`}.</b> {FILTER_ERKLAERT[filter]}</>}
              </p>
              <p className="on-nur-leser" aria-live="polite">{ansage}</p>
            </div>

            {zeilen.length === 0 ? (
              <div className="on-leer r-global-leer">
                <span className="on-leer-zeichen" aria-hidden="true"><Globus /></span>
                <b>Noch kein Global-Auftrag.</b>
                <p>Der erste kommt, sobald ein Unternehmen sein Angebot annimmt&nbsp;– du bekommst dann eine Aufgabe mit Mail.</p>
              </div>
            ) : (
              <>
                <div className={kl("gl-tafel", "on-arbeitsplatz-liste", "r-global-liste")}>
                  {sichtbar.length === 0 ? (
                    <div className="on-leer r-global-leer" role="status">
                      <span className="on-leer-zeichen" aria-hidden="true"><Lupe /></span>
                      <b>In dieser Ansicht liegt gerade nichts.</b>
                      <p>Wechsle den Filter oder leere das Suchfeld.</p>
                      <button type="button" className="on-leise-knopf" onClick={() => { setFilter("alle"); setSuche(""); fokusListe.current = true; }}>Alle zeigen</button>
                    </div>
                  ) : (
                    <>
                      <div className="r-global-spalten" aria-hidden="true">
                        <p><span>Firma</span><span>Leistung</span><span>nächster Schritt</span></p>
                      </div>
                      <div className="r-global-zeilen" role="listbox" aria-label={`Aufträge: ${FILTER_TEXT.find(([k]) => k === filter)?.[1] ?? ""}`} onKeyDown={tasten}>
                        {sichtbar.map((z, i) => {
                          const an = z.ref === zeile?.ref;
                          return (
                            <button key={z.ref} id={zeilenId(z.ref)} type="button" role="option" aria-selected={an} tabIndex={an || (!zeile && i === 0) ? 0 : -1}
                                    className={`on-zeile r-global-zeile${an ? " an" : ""}`} style={{ ["--i" as any]: Math.min(i, 14) }}
                                    onClick={() => waehlen(z.ref)} onDoubleClick={() => oeffneAkte(z.ref)}>
                              <i className={`on-punkt-farbe ${zeilenTon(z, heute)}`} aria-hidden="true" />
                              <span className="on-zeile-text">
                                {/* E-579: der Name des Kunden neben der Firma — die Suche findet ihn jetzt auch. */}
                                <b>{z.firma}{z.kunde && z.kunde !== z.firma ? <span className="r-global-kunde"> · {z.kunde}</span> : null}</b>
                                <small>{leistungKurz(z)} · {z.naechsterSchritt?.text || "noch kein nächster Schritt"}</small>
                              </span>
                              <span className="on-zeile-meta r-global-hinweis">{zeilenHinweis(z, heute)}</span>
                            </button>
                          );
                        })}
                      </div>
                      <ul className="r-global-legende" aria-label="Was die Farbpunkte heißen">
                        <li><i className="on-punkt-farbe rot" aria-hidden="true" />Frist heute oder vorbei</li>
                        <li><i className="on-punkt-farbe warn" aria-hidden="true" />Start fehlt oder Frist bald</li>
                        <li><i className="on-punkt-farbe blau" aria-hidden="true" />In Arbeit</li>
                        <li><i className="on-punkt-farbe gruen" aria-hidden="true" />Fertig</li>
                        <li><i className="on-punkt-farbe still" aria-hidden="true" />Wartet auf Zahlung oder storniert</li>
                      </ul>
                      <p className="r-global-tasten">↑ ↓ wählt einen Auftrag · Enter oder Doppelklick öffnet die Akte</p>
                      {zeilen.length >= 300 && <p className="r-global-tasten">Hier stehen die 300 neuesten Aufträge.</p>}
                    </>
                  )}
                </div>

                {sichtbar.length > 0 && (
                  <section ref={akteRef} className="on-arbeitsplatz-akte r-global-akte" aria-label="Vorschau des Auftrags">
                    {zeile && <Vorschau key={zeile.ref} z={zeile} heute={heute} zurueck={zurueck} titelRef={akteTitelRef} merkenJetzt={merkenJetzt} />}
                  </section>
                )}
              </>
            )}
          </section>
        </>
      )}

      {/* Das Tutorial — erklärt den Raum beim ersten Besuch, danach über das ?-Symbol. Am Handy mit offener Vorschau kein Knopf:
          Kacheln, Filter und Angebote sind dort versteckt, die Schritte zeigten ins Leere („Zurück zur Liste“ bringt ihn wieder). */}
      {/* Nur wenn die Liste steht: ohne Zugriff, bei Fehlern und beim Laden gibt es Kacheln, Filter und Liste nicht. */}
      {zustand === "ok" && <Rundgang raum="global" titel={RUNDGAENGE.global.titel} schritte={schritte} knopf={mobilAkte ? "keiner" : "fest"} />}
    </div>
  );
}

/** Die Vorschau rechts (am Handy als eigene Seite): alles, was vorher nur im Tooltip stand, als klare Sätze — und „Akte öffnen“. */
function Vorschau({ z, heute, zurueck, titelRef, merkenJetzt }: {
  z: GlobalZeile; heute: string; zurueck: () => void; titelRef: MutableRefObject<HTMLHeadingElement | null>; merkenJetzt: () => void;
}) {
  const [standText] = STATUS_TEXT[z.status];
  const ton = zeilenTon(z, heute);
  const frist = fristLage(z.naechsteFrist?.faelligAm ?? null, heute);
  const mitStichtag = z.status === "gestartet" || z.status === "bezahlt";
  const stichtag = mitStichtag ? fristLage(z.stichtag, heute) : { text: "", ton: "still" as const };
  const land = z.land ? (LAND_NAME[z.land.toUpperCase()] ?? z.land) : "";
  const wo = [z.ort, land].filter(Boolean).join(" · ");
  const etappe = Math.min(5, Math.max(0, z.etappe));
  const punkt = (t: "rot" | "warn" | "still") => (t === "rot" ? "rot" : t === "warn" ? "warn" : "still");
  return (
    <div className="r-global-akte-innen">
      <button type="button" className="r-global-zurueck" onClick={zurueck}><Pfeil links />Zurück zur Liste</button>
      <span className="r-global-akte-auge"><i className={`on-punkt-farbe ${ton}`} aria-hidden="true" />{standText}</span>
      <h2 className="r-global-akte-titel" ref={titelRef} tabIndex={-1}>{z.firma}</h2>
      {(wo || z.zustaendig) && (
        <p className="r-global-akte-unter">{wo}{wo && z.zustaendig ? " · " : ""}{z.zustaendig ? `zuständig: ${z.zustaendig.name}` : ""}</p>
      )}
      <div className="r-global-chips">
        <span className="on-marke-chip r-global-chip" data-titel="Leistung" title={z.paketName}><span className="on-nur-leser">Leistung: </span>{z.paketName}</span>
        {z.betragCents != null && <span className="on-marke-chip r-global-chip">{euroText(z.betragCents)} einmalig</span>}
        {/* E-196: im Auftrag angekreuzt — die Rechnung fürs zweite Jahr kommt als Aufgabe. */}
        {z.jahresbetreuung && <span className="on-marke-chip r-global-chip"><i className="on-punkt-farbe gruen" aria-hidden="true" />{JAHRESBETREUUNG_MARKE}</span>}
      </div>
      {z.jahresbetreuung && (
        <p className="r-global-erklaer">Im Auftrag angekreuzt: Jahresbetreuung ab dem zweiten Jahr. Die Rechnung dafür kommt rund einen Monat vor dem ersten Jahrestag als Aufgabe.</p>
      )}
      <div className="r-global-etappe">
        <span className="r-global-etappe-leiste" aria-hidden="true">
          {[1, 2, 3, 4].map((nr) => <i key={nr} className={nr < etappe || etappe >= 5 ? "fertig" : nr === etappe ? "jetzt" : ""} />)}
        </span>
        <span className="r-global-etappe-satz">{etappenSatz(etappe)}</span>
      </div>
      <div className="r-global-knoepfe">
        <Link href={`/agent/global/${encodeURIComponent(z.ref)}`} className="on-knopf r-global-akte-auf" onClick={merkenJetzt}>Akte öffnen <Pfeil /></Link>
      </div>
      <dl className="r-global-fakten">
        <div className="r-global-fakt" data-titel="Nächster Schritt">
          <i className={`on-punkt-farbe ${z.naechsterSchritt ? "blau" : "still"}`} aria-hidden="true" />
          <dt>Nächster Schritt</dt>
          <dd>{z.naechsterSchritt?.text || "Noch keiner eingetragen"}<small>{z.naechsterSchritt?.bis ? `bis ${tagText(z.naechsterSchritt.bis)}` : z.naechsterSchritt ? "ohne Datum" : "Das trägst du in der Akte ein."}</small></dd>
        </div>
        <div className="r-global-fakt" data-titel="Nächste Frist">
          <i className={`on-punkt-farbe ${z.naechsteFrist ? punkt(frist.ton) : "still"}`} aria-hidden="true" />
          <dt>Nächste Frist</dt>
          <dd>{z.naechsteFrist ? z.naechsteFrist.titel : "Keine offene Frist"}<small>{z.naechsteFrist ? `${tagText(z.naechsteFrist.faelligAm)}${frist.text ? ` · ${frist.text}` : ""}` : "aus dem Pflichtenkalender in der Akte"}</small></dd>
        </div>
        <div className="r-global-fakt" data-titel="Stichtag">
          <i className={`on-punkt-farbe ${z.stichtag ? punkt(stichtag.ton) : z.status === "gestartet" ? "warn" : "still"}`} aria-hidden="true" />
          <dt>Stichtag</dt>
          {/* Fertige und stornierte Aufträge ohne Stichtag: kein „kommt noch“ — dort kommt nichts mehr. */}
          <dd>
            {z.stichtag ? tagText(z.stichtag) : z.status === "gestartet" ? "fehlt" : z.status === "offen" || z.status === "bezahlt" ? "noch keiner" : "nicht eingetragen"}
            <small>
              {z.stichtag
                ? (stichtag.text || "aus dem Startgespräch")
                : z.status === "gestartet"
                  ? "Nur bei Aufträgen aus der Paket-Zeit nötig. Kommt der Auftrag aus einem Angebot, gilt die Frist aus dem Angebot – dann trägst du nichts ein."
                  : z.status === "offen" || z.status === "bezahlt"
                    ? "Kommt erst mit dem Startgespräch."
                    : z.status === "abgeschlossen" ? "Der Auftrag ist abgeschlossen." : "Der Auftrag ist storniert."}
            </small>
          </dd>
        </div>
        <div className="r-global-fakt" data-titel="Unterlagen">
          <i className={`on-punkt-farbe ${z.offeneUnterlagen ? "warn" : "gruen"}`} aria-hidden="true" />
          <dt>Unterlagen</dt>
          <dd>{z.offeneUnterlagen ? unterlagenText(z.offeneUnterlagen) : "vollständig"}<small>{z.offeneUnterlagen ? "Welche, steht in der Akte." : "Alles da, was der Auftrag braucht."}</small></dd>
        </div>
        <div className="r-global-fakt" data-titel="Alter">
          <i className="on-punkt-farbe still" aria-hidden="true" />
          <dt>Auftrag</dt>
          <dd>{alterText(z.alterTage)}<small>{z.bezahltAm ? `bezahlt am ${tagText(z.bezahltAm)}` : z.status === "offen" ? "noch nicht bezahlt" : "Zahlungstag nicht bekannt"}</small></dd>
        </div>
        <div className="r-global-fakt" data-titel="Referenz">
          <i className="on-punkt-farbe still" aria-hidden="true" />
          <dt>Referenz</dt>
          <dd className="r-global-ref">{z.ref}<small>Damit findest du den Auftrag auch über die Suche.</small></dd>
        </div>
      </dl>
      <p className="r-global-tipp"><i className="on-punkt-farbe blau" aria-hidden="true" />Bearbeitet wird in der Akte: Etappe, nächster Schritt, Unterlagen und Fristen.</p>
    </div>
  );
}
