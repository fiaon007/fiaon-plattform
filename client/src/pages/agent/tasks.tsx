// ═══════════════════════════════════════════════════════════════════════════
// /agent/aufgaben — Raum „Tasks“ (23.08.2026, Plan §4/§11)
//
// Ersetzt aufgaben.tsx + auftraege-liste.tsx. Vier Reiter:
//   Zu tun    Aufgaben der Verwaltung mit Frist – nur ich hake sie ab.
//   Aufträge  Übergaben aus der TODO-Liste des Betreibers (E-028) und Maras
//             Aufträge: NUR Offenes, als Liste Kunde · Art · Eingang · Status.
//   Hinweise  Notizen, die für mich freigegeben sind – nichts zu tun.
//   Erledigt  Abgehaktes – Aufgaben UND Aufträge (E-IT-F), mit „Wieder öffnen".
// Endpunkte: GET /agent/vermerke, GET /agent/vermerke/zahlen,
//   POST /agent/vermerke/:id/status { status }, GET /agent/auftraege,
//   GET /agent/auftraege/:id, POST /agent/auftraege/:id/{erledigt|frage|
//   kommentar|zurueck|gelesen|wieder-oeffnen}.
//
// ── E-IT-F (08.10.2026), Punkte (6) bis (9) aus dem IT-Feedback ────────────
//   · Spalten Kunde · Art · Eingang · Status; der Kunde steht immer da.
//   · Dringend zuerst, darin nach Eingang — die ältesten zuerst, umschaltbar.
//     Die Reihenfolge kommt aus shared/fiaon-auftrag-arten.ts — dieselbe wie
//     der „nächste Auftrag" des Servers und die Akte-Leiste.
//   · „Erledigt" mit EINEM Klick; danach ist die Zeile sofort weg und der
//     nächste wirklich offene Auftrag ist gewählt.
//   · Die Liste lädt bei Rückkehr in den Tab, beim Zurück aus der Akte und
//     jede Minute neu — nie, während ein Formular offen ist.
//   · „Akte" führt per App-Navigation in die Akte (das Telefon bleibt verbunden,
//     E-169), mit der Leiste dieses Auftrags (AuftragLeiste.tsx).
//
// ── E-567 (09.12.2026): im neuen Office-Stil ───────────────────────────────
// Justin: „Mischung aus B und C … nichts Blaues … jeder Knopf, jedes Eingabefeld … achte auf Scrollfehler“.
// VORHER: dunkle Glasfläche, Aufträge als Akkordeon. „Erledigt“ weit unten bestätigte oben über der Liste (nicht im
//   Bild), ein Haken-Fehler blieb stumm, „Zurückgeben“ ging ohne ein Wort, getippter Text ging beim Wechsel verloren.
// NACHHER: oben ein Satz und Kacheln mit je einer dünnen Zahl (C); darunter die Reiter und der Arbeitsplatz (B):
//   links die Liste, rechts die Akte des gewählten Eintrags mit ALLEN Knöpfen; am Handy Liste → Akte mit „Liste“.
//   Jede Rückmeldung steht im Bild (useMeldung) UND an der Stelle der Arbeit (oben in der Akte; am Handy in der
//   Liste dort, wo die erledigte Zeile stand). Ein Entwurf bleibt je Auftrag stehen.
//   Logik unverändert: dieselben Aufrufe (Pfad, Methode, Körper), Prüfungen, Takt, Echo-Sperre, Stand-Zähler,
//   Adresse ?reiter=/?auftrag=, Reihenfolge-Merker. Neu nur in der Anzeige: die Zahlen der Aufträge kommen aus der
//   Liste selbst (eine Quelle), „Kunde öffnen“ und Links ins Office gehen per App-Navigation (das Telefon bleibt).
// Nachprüfung 1 (10.12.2026, drei Prüfer): „Erledigt“ wirkt auch nach „Abbrechen“ (Pflicht-Signal zählt), alte Fehler
//   bleiben nicht an fremden Feldern stehen, ein gescheiterter Haken bleibt gewählt und nennt die Aufgabe, die grüne
//   Zeile steht am Platz der erledigten Zeile (am Handy springt nichts), der Titel steht wieder in der Liste,
//   Entwürfe überleben den Reiterwechsel, das Pflicht-Feld steht im Bild, Zeilen gehen mit Bewegung.
// ═══════════════════════════════════════════════════════════════════════════
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  auftraegeSortieren, auftragStatus, eingangText, naechsterAuftrag, vorTagen, berlinTagZeit, type AuftragRichtung,
} from "@shared/fiaon-auftrag-arten";
import { AgentShell, api } from "./shared";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Karte, Leer, Zahl, zeigeFehler, istHandy, ohneBewegung } from "./office-neu/bausteine";
import { PostmeisterMail } from "@/components/agent/PostmeisterMail";
import "@/styles/office-raum-tasks.css";

interface Vermerk {
  id: number; art: "notiz" | "aufgabe"; ref: string | null; kunde: string | null; text: string;
  faelligAm: string | null; ueberfaellig: boolean; heuteFaellig: boolean; dringend: boolean;
  status: "offen" | "erledigt"; erledigtAm: string | null; erledigtVon: string | null; autorName: string; createdAt: string; meins: boolean;
}
interface Beitrag { id: number; autorArt: "betreiber" | "agent" | "system"; autorName: string; art: "kommentar" | "frage" | "antwort" | "ergebnis" | "status"; text: string; am: string }
export interface Auftrag {
  id: number; titel: string; text: string | null; textGekuerzt?: boolean; bereich: string; prioritaet: number; dringend?: boolean; faelligAm: string | null; link: string | null;
  strecke?: string[];
  status: "offen" | "in_arbeit" | "wartet" | "erledigt"; frageOffen: boolean; ergebnis: string | null; erledigtAm: string | null; delegiertAm: string | null;
  zeitleiste: Beitrag[]; zeitleisteGekuerzt?: boolean; beitraege?: number;
  // E-029 (24.08.2026): der Austausch geht in beide Richtungen.
  frageAnAgent: boolean; neuFuerAgent: number; ergebnisPflicht: boolean; erledigtVon: string | null;
  /** E-397: Schnell-Gründe statt Pflichtsatz (shared schnellGruende je Art). */
  schnellGruende?: string[];
  /** Der Kunde hinter der Aufgabe (05.09.2026; E-IT-F: aus person_id, nie leer in kundeAnzeige). */
  ref?: string | null; kunde?: string | null; kundeTelefon?: string | null; personId?: number | null; kundeAnzeige?: string;
  // E-IT-F (08.10.2026)
  art?: string; artLabel?: string; herkunft?: string; nurHand?: boolean; zustand?: boolean;
  eingangAm?: string | null; createdAt?: string | null; neuSeit?: string | null; ungelesen?: boolean;
  erledigtArt?: string | null; erledigtEreignis?: string | null;
  wiederOffenAm?: string | null; wiederOffenGrund?: string | null; wiederOffenZahl?: number;
  weitereZumKunden?: number;
}
interface Lage { offen: number; wartet: number; neu: number; frageAnMich: number }
type Reiter = "offen" | "auftraege" | "hinweise" | "erledigt";
type Modus = null | "frage" | "ergebnis" | "zurueck" | "kommentar" | "antwort";
type FormArt = Exclude<Modus, null>;
/** E-567: was in einem Auftrag getippt ist — je Formular ein eigener Text (eine Notiz wandert nie ins Ergebnis-Feld). */
type Entwurf = { modus: Modus; texte: Partial<Record<FormArt, string>> };
/**
 * E-567: eine Rückmeldung an der Stelle der Arbeit (zusätzlich zur Meldung, die immer im Bild steht).
 * index = Platz der Zeile, die gerade verschwunden ist (dort steht die grüne Zeile); vermerkId = Aufgabe, die gewählt bleibt.
 */
type Rueck = { text: string; art: "gut" | "info"; n: number; auftragId?: number; vermerkId?: number; index?: number } | null;
type RueckExtra = { auftragId?: number; vermerkId?: number; index?: number };

const tag = (iso: string | null) => iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" }) : "";
const zeit = (v: string | null) => v ? new Date(v).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
const rang = (v: Vermerk) => v.status === "erledigt" ? 9 : v.ueberfaellig ? 0 : v.heuteFaellig ? 1 : v.dringend ? 2 : !v.faelligAm ? 4 : 3;
const REITER: Reiter[] = ["offen", "auftraege", "hinweise", "erledigt"];
const RICHTUNG_SCHLUESSEL = "fiaon-auftraege-richtung";
const TAKT_MS = 60_000;
const REITER_NAME: Record<Reiter, string> = { offen: "Zu tun", auftraege: "Aufträge", hinweise: "Hinweise", erledigt: "Erledigt" };
const NETZ_FEHLER = "Keine Verbindung zum Server – bitte noch einmal.";
const LINK_FEHLT = "Den Auftrag aus dem Link gibt es hier nicht (mehr) – er ist erledigt oder liegt bei jemand anderem.";
const NICHT_MEHR_OFFEN = "Dieser Auftrag ist nicht mehr offen – vielleicht hat ihn das System erledigt. Den Grund siehst du unter „Erledigt“.";
const FORM_TITEL: Record<FormArt, string> = {
  ergebnis: "Erledigt melden", frage: "Rückfrage an Justin", antwort: "Justin antworten", kommentar: "Notiz schreiben", zurueck: "An Justin zurückgeben",
};

// Eigene Meldungen an Popup und Zähler — und der Zeitpunkt, damit die eigene Liste
// ihr eigenes Echo nicht noch einmal lädt.
let zuletztGemeldet = 0;
const geaendert = () => { zuletztGemeldet = Date.now(); window.dispatchEvent(new Event("agent-aufgaben-geaendert")); };

function reiterAusUrl(): Reiter {
  try {
    const r = new URLSearchParams(window.location.search).get("reiter");
    return (REITER as string[]).includes(String(r)) ? (r as Reiter) : new URLSearchParams(window.location.search).get("auftrag") ? "auftraege" : "offen";
  } catch { return "offen"; }
}
function richtungLesen(): AuftragRichtung {
  try { return window.localStorage.getItem(RICHTUNG_SCHLUESSEL) === "neu" ? "neu" : "alt"; } catch { return "alt"; }
}

/** Wohin „Akte" führt — in die eigene Akte, mit dem Auftrag für die Leiste. */
export function akteZiel(a: Pick<Auftrag, "id" | "personId" | "ref">): string | null {
  if (a.personId) return `/agent/kunden?person=${a.personId}&auftrag=${a.id}`;
  if (a.ref) return `/agent/kunden?ref=${encodeURIComponent(a.ref)}&auftrag=${a.id}`;
  return null;
}

/** api() wirft bei einem Netzfehler — dann eine Antwort wie vom Server, mit einem Satz, den man versteht (E-567). */
async function sicher(p: Promise<any>): Promise<any> {
  try { return await p; } catch { return { status: 0, ok: false, json: { error: NETZ_FEHLER } }; }
}
const kurz = (t: string | null | undefined, n = 72) => { const s = String(t ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? `${s.slice(0, n - 1)}…` : s; };
const uhr = (d: Date) => d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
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
/** Kurzname für Meldungen: ohne Kunden der Titel allein, sonst Kunde · Art. */
const meldeName = (a: Auftrag) => { const k = kundeVon(a); return k ? `${kurz(k, 50)} · ${a.artLabel || a.titel}` : kurz(nameVon(a), 70); };
/** Art und Herkunft ohne Doppel („FIAON Global · FIAON Global“). */
const artMitHerkunft = (a: Auftrag) => { const art = a.artLabel || a.titel; return a.herkunft && a.herkunft !== art ? `${art} · ${a.herkunft}` : art; };
const wartetAufJustin = (a: Pick<Auftrag, "status" | "frageOffen">) => a.status === "wartet" || a.frageOffen;
/**
 * Der Kundenname eines Auftrags — oder null, wenn es keinen gibt (der Server schreibt dann „ohne Kundenbezug“).
 * Nachprüfung 1: Liest der Server den Namen aus dem Titel („FIAON Global: …“), ist er die Art, kein Kunde — dann null.
 */
const keinKunde = (a: Auftrag, k: string | null | undefined) => !k || k === "ohne Kundenbezug" || k === a.artLabel || k === a.herkunft;
const kundeVon = (a: Auftrag): string | null => (!keinKunde(a, a.kundeAnzeige) ? a.kundeAnzeige! : !keinKunde(a, a.kunde) ? a.kunde! : null);
/** Der Titel ohne das, was schon davor steht („FIAON Global: Erstgespräch …“ → „Erstgespräch …“). */
function ohneVorsatz(titel: string, vorn: string | null | undefined): string {
  if (!vorn) return titel;
  const sicherVorn = vorn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = new RegExp(`^${sicherVorn}\\s*[:–—-]\\s*`).exec(titel);
  return m ? titel.slice(m[0].length).trim() || titel : titel;
}
/** Was fett in der Zeile steht: der Kunde — ohne Kunden der Titel (sonst stünde dort nur „ohne Kundenbezug“ oder die Art). */
const nameVon = (a: Auftrag) => kundeVon(a) || ohneVorsatz(a.titel, a.kundeAnzeige && a.kundeAnzeige !== "ohne Kundenbezug" ? a.kundeAnzeige : a.artLabel);
/** Sagt der Titel mehr als Kunde und Art, steht er als eigene Zeile — sonst sehen zwei Aufträge gleich aus. */
function titelZeileVon(a: Auftrag): string | null {
  const k = kundeVon(a);
  if (!k) return null; // ohne Kunden ist der Titel schon der fette Name
  // Der Kunde steht schon fett darüber — vorn („Kunde: …“) und hinten („… — Kunde“) fällt er im Titel weg.
  const sicherK = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const titel = ohneVorsatz(a.titel, k).replace(new RegExp(`\\s*[:–—-]\\s*${sicherK}$`), "").trim() || a.titel;
  const norm = (s: string) => s.toLowerCase().split(k.toLowerCase()).join(" ").replace(/[^a-z0-9äöüß]+/g, " ").trim();
  const rest = norm(titel);
  return rest.length < 4 || rest === norm(a.artLabel || "") ? null : titel;
}
/**
 * Ein Farbcode für den ganzen Raum (Nachprüfung 1): rot = echte Frist / überfällig, orange = du musst antworten
 * (Justin fragt dich), graphit = neu / in Arbeit / wieder offen / heute, grau = offen / wartet.
 */
const tonPunkt = (ton: string) => (ton === "frage" ? "warn" : ton === "neu" || ton === "arbeit" || ton === "wieder" ? "blau" : "still");
function auftragPunkt(a: Auftrag): string { return a.dringend ? "rot" : tonPunkt(auftragStatus(a).ton); }
/** Punkt nur für den Status (in der Akte; „dringend“ steht dort als eigener Chip). */
function statusPunkt(a: Auftrag): string { return tonPunkt(auftragStatus(a).ton); }
const fristText = (v: Vermerk) => v.faelligAm ? (v.ueberfaellig ? `überfällig seit ${tag(v.faelligAm)}` : v.heuteFaellig ? "heute fällig" : `bis ${tag(v.faelligAm)}`) : "ohne Frist";
/** Aufgaben aus dem Postfach tragen die Marke [Mail #123] — ALLE Marken, neueste zuerst (wie /agent/aufgaben-alt). */
const mailIdsAus = (text: string): number[] =>
  Array.from(new Set(Array.from(String(text || "").matchAll(/\[Mail #(\d+)\]/g)).map((m) => Number(m[1])))).sort((a, b) => b - a);
const fristPunkt = (v: Vermerk) => v.ueberfaellig || v.dringend ? "rot" : v.heuteFaellig ? "blau" : "still";

// ── Zeichen: selbst gezeichnet, 1,5-px-Strich, currentColor (AGENTS.md: keine Icon-Bibliotheken) ──
function Zeichen({ d, groesse = 16, strich = 1.5, className }: { d: ReactNode; groesse?: number; strich?: number; className?: string }) {
  return <svg className={className} width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strich} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
}
const HAKEN = <path d="M5 12.5l4.2 4.2L19 7" />;
const PFEIL_LINKS = <path d="M15 18l-6-6 6-6" />;
const PFEIL_UNTEN = <path d="M6 9l6 6 6-6" />;
const KREUZ = <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />;
const EXTERN = <><path d="M14 4.5h5.5V10" /><path d="M19.5 4.5L11 13" /><path d="M18 14v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1H10" /></>;
const DOKUMENT = <><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z" /><path d="M14 3.5V8h4" /><path d="M9.5 12.5h5M9.5 16h5" /></>;
const TELEFON = <path d="M5.5 4.5h3l1.5 4-2 1.2a11 11 0 0 0 6.3 6.3l1.2-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 4 6.1a1.5 1.5 0 0 1 1.5-1.6z" />;
const LISTE = <><path d="M9 6.5h10.5M9 12h10.5M9 17.5h10.5" /><path d="M4.75 6.5h.01M4.75 12h.01M4.75 17.5h.01" /></>;
const LUPE = <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></>;

export default function AgentTasksPage() { return <AgentShell><TasksInnen /></AgentShell>; }

// ── Die Aufträge: laden, neu laden, entfernen — ein Zustand für zwei Reiter ──
function useAuftraege() {
  const [offen, setOffen] = useState<Auftrag[] | null>(null);
  const [erledigt, setErledigt] = useState<Auftrag[]>([]);
  const [fehler, setFehler] = useState<string | null>(null);
  const [erledigtTage, setErledigtTage] = useState(30);
  /** true, solange ein Formular offen ist oder ein Klick läuft — dann lädt der Takt nicht neu. */
  const sperre = useRef(false);
  const laeuft = useRef(false);
  /**
   * Zählt lokale Änderungen (erledigt, entfernt, wieder offen). Eine Antwort, die VOR einer solchen Änderung
   * angefragt wurde, kennt sie nicht — sie würde die eben erledigte Zeile zurückholen (Gegenprüfung 08.10., Fund 14).
   */
  const stand = useRef(0);
  const laden = useCallback(async (leise = false) => {
    if (laeuft.current) return;
    if (leise && (sperre.current || document.hidden)) return;
    laeuft.current = true;
    const beimStart = stand.current;
    try {
      const r = await sicher(api("/agent/auftraege"));
      if (r.ok && beimStart !== stand.current) return;
      if (r.ok) {
        setOffen(r.json.auftraege || []); setErledigt(r.json.erledigt || []);
        setErledigtTage(Number(r.json.erledigtTage || 30)); setFehler(null);
      } else if (!leise) setFehler(r.json?.error || "Die Aufträge kamen nicht.");
    } finally { laeuft.current = false; }
  }, []);
  useEffect(() => {
    void laden();
    const uhrwerk = window.setInterval(() => void laden(true), TAKT_MS);
    const zurueck = () => { if (!document.hidden) void laden(true); };
    const beiSeite = (e: PageTransitionEvent) => { if (e.persisted) void laden(true); };
    const beiAenderung = () => { if (Date.now() - zuletztGemeldet > 1500) void laden(true); };
    window.addEventListener("focus", zurueck);
    document.addEventListener("visibilitychange", zurueck);
    window.addEventListener("pageshow", beiSeite);
    window.addEventListener("agent-aufgaben-geaendert", beiAenderung);
    return () => {
      window.clearInterval(uhrwerk);
      window.removeEventListener("focus", zurueck);
      document.removeEventListener("visibilitychange", zurueck);
      window.removeEventListener("pageshow", beiSeite);
      window.removeEventListener("agent-aufgaben-geaendert", beiAenderung);
    };
  }, [laden]);
  /** Ein Auftrag ist erledigt: sofort aus „offen", vorn in „erledigt". */
  const alsErledigt = useCallback((id: number, todo?: Auftrag | null) => {
    stand.current += 1;
    setOffen((alt) => (alt || []).filter((x) => x.id !== id));
    if (todo) setErledigt((alt) => [todo, ...alt.filter((x) => x.id !== id)]);
  }, []);
  const ersetzen = useCallback((t: Auftrag) => {
    if (t.status === "erledigt") { alsErledigt(t.id, t); return; }
    setOffen((alt) => (alt || []).map((x) => (x.id === t.id ? { ...x, ...t, zeitleiste: t.zeitleiste ?? x.zeitleiste } : x)));
  }, [alsErledigt]);
  const entfernen = useCallback((id: number) => { stand.current += 1; setOffen((alt) => (alt || []).filter((x) => x.id !== id)); }, []);
  const wiederOffen = useCallback((t: Auftrag) => {
    stand.current += 1;
    setErledigt((alt) => alt.filter((x) => x.id !== t.id));
    setOffen((alt) => [t, ...(alt || []).filter((x) => x.id !== t.id)]);
  }, []);
  return { offen, erledigt, fehler, erledigtTage, laden, sperre, alsErledigt, ersetzen, entfernen, wiederOffen };
}

/** Was die Listen der Aufgaben und Hinweise zum Handeln brauchen (Haken, Akte öffnen). */
interface VAktionen {
  busy: number | null; oeffnet: number | null; kundeFehler: { id: number; text: string } | null;
  abhaken: (v: Vermerk) => Promise<void>; kundeOeffnen: (ref: string, id: number) => Promise<void>;
}

function TasksInnen() {
  useNeueSeite("Tasks");
  const meldenNeu = useMeldung();
  const [, navigate] = useLocation();
  const [liste, setListe] = useState<Vermerk[]>([]);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  // 24.08.2026: Von der Bestellreferenz zur Person — siehe Kommentar am Knopf.
  const [oeffnet, setOeffnet] = useState<number | null>(null);
  const [kundeFehler, setKundeFehler] = useState<{ id: number; text: string } | null>(null);
  // E-567: die Rückmeldung zu Aufgaben, Hinweisen und „Wieder öffnen“ — als Meldung UND an der Stelle der Arbeit.
  const [rueck, setRueck] = useState<Rueck>(null);
  const rueckZahl = useRef(0);
  const zeigeRueck = useCallback((text: string, art: "gut" | "info" = "gut", extra: RueckExtra = {}) => {
    rueckZahl.current += 1;
    setRueck({ text, art, n: rueckZahl.current, ...extra });
    meldenNeu(text, art === "gut" ? "gut" : "fehler");
  }, [meldenNeu]);
  // Nachprüfung 1: die Entwürfe der Aufträge leben hier — ein Reiterwechsel baut die Liste neu, der Text bleibt.
  const entwuerfe = useEntwuerfe();
  // 24.08.2026 (Justin): VORHER führte „Kunde öffnen" auf /agent/kunden?ref=… — die Pipeline las nur `?person=`.
  // NACHHER wird die Referenz erst in eine Person aufgelöst (mit derselben Rechteprüfung wie die Akte). Gehört der
  // Kunde jemand anderem, sagt der Knopf das — statt ins Leere zu führen.
  // E-567: per App-Navigation statt window.location — ein laufendes Telefonat bricht nicht ab (E-169).
  const kundeOeffnen = async (ref: string, id: number) => {
    setOeffnet(id); setKundeFehler(null);
    const r = await sicher(api(`/agent/crm/person-zu-ref/${encodeURIComponent(ref)}`));
    setOeffnet(null);
    if (r.ok && r.json?.personId) { navigate(`/agent/pipeline?person=${r.json.personId}`); return; }
    const text = r.json?.error || "Zu dieser Aufgabe gibt es keinen Kunden, den du öffnen darfst.";
    setKundeFehler({ id, text }); meldenNeu(text, "fehler");
  };
  // E-IT-F: Der Reiter steht in der URL (?reiter=auftraege) — das Zurück aus der Akte landet wieder hier.
  const [reiter, setReiterRoh] = useState<Reiter>(reiterAusUrl);
  const setReiter = (r: Reiter) => {
    // Ein anderer Reiter beginnt mit der Liste und ohne alte Rückmeldung. Nachprüfung 1: gleich hier (nicht erst in einem
    // Effekt danach) — sonst konnte eine Akte, die der neue Reiter sofort öffnet („Ansehen ›“), gleich wieder zugehen.
    if (r !== reiter) { setMobilAkte(false); setRueck(null); }
    setReiterRoh(r);
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("reiter", r);
      if (r !== "auftraege") u.searchParams.delete("auftrag");
      window.history.replaceState(window.history.state, "", `${u.pathname}${u.search}`);
    } catch { /* ohne URL bleibt der Reiter bis zum Neuladen */ }
  };
  // E-029 (24.08.2026): die ehrliche Lage vom Server — offen zählt nur, was WIRKLICH bei mir liegt; wartet und neu
  // stehen daneben. E-567: Sobald die Liste da ist, zählt die Liste selbst (eine Quelle, lädt jede Minute neu).
  const [lage, setLage] = useState<Lage>({ offen: 0, wartet: 0, neu: 0, frageAnMich: 0 });
  const auftraege = useAuftraege();
  const [stand, setStand] = useState<Date | null>(null);
  const [mobilAkte, setMobilAkte] = useState(false);
  const [laedtNeu, setLaedtNeu] = useState(false);
  const reiterRef = useRef<HTMLDivElement>(null);

  /** Lädt Aufgaben und Hinweise (danach die Zahlen). Sagt, ob die Aufgaben kamen. */
  const laden = useCallback(async (): Promise<boolean> => {
    const r = await sicher(api("/agent/vermerke"));
    if (r.ok) { setListe(r.json.vermerke || []); setFehler(null); setStand(new Date()); } else setFehler(r.json?.error || "Die Aufgaben konnten nicht geladen werden.");
    setLaedt(false);
    const z = await sicher(api("/agent/vermerke/zahlen"));
    if (z.ok) setLage({
      offen: Number(z.json.auftraege || 0), wartet: Number(z.json.auftraegeWartet || 0),
      neu: Number(z.json.auftraegeNeu || 0), frageAnMich: Number(z.json.auftraegeFrageAnMich || 0),
    });
    return !!r.ok;
  }, []);
  useEffect(() => { void laden(); }, [laden]);
  useEffect(() => { if (auftraege.offen) setStand(new Date()); }, [auftraege.offen]);
  // Der gewählte Reiter steht ganz im Bild (am Handy rollen die Reiter waagerecht) — ohne die Seite zu bewegen.
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const t = document.getElementById(`r-tasks-tab-${reiter}`); const box = t?.parentElement;
      if (!t || !box || box.scrollWidth <= box.clientWidth) return;
      const tr = t.getBoundingClientRect(); const br = box.getBoundingClientRect();
      if (tr.left < br.left + 30 || tr.right > br.right - 30) box.scrollBy({ left: tr.right > br.right - 30 ? tr.right - br.right + 30 : tr.left - br.left - 30, behavior: ohneBewegung() ? "auto" : "smooth" });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [reiter]);
  // Am Handy ersetzt die Akte die Liste — sie beginnt oben. Nachprüfung 1: als Layout-Effekt, damit ein Formular, das
  // die Akte gleich mitbringt (Pflicht-Satz nach „Erledigt“), danach ins Bild rollt — und nicht wieder nach oben fällt.
  // Der Fokus geht mit: auf den Zurück-Knopf oben in der Akte — es sei denn, er steht schon im Feld der Akte.
  useLayoutEffect(() => {
    if (!mobilAkte) return;
    nachOben();
    const raf = window.requestAnimationFrame(() => {
      const akte = document.querySelector<HTMLElement>(".r-tasks-akte");
      const jetzt = document.activeElement as HTMLElement | null;
      if (akte && jetzt && akte.contains(jetzt) && jetzt.matches("textarea, input")) return;
      akte?.querySelector<HTMLElement>(".r-tasks-zurueck")?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [mobilAkte]);

  const abhaken = async (v: Vermerk) => {
    setBusy(v.id);
    const neu = v.status === "offen" ? "erledigt" : "offen";
    // Nachprüfung 1: der Platz der Zeile in ihrer Liste — dort steht gleich die grüne Zeile (nicht oben über der Liste).
    const platz = v.status === "offen" ? aufgabenOffen.findIndex((x) => x.id === v.id) : erledigteAuftraege.length + erledigt.findIndex((x) => x.id === v.id);
    setListe((alt) => alt.map((x) => (x.id === v.id ? { ...x, status: neu } : x))); // sofort unter dem Finger
    const r = await sicher(api(`/agent/vermerke/${v.id}/status`, { method: "POST", body: JSON.stringify({ status: neu }) }));
    setBusy(null);
    if (r.ok) geaendert();
    // E-567: VORHER sprang der Haken bei einem Fehler still zurück, und ein Erfolg blieb ohne ein Wort.
    if (r.ok) {
      zeigeRueck(neu === "erledigt" ? `Erledigt: ${kurz(v.text)}` : `Wieder offen: ${kurz(v.text)} – steht jetzt unter „Zu tun“.`, "gut", { index: platz >= 0 ? platz : undefined });
      void laden();
      return;
    }
    // Nachprüfung 1: erst neu laden (dann steht die Aufgabe wieder da und bleibt gewählt), dann ein Satz mit ihrem Namen.
    // „Zurückgesetzt“ steht nur da, wenn das Neuladen geklappt hat.
    const zurueck = await laden();
    const grund = String(r.json?.error || "Das ließ sich nicht speichern").replace(/[.!]?$/, ".");
    // Nachprüfung 2: der Schluss passt zur Richtung — „Wieder öffnen“ (aus „Erledigt“) hat keinen Haken, der zurückspringt.
    const schluss = v.status === "offen"
      ? (zurueck ? "Der Haken ist wieder zurückgesetzt." : "Bitte „Aktualisieren“ drücken – bis dahin stimmt der Haken hier nicht.")
      : (zurueck ? "Sie steht weiter unter „Erledigt“." : "Bitte „Aktualisieren“ drücken – bis dahin steht sie hier falsch unter „Zu tun“.");
    zeigeRueck(`Nicht gespeichert: ${kurz(v.text, 60)} – ${grund} ${schluss}`, "info", { vermerkId: v.id });
  };

  const aufgabenOffen = useMemo(() => liste.filter((v) => v.art === "aufgabe" && v.status === "offen").sort((a, b) => rang(a) - rang(b)), [liste]);
  const hinweise = useMemo(() => liste.filter((v) => v.art === "notiz").sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), [liste]);
  const erledigt = useMemo(() => liste.filter((v) => v.art === "aufgabe" && v.status === "erledigt").sort((a, b) => +new Date(b.erledigtAm || 0) - +new Date(a.erledigtAm || 0)), [liste]);
  const ueberfaellig = aufgabenOffen.filter((v) => v.ueberfaellig).length;
  const heute = aufgabenOffen.filter((v) => v.heuteFaellig).length;
  const al = auftraege.offen;
  const aLage: Lage = useMemo(() => (al ? {
    offen: al.filter((a) => !wartetAufJustin(a)).length, wartet: al.filter((a) => wartetAufJustin(a)).length,
    neu: al.filter((a) => a.neuFuerAgent > 0).length, frageAnMich: al.filter((a) => a.frageAnAgent).length,
  } : lage), [al, lage]);
  const gesamtOffen = aufgabenOffen.length + aLage.offen;
  const erledigteAuftraege = auftraege.erledigt;
  const geladen = !laedt && (al !== null || !!auftraege.fehler);
  const akt: VAktionen = { busy, oeffnet, kundeFehler, abhaken, kundeOeffnen };
  const handy = useHandy();
  // Nachprüfung 1: Was nicht kam, zeigt „–“ und „nicht geladen“ — keine Null, die „alles erledigt“ vortäuscht.
  const vermerkeFehlen = !!fehler;
  const auftraegeFehlen = al === null && !!auftraege.fehler;
  // Die Zusatz-Zahlen der Aufträge (Justin fragt dich / neu / wartet) stehen IN der Kachel „Aufträge“ — so sind es immer
  // vier Kacheln in einer Reihe. Geschützte Leerzeichen: „1 fragt dich“ bricht nie mitten im Teil um.
  const auftragZusatz = [aLage.frageAnMich ? `${aLage.frageAnMich}\u00a0fragt\u00a0dich` : null, aLage.neu ? `${aLage.neu}\u00a0neu` : null, aLage.wartet ? `${aLage.wartet}\u00a0wartet` : null].filter(Boolean).join("\u00a0· ");
  const kacheln: { key: string; titel: string; n: number | null; unter: string; ziel: Reiter; punkt?: string }[] = [
    { key: "zutun", titel: "Zu tun", n: vermerkeFehlen ? null : aufgabenOffen.length, unter: vermerkeFehlen ? "nicht geladen" : "von der Verwaltung", ziel: "offen" },
    { key: "heute", titel: "Heute fällig", n: vermerkeFehlen ? null : heute, unter: vermerkeFehlen ? "nicht geladen" : "Frist heute", ziel: "offen", punkt: !vermerkeFehlen && heute > 0 ? "blau" : undefined },
    { key: "ueberfaellig", titel: "Überfällig", n: vermerkeFehlen ? null : ueberfaellig, unter: vermerkeFehlen ? "nicht geladen" : "Frist vorbei", ziel: "offen", punkt: !vermerkeFehlen && ueberfaellig > 0 ? "rot" : undefined },
    {
      key: "auftraege", titel: "Aufträge", n: auftraegeFehlen ? null : aLage.offen, unter: auftraegeFehlen ? "nicht geladen" : auftragZusatz || "von Justin und Mara", ziel: "auftraege",
      punkt: auftraegeFehlen ? undefined : aLage.frageAnMich ? "warn" : aLage.neu ? "blau" : undefined,
    },
  ];
  // E-029: nur zeigen, was es gibt — eine Kachel mit einer Null ist eine Kachel, die man wegsieht. Am Handy fallen sie
  // weg (dann steht die Liste früher im Bild); am Rechner bleiben die vier in ihrer Reihe stehen.
  const kachelnZeigen = handy ? kacheln.filter((k) => k.n !== 0) : kacheln;
  // Nachprüfung 1: Passen die Reiter nicht ganz in die Breite (Handy), blendet der Rand weich aus — auf der Seite, an der
  // es weitergeht. VORHER war „Erledigt“ hart abgeschnitten („Erl“).
  useEffect(() => {
    const box = reiterRef.current;
    if (!box) return;
    const pruefen = () => {
      const links = box.scrollLeft > 2; const rechts = box.scrollLeft + box.clientWidth < box.scrollWidth - 2;
      box.dataset.rand = links && rechts ? "beide" : links ? "links" : rechts ? "rechts" : "";
    };
    pruefen();
    box.addEventListener("scroll", pruefen, { passive: true });
    window.addEventListener("resize", pruefen);
    return () => { box.removeEventListener("scroll", pruefen); window.removeEventListener("resize", pruefen); };
  }, [aufgabenOffen.length, aLage.offen, aLage.neu, hinweise.length, handy]);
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
    document.getElementById(`r-tasks-tab-${REITER[n]}`)?.focus();
  };
  const reiterKnopf = (r: Reiter) => ({
    type: "button" as const, role: "tab", id: `r-tasks-tab-${r}`, "aria-selected": reiter === r, "aria-controls": "r-tasks-panel",
    tabIndex: reiter === r ? 0 : -1, className: reiter === r ? "an" : "",
  });
  // „Wieder offen … Ansehen ›“: zum Auftrag im Reiter „Aufträge“ — über dieselbe Adresse wie jeder Link (?auftrag=).
  const zuAuftrag = (id: number) => {
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("auftrag", String(id));
      window.history.replaceState(window.history.state, "", `${u.pathname}${u.search}`);
    } catch { /* dann ohne Vorauswahl */ }
    setReiter("auftraege");
  };
  const allesNeu = async () => {
    setLaedtNeu(true);
    await Promise.all([laden(), auftraege.laden()]);
    setLaedtNeu(false);
  };
  // Nachprüfung 1: der große Satz nennt, was offen ist — Aufgaben (Zu tun) und Aufträge getrennt. VORHER stand dort
  // „7 Aufgaben offen.“, während die Kachel „Zu tun 0“ und der Reiter „Nichts offen.“ zeigten.
  const wort = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`;
  const titelText = !geladen ? "Einen Moment …"
    : vermerkeFehlen || auftraegeFehlen ? "Nicht alles geladen."
      : gesamtOffen === 0 ? "Nichts offen – gut gemacht."
        : ueberfaellig > 0 ? `${ueberfaellig} überfällig, ${gesamtOffen} offen.`
          : aufgabenOffen.length === 0 ? `${wort(aLage.offen, "Auftrag", "Aufträge")} offen.`
            : aLage.offen === 0 ? `${wort(aufgabenOffen.length, "Aufgabe", "Aufgaben")} offen.`
              : `${wort(aufgabenOffen.length, "Aufgabe", "Aufgaben")}, ${wort(aLage.offen, "Auftrag", "Aufträge")} offen.`;
  // Bei „Hinweise“ sagt der Listenkopf schon „nur zum Lesen“ — der Fuß wiederholt es nicht.
  const fuss = reiter === "offen" ? "Nur du kannst deine Aufgaben abhaken."
    : reiter === "auftraege" ? "„Erledigt“ schließt mit einem Klick. Muss ein Satz dazu, geht das Feld von selbst auf."
      : reiter === "hinweise" ? null
        : `Hier steht, was in den letzten ${auftraege.erledigtTage} Tagen erledigt wurde. „Wieder öffnen“ holt es zurück.`;

  return (
    <div className={`r-tasks${mobilAkte ? " r-tasks-mit-akte" : ""}`} data-fiaon="tasks">
      <Rundgang raum="tasks" titel={RUNDGAENGE.tasks.titel} schritte={RUNDGAENGE.tasks.schritte} />
      <Seite className="r-tasks-seite">
        <Seitenkopf auge="Tasks" titel={titelText} unter="Was du tun sollst – von der Verwaltung, von Justin und von Mara." />

        {kachelnZeigen.length > 0 && (
          <div className="on-kennzahlen r-tasks-zahlen" role="group" aria-label="Deine Lage" data-anzahl={kachelnZeigen.length}>
            {kachelnZeigen.map((k, i) => (
              <button key={k.key} type="button" className={`on-kennzahl r-tasks-kachel${k.punkt ? " mit-punkt" : ""}${k.n == null ? " fehlt" : ""}`} style={{ ["--i" as any]: i }}
                data-unter={k.n == null || (k.key === "auftraege" && auftragZusatz) ? "wichtig" : undefined} onClick={() => kachelWaehlen(k.ziel)}
                aria-label={`${k.titel}: ${k.n ?? "nicht geladen"}${k.key === "auftraege" && k.n != null && auftragZusatz ? ` (${auftragZusatz})` : ""} – ${REITER_NAME[k.ziel]} öffnen`}>
                <span>{k.titel}</span>
                <b>{k.n == null ? "–" : <Zahl n={k.n} />}</b>
                <small>{k.unter}</small>
                {k.punkt && <i className={`on-punkt-farbe ${k.punkt}`} aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}

        <div className="on-reiter r-tasks-reiter" role="tablist" aria-label="Bereiche" ref={reiterRef} onKeyDown={reiterTasten}>
          <button {...reiterKnopf("offen")} onClick={() => setReiter("offen")}>Zu tun{aufgabenOffen.length > 0 && <em>{aufgabenOffen.length}</em>}</button>
          {/* E-029: die Zahl im Reiter ist die ehrliche Zahl. Der Punkt daneben erscheint nur, wenn Justin geschrieben
              hat und ich es noch nicht gelesen habe — und verschwindet, sobald ich den Auftrag öffne. */}
          <button {...reiterKnopf("auftraege")} onClick={() => setReiter("auftraege")} data-reiter="auftraege">
            Aufträge{aLage.offen > 0 && <em>{aLage.offen}</em>}
            {aLage.neu > 0 && <><i className="on-punkt-farbe blau r-tasks-reiter-punkt" aria-hidden="true" /><span className="on-nur-leser">, neu von Justin</span></>}
          </button>
          <button {...reiterKnopf("hinweise")} onClick={() => setReiter("hinweise")}>Hinweise{hinweise.length > 0 && <em>{hinweise.length}</em>}</button>
          <button {...reiterKnopf("erledigt")} onClick={() => setReiter("erledigt")} data-reiter="erledigt">Erledigt</button>
        </div>

        <div role="tabpanel" id="r-tasks-panel" aria-labelledby={`r-tasks-tab-${reiter}`} className="r-tasks-panel" key={reiter}>
          {reiter === "auftraege" && (
            <>
              {/* Nachprüfung 1: VORHER fiel ein Ladefehler der Aufgaben hier nicht auf (die Kacheln zeigten 0). */}
              {fehler && <LadeFehler text={`${fehler.replace(/[.!]?$/, ".")} Die Zahlen für „Zu tun“ fehlen deshalb.`} nochmal={laden} />}
              <Auftraege daten={auftraege} onGeaendert={() => void laden()} akteOffen={mobilAkte} setAkteOffen={setMobilAkte} zuErledigt={() => setReiter("erledigt")} entwuerfe={entwuerfe} />
            </>
          )}
          {(reiter === "offen" || reiter === "hinweise") && (
            <VermerkListe reiter={reiter} eintraege={reiter === "offen" ? aufgabenOffen : hinweise} laedt={laedt} fehler={fehler} nochmal={laden}
              akt={akt} rueck={rueck} onRueckZu={() => setRueck(null)} akteOffen={mobilAkte} setAkteOffen={setMobilAkte}
              zuAuftraege={reiter === "offen" && !auftraegeFehlen && aLage.offen > 0 ? { n: aLage.offen, tun: () => setReiter("auftraege") } : undefined} />
          )}
          {/* E-IT-F: Erledigte Aufträge stehen hier, nicht mehr im Reiter „Aufträge" — mit Herkunft und „Wieder öffnen". */}
          {reiter === "erledigt" && (
            <ErledigteAuftraege liste={erledigteAuftraege} tage={auftraege.erledigtTage} aufgaben={erledigt}
              laedt={laedt || (al === null && !auftraege.fehler)} fehler={fehler || auftraege.fehler} nochmal={allesNeu}
              onWieder={(t) => { auftraege.wiederOffen(t); geaendert(); void laden(); }}
              akt={akt} rueck={rueck} zeigeRueck={zeigeRueck} onRueckZu={() => setRueck(null)} zuAuftrag={zuAuftrag}
              akteOffen={mobilAkte} setAkteOffen={setMobilAkte} />
          )}
        </div>

        {/* Nachprüfung 1: „Aktualisieren“ steht links neben „Stand“ — rechts unten liegen Rundgang- und Telefonknopf. */}
        <footer className="r-tasks-fuss">
          {fuss && <span className="r-tasks-fuss-text">{fuss}</span>}
          <span className="r-tasks-fuss-stand">
            <button type="button" className="on-leise-knopf klein" disabled={laedtNeu} onClick={() => void allesNeu()}>{laedtNeu ? "Lädt …" : "Aktualisieren"}</button>
            {stand && <span>Stand {uhr(stand)} Uhr</span>}
          </span>
        </footer>
      </Seite>
    </div>
  );
}

// ── Bausteine dieses Raums ───────────────────────────────────────────────────

/** Die gewählte Zeile einer Liste: ohne Wahl die erste; fällt die gewählte weg (abgehakt, wieder geöffnet), übernimmt die nächste an ihrer Stelle. */
function useFolgeWahl<K extends string | number>(schluessel: K[]): [K | null, (k: K | null) => void] {
  const [wahl, setWahl] = useState<K | null>(schluessel[0] ?? null);
  const vorige = useRef<K[]>(schluessel);
  const kette = schluessel.join("|");
  // Nachprüfung 1: Die Nachfolgerin gilt SOFORT, nicht erst ein Bild später — vorher stand für einen Augenblick nichts
  // gewählt da (am Handy klappte die Akte kurz zu, und der Fokus fiel ins Leere).
  const jetzt: K | null = wahl != null && schluessel.includes(wahl) ? wahl
    : schluessel[Math.max(0, Math.min(wahl == null ? 0 : vorige.current.indexOf(wahl), schluessel.length - 1))] ?? null;
  useEffect(() => {
    if (jetzt !== wahl) setWahl(jetzt);
    vorige.current = schluessel;
  }, [kette]); // eslint-disable-line react-hooks/exhaustive-deps
  return [jetzt, setWahl];
}

/** Die Akte beginnt oben — bei jeder neuen Wahl und nach jeder Rückmeldung (dort steht sie). Am Handy in der Liste: die Spur ins Bild. */
function useAkteOben(akte: React.RefObject<HTMLElement>, wahl: unknown, rueckN: number | undefined) {
  const erstes = useRef(true);
  useEffect(() => {
    if (erstes.current) { erstes.current = false; return; }
    const el = akte.current;
    if (!el) return;
    const art: ScrollBehavior = ohneBewegung() ? "auto" : "smooth";
    window.requestAnimationFrame(() => {
      if (!el.offsetParent) { if (rueckN) document.getElementById("r-tasks-spur")?.scrollIntoView({ block: "nearest", behavior: art }); return; }
      if (el.scrollTop > 0) el.scrollTo({ top: 0, behavior: art });
      if (rueckN && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start", behavior: art });
    });
  }, [wahl, rueckN]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Nachprüfung 1 (Bewegung): Eine Zeile, die gerade aus der Liste fällt (abgehakt, erledigt, zurückgegeben), bleibt kurz
 * an ihrem Platz — Haken voll, Text blass und durchgestrichen —, dann klappt sie weich zu. VORHER war sie sofort weg, die
 * Liste sprang, und der nächste „Erledigt“-Knopf rutschte unter die Maus. Nur Anzeige: die Daten sind schon weiter, die
 * Geister-Zeile ist nicht bedienbar. Ohne Bewegung (Systemeinstellung) gibt es keine Geister-Zeile.
 */
const ABGANG_MS = 780;
/** Die Geister-Zeile behält ihre Höhe als feste Zahl — dann kann sie auf 0 zuklappen (Höhe „auto“ lässt sich nicht bewegen). */
const festeHoehe = (el: HTMLElement | null) => { if (el && !el.style.height) el.style.height = `${el.offsetHeight}px`; };
function useAbgang<T>(liste: T[], schluessel: (t: T) => number | string): { x: T; geht: boolean }[] {
  const [geister, setGeister] = useState<{ x: T; platz: number; k: number | string }[]>([]);
  const vorige = useRef<T[]>(liste);
  const uhren = useRef<number[]>([]);
  useEffect(() => () => uhren.current.forEach((t) => window.clearTimeout(t)), []);
  // Layout-Effekt: die Geister-Zeile steht schon im ersten Bild nach dem Wegfallen (kein Aufblitzen).
  useLayoutEffect(() => {
    const jetzt = new Set(liste.map(schluessel));
    const neu = ohneBewegung() ? [] : vorige.current.map((x, platz) => ({ x, platz, k: schluessel(x) })).filter((g) => !jetzt.has(g.k));
    vorige.current = liste;
    setGeister((alt) => {
      const bleiben = alt.filter((g) => !jetzt.has(g.k) && !neu.some((n) => n.k === g.k));
      return !neu.length && bleiben.length === alt.length ? alt : [...bleiben, ...neu];
    });
    if (neu.length) uhren.current.push(window.setTimeout(() => setGeister((alt) => alt.filter((g) => !neu.some((n) => n.k === g.k))), ABGANG_MS));
  }, [liste]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => {
    const aus = liste.map((x) => ({ x, geht: false }));
    [...geister].sort((a, b) => a.platz - b.platz).forEach((g) => aus.splice(Math.min(g.platz, aus.length), 0, { x: g.x, geht: true }));
    return aus;
  }, [liste, geister]);
}

/** Nachprüfung 1: die Entwürfe der Aufträge — je Auftrag, je Formular ein Text. Lebt im Raum, nicht in der Liste. */
function useEntwuerfe() {
  const karte = useRef(new Map<number, Entwurf>());
  const [mit, setMit] = useState<number[]>([]);
  const merken = useCallback((id: number, e: Entwurf | null) => {
    const hatText = !!e && Object.values(e.texte).some((t) => !!t?.trim());
    if (e && (e.modus || hatText)) karte.current.set(id, e); else karte.current.delete(id);
    setMit((alt) => (alt.includes(id) === hatText ? alt : hatText ? [...alt, id] : alt.filter((x) => x !== id)));
  }, []);
  const holen = useCallback((id: number) => karte.current.get(id) ?? null, []);
  return { holen, merken, mit };
}
type Entwuerfe = ReturnType<typeof useEntwuerfe>;

/** Am Handy zurück zur Liste: die gewählte Zeile steht wieder im Bild. */
function useZurueckZurZeile(akteOffen: boolean, zeilenId: string | null) {
  const vorher = useRef(akteOffen);
  useEffect(() => {
    if (vorher.current && !akteOffen && zeilenId) window.requestAnimationFrame(() => {
      const z = document.getElementById(zeilenId);
      z?.scrollIntoView({ block: "center" });
      z?.querySelector<HTMLElement>(".r-tasks-waehlen")?.focus({ preventScroll: true });
    });
    vorher.current = akteOffen;
  }, [akteOffen]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Pfeiltasten in einer Liste: ↑ ↓ wandern von Zeile zu Zeile (Enter öffnet). */
function pfeilTasten(e: React.KeyboardEvent<HTMLElement>) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const ziel = e.target as HTMLElement;
  if (!ziel.classList?.contains("r-tasks-waehlen")) return;
  const alle = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button.r-tasks-waehlen"));
  const i = alle.indexOf(ziel);
  const n = alle[i + (e.key === "ArrowDown" ? 1 : -1)];
  if (!n) return;
  e.preventDefault();
  n.focus();
}

/** Die Rückmeldung an der Stelle der Arbeit. tabIndex -1: nach dem Senden kann der Fokus hierher (Nachprüfung 1). */
function GutZeile({ r, zuKnopf, spur, tun }: { r: NonNullable<Rueck>; zuKnopf: ReactNode; spur?: boolean; tun?: ReactNode }) {
  return (
    <p className={`${r.art === "gut" ? "on-gut" : "on-hinweis"} r-tasks-gut${spur ? " r-tasks-spur" : ""}`} id={spur ? "r-tasks-spur" : undefined} role="status" tabIndex={-1}>
      {r.art === "gut" ? <Zeichen d={HAKEN} groesse={16} strich={2.4} className="r-tasks-haken-zeichen" /> : <i className="on-punkt-farbe warn" aria-hidden="true" />}
      <span>{r.text}</span>
      {tun}
      {zuKnopf}
    </p>
  );
}
function SchliessKnopf({ onClick }: { onClick: () => void }) {
  return <button type="button" className="r-tasks-gut-zu" onClick={onClick} aria-label="Hinweis schließen" title="Hinweis schließen"><Zeichen d={KREUZ} groesse={14} /></button>;
}

/** Am Handy oben in der Akte: zurück zur Liste — mit ihrem Namen („‹ Aufträge“), damit man weiß, wohin es geht. */
function ZurueckKnopf({ onClick, liste }: { onClick: () => void; liste: string }) {
  return <button type="button" className="r-tasks-zurueck" onClick={onClick} aria-label={`Zurück zur Liste „${liste}“`}><Zeichen d={PFEIL_LINKS} groesse={16} strich={2} />{liste}</button>;
}

function ListenKopf({ titel, hinweis, zahl }: { titel: string; hinweis: string; zahl: number }) {
  return (
    <header className="r-tasks-liste-kopf">
      <div><h2>{titel}</h2><p>{hinweis}</p></div>
      <span className="r-tasks-liste-zahl"><Zahl n={zahl} /></span>
    </header>
  );
}

function LadeFlaeche() {
  return (
    <div className="r-tasks-lade" aria-busy="true">
      <span className="on-nur-leser" role="status">Wird geladen …</span>
      <div className="on-skelett" /><div className="on-skelett" /><div className="on-skelett" />
    </div>
  );
}

function LadeFehler({ text, nochmal }: { text: string; nochmal: () => unknown }) {
  const [laeuft, setLaeuft] = useState(false);
  const neu = async () => { setLaeuft(true); await nochmal(); setLaeuft(false); };
  return (
    <div className="r-tasks-ladefehler" role="alert">
      <i className="on-punkt-farbe rot" aria-hidden="true" />
      <div><b>Das kam nicht an.</b><p>{text}</p></div>
      <button type="button" className="on-leise-knopf" disabled={laeuft} onClick={() => void neu()}>{laeuft ? "Lädt …" : "Nochmal laden"}</button>
    </div>
  );
}

/** Der Auftrag aus dem Link (oder der eben gewählte) ist nicht mehr offen — mit dem Weg zu „Erledigt“. */
function NichtMehrOffen({ ausLink, zuErledigt }: { ausLink: boolean; zuErledigt: () => void }) {
  return (
    <p className="on-hinweis r-tasks-info" role="status">
      <i className="on-punkt-farbe warn" aria-hidden="true" />
      <span>{ausLink ? LINK_FEHLT : NICHT_MEHR_OFFEN}{" "}<button type="button" className="on-text-knopf" onClick={zuErledigt}>Zu „Erledigt“ ›</button></span>
    </p>
  );
}

function AkteLeer({ titel, text, punkte }: { titel: string; text: string; punkte?: string[] }) {
  return (
    <div className="r-tasks-akte-leer">
      <span className="r-tasks-akte-leer-zeichen" aria-hidden="true"><Zeichen d={LISTE} groesse={20} /></span>
      <b>{titel}</b>
      <p>{text}</p>
      {punkte && <ul>{punkte.map((p) => <li key={p}><i className="on-punkt-farbe still" aria-hidden="true" />{p}</li>)}</ul>}
    </div>
  );
}

// ── Zu tun und Hinweise: Liste links, Akte rechts ───────────────────────────
function VermerkListe({ reiter, eintraege, laedt, fehler, nochmal, akt, rueck, onRueckZu, akteOffen, setAkteOffen, zuAuftraege }: {
  reiter: "offen" | "hinweise"; eintraege: Vermerk[]; laedt: boolean; fehler: string | null; nochmal: () => unknown; akt: VAktionen;
  rueck: Rueck; onRueckZu: () => void; akteOffen: boolean; setAkteOffen: (an: boolean) => void;
  /** Leere „Zu tun“-Liste, aber offene Aufträge: ein Knopf dorthin (Nachprüfung 1). */
  zuAuftraege?: { n: number; tun: () => void };
}) {
  const handy = useHandy();
  const [gewaehlt, setGewaehlt] = useFolgeWahl(eintraege.map((v) => v.id));
  // Nachprüfung 1: Am Handy ist nur die Zeile markiert, deren Akte du geöffnet hast — vorher wirkte die erste „schon gewählt“.
  const [besucht, setBesucht] = useState<number | null>(null);
  const v = eintraege.find((x) => x.id === gewaehlt) ?? null;
  const akteRef = useRef<HTMLElement>(null);
  // Nachprüfung 2: Hakt man am Rechner in der Liste eine ANDERE Aufgabe ab als die gewählte, steht die grüne Zeile nicht mehr in
  // deren Akte (sie las sich wie eine Rückmeldung zur falschen Aufgabe) — die Meldung mit Namen und die Zeile, die geht, reichen.
  const hakenHier = useRef(true);
  const aktZeile: VAktionen = { ...akt, abhaken: (x) => { hakenHier.current = x.id === gewaehlt; return akt.abhaken(x); } };
  const aktAkte: VAktionen = { ...akt, abhaken: (x) => { hakenHier.current = true; return akt.abhaken(x); } };
  const rueckInAkte = !!rueck && (handy || rueck.index == null || hakenHier.current);
  useAkteOben(akteRef, gewaehlt, rueckInAkte ? rueck?.n : undefined);
  useZurueckZurZeile(akteOffen, gewaehlt != null ? `vermerk-${gewaehlt}` : null);
  // Ist die Liste leer (alles abgehakt), gibt es keine Akte mehr — am Handy stehen Kopf und Reiter wieder da.
  useEffect(() => { if (akteOffen && !eintraege.length) setAkteOffen(false); }, [akteOffen, eintraege.length]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nachprüfung 1: Scheitert ein Haken, steht die Aufgabe nach dem Neuladen wieder da — sie wird wieder gewählt, die Zeile
  // dazu steht in IHRER Akte. VORHER sprang die Wahl zur nächsten Aufgabe, und der Fehler stand über einer fremden.
  useEffect(() => {
    if (rueck?.vermerkId != null && eintraege.some((x) => x.id === rueck.vermerkId)) setGewaehlt(rueck.vermerkId);
  }, [rueck?.n, eintraege.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const zeilen = useAbgang(eintraege, (x) => x.id);
  // Nachprüfung 1: Nach dem Haken fällt der Fokus nicht ins Leere — am Rechner auf den Haken der Zeile, die jetzt an dieser
  // Stelle steht (so hakt man mit der Tastatur Zeile für Zeile ab), am Handy an die grüne Zeile (in der Akte: oben).
  useEffect(() => {
    if (!rueck || (rueck.index == null && rueck.vermerkId == null)) return;
    const raf = window.requestAnimationFrame(() => {
      const jetzt = document.activeElement;
      if (jetzt && jetzt !== document.body) return;
      if (istHandy()) { document.querySelector<HTMLElement>(akteRef.current?.offsetParent ? "#r-tasks-akte > .r-tasks-gut" : "#r-tasks-spur")?.focus({ preventScroll: true }); return; }
      const ziel = rueck.index != null ? eintraege[Math.min(rueck.index, eintraege.length - 1)] : eintraege.find((x) => x.id === rueck.vermerkId);
      const z = ziel ? document.getElementById(`vermerk-${ziel.id}`) : null;
      (z?.querySelector<HTMLElement>(".r-tasks-haken") ?? z?.querySelector<HTMLElement>("button.r-tasks-waehlen") ?? document.querySelector<HTMLElement>("#r-tasks-akte > .r-tasks-gut"))?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [rueck?.n, eintraege.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const titel = REITER_NAME[reiter];
  const waehlen = (id: number) => { setGewaehlt(id); setBesucht(id); onRueckZu(); if (istHandy()) setAkteOffen(true); };
  const zu = <SchliessKnopf onClick={onRueckZu} />;
  // Wo die grüne Zeile in der Liste steht (nur am Handy zu sehen; am Rechner steht sie oben in der Akte): am Platz der
  // Zeile, die gerade wegfiel — sonst vor der betroffenen Aufgabe, sonst vor der gewählten, sonst oben.
  // VORHER hing sie an der (am Handy unsichtbar vorgewählten) ersten Zeile — die Seite sprang dorthin.
  const spurVor: number | "ende" | null = !rueck ? null
    : rueck.index != null ? (rueck.index < eintraege.length ? eintraege[rueck.index].id : "ende")
      : rueck.vermerkId != null && eintraege.some((x) => x.id === rueck.vermerkId) ? rueck.vermerkId
        : v ? v.id : null;
  const spur = rueck ? <li className="r-tasks-spur-zeile"><GutZeile key={rueck.n} r={rueck} zuKnopf={zu} spur /></li> : null;

  if (laedt) return <LadeFlaeche />;
  if (!eintraege.length) {
    return (
      <>
        {fehler && <LadeFehler text={fehler} nochmal={nochmal} />}
        {!fehler && (
          <Karte className="r-tasks-leerkarte">
            {rueck && <GutZeile key={rueck.n} r={rueck} zuKnopf={zu} />}
            {/* Nachprüfung 1: „Nichts offen.“ widersprach dem großen Satz, wenn Aufträge offen sind — darum genau benannt. */}
            <Leer titel={reiter === "offen" ? "Keine Aufgaben der Verwaltung." : "Keine Hinweise."}
              text={reiter === "offen"
                ? `Sobald die Verwaltung dir etwas zuweist, steht es hier – mit Frist.${zuAuftraege ? " Deine Aufträge von Justin und Mara stehen im Reiter „Aufträge“." : ""}`
                : "Hier erscheinen Notizen, die für dich oder das Team freigegeben wurden."}
              knopf={zuAuftraege ? <button type="button" className="on-leise-knopf" onClick={zuAuftraege.tun}>Zu den Aufträgen ({zuAuftraege.n})</button> : undefined} />
          </Karte>
        )}
      </>
    );
  }
  return (
    <>
      {fehler && <LadeFehler text={fehler} nochmal={nochmal} />}
      <div className={`on-arbeitsplatz r-tasks-flaeche${akteOffen && v ? " akte-offen" : ""}`}>
        <section className="on-arbeitsplatz-liste r-tasks-liste" aria-label={titel}>
          <ListenKopf titel={titel} zahl={eintraege.length}
            hinweis={reiter === "offen" ? "Überfällig und heute fällig stehen oben." : "Nur zum Lesen – hier ist nichts zu tun."} />
          <ul className="r-tasks-vliste" onKeyDown={pfeilTasten}>
            {spurVor === null && spur}
            {zeilen.map(({ x, geht }, i) => (geht
              ? <VermerkZeile key={`weg-${x.id}`} v={x} an={false} i={i} akt={akt} onWaehlen={() => {}} geht />
              : (
                <Fragment key={x.id}>
                  {spurVor === x.id && spur}
                  <VermerkZeile v={x} an={x.id === gewaehlt && (!handy || besucht === x.id)} i={i} akt={aktZeile} onWaehlen={() => waehlen(x.id)} />
                </Fragment>
              )))}
            {spurVor === "ende" && spur}
          </ul>
        </section>
        <section className="on-arbeitsplatz-akte r-tasks-akte" ref={akteRef} id="r-tasks-akte" aria-label={reiter === "offen" ? "Gewählte Aufgabe" : "Gewählter Hinweis"}>
          <ZurueckKnopf onClick={() => setAkteOffen(false)} liste={titel} />
          {rueck && rueckInAkte && <GutZeile key={rueck.n} r={rueck} zuKnopf={zu} />}
          {v ? <VermerkAkte key={v.id} v={v} akt={aktAkte} /> : <AkteLeer titel="Wähle einen Eintrag aus der Liste." text="Dann steht hier alles dazu." />}
        </section>
      </div>
    </>
  );
}

/** Frist, „dringend“, Kunde, Datum und Autor einer Aufgabe oder eines Hinweises — klein unter dem Text. */
function vermerkMeta(v: Vermerk): ReactNode {
  const offen = v.status === "offen";
  return (
    <>
      {v.art === "aufgabe" && offen && <><span className="r-tasks-v-frist"><i className={`on-punkt-farbe ${fristPunkt(v)}`} aria-hidden="true" />{fristText(v)}</span>{" · "}</>}
      {[v.dringend && offen ? "dringend" : null, v.kunde, v.art === "notiz" ? zeit(v.createdAt) : null, `von ${v.autorName}`].filter(Boolean).join(" · ")}
    </>
  );
}

function VermerkZeile({ v, an, i, akt, onWaehlen, geht }: { v: Vermerk; an: boolean; i: number; akt: VAktionen; onWaehlen: () => void; geht?: boolean }) {
  const { abhaken, busy } = akt;
  const offen = v.status === "offen";
  // Die Zeile, die gerade geht (abgehakt): nur ihr Bild — Haken voll, Text blass —, nicht bedienbar (Nachprüfung 1).
  if (geht) {
    return (
      <li className="r-tasks-vzeile geht" aria-hidden="true" ref={festeHoehe}>
        {v.art === "aufgabe" && v.meins
          ? <span className="r-tasks-haken an"><span className="r-tasks-haken-kreis"><Zeichen d={HAKEN} groesse={13} strich={2.4} /></span></span>
          : <span className="r-tasks-zeichen"><Zeichen d={DOKUMENT} groesse={18} /></span>}
        <div className="r-tasks-v-text">
          <span className="r-tasks-waehlen"><b>{v.text}</b></span>
          <span className="r-tasks-v-meta">{vermerkMeta(v)}</span>
        </div>
      </li>
    );
  }
  return (
    <li className={`r-tasks-vzeile${an ? " an" : ""}`} id={`vermerk-${v.id}`} style={{ ["--i" as any]: Math.min(i, 14) }}>
      {v.art === "aufgabe" && v.meins ? (
        <button type="button" className={`r-tasks-haken${offen ? "" : " an"}`} disabled={busy === v.id} onClick={() => void abhaken(v)}
          aria-label={`${offen ? "Als erledigt markieren" : "Wieder öffnen"}: ${kurz(v.text, 60)}`} title={offen ? "Als erledigt markieren" : "Wieder öffnen"}>
          <span className="r-tasks-haken-kreis"><Zeichen d={HAKEN} groesse={13} strich={2.4} /></span>
        </button>
      ) : (
        <span className="r-tasks-zeichen" aria-hidden="true"><Zeichen d={DOKUMENT} groesse={18} /></span>
      )}
      <div className="r-tasks-v-text">
        <button type="button" className="r-tasks-waehlen" onClick={onWaehlen} aria-current={an ? "true" : undefined} aria-controls="r-tasks-akte"><b>{v.text}</b></button>
        <span className="r-tasks-v-meta">{vermerkMeta(v)}</span>
      </div>
    </li>
  );
}

function VermerkAkte({ v, akt }: { v: Vermerk; akt: VAktionen }) {
  const { abhaken, kundeOeffnen, busy, oeffnet, kundeFehler } = akt;
  const aufgabe = v.art === "aufgabe";
  const offen = v.status === "offen";
  const fehlerRef = useRef<HTMLParagraphElement>(null);
  // Ein Fehler steht direkt am Knopf — dorthin scrollen und den Fokus setzen (der Knopf war während des Klicks gesperrt).
  useEffect(() => { if (kundeFehler?.id === v.id) zeigeFehler(fehlerRef.current); }, [kundeFehler]); // eslint-disable-line react-hooks/exhaustive-deps
  // E-567: Aufgabe aus dem Postfach — die ganze Kundenmail mit Maras Antwort/Entwurf direkt hier (vorher nur in /agent/aufgaben-alt).
  const mailIds = useMemo(() => mailIdsAus(v.text), [v.text]);
  const [mailOffen, setMailOffen] = useState(false);
  const mailRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (mailOffen) mailRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }); }, [mailOffen]);
  return (
    <div className="r-tasks-akte-innen">
      <span className="on-auge">{aufgabe ? (offen ? "Aufgabe der Verwaltung" : "Aufgabe · erledigt") : "Hinweis · nur zum Lesen"}</span>
      <h2 className="r-tasks-vtext">{v.text}</h2>
      <div className="r-tasks-chips">
        {aufgabe && offen && <span className="on-marke-chip"><i className={`on-punkt-farbe ${fristPunkt(v)}`} aria-hidden="true" />{fristText(v)}</span>}
        {v.dringend && offen && <span className="on-marke-chip"><i className="on-punkt-farbe rot" aria-hidden="true" />dringend</span>}
        {!offen && <span className="on-marke-chip"><i className="on-punkt-farbe gruen" aria-hidden="true" />erledigt {zeit(v.erledigtAm)}{v.erledigtVon ? ` · ${v.erledigtVon}` : ""}</span>}
        {v.kunde && <span className="r-tasks-chip-leise">Kunde: {v.kunde}</span>}
        <span className="r-tasks-chip-leise">von {v.autorName} · {zeit(v.createdAt)}</span>
      </div>
      {(aufgabe && v.meins) || v.ref || mailIds.length > 0 ? (
        <div className="r-tasks-knoepfe">
          {aufgabe && v.meins && (
            <button type="button" className={offen ? "on-knopf" : "on-leise-knopf"} disabled={busy === v.id} onClick={() => void abhaken(v)}>
              {busy === v.id ? "Speichert …" : offen ? "Als erledigt markieren" : "Wieder öffnen"}
            </button>
          )}
          {v.ref && (
            <button type="button" className="on-leise-knopf" disabled={oeffnet === v.id} onClick={() => void kundeOeffnen(v.ref!, v.id)}>
              {oeffnet === v.id ? "Öffne …" : "Akte öffnen"}
            </button>
          )}
          {mailIds.length > 0 && (
            <button type="button" className="on-leise-knopf r-tasks-mail-knopf" aria-expanded={mailOffen} aria-controls={mailOffen ? `r-tasks-mail-${v.id}` : undefined}
                    title="Die E-Mail des Kunden mit Maras Antwort oder Entwurf" onClick={() => setMailOffen((o) => !o)}>
              {mailOffen ? (mailIds.length > 1 ? "E-Mails schließen" : "E-Mail schließen") : mailIds.length > 1 ? `${mailIds.length} E-Mails ansehen` : "E-Mail ansehen"}
            </button>
          )}
        </div>
      ) : null}
      {kundeFehler?.id === v.id && <p className="on-fehlertext r-tasks-fehler" role="alert" ref={fehlerRef} tabIndex={-1}>{kundeFehler.text}</p>}
      {mailOffen && mailIds.length > 0 && (
        <div id={`r-tasks-mail-${v.id}`} ref={mailRef} className="r-tasks-mail" role="region" aria-label={mailIds.length > 1 ? "E-Mails des Kunden" : "E-Mail des Kunden"}>
          {mailIds.map((id) => <PostmeisterMail key={id} id={id} />)}
        </div>
      )}
      {/* Nachprüfung 1: bei Hinweisen kein Tipp (der Listenkopf sagt schon „nur zum Lesen“); bei erledigten Aufgaben der
          passende Satz statt „Nur du kannst … abhaken“. */}
      {aufgabe && (
        <p className="r-tasks-tipp">
          <i className="on-punkt-farbe still" aria-hidden="true" />
          {offen
            ? (v.meins ? "Nur du kannst diese Aufgabe abhaken. Die Verwaltung sieht sofort, dass sie erledigt ist – eine Nachricht ist nicht nötig." : "Team-Aufgabe: abhaken kann nur, wem sie zugewiesen ist.")
            : (v.meins ? "„Wieder öffnen“ holt die Aufgabe zurück unter „Zu tun“." : "Team-Aufgabe: wieder öffnen kann nur, wem sie zugewiesen ist.")}
        </p>
      )}
    </div>
  );
}

// ── Erledigte Aufträge und Aufgaben (E-IT-F) ────────────────────────────────
type ErlEintrag = { key: string; a?: Auftrag; v?: Vermerk };

function ErledigteAuftraege({ liste, tage, aufgaben, laedt, fehler, nochmal, onWieder, akt, rueck, zeigeRueck, onRueckZu, zuAuftrag, akteOffen, setAkteOffen }: {
  liste: Auftrag[]; tage: number; aufgaben: Vermerk[]; laedt: boolean; fehler: string | null; nochmal: () => unknown;
  onWieder: (t: Auftrag) => void; akt: VAktionen; rueck: Rueck; zeigeRueck: (text: string, art?: "gut" | "info", extra?: RueckExtra) => void;
  onRueckZu: () => void; zuAuftrag: (id: number) => void; akteOffen: boolean; setAkteOffen: (an: boolean) => void;
}) {
  const meldenNeu = useMeldung();
  const handy = useHandy();
  const [busy, setBusy] = useState<number | null>(null);
  const [fehlerW, setFehlerW] = useState<{ id: number; text: string } | null>(null);
  const fehlerWRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (fehlerW) zeigeFehler(fehlerWRef.current); }, [fehlerW]);
  const eintraege: ErlEintrag[] = useMemo(() => [...liste.map((a) => ({ key: `a${a.id}`, a })), ...aufgaben.map((v) => ({ key: `v${v.id}`, v }))], [liste, aufgaben]);
  const wieder = async (a: Auftrag) => {
    setBusy(a.id); setFehlerW(null);
    const platz = eintraege.findIndex((x) => x.key === `a${a.id}`);
    const r = await sicher(api(`/agent/auftraege/${a.id}/wieder-oeffnen`, { method: "POST", body: JSON.stringify({}) }));
    setBusy(null);
    if (!r.ok || !r.json?.todo) { const text = r.json?.error || "Das ließ sich nicht wieder öffnen."; setFehlerW({ id: a.id, text }); meldenNeu(text, "fehler"); return; }
    // E-567: VORHER verschwand der Eintrag, ohne zu sagen, wohin. NACHHER sagt die Rückmeldung es — mit „Ansehen ›“.
    zeigeRueck(`Wieder offen: ${meldeName(a)} – steht jetzt unter „Aufträge“.`, "gut", { auftragId: a.id, index: platz >= 0 ? platz : undefined });
    onWieder(r.json.todo);
  };
  const [gewaehlt, setGewaehlt] = useFolgeWahl(eintraege.map((e) => e.key));
  const [besucht, setBesucht] = useState<string | null>(null);
  const e = eintraege.find((x) => x.key === gewaehlt) ?? null;
  const akteRef = useRef<HTMLElement>(null);
  useAkteOben(akteRef, gewaehlt, rueck?.n);
  useZurueckZurZeile(akteOffen, gewaehlt ? `erl-${gewaehlt}` : null);
  useEffect(() => { if (akteOffen && !eintraege.length) setAkteOffen(false); }, [akteOffen, eintraege.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const zeilen = useAbgang(eintraege, (x) => x.key);
  // Nachprüfung 2: Scheitert „Wieder öffnen“ bei einer Aufgabe, steht sie nach dem Neuladen wieder hier — sie wird wieder
  // gewählt, und die Zeile dazu steht in IHRER Akte. VORHER blieb die Nachbarin gewählt, der Fehler stand über ihr.
  const rueckKey = rueck?.vermerkId != null ? `v${rueck.vermerkId}` : null;
  const rueckDa = rueckKey != null && eintraege.some((x) => x.key === rueckKey);
  useEffect(() => {
    if (rueckKey && rueckDa) setGewaehlt(rueckKey);
  }, [rueck?.n, eintraege.length]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nach „Wieder öffnen“ ist der Knopf weg — der Fokus geht an die grüne Zeile (mit „Ansehen ›“), nicht ins Leere.
  // Nachprüfung 2: auch nach einem Fehler bei einer Aufgabe — erst wenn sie wieder gewählt ist: am Rechner auf ihren
  // Knopf „Wieder öffnen“ (gleich noch einmal versuchen), am Handy an die Zeile mit der Meldung.
  const fokusFuer = useRef<number | null>(null);
  useEffect(() => {
    if (!rueck || fokusFuer.current === rueck.n || (rueck.index == null && rueck.vermerkId == null)) return;
    if (rueckDa && gewaehlt !== rueckKey) return; // erst die Wahl, dann der Fokus
    fokusFuer.current = rueck.n;
    const raf = window.requestAnimationFrame(() => {
      const jetzt = document.activeElement;
      if (jetzt && jetzt !== document.body) return;
      const akteSichtbar = !!akteRef.current?.offsetParent;
      const gutZiel = document.querySelector<HTMLElement>(akteSichtbar ? "#r-tasks-akte > .r-tasks-gut" : "#r-tasks-spur");
      if (rueck.index == null && rueckDa && !istHandy()) {
        (akteRef.current?.querySelector<HTMLElement>(".r-tasks-knoepfe button:not([disabled])") ?? gutZiel)?.focus({ preventScroll: true });
        return;
      }
      gutZiel?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [rueck?.n, gewaehlt, eintraege.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const waehlen = (key: string) => { setGewaehlt(key); setBesucht(key); onRueckZu(); if (istHandy()) setAkteOffen(true); };
  const zu = <SchliessKnopf onClick={onRueckZu} />;
  const ansehen = rueck?.auftragId ? <button type="button" className="on-text-knopf r-tasks-gut-tun" onClick={() => zuAuftrag(rueck.auftragId!)}>Ansehen ›</button> : null;
  const gut = (spur?: boolean) => rueck && <GutZeile key={`${rueck.n}${spur ? "s" : ""}`} r={rueck} zuKnopf={zu} spur={spur} tun={ansehen} />;
  // Die grüne Zeile in der Liste (Handy): am Platz des Eintrags, der gerade wegfiel — sonst vor dem betroffenen
  // (Nachprüfung 2: nach einem Fehler vor IHM, nicht vor der Nachbarin), sonst vor dem gewählten, sonst oben.
  const spurVor: string | null = !rueck ? null
    : rueck.index != null ? (rueck.index < eintraege.length ? eintraege[rueck.index].key : "ende")
      : rueckDa ? rueckKey
        : e ? e.key : null;

  if (laedt) return <LadeFlaeche />;
  if (!eintraege.length) {
    return (
      <>
        {fehler && <LadeFehler text={fehler} nochmal={nochmal} />}
        {!fehler && (
          <Karte className="r-tasks-leerkarte">
            {gut()}
            <Leer titel="Noch nichts erledigt." text="Abgehakte Aufgaben und erledigte Aufträge sammeln sich hier." />
          </Karte>
        )}
      </>
    );
  }
  const zeile = ({ x, geht }: { x: ErlEintrag; geht: boolean }, i: number) => {
    const an = !geht && x.key === gewaehlt && (!handy || besucht === x.key);
    const a = x.a; const v = x.v;
    const st = a ? auftragStatus(a) : null;
    const meta = a && st
      ? [a.artLabel || a.titel, `${st.text} ${zeit(a.erledigtAm)}`, st.grund ? (a.erledigtArt === "auto" ? `durch ${st.grund}` : st.grund) : null].filter(Boolean).join(" · ")
      : `erledigt ${zeit(v!.erledigtAm)}${v!.erledigtVon ? ` · ${v!.erledigtVon}` : ""}`;
    // Der Eintrag, der gerade geht („Wieder öffnen“): nur sein Bild, nicht bedienbar (Nachprüfung 1).
    if (geht) {
      return (
        <li key={`weg-${x.key}`} className="r-tasks-vzeile r-tasks-erl geht" aria-hidden="true" ref={festeHoehe}>
          <span className="r-tasks-erl-zeichen"><Zeichen d={HAKEN} groesse={13} strich={2.2} /></span>
          <div className="r-tasks-v-text"><span className="r-tasks-waehlen"><b>{a ? nameVon(a) : v!.text}</b></span><span className="r-tasks-v-meta">{meta}</span></div>
        </li>
      );
    }
    return (
      <Fragment key={x.key}>
        {spurVor === x.key && <li className="r-tasks-spur-zeile">{gut(true)}</li>}
        <li className={`r-tasks-vzeile r-tasks-erl${an ? " an" : ""}`} id={`erl-${x.key}`} style={{ ["--i" as any]: Math.min(i, 14) }}>
          <span className="r-tasks-erl-zeichen" aria-hidden="true"><Zeichen d={HAKEN} groesse={13} strich={2.2} /></span>
          <div className="r-tasks-v-text">
            <button type="button" className="r-tasks-waehlen" onClick={() => waehlen(x.key)} aria-current={an ? "true" : undefined} aria-controls="r-tasks-akte">
              <b>{a ? nameVon(a) : v!.text}</b>
            </button>
            <span className="r-tasks-v-meta">{meta}</span>
          </div>
        </li>
      </Fragment>
    );
  };
  const zeilenA = zeilen.filter((z) => z.x.a);
  const zeilenV = zeilen.filter((z) => z.x.v);
  return (
    <>
      {fehler && <LadeFehler text={fehler} nochmal={nochmal} />}
      <div className={`on-arbeitsplatz r-tasks-flaeche${akteOffen && e ? " akte-offen" : ""}`}>
        <section className="on-arbeitsplatz-liste r-tasks-liste" aria-label="Erledigt">
          <ListenKopf titel="Erledigt" zahl={eintraege.length} hinweis={`Aufträge der letzten ${tage} Tage und abgehakte Aufgaben.`} />
          <ul className="r-tasks-vliste" onKeyDown={pfeilTasten}>
            {spurVor === null && rueck && <li className="r-tasks-spur-zeile">{gut(true)}</li>}
            {zeilenA.length > 0 && <li className="r-tasks-gruppe">Aufträge</li>}
            {zeilenA.map((z, i) => zeile(z, i))}
            {zeilenV.length > 0 && <li className="r-tasks-gruppe">Aufgaben der Verwaltung</li>}
            {zeilenV.map((z, i) => zeile(z, zeilenA.length + i))}
            {spurVor === "ende" && <li className="r-tasks-spur-zeile">{gut(true)}</li>}
          </ul>
        </section>
        <section className="on-arbeitsplatz-akte r-tasks-akte" ref={akteRef} id="r-tasks-akte" aria-label="Gewählter erledigter Eintrag">
          <ZurueckKnopf onClick={() => setAkteOffen(false)} liste="Erledigt" />
          {gut()}
          {e?.v && <VermerkAkte key={e.key} v={e.v} akt={akt} />}
          {e?.a && (() => {
            const a = e.a!;
            const st = auftragStatus(a);
            const titelZeile = titelZeileVon(a);
            return (
              <div className="r-tasks-akte-innen" key={e.key}>
                <span className="on-auge">Auftrag · {st.text}</span>
                <h2 className="r-tasks-titel">{nameVon(a)}</h2>
                <p className="r-tasks-unter">{a.artLabel || a.titel}{titelZeile ? ` · ${titelZeile}` : ""}</p>
                <div className="r-tasks-chips">
                  <span className="on-marke-chip"><i className="on-punkt-farbe gruen" aria-hidden="true" />{st.text} {zeit(a.erledigtAm)}</span>
                  {st.grund && <span className="r-tasks-chip-leise">{a.erledigtArt === "auto" ? `durch ${st.grund}` : st.grund}</span>}
                  <span className="r-tasks-chip-leise">{eingangText(a.eingangAm ?? a.createdAt ?? null)}</span>
                </div>
                {a.ergebnis && a.erledigtArt !== "auto" && <div className="r-tasks-block"><h3>Ergebnis</h3><p>{a.ergebnis}</p></div>}
                <div className="r-tasks-knoepfe">
                  <button type="button" className="on-leise-knopf" disabled={busy === a.id} onClick={() => void wieder(a)}>
                    {busy === a.id ? "Öffne …" : "Wieder öffnen"}
                  </button>
                </div>
                {fehlerW?.id === a.id && <p className="on-fehlertext r-tasks-fehler" role="alert" ref={fehlerWRef} tabIndex={-1}>{fehlerW.text}</p>}
                <p className="r-tasks-tipp"><i className="on-punkt-farbe still" aria-hidden="true" />„Wieder öffnen“ holt den Auftrag zurück unter „Aufträge“ – mit einem Vermerk in der Zeitleiste.</p>
              </div>
            );
          })()}
        </section>
      </div>
    </>
  );
}

// ── Aufträge (E-028 → E-IT-F → E-567) ───────────────────────────────────────
//
// VORHER (E-IT-F): eine Liste, ein Klick klappte die Zeile auf (Akkordeon).
// NACHHER (E-567): links die Liste (Kunde · Art · Eingang · Status, „Akte“ und „Erledigt“ in jeder Zeile), rechts die
// Akte des gewählten Auftrags (Text, Strecke, Frage von Justin, alle Knöpfe, Formular, Zeitleiste). „Erledigt" nimmt
// die Zeile sofort heraus und wählt den nächsten. Wählen meldet wie bisher „gelesen“ — darum ist ohne Klick nichts gewählt.
type AuftraegeDaten = ReturnType<typeof useAuftraege>;

function Auftraege({ daten, onGeaendert, akteOffen, setAkteOffen, zuErledigt, entwuerfe }: {
  daten: AuftraegeDaten; onGeaendert: () => void; akteOffen: boolean; setAkteOffen: (an: boolean) => void; zuErledigt: () => void;
  entwuerfe: Entwuerfe;
}) {
  const meldenNeu = useMeldung();
  const handy = useHandy();
  const [richtung, setRichtungRoh] = useState<AuftragRichtung>(richtungLesen);
  const [offenId, setOffenId] = useState<number | null>(() => {
    try { const n = Number(new URLSearchParams(window.location.search).get("auftrag")); return n > 0 ? n : null; } catch { return null; }
  });
  const [busy, setBusy] = useState<number | null>(null);
  const [hinweis, setHinweis] = useState<string | null>(null);
  const [zeilenFehler, setZeilenFehler] = useState<{ id: number; text: string } | null>(null);
  // Nachprüfung 1: das Pflicht-Signal zählt mit. VORHER war es nur die Nummer des Auftrags — nach „Abbrechen“ (oder am
  // Handy nach „Liste“) änderte ein neuer Klick auf „Erledigt“ nichts mehr: gleiche Nummer, kein neuer Zustand, kein Feld.
  const [pflicht, setPflicht] = useState<{ id: number; n: number } | null>(null);
  const pflichtZahl = useRef(0); // zählt nur hoch — auch nach „Abbrechen“ ist jedes Signal ein neues
  const pflichtSignal = (id: number) => { pflichtZahl.current += 1; setPflicht({ id, n: pflichtZahl.current }); };
  // Verlangt der Server den Satz (ERGEBNIS_PFLICHT), gilt er für diesen Auftrag als Pflicht — Etikett und Knopf sagen das.
  const [serverPflicht, setServerPflicht] = useState<number[]>([]);
  const fokusNach = useRef<number | null>(null);
  const liste = daten.offen;
  const sortiert = useMemo(() => auftraegeSortieren(liste || [], richtung), [liste, richtung]);
  // E-567 (neu, nur Anzeige): bei langen Listen ein Filter über Kunde, Art und Titel — er blendet nur aus, er ändert nichts.
  const [suche, setSuche] = useState("");
  const sucheRef = useRef<HTMLInputElement>(null);
  const sucheLeeren = () => { setSuche(""); sucheRef.current?.focus(); };
  const zeigen = useMemo(() => {
    const t = suche.trim().toLowerCase();
    return t ? sortiert.filter((a) => [nameVon(a), a.kunde, a.ref, a.artLabel, a.titel, a.herkunft].filter(Boolean).join(" ").toLowerCase().includes(t)) : sortiert;
  }, [sortiert, suche]);
  // Nachprüfung 1: Zeilen, die wegfallen, gehen mit Bewegung (nur ohne Filter — der Filter blendet aus, er erledigt nichts).
  const mitAbgang = useAbgang(sortiert, (x) => x.id);
  // E-567 (nur Anzeige): Art und Zähler der Rückmeldung, der Einstieg über ?auftrag=.
  const [hinweisArt, setHinweisArt] = useState<"gut" | "info">("gut");
  const [hinweisZahl, setHinweisZahl] = useState(0);
  // Nachprüfung 1: der Platz der Zeile, die gerade wegfiel — dort steht am Handy die grüne Zeile (nicht an der nächsten).
  const [spurPlatz, setSpurPlatz] = useState<number | null>(null);
  // Am Handy ist nur die Zeile markiert, deren Akte offen war (nicht die, die nach „Erledigt“ nur vorgewählt ist).
  const [besucht, setBesucht] = useState<number | null>(null);
  const ausLink = useRef<number | null>(offenId);
  const linkGeprueft = useRef(false);
  const akteRef = useRef<HTMLElement>(null);
  const zeigeHinweis = (text: string, art: "gut" | "info" = "gut", platz: number | null = null) => {
    setHinweis(text); setHinweisArt(art); setHinweisZahl((n) => n + 1); setSpurPlatz(platz);
    meldenNeu(text, art === "gut" ? "gut" : "fehler");
  };
  const platzVon = (id: number) => { const i = zeigen.findIndex((x) => x.id === id); return i >= 0 ? i : null; };

  const setRichtung = (r: AuftragRichtung) => {
    setRichtungRoh(r);
    try { window.localStorage.setItem(RICHTUNG_SCHLUESSEL, r); } catch { /* nur bis zum Neuladen */ }
  };

  // Nach „Erledigt": am Rechner die nächste Zeile ins Bild holen und fokussieren (Tastatur: Enter öffnet).
  // Nachprüfung 1: Am Handy bleibt die Seite stehen — die grüne Zeile steht am Platz der erledigten Zeile, der Fokus geht
  // dorthin (in der offenen Akte: an die grüne Zeile oben). VORHER rollte die Seite zur nächsten Zeile weg.
  useEffect(() => {
    const id = fokusNach.current;
    if (!id) return;
    fokusNach.current = null;
    if (istHandy()) {
      document.querySelector<HTMLElement>(akteRef.current?.offsetParent ? "#r-tasks-akte > .r-tasks-gut" : "#r-tasks-spur")?.focus({ preventScroll: true });
      return;
    }
    const el = document.getElementById(`auftrag-${id}`);
    if (el) { el.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }); (el.querySelector(".ta-zeile-knopf") as HTMLElement | null)?.focus({ preventScroll: true }); }
  }, [offenId, sortiert]);

  // Nach jeder Rückmeldung steht sie im Bild: die Akte beginnt oben (dort steht sie), die gewählte Zeile bleibt in der
  // Liste sichtbar (auch wenn sie nach „Frage senden“ weiter nach unten gerutscht ist). Am Handy in der Liste: die Spur.
  useEffect(() => {
    if (!hinweisZahl) return;
    const art: ScrollBehavior = ohneBewegung() ? "auto" : "smooth";
    window.requestAnimationFrame(() => {
      const akte = akteRef.current;
      if (akte && akte.offsetParent) {
        if (akte.scrollTop > 0) akte.scrollTo({ top: 0, behavior: art });
        if (akte.getBoundingClientRect().top < 0) akte.scrollIntoView({ block: "start", behavior: art });
        if (!istHandy() && offenId) document.getElementById(`auftrag-${offenId}`)?.scrollIntoView({ block: "nearest", behavior: art });
      } else document.getElementById("r-tasks-spur")?.scrollIntoView({ block: "nearest", behavior: art });
    });
  }, [hinweisZahl]); // eslint-disable-line react-hooks/exhaustive-deps

  // Neue Wahl: die Akte beginnt oben. Nachprüfung 1: als Layout-Effekt — er läuft VOR den Effekten des Inhalts. VORHER lief
  // er danach und rollte ein eben geöffnetes Pflicht-Feld wieder aus dem Bild (Fokus im Feld, aber unsichtbar).
  useLayoutEffect(() => { const el = akteRef.current; if (el && el.scrollTop > 0) el.scrollTop = 0; }, [offenId]);
  // Einstieg über ?auftrag= (Dashboard, Akte-Leiste): die Zeile ins Bild holen — am Handy gleich die Akte.
  useEffect(() => {
    if (linkGeprueft.current || !liste || ausLink.current == null) return;
    linkGeprueft.current = true;
    const id = ausLink.current;
    // Nachprüfung 1: Gibt es den Auftrag nicht (mehr), sagt das auch am Handy eine Meldung (dort ist die Akte zu).
    if (!liste.some((x) => x.id === id)) { meldenNeu(LINK_FEHLT, "fehler"); return; }
    window.requestAnimationFrame(() => {
      if (istHandy()) { setBesucht(id); setAkteOffen(true); return; }
      const zeile = document.getElementById(`auftrag-${id}`);
      zeile?.scrollIntoView({ block: "nearest" });
      // Nachprüfung 1: der Fokus steht auf diesem Auftrag (nach „Ansehen ›“ fiel er vorher ins Leere).
      zeile?.querySelector<HTMLElement>(".r-tasks-waehlen")?.focus({ preventScroll: true });
    });
  }, [liste]); // eslint-disable-line react-hooks/exhaustive-deps
  // Verlangt „Erledigt“ einen Satz, öffnet sich am Handy die Akte mit dem Feld — bei JEDEM Klick (das Signal zählt).
  useEffect(() => { if (pflicht && istHandy()) { setBesucht(pflicht.id); setAkteOffen(true); } }, [pflicht?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  useZurueckZurZeile(akteOffen, offenId != null ? `auftrag-${offenId}` : null);
  useEffect(() => { if (akteOffen && liste && sortiert.length === 0) setAkteOffen(false); }, [akteOffen, liste, sortiert.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const naechsterAufklappen = (ohne: number[], vomServer?: { id: number } | null) => {
    const rest = (liste || []).filter((x) => !ohne.includes(x.id));
    const n = (vomServer && rest.some((x) => x.id === vomServer.id) ? rest.find((x) => x.id === vomServer.id) : null) ?? naechsterAuftrag(rest, ohne, richtung);
    setOffenId(n ? n.id : null);
    fokusNach.current = n ? n.id : null;
  };

  /** EIN Klick. Pflichtsatz (Frage im Verlauf, Recht, Lage-Auftrag): dann öffnet die Akte mit dem Satzfeld. */
  const erledigen = async (a: Auftrag, ergebnis?: string): Promise<boolean> => {
    if (a.ergebnisPflicht && !(ergebnis && ergebnis.trim().length >= 5)) { setOffenId(a.id); pflichtSignal(a.id); return false; }
    setBusy(a.id); setZeilenFehler(null); daten.sperre.current = true;
    const platz = platzVon(a.id); // der Platz der Zeile, bevor sie wegfällt (Nachprüfung 1)
    const r = await sicher(api(`/agent/auftraege/${a.id}/erledigt`, { method: "POST", body: JSON.stringify({ ergebnis: ergebnis ?? "", richtung }) }));
    setBusy(null); daten.sperre.current = false;
    if (!r.ok) {
      if (r.json?.code === "NICHT_BEI_DIR") { daten.entfernen(a.id); zeigeHinweis(r.json.error || "Dieser Auftrag liegt nicht mehr bei dir.", "info", platz); naechsterAufklappen([a.id]); return true; }
      if (r.json?.code === "ERGEBNIS_PFLICHT") { setOffenId(a.id); pflichtSignal(a.id); setServerPflicht((l) => (l.includes(a.id) ? l : [...l, a.id])); }
      const text = r.json?.error || "Das hat nicht geklappt.";
      setZeilenFehler({ id: a.id, text }); meldenNeu(text, "fehler");
      // Nachprüfung 1: Steht der Fehler unter der Zeile (nicht in der Akte), rollt er ins Bild — der Fokus geht zurück auf
      // „Erledigt“ dieser Zeile (nochmal versuchen mit Enter). In der Akte macht das der Inhalt selbst (zeigeFehler).
      if (r.json?.code !== "ERGEBNIS_PFLICHT" && (offenId !== a.id || (istHandy() && !akteOffen))) {
        window.requestAnimationFrame(() => {
          const zeile = document.getElementById(`auftrag-${a.id}`);
          zeile?.querySelector(".r-tasks-a-fehler")?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
          zeile?.querySelector<HTMLElement>(".ta-knopf")?.focus({ preventScroll: true });
        });
      }
      return false;
    }
    const todo: Auftrag | null = r.json?.todo ?? null;
    daten.alsErledigt(a.id, todo);
    const st = todo ? auftragStatus(todo) : null;
    zeigeHinweis(r.json?.schonErledigt
      ? `War schon erledigt${st?.grund ? ` – ${todo?.erledigtArt === "auto" ? "automatisch: " : ""}${st.grund}` : ""}: ${meldeName(a)}.`
      : `Erledigt: ${meldeName(a)}.`, "gut", platz);
    setPflicht(null);
    naechsterAufklappen([a.id], r.json?.naechster ?? null);
    onGeaendert(); geaendert();
    return true;
  };

  const waehlen = (id: number) => {
    setOffenId(id); if (pflicht?.id !== id) setPflicht(null);
    setHinweis(null); ausLink.current = null; setBesucht(id);
    // Nachprüfung 1: der alte Fehler eines ANDEREN Auftrags bleibt nicht unter dessen Zeile stehen.
    setZeilenFehler((z) => (z && z.id !== id ? null : z));
    if (istHandy()) setAkteOffen(true);
  };
  const schliessen = () => {
    const war = offenId;
    setOffenId(null); setPflicht(null); setAkteOffen(false); ausLink.current = null;
    // Nachprüfung 1: der Fokus geht zurück an die Zeile dieses Auftrags (VORHER fiel er ins Leere).
    window.requestAnimationFrame(() => document.querySelector<HTMLElement>(`#auftrag-${war} .r-tasks-waehlen`)?.focus({ preventScroll: true }));
  };

  if (liste === null && !daten.fehler) return <LadeFlaeche />;
  if (liste === null) return <LadeFehler text={daten.fehler || "Die Aufträge kamen nicht."} nochmal={() => daten.laden()} />;
  const gewaehlt = offenId != null ? sortiert.find((x) => x.id === offenId) ?? null : null;
  const ersteWartendeId = zeigen.find((x) => wartetAufJustin(x))?.id ?? null;
  const offenZahl = sortiert.filter((x) => !wartetAufJustin(x)).length;
  const gewaehltSichtbar = !!gewaehlt && zeigen.some((x) => x.id === gewaehlt.id);
  const rueck: Rueck = hinweis ? { text: hinweis, art: hinweisArt, n: hinweisZahl } : null;
  const hinweisZu = <button type="button" className="r-tasks-gut-zu" onClick={() => setHinweis(null)} aria-label="Hinweis schließen" title="Hinweis schließen"><Zeichen d={KREUZ} groesse={14} /></button>;
  // Die grüne Zeile in der Liste (am Handy zu sehen): am Platz der Zeile, die wegfiel — sonst vor der gewählten, sonst oben.
  const spurVor: number | "ende" | null = !rueck ? null
    : spurPlatz != null ? (spurPlatz < zeigen.length ? zeigen[spurPlatz].id : "ende")
      : gewaehltSichtbar ? gewaehlt!.id : null;
  const spurZeile = rueck ? <div className="r-tasks-spur-zeile" role="row"><span role="cell" aria-colspan={5}><GutZeile key={`${rueck.n}s`} r={rueck} zuKnopf={hinweisZu} spur /></span></div> : null;
  const zeilen = suche.trim() ? zeigen.map((x) => ({ x, geht: false })) : mitAbgang;

  if (sortiert.length === 0) {
    return (
      <>
        {daten.fehler && <LadeFehler text={daten.fehler} nochmal={() => daten.laden()} />}
        <Karte className="r-tasks-leerkarte">
          {rueck && <GutZeile key={rueck.n} r={rueck} zuKnopf={hinweisZu} />}
          <Leer titel="Nichts offen."
            text={daten.erledigt.length > 0 ? "Alles erledigt. Was du gemeldet hast, steht im Reiter „Erledigt“." : "Wenn Justin oder Mara dir einen Auftrag geben, steht er hier – mit Kunde, Art und Eingang."}
            knopf={daten.erledigt.length > 0 ? <button type="button" className="on-leise-knopf" onClick={zuErledigt}>Zu „Erledigt“</button> : undefined} />
        </Karte>
      </>
    );
  }
  return (
    <>
      {daten.fehler && <LadeFehler text={daten.fehler} nochmal={() => daten.laden()} />}
      <div className={`on-arbeitsplatz r-tasks-flaeche r-tasks-flaeche-auftraege${akteOffen ? " akte-offen" : ""}`}>
        <section className="on-arbeitsplatz-liste r-tasks-liste" aria-label="Offene Aufträge">
          {/* Mit Filter zählt groß, was zu sehen ist — klein steht, wie viele es insgesamt sind (Nachprüfung 1). */}
          <ListenKopf titel="Aufträge" zahl={suche.trim() ? zeigen.length : offenZahl} hinweis={suche.trim() ? `${zeigen.length} von ${sortiert.length} passen zum Filter.` : "Dringend zuerst, dann nach Eingang."} />
          <div className="on-segment r-tasks-sort" role="group" aria-label="Reihenfolge nach Eingang">
            <button type="button" aria-pressed={richtung === "alt"} className={richtung === "alt" ? "an" : ""} onClick={() => setRichtung("alt")}>Älteste zuerst</button>
            <button type="button" aria-pressed={richtung === "neu"} className={richtung === "neu" ? "an" : ""} onClick={() => setRichtung("neu")}>Neueste zuerst</button>
          </div>
          {(sortiert.length > 8 || suche) && (
            <label className="on-suchfeld r-tasks-suche">
              <Zeichen d={LUPE} groesse={16} />
              <input ref={sucheRef} type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Filtern: Kunde, Art oder Titel …" aria-label="Aufträge filtern (Kunde, Art oder Titel)" />
              {suche && <button type="button" className="r-tasks-suche-weg" onClick={sucheLeeren} aria-label="Filter löschen" title="Filter löschen"><Zeichen d={KREUZ} groesse={14} /></button>}
            </label>
          )}
          {/* Nachprüfung 1: Gibt es den Auftrag aus dem Link nicht (mehr), steht das am Handy über der Liste (die Akte ist zu). */}
          {handy && !akteOffen && offenId != null && !gewaehlt && <NichtMehrOffen ausLink={ausLink.current === offenId} zuErledigt={zuErledigt} />}
          {suche.trim() && zeigen.length === 0 && (
            <p className="r-tasks-nichts">Nichts gefunden für „{suche.trim()}“. <button type="button" className="on-text-knopf" onClick={sucheLeeren}>Filter löschen</button></p>
          )}
          <div className="r-tasks-tabelle" role="table" aria-label="Offene Aufträge" onKeyDown={pfeilTasten}>
            <div className="on-nur-leser" role="row">
              <span role="columnheader">Kunde</span><span role="columnheader">Art</span><span role="columnheader">Eingang</span><span role="columnheader">Status</span><span role="columnheader">Aktion</span>
            </div>
            {spurVor === null && spurZeile}
            {zeilen.map(({ x: a, geht }, i) => (geht
              ? <AuftragZeile key={`weg-${a.id}`} a={a} auf={false} busy={false} i={i} entwurf={false} fehler={null} onWaehlen={() => {}} onErledigen={async () => false} geht />
              : (
                <Fragment key={a.id}>
                  {spurVor === a.id && spurZeile}
                  {a.id === ersteWartendeId && <div className="r-tasks-trenner" role="row"><span role="cell" aria-colspan={5}>Wartet auf Justin</span></div>}
                  <AuftragZeile a={a} auf={offenId === a.id && (!handy || besucht === a.id)} busy={busy === a.id} i={i}
                    entwurf={entwuerfe.mit.includes(a.id) && !(offenId === a.id && (!handy || akteOffen))}
                    fehler={zeilenFehler?.id === a.id && (offenId !== a.id || (handy && !akteOffen)) ? zeilenFehler.text : null}
                    onWaehlen={() => waehlen(a.id)}
                    onErledigen={(ergebnis) => erledigen(a, ergebnis)} />
                </Fragment>
              )))}
            {spurVor === "ende" && spurZeile}
          </div>
        </section>
        <section className="on-arbeitsplatz-akte r-tasks-akte" ref={akteRef} id="r-tasks-akte" aria-label="Gewählter Auftrag">
          <ZurueckKnopf onClick={() => setAkteOffen(false)} liste="Aufträge" />
          {rueck && <GutZeile key={rueck.n} r={rueck} zuKnopf={hinweisZu} />}
          {offenId != null && !gewaehlt && <NichtMehrOffen ausLink={ausLink.current === offenId} zuErledigt={zuErledigt} />}
          {/* Am Handy ist die Akte in der Listenansicht zu — dann wird nichts geladen und nichts als „gelesen“ gemeldet. */}
          {gewaehlt && handy && !akteOffen ? null : gewaehlt ? (
            <AuftragInhalt key={gewaehlt.id} a={gewaehlt}
              pflicht={pflicht?.id === gewaehlt.id} pflichtN={pflicht?.id === gewaehlt.id ? pflicht.n : 0} serverPflicht={serverPflicht.includes(gewaehlt.id)}
              fehlerVonAussen={zeilenFehler?.id === gewaehlt.id ? zeilenFehler.text : null}
              onFehlerWeg={() => setZeilenFehler((z) => (z?.id === gewaehlt.id ? null : z))}
              onPflichtWeg={() => setPflicht((p) => (p?.id === gewaehlt.id ? null : p))}
              sperre={daten.sperre}
              entwurf={entwuerfe.holen(gewaehlt.id)} onEntwurf={entwuerfe.merken} busyErledigt={busy === gewaehlt.id}
              onErledigen={(ergebnis) => erledigen(gewaehlt, ergebnis)}
              onChange={(t) => daten.ersetzen(t)}
              onWeg={(naechster) => { setSpurPlatz(platzVon(gewaehlt.id)); daten.entfernen(gewaehlt.id); naechsterAufklappen([gewaehlt.id], naechster); onGeaendert(); geaendert(); }}
              onGeaendert={() => { onGeaendert(); geaendert(); }}
              melde={zeigeHinweis} onSchliessen={schliessen} />
          ) : (
            <AkteLeer titel="Wähle einen Auftrag aus der Liste." text="Dann steht hier alles dazu – mit allen Knöpfen."
              punkte={["„Erledigt“ schließt mit einem Klick.", "Muss ein Satz dazu, geht das Feld von selbst auf.", "Viele Aufträge erledigen sich selbst, sobald du in der Akte arbeitest. Den Grund siehst du unter „Erledigt“."]} />
          )}
        </section>
      </div>
    </>
  );
}

function AuftragZeile({ a, auf, busy, i, entwurf, fehler, onWaehlen, onErledigen, geht }: {
  a: Auftrag; auf: boolean; busy: boolean; i: number; entwurf: boolean; fehler: string | null;
  onWaehlen: () => void; onErledigen: (ergebnis?: string) => Promise<boolean>;
  /** Die Zeile geht gerade (erledigt, zurückgegeben): nur ihr Bild, nicht bedienbar (Nachprüfung 1). */
  geht?: boolean;
}) {
  const st = auftragStatus(a);
  const eingang = a.eingangAm ?? a.createdAt ?? null;
  const neueNachricht = !!a.neuSeit && !!eingang && new Date(a.neuSeit).getTime() - new Date(eingang).getTime() > 3_600_000;
  const akte = akteZiel(a);
  const name = nameVon(a);
  const kunde = kundeVon(a);
  const art = a.artLabel || a.titel;
  // Nachprüfung 1: Worum es geht, steht wieder in der Liste — sagt der Titel mehr als Kunde und Art, ist er die zweite
  // Zeile (die Art rückt in die Eingangszeile). Referenz und „+n weitere zu diesem Kunden“ stehen klein dabei (wie früher).
  const titelZeile = titelZeileVon(a);
  const teile: { t: string; fest?: boolean }[] = [
    ...(titelZeile ? [{ t: artMitHerkunft(a) }] : []), { t: `${eingangText(eingang)} · ${vorTagen(eingang)}` },
    ...(neueNachricht ? [{ t: `neue Nachricht ${berlinTagZeit(a.neuSeit!)}` }] : []),
    ...(a.ref && a.ref !== kunde ? [{ t: a.ref, fest: true }] : []), ...(a.weitereZumKunden ? [{ t: `+${a.weitereZumKunden} weitere zu diesem Kunden` }] : []),
  ];
  // Die Referenz bricht nie am Bindestrich um („FIAON-“ / „TEST-A1“).
  const unten = teile.map((x, n) => <Fragment key={n}>{n > 0 ? "\u00a0· " : ""}{x.fest ? <span className="r-tasks-fest">{x.t}</span> : x.t}</Fragment>);
  if (geht) {
    return (
      <div className="r-tasks-azeile geht" aria-hidden="true" ref={festeHoehe}>
        <span className="r-tasks-a-kunde"><i className={`on-punkt-farbe ${auftragPunkt(a)}`} /><span className="r-tasks-waehlen"><b>{name}</b></span></span>
        <span className="r-tasks-a-art">{titelZeile ?? artMitHerkunft(a)}</span>
        <span className="r-tasks-a-eingang">{unten}</span>
        <span className="r-tasks-a-status">{st.text}</span>
        <span className="r-tasks-a-tun">
          {akte && <span className="on-leise-knopf klein r-tasks-a-akte">Akte</span>}
          {a.status !== "wartet" && !a.frageOffen && <span className="ta-knopf klein"><Zeichen d={HAKEN} groesse={14} strich={2} />Erledigt</span>}
        </span>
      </div>
    );
  }
  return (
    <div className={`r-tasks-azeile${auf ? " an" : ""}`} role="row" id={`auftrag-${a.id}`} style={{ ["--i" as any]: Math.min(i, 14) }}>
      <span className="r-tasks-a-kunde" role="cell">
        <i className={`on-punkt-farbe ${auftragPunkt(a)}`} aria-hidden="true" />
        <button type="button" className="r-tasks-waehlen ta-zeile-knopf" onClick={onWaehlen} aria-current={auf ? "true" : undefined} aria-controls="r-tasks-akte">
          {!kunde && <span className="on-nur-leser">Ohne Kundenbezug: </span>}<b>{name}</b>
        </button>
      </span>
      <span className="r-tasks-a-art" role="cell">{titelZeile ?? artMitHerkunft(a)}</span>
      <span className="r-tasks-a-eingang" role="cell">{unten}</span>
      <span className="r-tasks-a-status" role="cell">{entwurf && <em className="r-tasks-entwurf">Entwurf</em>}<span>{st.text}</span></span>
      <span className="r-tasks-a-tun" role="cell">
        {akte && <Link href={akte} className="on-leise-knopf klein r-tasks-a-akte" aria-label={`Akte von ${kunde || "diesem Kunden"} öffnen`}>Akte</Link>}
        {a.status !== "wartet" && !a.frageOffen && (
          <button type="button" className="ta-knopf gut klein" disabled={busy} onClick={() => void onErledigen()} aria-label={`Auftrag ${art} für ${name} als erledigt melden`}>
            {busy ? "Sendet …" : <><Zeichen d={HAKEN} groesse={14} strich={2} />Erledigt</>}
          </button>
        )}
      </span>
      {fehler && <span className="r-tasks-a-fehler" role="cell"><span className="on-fehlertext" role="alert">{fehler}</span></span>}
    </div>
  );
}

// E-029 (24.08.2026) — der Inhalt eines Auftrags, seit E-567 in der Akte rechts.
//   · Hat Justin geschrieben und ich es noch nicht gelesen, sagt der Inhalt das oben; das Öffnen meldet „gesehen".
//   · Stellt Justin eine Frage, steht sie als Zeile da, MIT Antwort-Knopf.
//   · „Erledigt" verlangt den Ergebnis-Satz nur, wenn eine Frage im Spiel war oder die Art es verlangt
//     (ergebnisPflicht vom Server) — sonst ist er freiwillig.
// E-IT-F: Beim Öffnen kommt der ganze Auftrag (voller Text, ganze Zeitleiste) — die Liste trägt nur das Nötige.
// Gleiche Systemzeilen hintereinander werden gefaltet.
function AuftragInhalt({ a, pflicht, pflichtN, serverPflicht, fehlerVonAussen, onFehlerWeg, onPflichtWeg, sperre, entwurf, onEntwurf, busyErledigt, onErledigen, onChange, onWeg, onGeaendert, melde, onSchliessen }: {
  a: Auftrag; pflicht: boolean; pflichtN: number; serverPflicht: boolean; fehlerVonAussen: string | null;
  onFehlerWeg: () => void; onPflichtWeg: () => void; sperre: { current: boolean };
  entwurf: Entwurf | null; onEntwurf: (id: number, e: Entwurf | null) => void; busyErledigt: boolean;
  onErledigen: (ergebnis?: string) => Promise<boolean>; onChange: (t: Auftrag) => void;
  onWeg: (naechster?: { id: number } | null) => void; onGeaendert: () => void;
  melde: (text: string, art?: "gut" | "info") => void; onSchliessen: () => void;
}) {
  const meldenNeu = useMeldung();
  // E-567: der Entwurf bleibt je Auftrag stehen. Nachprüfung 1: je Formular ein eigener Text — kommt „Erledigt“ mit
  // Pflicht-Satz, öffnet das Ergebnis-Feld mit SEINEM Text (eine angefangene Notiz landet nie im Feld „Dein Satz“).
  const texte = useRef<Partial<Record<FormArt, string>>>({ ...(entwurf?.texte ?? {}) });
  const start: Modus = pflicht ? "ergebnis" : entwurf?.modus ?? null;
  const [modus, setModusRoh] = useState<Modus>(start);
  const [text, setTextRoh] = useState(start ? texte.current[start] ?? "" : "");
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [voll, setVoll] = useState<Auftrag | null>(null);
  const [zeitleisteAuf, setZeitleisteAuf] = useState(a.neuFuerAgent > 0 || a.frageAnAgent || a.status === "wartet");
  // E-567: Was beim Öffnen neu war, bleibt als „neu“ stehen — das Öffnen meldet sofort „gelesen“ (vorher verschwand die Zeile gleich wieder).
  const [neuBeimOeffnen] = useState(a.neuFuerAgent);
  // Nachprüfung 1: Ein Zähler holt das Formular ins Bild und setzt den Fokus ins Feld — bei jedem Öffnen per Knopf und bei
  // jedem Pflicht-Signal. Ein Entwurf, der beim Wechsel einfach wieder dasteht, rollt nicht und greift nicht nach dem Fokus.
  const [formZeigen, setFormZeigen] = useState(pflicht ? 1 : 0);
  const pflichtGesehen = useRef(pflichtN);
  /** Welcher Knopf das Formular geöffnet hat — „Abbrechen“ gibt ihm den Fokus zurück. */
  const oeffner = useRef<string>(pflicht ? "erledigt" : start ?? "");
  const fokusDanach = useRef<"oeffner" | "gut" | null>(null);
  const z = voll ?? a;
  const formRef = useRef<HTMLDivElement>(null);
  const feldRef = useRef<HTMLTextAreaElement>(null);
  const knoepfeRef = useRef<HTMLDivElement>(null);
  const knopfFehlerRef = useRef<HTMLParagraphElement>(null);

  /** Tippen: der Text gehört zum offenen Formular. Ein alter Fehler verschwindet, sobald man weiterschreibt. */
  const setText = (t: string) => {
    setTextRoh(t);
    if (modus) texte.current[modus] = t;
    if (fehler) setFehler(null);
    if (fehlerVonAussen) onFehlerWeg();
  };
  /** Öffnet ein Formular (null schließt). Nachprüfung 1: ein alter Fehler gehört nie zum neuen Formular. */
  const setModus = (m: Modus) => {
    if (modus) texte.current[modus] = text;
    setModusRoh(m);
    setTextRoh(m ? texte.current[m] ?? "" : "");
    setFehler(null);
    if (fehlerVonAussen) onFehlerWeg();
    if (m) { oeffner.current = m; setFormZeigen((n) => n + 1); }
  };
  /** „Abbrechen“: Formular zu, sein Text weg — der Fokus geht an den Knopf zurück, der es geöffnet hat. */
  const abbrechen = () => {
    if (modus) delete texte.current[modus];
    fokusDanach.current = "oeffner";
    setModusRoh(null); setTextRoh(""); setFehler(null);
    if (fehlerVonAussen) onFehlerWeg();
    onPflichtWeg();
  };

  // Jedes neue Pflicht-Signal (Klick auf „Erledigt“) öffnet das Ergebnis-Feld und holt es ins Bild — auch nach „Abbrechen“.
  useEffect(() => {
    if (!pflichtN || pflichtN === pflichtGesehen.current) return;
    pflichtGesehen.current = pflichtN;
    if (modus !== "ergebnis") { if (modus) texte.current[modus] = text; setModusRoh("ergebnis"); setTextRoh(texte.current.ergebnis ?? ""); }
    oeffner.current = "erledigt";
    setFormZeigen((n) => n + 1);
  }, [pflichtN]); // eslint-disable-line react-hooks/exhaustive-deps
  // Solange ein Formular offen ist, lädt die Liste nicht neu (die Zeile springt sonst unter dem Finger weg).
  useEffect(() => { sperre.current = !!modus; return () => { sperre.current = false; }; }, [modus, sperre]);
  // E-567: der Entwurf bleibt je Auftrag stehen — ein Wechsel zu einem anderen Auftrag (oder Reiter) löscht nichts mehr.
  useEffect(() => { onEntwurf(a.id, { modus, texte: { ...texte.current } }); }, [modus, text]); // eslint-disable-line react-hooks/exhaustive-deps
  // Öffnet sich das Formular, steht es im Bild, der Fokus im Feld. (Die Akte rollt vorher nach oben — Layout-Effekt im Eltern-Teil.)
  useEffect(() => {
    if (!formZeigen || !modus) return;
    formRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
    feldRef.current?.focus({ preventScroll: true });
  }, [formZeigen]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nach dem Schließen: der Fokus fällt nicht ins Leere — an den Knopf, der geöffnet hat, oder an die grüne Zeile oben.
  useEffect(() => {
    if (modus || !fokusDanach.current) return;
    const ziel = fokusDanach.current; fokusDanach.current = null;
    if (ziel === "gut") { document.querySelector<HTMLElement>("#r-tasks-akte > .r-tasks-gut")?.focus({ preventScroll: true }); return; }
    const k = knoepfeRef.current;
    (k?.querySelector<HTMLElement>(`[data-oeffnet="${oeffner.current}"]`) ?? k?.querySelector<HTMLElement>("button, a"))?.focus({ preventScroll: true });
  }, [modus]);
  // Ein Fehler steht am Knopf oder am Feld — dorthin scrollen, das Feld in den Fokus.
  useEffect(() => { if (fehler || fehlerVonAussen) zeigeFehler(modus ? formRef.current : knopfFehlerRef.current); }, [fehler, fehlerVonAussen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Den ganzen Auftrag laden — und „gesehen" melden (Marke „Neu" fällt, wie beim Aufklappen der Zeitleiste).
  useEffect(() => {
    let lebt = true;
    void sicher(api(`/agent/auftraege/${a.id}`)).then((r) => { if (lebt && r.ok && r.json?.todo) setVoll(r.json.todo); });
    if (a.neuFuerAgent > 0 || a.ungelesen) {
      void sicher(api(`/agent/auftraege/${a.id}/gelesen`, { method: "POST" })).then((r) => { if (lebt && r.ok && r.json?.todo) { onChange({ ...r.json.todo, zeitleiste: a.zeitleiste }); } });
    }
    return () => { lebt = false; };
  }, [a.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const tun = async (pfad: string, body?: any) => {
    setBusy(true); setFehler(null);
    const r = await sicher(api(`/agent/auftraege/${a.id}/${pfad}`, { method: "POST", body: body ? JSON.stringify(body) : undefined }));
    setBusy(false);
    if (!r.ok) {
      // E-567: VORHER verschwand die Zeile hier stumm (liegt nicht mehr bei dir / schon erledigt) — jetzt mit einem Satz.
      if (r.json?.code === "NICHT_BEI_DIR") { melde(r.json?.error || "Dieser Auftrag liegt nicht mehr bei dir.", "info"); onWeg(null); return; }
      if (r.json?.todo) {
        if (r.json.todo.status === "erledigt") { melde(r.json?.error || "Dieser Auftrag ist schon erledigt.", "info"); onChange(r.json.todo); return; }
        onChange(r.json.todo);
      }
      const t = r.json?.error || "Das hat nicht geklappt.";
      setFehler(t); meldenNeu(t, "fehler"); return;
    }
    const war = modus;
    if (war) delete texte.current[war];
    setModusRoh(null); setTextRoh("");
    // Nachprüfung 1: nach dem Erfolg steht kein alter Fehler mehr unter den Knöpfen.
    if (fehlerVonAussen) onFehlerWeg();
    if (pfad === "zurueck") { melde(`Zurückgegeben: ${meldeName(a)} – der Auftrag liegt wieder bei Justin.`); onWeg(r.json?.naechster ?? null); return; }
    if (r.json?.todo) { setVoll(r.json.todo); onChange(r.json.todo); }
    melde(war === "frage" ? "Deine Frage ist bei Justin. Der Auftrag wartet, bis er antwortet." : war === "antwort" ? "Deine Antwort ist bei Justin." : "Notiz gespeichert – sie steht in der Zeitleiste.");
    fokusDanach.current = "gut";
    if (war === "kommentar") setZeitleisteAuf(true);
    onGeaendert();
  };

  const melden = async () => {
    setBusy(true); setFehler(null);
    const ok = await onErledigen(text.trim());
    setBusy(false);
    if (ok) { delete texte.current.ergebnis; setModusRoh(null); setTextRoh(""); }
  };

  const zl = z.zeitleiste || [];
  const letzteFrage = z.frageOffen ? [...zl].reverse().find((b) => b.art === "frage" && b.autorArt === "agent") : null;
  const frageVonJustin = z.frageAnAgent ? [...zl].reverse().find((b) => b.art === "frage" && b.autorArt === "betreiber") : null;
  const letzteAntwort = neuBeimOeffnen > 0 ? [...zl].reverse().find((b) => b.autorArt === "betreiber") : null;
  // Freiwilliger Satz: leer abschicken ist erlaubt. Pflicht: mindestens ein Satz.
  // Nachprüfung 1: Hat der Server den Satz verlangt (ERGEBNIS_PFLICHT), gilt er hier auch als Pflicht — dieselbe Grenze wie
  // auf dem Server (5 Zeichen). VORHER stand dann „Erledigt ohne Satz“ auf einem Knopf, der genauso wieder scheiterte.
  const pflichtSatz = z.ergebnisPflicht || serverPflicht;
  const mindest = modus === "ergebnis" ? (pflichtSatz ? 5 : 0) : modus === "kommentar" || modus === "antwort" ? 2 : 3;
  // E-553 (08.12.2026): ein Team-PDF hängt relativ an der Aufgabe — der Link passt so immer zum angemeldeten Host.
  // Nachbesserung 2: streng wie teamDateiIdAusLink (nur Ziffern am Ende) — und unabhängig davon, ob die Aufgabe einen Kunden hat.
  const teamPdf = !!z.link && /^\/api\/fiaon\/agent\/team-datei\/[1-9][0-9]{0,9}$/.test(z.link);
  const linkOk = !!z.link && (z.link.startsWith("http") || z.link.startsWith("/agent") || teamPdf);
  const vorgang = !!z.link && z.link.startsWith("/agent/app-vorgaenge/");
  const gefaltet = falten(zl);
  const st = auftragStatus(z);
  const eingang = z.eingangAm ?? z.createdAt ?? null;
  const neueNachricht = !!z.neuSeit && !!eingang && new Date(z.neuSeit).getTime() - new Date(eingang).getTime() > 3_600_000;
  const akte = akteZiel(a);
  const kannErledigen = z.status !== "wartet" && !z.frageOffen;
  const frageImSpiel = !!(z.frageOffen || z.frageAnAgent || zl.some((b) => b.art === "frage"));
  // Nachprüfung 1: Ein Fehler von außen („Erledigt“ in der Zeile scheiterte) gehört ans Ergebnis-Feld — sonst steht er unter
  // den Knöpfen. In einem anderen Formular (Notiz, Frage …) markiert er nie das leere Feld als falsch.
  const fehlerText = fehler || fehlerVonAussen;
  const feldFehler = fehler || (modus === "ergebnis" ? fehlerVonAussen : null);
  const laenge = text.trim().length;
  const feldHinweis = modus === "ergebnis" && !pflichtSatz && laenge === 1 ? "Ein Zeichen ist zu wenig – schreib etwas mehr oder lass das Feld leer."
    : laenge < mindest ? `Mindestens ${mindest} Zeichen${laenge ? ` – noch ${mindest - laenge}` : ""}.` : null;
  const etikett = modus === "ergebnis" ? (pflichtSatz ? "Dein Satz (Pflicht)" : "Dein Satz (freiwillig)")
    : modus === "frage" ? "Deine Frage an Justin" : modus === "antwort" ? "Deine Antwort an Justin" : modus === "zurueck" ? "Dein Grund" : "Deine Notiz";
  // Die Lage zuerst (Nachprüfung 1): „Justin fragt dich“ steht direkt unter dem Titel — nicht erst nach Text und Strecke.
  const lage = (
    <>
      {frageVonJustin && (
        <p className="r-tasks-lage">
          <i className="on-punkt-farbe warn" aria-hidden="true" />
          <span>
            <b>Justin fragt dich:</b> „{frageVonJustin.text}“
            {/* Die Antwort gleich an der Frage (derselbe Weg wie „Justin antworten“ unten) — am Handy ohne Suchen. */}
            {!modus && <>{" "}<button type="button" className="on-text-knopf r-tasks-lage-tun" disabled={busy} onClick={() => setModus("antwort")}>Antworten ›</button></>}
          </span>
        </p>
      )}
      {!frageVonJustin && letzteAntwort && <p className="r-tasks-lage"><i className="on-punkt-farbe blau" aria-hidden="true" /><span><b>Neu von Justin:</b> „{letzteAntwort.text}“</span></p>}
      {letzteFrage && <p className="r-tasks-lage"><i className="on-punkt-farbe still" aria-hidden="true" /><span><b>Deine Frage ist bei Justin:</b> „{letzteFrage.text}“ – sobald er antwortet, läuft der Auftrag weiter.</span></p>}
      {z.wiederOffenAm && z.wiederOffenGrund && <p className="r-tasks-lage"><i className="on-punkt-farbe blau" aria-hidden="true" /><span><b>Wieder offen:</b> {z.wiederOffenGrund}</span></p>}
    </>
  );

  return (
    <div className="r-tasks-akte-innen" id={`auftrag-${a.id}-inhalt`}>
      <div className="r-tasks-akte-kopf">
        <span className="on-auge">{Array.from(new Set([z.artLabel || "Auftrag", z.herkunft].filter(Boolean))).join(" · ").replace(/-/g, "\u2011")}</span>
        <button type="button" className="r-tasks-schliessen" onClick={onSchliessen} aria-label="Auftrag schließen" title="Auftrag schließen"><Zeichen d={KREUZ} groesse={15} /></button>
      </div>
      <h2 className="r-tasks-titel">{z.titel}</h2>
      {(z.kunde || z.ref) && <p className="r-tasks-kunde">Kunde: <b>{z.kunde || z.ref}</b>{z.kunde && z.ref ? ` · ${z.ref}` : ""}</p>}
      <div className="r-tasks-chips">
        <span className="on-marke-chip"><i className={`on-punkt-farbe ${statusPunkt(z)}`} aria-hidden="true" />{st.text}</span>
        {z.dringend && <span className="on-marke-chip"><i className="on-punkt-farbe rot" aria-hidden="true" />dringend</span>}
        <span className="r-tasks-chip-leise">{eingangText(eingang)} · {vorTagen(eingang)}</span>
        {neueNachricht && <span className="r-tasks-chip-leise">neue Nachricht {berlinTagZeit(z.neuSeit!)}</span>}
        {!!z.weitereZumKunden && <span className="r-tasks-chip-leise">+{z.weitereZumKunden} weitere zu diesem Kunden</span>}
        {!!z.wiederOffenZahl && <span className="r-tasks-chip-leise">{z.wiederOffenZahl}× wieder geöffnet</span>}
      </div>
      {lage}
      {z.kundeTelefon && (
        <a href={`tel:${z.kundeTelefon}`} className="on-leise-knopf klein r-tasks-tel" aria-label={`${z.kunde || "Kunden"} anrufen: ${z.kundeTelefon}`}>
          <Zeichen d={TELEFON} groesse={14} />{z.kundeTelefon}
        </a>
      )}
      {z.text && <p className="r-tasks-text">{z.text}</p>}
      {/* 06.09.2026: Aufträge aus dem Kundenbereich tragen den Link auf die Vorgangsseite. E-567: Wege ins Office per App-Navigation. */}
      {teamPdf || (linkOk && (!z.personId || vorgang)) ? (
        z.link!.startsWith("/agent")
          ? <Link href={z.link!} className="on-leise-knopf r-tasks-link"><Zeichen d={EXTERN} groesse={14} />{vorgang ? "Vorgang öffnen" : "Öffnen"}</Link>
          : <a href={z.link!} target={z.link!.startsWith("http") || teamPdf ? "_blank" : undefined} rel="noreferrer" className="on-leise-knopf r-tasks-link"><Zeichen d={EXTERN} groesse={14} />{vorgang ? "Vorgang öffnen" : teamPdf ? "PDF öffnen" : "Öffnen"}</a>
      ) : null}
      {/* 07.09.2026 (Justin): die Strecke — was genau tun, wo, und was am Ende. */}
      {z.strecke && z.strecke.length > 0 && (
        <div className="r-tasks-block">
          <h3>So gehst du vor</h3>
          <ol className="r-tasks-strecke">{z.strecke.map((sch, i) => <li key={i}><span aria-hidden="true">{i + 1}</span>{sch}</li>)}</ol>
        </div>
      )}

      {!modus && (
        <>
          <div className="r-tasks-knoepfe" ref={knoepfeRef}>
            {z.frageAnAgent && <button type="button" className="on-knopf" data-oeffnet="antwort" disabled={busy} onClick={() => setModus("antwort")}>Justin antworten</button>}
            {kannErledigen && (
              <button type="button" className={z.frageAnAgent ? "on-leise-knopf" : "on-knopf"} data-oeffnet="erledigt" disabled={busy || busyErledigt} onClick={() => void onErledigen()}>
                {busyErledigt ? "Sendet …" : "Erledigt"}
              </button>
            )}
            {akte && <Link href={akte} className="on-leise-knopf">Akte öffnen</Link>}
            {kannErledigen && <button type="button" className="on-leise-knopf" data-oeffnet="ergebnis" disabled={busy} onClick={() => setModus("ergebnis")}>Erledigt mit Satz</button>}
            {!z.frageOffen && !z.frageAnAgent && <button type="button" className="on-leise-knopf" data-oeffnet="frage" disabled={busy} onClick={() => setModus("frage")}>Rückfrage an Justin</button>}
            <button type="button" className="on-leise-knopf" data-oeffnet="kommentar" disabled={busy} onClick={() => setModus("kommentar")}>Notiz schreiben</button>
            <button type="button" className="on-leise-knopf" data-oeffnet="zurueck" disabled={busy} onClick={() => setModus("zurueck")}>An Justin zurückgeben</button>
          </div>
          {fehlerText && <p className="on-fehlertext r-tasks-fehler" role="alert" ref={knopfFehlerRef} tabIndex={-1}>{fehlerText}</p>}
        </>
      )}
      {modus && (
        <div className="r-tasks-form" ref={formRef}>
          <h3>{FORM_TITEL[modus]}</h3>
          <p className="r-tasks-form-hinweis">
            {modus === "frage" && "Was musst du wissen, um weiterzumachen? Die Frage geht sofort an Justin; der Auftrag wartet so lange."}
            {modus === "antwort" && "Deine Antwort geht direkt an Justin und steht in der Zeitleiste, die er sieht."}
            {modus === "ergebnis" && (pflichtSatz
              ? (frageImSpiel
                ? "Zu diesem Auftrag gab es eine Frage – halte bitte in einem Satz fest, wie sie ausgegangen ist. Justin liest genau das."
                : z.zustand
                  ? "Halte bitte in einem Satz fest, was geklärt ist (z. B. neue Adresse eingetragen, Kunde erreicht) – sonst meldet sich der Auftrag wieder."
                  : "Zu diesem Auftrag gehört ein Satz, was du veranlasst hast (z. B. bei Kündigung, Widerruf, Beschwerde oder einer gemeldeten Zahlung). Justin liest genau das.")
              : "Was hast du gemacht? Ein Satz genügt, und er ist freiwillig – du kannst auch direkt melden.")}
            {modus === "zurueck" && "Warum kannst du den Auftrag nicht übernehmen? Er geht mit deiner Begründung zurück an Justin."}
            {modus === "kommentar" && "Eine Notiz für die Zeitleiste – Justin sieht sie, der Auftrag läuft weiter."}
          </p>
          {/* E-397: Schnell-Gründe — ein Tipp füllt den Satz (Pflicht erfüllt), Freitext geht weiterhin. */}
          {modus === "ergebnis" && !!z.schnellGruende?.length && !frageImSpiel && (
            <div className="on-wahl r-tasks-schnell" role="group" aria-label="Schnell-Gründe – ein Tipp füllt den Satz" data-fiaon="schnell-gruende">
              {z.schnellGruende.map((g) => <button key={g} type="button" aria-pressed={text === g} onClick={() => setText(g)}>{g}</button>)}
            </div>
          )}
          <label className="on-feld">
            <span>{etikett}</span>
            {/* Nachprüfung 1: kein autoFocus mehr — den Fokus setzt das Öffnen selbst (ein Entwurf greift beim Wechsel nicht danach). */}
            <textarea ref={feldRef} className="on-eingabe" rows={3} value={text} onChange={(e) => setText(e.target.value)} aria-invalid={feldFehler ? true : undefined}
              placeholder={modus === "frage" ? "Deine Frage …" : modus === "antwort" ? "Deine Antwort …" : modus === "ergebnis" ? (pflichtSatz ? "Das Ergebnis …" : "Was hast du gemacht? (freiwillig)") : modus === "zurueck" ? "Der Grund …" : "Deine Notiz …"} />
            {feldHinweis && !feldFehler && <small>{feldHinweis}</small>}
          </label>
          {feldFehler && <p className="on-fehlertext r-tasks-fehler" role="alert">{feldFehler}</p>}
          <div className="r-tasks-form-reihe">
            <button type="button" className="on-knopf" disabled={busy || text.trim().length < mindest}
              onClick={() => (modus === "ergebnis" ? void melden() : void tun(
                modus === "antwort" ? "kommentar" : modus,
                modus === "frage" ? { text } : modus === "zurueck" ? { grund: text } : { text },
              ))}>
              {busy ? "Sendet …" : modus === "frage" ? "Frage senden" : modus === "antwort" ? "Antwort senden" : modus === "ergebnis" ? (text.trim() || pflichtSatz ? "Als erledigt melden" : "Erledigt ohne Satz") : modus === "zurueck" ? "An Justin zurückgeben" : "Notiz speichern"}
            </button>
            <button type="button" className="on-leise-knopf" onClick={abbrechen}>Abbrechen</button>
          </div>
          {/* Ein Fehler von „Erledigt“ in der Zeile, während hier ein anderes Formular offen ist: unter den Knöpfen, nicht am Feld. */}
          {!feldFehler && fehlerText && <p className="on-fehlertext r-tasks-fehler" role="alert">{fehlerText}</p>}
        </div>
      )}
      <button type="button" className={`r-tasks-zl-knopf${zeitleisteAuf ? " auf" : ""}`} onClick={() => setZeitleisteAuf((v) => !v)} aria-expanded={zeitleisteAuf} aria-controls={`auftrag-${a.id}-zl`}>
        <Zeichen d={PFEIL_UNTEN} groesse={15} className="r-tasks-zl-pfeil" />
        Zeitleiste{z.beitraege || zl.length ? ` (${Math.max(Number(z.beitraege || 0), zl.length)})` : ""}
        {neuBeimOeffnen > 0 && <em className="r-tasks-neu-marke"><i className="on-punkt-farbe blau" aria-hidden="true" />{neuBeimOeffnen} neu</em>}
      </button>
      {zeitleisteAuf && (
        <div className="r-tasks-zeitleiste" id={`auftrag-${a.id}-zl`}>
          <div className="r-tasks-blase system">{eingangText(z.eingangAm ?? z.createdAt ?? null)}{z.delegiertAm ? ` · übergeben ${zeit(z.delegiertAm)}` : ""}</div>
          {!voll && a.zeitleisteGekuerzt && <div className="r-tasks-blase system">Lade die ganze Zeitleiste …</div>}
          {gefaltet.map(({ b, mal }) => (
            <div key={b.id} className={`r-tasks-blase ${b.autorArt}${b.art === "frage" || b.art === "ergebnis" ? ` ${b.art}` : ""}`}>
              {b.art === "frage" && <strong>{b.autorArt === "agent" ? "Deine Frage" : "Frage von Justin"}</strong>}
              {b.art === "antwort" && <strong>{b.autorArt === "agent" ? "Deine Antwort" : "Antwort von Justin"}</strong>}
              {b.art === "ergebnis" && <strong>Ergebnis</strong>}
              {mal > 1 ? `${mal}× derselbe Hinweis: ` : ""}{b.text}
              <small>{b.autorArt === "agent" ? "Du" : b.autorName} · {zeit(b.am)}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Aufeinanderfolgende gleiche Systemzeilen zu einer zusammenfassen (nichts wird gelöscht — nur gefaltet). */
function falten(zl: Beitrag[]): { b: Beitrag; mal: number }[] {
  const aus: { b: Beitrag; mal: number }[] = [];
  for (const b of zl) {
    const vor = aus[aus.length - 1];
    if (vor && b.autorArt === "system" && vor.b.autorArt === "system" && vor.b.text === b.text) { vor.mal += 1; vor.b = b; continue; }
    aus.push({ b, mal: 1 });
  }
  return aus;
}
