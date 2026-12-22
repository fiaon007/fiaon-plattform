// ═══════════════════════════════════════════════════════════════════════════
// /agent/onboarding — Raum „Onboarding“ (24.08.2026, Plan §20 / E-051)
//
// VORHER: Die Startgespräche lebten als Reiter im Calendar — Kennzahl-Kacheln
// ohne Wirkung, „Wartet auf Gespräch 374“ (global statt eigene), und der Raum,
// in dem der Mitarbeiter sein Onboarding MACHT, existierte nicht.
// NACHHER: Dieser Raum führt durch die Onboarding-Termine:
//   · Fokus-Karte „Dein nächstes Onboarding“ mit Countdown, Kunde, Lage-
//     Kurzzeile und großem „Gespräch führen“ (OnboardingCockpit).
//   · Kacheln = Filter (heute geplant · heute erledigt · nicht erschienen ·
//     wartet auf Gespräch) — Klick filtert die Liste darunter. Die Zahlen
//     rechnet der Server seit E-051 auf die EIGENEN Kunden (Rolle agent).
//   · Ziel-Leiste: Er weiß, was er als Nächstes tut, und ist freigeschaltet (09.12.2026, E-472 — vorher
//     „74-€-Auskunftszahlung (10 € Bonus) und Aktivierung“; seit E-365 ist die Bonitätsauswertung für neue
//     Paketkunden enthalten, die 10 € gibt es nur, wenn die Akte einen Preis zeigt und er sie kauft).
//   · Komplette Sektion aus calendar.tsx übernommen: Offen/Erledigt/Wartende,
//     Nachtragen/Nicht erschienen/Einladung, Notiz + Verlauf, Wartende
//     einladen/anrufen, ZusageTafel bei 403.
//
// ── E-567 (09.12.2026): im neuen Office-Stil ───────────────────────────────
// Auftrag des Inhabers: „Mischung aus B und C … nichts Blaues … jeder Knopf, jedes Eingabefeld … achte auf Scrollfehler“.
// VORHER: dunkle Glasfläche mit blauen Verläufen; fast jede Rückmeldung stand in EINER Zeile ganz oben (4,5 s), während
//   man unten an einer Terminkarte klickte; „Wartende ansehen“ schaltete weit unten um, ohne hinzurollen; ein Ladefehler
//   hatte keinen Knopf und widersprach der leeren Liste; „Nachtragen: geführt“ schaltete still frei; das Cockpit hatte
//   keinen sichtbaren Schließen-Knopf; „Doku nachtragen“ startete ohne den gespeicherten Agenda-Stand.
// NACHHER: oben ein Satz, daneben die EINE dunkle Karte „Als Nächstes“ und Kacheln mit je einer dünnen Zahl (C);
//   darunter der Arbeitsplatz (B): links die Liste nach Tagen, rechts die Akte des gewählten Termins mit ALLEN Knöpfen
//   (Gespräch führen, Anrufen, Akte, Gespräch fand statt, Kunde nicht erschienen, Einladung, Lage, Notiz, Verlauf).
//   Wartende im selben Arbeitsplatz (Filter, Leitung: Haken + Sammelversand mit Vorschau im Dialog).
//   Jede Rückmeldung steht im Bild (useMeldung) UND an der Stelle der Arbeit (oben in der Akte bzw. über der Liste,
//   wenn die Zeile danach weg ist — dann rückt die nächste nach). Am Handy: Liste → Akte mit „Zurück“.
//   Logik unverändert: dieselben Aufrufe (Pfad, Methode, Körper), Prüfungen, ?person=, Zusage-Weg, Sammel-Stand.
//   Neu nur: Netzfehler werden als Satz gezeigt statt still zu hängen; der Cockpit bekommt agendaStand mit (E-120).
//
// Daten:    GET  /agent/onboarding/termine · /kennzahlen · /wartende
//           GET  /agent/onboarding/person/:id/verlauf · /lage
// Aktionen: POST /agent/onboarding/termine/:id/ergebnis { ergebnis, notiz }
//           POST /agent/onboarding/person/:id/notiz { notiz } · /einladung
//           POST /agent/onboarding/wartende/:id/einladung
//           POST /agent/onboarding/wartende/einladen (E-184: Sammelversand der Leitung)
// Anruf: Ereignis `fiaon-anrufen`. Akte: /agent/kunden?person=<ID>.
// Datei heißt onboarding-raum.tsx, weil onboarding.tsx das Vertrags-Gate ist.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "wouter";
import { Phone, ExternalLink, Headset, ChevronRight, X, RotateCw, Copy } from "lucide-react";
import { AgentShell, api } from "./shared";
import { ZusageTafel } from "./vertrieb-zusage";
import { LageTafel } from "./vertrieb-service";
import { OnboardingCockpit } from "@/components/agent/OnboardingCockpit";
// 24.08.2026: Der Weg „Kunde nicht erschienen“ liegt in einem eigenen Bauteil —
// er steht hier in der Akte, auf der Karte „Als Nächstes“ (als Dialog) UND im Cockpit.
import { NichtErschienenWahl } from "@/components/agent/NichtErschienen";
import "@/styles/office-onboarding.css";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import "@/styles/office-rundgang.css";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Leer, Dialog, Zahl, zeigeFehler, istHandy, ohneBewegung } from "./office-neu/bausteine";
import "@/styles/office-raum-onboarding.css";

const uhr = (d: Date) => new Date(d).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const zeitTag = (iso: string) => new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const datumLang = (d: Date) => d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Berlin" });
const anrufen = (nummer: string | null | undefined, personId: number | null | undefined, name: string) => { if (!nummer) return; window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer, personId: personId ?? null, name } })); };

interface SgTermin {
  id: number; personId: number; name: string; vorname: string | null; telefon: string | null; email: string | null;
  beginn: string; datum: string; datumText: string; uhrzeit: string; dauerMin: number; status: string; notiz: string | null;
  heute: boolean; vorbei: boolean; erledigtAm?: string | null; abgesagtAm?: string | null; onboardingAbgeschlossenAm?: string | null; quelle?: string | null;
  terminArtText?: string | null; terminArtTon?: string | null;
  agendaStand?: { erledigt?: string[]; notizen?: Record<string, string> } | null;
}
interface Kennzahlen {
  heuteGeplant?: number; heuteErledigt?: number; heuteNoShow?: number; wartend?: number; wartendOhneTermin?: number;
  freigeschaltetWoche?: number; dieseWoche?: number; nurEigene?: boolean;
}
interface Wartender {
  personId: number; name: string; telefon: string | null; email: string | null; paket: string | null; tage: number | null;
  terminAm: string | null; eingeladenAm: string | null; verpasst: number;
  // E-184 (11.09.2026): Betreuer, letzte versandte Einladung, Zahl der Einladungen in 7 Tagen,
  // „Startgespräch gebucht" nach derselben Regel wie der Versand (künftiger Termin, nicht abgesagt).
  betreuer?: string | null; betreuerId?: number | null; terminGebucht?: boolean; naechsterTerminAm?: string | null;
  naechsterTerminQuelle?: string | null;
  letzteEinladung?: string | null; einladungen7?: number;
}
const sgErledigt = (t: SgTermin) => t.status === "erledigt" || t.status === "verpasst" || !!t.erledigtAm || !!t.abgesagtAm;
// P10 (01.09.2026): Gespräch geführt, aber Onboarding noch nicht dokumentiert —
// dieser Kunde ist NICHT fertig; er bleibt im Raum, bis das Cockpit abschließt.
const sgZuDokumentieren = (t: SgTermin) => t.status === "erledigt" && !t.onboardingAbgeschlossenAm && !t.abgesagtAm;
// E-567: „alleErledigt“ = alle abgeschlossenen der letzten 30 Tage (vorher nur in /agent/startgespraeche-alt). Keine Kachel —
// die Kachel „Heute erledigt“ zählt weiter nur heute; die Ansicht öffnet sich über „Auch frühere“ in der Liste.
type Filter = "offen" | "heute" | "erledigt" | "alleErledigt" | "noshow" | "wartende" | "dokumentieren";

// ── E-567: Rückmeldung an der Stelle der Arbeit (zusätzlich zur Meldung, die immer im Bild steht) ─────────────────
type Ton = "gruen" | "warn" | "rot" | "blau" | "still";
type RueckArt = "gut" | "warn" | "fehler";
/** ort: wo die Bestätigung in der Akte steht — oben (akte), am Notizfeld (notiz) oder unter den Knöpfen „Ohne Cockpit
 *  geführt …“ (weitere). still: die Aktion kam von der Karte „Als Nächstes“ — dann rollt nichts (die Meldung steht im Bild). */
interface RueckZiel { terminId?: number; personId?: number; ort?: "akte" | "notiz" | "weitere"; zuDoku?: boolean; link?: string | null; still?: boolean }
interface RueckDaten extends RueckZiel { text: string; art: RueckArt; n: number }
type Melde = (text: string, art?: RueckArt, ziel?: RueckZiel) => void;
/** Bernstein (warn) heißt: gespeichert, aber die E-Mail an den Kunden ging nicht raus. Sagt der Satz vom Server das
 *  schon selbst („… ging NICHT raus …“), steht der Vorsatz nicht noch einmal davor. */
const WARN_VORSATZ = "Gespeichert – die E-Mail ging nicht raus.";
const SAGT_MAIL_WEG = /nicht\s+raus|nicht\s+verschickt/i;

const NETZ_FEHLER = "Keine Verbindung zum Server – bitte noch einmal.";
/** api() wirft bei einem Netzfehler — dann eine Antwort wie vom Server, mit einem Satz, den man versteht (E-567). */
async function sicher(p: Promise<any>): Promise<any> {
  try { return await p; } catch { return { status: 0, ok: false, json: { error: NETZ_FEHLER } }; }
}

// ── E-567 (Nachprüfung): EIN Abruf der Lage je Kunde ─────────────────────────────────────────────────────────────
// „Als Nächstes“ und die Akte rechts zeigen am Rechner meist DENSELBEN Kunden — vorher lief die schwere Abfrage /lage
// dafür zweimal je Seitenaufruf. Jetzt teilen sich beide den Abruf: 30 s gültig, Fehler werden nicht gemerkt
// („Noch einmal“ fragt neu), „Aktualisieren“ leert den Speicher. Pfad und Antwort sind dieselben wie vorher.
/** So viele Verlaufseinträge stehen sofort da; der Rest ist einen Klick weiter („Alle n Einträge zeigen“). */
const VERLAUF_ERST = 5;
const LAGE_GILT_MS = 30_000;
const lageSpeicher = new Map<number, { am: number; p: Promise<any> }>();
function lageHolen(personId: number): Promise<any> {
  const e = lageSpeicher.get(personId);
  if (e && Date.now() - e.am < LAGE_GILT_MS) return e.p;
  const p = sicher(api(`/agent/onboarding/person/${personId}/lage`)).then((r) => { if (!r.ok) lageSpeicher.delete(personId); return r; });
  lageSpeicher.set(personId, { am: Date.now(), p });
  return p;
}
/** Die Akte rechts rollt in ihrer Spalte selbst: Bei jedem Wechsel (Zeile, Pfeiltaste, Kachel) beginnt sie oben —
 *  Name, Datum und Knöpfe stehen im Bild (vorher behielt sie die Rollhöhe der vorigen Akte). Wie tasks.tsx. */
function useAkteOben(akte: React.RefObject<HTMLElement>, wahl: unknown) {
  useEffect(() => {
    const el = akte.current;
    if (el && el.scrollTop > 0) el.scrollTop = 0;
  }, [wahl]); // eslint-disable-line react-hooks/exhaustive-deps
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
/** Die Uhr für Countdown und Datum — nur dort, wo sie gebraucht wird (der Raum zeichnet nicht alle 30 s neu). */
function useJetzt(ms = 30_000): Date {
  const [jetzt, setJetzt] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setJetzt(new Date()), ms); return () => clearInterval(i); }, [ms]);
  return jetzt;
}
const kurz = (s: string, n = 90) => { const t = s.replace(/\s+/g, " ").trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
/** Für die Meldung, die immer im Bild steht: der erste Satz (Server-Sätze sind oft drei, vier Sätze lang —
 *  der ganze Satz bleibt an der Stelle der Arbeit stehen, bis man ihn schließt). */
function ersterSatz(s: string): string {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= 120) return t;
  const m = /^(.{24,170}?[.!?])(?=\s|$)/.exec(t);
  return m ? m[1] : `${t.slice(0, 117)}…`;
}
/** Die Farbe der Termin-Art als kleiner Punkt — nie blau (Inhaber 09.12.2026: „nichts mehr Blaues“). */
function punktFarbe(ton: string | null | undefined): string | undefined {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(ton ?? "").trim());
  if (!m) return undefined;
  const [r, g, b] = [m[1], m[2], m[3]].map((x) => parseInt(x, 16));
  return b > r + 40 && b > g + 20 ? "#636366" : `#${m[1]}${m[2]}${m[3]}`;
}
/** Klassen zusammensetzen. Die Rundgang-Ziele (.ob-fokus-innen, .ob-block) stehen dabei als eigene Zeichenkette —
 *  so findet sie auch der Prüfstand pruef-e567-raeume.ts (er sucht die Klasse in Anführungszeichen). */
const klassen = (...k: (string | false | null | undefined)[]) => k.filter(Boolean).join(" ");
/** Ein Element ins Bild holen (sanft, ohne Bewegung sofort) — nur wenn es nicht schon ganz zu sehen ist. */
function insBild(el: Element | null, block: ScrollLogicalPosition = "nearest") {
  if (!el) return;
  el.scrollIntoView({ block, behavior: ohneBewegung() ? "auto" : "smooth" });
}

/** Countdown zum nächsten Gespräch — kurz, menschlich, live (30-s-Takt). E-567: überfällig ab 24 Std in Tagen. */
function countdown(beginn: string, jetzt: Date): { text: string; dran: boolean } {
  const diff = new Date(beginn).getTime() - jetzt.getTime();
  const min = Math.round(Math.abs(diff) / 60000);
  const tage = (n: number) => `${n} ${n === 1 ? "Tag" : "Tagen"}`;
  if (diff <= 0) {
    if (min < 2) return { text: "jetzt", dran: true };
    return { text: `seit ${min < 60 ? `${min} min` : min < 24 * 60 ? `${Math.floor(min / 60)} Std` : tage(Math.floor(min / (24 * 60)))} überfällig`, dran: true };
  }
  if (min < 60) return { text: `in ${min} min`, dran: min <= 10 };
  if (min < 24 * 60) return { text: `in ${Math.floor(min / 60)} Std ${min % 60} min`, dran: false };
  return { text: `in ${tage(Math.round(min / (24 * 60)))}`, dran: false };
}

/** Der Stand eines Termins als Punkt + ein Wort (Farbe nur als Punkt). */
function terminStand(t: SgTermin): { wort: string; ton: Ton } {
  if (t.abgesagtAm) return { wort: `vom Kunden abgesagt · ${zeitTag(t.abgesagtAm)}`, ton: "still" };
  if (sgZuDokumentieren(t)) return { wort: "zu dokumentieren", ton: "warn" };
  if (t.status === "erledigt") return { wort: `erledigt${t.erledigtAm ? ` · ${uhr(new Date(t.erledigtAm))}` : ""}`, ton: "gruen" };
  if (t.status === "verpasst") return { wort: "nicht erschienen", ton: "rot" };
  if (t.status === "gebucht") return { wort: "gebucht", ton: "blau" };
  return { wort: t.status, ton: "still" };
}
/** „Heute“, „Morgen · Do., 10.12.“, „Mo., 07.12.“ aus JJJJ-MM-TT (Berliner Tag). */
function tagTitel(datum: string, heute: boolean): string {
  if (heute) return "Heute";
  const d = new Date(`${datum}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return datum;
  const tag = (off: number) => new Date(Date.now() + off * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  const k = `${["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."][d.getUTCDay()]}, ${datum.slice(8, 10)}.${datum.slice(5, 7)}.`;
  return datum === tag(1) ? `Morgen · ${k}` : datum === tag(-1) ? `Gestern · ${k}` : k;
}

/** Was jede Ansicht ist — Titel und ein Satz über der Liste. */
const ANSICHT: Record<Filter, { titel: string; hinweis: string }> = {
  offen: { titel: "Offene Startgespräche", hinweis: "Nach Tag sortiert – Überfälliges zuerst. Eine Zeile antippen zeigt alles dazu." },
  heute: { titel: "Heute geplant", hinweis: "Alle Startgespräche von heute – offene und erledigte." },
  erledigt: { titel: "Heute erledigt", hinweis: "Heute geführte und verpasste Gespräche, mit Uhrzeit." },
  alleErledigt: { titel: "Alle erledigten", hinweis: "Geführte, verpasste und abgesagte Gespräche der letzten 30 Tage – das Neueste oben." },
  noshow: { titel: "Heute nicht erschienen", hinweis: "Heute ausgeblieben – mit Uhrzeit. Was der Kunde bekommt, hängt am gewählten Grund." },
  dokumentieren: { titel: "Zu dokumentieren", hinweis: "Das Gespräch fand statt, die Doku fehlt. Erst der Abschluss im Cockpit bringt die Vergütung." },
  wartende: { titel: "Wartet auf Gespräch", hinweis: "Bezahlt, aber noch kein Startgespräch. Einladen, anrufen – oder die Akte öffnen." },
};

export default function AgentOnboardingRaumPage() { return <AgentShell><OnboardingInnen /></AgentShell>; }

function OnboardingInnen() {
  useNeueSeite("Onboarding");
  const melden = useMeldung();
  const handy = useHandy();

  const [termine, setTermine] = useState<SgTermin[]>([]);
  const [zahlen, setZahlen] = useState<Kennzahlen | null>(null);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState<string | null>(null);
  const [keineRolle, setKeineRolle] = useState(false);
  const [zusageOffen, setZusageOffen] = useState(false);
  const [filter, setFilterRoh] = useState<Filter>("offen");
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [cockpit, setCockpit] = useState<SgTermin | null>(null);
  const [rueck, setRueck] = useState<RueckDaten | null>(null);
  const [mobilAkte, setMobilAkte] = useState(false);
  const [entwuerfe, setEntwuerfe] = useState<Record<number, string>>({});
  const [laedtNeu, setLaedtNeu] = useState(false);
  const [stand, setStand] = useState<Date | null>(null);
  // „Kunde nicht erschienen“ auf der Karte „Als Nächstes“: die Grund-Wahl im Dialog (die Karte bleibt, wie sie ist).
  const [neFuer, setNeFuer] = useState<SgTermin | null>(null);
  const flaecheRef = useRef<HTMLDivElement>(null);
  const akteRef = useRef<HTMLElement>(null);
  const rueckZahl = useRef(0);
  // Von wo das Cockpit kam: von der Karte „Als Nächstes“ (dann rollt danach nichts), aus der Akte oder per ?person=.
  const cockpitVon = useRef<"karte" | "akte" | "auto">("akte");

  /** Rückmeldung: als Meldung im Bild UND an der Stelle der Arbeit. Bernstein (warn) = gespeichert, Mail nicht raus. */
  const flash: Melde = useCallback((text, art = "gut", ziel) => {
    rueckZahl.current += 1;
    setRueck({ text, art, n: rueckZahl.current, ...ziel });
    // Die Meldung im Bild trägt den ersten Satz — der ganze Satz steht an der Stelle der Arbeit (Akte / über der Liste).
    // Den Vorsatz gibt es nur, wenn der erste Satz nicht schon selbst sagt, dass die Mail nicht rausging.
    const satz = ersterSatz(text);
    melden(art === "warn" && !SAGT_MAIL_WEG.test(satz) ? `${WARN_VORSATZ} ${satz}` : satz, art === "gut" ? "gut" : "fehler");
  }, [melden]);

  // Gibt zurück, ob die Termine kamen (und sonst den Satz) — „Aktualisieren“ meldet damit, was passiert ist.
  const laden = useCallback(async (): Promise<{ ok: boolean; text?: string }> => {
    const r = await sicher(api("/agent/onboarding/termine"));
    if (r.status === 403 && r.json?.code === "zusage_erforderlich") { setZusageOffen(true); setLaedt(false); return { ok: false }; }
    if (r.status === 404) { setKeineRolle(true); setFehler("Dieser Raum steht deiner Rolle nicht zur Verfügung."); setLaedt(false); return { ok: false }; }
    let text: string | undefined;
    if (r.ok) { setTermine(r.json.termine || []); setFehler(null); setStand(new Date()); }
    else { const satz: string = r.json?.error || "Die Termine konnten nicht geladen werden."; text = satz; setFehler(satz); }
    const k = await sicher(api("/agent/onboarding/kennzahlen"));
    if (k.ok) setZahlen(k.json);
    setLaedt(false);
    return { ok: !!r.ok, text };
  }, []);
  useEffect(() => { void laden(); }, [laden]);
  // E-567 (Nachprüfung): „Aktualisieren“ / „Noch einmal laden“ sagen, was passiert ist — die Meldung steht im Bild,
  // auch wenn der Fehlerkasten der Liste weit oben liegt.
  const neuLaden = async () => {
    // Der Knopf ist beim Laden kurz gesperrt (der Fokus fällt dabei heraus) — danach steht der Fokus wieder auf ihm.
    const knopf = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
    setLaedtNeu(true); lageSpeicher.clear();
    const e = await laden();
    setLaedtNeu(false);
    if (e.ok) melden(`Aktualisiert – Stand ${uhr(new Date())} Uhr.`);
    else if (e.text) melden(e.text, "fehler");
    window.requestAnimationFrame(() => {
      if (knopf?.isConnected && !knopf.disabled && (!document.activeElement || document.activeElement === document.body)) knopf.focus({ preventScroll: true });
    });
  };

  // ── 24.08.2026: DIE KACHELN ZÄHLTEN HEUTE, DIE LISTEN ZEIGTEN DREISSIG TAGE
  // ────────────────────────────────────────────────────────────────────────
  // VORHER liest die Kachel „Heute erledigt" den Serverwert `heuteErledigt`
  // (nur der heutige Tag), der Klick darauf zeigte aber ALLE abgeschlossenen
  // Gespräche des 30-Tage-Fensters. Dasselbe bei „Nicht erschienen".
  // GEMESSEN am 24.08.2026 an einem Konto: Kachel „Heute erledigt" stand auf 0 —
  // die Liste darunter hatte 54 Zeilen; „Nicht erschienen" 0 gegen 21 Zeilen.
  // NACHHER zeigt die Liste denselben Tag, den die Kachel zählt.
  const heuteBerlin = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  const amHeute = (iso: string | null | undefined) => !!iso
    && new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) === heuteBerlin;
  const offene = useMemo(() => termine.filter((t) => !sgErledigt(t)), [termine]);
  const zuDokumentieren = useMemo(() => termine.filter(sgZuDokumentieren)
    .sort((a, b) => +new Date(b.erledigtAm ?? b.beginn) - +new Date(a.erledigtAm ?? a.beginn)), [termine]);
  const erledigte = useMemo(() => termine.filter((t) => sgErledigt(t) && amHeute(t.erledigtAm ?? t.abgesagtAm))
    .sort((a, b) => +new Date(b.erledigtAm ?? b.beginn) - +new Date(a.erledigtAm ?? a.beginn)), [termine, heuteBerlin]); // eslint-disable-line react-hooks/exhaustive-deps
  const alleErledigten = useMemo(() => termine.filter(sgErledigt)
    .sort((a, b) => +new Date(b.erledigtAm ?? b.abgesagtAm ?? b.beginn) - +new Date(a.erledigtAm ?? a.abgesagtAm ?? a.beginn)), [termine]);
  const heutige = useMemo(() => termine.filter((t) => t.heute), [termine]);
  const noshows = useMemo(() => termine.filter((t) => t.status === "verpasst" && amHeute(t.erledigtAm)), [termine, heuteBerlin]); // eslint-disable-line react-hooks/exhaustive-deps
  // Das Herz der Seite: der nächste offene Termin (überfällige zuerst — die sind JETZT dran).
  const naechster = offene.find((t) => t.status === "gebucht") ?? null;

  const liste = filter === "erledigt" ? erledigte : filter === "alleErledigt" ? alleErledigten : filter === "heute" ? heutige : filter === "noshow" ? noshows : filter === "dokumentieren" ? zuDokumentieren : offene;
  const tage = useMemo(() => {
    const map = new Map<string, SgTermin[]>();
    for (const t of liste) { const l = map.get(t.datum) || []; l.push(t); map.set(t.datum, l); }
    // „Alle erledigten“ blickt zurück: der jüngste Tag oben. Alle anderen Ansichten: der früheste Tag oben.
    return Array.from(map.entries()).sort((a, b) => (filter === "alleErledigt" ? b[0].localeCompare(a[0]) : a[0].localeCompare(b[0])));
  }, [liste, filter]);
  // Die Reihenfolge, wie man sie sieht (nach Tagen) — für die Pfeiltasten und das Nachrücken.
  const reihe = useMemo(() => tage.flatMap(([, dl]) => dl), [tage]);
  const aktuell = filter === "wartende" ? null : reihe.find((t) => t.id === gewaehlt) ?? reihe[0] ?? null;
  useAkteOben(akteRef, aktuell?.id ?? null);

  // ── AUS DEM KALENDER DIREKT INS GESPRAECH (27.08.2026, Team-P.11) ──────
  // Der Kalender verlinkt Onboarding-Termine mit ?person=<id> hierher.
  // Liegt zu dieser Person ein Termin in der Liste, oeffnet sich das Cockpit
  // von selbst — ohne weiteren Klick im richtigen Gespraech. Einmalig je
  // Seitenaufruf, damit das Schliessen nicht sofort wieder aufgeht.
  // E-567: Der Termin ist danach auch in der Liste gewählt — nach dem Schließen steht seine Akte rechts (am Handy geht
  // sie auf). Nachprüfung: Dafür wechselt die Ansicht dorthin, wo der Termin wirklich steht (Offene, Zu dokumentieren,
  // Heute erledigt, Heute geplant) — vorher stand danach rechts die Akte eines ANDEREN Kunden.
  const [autoGeoeffnet, setAutoGeoeffnet] = useState(false);
  const autoCockpit = useRef<number | null>(null);
  useEffect(() => {
    if (autoGeoeffnet || laedt || termine.length === 0) return;
    try {
      const pid = Number(new URLSearchParams(window.location.search).get("person"));
      if (!pid) { setAutoGeoeffnet(true); return; }
      const t = termine.find((x) => Number(x.personId) === pid && x.status !== "erledigt")
        ?? termine.find((x) => Number(x.personId) === pid);
      if (t) {
        cockpitVon.current = "auto";
        setCockpit(t);
        const ansicht: Filter | null = sgZuDokumentieren(t) ? "dokumentieren" : !sgErledigt(t) ? "offen"
          : amHeute(t.erledigtAm ?? t.abgesagtAm) ? "erledigt" : t.heute ? "heute" : "alleErledigt";
        if (ansicht) { setFilterRoh(ansicht); setGewaehlt(t.id); autoCockpit.current = t.id; }
      }
      setAutoGeoeffnet(true);
    } catch { setAutoGeoeffnet(true); }
  }, [autoGeoeffnet, laedt, termine]); // eslint-disable-line react-hooks/exhaustive-deps

  // Die gewählte Zeile ist nach dem Speichern weg: die nächste an derselben Stelle übernimmt — der Fluss reißt nicht ab.
  // Am Handy geht es zurück zur Liste (dort steht die Bestätigung oben), statt still eine fremde Akte zu zeigen.
  const vorige = useRef<SgTermin[]>([]);
  useEffect(() => {
    if (gewaehlt != null && !reihe.some((t) => t.id === gewaehlt)) {
      const alt = vorige.current.findIndex((t) => t.id === gewaehlt);
      if (alt >= 0) {
        const n = reihe[Math.max(0, Math.min(alt, reihe.length - 1))];
        setGewaehlt(n ? n.id : null);
        if (mobilAkte) setMobilAkte(false);
      }
    }
    vorige.current = reihe;
  }, [reihe]); // eslint-disable-line react-hooks/exhaustive-deps

  // Kachel/Filter wechseln: Liste beginnt oben, ohne alte Rückmeldung; am Handy (oder wenn die Liste unter dem Bild
  // liegt) rollt die Seite zum Arbeitsplatz — man sieht, was der Tipp geöffnet hat.
  const setFilter = (f: Filter) => {
    setFilterRoh(f); setGewaehlt(null); setMobilAkte(false); setRueck(null);
    window.setTimeout(() => {
      const el = flaecheRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (istHandy() || r.top > window.innerHeight * 0.62) insBild(el, "start");
    }, 40);
  };
  const zuDoku = (id: number) => { setFilterRoh("dokumentieren"); setGewaehlt(id); setRueck(null); if (istHandy()) setMobilAkte(true); };
  // E-567 (Nachprüfung): Eine Rückmeldung gehört zu IHRER Zeile. Wer eine andere wählt, sieht sie beim Zurückkommen
  // nicht wieder (vorher tauchte „Notiz gespeichert …“ erneut auf, und die Seite sprang hin, als wäre neu gespeichert).
  const rueckNurFuer = (id: number) => setRueck((r) => (r && r.terminId != null && r.terminId !== id ? null : r));
  const waehlen = (id: number) => { rueckNurFuer(id); setGewaehlt(id); if (istHandy()) setMobilAkte(true); };
  // Am Handy ersetzt die Akte die Liste — sie beginnt oben, der Fokus steht auf „Zurück“.
  useEffect(() => {
    if (!mobilAkte) return;
    nachOben();
    window.requestAnimationFrame(() => document.querySelector<HTMLElement>(".r-onboarding-zurueck")?.focus({ preventScroll: true }));
  }, [mobilAkte]);
  // Am Handy verdeckt die offene Akte Kopf, Karte und Kacheln — genau dorthin zeigt der Rundgang. Wer ihn startet, kommt
  // deshalb zuerst zurück zur Liste (vorher zeigte Schritt 3 ins Leere). Der Rundgang selbst bleibt unverändert.
  useEffect(() => {
    if (!mobilAkte) return;
    const f = (e: MouseEvent) => { if ((e.target as Element | null)?.closest?.(".ru-knopf")) setMobilAkte(false); };
    document.addEventListener("click", f, true);
    return () => document.removeEventListener("click", f, true);
  }, [mobilAkte]);
  const zurueckZurListe = () => {
    const id = aktuell?.id;
    setMobilAkte(false);
    window.requestAnimationFrame(() => { const z = id != null ? document.getElementById(`r-onboarding-z-${id}`) : null; if (z) { insBild(z, "center"); z.focus({ preventScroll: true }); } });
  };
  const tasten = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = reihe.findIndex((t) => t.id === aktuell?.id);
    const n = reihe[Math.max(0, Math.min(reihe.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (n) { if (n.id !== aktuell?.id) rueckNurFuer(n.id); setGewaehlt(n.id); document.getElementById(`r-onboarding-z-${n.id}`)?.focus(); }
  };

  // Die Bestätigung ins Bild holen, sobald sie steht (auch wenn sie nach dem Neuladen von der Akte nach oben wandert).
  // Nur eine SICHTBARE zählt: am Handy ist die Zeile über der Liste versteckt, solange die Akte offen ist — erst wenn
  // die Liste zurückkommt, wird sie ins Bild geholt.
  // Nachprüfung: je Rückmeldung und Ort höchstens EINMAL rollen (Schlüssel statt Element — eine neu gezeichnete Akte ist
  // kein neuer Anlass). Kam die Aktion von der Karte „Als Nächstes“ (still), rollt nichts: Die Meldung steht schon im
  // Bild, die Karte zeigt den nächsten Kunden. Ist der Knopf der Aktion danach weg oder gesperrt (Fokus auf body),
  // steht der Fokus auf der Bestätigung — bzw. bei „still“ auf der Karte.
  const gezeigt = useRef<string | null>(null);
  useEffect(() => {
    if (!rueck) { gezeigt.current = null; return; }
    const el = Array.from(document.querySelectorAll<HTMLElement>(`[data-rueck="${rueck.n}"]`)).find((e) => e.getClientRects().length > 0) ?? null;
    if (!el) return;
    const schluessel = `${rueck.n}:${el.dataset.rueckOrt ?? ""}`;
    if (schluessel === gezeigt.current) return;
    gezeigt.current = schluessel;
    const fokusWeg = !document.activeElement || document.activeElement === document.body;
    if (rueck.still) {
      const karte = document.querySelector<HTMLElement>(".r-onboarding-naechst");
      if (fokusWeg) (karte?.querySelector<HTMLElement>(".r-onboarding-weiss") ?? karte)?.focus({ preventScroll: true });
      return;
    }
    insBild(el);
    if (fokusWeg) el.focus({ preventScroll: true });
  });

  // ── Die Verpflichtungserklärung (403): die Tafel hängt per Portal am body (sie ist fest positioniert und darf nicht
  //    in einer Glasfläche stecken). Dahinter steht ein ruhiger Satz statt eines leeren Kastens.
  if (zusageOffen) {
    return (
      <div className="r-onboarding" data-fiaon="onboarding">
        <Seite className="r-onboarding-seite">
          <Seitenkopf auge={<HeuteAuge />} titel="Erst lesen, dann loslegen."
            unter="Bevor du Startgespräche führst, nimmst du einmal die Verpflichtungserklärung an. Danach öffnet sich der Bereich von selbst." />
          <div className="r-onboarding-sperre" role="status">
            <span className="r-onboarding-sperre-zeichen" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></svg>
            </span>
            <b>Der Bereich wartet auf deine Zusage.</b>
            <p>Die Erklärung liegt über dieser Seite. Lies sie bis zum Ende, setze den Haken und tippe deinen Namen. Ohne Zusage bleibt deine Kundenliste unverändert nutzbar.</p>
          </div>
        </Seite>
        {typeof document !== "undefined" && createPortal(
          <div className="r-onboarding-zusage">
            <ZusageTafel basis="/agent/onboarding/zusage" ton="hell" onAngenommen={() => { setZusageOffen(false); setLaedt(true); void laden(); }} />
          </div>,
          document.body,
        )}
      </div>
    );
  }

  if (keineRolle) {
    return (
      <div className="r-onboarding" data-fiaon="onboarding">
        <Seite className="r-onboarding-seite">
          <Seitenkopf auge={<HeuteAuge />} titel="Onboarding" unter="Hier führen Kolleginnen und Kollegen die Startgespräche mit neuen Kunden." />
          <div className="r-onboarding-sperre" role="status">
            <b>{fehler}</b>
            <p>Fragen dazu beantwortet deine Leitung.</p>
          </div>
        </Seite>
      </div>
    );
  }

  const wartend = zahlen?.wartend ?? 0;
  // Ein Ladefehler sagt es ehrlich — nie „Alle Gespräche geführt.“, nur weil die Liste nicht kam.
  const titel = laedt ? "Einen Moment …"
    : naechster ? "Dein nächstes Onboarding."
      : fehler ? "Die Termine kamen gerade nicht."
      : wartend > 0 ? `${wartend} ${wartend === 1 ? "Kunde wartet" : "Kunden warten"} auf ihr Gespräch.`
        : "Alle Gespräche geführt.";
  const kacheln: { k: Filter; label: string; wert: number | undefined; unter: string; hinweis: string; punkt?: Ton }[] = [
    { k: "heute", label: "Heute geplant", wert: zahlen?.heuteGeplant, unter: "Gespräche, die heute stattfinden", hinweis: "Startgespräche, die heute stattfinden sollen. Klick zeigt den heutigen Tag." },
    // 24.08.2026: Beide Beschriftungen sagen jetzt „heute" — und die Liste
    // darunter zeigt genau diesen Tag (vorher: 30 Tage, siehe oben).
    { k: "erledigt", label: "Heute erledigt", wert: zahlen?.heuteErledigt, unter: "heute geführt – jedes schaltet ein Konto frei", hinweis: "Heute geführte Gespräche – jedes hat ein Konto freigeschaltet. Klick zeigt sie." },
    // E-567: Seit der Grund-Wahl bekommt nicht jeder automatisch eine neue Einladung — der Satz sagt es ehrlich.
    { k: "noshow", label: "Heute nicht erschienen", wert: zahlen?.heuteNoShow, unter: "was der Kunde bekommt, hängt am Grund", hinweis: "Heute nicht erschienen. Je nach Grund bekommt der Kunde eine Mail mit neuem Termin, eine Bitte um die richtige Nummer – oder nichts. Klick zeigt sie." },
    { k: "wartende", label: "Wartet auf Gespräch", wert: zahlen?.wartend, unter: zahlen ? `${zahlen.wartendOhneTermin ?? 0} ohne Termin${zahlen.nurEigene === false ? " · Leitung: alle" : ""}` : "bezahlt, noch kein Gespräch", hinweis: "Bezahlte Kunden, deren Konto bis zum Startgespräch eingeschränkt bleibt. Klick öffnet die Liste zum Einladen." },
    // P10: Gespräch geführt, Doku fehlt — erst der Cockpit-Abschluss vergütet.
    { k: "dokumentieren", label: "Zu dokumentieren", wert: zuDokumentieren.length, unter: "geführt, Doku fehlt – dann gibt es die Vergütung", hinweis: "Gespräch hat stattgefunden, das Onboarding ist aber noch nicht dokumentiert. Cockpit öffnen, Agenda nachtragen — damit kommt auch die Vergütung.", punkt: zuDokumentieren.length > 0 ? "warn" : undefined },
  ];
  // Zahl einer Kachel bekannt? „Zu dokumentieren“ zählt der Browser aus der Terminliste — beim Laden oder nach einem
  // Ladefehler stünde dort sonst eine falsche 0.
  const bekannt = (k: Filter) => (k === "dokumentieren" ? !laedt && !fehler : !!zahlen);
  const ansicht = ANSICHT[filter];
  const listeAnzahl = filter === "wartende" ? null : liste.length;
  // Gespeichert, und die Zeile ist danach weg (Ergebnis steht): die Bestätigung bleibt über der Liste stehen.
  const rueckOben = rueck && rueck.terminId != null && filter !== "wartende" && !reihe.some((t) => t.id === rueck.terminId) ? rueck : null;

  return (
    <div className={`r-onboarding${mobilAkte ? " r-onboarding-mit-akte" : ""}`} data-fiaon="onboarding">
      <Seite className="r-onboarding-seite">
        <Seitenkopf auge={<HeuteAuge />} titel={titel}
          unter="Cockpit öffnen, Gespräch führen, Konto freischalten. Kein Termin? Die Einladung geht mit einem Klick raus."
          tun={zahlen ? (
            <span className="r-onboarding-umfang" title={zahlen.nurEigene ? "Die Zahlen zählen nur deine eigenen Kunden." : "Als Leitung siehst du die Zahlen aller Mitarbeiter."}>
              <i className={`on-punkt-farbe ${zahlen.nurEigene ? "still" : "blau"}`} aria-hidden="true" />
              {zahlen.nurEigene ? "Zahlen aus deinem Bestand" : "Zahlen hausweit · Leitung"}
            </span>
          ) : undefined} />

        {/* ── C · „Als Nächstes“ (die eine dunkle Stelle) und die Kacheln ──────────────────────────────────── */}
        <div className="r-onboarding-oben">
          {/* tabIndex -1: Nach einer Aktion von dieser Karte kehrt der Tastatur-Fokus hierher zurück (nicht ins Leere). */}
          <section className="r-onboarding-naechst" aria-label="Dein nächstes Onboarding" tabIndex={-1}>
            <div className={klassen("ob-fokus-innen", "r-onboarding-naechst-innen")}>
              {laedt ? (
                <div className="r-onboarding-naechst-laedt" aria-busy="true" aria-label="Das nächste Gespräch wird geladen"><i /><i /><i /></div>
              ) : naechster ? (
                <NaechsterTermin key={naechster.id} t={naechster} onCockpit={() => { cockpitVon.current = "karte"; setCockpit(naechster); }} onNichtErschienen={() => setNeFuer(naechster)} />
              ) : (
                <div className="r-onboarding-naechst-leer">
                  <span className="r-onboarding-naechst-auge">Als Nächstes</span>
                  <b className="r-onboarding-naechst-name gross">{fehler ? "Erst neu laden." : "Kein offenes Startgespräch."}</b>
                  <span className="r-onboarding-naechst-text">
                    {fehler ? "Meist hilft ein zweiter Versuch. Klappt es dann nicht, steht unten, was passiert ist."
                      : (zahlen?.wartendOhneTermin ?? 0) > 0 ? `${zahlen?.wartendOhneTermin} Wartende haben noch keinen Termin – lade sie ein.`
                        : "Sobald ein Kunde bucht, steht das Gespräch hier."}
                  </span>
                  {fehler && (
                    <div className="r-onboarding-naechst-knoepfe">
                      <button type="button" className="r-onboarding-weiss" disabled={laedtNeu} onClick={() => void neuLaden()}><RotateCw size={16} strokeWidth={1.8} aria-hidden="true" />{laedtNeu ? "Lädt …" : "Noch einmal laden"}</button>
                    </div>
                  )}
                  {!fehler && (zahlen?.wartendOhneTermin ?? 0) > 0 && (
                    <div className="r-onboarding-naechst-knoepfe">
                      <button type="button" className="r-onboarding-weiss" onClick={() => setFilter("wartende")}>Wartende ansehen <ChevronRight size={16} strokeWidth={1.8} aria-hidden="true" /></button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
          {kacheln.map((k, i) => {
            const an = filter === k.k || (k.k === "erledigt" && filter === "alleErledigt");
            return (
              <button key={k.k} type="button" title={k.hinweis} className={`r-onboarding-kachel${an ? " an" : ""}`} style={{ ["--i" as any]: i + 1 }}
                      onClick={() => setFilter(an ? "offen" : k.k)} aria-pressed={an}
                      aria-label={`${k.label}: ${bekannt(k.k) ? (k.wert ?? 0) : "noch nicht geladen"}. ${an ? "Filter aufheben" : "Als Liste zeigen"}.`}>
                <span>{k.label}</span>
                {/* Nachprüfung: Punkt bzw. Haken stehen rechts in der Zeile der Zahl — so hat die Beschriftung die volle
                    Breite, und alle Zahlen einer Reihe stehen auf einer Linie. */}
                <b>
                  <span className="r-onboarding-kachel-zahl">{bekannt(k.k) ? <Zahl n={k.wert ?? 0} /> : "–"}</span>
                  {an ? (
                    <em className="r-onboarding-kachel-an" aria-hidden="true">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
                    </em>
                  ) : k.punkt ? <i className={`on-punkt-farbe ${k.punkt}`} aria-hidden="true" /> : null}
                </b>
                <small>{k.unter}</small>
              </button>
            );
          })}
          <div className="r-onboarding-kachel still" style={{ ["--i" as any]: 6 }} title="Konten, die in den letzten 7 Tagen nach dem Startgespräch freigeschaltet wurden.">
            <span>Freigeschaltet</span>
            <b><span className="r-onboarding-kachel-zahl">{zahlen ? <Zahl n={zahlen.freigeschaltetWoche ?? 0} /> : "–"}</span></b>
            <small>{zahlen ? `in den letzten 7 Tagen · ${zahlen.nurEigene ? "aus deinem Bestand" : "hausweit"}` : "wird geladen"}</small>
          </div>
        </div>

        <p className="on-hinweis r-onboarding-ziel">
          <i className="on-punkt-farbe blau" aria-hidden="true" />
          <span>Ziel jedes Gesprächs: <b>Er weiß, was er als Nächstes tut</b> – und sein Kundenbereich ist frei. Die Bonitätsauswertung ist für neue Paketkunden im Paket enthalten. Zeigt die Akte einen Preis und er kauft sie, bekommst du 10 €.</span>
        </p>

        {/* ── B · der Arbeitsplatz ────────────────────────────────────────────────────────────────────────── */}
        <div ref={flaecheRef} className="r-onboarding-flaeche-anker">
          {filter === "wartende" ? (
            <Wartende onGeaendert={() => void laden()} flash={flash} rueck={rueck} schliesseRueck={() => setRueck(null)} handy={handy} mobilAkte={mobilAkte} setMobilAkte={setMobilAkte}
                      onAlleOffenen={() => setFilter("offen")} />
          ) : (
            <>
              {rueckOben && <Rueckmeldung r={rueckOben} ort="oben" zu={() => setRueck(null)} zuDoku={rueckOben.zuDoku && rueckOben.terminId != null && termine.some((t) => t.id === rueckOben.terminId && sgZuDokumentieren(t)) ? () => zuDoku(rueckOben.terminId!) : undefined} oben />}
              <div className={klassen("on-arbeitsplatz", "ob-block", "r-onboarding-flaeche", mobilAkte && "akte-offen")}>
                <section className="on-arbeitsplatz-liste r-onboarding-liste" aria-label={ansicht.titel}>
                  <header className="r-onboarding-liste-kopf">
                    <div><h2>{ansicht.titel}</h2><p>{ansicht.hinweis}</p></div>
                    <span className="r-onboarding-liste-zahl" aria-label={laedt || fehler ? "Anzahl noch nicht bekannt" : `${listeAnzahl ?? 0} Einträge`}>{laedt || fehler ? "–" : <Zahl n={listeAnzahl ?? 0} />}</span>
                    {filter !== "offen" && (
                      <div className="r-onboarding-kopf-chips">
                        <button type="button" className="on-chip r-onboarding-zuruecksetzen" onClick={() => setFilter("offen")} aria-label="Filter aufheben – alle offenen Startgespräche zeigen">
                          Alle offenen <X size={13} strokeWidth={2} aria-hidden="true" />
                        </button>
                        {/* E-567: Ältere Gespräche ohne Umweg über die einzelne Akte — die Daten kommen mit derselben Liste (30 Tage). */}
                        {filter === "erledigt" && (
                          <button type="button" className="on-chip r-onboarding-zuruecksetzen" onClick={() => setFilter("alleErledigt")}
                                  title="Geführte, verpasste und abgesagte Gespräche der letzten 30 Tage" aria-label={`Auch frühere erledigte Gespräche zeigen – ${laedt || fehler ? "Anzahl noch nicht bekannt" : `${alleErledigten.length} in den letzten 30 Tagen`}`}>
                            Auch frühere{!laedt && !fehler ? ` · ${alleErledigten.length}` : ""} <ChevronRight size={13} strokeWidth={2} aria-hidden="true" />
                          </button>
                        )}
                        {filter === "alleErledigt" && (
                          <button type="button" className="on-chip r-onboarding-zuruecksetzen" onClick={() => setFilter("erledigt")} aria-label="Nur die heute erledigten Gespräche zeigen">
                            Nur heute
                          </button>
                        )}
                      </div>
                    )}
                  </header>
                  {laedt ? (
                    <div className="r-onboarding-lade" aria-busy="true" aria-label="Die Liste wird geladen"><div className="on-skelett" /><div className="on-skelett" /><div className="on-skelett" /></div>
                  ) : fehler ? (
                    <div className="r-onboarding-ladefehler" role="alert">
                      <div><b>Die Termine kamen nicht.</b><p>{fehler}</p></div>
                      <button type="button" className="on-leise-knopf" disabled={laedtNeu} onClick={() => void neuLaden()}><RotateCw size={15} strokeWidth={1.8} aria-hidden="true" />{laedtNeu ? "Lädt …" : "Noch einmal laden"}</button>
                    </div>
                  ) : tage.length === 0 ? (
                    <Leer titel={filter === "alleErledigt" ? "In den letzten 30 Tagen nichts abgeschlossen." : filter === "erledigt" ? "Heute noch nichts abgeschlossen." : filter === "noshow" ? "Heute ist niemand ausgeblieben." : filter === "heute" ? "Heute steht kein Startgespräch an." : filter === "dokumentieren" ? "Alles dokumentiert." : "Kein offenes Startgespräch."}
                          text={filter === "alleErledigt" ? "Geführte, verpasste und abgesagte Gespräche stehen hier – mit Tag und Uhrzeit." : filter === "erledigt" ? `Geführte und verpasste Gespräche von heute stehen hier – mit Haken und Uhrzeit.${alleErledigten.length ? ` Frühere: „Auch frühere“ oben.` : ""}` : filter === "noshow" ? "Gut so." : filter === "heute" ? "Die nächsten Termine stehen unter „Alle offenen“." : filter === "dokumentieren" ? "Jedes geführte Gespräch ist abgeschlossen – die Vergütung ist gebucht." : `Bezahlte Kunden werden beim ersten Login eingeladen und wählen ihre Zeit selbst.${erledigte.length ? ` ${erledigte.length} heute bearbeitete stehen unter „Heute erledigt“.` : ""}`} />
                  ) : (
                    <div key={filter} className="r-onboarding-zeilen" role="listbox" aria-label={`${ansicht.titel} – Termine`} onKeyDown={tasten}>
                      {tage.map(([datum, dl]) => (
                        <div key={datum} role="group" aria-labelledby={`r-onboarding-tag-${datum}`}>
                          <div id={`r-onboarding-tag-${datum}`} className={`r-onboarding-tag${dl[0].heute ? " heute" : ""}`}>{tagTitel(datum, dl[0].heute)}</div>
                          {dl.map((t) => {
                            // Am Handy ist erst etwas gewählt, wenn man tippt — vorher keine hervorgehobene Zeile ohne offene Akte.
                            const s = terminStand(t); const fokusZeile = t.id === aktuell?.id; const an = fokusZeile && (!handy || gewaehlt != null);
                            // Nachprüfung: Geführt und verpasst tragen ihre Uhrzeit in der Zeile (wie früher auf jeder Karte —
                            // der Leertext von „Heute erledigt“ verspricht sie). Der lange Absage-Zusatz bleibt in der Akte.
                            const um = (t.status === "erledigt" || t.status === "verpasst") && t.erledigtAm && !sgZuDokumentieren(t) && !t.abgesagtAm ? uhr(new Date(t.erledigtAm)) : null;
                            return (
                              <button key={t.id} id={`r-onboarding-z-${t.id}`} type="button" role="option" aria-selected={an} tabIndex={fokusZeile ? 0 : -1}
                                      className={`r-onboarding-zeile${an ? " an" : ""}`} style={{ ["--i" as any]: Math.min(reihe.indexOf(t), 14) }} onClick={() => waehlen(t.id)}>
                                <span className="r-onboarding-zeit"><b>{t.uhrzeit}</b><small>{t.dauerMin} min</small></span>
                                <span className="r-onboarding-zeile-text"><b>{t.name}</b><small>{t.telefon || "keine Nummer hinterlegt"}</small></span>
                                <span className="r-onboarding-stand"><i className={`on-punkt-farbe ${s.ton}`} aria-hidden="true" />{s.wort.replace(/ · .*$/, "")}{um && <small> · {um}</small>}</span>
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
                {(!handy || mobilAkte) && (
                  <section ref={akteRef} className="on-arbeitsplatz-akte r-onboarding-akte" aria-label="Akte des Termins">
                    {aktuell ? (
                      <TerminAkte key={aktuell.id} t={aktuell} notiz={entwuerfe[aktuell.id] ?? ""}
                                  setNotiz={(text) => setEntwuerfe((e) => ({ ...e, [aktuell.id]: text }))}
                                  rueck={rueck && rueck.terminId === aktuell.id ? rueck : null} schliesseRueck={() => setRueck(null)}
                                  flash={flash} onFertig={() => void laden()} onCockpit={() => { cockpitVon.current = "akte"; setCockpit(aktuell); }} onZurueck={zurueckZurListe}
                                  zuDoku={() => zuDoku(aktuell.id)} />
                    ) : !laedt && (
                      <SoGehts wartende={false} />
                    )}
                  </section>
                )}
              </div>
            </>
          )}
        </div>

        <footer className="r-onboarding-fuss">
          <span>{stand ? `Stand ${uhr(stand)} Uhr` : ""}{zahlen ? ` · Freigeschaltet in 7 Tagen: ${zahlen.freigeschaltetWoche ?? 0}` : ""}</span>
          <button type="button" className="on-leise-knopf klein" disabled={laedtNeu} onClick={() => void neuLaden()}>
            <RotateCw size={14} strokeWidth={1.8} aria-hidden="true" />{laedtNeu ? "Lädt …" : "Aktualisieren"}
          </button>
        </footer>
      </Seite>

      {/* „Kunde nicht erschienen“ von der Karte „Als Nächstes“ — derselbe Weg wie in der Akte, im Dialog.
          Der Dialog hängt selbst am body (Baustein); die Hülle .r-onboarding-portal trägt das helle Aussehen der Grund-Wahl. */}
      {neFuer && (
        <Dialog offen titel="Kunde nicht erschienen" unter={`Startgespräch mit ${neFuer.name} · ${neFuer.heute ? "heute" : neFuer.datumText}, ${neFuer.uhrzeit} Uhr`} zu={() => setNeFuer(null)}>
          <div className="r-onboarding-portal">
            <NichtErschienenWahl
              termin={{ id: neFuer.id, name: neFuer.name }}
              onAbbruch={() => setNeFuer(null)}
              // Von der Karte aus: kein Sprung zur Bestätigung über der Liste (still) — die Meldung steht im Bild.
              onFertig={(hinweis, warn) => { const id = neFuer.id; setNeFuer(null); flash(hinweis, warn ? "warn" : "gut", { terminId: id, still: true }); void laden(); }}
            />
          </div>
        </Dialog>
      )}

      {cockpit && (
        <OnboardingCockpit
          termin={{ id: cockpit.id, personId: cockpit.personId, name: cockpit.name, telefon: cockpit.telefon ?? null, email: cockpit.email ?? null, beginn: cockpit.beginn, datumText: cockpit.datumText, uhrzeit: cockpit.uhrzeit, dauerMin: cockpit.dauerMin, status: cockpit.status, agendaStand: cockpit.agendaStand ?? null }}
          hell
          // Nachprüfung: Kam das Cockpit per ?person= von selbst, geht am Handy danach die Akte dieses Termins auf
          // (am Rechner steht sie ohnehin rechts) — man landet nicht irgendwo in der Liste.
          onZu={() => {
            const id = cockpit.id; setCockpit(null);
            if (autoCockpit.current !== id) return;
            autoCockpit.current = null;
            // Am Rechner steht der Tastatur-Fokus danach auf der Zeile dieses Termins (am Handy auf „Zurück“ der Akte).
            if (istHandy()) setMobilAkte(true);
            else window.requestAnimationFrame(() => { if (!document.activeElement || document.activeElement === document.body) document.getElementById(`r-onboarding-z-${id}`)?.focus({ preventScroll: true }); });
          }}
          // 24.08.2026: VORHER stand vor JEDER Meldung „Startgespräch
          // abgeschlossen." — auch vor „Nicht erschienen …". NACHHER steht
          // da, was der Server wirklich getan hat; und `warn` färbt die
          // Meldung bernstein, wenn die E-Mail an den Kunden nicht rausging.
          onFertig={(m, warn) => { const id = cockpit.id; autoCockpit.current = null; setCockpit(null); flash(m || "Festgehalten.", warn ? "warn" : "gut", { terminId: id, still: cockpitVon.current === "karte" }); void laden(); }}
          onAnrufen={(nummer, personId, name) => anrufen(nummer, personId, name)}
        />
      )}
      {/* 24.08.2026 (Justin): Jeder Raum erklaert sich beim ersten
          Betreten selbst — danach jederzeit ueber den Knopf unten rechts. */}
      <Rundgang raum="onboarding" titel={RUNDGAENGE.onboarding.titel} schritte={RUNDGAENGE.onboarding.schritte} />
    </div>
  );
}

/** „Mittwoch, 9. Dezember · Onboarding“ — das Datum läuft mit (eigener Takt, der Raum zeichnet nicht neu). */
function HeuteAuge() {
  const jetzt = useJetzt(60_000);
  return <>{datumLang(jetzt)} · Onboarding</>;
}

/** Die Rückmeldung an der Stelle der Arbeit — Haken (gut), Bernstein-Punkt (gespeichert, Mail nicht raus), Rot (Fehler).
 *  ort steht als data-rueck-ort dabei (je Ort wird höchstens einmal hingerollt); tabIndex -1: Ist der Knopf der Aktion
 *  danach weg, bekommt die Bestätigung den Tastatur-Fokus. */
function Rueckmeldung({ r, ort, zu, zuDoku, oben, kind }: { r: RueckDaten; ort: "oben" | "akte" | "notiz" | "weitere"; zu: () => void; zuDoku?: () => void; oben?: boolean; kind?: ReactNode }) {
  return (
    <div className={`on-gut r-onboarding-gut ${r.art}${oben ? " oben" : ""}`} role={r.art === "fehler" ? "alert" : "status"} data-rueck={r.n} data-rueck-ort={ort} tabIndex={-1}>
      <span className="r-onboarding-gut-zeichen" aria-hidden="true">
        {r.art === "gut"
          ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
          : r.art === "warn" ? <i className="on-punkt-farbe warn" /> : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 7v6M12 17h.01" /></svg>}
      </span>
      <span className="r-onboarding-gut-text">
        {/* Nachprüfung: Der Vorsatz nur, wenn der Satz vom Server es nicht schon selbst sagt — sonst stand es doppelt da. */}
        {r.art === "warn" && !SAGT_MAIL_WEG.test(r.text) && <b>{WARN_VORSATZ} </b>}
        {r.text}
        {kind}
      </span>
      {zuDoku && <button type="button" className="on-text-knopf r-onboarding-gut-tun" onClick={zuDoku}>Zur Doku ›</button>}
      <button type="button" className="r-onboarding-gut-zu" onClick={zu} aria-label="Hinweis schließen" title="Hinweis schließen"><X size={15} strokeWidth={1.8} aria-hidden="true" /></button>
    </div>
  );
}

/** Steht rechts, wenn die Liste leer ist (oder nicht kam): wie der Raum funktioniert — in drei Sätzen. */
function SoGehts({ wartende, leitung }: { wartende: boolean; leitung?: boolean }) {
  const punkte = wartende
    ? ["„Einladung senden“ schickt dem Kunden den Terminlink – er wählt seine Zeit selbst.",
       "Keine Reaktion? Anrufen und den Terminlink durchgeben – er steht nach dem Senden hier.",
       leitung ? "Als Leitung: Haken setzen und „Einladung an Auswahl“ – vorher zeigt eine Vorschau, wer sie bekommt." : "Jede Einladung steht danach in der Akte des Kunden."]
    : ["„Gespräch führen“ öffnet das Cockpit – Uhr, Agenda und deine Notiz in einem Fenster.",
       "Am Ende schaltet „Gespräch abschließen & freischalten“ das Konto des Kunden frei.",
       "Kam das Gespräch nicht zustande? „Kunde nicht erschienen“ – was der Kunde bekommt, hängt am Grund, den du wählst."];
  return (
    <div className="r-onboarding-akte-leer">
      <span className="r-onboarding-akte-leer-zeichen" aria-hidden="true"><Headset size={20} strokeWidth={1.6} /></span>
      <b>{wartende ? "So lädst du Wartende ein." : "So läuft ein Startgespräch."}</b>
      <p>{wartende ? "Sobald jemand in der Liste steht, siehst du hier alles zu ihm – mit allen Knöpfen." : "Sobald ein Termin in der Liste steht, siehst du hier alles dazu – mit allen Knöpfen."}</p>
      <ul>{punkte.map((p) => <li key={p}><i className="on-punkt-farbe still" aria-hidden="true" />{p}</li>)}</ul>
    </div>
  );
}

// ── „Als Nächstes“: nächster Termin, Countdown, Lage-Kurzzeile, großer Knopf ────────────────────────────────────
function NaechsterTermin({ t, onCockpit, onNichtErschienen }: { t: SgTermin; onCockpit: () => void; onNichtErschienen: () => void }) {
  const jetzt = useJetzt();
  const [lage, setLage] = useState<{ paket?: string | null; zahlungsstand?: string | null; bonitaet?: string | null } | null>(null);
  const [lageFehler, setLageFehler] = useState(false);
  useEffect(() => {
    let weg = false;
    setLage(null); setLageFehler(false);
    // Derselbe Abruf wie die Akte rechts (lageHolen) — die schwere Abfrage läuft für denselben Kunden nur einmal.
    void lageHolen(t.personId).then((r) => { if (weg) return; if (r.ok) setLage(r.json); else setLageFehler(true); });
    return () => { weg = true; };
  }, [t.personId]);
  const cd = countdown(t.beginn, jetzt);
  const kurzLage = lage ? [lage.paket, lage.zahlungsstand, lage.bonitaet].filter(Boolean).join(" · ") : null;
  return (
    <>
      <span className="r-onboarding-naechst-auge">Als Nächstes · Startgespräch</span>
      <span className={`r-onboarding-countdown${cd.dran ? " dran" : ""}${cd.text.length > 12 ? " lang" : ""}`}>
        {cd.dran && <i className="on-punkt-farbe warn" aria-hidden="true" />}{cd.text}
      </span>
      <b className="r-onboarding-naechst-name">{t.name}</b>
      <span className="r-onboarding-naechst-zeit">
        {t.heute ? "Heute" : t.datumText} · {t.uhrzeit} Uhr · {t.dauerMin} min
        {t.terminArtText ? <em className="r-onboarding-naechst-art"><i style={punktFarbe(t.terminArtTon) ? { background: punktFarbe(t.terminArtTon) } : undefined} aria-hidden="true" />{t.terminArtText}</em> : null}
      </span>
      <span className="r-onboarding-naechst-text">{kurzLage || (lageFehler ? "Lage gerade nicht ladbar – in der Akte des Termins kannst du es noch einmal versuchen." : lage === null ? "Lade Lage …" : "Lage steht in der Akte.")}</span>
      <div className="r-onboarding-naechst-knoepfe">
        <button type="button" className="r-onboarding-weiss" onClick={onCockpit}><Headset size={17} strokeWidth={1.75} aria-hidden="true" /> Gespräch führen</button>
        {t.telefon && <button type="button" className="r-onboarding-glas" onClick={() => anrufen(t.telefon, t.personId, t.name)} aria-label={`${t.name} anrufen`}><Phone size={15} strokeWidth={1.75} aria-hidden="true" /> Anrufen</button>}
        <Link href={`/agent/kunden?person=${t.personId}`} className="r-onboarding-glas" aria-label={`Akte von ${t.name} öffnen`}><ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" /> Akte öffnen</Link>
      </div>
      {/* 24.08.2026 (Auftrag des Inhabers): „Kunde nicht erschienen“ steht LEISE hier — das Ziel ist das Gespräch,
          nicht der No-Show. E-567: die Gründe öffnen sich im Dialog, die Karte bleibt stehen. */}
      <button type="button" className="r-onboarding-naechst-leise" aria-haspopup="dialog" onClick={onNichtErschienen}>Kunde nicht erschienen</button>
    </>
  );
}

// ── Die Akte eines Termins (rechts) — alles, was früher in der aufgeklappten Terminkarte stand ──────────────────
function TerminAkte({ t, notiz, setNotiz, rueck, schliesseRueck, flash, onFertig, onCockpit, onZurueck, zuDoku }: {
  t: SgTermin; notiz: string; setNotiz: (text: string) => void; rueck: RueckDaten | null; schliesseRueck: () => void;
  flash: Melde; onFertig: () => void; onCockpit: () => void; onZurueck: () => void; zuDoku: () => void;
}) {
  const melden = useMeldung();
  const jetzt = useJetzt();
  const [busy, setBusy] = useState<string | null>(null);
  const [verlauf, setVerlauf] = useState<any[] | null>(null);
  const [verlaufFehler, setVerlaufFehler] = useState(false);
  const [verlaufNr, setVerlaufNr] = useState(0);
  // Nachprüfung: Der Verlauf zeigt die neuesten Einträge, der Rest ist einen Klick weiter — keine eigene Rollfläche
  // mehr in der (selbst rollenden) Akte.
  const [alleEintraege, setAlleEintraege] = useState(false);
  const [notizFehler, setNotizFehler] = useState<string | null>(null);
  // 24.08.2026: derselbe Weg wie auf der Karte „Als Nächstes“, damit niemand zwei
  // verschiedene Bedeutungen von „nicht erschienen“ lernen muss.
  const [neOffen, setNeOffen] = useState(false);
  // E-567: „Gespräch fand statt“ schaltet frei und schickt eine Mail — erst ein Satz, was passiert, dann der Klick.
  const [frage, setFrage] = useState(false);
  const notizRef = useRef<HTMLElement>(null);
  const neRef = useRef<HTMLDivElement>(null);
  // Der Dialog „Gespräch fand statt“ geht zu, sobald das Eintragen läuft — die Rückmeldung steht dann oben in der Akte.
  useEffect(() => { if (busy === "erledigt") setFrage(false); }, [busy]);
  useEffect(() => {
    let weg = false;
    void sicher(api(`/agent/onboarding/person/${t.personId}/verlauf`)).then((r) => { if (weg) return; setVerlauf(r.ok ? (r.json.verlauf ?? []) : []); setVerlaufFehler(!r.ok); });
    return () => { weg = true; };
  }, [t.personId, verlaufNr]);
  // Öffnet sich die Grund-Wahl weiter unten: dorthin rollen.
  useEffect(() => { if (neOffen) window.requestAnimationFrame(() => insBild(neRef.current)); }, [neOffen]);

  const notizSpeichern = async () => {
    const text = notiz.trim();
    if (text.length < 2) { setNotizFehler("Bitte etwas mehr als ein Zeichen."); zeigeFehler(notizRef.current); return; }
    setBusy("notiz"); setNotizFehler(null);
    const r = await sicher(api(`/agent/onboarding/person/${t.personId}/notiz`, { method: "POST", body: JSON.stringify({ notiz: text }) }));
    setBusy(null);
    if (!r.ok) { const f = r.json?.error || "Die Notiz wurde nicht gespeichert."; setNotizFehler(f); melden(f, "fehler"); zeigeFehler(notizRef.current); return; }
    setNotiz(""); setVerlauf(r.json.verlauf ?? []); setVerlaufFehler(false);
    flash("Notiz gespeichert – sie steht im Verlauf des Kunden.", "gut", { terminId: t.id, ort: "notiz" });
  };
  // 24.08.2026: Nur noch „Gespräch fand statt“ (früher „Nachtragen: geführt“) geht diesen Weg. „Nicht
  // erschienen“ läuft über die Grund-Wahl — siehe unten.
  const dokumentieren = async (ergebnis: "erledigt") => {
    setBusy(ergebnis);
    const r = await sicher(api(`/agent/onboarding/termine/${t.id}/ergebnis`, { method: "POST", body: JSON.stringify({ ergebnis, notiz: notiz.trim() || undefined }) }));
    setBusy(null);
    // Nachprüfung: Ein Fehler steht direkt unter den Knöpfen, an denen geklickt wurde (ort „weitere“), nicht oben.
    if (!r.ok) { flash(r.json?.error || "Nicht gespeichert – bitte erneut versuchen.", "fehler", { terminId: t.id, ort: "weitere" }); return; }
    flash(r.json.hinweis || "Festgehalten.", "gut", { terminId: t.id, zuDoku: true }); setNotiz(""); onFertig();
  };
  const einladen = async () => {
    setBusy("einladung");
    const r = await sicher(api(`/agent/onboarding/person/${t.personId}/einladung`, { method: "POST" }));
    setBusy(null);
    // E-567: Ohne E-Mail an der Person nimmt der Server die aus der Bestellung — dann steht hier nicht „an null“.
    // Nachprüfung: Die Bestätigung steht am Knopf (ort „weitere“) — vorher sprang die Akte von dort nach ganz oben.
    if (r.ok) flash(`Einladung verschickt${t.email ? ` an ${t.email}` : ""} – der Kunde wählt seine Zeit selbst.`, "gut", { terminId: t.id, ort: "weitere" });
    else flash(r.json?.error || r.json?.grund || "Nicht verschickt – bitte später erneut.", "fehler", { terminId: t.id, ort: "weitere" });
  };

  const s = terminStand(t);
  const gebucht = t.status === "gebucht";
  const doku = sgZuDokumentieren(t);
  const cd = gebucht ? countdown(t.beginn, jetzt) : null;
  // Wo die Bestätigung steht: am Notizfeld, unter „Ohne Cockpit geführt …“ (nur solange der Kasten da ist) oder oben.
  const rueckNotiz = rueck && rueck.ort === "notiz" ? rueck : null;
  const rueckWeitere = rueck && rueck.ort === "weitere" && gebucht ? rueck : null;
  const rueckAkte = rueck && !rueckNotiz && !rueckWeitere ? rueck : null;
  return (
    <div className="r-onboarding-akte-innen">
      <button type="button" className="r-onboarding-zurueck" onClick={onZurueck}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        Zurück zur Liste
      </button>
      {rueckAkte && <Rueckmeldung r={rueckAkte} ort="akte" zu={schliesseRueck} zuDoku={rueckAkte.zuDoku && doku ? zuDoku : undefined} />}
      <span className="on-auge r-onboarding-akte-auge">Startgespräch</span>
      <h2 className="r-onboarding-titel">{t.name}</h2>
      <p className="r-onboarding-zeitzeile">
        {t.heute ? "Heute" : t.datumText} · {t.uhrzeit} Uhr · {t.dauerMin} min{cd ? <> · <span className={cd.dran ? "dran" : undefined}>{cd.text}</span></> : null}
      </p>
      <div className="r-onboarding-chips">
        <span className="on-marke-chip"><i className={`on-punkt-farbe ${s.ton}`} aria-hidden="true" />{s.wort}</span>
        {t.terminArtText && <span className="r-onboarding-chip-leise"><i style={punktFarbe(t.terminArtTon) ? { background: punktFarbe(t.terminArtTon) } : undefined} aria-hidden="true" />{t.terminArtText}</span>}
        <span className="r-onboarding-chip-leise">{t.telefon || "keine Nummer hinterlegt"}</span>
        {t.email && <span className="r-onboarding-chip-leise">{t.email}</span>}
      </div>

      <div className="r-onboarding-knoepfe">
        {gebucht && <button type="button" className="on-knopf" onClick={onCockpit}><Headset size={16} strokeWidth={1.75} aria-hidden="true" /> Gespräch führen</button>}
        {/* P10: Das Cockpit trägt die Agenda nach und schließt ab — erst
            damit verschwindet der Termin und die Vergütung wird gebucht. */}
        {doku && <button type="button" className="on-knopf" onClick={onCockpit}>Doku nachtragen &amp; abschließen</button>}
        {t.telefon && <button type="button" className="on-leise-knopf" onClick={() => anrufen(t.telefon, t.personId, t.name)} aria-label={`${t.name} anrufen`}><Phone size={15} strokeWidth={1.75} aria-hidden="true" /> Anrufen</button>}
        <Link href={`/agent/kunden?person=${t.personId}`} className="on-leise-knopf" aria-label={`Akte von ${t.name} öffnen`}><ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" /> Akte öffnen</Link>
      </div>
      {doku && <p className="r-onboarding-tipp"><i className="on-punkt-farbe warn" aria-hidden="true" />Das Gespräch fand statt, die Doku fehlt. Im Cockpit hakst du die Agenda ab und schließt ab – erst dann gibt es die Vergütung.</p>}

      {gebucht && (
        <div className="r-onboarding-weitere">
          <h3>Ohne Cockpit geführt – oder nicht zustande gekommen?</h3>
          <div className="r-onboarding-weitere-reihe">
            <button type="button" className="on-leise-knopf" aria-haspopup="dialog" onClick={() => setFrage(true)} disabled={!!busy}>{busy === "erledigt" ? "Trägt ein …" : "Gespräch fand statt – eintragen"}</button>
            {/* VORHER (bis 24.08.2026): Dieser Knopf schickte sofort und
                ohne Rückfrage die Mail „Termin verpasst“ — auch wenn der
                Kunde in Wahrheit abgesagt hatte oder die Nummer falsch war.
                NACHHER klappt die Grund-Wahl auf: erst der Grund, dann die
                dazu passende Folge. GRUND: Auftrag des Inhabers vom 24.08.2026. */}
            <button type="button" className="on-leise-knopf" aria-expanded={neOffen} onClick={() => setNeOffen((v) => !v)} disabled={!!busy}>
              {neOffen ? "Doch nicht" : "Kunde nicht erschienen"}
            </button>
            <button type="button" className="on-leise-knopf" onClick={() => void einladen()} disabled={!!busy}
                    title="Schickt dem Kunden den Terminlink noch einmal per E-Mail – er wählt eine neue Zeit selbst.">{busy === "einladung" ? "Sendet …" : "Einladung nochmal schicken"}</button>
          </div>
          {rueckWeitere && <Rueckmeldung r={rueckWeitere} ort="weitere" zu={schliesseRueck} />}
          {neOffen ? (
            <div ref={neRef} className="r-onboarding-ne-platz">
              <NichtErschienenWahl
                termin={{ id: t.id, name: t.name }}
                onAbbruch={() => setNeOffen(false)}
                onFertig={(hinweis, warn) => { setNeOffen(false); flash(hinweis, warn ? "warn" : "gut", { terminId: t.id }); onFertig(); }}
              />
            </div>
          ) : (
            <p className="r-onboarding-weitere-satz">„Gespräch fand statt“ schaltet das Konto frei und schickt dem Kunden eine Mail – die Doku machst du danach im Cockpit. Nicht zustande gekommen? Was der Kunde bekommt, hängt am Grund: neuer Termin, Bitte um die richtige Nummer – oder gar nichts. „Einladung nochmal schicken“ schickt ihm den Terminlink noch einmal per E-Mail.</p>
          )}
        </div>
      )}

      <section className="r-onboarding-block">
        <h3>Lage des Kunden</h3>
        <div className="r-onboarding-lage"><LageTafel personId={t.personId} basis="/agent/onboarding/person" holen={lageHolen} /></div>
      </section>

      <section className="r-onboarding-block" ref={notizRef}>
        <h3>Notiz zum Kunden</h3>
        <label className="on-feld">
          <span className="on-nur-leser">Notiz zum Kunden</span>
          <textarea className="on-eingabe" rows={3} value={notiz} maxLength={4000} aria-invalid={notizFehler ? true : undefined}
                    onChange={(e) => { setNotiz(e.target.value); setNotizFehler(null); }}
                    placeholder="Was ist zu wissen? Steht danach im Verlauf des Kunden." aria-label="Notiz zum Kunden" />
          {/* Nachprüfung: Bei einem einzigen Zeichen ist „Notiz speichern“ gesperrt — hier steht, warum. */}
          <small className="r-onboarding-notiz-hinweis" data-fehlt={notiz.trim().length === 1 ? "ja" : undefined} aria-live="polite">
            {notiz.trim().length === 1 ? "Noch ein Zeichen – ab zwei Zeichen lässt sich die Notiz speichern." : "Steht nach dem Speichern im Verlauf. Bei „Gespräch fand statt“ geht der Text mit."}
          </small>
        </label>
        <div className="r-onboarding-form-reihe">
          <button type="button" className="on-leise-knopf" onClick={() => void notizSpeichern()} disabled={busy === "notiz" || notiz.trim().length < 2}>{busy === "notiz" ? "Speichert …" : "Notiz speichern"}</button>
          {notizFehler && <p className="on-fehlertext" role="alert">{notizFehler}</p>}
        </div>
        {rueckNotiz && <Rueckmeldung r={rueckNotiz} ort="notiz" zu={schliesseRueck} />}
      </section>

      <section className="r-onboarding-block">
        <h3>Verlauf</h3>
        {!verlauf && <div className="r-onboarding-lade klein" aria-busy="true" aria-label="Der Verlauf wird geladen"><div className="on-skelett" /><div className="on-skelett" /></div>}
        {verlauf && verlaufFehler && (
          <p className="r-onboarding-verlauf-fehler" role="alert">Der Verlauf ließ sich gerade nicht laden. <button type="button" className="on-text-knopf" onClick={() => { setVerlauf(null); setVerlaufNr((n) => n + 1); }}>Noch einmal laden</button></p>
        )}
        {verlauf && !verlaufFehler && verlauf.length === 0 && <p className="r-onboarding-leise">Noch kein Eintrag.</p>}
        {verlauf && verlauf.length > 0 && (
          <>
            <ol className="on-zeitleiste r-onboarding-verlauf" id={`r-onboarding-verlauf-${t.id}`}>
              {(alleEintraege ? verlauf : verlauf.slice(0, VERLAUF_ERST)).map((v: any, i: number) => (
                <li key={i} style={{ ["--i" as any]: Math.min(i, 10) }}>
                  <i className="on-punkt-farbe still" aria-hidden="true" />
                  <div><b>{v.agent_name || "System"}</b>{v.notiz && <p>{v.notiz}</p>}</div>
                  <time>{zeitTag(v.am)}</time>
                </li>
              ))}
            </ol>
            {verlauf.length > VERLAUF_ERST && (
              <button type="button" className="on-text-knopf r-onboarding-verlauf-mehr" aria-expanded={alleEintraege} aria-controls={`r-onboarding-verlauf-${t.id}`}
                      onClick={() => setAlleEintraege((v) => !v)}>
                {alleEintraege ? "Nur die neuesten zeigen" : `Alle ${verlauf.length} Einträge zeigen`}
              </button>
            )}
          </>
        )}
      </section>

      {t.notiz && (
        <section className="r-onboarding-block">
          <h3>Gesprächsnotiz</h3>
          <p className="r-onboarding-gespraech">{String(t.notiz).replace(/^Gesprächsnotiz:\s*/i, "")}</p>
        </section>
      )}

      {frage && (
        <Dialog offen titel="Gespräch fand statt – eintragen?" unter={`Startgespräch mit ${t.name} · ${t.heute ? "heute" : t.datumText}, ${t.uhrzeit} Uhr`} zu={() => setFrage(false)}
          fuss={<>
            <button type="button" className="on-leise-knopf" onClick={() => setFrage(false)}>Abbrechen</button>
            <button type="button" className="on-knopf" disabled={!!busy} onClick={() => void dokumentieren("erledigt")}>Ja, eintragen</button>
          </>}>
          <div className="r-onboarding-portal">
            <ul className="r-onboarding-dialog-punkte">
              <li><i className="on-punkt-farbe gruen" aria-hidden="true" />Das Konto des Kunden wird voll freigeschaltet – er sieht danach seinen Fahrplan.</li>
              <li><i className="on-punkt-farbe blau" aria-hidden="true" />Er bekommt eine E-Mail, dass sein Bereich frei ist.</li>
              <li><i className="on-punkt-farbe warn" aria-hidden="true" />Der Termin steht danach unter „Zu dokumentieren“. Die Doku machst du im Cockpit – erst dann gibt es deine Vergütung.</li>
            </ul>
            {notiz.trim()
              ? <p className="on-hinweis r-onboarding-dialog-notiz"><i className="on-punkt-farbe still" aria-hidden="true" /><span>Deine Notiz geht mit in den Verlauf: „{kurz(notiz)}“</span></p>
              : <p className="r-onboarding-leise">Tipp: Was du unter „Notiz zum Kunden“ tippst, geht mit in den Verlauf.</p>}
          </div>
        </Dialog>
      )}
    </div>
  );
}

// ── Die Wartenden (übernommen aus calendar.tsx, E-051) ───────────────────────
// E-184 (11.09.2026, Team-Feedback Punkt 4): Die Leitung sieht hier ALLE
// Kunden aller Mitarbeiter ohne gebuchtes Startgespräch — Chips „Kein
// Startgespräch gebucht" (Standard) / „Alle", „Noch nie eingeladen" / „Länger
// als 7 Tage nicht" / „Egal", Auswahlfeld je Betreuer — und lädt per
// Sammelversand ein: erst die Vorschau (wer geht, wer wird warum
// übersprungen), dann „Jetzt senden". Jede Einladung steht danach in der Akte.
// Für alle anderen Rollen bleibt die Liste, wie sie war: eigene Kunden,
// Einzelknopf je Zeile. Der Server bildet die Empfängermenge selbst — die
// Haken hier sind ein Wunsch, keine Wahrheit.
// E-567: derselbe Arbeitsplatz wie die Termine — links die Liste, rechts die Akte des Kunden; Vorschau und Ergebnis
// des Sammelversands im Dialog. Der „Terminlink zum Durchgeben“ bleibt stehen, auch wenn die Zeile aus dem Filter fällt.
type SgFilter = "kein_startgespraech" | "alle";
type EingeladenFilter = "nie" | "aelter7" | "alle";
interface BetreuerEintrag { id: number | null; name: string; anzahl: number }
interface SammelZeile { personId: number; name: string; grund: string }
interface SammelVorschau { wuerdenGehen: number; uebersprungen: SammelZeile[]; namen: string[]; alle: boolean; personIds: number[]; stand: { filter: SgFilter; eingeladen: EingeladenFilter; betreuer: string } }
interface SammelErgebnis { gesendet: number; uebersprungen: SammelZeile[]; fehlgeschlagen: SammelZeile[]; meldung: string }
const SG_CHIPS: [SgFilter, string][] = [["kein_startgespraech", "Kein Startgespräch gebucht"], ["alle", "Alle"]];
const EIN_CHIPS: [EingeladenFilter, string][] = [["nie", "Noch nie eingeladen"], ["aelter7", "Länger als 7 Tage nicht"], ["alle", "Egal"]];
const tageSeit = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
const vorTagen = (n: number) => n === 0 ? "heute" : n === 1 ? "gestern" : `vor ${n} Tagen`;

/** Der Stand eines Wartenden im Klartext (E-283: das Limit-Gespräch eigens — es ist nie das Startgespräch). */
function wartendStand(w: Wartender): { gebucht: boolean; ton: Ton; text: string; kurz: string } {
  const gebucht = w.terminGebucht ?? !!w.terminAm;
  const q = w.naechsterTerminQuelle;
  const terminArt = q === "onboarding_call" || !q ? "Startgespräch gebucht" : q === "inkasso_call" ? "Termin (Inkasso) gebucht — kein Startgespräch" : q === "support" ? "Termin (Support) gebucht — kein Startgespräch" : q === "limit_gespraech" ? "Limit-Gespräch gebucht — kein Startgespräch" : "Termin gebucht — kein Startgespräch";
  if (gebucht) return { gebucht, ton: q === "onboarding_call" || !q ? "gruen" : "warn", text: `${terminArt}: ${zeitTag(w.naechsterTerminAm || w.terminAm || "")}`, kurz: q === "onboarding_call" || !q ? "Termin gebucht" : "anderer Termin" };
  if (w.terminAm) return { gebucht, ton: "warn", text: `Termin war ${zeitTag(w.terminAm)} — ohne Ergebnis`, kurz: "Termin ohne Ergebnis" };
  if (w.eingeladenAm) return { gebucht, ton: "warn", text: `Eingeladen am ${zeitTag(w.eingeladenAm)} — noch keine Buchung`, kurz: "eingeladen" };
  return { gebucht, ton: "rot", text: "Noch nie eingeladen", kurz: "nie eingeladen" };
}

function Wartende({ onGeaendert, flash, rueck, schliesseRueck, handy, mobilAkte, setMobilAkte, onAlleOffenen }: {
  onGeaendert: () => void; flash: Melde; rueck: RueckDaten | null; schliesseRueck: () => void; handy: boolean; mobilAkte: boolean; setMobilAkte: (an: boolean) => void; onAlleOffenen: () => void;
}) {
  const melden = useMeldung();
  const [zeilen, setZeilen] = useState<Wartender[] | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [sgFilter, setSgFilter] = useState<SgFilter>("kein_startgespraech");
  const [eingeladen, setEingeladen] = useState<EingeladenFilter>("alle");
  const [betreuer, setBetreuer] = useState("");
  const [leitung, setLeitung] = useState(false);
  const [betreuerListe, setBetreuerListe] = useState<BetreuerEintrag[]>([]);
  const [auswahl, setAuswahl] = useState<Set<number>>(() => new Set());
  const [busy, setBusy] = useState<number | null>(null);
  const [link, setLink] = useState<Record<number, string>>({});
  const [vorschau, setVorschau] = useState<SammelVorschau | null>(null);
  const [ergebnis, setErgebnis] = useState<SammelErgebnis | null>(null);
  const [sammelBusy, setSammelBusy] = useState(false);
  const [sammelFehler, setSammelFehler] = useState<string | null>(null);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [laedtGerade, setLaedtGerade] = useState(false);
  const [kopiert, setKopiert] = useState<number | null>(null);
  const sammelRef = useRef<HTMLDivElement>(null);
  // ── Nachprüfung (E-567) ──
  // Am Handy liegen Betreuer-Auswahl und Sammelversand hinter einer beschrifteten Klappe — vorher kamen erst nach
  // ~720 px Bedienelementen die ersten Wartenden. Am Rechner steht alles offen da.
  const [werkzeugAuf, setWerkzeugAuf] = useState(false);
  // Wo die Vorschau angefragt wurde (oben im Sammel-Kasten oder unten am Listenende) — dort steht ein Fehler.
  const [sammelOrt, setSammelOrt] = useState<"oben" | "unten">("oben");
  const sammelEndeRef = useRef<HTMLDivElement>(null);
  // Der Knopf, der die Vorschau öffnete: Nach Abbrechen/Esc/Schließen kehrt der Fokus dorthin zurück (er war während
  // der Prüfung gesperrt, deshalb kannte der Dialog ihn nicht und der Fokus fiel auf die Seite).
  const oeffner = useRef<HTMLElement | null>(null);
  // Der Dialog liest „zu“ einmal beim Öffnen — darum steht „sendet gerade“ zusätzlich in einem Ref: Esc während
  // „Sendet …“ schließt die Vorschau nicht mehr (vorher ging sie trotzdem zu).
  const sammelBusyRef = useRef(false);
  sammelBusyRef.current = sammelBusy;
  const akteRef = useRef<HTMLElement>(null);
  const fokusZumOeffner = () => window.requestAnimationFrame(() => {
    const o = oeffner.current as HTMLButtonElement | null;
    const ziel = o && o.isConnected && !o.disabled ? o : sammelRef.current?.querySelector<HTMLElement>("button:not([disabled])") ?? null;
    ziel?.focus({ preventScroll: true });
  });
  // Vorschau ohne Ergebnis zu (Abbrechen, Esc, ×) oder Ergebnis zu: der Fokus kehrt zum Knopf zurück, der sie öffnete.
  const warOffen = useRef({ v: false, e: false });
  useEffect(() => {
    const vorher = warOffen.current;
    warOffen.current = { v: !!vorschau, e: !!ergebnis };
    if ((vorher.v && !vorschau && !ergebnis) || (vorher.e && !ergebnis)) fokusZumOeffner();
  }, [vorschau, ergebnis]); // eslint-disable-line react-hooks/exhaustive-deps

  const laden = useCallback(async () => {
    const q = new URLSearchParams({ filter: sgFilter, eingeladen });
    if (betreuer) q.set("betreuer", betreuer);
    setLaedtGerade(true);
    const r = await sicher(api(`/agent/onboarding/wartende?${q.toString()}`));
    setLaedtGerade(false);
    if (r.ok) {
      const neu: Wartender[] = r.json.wartende || [];
      setZeilen(neu); setLeitung(!!r.json.leitung); setBetreuerListe(r.json.betreuerListe || []); setFehler(null);
      // Die Auswahl darf nur enthalten, was gerade sichtbar ist.
      setAuswahl((a) => new Set(Array.from(a).filter((id) => neu.some((z) => z.personId === id))));
      // Eine stehende Vorschau gehört zu einer anderen Empfängermenge — weg damit.
      setVorschau(null);
    } else setFehler(r.json?.error || `Die Liste kam nicht (HTTP ${r.status}).`);
  }, [sgFilter, eingeladen, betreuer]);
  useEffect(() => { void laden(); }, [laden]);

  const einladen = async (w: Wartender) => {
    setBusy(w.personId);
    const r = await sicher(api(`/agent/onboarding/wartende/${w.personId}/einladung`, { method: "POST" }));
    setBusy(null);
    if (r.json?.terminLink) setLink((l) => ({ ...l, [w.personId]: r.json.terminLink }));
    if (r.ok) { flash(`Einladung verschickt – ${w.name} hat den Terminlink per E-Mail bekommen.`, "gut", { personId: w.personId, link: r.json?.terminLink ?? null }); void laden(); onGeaendert(); }
    else flash(r.json?.error || r.json?.grund || "Nicht verschickt – bitte anrufen und den Link durchgeben.", "fehler", { personId: w.personId, link: r.json?.terminLink ?? null });
  };
  const kopieren = async (personId: number, text: string) => {
    try { await navigator.clipboard.writeText(text); setKopiert(personId); window.setTimeout(() => setKopiert((k) => (k === personId ? null : k)), 2200); }
    catch { melden("Kopieren ging nicht – bitte den Link markieren und kopieren.", "fehler"); }
  };

  // ── Sammelversand (nur Leitung) ────────────────────────────────────────
  const sichtbar = zeilen ?? [];
  const alleGewaehlt = sichtbar.length > 0 && sichtbar.every((w) => auswahl.has(w.personId));
  const umschalten = (id: number) => setAuswahl((a) => { const n = new Set(a); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const alleWaehlen = () => setAuswahl(alleGewaehlt ? new Set() : new Set(sichtbar.map((w) => w.personId)));
  // Der Filterstand wird in die Vorschau EINGEFROREN: Was die Leitung gesehen
  // hat, wird gesendet — nicht, was sie danach noch umgeschaltet hat.
  type SammelStand = SammelVorschau["stand"];
  const sammelBody = (alle: boolean, personIds: number[], schreiben: boolean, stand: SammelStand) => JSON.stringify(alle
    ? { alle: true, filter: stand.filter, eingeladen: stand.eingeladen, betreuer: stand.betreuer || undefined, schreiben }
    : { personIds, filter: stand.filter, schreiben });
  const sammelVorschau = async (alle: boolean, ort: "oben" | "unten" = "oben") => {
    const personIds = alle ? [] : Array.from(auswahl);
    if (!alle && personIds.length === 0) return;
    // Der Knopf, der die Vorschau anfragt (beim Klick/Enter steht der Fokus auf ihm) — dorthin kehrt der Fokus zurück.
    const akt = document.activeElement;
    oeffner.current = akt instanceof HTMLElement && akt !== document.body ? akt : null;
    const stand: SammelStand = { filter: sgFilter, eingeladen, betreuer };
    setSammelBusy(true); setErgebnis(null); setSammelFehler(null); setSammelOrt(ort);
    const r = await sicher(api("/agent/onboarding/wartende/einladen", { method: "POST", body: sammelBody(alle, personIds, false, stand) }));
    setSammelBusy(false);
    if (!r.ok) {
      const f = r.json?.error || "Die Vorschau kam nicht – bitte erneut versuchen."; setSammelFehler(f); melden(f, "fehler");
      // Nachprüfung: Der Fehler steht am Knopf, der geklickt wurde — oben im Sammel-Kasten oder unten am Listenende.
      zeigeFehler(ort === "unten" ? sammelEndeRef.current : sammelRef.current);
      window.setTimeout(() => { const o = oeffner.current as HTMLButtonElement | null; if (o?.isConnected && !o.disabled) o.focus({ preventScroll: true }); }, 280);
      return;
    }
    setVorschau({ wuerdenGehen: Number(r.json.wuerdenGehen || 0), uebersprungen: r.json.uebersprungen || [], namen: r.json.namen || [], alle, personIds, stand });
  };
  const sammelSenden = async () => {
    if (!vorschau || vorschau.wuerdenGehen === 0) return;
    setSammelBusy(true); setSammelFehler(null);
    const r = await sicher(api("/agent/onboarding/wartende/einladen", { method: "POST", body: sammelBody(vorschau.alle, vorschau.personIds, true, vorschau.stand) }));
    setSammelBusy(false);
    if (!r.ok) { const f = r.json?.error || "Der Versand ist nicht durchgelaufen – bitte die Liste neu laden und prüfen."; setSammelFehler(f); melden(f, "fehler"); return; }
    setVorschau(null); setAuswahl(new Set());
    setErgebnis({ gesendet: Number(r.json.gesendet || 0), uebersprungen: r.json.uebersprungen || [], fehlgeschlagen: r.json.fehlgeschlagen || [], meldung: r.json.meldung || "" });
    // Nachprüfung: Ging nichts raus, ist das ein roter Hinweis — ohne den Vorsatz „Gespeichert – die E-Mail …“, der zu
    // „Kunde nicht erschienen“ gehört (beim Sammelversand wurde nichts festgehalten).
    flash(r.json.meldung || `${r.json.gesendet} Einladungen verschickt.`, Number(r.json.gesendet || 0) === 0 ? "fehler" : "gut");
    void laden(); onGeaendert();
  };

  // ── Auswahl rechts (Akte) — die nächste rückt nach, wenn eine Zeile aus dem Filter fällt ──
  const aktuell = sichtbar.find((w) => w.personId === gewaehlt) ?? sichtbar[0] ?? null;
  useAkteOben(akteRef, aktuell?.personId ?? null);
  const vorige = useRef<Wartender[]>([]);
  useEffect(() => {
    if (gewaehlt != null && !sichtbar.some((w) => w.personId === gewaehlt)) {
      const alt = vorige.current.findIndex((w) => w.personId === gewaehlt);
      if (alt >= 0) {
        const n = sichtbar[Math.max(0, Math.min(alt, sichtbar.length - 1))];
        setGewaehlt(n ? n.personId : null);
        if (mobilAkte) setMobilAkte(false);
      }
    }
    vorige.current = sichtbar;
  }, [zeilen]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nachprüfung: Eine Rückmeldung gehört zu IHREM Kunden — beim Wechsel zu einem anderen verschwindet sie.
  const rueckNurFuer = (id: number) => { if (rueck && rueck.personId != null && rueck.personId !== id) schliesseRueck(); };
  const waehlen = (id: number) => { rueckNurFuer(id); setGewaehlt(id); if (istHandy()) setMobilAkte(true); };
  const zurueckZurListe = () => {
    const id = aktuell?.personId;
    setMobilAkte(false);
    window.requestAnimationFrame(() => { const z = id != null ? document.getElementById(`r-onboarding-w-${id}`) : null; if (z) { insBild(z, "center"); z.focus({ preventScroll: true }); } });
  };
  const tasten = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = sichtbar.findIndex((w) => w.personId === aktuell?.personId);
    const n = sichtbar[Math.max(0, Math.min(sichtbar.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (n) { rueckNurFuer(n.personId); setGewaehlt(n.personId); document.getElementById(`r-onboarding-w-${n.personId}`)?.focus(); }
  };
  // Eingeladen, und die Zeile ist danach aus dem Filter gefallen: Bestätigung (mit Terminlink) bleibt über der Liste.
  const rueckOben = rueck && rueck.personId != null && zeilen && !sichtbar.some((w) => w.personId === rueck.personId) ? rueck : null;

  const gesamt = betreuerListe.reduce((s, b) => s + b.anzahl, 0);
  const ansicht = ANSICHT.wartende;
  // Die Betreuer-Auswahl (nur Leitung) — am Rechner bei den Filtern, am Handy in der Klappe „Sammelversand & Betreuer“.
  const betreuerFeld = leitung ? (
    <label className="on-feld r-onboarding-betreuer">
      <span>Betreuer</span>
      <select className="on-eingabe" value={betreuer} onChange={(e) => setBetreuer(e.target.value)} aria-label="Betreuer">
        <option value="">Alle Mitarbeiter ({gesamt})</option>
        {betreuerListe.map((b) => <option key={b.id ?? "ohne"} value={b.id ?? "ohne"}>{b.name} ({b.anzahl})</option>)}
      </select>
    </label>
  ) : null;
  return (
    <>
      {rueckOben && (
        <Rueckmeldung r={rueckOben} ort="oben" zu={schliesseRueck} oben kind={rueckOben.link ? (
          <span className="r-onboarding-link oben"><span>Terminlink zum Durchgeben:</span> <code>{rueckOben.link}</code>
            <button type="button" className="on-text-knopf" onClick={() => void kopieren(rueckOben.personId!, rueckOben.link!)}><Copy size={13} strokeWidth={1.8} aria-hidden="true" />{kopiert === rueckOben.personId ? "Kopiert" : "Kopieren"}</button>
          </span>
        ) : undefined} />
      )}
      <div className={klassen("on-arbeitsplatz", "ob-block", "r-onboarding-flaeche", "r-onboarding-flaeche-wartende", mobilAkte && "akte-offen")}>
        <section className="on-arbeitsplatz-liste r-onboarding-liste" aria-label={ansicht.titel}>
          <header className="r-onboarding-liste-kopf">
            <div>
              <h2>{ansicht.titel}</h2>
              <p>{leitung ? "Leitung: alle Kunden aller Mitarbeiter. Haken setzen und die Auswahl einladen – oder alle offenen auf einmal. Jede Einladung steht danach in der Akte." : "Nach Wartezeit sortiert. Ohne Termin: Terminlink mit einem Klick. Ohne Reaktion: anrufen."}</p>
            </div>
            <span className="r-onboarding-liste-zahl" aria-label={`${sichtbar.length} Kunden`}>{zeilen ? <Zahl n={sichtbar.length} /> : "–"}</span>
            <button type="button" className="on-chip r-onboarding-zuruecksetzen" onClick={onAlleOffenen} aria-label="Zurück zu allen offenen Startgesprächen">
              Alle offenen <X size={13} strokeWidth={2} aria-hidden="true" />
            </button>
          </header>

          <div className="r-onboarding-filter">
            <div className="on-segment" role="group" aria-label="Startgespräch">
              {SG_CHIPS.map(([k, l]) => <button key={k} type="button" aria-pressed={sgFilter === k} onClick={() => setSgFilter(k)}>{l}</button>)}
            </div>
            <div className="r-onboarding-chips-reihe" role="group" aria-label="Einladung">
              {EIN_CHIPS.map(([k, l]) => <button key={k} type="button" className="on-chip" aria-pressed={eingeladen === k} onClick={() => setEingeladen(k)}>{l}</button>)}
            </div>
            {!handy && betreuerFeld}
          </div>

          {/* Nachprüfung: Am Handy liegen Betreuer-Auswahl und Sammelversand hinter dieser Klappe (ein Klick, beschriftet). */}
          {leitung && handy && (
            <button type="button" className="r-onboarding-werkzeug-knopf" aria-expanded={werkzeugAuf} aria-controls="r-onboarding-werkzeug" onClick={() => setWerkzeugAuf((v) => !v)}>
              <span><b>Sammelversand &amp; Betreuer</b><small>{[betreuer ? betreuerListe.find((b) => String(b.id ?? "ohne") === betreuer)?.name ?? "ein Betreuer" : "alle Mitarbeiter", auswahl.size > 0 ? `${auswahl.size} gewählt` : null].filter(Boolean).join(" · ")}</small></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          )}
          {leitung && (!handy || werkzeugAuf) && (
            <div id="r-onboarding-werkzeug" className="r-onboarding-werkzeug">
              {handy && betreuerFeld}
              <div className="r-onboarding-sammel" ref={sammelRef}>
                <label className="r-onboarding-haken-zeile">
                  <input type="checkbox" className="r-onboarding-haken" checked={alleGewaehlt} onChange={alleWaehlen} disabled={sichtbar.length === 0} />
                  <span>Alle sichtbaren wählen ({sichtbar.length})</span>
                </label>
                <div className="r-onboarding-sammel-knoepfe">
                  <button type="button" className="on-knopf klein" disabled={auswahl.size === 0 || sammelBusy} onClick={() => void sammelVorschau(false)}>{sammelBusy && !vorschau && sammelOrt === "oben" ? "Prüft …" : `Einladung an Auswahl (${auswahl.size})`}</button>
                  <button type="button" className="on-leise-knopf klein" disabled={sammelBusy || sichtbar.length === 0} onClick={() => void sammelVorschau(true)}>Alle offenen einladen</button>
                </div>
                {sammelFehler && !vorschau && sammelOrt === "oben" && <p className="on-fehlertext" role="alert">{sammelFehler}</p>}
                <p className="r-onboarding-sammel-satz">Erst kommt eine Vorschau: wer die Einladung bekommt und wer warum übersprungen wird. Gesendet wird erst danach.</p>
              </div>
            </div>
          )}

          {fehler && (
            <div className="r-onboarding-ladefehler" role="alert">
              <div><b>Die Liste kam nicht.</b><p>{fehler}</p></div>
              <button type="button" className="on-leise-knopf" disabled={laedtGerade} onClick={() => void laden()}><RotateCw size={15} strokeWidth={1.8} aria-hidden="true" />{laedtGerade ? "Lädt …" : "Noch einmal laden"}</button>
            </div>
          )}
          {!zeilen && !fehler && <div className="r-onboarding-lade" aria-busy="true" aria-label="Die Liste wird geladen"><div className="on-skelett" /><div className="on-skelett" /><div className="on-skelett" /></div>}
          {zeilen && sichtbar.length === 0 && (
            <Leer titel={`${sgFilter === "kein_startgespraech" ? "Niemand ohne gebuchtes Startgespräch" : "Niemand wartet"}${eingeladen === "nie" ? ", der noch nie eingeladen wurde" : eingeladen === "aelter7" ? ", der länger als 7 Tage nicht eingeladen wurde" : ""}.`}
                  text="Andere Filter zeigen vielleicht mehr – oben umschalten." />
          )}
          {sichtbar.length > 0 && (
            // Eine Liste (keine Auswahlliste): in jeder Zeile stehen Haken UND Knopf. Pfeil hoch/runter wechselt die Zeile.
            <div key={`${sgFilter}-${eingeladen}-${betreuer}`} className="r-onboarding-zeilen" role="list" aria-label="Wartende Kunden" onKeyDown={tasten}>
              {sichtbar.map((w, i) => {
                const st = wartendStand(w);
                const fokusZeile = w.personId === aktuell?.personId;
                const an = fokusZeile && (!handy || gewaehlt != null);
                const gewaehltHaken = auswahl.has(w.personId);
                return (
                  <div key={w.personId} role="listitem" className={`r-onboarding-wzeile${an ? " an" : ""}${gewaehltHaken ? " gewaehlt" : ""}${leitung ? " mit-wahl" : ""}`} style={{ ["--i" as any]: Math.min(i, 14) }}>
                    {leitung && (
                      <input type="checkbox" className="r-onboarding-haken" checked={gewaehltHaken} onChange={() => umschalten(w.personId)} aria-label={`${w.name} auswählen`} />
                    )}
                    <button id={`r-onboarding-w-${w.personId}`} type="button" aria-current={an ? "true" : undefined} tabIndex={fokusZeile ? 0 : -1} className="r-onboarding-waehlen" onClick={() => waehlen(w.personId)}>
                      <b>{w.name}</b>
                      <small>{[w.paket || "Paket", w.betreuer, w.tage != null ? `bezahlt ${vorTagen(w.tage)}` : null].filter(Boolean).join(" · ")}</small>
                      <span className="r-onboarding-stand"><i className={`on-punkt-farbe ${st.ton}`} aria-hidden="true" />{st.kurz}{w.verpasst > 0 ? ` · ${w.verpasst}× nicht erschienen` : ""}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          {/* Am Listenende: bei langen Listen — und am Handy immer, solange die Klappe oben zu ist. */}
          {leitung && auswahl.size > 0 && (sichtbar.length > 6 || (handy && !werkzeugAuf)) && (
            <div className="r-onboarding-sammel-ende" ref={sammelEndeRef}>
              <span>{auswahl.size} gewählt</span>
              <button type="button" className="on-knopf klein" disabled={sammelBusy} onClick={() => void sammelVorschau(false, "unten")}>{sammelBusy && !vorschau && sammelOrt === "unten" ? "Prüft …" : `Einladung an Auswahl (${auswahl.size})`}</button>
              {sammelFehler && !vorschau && sammelOrt === "unten" && <p className="on-fehlertext" role="alert">{sammelFehler}</p>}
            </div>
          )}
        </section>

        {(!handy || mobilAkte) && (
          <section ref={akteRef} className="on-arbeitsplatz-akte r-onboarding-akte" aria-label="Akte des Kunden">
            {aktuell ? (() => {
              const w = aktuell; const st = wartendStand(w);
              const rw = rueck && rueck.personId === w.personId ? rueck : null;
              return (
                <div className="r-onboarding-akte-innen" key={w.personId}>
                  <button type="button" className="r-onboarding-zurueck" onClick={zurueckZurListe}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
                    Zurück zur Liste
                  </button>
                  {rw && <Rueckmeldung r={rw} ort="akte" zu={schliesseRueck} />}
                  <span className="on-auge r-onboarding-akte-auge">Wartet auf Startgespräch</span>
                  <h2 className="r-onboarding-titel">{w.name}</h2>
                  <p className="r-onboarding-zeitzeile">{[w.paket || "Paket", w.tage != null ? `bezahlt ${vorTagen(w.tage)}` : null].filter(Boolean).join(" · ")}</p>
                  <div className="r-onboarding-chips">
                    <span className="on-marke-chip"><i className={`on-punkt-farbe ${st.ton}`} aria-hidden="true" />{st.text}</span>
                    {w.betreuer && <span className="r-onboarding-chip-leise">Betreuer: {w.betreuer}</span>}
                  </div>
                  <dl className="r-onboarding-fakten">
                    <div><dt>Zuletzt eingeladen</dt><dd>{w.letzteEinladung ? `${vorTagen(tageSeit(w.letzteEinladung))}${(w.einladungen7 ?? 0) > 1 ? ` (${w.einladungen7}× in 7 Tagen)` : ""}` : w.eingeladenAm ? zeitTag(w.eingeladenAm) : "noch nie"}</dd></div>
                    <div><dt>Nicht erschienen</dt><dd>{w.verpasst > 0 ? `${w.verpasst}×` : "noch nie"}</dd></div>
                    <div><dt>Telefon</dt><dd>{w.telefon || "keine Nummer hinterlegt"}</dd></div>
                    <div><dt>E-Mail</dt><dd>{w.email || "keine E-Mail hinterlegt"}</dd></div>
                  </dl>
                  {link[w.personId] && (
                    <p className="r-onboarding-link">
                      <span>Terminlink zum Durchgeben:</span> <code>{link[w.personId]}</code>
                      <button type="button" className="on-text-knopf" onClick={() => void kopieren(w.personId, link[w.personId])}><Copy size={13} strokeWidth={1.8} aria-hidden="true" />{kopiert === w.personId ? "Kopiert" : "Kopieren"}</button>
                    </p>
                  )}
                  <div className="r-onboarding-knoepfe">
                    {w.telefon && <button type="button" className="on-knopf" onClick={() => anrufen(w.telefon, w.personId, w.name)} aria-label={`${w.name} anrufen`}><Phone size={15} strokeWidth={1.75} aria-hidden="true" /> Anrufen</button>}
                    {!st.gebucht && <button type="button" className={w.telefon ? "on-leise-knopf" : "on-knopf"} disabled={busy === w.personId} onClick={() => void einladen(w)}>{busy === w.personId ? "Sendet …" : (w.eingeladenAm || w.letzteEinladung) ? "Erneut einladen" : "Einladung senden"}</button>}
                    <Link href={`/agent/kunden?person=${w.personId}`} className="on-leise-knopf" aria-label={`Akte von ${w.name} öffnen`}><ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" /> Akte öffnen</Link>
                  </div>
                  <p className="r-onboarding-tipp">
                    <i className="on-punkt-farbe still" aria-hidden="true" />
                    {st.gebucht ? "Der Kunde hat schon einen Termin – eine neue Einladung braucht es nicht." : "Die Einladung schickt den Terminlink per E-Mail – der Kunde wählt seine Zeit selbst. Keine Reaktion? Anrufen und den Link durchgeben."}
                  </p>
                </div>
              );
            })() : zeilen && <SoGehts wartende leitung={leitung} />}
          </section>
        )}
      </div>

      {vorschau && (
        // Am Handy ein Blatt über die volle Breite — „breit“ (860 px) gilt nur am Rechner.
        <Dialog offen breit={!handy} label="Sammelversand prüfen"
          titel={vorschau.wuerdenGehen === 0 ? "Keine Einladung würde rausgehen" : `${vorschau.wuerdenGehen} ${vorschau.wuerdenGehen === 1 ? "Einladung würde" : "Einladungen würden"} jetzt rausgehen`}
          unter={vorschau.alle ? "Alle offenen in dieser Ansicht – so, wie du sie gerade gesehen hast." : "Deine Auswahl – so, wie du sie gerade gesehen hast."}
          zu={() => { if (!sammelBusyRef.current) setVorschau(null); }}
          fuss={<>
            <button type="button" className="on-leise-knopf" disabled={sammelBusy} onClick={() => setVorschau(null)}>Abbrechen</button>
            <button type="button" className="on-knopf" disabled={vorschau.wuerdenGehen === 0 || sammelBusy} onClick={() => void sammelSenden()}>{sammelBusy ? "Sendet …" : `Jetzt senden (${vorschau.wuerdenGehen})`}</button>
          </>}>
          <div className="r-onboarding-portal r-onboarding-sammel-inhalt">
            {vorschau.namen.length > 0 && <p className="r-onboarding-namen">{vorschau.namen.join(", ")}</p>}
            {vorschau.uebersprungen.length > 0 && (
              <details className="r-onboarding-details" open={vorschau.wuerdenGehen === 0}>
                <summary>{vorschau.uebersprungen.length} {vorschau.uebersprungen.length === 1 ? "wird" : "werden"} übersprungen – warum</summary>
                <ul>{vorschau.uebersprungen.map((u) => <li key={u.personId}><b>{u.name}</b> — {u.grund}</li>)}</ul>
              </details>
            )}
            <p className="on-hinweis"><i className="on-punkt-farbe still" aria-hidden="true" /><span>Höchstens eine Einladung je 7 Tage – wer kürzlich eine bekam, bleibt außen vor. Jede versandte Mail steht in der Akte des Kunden.</span></p>
            {sammelFehler && <p className="on-fehlertext" role="alert">{sammelFehler}</p>}
          </div>
        </Dialog>
      )}
      {ergebnis && (
        <Dialog offen breit={!handy} label="Ergebnis des Sammelversands" titel={ergebnis.meldung || `${ergebnis.gesendet} Einladungen verschickt.`}
          unter={`${ergebnis.gesendet} verschickt · ${ergebnis.uebersprungen.length} übersprungen · ${ergebnis.fehlgeschlagen.length} fehlgeschlagen`}
          zu={() => setErgebnis(null)}
          fuss={<button type="button" className="on-knopf" onClick={() => setErgebnis(null)}>Schließen</button>}>
          <div className="r-onboarding-portal r-onboarding-sammel-inhalt" role="status">
            {ergebnis.fehlgeschlagen.length > 0 && (
              <details className="r-onboarding-details" open>
                <summary>{ergebnis.fehlgeschlagen.length} fehlgeschlagen – der Kunde hat nichts erhalten</summary>
                <ul>{ergebnis.fehlgeschlagen.map((u) => <li key={u.personId}><b>{u.name}</b> — {u.grund}</li>)}</ul>
              </details>
            )}
            {ergebnis.uebersprungen.length > 0 && (
              <details className="r-onboarding-details">
                <summary>{ergebnis.uebersprungen.length} übersprungen</summary>
                <ul>{ergebnis.uebersprungen.map((u) => <li key={u.personId}><b>{u.name}</b> — {u.grund}</li>)}</ul>
              </details>
            )}
            {ergebnis.fehlgeschlagen.length === 0 && ergebnis.uebersprungen.length === 0 && <p className="r-onboarding-leise">Alles ist rausgegangen. Jede Einladung steht in der Akte des Kunden.</p>}
          </div>
        </Dialog>
      )}
    </>
  );
}
