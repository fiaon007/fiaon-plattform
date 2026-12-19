// ═══════════════════════════════════════════════════════════════════════════
// /agent/anliegen — Raum „Tickets“ (23.08.2026, Plan §4/§11)
//
// Ersetzt anliegen.tsx (E-019). Ein Anliegen ist ein Datensatz mit Zustand:
// erst die eigenen Kunden, dann der Pool (Kunden ohne Betreuer), dann das,
// was in den letzten 14 Tagen erledigt wurde. Antworten landen beim Kunden
// unter „Hilfe & Anliegen“ und im Verlauf der Akte.
// Endpunkte wie bisher: GET /agent/tickets (alle 90 s neu),
//   POST /agent/tickets/:id/antwort { antwort, erledigt },
//   POST /agent/tickets/:id/uebernehmen. Ereignis `agent-anliegen-geaendert`.
// Anruf: `fiaon-anrufen`. Akte: /agent/kunden?ref=<REF> (Tickets tragen die Ref).
//
// E-406 C1 (19.10.2026): Mara antwortet selbst (server/lib/fiaon-mara-anliegen.ts). Je Anliegen ein Satz, was sie
// getan hat: geantwortet („Antwort von Mara“), einen Vorschlag geschrieben (übernehmen → Textfeld) oder bewusst
// nicht (heikel: Kündigung, Beschwerde, Anwalt …; zu alt; ohne Akte). Heikles bleibt beim Menschen wie bisher.
//
// ── E-567 (09.12.2026): im neuen Office-Stil ───────────────────────────────
// Justin: „Mischung aus B und C … nichts Blaues … jeder Knopf, jedes Eingabefeld … achte auf Scrollfehler“.
// VORHER: dunkle Fläche mit blauen Knöpfen, alle Anliegen als lange Karten untereinander. Jede Rückmeldung (auch der
//   Hinweis der Wortwand, was umzuschreiben ist) stand ganz oben über den Reitern und war nach 4,5 bzw. 12 s weg —
//   wer unten geklickt hatte, sah nichts. Ein Netzfehler ließ „Übernehmen“ für immer auf „…“ stehen. Es gab EIN
//   Textfeld für die ganze Seite (Wechseln löschte getippten Text). Der Rundgang stand in JEDER Karte (mehrere
//   Rundgänge übereinander, bei leerer Liste keiner). Während des Ladens stand „Alles beantwortet“ im Titel.
// NACHHER: oben ein Satz und Kacheln mit je einer dünnen Zahl (C); darunter Reiter und der Arbeitsplatz (B): links die
//   Liste, rechts das gewählte Anliegen mit ALLEN Knöpfen; am Handy Liste → Anliegen mit „Zurück“.
//   Jede Rückmeldung steht im Bild (useMeldung) UND an der Stelle der Arbeit (oben im Anliegen; Fehler direkt unter
//   dem Feld bzw. dem Knopf, bis man sie gelesen hat). Ein Entwurf je Anliegen; „Abbrechen“ fragt, bevor Text
//   verloren geht. Verlässt ein Anliegen die Liste (erledigt), ist das nächste gewählt. Der Rundgang steht einmal.
//   Logik unverändert: dieselben Aufrufe (Pfad, Methode, Körper), dieselbe Prüfung (ab 2 Zeichen), der 90-s-Takt
//   (er wartet nur, solange du in ein Feld tippst oder etwas gesendet wird, und holt den Stand danach nach),
//   das Ereignis `agent-anliegen-geaendert`, der Sprung ?ticket=<id> aus „Heute dran“.
//
// ── E-567 Nachprüfung 1 (10.12.2026) — drei Prüfer, VORHER → NACHHER ─────────
//   · Sprung ?ticket=: Beim ersten Laden ohne Ansichts-Merker hängt der Rahmen den Raum einmal neu ein. Die erste Fassung
//     hatte die Adresse da schon geleert — die zweite fand keinen Sprung mehr. → Die Adresse wird erst geleert, wenn der
//     Rahmen feststeht und die Seite 1,5 s gestanden hat; dazu ein Merker in sessionStorage (15 s), den jede Fassung liest.
//   · Ein Entwurf hielt das Antwortfeld auch bei einem inzwischen ERLEDIGTEN Anliegen offen (Senden hätte die Antwort des
//     Kollegen überschrieben und den Kunden noch einmal benachrichtigt). → Feld nur bei nicht erledigten Anliegen; sonst
//     ein leiser Satz mit „Entwurf verwerfen“.
//   · „Aktualisieren“ stand ganz unten, ein Ladefehler nur ganz oben. → Knopf und Stand oben rechts im Kopf, Rückmeldung
//     direkt daneben und als Meldung; der Hinweis auf den alten Stand steht auch oben im offenen Anliegen (auch am Handy).
//   · Prüf-Fehler (Wortwand 400, 409) kamen zusätzlich als rote Meldung (Handy: über „Zurück“). → nur am Feld/Knopf; eine
//     Meldung nur bei Netz-/Serverfehlern oder wenn das Anliegen gerade nicht zu sehen ist. Fehler gehören zu IHREM
//     Anliegen (Wechseln löscht sie nicht, die Zeile zeigt „Nicht gesendet“).
//   · Verschwand das gezeigte Anliegen beim Neuladen, stand still ein anderes da. → Hinweis mit „Ansehen ›“ und ×.
//   · Die Wahl wird beim Zeichnen abgeleitet: kein leerer Zwischenstand nach „Erledigt“, kein Verlust bei schnellem
//     Reiterwechsel. Kein Neu-Einhängen des ganzen Arbeitsplatzes beim Reiterwechsel.
//   · Knöpfe bleiben beim Senden fokussierbar (aria-disabled); die alte Bestätigung / der alte Fehler bleiben bis zum
//     Ergebnis stehen (nichts rutscht unter der Maus weg); gerollt wird zu einem Fehler nur, wenn er nicht schon im Bild ist.
//   · Handy: nach „Antworten & erledigen“/„Erledigt“ zurück zur Liste (nie still beim nächsten Kunden); der Sprung öffnet
//     das Feld ohne Tastatur; „‹ Zugeteilt“ statt „Zurück“; lange Kundentexte gekürzt mit „Ganzen Text lesen“.
//   · Fenster ohne doppelten Portal-Behälter (Fokusring Graphit statt Browser-Blau); „Weiterschreiben“ ist der Hauptknopf.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { AgentShell, api, useAgentInfo } from "./shared";
import { useOffice } from "./OfficeShell";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import "@/styles/office-rundgang.css";
// E-406 C1: Maras Stand je Anliegen — schlanke Datei, ohne Maras ganze Regeln.
import { maraStandSatz } from "@shared/fiaon-mara-anliegen-satz";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Leer, Zahl, Dialog, istHandy, ohneBewegung } from "./office-neu/bausteine";
import "@/styles/office-raum-tickets.css";

interface Anliegen {
  id: number; ref: string; betreff: string; text: string;
  status: "offen" | "beantwortet" | "erledigt"; antwort: string | null;
  created_at: string; updated_at: string; beantwortet_am: string | null;
  agent_id: number | null; kunde: string; email: string | null; telefon: string | null; betreuer: string | null; meins: boolean;
  /** E-406 C1: Mara — wer geantwortet hat, ihr Stand, ihr Grund, ihr Vorschlag. */
  beantwortet_durch?: "mara" | "mensch" | null; mara_stand?: string | null; mara_grund?: string | null;
  mara_heikel?: string | null; mara_entwurf?: string | null;
}
type Reiter = "meine" | "pool" | "erledigt";
type Punkt = "rot" | "warn" | "gruen" | "blau" | "still";
/** Was gerade gesendet wird — für den Text am geklickten Knopf („Sendet …“). */
type Laeuft = "senden" | "offen" | "abschluss" | "uebernehmen";
/** Ein Fehler gehört zu SEINEM Anliegen und steht dort, wo geklickt wurde: unter dem Antwortfeld oder unter der Knopfreihe. */
type Fehler = { wo: "feld" | "knopf"; text: string; art: Laeuft };
/** Eine Bestätigung an der Stelle der Arbeit (zusätzlich zur Meldung, die immer im Bild steht). */
type Gemeldet = { id: number; text: string; n: number } | null;
type Frage = { art: "verwerfen" | "ersetzen"; a: Anliegen } | null;
/** Woher ein Laden kommt: erstes Laden, 90-s-Takt, Knopf „Aktualisieren“, „Nochmal laden“ nach einem Ladefehler, eigene Aktion. */
type LadeArt = "erst" | "takt" | "knopf" | "nochmal" | "aktion";
/** Das gezeigte Anliegen ist beim Neuladen aus dieser Liste gefallen (jemand hat es erledigt oder übernommen). */
type Weg = { id: number; betreff: string; warErledigt: boolean; n: number } | null;

const REITER: Reiter[] = ["meine", "pool", "erledigt"];
const REITER_NAME: Record<Reiter, string> = { meine: "Zugeteilt", pool: "Noch frei", erledigt: "Erledigt" };
/** Ziel des Rundgangs (rundgaenge.ts, Schritt „Der Verlauf bleibt lesbar.“) — steht am Kopf des gewählten Anliegens. Nicht umbenennen. */
const RUNDGANG_ZIEL_KOPF = "ti-karte-kopf";
/** So viel nimmt der Server an (er kürzt Längeres still) — das Feld zählt mit und sagt rechtzeitig, wann gekürzt werden muss. */
const GRENZE = 4000;
const TAKT_MS = 90_000;
const NETZ_FEHLER = "Keine Verbindung zum Server – bitte noch einmal.";
/** Der Sprung aus „Heute dran“ überlebt ein Neu-Einhängen des Raums (Merker je Tab, kurz gültig). */
const SPRUNG_MERKER = "r-tickets-sprung";
const SPRUNG_GUELTIG_MS = 15_000;
/** So lange bleibt ?ticket= in der Adresse stehen, nachdem der Sprung ausgeführt ist (und der Rahmen feststeht). */
const ADRESSE_NACH_MS = 1_500;

const wann = (v: string | null) => v ? new Date(v).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
const stunden = (v: string) => Math.floor((Date.now() - +new Date(v)) / 36e5);
/** „vor 3 Stunden“, „vor 2 Tagen“ — ganze Wörter statt „Std.“/„Tg.“ (E-567). */
const alter = (v: string) => {
  const h = stunden(v);
  if (!Number.isFinite(h)) return "";
  if (h < 1) return "gerade eben";
  if (h < 24) return `vor ${h} ${h === 1 ? "Stunde" : "Stunden"}`;
  const d = Math.floor(h / 24);
  return `vor ${d} ${d === 1 ? "Tag" : "Tagen"}`;
};
const seitTagen = (v: string) => { const d = Math.max(1, Math.floor(stunden(v) / 24) || 1); return `${d} ${d === 1 ? "Tag" : "Tagen"}`; };
const anrufen = (nummer: string | null, name: string) => { if (!nummer) return; window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer: nummer.replace(/\s/g, ""), personId: null, name } })); };
const geaendert = () => window.dispatchEvent(new Event("agent-anliegen-geaendert"));
const alt24 = (a: Anliegen) => a.status === "offen" && Date.now() - +new Date(a.created_at) > 864e5;
const kurz = (t: string | null | undefined, n = 60) => { const s = String(t ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? `${s.slice(0, n - 1)}…` : s; };
const uhr = (d: Date) => d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const uhrSek = (d: Date) => d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Europe/Berlin" });
/** Ein Satz endet mit einem Satzzeichen (der Server schreibt z. B. nur „Serverfehler“). */
const satz = (t: string) => { const s = String(t ?? "").trim(); return !s || /[.!?…]["“”»«')]?$/.test(s) ? s : `${s}.`; };
/** In welcher Liste ein Anliegen steht — dieselbe Regel wie die drei Listen unten. */
const katVon = (x: Anliegen): Reiter => (x.status === "erledigt" ? "erledigt" : x.agent_id == null ? "pool" : "meine");
function ohne<T>(o: Record<number, T>, id: number): Record<number, T> { if (!(id in o)) return o; const n = { ...o }; delete n[id]; return n; }

/** api() wirft bei einem Netzfehler — dann eine Antwort wie vom Server, mit einem Satz, den man versteht (E-567). */
async function sicher(p: Promise<any>): Promise<any> {
  try { return await p; } catch { return { status: 0, ok: false, json: { error: NETZ_FEHLER } }; }
}

/** Der Sprung aus „Heute dran“: erst die Adresse, sonst der Merker (falls der Raum gerade neu eingehängt wurde). */
function sprungLesen(): number | null {
  try {
    const n = Number(new URLSearchParams(window.location.search).get("ticket"));
    if (Number.isInteger(n) && n > 0) {
      try { sessionStorage.setItem(SPRUNG_MERKER, JSON.stringify({ id: n, t: Date.now() })); } catch { /* egal */ }
      return n;
    }
    const m = JSON.parse(sessionStorage.getItem(SPRUNG_MERKER) || "null");
    if (m && Number.isInteger(m.id) && m.id > 0 && Date.now() - Number(m.t) < SPRUNG_GUELTIG_MS) return m.id;
  } catch { /* kein Sprung */ }
  return null;
}

/** Stand eines Anliegens: Punkt UND Wort (nie nur Farbe). Rot = wartet länger als einen Tag. */
function standVon(a: Anliegen): { wort: string; auge: string; punkt: Punkt } {
  if (a.status === "erledigt") return { wort: "Erledigt", auge: "Erledigt", punkt: "still" };
  const alt = alt24(a);
  const seit = alt ? ` – wartet seit ${seitTagen(a.created_at)}` : "";
  if (a.agent_id == null) return { wort: `Noch frei${seit}`, auge: "Noch frei · niemandem zugeteilt", punkt: alt ? "rot" : "warn" };
  if (a.status === "beantwortet") return { wort: "Beantwortet", auge: "Beantwortet · noch nicht erledigt", punkt: "gruen" };
  return { wort: `Offen${seit}`, auge: "Offen · wartet auf Antwort", punkt: alt ? "rot" : "blau" };
}
/** Die Zeit zum Stand (im Anliegen neben dem Punkt) — das Wort für den Stand steht schon darüber in der Augenzeile. */
function zeitSatz(a: Anliegen): string {
  if (a.status === "erledigt") return `abgeschlossen ${wann(a.updated_at)}`;
  if (a.status === "beantwortet") return `beantwortet ${alter(a.beantwortet_am ?? a.updated_at)}`;
  const h = stunden(a.created_at);
  if (!Number.isFinite(h)) return "wartet auf Antwort";
  if (h < 1) return "gerade eingegangen";
  return `wartet seit ${h < 24 ? `${h} ${h === 1 ? "Stunde" : "Stunden"}` : seitTagen(a.created_at)}`;
}
/** Was mit dem gezeigten Anliegen passiert ist, als es beim Neuladen aus der Liste fiel. */
function wegSatz(w: NonNullable<Weg>, x: Anliegen | null): string {
  const b = `„${kurz(w.betreff)}“`;
  if (!x && w.warErledigt) return `${b} steht nicht mehr in der Liste – erledigte Anliegen stehen hier 14 Tage.`;
  if (!x) return `${b} steht nicht mehr in deiner Liste – jemand hat es erledigt oder übernommen.`;
  const k = katVon(x);
  return k === "erledigt" ? `${b} ist inzwischen erledigt.`
    : k === "meine" ? `${b} hat inzwischen jemand übernommen – es steht unter „Zugeteilt“.`
      : `${b} ist wieder frei – es steht unter „Noch frei“.`;
}

/** Nach oben — im Office rollt #root (index.css: html/body/#root height 100 %, overflow auto), sonst das Fenster. */
function nachOben() {
  const r = document.getElementById("root");
  if (r && r.scrollHeight > r.clientHeight + 1 && getComputedStyle(r).overflowY !== "visible") r.scrollTo({ top: 0 });
  else window.scrollTo({ top: 0 });
}
/** Handy-Breite als Zustand (folgt dem Drehen und dem Ändern der Fenstergröße). */
function useHandy(): boolean {
  const [handy, setHandy] = useState(istHandy);
  useEffect(() => {
    const m = window.matchMedia?.("(max-width: 899px)");
    if (!m) return;
    const f = () => setHandy(m.matches);
    m.addEventListener?.("change", f);
    return () => m.removeEventListener?.("change", f);
  }, []);
  return handy;
}
/** Das erste sichtbare Element zu einem Wähler (Rückmeldungen stehen am Handy und am Rechner an verschiedenen Stellen). */
function sichtbaresElement(waehler: string): HTMLElement | null {
  return Array.from(document.querySelectorAll<HTMLElement>(waehler)).find((el) => el.getClientRects().length > 0) ?? null;
}
/** Steht ein Element schon ganz im Bild — im Fenster UND (rechts am Rechner) in der Spalte des Anliegens, die in sich rollt? */
function ganzImBild(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  if (!r.height) return false;
  let oben = document.querySelector(".of-kopf") ? 92 : 8;   // im alten Rahmen klebt dessen Kopf oben
  let unten = window.innerHeight - 8;
  const spalte = el.closest<HTMLElement>(".r-tickets-akte");
  if (spalte && getComputedStyle(spalte).overflowY !== "visible") {
    const s = spalte.getBoundingClientRect();
    oben = Math.max(oben, s.top); unten = Math.min(unten, s.bottom);
  }
  return r.top >= oben - 1 && r.bottom <= unten + 1;
}

// ── Zeichen: selbst gezeichnet, 1,5-px-Strich, currentColor (AGENTS.md: keine Icon-Bibliotheken) ──
function Zeichen({ d, groesse = 16, strich = 1.5, className }: { d: ReactNode; groesse?: number; strich?: number; className?: string }) {
  return <svg className={className} width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strich} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
}
const HAKEN = <path d="M5 12.5l4.2 4.2L19 7" />;
const PFEIL_LINKS = <path d="M15 18l-6-6 6-6" />;
const KREUZ = <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />;
const TELEFON = <path d="M5.5 4.5h3l1.5 4-2 1.2a11 11 0 0 0 6.3 6.3l1.2-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 4 6.1a1.5 1.5 0 0 1 1.5-1.6z" />;
const AKTE = <><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z" /><path d="M14 3.5V8h4" /><path d="M9.5 12.5h5M9.5 16h5" /></>;
const POST = <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M4 7l8 6 8-6" /></>;
const NEU = <><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" /><path d="M19.5 4.5v4h-4" /></>;

export default function AgentTicketsPage() { return <AgentShell><TicketsInnen /></AgentShell>; }

function TicketsInnen() {
  useNeueSeite("Tickets");
  const melden = useMeldung();
  // Die Meldung über einen Verweis: so bleibt `laden` stabil (sonst startete der 90-s-Takt bei jedem neuen Melder neu).
  const meldenRef = useRef(melden);
  meldenRef.current = melden;
  const { start: officeStart } = useOffice();
  const { agent } = useAgentInfo();
  const handy = useHandy();
  const istLeitung = agent?.rolle === "vertriebsleiter" || agent?.rolle === "admin";
  const [liste, setListe] = useState<Anliegen[]>([]);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState<string | null>(null);
  const [reiter, setReiterRoh] = useState<Reiter>("meine");
  const [busy, setBusy] = useState<number | null>(null);
  // E-567: was der neue Arbeitsplatz zusätzlich braucht (nur Anzeige — die Aufrufe bleiben dieselben).
  const [geladen, setGeladen] = useState(false);          // mindestens einmal erfolgreich geladen
  const [stand, setStand] = useState<Date | null>(null);
  const [laedtNeu, setLaedtNeu] = useState(false);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [mobilAkte, setMobilAkte] = useState(false);
  /** Ein Entwurf je Anliegen: steht eine Kennung hier, ist ihr Antwortfeld offen. Wechseln oder Neuladen löscht nichts. */
  const [entwuerfe, setEntwuerfe] = useState<Record<number, string>>({});
  const [laeuft, setLaeuft] = useState<Laeuft | null>(null);
  /** Fehler je Anliegen — sie bleiben, bis für dieses Anliegen neu gesendet oder das Feld geschlossen wird. */
  const [fehlerJe, setFehlerJe] = useState<Record<number, Fehler>>({});
  const [fehlerNeu, setFehlerNeu] = useState<{ id: number; n: number } | null>(null);
  const [gemeldet, setGemeldet] = useState<Gemeldet>(null);
  const [frage, setFrage] = useState<Frage>(null);
  const [sprungHinweis, setSprungHinweis] = useState<string | null>(null);
  const [weg, setWeg] = useState<Weg>(null);
  /** Rückmeldung von „Aktualisieren“ direkt am Knopf: Uhrzeit des Erfolgs (kurz) bzw. des Fehlschlags (bis es klappt). */
  const [aktGut, setAktGut] = useState<string | null>(null);
  const [aktFehler, setAktFehler] = useState<string | null>(null);
  /** „Nochmal laden“ nach einem Ladefehler ging wieder nicht — wann (damit man sieht, dass es versucht wurde). */
  const [nochmalUm, setNochmalUm] = useState<string | null>(null);
  const zaehler = useRef(0);
  const fokusFeld = useRef<number | null>(null);
  const akteRef = useRef<HTMLElement>(null);
  const reiterRef = useRef<HTMLDivElement>(null);
  /** true, solange getippt (Text im Feld des gezeigten Anliegens), gesendet oder gefragt wird — dann wartet der Takt. */
  const sperre = useRef(false);
  const nachholen = useRef(false);
  const busyRef = useRef<number | null>(null);
  /** Wohin der Blick nach „Zurück zur Liste“ am Handy geht: zur Bestätigung, zum Weg-Hinweis oder (sonst) zur Zeile. */
  const nachZurueck = useRef<"gut" | "weg" | null>(null);
  const fokusNachLaden = useRef(false);
  /** Der Stand beim letzten Zeichnen — für Antworten, die ankommen, wenn man schon woanders ist (Takt, Senden). */
  const lage = useRef<{ reiter: Reiter; gezeigt: Anliegen | null; fehler: string | null; stand: Date | null; geladen: boolean }>({ reiter: "meine", gezeigt: null, fehler: null, stand: null, geladen: false });

  // ── Laden (GET /agent/tickets, wie bisher) ──
  const anwenden = useCallback((r: any, art: LadeArt) => {
    const l = lage.current;
    if (r.ok) {
      const tickets: Anliegen[] = r.json.tickets || [];
      const jetzt = new Date();
      // Neuladen (Takt oder Knopf, nicht die eigene Aktion): ist das gezeigte Anliegen aus dieser Liste gefallen, steht
      // ein Hinweis dabei — vorher stand still ein anderes Anliegen da. Am Handy geht es zurück zur Liste.
      if ((art === "takt" || art === "knopf") && l.gezeigt) {
        const g = l.gezeigt;
        const nachher = tickets.find((t) => t.id === g.id) ?? null;
        if (!nachher || katVon(nachher) !== l.reiter) {
          zaehler.current += 1;
          setWeg({ id: g.id, betreff: g.betreff, warErledigt: g.status === "erledigt", n: zaehler.current });
          if (istHandy()) { nachZurueck.current = "weg"; setMobilAkte(false); }
        }
      }
      if (art === "takt" && l.fehler && l.geladen) meldenRef.current(`Die Liste ist wieder aktuell – Stand ${uhr(jetzt)} Uhr.`);
      setListe(tickets); setFehler(null); setGeladen(true); setStand(jetzt); setAktFehler(null);
    } else {
      const text = String(r.json?.error || "Die Anliegen konnten nicht geladen werden.");
      // Der Takt scheitert leise im Hintergrund — einmal (beim Übergang) als Meldung, damit es auch sieht, wer unten liest.
      if (art === "takt" && !l.fehler && l.geladen) meldenRef.current(`Der neue Stand kam nicht an – du siehst den Stand von ${l.stand ? uhr(l.stand) : "vorhin"} Uhr.`, "fehler");
      setFehler(text);
    }
    setLaedt(false);
  }, []);
  const laden = useCallback((art: LadeArt) => sicher(api("/agent/tickets")).then((r) => { anwenden(r, art); return r; }), [anwenden]);
  useEffect(() => {
    void laden("erst");
    const iv = setInterval(() => { if (sperre.current) { nachholen.current = true; return; } void laden("takt"); }, TAKT_MS);
    return () => clearInterval(iv);
  }, [laden]);
  // „Aktualisieren“ / „Nochmal laden“: nie doppelt; mit Rückmeldung am Knopf UND als Meldung (vorher: still). Der Knopf
  // bleibt dabei fokussierbar (aria-disabled statt disabled — ein abgeschalteter Knopf verliert den Fokus).
  const laedtNeuRef = useRef(false);
  const neuLaden = async (art: "knopf" | "nochmal") => {
    if (laedtNeuRef.current) return;
    laedtNeuRef.current = true; setLaedtNeu(true); setAktGut(null);
    const vorherFehler = lage.current.fehler;
    const r = await laden(art);
    laedtNeuRef.current = false; setLaedtNeu(false);
    const um = new Date();
    if (r.ok) {
      setNochmalUm(null);
      setAktGut(`Neuer Stand geladen – ${uhrSek(um)} Uhr`);
      meldenRef.current(art === "nochmal" ? `Die Anliegen sind da – Stand ${uhr(um)} Uhr.`
        : vorherFehler ? `Jetzt hat es geklappt – die Liste ist aktuell (Stand ${uhr(um)} Uhr).` : `Liste ist aktuell – Stand ${uhr(um)} Uhr.`);
      fokusNachLaden.current = true;   // verschwindet der geklickte Knopf (Hinweis, Ladefehler), bekommt der Reiter den Fokus
    } else {
      const grund = satz(String(r.json?.error || "Der Server hat nicht geantwortet."));
      if (art === "nochmal") { setNochmalUm(uhrSek(um)); meldenRef.current(`Auch dieser Versuch ging nicht: ${grund}`, "fehler"); }
      else { setAktFehler(uhrSek(um)); meldenRef.current(`Aktualisieren ging nicht: ${grund}`, "fehler"); }
    }
  };
  useEffect(() => { if (!aktGut) return; const t = window.setTimeout(() => setAktGut(null), 4000); return () => window.clearTimeout(t); }, [aktGut]);
  /** Steht der Fokus nach einer Änderung im Nichts (der Knopf ist weg), geht er an einen sinnvollen sichtbaren Platz. */
  const fokusRetten = () => {
    const f = document.activeElement as HTMLElement | null;
    if (f && f !== document.body && f.isConnected && f.getClientRects().length > 0) return;
    (sichtbaresElement(".r-tickets-akte .r-tickets-zurueck") ?? document.getElementById(`r-tickets-tab-${lage.current.reiter}`))?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (!fokusNachLaden.current) return;
    fokusNachLaden.current = false;
    const raf = window.requestAnimationFrame(fokusRetten);
    return () => window.cancelAnimationFrame(raf);
  }, [stand]); // eslint-disable-line react-hooks/exhaustive-deps

  // E-406 A (19.10.2026): „Heute dran“ springt mit ?ticket=<id> hierher — dieses Anliegen öffnet sich im richtigen Reiter.
  const [sprung, setSprung] = useState<number | null>(sprungLesen);
  const [sprungFertig, setSprungFertig] = useState(false);

  const meine = useMemo(() => liste.filter((a) => a.status !== "erledigt" && a.agent_id != null), [liste]);
  const pool = useMemo(() => liste.filter((a) => a.status !== "erledigt" && a.agent_id == null), [liste]);
  const erledigt = useMemo(() => liste.filter((a) => a.status === "erledigt"), [liste]);
  const sichtbar = reiter === "meine" ? meine : reiter === "pool" ? pool : erledigt;
  // ── 24.08.2026: DIE KOPFZAHL UND DIE MARKE IN DER LEISTE ZÄHLTEN ANDERS ──
  // VORHER: Die Marke am Raum „Tickets" kommt aus GET /agent/tickets/zaehler
  // und zählt `meine + pool` — also was auf MICH wartet. Die Kopfzahl auf
  // dieser Seite zählte dagegen ALLES, was offen ist. Für einen normalen
  // Bonitätsmanager ist das dasselbe; Leitung und Admin sehen über dieselbe
  // Route auch die Anliegen der Kollegen. GEMESSEN am 24.08.2026 bei einem
  // Konto der Vertriebsleitung: Marke 1, Kopfzeile „2 Anliegen offen".
  // NACHHER trägt die große Zahl dieselbe Menge wie die Marke, und was
  // zusätzlich im Haus offen ist, steht als eigene Zeile darunter.
  const offenFuerMich = liste.filter((a) => a.status === "offen" && (a.meins || a.agent_id == null)).length;
  const offenGesamt = liste.filter((a) => a.status === "offen").length;
  const offenBeiAnderen = offenGesamt - offenFuerMich;
  const aelterAls24h = liste.filter(alt24).length;

  // ── Die Wahl: beim Zeichnen abgeleitet (Nachprüfung 1) ──
  // Ohne Wahl die erste Zeile; fällt die gewählte weg (erledigt), steht im SELBEN Bild die nächste an ihrer Stelle —
  // vorher war das Anliegen für einen Durchlauf leer („Wähle links ein Anliegen.“ blitzte auf), und ein sehr schneller
  // Reiterwechsel konnte die Wahl ganz verlieren. `gewaehlt` wird danach nur angeglichen.
  const vorige = useRef<{ reiter: Reiter; ids: number[] }>({ reiter, ids: [] });
  let a: Anliegen | null = sichtbar.find((x) => x.id === gewaehlt) ?? null;
  if (!a && sichtbar.length) {
    const v = vorige.current;
    const alt = gewaehlt != null && v.reiter === reiter ? v.ids.indexOf(gewaehlt) : -1;
    a = sichtbar[alt >= 0 ? Math.min(alt, sichtbar.length - 1) : 0];
  }
  const aId = a?.id ?? null;
  useEffect(() => { vorige.current = { reiter, ids: sichtbar.map((x) => x.id) }; });
  useEffect(() => { if (aId !== gewaehlt) setGewaehlt(aId); }, [aId, gewaehlt]);
  // Am Handy ist ein Anliegen nur „gezeigt“, wenn es offen ist (sonst steht die Liste da).
  lage.current = { reiter, gezeigt: handy ? (mobilAkte ? a : null) : a, fehler, stand, geladen };
  // Ist die Liste leer (alles erledigt), gibt es kein Anliegen mehr zu zeigen — am Handy stehen Kopf und Liste wieder da.
  useEffect(() => { if (mobilAkte && !sichtbar.length) setMobilAkte(false); }, [mobilAkte, sichtbar.length]);

  // ── Der Takt wartet, solange getippt, gesendet oder gefragt wird — und holt den Stand danach nach ──
  const gewaehlterEntwurf = a && a.status !== "erledigt" ? entwuerfe[a.id] : undefined;
  useEffect(() => {
    sperre.current = busy != null || frage != null || (gewaehlterEntwurf ?? "").trim().length > 0;
    if (!sperre.current && nachholen.current) { nachholen.current = false; void laden("takt"); }
  }, [busy, frage, gewaehlterEntwurf, laden]);

  // ── Antwortfeld auf / zu ──
  /** Öffnet das Feld (mit Text). fokus = false: ohne Tastatur (am Handy beim Sprung — sonst verdeckt sie den Kundentext). */
  const feldAuf = (x: Anliegen, text: string, fokus = true) => {
    if (busyRef.current === x.id) return;
    setEntwuerfe((e) => ({ ...e, [x.id]: text }));
    setFehlerJe((f) => ohne(f, x.id));
    setGemeldet(null);
    fokusFeld.current = fokus ? x.id : null;
  };
  const feldZu = (id: number) => {
    setEntwuerfe((e) => ohne(e, id));
    setFehlerJe((f) => ohne(f, id));
    // Der Fokus geht auf den Knopf, der das Feld wieder öffnet — nicht ins Nichts.
    window.requestAnimationFrame(() => akteRef.current?.querySelector<HTMLElement>(".r-tickets-knoepfe :is(button, a)")?.focus({ preventScroll: true }));
  };
  const setEntwurf = (id: number, text: string) => setEntwuerfe((e) => ({ ...e, [id]: text }));
  /** „Abbrechen“ schließt das Feld — steht eigener Text darin, wird vorher gefragt (VORHER war er ohne Rückfrage weg). */
  const abbrechen = (x: Anliegen) => {
    if (busyRef.current === x.id) return;
    const t = (entwuerfe[x.id] ?? "").trim();
    if (t.length >= 2 && t !== String(x.mara_entwurf ?? "").trim()) { setFrage({ art: "verwerfen", a: x }); return; }
    feldZu(x.id);
  };
  /** „Vorschlag übernehmen“ legt Maras Text ins Feld — steht dort schon eigener Text, wird vorher gefragt. */
  const vorschlagNehmen = (x: Anliegen) => {
    if (busyRef.current === x.id) return;
    const jetzt = (entwuerfe[x.id] ?? "").trim();
    if (x.id in entwuerfe && jetzt.length > 0 && jetzt !== String(x.mara_entwurf ?? "").trim()) { setFrage({ art: "ersetzen", a: x }); return; }
    feldAuf(x, x.mara_entwurf || "");
  };
  const zeigeGut = (id: number, text: string) => { zaehler.current += 1; setGemeldet({ id, text, n: zaehler.current }); };
  /** Ein Fehler steht an seinem Anliegen. Als Meldung zusätzlich nur, wenn es Netz oder Server war — oder wenn das Anliegen
   *  gerade nicht zu sehen ist (sonst stünde der Fehler nirgends im Bild). Prüf-Fehler (Wortwand, 409) stehen nur am Feld. */
  const fehlerSetzen = (x: Anliegen, f: Fehler, status: number) => {
    setFehlerJe((alt) => ({ ...alt, [x.id]: f }));
    zaehler.current += 1;
    setFehlerNeu({ id: x.id, n: zaehler.current });
    const woanders = lage.current.gezeigt?.id !== x.id;
    if (woanders) melden(`${f.art === "uebernehmen" ? "Nicht übernommen" : f.art === "abschluss" ? "Nicht abgeschlossen" : "Nicht gesendet"}: „${kurz(x.betreff, 40)}“ – ${f.text}`, "fehler");
    else if (!status || status >= 500) melden(f.text, "fehler");
  };

  // ── Senden (POST /agent/tickets/:id/antwort { antwort, erledigt }, wie bisher) ──
  const senden = async (x: Anliegen, erledigen: boolean, text = entwuerfe[x.id] ?? "") => {
    if (text.trim().length < 2 || busyRef.current === x.id) return;
    // „Erledigt“ (steht nur bei geschlossenem Feld): die bestehende Antwort, nur der Stand ändert sich.
    const abschluss = erledigen && !(x.id in entwuerfe) && x.antwort != null && text === x.antwort;
    const art: Laeuft = abschluss ? "abschluss" : erledigen ? "senden" : "offen";
    // Die alte Bestätigung und ein alter Fehler bleiben stehen, bis das Ergebnis da ist — sonst rutschen die Knöpfe unter
    // der Maus weg (Nachprüfung 1). Der alte Fehler wird während des Sendens nur blass (CSS: aria-busy).
    busyRef.current = x.id; setBusy(x.id); setLaeuft(art); setWeg(null);
    const r = await sicher(api(`/agent/tickets/${x.id}/antwort`, { method: "POST", body: JSON.stringify({ antwort: text.trim(), erledigt: erledigen }) }));
    if (r.ok) {
      // Erst den neuen Stand holen, dann alles auf einmal zeigen: Liste, nächste Wahl, Bestätigung (kein Springen).
      const neu = await sicher(api("/agent/tickets"));
      const s = abschluss ? `Erledigt: „${kurz(x.betreff)}“ ist abgeschlossen.`
        : erledigen ? `Beantwortet und erledigt: „${kurz(x.betreff)}“.` : "Antwort ist beim Kunden – das Anliegen bleibt offen.";
      anwenden(neu, "aktion");
      setEntwuerfe((e) => ohne(e, x.id));
      setFehlerJe((f) => ohne(f, x.id));
      busyRef.current = null; setBusy(null); setLaeuft(null);
      zeigeGut(x.id, s);
      melden(s);
      geaendert();
      // Am Handy nie still beim nächsten Kunden landen: zurück zur Liste, oben die Bestätigung, das nächste ist markiert.
      if (erledigen && istHandy()) { nachZurueck.current = "gut"; setMobilAkte(false); }
    } else {
      busyRef.current = null; setBusy(null); setLaeuft(null);
      fehlerSetzen(x, { wo: abschluss ? "knopf" : "feld", text: String(r.json?.error || "Das hat nicht geklappt."), art }, Number(r.status) || 0);
    }
  };
  // ── Übernehmen (POST /agent/tickets/:id/uebernehmen, wie bisher) ──
  const uebernehmen = async (x: Anliegen) => {
    if (busyRef.current === x.id) return;
    busyRef.current = x.id; setBusy(x.id); setLaeuft("uebernehmen"); setWeg(null);
    const r = await sicher(api(`/agent/tickets/${x.id}/uebernehmen`, { method: "POST" }));
    if (r.ok) {
      const neu = await sicher(api("/agent/tickets"));
      const s = `Übernommen – ${x.kunde || x.ref} liegt jetzt bei dir.`;
      anwenden(neu, "aktion");
      // Der Reiter springt auf „Zugeteilt“ — und das Anliegen bleibt gewählt (VORHER war es danach nirgends markiert).
      setReiterRoh("meine"); setGewaehlt(x.id);
      setFehlerJe((f) => ohne(f, x.id));
      busyRef.current = null; setBusy(null); setLaeuft(null);
      zeigeGut(x.id, s);
      melden(s);
      geaendert();
    } else {
      busyRef.current = null; setBusy(null); setLaeuft(null);
      fehlerSetzen(x, { wo: "knopf", text: String(r.json?.error || "Konnte nicht übernommen werden."), art: "uebernehmen" }, Number(r.status) || 0);
    }
  };

  // ── Wählen, Reiter, Springen ──
  const setReiter = (r: Reiter) => { setReiterRoh(r); setGemeldet(null); setWeg(null); setMobilAkte(false); };
  const waehlen = (id: number) => {
    if (id !== aId) { setGemeldet(null); setWeg(null); }
    setGewaehlt(id);
    if (istHandy()) setMobilAkte(true);
  };
  /** Ein bestimmtes Anliegen zeigen: richtiger Reiter, gewählt, am Handy geöffnet, am Rechner im Bild. */
  const zeige = (x: Anliegen, mitFeld = false) => {
    setReiterRoh(katVon(x));
    setGewaehlt(Number(x.id)); setGemeldet(null); setWeg(null);
    const amHandy = istHandy();
    // Am Handy geht das Feld ohne Tastatur auf — sie würde den Text des Kunden verdecken (Nachprüfung 1).
    if (mitFeld) feldAuf(x, entwuerfe[x.id] ?? "", !amHandy);
    if (amHandy) setMobilAkte(true);
    window.setTimeout(() => {
      // Der Fokus folgt dem Sprung (der geklickte Knopf ist danach oft weg): am Rechner auf die Zeile, am Handy auf „Zurück“.
      // Geht am Rechner das Antwortfeld auf, nimmt es den Fokus selbst.
      if (amHandy) document.querySelector<HTMLElement>(".r-tickets-akte .r-tickets-zurueck")?.focus({ preventScroll: true });
      else if (!mitFeld) document.getElementById(`r-tickets-z-${x.id}`)?.focus({ preventScroll: true });
      if (!amHandy) akteRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
    }, 60);
  };
  useEffect(() => {
    if (sprung == null || !geladen) return;
    const x = liste.find((t) => Number(t.id) === sprung);
    setSprung(null); setSprungFertig(true);
    if (!x) { setSprungHinweis("Das Anliegen aus „Heute dran“ steht nicht mehr in deiner Liste – vielleicht ist es schon erledigt oder liegt jetzt bei jemand anderem."); return; }
    // Wie bisher geht das Feld gleich auf — aber nur, wenn noch keine Antwort dasteht (sonst lädt ein leeres Feld zu einer zweiten ein).
    zeige(x, x.status === "offen" && !x.antwort);
  }, [liste, sprung, geladen]); // eslint-disable-line react-hooks/exhaustive-deps
  // Die Adresse vergisst den Sprung (Neuladen öffnet ihn nicht ein zweites Mal) — aber erst, wenn der Rahmen feststeht und
  // die Seite danach 1,5 s gestanden hat. Hängt der Rahmen den Raum vorher neu ein (erstes Laden ohne Ansichts-Merker),
  // bricht das Aufräumen ab, und die neue Fassung findet den Sprung noch in der Adresse bzw. im Merker.
  const rahmenFest = officeStart.stand !== "laedt";
  useEffect(() => {
    if (!sprungFertig || !rahmenFest) return;
    const t = window.setTimeout(() => {
      try {
        const u = new URL(window.location.href);
        if (u.searchParams.has("ticket")) { u.searchParams.delete("ticket"); window.history.replaceState(window.history.state, "", `${u.pathname}${u.search}${u.hash}`); }
      } catch { /* bleibt stehen */ }
      try { sessionStorage.removeItem(SPRUNG_MERKER); } catch { /* egal */ }
    }, ADRESSE_NACH_MS);
    return () => window.clearTimeout(t);
  }, [sprungFertig, rahmenFest]);
  const zumErstenOffenen = () => {
    const x = meine.find((t) => t.status === "offen" && t.meins) ?? pool.find((t) => t.status === "offen") ?? meine.find((t) => t.status === "offen");
    if (x) zeige(x); else setReiter("meine");
  };
  const zumAeltesten = () => {
    const x = [...liste].filter(alt24).sort((p, q) => +new Date(p.created_at) - +new Date(q.created_at))[0];
    if (x) zeige(x);
  };
  const kachelWaehlen = (r: Reiter) => {
    setReiter(r);
    // Am Handy steht die Liste unter den Kacheln — dorthin, damit man sieht, was der Tipp geöffnet hat.
    if (istHandy()) window.setTimeout(() => reiterRef.current?.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" }), 40);
  };
  // Reiter mit den Pfeiltasten (wie überall bei Reitern): ← → wechseln, Pos1/Ende springen.
  const reiterTasten = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const i = REITER.indexOf(reiter);
    const n = e.key === "ArrowRight" ? (i + 1) % REITER.length : e.key === "ArrowLeft" ? (i + REITER.length - 1) % REITER.length : e.key === "Home" ? 0 : e.key === "End" ? REITER.length - 1 : -1;
    if (n < 0) return;
    e.preventDefault();
    setReiter(REITER[n]);
    document.getElementById(`r-tickets-tab-${REITER[n]}`)?.focus();
  };
  const reiterKnopf = (r: Reiter) => ({
    type: "button" as const, role: "tab", id: `r-tickets-tab-${r}`, "aria-selected": reiter === r, "aria-controls": "r-tickets-panel",
    tabIndex: reiter === r ? 0 : -1, className: reiter === r ? "an" : "",
  });
  // Liste mit den Pfeiltasten: ↑ ↓ wählen die vorige / nächste Zeile (wie auf „Heute“).
  const listeTasten = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const i = sichtbar.findIndex((x) => x.id === aId);
    const n = sichtbar[Math.max(0, Math.min(sichtbar.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (!n) return;
    e.preventDefault();
    if (n.id !== aId) { setGemeldet(null); setWeg(null); setGewaehlt(n.id); }
    document.getElementById(`r-tickets-z-${n.id}`)?.focus();
  };
  /** Nach dem Schließen einer Bestätigung oder eines Hinweises: der Fokus geht an einen sinnvollen Platz, nicht ins Nichts. */
  const fokusNach = (ziel: "akte" | "zeile" | "reiter") => window.requestAnimationFrame(() => {
    const el = ziel === "akte" ? akteRef.current?.querySelector<HTMLElement>(".r-tickets-knoepfe :is(button, a)")
      : ziel === "zeile" ? (aId != null ? document.getElementById(`r-tickets-z-${aId}`) : null)
        : document.getElementById(`r-tickets-tab-${reiter}`);
    (el ?? document.getElementById(`r-tickets-tab-${reiter}`))?.focus({ preventScroll: true });
  });

  // ── Bild und Fokus folgen der Arbeit ──
  // Nach einer Bestätigung: sie steht im Bild (das Anliegen beginnt oben, dort steht sie) und hat den Fokus.
  useEffect(() => {
    if (!gemeldet) return;
    const raf = window.requestAnimationFrame(() => {
      const art: ScrollBehavior = ohneBewegung() ? "auto" : "smooth";
      const box = sichtbaresElement(".r-tickets-gut");
      const akte = akteRef.current;
      if (box && akte?.contains(box) && akte.scrollTop > 0) akte.scrollTo({ top: 0, behavior: art });
      if (!box) return;
      const r = box.getBoundingClientRect();
      const oben = document.querySelector(".of-kopf") ? 92 : 8;   // im alten Rahmen klebt dessen Kopf oben
      if (r.top < oben || r.bottom > window.innerHeight - 8) box.scrollIntoView({ block: "center", behavior: art });
      box.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [gemeldet?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nach einem Fehler: der Fokus aufs Feld (bzw. auf den Satz unter dem Knopf). Gerollt wird nur, wenn der Fehler nicht
  // schon ganz im Bild steht — und dann nur so weit wie nötig (vorher sprang die Seite bis zu 151 px, Nachprüfung 1).
  const fehlerJeRef = useRef(fehlerJe);
  fehlerJeRef.current = fehlerJe;
  useEffect(() => {
    if (!fehlerNeu) return;
    const raf = window.requestAnimationFrame(() => {
      const f = fehlerJeRef.current[fehlerNeu.id];
      if (!f || lage.current.gezeigt?.id !== fehlerNeu.id) return;
      const box = document.getElementById(f.wo === "feld" ? "r-tickets-antwort-fehler" : "r-tickets-knopf-fehler");
      if (!box) return;
      const ziel = f.wo === "feld" ? document.getElementById("r-tickets-antwort") ?? box : box;
      const rollen = !ganzImBild(box);
      if (rollen) box.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
      window.setTimeout(() => ziel.focus({ preventScroll: true }), rollen && !ohneBewegung() ? 260 : 0);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [fehlerNeu?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  // Fiel das gezeigte Anliegen beim Neuladen weg: am Rechner bekommt der Hinweis den Fokus, falls er im Nichts stand
  // (der Knopf, auf dem er war, gehörte zum verschwundenen Anliegen). Am Handy macht das „Zurück zur Liste“ unten.
  useEffect(() => {
    if (!weg || handy) return;
    const raf = window.requestAnimationFrame(() => {
      const box = sichtbaresElement(".r-tickets-akte .r-tickets-weg");
      const f = document.activeElement as HTMLElement | null;
      if (box && (!f || f === document.body || !f.isConnected || !f.getClientRects().length)) box.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [weg?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  // Am Handy ersetzt das Anliegen die Liste: es beginnt oben, der Fokus steht auf „Zurück“ (nimmt das Feld ihn nicht selbst).
  // Zurück zur Liste: die Bestätigung bzw. der Weg-Hinweis stehen im Bild — sonst die Zeile.
  const vorherMobil = useRef(false);
  useEffect(() => {
    if (mobilAkte && !vorherMobil.current) {
      nachOben();
      if (fokusFeld.current == null) window.requestAnimationFrame(() => document.querySelector<HTMLElement>(".r-tickets-akte .r-tickets-zurueck")?.focus({ preventScroll: true }));
    }
    if (!mobilAkte && vorherMobil.current) window.requestAnimationFrame(() => {
      const ziel = nachZurueck.current;
      nachZurueck.current = null;
      if (ziel === "gut") return;   // die Bestätigung über der Liste nimmt Bild und Fokus selbst (Wirkung zu „gemeldet“ oben)
      const z = (ziel === "weg" ? sichtbaresElement(".r-tickets-weg-spur") : null) ?? (aId != null ? document.getElementById(`r-tickets-z-${aId}`) : null);
      z?.scrollIntoView({ block: "center" });
      z?.focus({ preventScroll: true });
    });
    vorherMobil.current = mobilAkte;
  }, [mobilAkte]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ein anderes Anliegen beginnt oben: rechts rollt die Spalte zurück an den Anfang (sonst stünde das neue Anliegen
  // mitten im Text des vorigen), am Handy die Seite. Öffnet sich dabei das Antwortfeld, rollt es danach selbst ins Bild.
  const vorigeAkte = useRef<number | null>(null);
  useEffect(() => {
    const id = aId;
    if (id === vorigeAkte.current) return;
    const vorher = vorigeAkte.current;
    vorigeAkte.current = id;
    const spalte = akteRef.current;
    if (spalte && spalte.scrollTop > 0) spalte.scrollTop = 0;
    if (vorher != null && id != null && mobilAkte && istHandy()) nachOben();
  }, [aId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Was oben steht ──
  const titel = !geladen ? (fehler ? "Die Anliegen ließen sich nicht laden." : "Einen Moment …")
    : offenGesamt === 0 ? "Alles beantwortet."
      : aelterAls24h > 0 ? `${aelterAls24h} ${aelterAls24h === 1 ? "wartet" : "warten"} schon länger als einen Tag.`
        : offenFuerMich > 0 ? `${offenFuerMich} Anliegen ${offenFuerMich === 1 ? "wartet" : "warten"} auf dich.`
          : "Für dich ist nichts offen.";
  const kacheln: { key: string; titel: string; n: number; unter: string; ziel?: Reiter; punkt?: Punkt; dunkel?: boolean; hilfe?: string }[] = [
    { key: "fuer-mich", titel: "Offen für dich", n: offenFuerMich, unter: offenFuerMich ? "noch ohne Antwort" : "nichts wartet auf dich", dunkel: true, hilfe: "Springt zum ersten offenen Anliegen, das auf dich wartet" },
    { key: "meine", titel: "Zugeteilt", n: meine.length, unter: istLeitung ? "bei dir und den Kollegen" : "liegen bei dir", ziel: "meine", hilfe: "Öffnet die Liste „Zugeteilt“" },
    { key: "pool", titel: "Noch frei", n: pool.length, unter: "noch niemandem zugeteilt", ziel: "pool", punkt: pool.length ? "warn" : undefined, hilfe: "Früher „Pool“: Anliegen, die noch niemand übernommen hat" },
    { key: "erledigt", titel: "Erledigt", n: erledigt.length, unter: "in den letzten 14 Tagen", ziel: "erledigt", hilfe: "Öffnet die Liste „Erledigt“" },
  ];
  const listeHinweis = reiter === "meine"
    ? (istLeitung ? "Was jemandem zugeteilt ist – deins und das der Kollegen. Offenes steht oben." : "Was bei dir liegt. Offenes steht oben, das Älteste zuerst.")
    : reiter === "pool"
      ? (istLeitung ? "Anliegen, die noch niemandem zugeteilt sind (früher „Pool“)." : "Anliegen deiner Kunden, die noch niemand übernommen hat (früher „Pool“).")
      : "Was in den letzten 14 Tagen erledigt wurde.";
  const leer = reiter === "meine"
    ? { titel: "Nichts offen.", text: "Sobald ein Kunde von dir schreibt, steht es hier." }
    : reiter === "pool"
      ? { titel: "Nichts frei.", text: istLeitung ? "Anliegen, die noch niemandem zugeteilt sind, landen hier." : "Anliegen deiner Kunden, die noch niemand übernommen hat, landen hier." }
      : { titel: "Noch nichts erledigt.", text: "Erledigte Anliegen der letzten 14 Tage sammeln sich hier." };
  // Gespeichert, und das Anliegen ist danach nicht mehr in dieser Liste (erledigt): die Bestätigung steht oben im
  // Arbeitsplatz — am Rechner über dem nächsten Anliegen, am Handy über der Liste.
  const gutWeg = gemeldet && !sichtbar.some((x) => x.id === gemeldet.id) ? gemeldet : null;
  const gutWegZiel = gutWeg ? liste.find((x) => x.id === gutWeg.id) ?? null : null;
  const gutBox = (spur: boolean) => gutWeg && (
    <GutBox key={`${gutWeg.n}${spur ? "s" : ""}`} g={gutWeg} spur={spur} zu={() => { setGemeldet(null); fokusNach(spur ? "zeile" : "akte"); }}
      tun={gutWegZiel ? <button type="button" className="on-text-knopf r-tickets-gut-tun" onClick={() => zeige(gutWegZiel)}>Ansehen ›</button> : null} />
  );
  // Das gezeigte Anliegen fiel beim Neuladen aus der Liste: der Hinweis steht am Rechner oben im Anliegen, am Handy über der Liste.
  const wegZiel = weg ? liste.find((x) => x.id === weg.id) ?? null : null;
  const wegBox = (spur: boolean) => weg && (
    <WegBox key={`${weg.n}${spur ? "s" : ""}`} text={wegSatz(weg, wegZiel)} spur={spur}
      danach={spur ? (sichtbar.length ? "Das nächste ist markiert." : "") : (a ? "Darunter siehst du jetzt das nächste." : "")}
      tun={wegZiel && katVon(wegZiel) !== reiter ? <button type="button" className="on-text-knopf r-tickets-gut-tun" onClick={() => zeige(wegZiel)}>Ansehen ›</button> : null}
      zu={() => { setWeg(null); fokusNach(spur ? "zeile" : "akte"); }} />
  );
  // Der neue Stand kam nicht an (Takt oder Knopf): wer gerade im Anliegen arbeitet, sieht es dort — nicht nur ganz oben.
  const altStand = geladen && fehler ? (
    <p className="on-hinweis r-tickets-hinweis r-tickets-alt-stand" role="status">
      <i className="on-punkt-farbe warn" aria-hidden="true" />
      <span>Nicht aktuell: Der neue Stand kam nicht an – {satz(fehler)}{stand ? ` Du siehst den Stand von ${uhr(stand)} Uhr.` : ""}</span>
      <button type="button" className="on-text-knopf" aria-disabled={laedtNeu || undefined} onClick={() => void neuLaden("knopf")}>{laedtNeu ? "Lädt …" : "Nochmal laden"}</button>
    </p>
  ) : null;
  // Oben rechts im Kopf: der Stand und „Aktualisieren“ — mit der Rückmeldung direkt daneben (vorher ganz unten, ohne Rückmeldung).
  // Am Rechner in der Augenzeile (der große Titel behält die volle Breite), am Handy als eigene Zeile unter dem Satz.
  const kopfTun = geladen ? (
    <span className="r-tickets-kopf-tun">
      <span className={`r-tickets-stand${aktFehler ? " fehler" : aktGut ? " gut" : ""}`} aria-live="polite">
        {aktFehler ? <><i className="on-punkt-farbe rot" aria-hidden="true" />Nicht geklappt – {aktFehler} Uhr</>
          : aktGut ? <><Zeichen d={HAKEN} groesse={14} strich={2.4} className="r-tickets-haken" />{aktGut}</>
            : stand ? <>Stand {uhr(stand)} Uhr</> : null}
      </span>
      <button type="button" className="on-leise-knopf klein r-tickets-aktualisieren" aria-disabled={laedtNeu || undefined} onClick={() => void neuLaden("knopf")}
        title="Holt sofort den neuen Stand (sonst alle 90 Sekunden von selbst)">
        <Zeichen d={NEU} groesse={14} strich={1.8} />{laedtNeu ? "Lädt …" : "Aktualisieren"}
      </button>
    </span>
  ) : undefined;

  return (
    <div className={`r-tickets${mobilAkte && a ? " r-tickets-mit-akte" : ""}`} data-fiaon="tickets">
      {/* 24.08.2026: Rundgang je Raum (E-063). E-567: EINMAL je Seite — vorher stand er in jeder Karte. */}
      <Rundgang raum="tickets" titel={RUNDGAENGE.tickets.titel} schritte={RUNDGAENGE.tickets.schritte} />
      <Seite className="r-tickets-seite">
        <Seitenkopf auge={handy || !kopfTun ? "Tickets" : <><span className="r-tickets-auge-text">Tickets</span>{kopfTun}</>} titel={titel} tun={handy ? kopfTun : undefined}
          unter="Kunden schreiben über „Hilfe & Anliegen“. Einfaches beantwortet Mara – den Rest du." />

        {!geladen && laedt && (
          <div className="r-tickets-lade" aria-busy="true">
            <span className="on-nur-leser" role="status">Die Anliegen werden geladen …</span>
            <div className="r-tickets-lade-kacheln">{[0, 1, 2, 3].map((i) => <div key={i} className="on-skelett" />)}</div>
            <div className="on-skelett r-tickets-lade-flaeche" />
          </div>
        )}
        {!geladen && !laedt && fehler && (
          <div className="r-tickets-ladefehler" role="alert">
            <i className="on-punkt-farbe rot" aria-hidden="true" />
            <div>
              <b>Die Liste kam nicht an.</b>
              <p>{satz(fehler)}{nochmalUm ? ` Auch der Versuch um ${nochmalUm} Uhr ging nicht.` : ""}</p>
            </div>
            <button type="button" className="on-leise-knopf" aria-disabled={laedtNeu || undefined} onClick={() => void neuLaden("nochmal")}>{laedtNeu ? "Lädt …" : "Nochmal laden"}</button>
          </div>
        )}

        {geladen && (
          <>
            <div className="on-kennzahlen r-tickets-zahlen" role="group" aria-label="Deine Lage">
              {kacheln.map((k, i) => (
                <button key={k.key} type="button" data-kachel={k.key} title={k.hilfe}
                  className={`on-kennzahl r-tickets-kachel${k.dunkel ? " blau r-tickets-kachel-dunkel" : ""}${k.punkt ? " mit-punkt" : ""}`} style={{ ["--i" as any]: i }}
                  onClick={() => (k.ziel ? kachelWaehlen(k.ziel) : zumErstenOffenen())}
                  aria-label={`${k.titel}: ${k.n} – ${k.ziel ? `${REITER_NAME[k.ziel]} öffnen` : k.n ? "zum ersten offenen Anliegen" : "Zugeteilt öffnen"}`}>
                  <span>{k.titel}</span>
                  <b><Zahl n={k.n} /></b>
                  <small>{k.unter}</small>
                  {k.punkt && <i className={`on-punkt-farbe ${k.punkt}`} aria-hidden="true" />}
                </button>
              ))}
            </div>

            {/* Am Rechner steht der Hinweis auf den alten Stand oben im Anliegen (rechts) — hier nur am Handy über der Liste. */}
            {(sprungHinweis || (handy && altStand)) && (
              <div className="r-tickets-hinweise">
                {handy && altStand}
                {sprungHinweis && (
                  <p className="on-hinweis r-tickets-hinweis" role="status">
                    <i className="on-punkt-farbe still" aria-hidden="true" />
                    <span>{sprungHinweis}</span>
                    <button type="button" className="r-tickets-zu" onClick={() => { setSprungHinweis(null); fokusNach("reiter"); }} aria-label="Hinweis schließen" title="Hinweis schließen"><Zeichen d={KREUZ} groesse={14} /></button>
                  </p>
                )}
              </div>
            )}

            <div className="r-tickets-reiterzeile" ref={reiterRef}>
              <div className="on-reiter r-tickets-reiter" role="tablist" aria-label="Listen" onKeyDown={reiterTasten}>
                <button {...reiterKnopf("meine")} onClick={() => setReiter("meine")}>Zugeteilt{meine.length > 0 && <em>{meine.length}</em>}</button>
                <button {...reiterKnopf("pool")} onClick={() => setReiter("pool")} title="Früher „Pool“: Anliegen, die noch niemand übernommen hat">
                  Noch frei{pool.length > 0 && <em>{pool.length}</em>}
                  {pool.length > 0 && <i className="on-punkt-farbe warn r-tickets-reiter-punkt" aria-hidden="true" />}
                </button>
                <button {...reiterKnopf("erledigt")} onClick={() => setReiter("erledigt")}>Erledigt{erledigt.length > 0 && <em>{erledigt.length}</em>}</button>
              </div>
              {/* Die Lage in einem Satz je Punkt — neben den Reitern statt als eigene Zeilen (der Titel sagt es schon groß). */}
              {(aelterAls24h > 0 || offenBeiAnderen > 0) && (
                <div className="r-tickets-lage">
                  {aelterAls24h > 0 && (
                    <button type="button" className="r-tickets-lage-chip" onClick={zumAeltesten}
                      title="Springt zum ältesten Anliegen, das länger als 24 Stunden auf eine Antwort wartet">
                      <i className="on-punkt-farbe rot" aria-hidden="true" />
                      {aelterAls24h} {aelterAls24h === 1 ? "wartet" : "warten"} über 24 Stunden<b>Ältestes zeigen ›</b>
                    </button>
                  )}
                  {offenBeiAnderen > 0 && (
                    <span className="r-tickets-lage-chip still" title="Als Leitung siehst du sie unter „Zugeteilt“ – mit „bei …“ in der Zeile.">
                      <i className="on-punkt-farbe still" aria-hidden="true" />
                      {offenBeiAnderen} offen bei Kollegen
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Nachprüfung 1: kein key={reiter} mehr — der ganze Arbeitsplatz spielte bei jedem Reiterwechsel (auch nach
                „Übernehmen“) seine Eintritts-Bewegung neu ab und wirkte wie neu geladen. Jetzt wechseln nur Liste und Anliegen. */}
            <div role="tabpanel" id="r-tickets-panel" aria-labelledby={`r-tickets-tab-${reiter}`} className="r-tickets-panel">
              {/* r-tickets-voll: mit Anliegen bleibt die Fläche gleich hoch, egal wie lang das gewählte ist — kein Springen beim Wechseln. */}
              <div className={`on-arbeitsplatz r-tickets-flaeche${sichtbar.length ? " r-tickets-voll" : ""}${mobilAkte && a ? " akte-offen" : ""}`} data-r-tickets="arbeitsplatz">
                {/* Am Handy steht rechts nichts (erst ein Tipp öffnet das Anliegen) — dort zeigt der Rundgang auf die Liste. */}
                <section className={`on-arbeitsplatz-liste r-tickets-liste${handy && !(mobilAkte && a) ? ` ${RUNDGANG_ZIEL_KOPF}` : ""}`} aria-label={REITER_NAME[reiter]}>
                  <header className="r-tickets-liste-kopf">
                    <div><h2>{REITER_NAME[reiter]}</h2><p>{listeHinweis}</p></div>
                    <span className="r-tickets-liste-zahl"><Zahl n={sichtbar.length} /></span>
                  </header>
                  {gutBox(true)}
                  {wegBox(true)}
                  {sichtbar.length > 0 ? (
                    <ul className="r-tickets-zeilen" onKeyDown={listeTasten}>
                      {sichtbar.map((x, i) => {
                        const st = standVon(x);
                        const an = x.id === aId;
                        const erledigtX = x.status === "erledigt";
                        // Ein Entwurf zählt nur bei Anliegen, die noch offen sind (bei erledigten wird er nicht mehr gesendet).
                        const entwurf = !erledigtX && (entwuerfe[x.id] ?? "").trim().length > 0;
                        const fx = !erledigtX ? fehlerJe[x.id] : undefined;
                        const vorschlag = x.status === "offen" && !x.antwort && x.mara_stand === "entwurf" && !!x.mara_entwurf;
                        // Erledigtes zeigt, wann es abgeschlossen wurde — alles andere, wann es kam.
                        const zeit = alter(erledigtX ? x.updated_at : x.created_at);
                        return (
                          <li key={x.id} className={an ? "an" : undefined}>
                            <button type="button" id={`r-tickets-z-${x.id}`} className={`r-tickets-zeile${an ? " an" : ""}`} style={{ ["--i" as any]: Math.min(i, 14) }}
                              onClick={() => waehlen(x.id)} aria-current={an ? "true" : undefined} aria-controls="r-tickets-akte">
                              <i className={`on-punkt-farbe ${st.punkt}`} aria-hidden="true" />
                              <span className="r-tickets-zeile-text">
                                <b>{x.betreff}</b>
                                <small>
                                  {x.kunde || x.ref} · {st.wort}{x.betreuer && !x.meins ? ` · bei ${x.betreuer}` : ""}
                                  {/* Am Handy steht die Zeit hier (rechts wäre zu eng); wartet es zu lange, sagt das Wort sie schon. */}
                                  {!alt24(x) && <span className="r-tickets-zeit-handy"> · {zeit}</span>}
                                </small>
                                {(entwurf || vorschlag || fx) && (
                                  <span className="r-tickets-zeile-marken">
                                    {fx && <em className="r-tickets-marke fehler"><i className="on-punkt-farbe rot" aria-hidden="true" />{fx.art === "uebernehmen" ? "Nicht übernommen" : fx.art === "abschluss" ? "Nicht abgeschlossen" : "Nicht gesendet"}</em>}
                                    {entwurf && <em className="r-tickets-marke">Dein Entwurf</em>}
                                    {vorschlag && !entwurf && <em className="r-tickets-marke">Maras Vorschlag da</em>}
                                  </span>
                                )}
                              </span>
                              <span className="r-tickets-zeile-zeit" title={erledigtX ? "abgeschlossen" : "eingegangen"}>{zeit}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <Leer titel={leer.titel} text={leer.text} />
                  )}
                </section>

                <section className="on-arbeitsplatz-akte r-tickets-akte" ref={akteRef} id="r-tickets-akte" aria-label="Gewähltes Anliegen">
                  {/* Am Handy: zurück zur Liste — der Knopf nennt sie (wie „‹ Ergebnis fehlt“ in der Vorlage). */}
                  <button type="button" className="r-tickets-zurueck" onClick={() => setMobilAkte(false)}
                    aria-label={`Zurück zur Liste „${REITER_NAME[reiter]}“`} title={`Zurück zur Liste „${REITER_NAME[reiter]}“`}>
                    <Zeichen d={PFEIL_LINKS} groesse={16} strich={2} />{REITER_NAME[reiter]}
                  </button>
                  {altStand}
                  {wegBox(false)}
                  {gutBox(false)}
                  {a ? (
                    <AnliegenAkte key={a.id} a={a} entwurf={entwuerfe[a.id]} setEntwurf={(t) => setEntwurf(a!.id, t)}
                      busy={busy === a.id} laeuft={busy === a.id ? laeuft : null} fehler={fehlerJe[a.id] ?? null}
                      gut={gemeldet?.id === a.id ? gemeldet : null} onGutZu={() => { setGemeldet(null); fokusNach("akte"); }} fokusFeld={fokusFeld}
                      uebernehmen={uebernehmen} senden={senden} feldAuf={feldAuf} abbrechen={abbrechen} vorschlagNehmen={vorschlagNehmen}
                      entwurfVerwerfen={(id) => { setEntwuerfe((e) => ohne(e, id)); fokusNach("akte"); }} />
                  ) : (
                    <AkteLeer leer={!sichtbar.length} />
                  )}
                </section>
              </div>
            </div>
          </>
        )}

        {geladen && (
          <footer className="r-tickets-fuss">
            {agent ? `Angemeldet als ${agent.name}. ` : ""}
            {istLeitung ? "Als Leitung siehst du alle Anliegen. " : ""}
            Die Liste holt alle 90 Sekunden den neuen Stand – nie, während du tippst. „Aktualisieren“ oben rechts holt ihn sofort.
          </footer>
        )}
      </Seite>

      {/* Die Rückfragen als Fenster (Esc schließt, der Fokus kehrt zurück). Dialog hängt sich selbst an den body — kein
          eigener Behälter mehr (Nachprüfung 1: der doppelte Portal-Behälter blieb leer, der Fokusring war Browser-Blau). */}
      <Dialog offen={frage?.art === "verwerfen"} titel="Antwort verwerfen?" zu={() => setFrage(null)}
        unter={`Dein Text an ${frage?.a.kunde || "den Kunden"} ist dann weg.`}
        fuss={<>
          {/* Der sichere Weg ist der Hauptknopf (er bekommt beim Öffnen den Fokus); „Verwerfen“ ist der leise. */}
          <button type="button" className="on-knopf" onClick={() => setFrage(null)}>Weiterschreiben</button>
          <button type="button" className="on-leise-knopf" onClick={() => { const x = frage?.a; setFrage(null); if (x) feldZu(x.id); }}>Verwerfen</button>
        </>}>
        <p className="r-tickets-dialog-text">„Abbrechen“ schließt das Antwortfeld. Was du geschrieben hast, wird nicht gesendet und nicht gespeichert.</p>
      </Dialog>
      <Dialog offen={frage?.art === "ersetzen"} titel="Deinen Text ersetzen?" zu={() => setFrage(null)}
        unter="Im Feld steht schon dein eigener Text."
        fuss={<>
          <button type="button" className="on-leise-knopf" onClick={() => setFrage(null)}>Meinen Text behalten</button>
          <button type="button" className="on-knopf" onClick={() => { const x = frage?.a; setFrage(null); if (x) feldAuf(x, x.mara_entwurf || ""); }}>Maras Vorschlag nehmen</button>
        </>}>
        <p className="r-tickets-dialog-text">Maras Vorschlag ersetzt, was du geschrieben hast. Du kannst ihn danach noch anpassen, bevor du sendest.</p>
      </Dialog>
    </div>
  );
}

// ── Bausteine dieses Raums ───────────────────────────────────────────────────

function GutBox({ g, zu, tun, spur }: { g: NonNullable<Gemeldet>; zu: () => void; tun?: ReactNode; spur?: boolean }) {
  return (
    <p className={`on-gut r-tickets-gut${spur ? " r-tickets-gut-spur" : ""}`} role="status" tabIndex={-1}>
      <Zeichen d={HAKEN} groesse={16} strich={2.4} className="r-tickets-haken" />
      <span>{g.text}</span>
      {tun}
      <button type="button" className="r-tickets-zu" onClick={zu} aria-label="Bestätigung schließen" title="Bestätigung schließen"><Zeichen d={KREUZ} groesse={14} /></button>
    </p>
  );
}

/** Das gezeigte Anliegen ist beim Neuladen aus der Liste gefallen — sagt, was passiert ist, statt still ein anderes zu zeigen. */
function WegBox({ text, danach, tun, zu, spur }: { text: string; danach: string; tun?: ReactNode; zu: () => void; spur?: boolean }) {
  return (
    <p className={`on-hinweis r-tickets-weg${spur ? " r-tickets-weg-spur" : ""}`} role="status" tabIndex={-1}>
      <i className="on-punkt-farbe still" aria-hidden="true" />
      <span>{text}{danach ? ` ${danach}` : ""}</span>
      {tun}
      <button type="button" className="r-tickets-zu" onClick={zu} aria-label="Hinweis schließen" title="Hinweis schließen"><Zeichen d={KREUZ} groesse={14} /></button>
    </p>
  );
}

/** Rechts, solange nichts gewählt ist (leere Liste): was hier erscheinen wird und wie man ein Anliegen abarbeitet. */
function AkteLeer({ leer }: { leer: boolean }) {
  return (
    <div className={`r-tickets-akte-leer ${RUNDGANG_ZIEL_KOPF}`} data-r-tickets="akte-leer">
      <span className="r-tickets-akte-leer-zeichen" aria-hidden="true"><Zeichen d={POST} groesse={20} /></span>
      <b>{leer ? "Hier öffnet sich das Anliegen." : "Wähle links ein Anliegen."}</b>
      <p>{leer ? "Sobald eines in dieser Liste steht, siehst du hier, was der Kunde schreibt – und jede Antwort mit Zeitpunkt." : "Dann steht hier alles dazu – mit allen Knöpfen."}</p>
      <ol className="r-tickets-schritte">
        <li><span>1</span>Links ein Anliegen wählen.</li>
        <li><span>2</span>„Antworten“ öffnet das Feld. Deine Antwort steht danach beim Kunden und im Verlauf seiner Akte.</li>
        <li><span>3</span>„Erledigt“ schließt das Anliegen ab. Es steht dann 14 Tage unter „Erledigt“.</li>
      </ol>
    </div>
  );
}

/** Der Text des Kunden. Sehr lange Texte stehen erst gekürzt (gut 10 Zeilen) — sonst lägen Maras Vorschlag und das Feld
 *  weit unten (Nachprüfung 1). „Ganzen Text lesen“ zeigt alles; nichts geht verloren. */
function KundenText({ text }: { text: string }) {
  const id = useId();
  const ref = useRef<HTMLParagraphElement>(null);
  const [auf, setAuf] = useState(false);
  const [lang, setLang] = useState(false);
  useLayoutEffect(() => {
    const p = ref.current;
    if (!p || auf) return;
    const messen = () => setLang(p.scrollHeight > p.clientHeight + 4);
    messen();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(messen);
    ro.observe(p);
    return () => ro.disconnect();
  }, [text, auf]);
  const umschalten = () => {
    const zu = auf;
    setAuf(!auf);
    // Wieder gekürzt: der Anfang des Texts bleibt im Bild (sonst stünde man mitten in dem, was danach kommt).
    if (zu) window.requestAnimationFrame(() => ref.current?.closest<HTMLElement>(".r-tickets-block")?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }));
  };
  return (
    <>
      <p ref={ref} id={id} className={`r-tickets-kundentext${auf ? "" : " zu"}${lang && !auf ? " lang" : ""}`}>{text}</p>
      {(lang || auf) && (
        <button type="button" className="on-text-knopf r-tickets-mehr" aria-expanded={auf} aria-controls={id} onClick={umschalten}>
          {auf ? "Kürzer zeigen" : "Ganzen Text lesen"}
        </button>
      )}
    </>
  );
}

function AnliegenAkte({ a, entwurf, setEntwurf, busy, laeuft, fehler, gut, onGutZu, fokusFeld, uebernehmen, senden, feldAuf, abbrechen, vorschlagNehmen, entwurfVerwerfen }: {
  a: Anliegen; entwurf: string | undefined; setEntwurf: (text: string) => void; busy: boolean; laeuft: Laeuft | null; fehler: Fehler | null;
  gut: Gemeldet; onGutZu: () => void; fokusFeld: React.MutableRefObject<number | null>;
  uebernehmen: (a: Anliegen) => Promise<void>; senden: (a: Anliegen, erledigen: boolean, text?: string) => Promise<void>;
  feldAuf: (a: Anliegen, text: string) => void; abbrechen: (a: Anliegen) => void; vorschlagNehmen: (a: Anliegen) => void;
  entwurfVerwerfen: (id: number) => void;
}) {
  const st = standVon(a);
  const name = a.kunde || a.ref;
  const istErledigt = a.status === "erledigt";
  const frei = a.agent_id == null && !istErledigt;
  // Nachprüfung 1: Das Feld steht nur bei Anliegen, die noch nicht erledigt sind. Ein Entwurf zu einem Anliegen, das
  // inzwischen (von jemand anderem) erledigt wurde, öffnet es nicht mehr — Senden hätte dessen Antwort überschrieben.
  const feldOffen = entwurf !== undefined && !istErledigt;
  const liegenGeblieben = istErledigt && (entwurf ?? "").trim().length > 0;
  const maraSatz = a.status === "offen" && !a.antwort ? maraStandSatz(a.mara_stand, a.mara_grund) : null;
  const vorschlag = a.status === "offen" && !a.antwort && a.mara_stand === "entwurf" && a.mara_entwurf ? a.mara_entwurf : null;
  const tipp = istErledigt ? "Abgeschlossen – hier ist nichts mehr zu tun. Erledigte Anliegen stehen 14 Tage in dieser Liste."
    : feldOffen ? "Jede Antwort wird vor dem Senden geprüft. Passt etwas nicht, steht direkt unter dem Feld, was du umschreiben sollst."
      : frei ? "Noch frei: Niemand kümmert sich bisher darum. „Übernehmen“ legt das Anliegen zu dir – danach kannst du antworten."
        : a.antwort ? "„Erledigt“ schließt das Anliegen ab – die Antwort steht schon beim Kunden. „Erneut antworten“ ersetzt die Antwort, die der Kunde sieht."
          : vorschlag ? "Mara hat schon eine Antwort vorgeschlagen (weiter unten). „Vorschlag übernehmen“ holt sie in dein Antwortfeld – prüfen, anpassen, senden."
            : "Kurz und konkret antworten, in Sie-Form. Die Antwort steht danach beim Kunden und im Verlauf seiner Akte.";
  // Beim Senden bleiben die Knöpfe fokussierbar (aria-disabled) — die Sperre selbst steckt in senden/uebernehmen/feldAuf.
  const aus = busy || undefined;
  // Ein Klick zu Maras Vorschlag: bei langen Kundentexten liegt er sonst unter dem Bild (Nachprüfung 1).
  const vorschlagRef = useRef<HTMLElement>(null);
  const zumVorschlag = () => {
    const el = vorschlagRef.current;
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" });
    window.setTimeout(() => (el.querySelector<HTMLElement>("[data-ti-vorschlag]") ?? el).focus({ preventScroll: true }), ohneBewegung() ? 0 : 320);
  };
  return (
    <div className="r-tickets-akte-innen" data-r-tickets="akte">
      {gut && <GutBox key={gut.n} g={gut} zu={onGutZu} />}
      <header className={`${RUNDGANG_ZIEL_KOPF} r-tickets-akte-kopf`}>
        <span className="on-auge">{st.auge}</span>
        <h2 className="r-tickets-titel">{a.betreff}</h2>
        <div className="r-tickets-chips">
          {/* Das Wort für den Stand steht in der Augenzeile — hier nur die Zeit dazu, mit dem Punkt (nie nur Farbe). */}
          <span className="on-marke-chip"><i className={`on-punkt-farbe ${st.punkt}`} aria-hidden="true" />{zeitSatz(a)}</span>
          <span className="r-tickets-chip-leise" title="Ref = Referenznummer des Kunden – damit findest du ihn überall im Office">{a.kunde ? a.kunde : "ohne Namen"} · Ref {a.ref}</span>
          {a.betreuer && !a.meins && <span className="r-tickets-chip-leise">bei {a.betreuer}</span>}
          <span className="r-tickets-chip-leise">Eingang {wann(a.created_at)}</span>
        </div>
      </header>

      <div className="r-tickets-knoepfe">
        {!istErledigt && !feldOffen && (frei ? (
          // Wie bisher: im Pool („Noch frei“) gibt es nur „Übernehmen“ — danach „Antworten“.
          <button type="button" className="on-knopf" aria-disabled={aus} data-laeuft={laeuft === "uebernehmen" || undefined} onClick={() => void uebernehmen(a)}
            title="Legt das Anliegen zu dir – danach kannst du antworten">{laeuft === "uebernehmen" ? "Übernimmt …" : "Übernehmen"}</button>
        ) : a.antwort ? (
          <>
            <button type="button" className="on-knopf" aria-disabled={aus} data-laeuft={laeuft === "abschluss" || undefined} onClick={() => void senden(a, true, a.antwort || "")}
              title="Schließt das Anliegen ab – der Kunde bekommt keine neue Nachricht">{laeuft === "abschluss" ? "Schließt ab …" : "Erledigt"}</button>
            <button type="button" className="on-leise-knopf" aria-disabled={aus} onClick={() => feldAuf(a, "")}
              title="Öffnet das Feld – deine neue Antwort ersetzt die, die der Kunde sieht">Erneut antworten</button>
          </>
        ) : (
          <button type="button" className="on-knopf" aria-disabled={aus} onClick={() => feldAuf(a, "")} title="Öffnet das Antwortfeld">Antworten</button>
        ))}
        {a.telefon && (
          <button type="button" className="on-leise-knopf r-tickets-tel" onClick={() => anrufen(a.telefon, a.kunde || a.ref)}
            aria-label={`${name} anrufen: ${a.telefon}`} title={`${name} anrufen – das Telefon öffnet sich mit der Nummer`}>
            <Zeichen d={TELEFON} groesse={15} />Anrufen<small>{a.telefon}</small>
          </button>
        )}
        <Link href={`/agent/kunden?ref=${encodeURIComponent(a.ref)}`} className="on-leise-knopf r-tickets-akte-link" title={`Akte von ${name} öffnen`}>
          <Zeichen d={AKTE} groesse={15} />Akte öffnen
        </Link>
      </div>
      {fehler?.wo === "knopf" && <p className="on-fehlertext r-tickets-fehler" id="r-tickets-knopf-fehler" role="alert" tabIndex={-1} aria-busy={busy || undefined}>{fehler.text}</p>}
      <p className="r-tickets-tipp"><i className="on-punkt-farbe still" aria-hidden="true" />{tipp}</p>
      {vorschlag && !feldOffen && (
        <button type="button" className="on-text-knopf r-tickets-zum-vorschlag" onClick={zumVorschlag} title="Springt zu Maras Vorschlag weiter unten">Zu Maras Vorschlag ↓</button>
      )}
      {liegenGeblieben && (
        <p className="on-hinweis r-tickets-hinweis r-tickets-verwaist" role="status">
          <i className="on-punkt-farbe warn" aria-hidden="true" />
          <span>Dein Entwurf wurde nicht gesendet – das Anliegen ist inzwischen erledigt.</span>
          <button type="button" className="on-text-knopf" onClick={() => entwurfVerwerfen(a.id)}>Entwurf verwerfen</button>
        </p>
      )}

      <section className="r-tickets-block kunde">
        <h3>Das schreibt {a.kunde || "der Kunde"}</h3>
        {String(a.text ?? "").trim() ? <KundenText text={a.text} /> : <p className="r-tickets-block-leer">Kein Text – nur der Betreff oben.</p>}
      </section>
      {a.antwort && (
        <section className="r-tickets-block antwort">
          <h3><span>{a.beantwortet_durch === "mara" ? "Antwort von Mara" : "Antwort"}</span>{a.beantwortet_am && <time>{wann(a.beantwortet_am)}</time>}</h3>
          <p>{a.antwort}</p>
        </section>
      )}
      {maraSatz && (
        <p className={`r-tickets-mara${a.mara_stand === "mensch" ? " mensch" : ""}`} data-ti-mara title={a.mara_grund || undefined}>
          <i className={`on-punkt-farbe ${a.mara_stand === "mensch" ? "warn" : "blau"}`} aria-hidden="true" />
          <span>{maraStandSatz(a.mara_stand, a.mara_stand === "mensch" || a.mara_stand === "entwurf" ? a.mara_grund : null)}</span>
        </p>
      )}
      {vorschlag && (
        <section className="r-tickets-block vorschlag" ref={vorschlagRef} tabIndex={-1}>
          <h3><span>Maras Vorschlag</span><span className="r-tickets-block-leise">noch nicht gesendet</span></h3>
          <p>{vorschlag}</p>
          {a.agent_id != null && (
            <div className="r-tickets-block-tun">
              <button type="button" className="on-leise-knopf klein" data-ti-vorschlag aria-disabled={aus} onClick={() => vorschlagNehmen(a)}>Vorschlag übernehmen</button>
              <small>Holt den Text in dein Antwortfeld – prüfen, anpassen, senden.</small>
            </div>
          )}
        </section>
      )}
      {feldOffen && (
        <AntwortFeld a={a} text={entwurf ?? ""} setText={setEntwurf} busy={busy} laeuft={laeuft} fehler={fehler?.wo === "feld" ? fehler.text : null}
          frei={frei} fokusFeld={fokusFeld} senden={senden} abbrechen={abbrechen} />
      )}
    </div>
  );
}

function AntwortFeld({ a, text, setText, busy, laeuft, fehler, frei, fokusFeld, senden, abbrechen }: {
  a: Anliegen; text: string; setText: (text: string) => void; busy: boolean; laeuft: Laeuft | null; fehler: string | null; frei: boolean;
  fokusFeld: React.MutableRefObject<number | null>; senden: (a: Anliegen, erledigen: boolean, text?: string) => Promise<void>; abbrechen: (a: Anliegen) => void;
}) {
  const formRef = useRef<HTMLDivElement>(null);
  const feldRef = useRef<HTMLTextAreaElement>(null);
  // Frisch geöffnet (oder Maras Vorschlag eingesetzt): Fokus ins Feld, Schreibmarke ans Ende, das ganze Feld ins Bild.
  useEffect(() => {
    if (fokusFeld.current !== a.id) return;
    fokusFeld.current = null;
    window.requestAnimationFrame(() => {
      const f = feldRef.current;
      if (f) { f.focus({ preventScroll: true }); f.setSelectionRange(f.value.length, f.value.length); }
      formRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
    });
  });
  const n = text.length;
  const zuKurz = text.trim().length < 2;
  const name = a.kunde || "den Kunden";
  // Nicht klickbar (zu kurz oder es läuft schon etwas), aber fokussierbar — die Sperre steckt in senden().
  const sendenAus = busy || zuKurz || undefined;
  return (
    <div className="r-tickets-form" ref={formRef} id="r-tickets-form" aria-busy={busy || undefined}>
      <label className="r-tickets-form-titel" htmlFor="r-tickets-antwort">Deine Antwort an {name} <em>(Sie‑Form)</em></label>
      {/* Keine harte Grenze im Feld (wie bisher) — der Zähler zeigt sie, und darüber steht direkt der Hinweis zum Kürzen. */}
      <textarea id="r-tickets-antwort" ref={feldRef} className="on-eingabe" value={text} onChange={(e) => setText(e.target.value)} readOnly={busy}
        placeholder={`Antwort an ${name} – kurz, konkret, in Sie-Form.`}
        aria-invalid={fehler ? true : undefined} aria-describedby={`r-tickets-antwort-hinweis${fehler ? " r-tickets-antwort-fehler" : ""}`} />
      <div className="r-tickets-form-zeile">
        <small id="r-tickets-antwort-hinweis">
          {frei ? "Noch frei: Mit deiner Antwort übernimmst du das Anliegen. " : ""}
          {zuKurz ? "Ab 2 Zeichen kannst du senden." : "Steht danach beim Kunden unter „Hilfe & Anliegen“ und in seiner Akte."}
        </small>
        <small className={`r-tickets-zaehler${n > GRENZE ? " zuviel" : n > GRENZE - 300 ? " knapp" : ""}`} aria-label={`${n} von ${GRENZE} Zeichen`}>
          {n.toLocaleString("de-DE")} / {GRENZE.toLocaleString("de-DE")}
        </small>
      </div>
      {n > GRENZE && <p className="on-fehlertext" role="status">Mehr als {GRENZE.toLocaleString("de-DE")} Zeichen – der Kunde sieht nur die ersten {GRENZE.toLocaleString("de-DE")}. Bitte kürzen.</p>}
      {fehler && <p className="on-fehlertext r-tickets-fehler" id="r-tickets-antwort-fehler" role="alert">{fehler}</p>}
      <div className="r-tickets-form-reihe">
        <button type="button" className="on-knopf" aria-disabled={sendenAus} data-laeuft={laeuft === "senden" || undefined} onClick={() => void senden(a, true)}
          title="Schickt die Antwort an den Kunden und schließt das Anliegen ab">{laeuft === "senden" ? "Sendet …" : "Antworten & erledigen"}</button>
        <button type="button" className="on-leise-knopf" aria-disabled={sendenAus} data-laeuft={laeuft === "offen" || undefined} onClick={() => void senden(a, false)}
          title="Schickt die Antwort an den Kunden – das Anliegen bleibt offen">{laeuft === "offen" ? "Sendet …" : "Antworten, offen lassen"}</button>
        <button type="button" className="on-text-knopf r-tickets-abbrechen" aria-disabled={busy || undefined} onClick={() => abbrechen(a)}>Abbrechen</button>
      </div>
      <p className="r-tickets-form-leise">„Antworten &amp; erledigen“ schließt das Anliegen gleich ab. „Antworten, offen lassen“ schickt die Antwort auch an den Kunden, hält das Anliegen aber offen – etwa, wenn du noch auf eine Rückmeldung wartest.</p>
    </div>
  );
}
