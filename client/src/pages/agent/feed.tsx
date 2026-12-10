// ═══════════════════════════════════════════════════════════════════════════
// /agent/updates · /agent/feedback — Raum „Feed“ (23.08.2026, Plan §4/§11) · im neuen Office-Stil (E-567, 09.12.2026)
//
// Justin, 09.12.2026: „Mischung aus B und C … es soll nichts mehr Blaues geben … jeder Knopf, jedes Eingabefeld …
// muss 100 % funktionieren … achte auch auf Scrollfehler“.
//
// C (oben): ein dünner Satz („3 Neuerungen für dich.“), rechts der Schalter „Neuigkeiten | Feedback“,
//   darunter vier Kacheln mit je einer dünnen Zahl. Eine Kachel antippen öffnet den passenden Teil.
// B (darunter): links die Liste, rechts die Akte mit allem. Am Handy: Liste → Akte, mit „Zurück“.
//   Neuigkeiten  Das Update-Protokoll (AGENT_UPDATES aus updates-data.ts): links Titel, ein Satz, Datum und Art; rechts
//                „Was wurde gemacht“, „So bedienst du es“ und der Knopf an die richtige Stelle. Sobald dieser Teil offen
//                ist, gilt alles als gesehen (die Zahl an „Feed“ in der Leiste verschwindet).
//   Feedback     Links die eigenen Tickets, rechts das Formular (Verbesserung / Fehler / Idee, mit Screenshot) oder
//                das gewählte Ticket mit Verlauf und Antwortfeld. Boni stehen über der Fläche.
// Endpunkte wie bisher: GET /agent/feedback, POST /agent/feedback { category, title, description, screenshot },
//   POST /agent/feedback/:id/reply { body }, POST /agent/feedback/:id/read. Ereignis `agent-feedback-read`.
// Rückmeldungen stehen immer im Bild: als Meldung (useMeldung) UND an der Stelle, an der geklickt wurde — nie mehr
// als Streifen oben, während der Knopf unten ist. Stapeln sich Meldungen, rückt die Stelle frei (freiVonMeldungen).
// Prüfrunde 1 (10.12.2026): Adresswechsel im Raum schaltet den Teil um, Rundgang je Gerät, Titelfeld immer im Bild,
// „Nochmal laden“ lädt wirklich neu, ruhigere Zeilen (Art als Wort, „ungelesen“ leise), Kopf springt nicht mehr.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { AgentShell, api, fmtCents, fmtD, fmtDT } from "./shared";
import { AGENT_UPDATES, markUpdatesSeen, getUnseenCount, type AgentUpdate, type UpdateCategory } from "./updates-data";
import { useNeueSeite, useMeldung, zeigeFehler, istHandy, ohneBewegung, Seite, Seitenkopf, Leer, Zahl } from "./office-neu/bausteine";
import { Rundgang } from "@/components/agent/Rundgang";
import { rundgangFeed } from "./rundgang-feed";
import "@/styles/office-raum-feed.css";

type Reiter = "neu" | "feedback";
const KATEGORIEN: UpdateCategory[] = ["Neu", "Verbessert", "Behoben", "Geändert", "Hintergrund"];
const KATEGORIE_NAME: Record<UpdateCategory, string> = { Neu: "Neu", Verbessert: "Verbessert", Behoben: "Behoben", Geändert: "Geändert", Hintergrund: "Im Hintergrund" };
const KATEGORIE_FARBE: Record<UpdateCategory, string> = { Neu: "gruen", Verbessert: "blau", Behoben: "blau", Geändert: "warn", Hintergrund: "still" };
const KATEGORIE_SATZ: Record<UpdateCategory, string> = {
  Neu: "Das gab es vorher nicht.",
  Verbessert: "Etwas geht jetzt besser oder schneller.",
  Behoben: "Ein Fehler ist weg.",
  Geändert: "Etwas geht jetzt anders – bitte genau lesen.",
  Hintergrund: "Technik im Hintergrund – du musst nichts tun.",
};
const stil = (i: number): CSSProperties => ({ ["--i" as any]: i });
const sanft = (): ScrollBehavior => (ohneBewegung() ? "auto" : "smooth");
const zeileId = (id: string) => `r-feed-z-${id.replace(/[^a-z0-9-]/gi, "")}`;
/** Das Office rollt nicht im Fenster, sondern in #root (index.css: html, body, #root mit height:100 % und overflow:auto) —
 *  Rollen am Fenster tut dort nichts. scrollIntoView findet den Roller selbst. */
function roller(): HTMLElement {
  const r = document.getElementById("root");
  return r && r.scrollHeight > r.clientHeight ? r : ((document.scrollingElement as HTMLElement | null) ?? document.documentElement);
}
const rollStand = () => roller().scrollTop;
const rollZu = (top: number, weich = false) => roller().scrollTo({ top, behavior: weich ? sanft() : "auto" });

/** „09.12.2026“ aus „2026-12-09“ — ohne die Zeitzone des Geräts (new Date("2026-12-09") zeigt in den USA den Vortag). */
function datumLang(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
}
/** Das laufende Jahr in Berlin (formatToParts — nie Number(format()), das ergibt NaN). */
const JAHR_BERLIN = (() => {
  try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric" }).formatToParts(new Date()).find((p) => p.type === "year")?.value ?? ""; }
  catch { return ""; }
})();
/** Kurz für die Liste: „09.12.“ im laufenden Jahr, sonst „09.12.25“. */
function datumKurz(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  if (!m) return iso;
  return m[1] === JAHR_BERLIN ? `${m[3]}.${m[2]}.` : `${m[3]}.${m[2]}.${m[1].slice(2)}`;
}
/** Dieselbe Kurzform für Zeitpunkte (Tickets: created_at) — Tag in Berlin, nicht in UTC (kurz vor Mitternacht sonst der Vortag). */
function zeitKurz(iso: string): string {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return fmtD(iso);
  try {
    const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(d);
    const teil = (k: string) => t.find((p) => p.type === k)?.value ?? "";
    return datumKurz(`${teil("year")}-${teil("month")}-${teil("day")}`);
  } catch { return fmtD(iso); }
}
/** „14:05“ (Berlin) — für „Zuletzt versucht“. */
function uhrBerlin(): string {
  try {
    const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    return `${t.find((p) => p.type === "hour")?.value ?? ""}:${t.find((p) => p.type === "minute")?.value ?? ""}`;
  } catch { return ""; }
}
/** Ein Satz endet mit einem Punkt (Servertexte kommen oft ohne). */
const mitPunkt = (s: string) => (/[.!?…]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/** Handy-Breite, die beim Drehen oder Ziehen des Fensters mitgeht (für den Rundgang je Gerät). */
function useHandy(): boolean {
  const [handy, setHandy] = useState(istHandy);
  useEffect(() => {
    const mq = typeof window !== "undefined" ? window.matchMedia?.("(max-width: 899px)") : undefined;
    if (!mq) return;
    const f = () => setHandy(mq.matches);
    f();
    mq.addEventListener?.("change", f);
    return () => mq.removeEventListener?.("change", f);
  }, []);
  return handy;
}

/** Der nächste Vorfahr, der wirklich rollt (die klebende Akte am Rechner) — sonst der Roller der Seite. */
function rollerVon(el: HTMLElement): HTMLElement {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p);
    if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) return p;
  }
  return roller();
}
const meldungsStapel = () => { const s = document.querySelector<HTMLElement>(".on-meldungen")?.getBoundingClientRect(); return s && s.height >= 8 ? s : null; };
/** Hält eine Stelle frei von den Meldungen (am Rechner unten, am Handy oben). Die Meldungen stapeln sich (bis zu drei) —
 *  gemessen wird der echte Stapel, nachdem er gezeichnet ist und ein weiches Rollen fertig ist. Am Handy steht die
 *  Bestätigung oft ganz oben auf der Seite, wo man nicht weiter nach oben rollen kann: Dann rückt sie selbst ein Stück
 *  nach unten, bis die Meldungen gehen (weich, ohne Bewegung sofort). */
function freiVonMeldungen(el: HTMLElement | null, warte = ohneBewegung() ? 60 : 520) {
  if (!el) return;
  window.setTimeout(() => requestAnimationFrame(() => {
    const s = meldungsStapel();
    if (!s || !el.isConnected) return;
    const r = el.getBoundingClientRect();
    if (r.height === 0 || r.right < s.left || r.left > s.right) return;   // liegt gar nicht unter dem Stapel
    const roll = rollerVon(el);
    if (s.top > window.innerHeight / 2) {   // Stapel unten (Rechner)
      const delta = r.bottom - (s.top - 14);
      if (delta > 1) roll.scrollBy({ top: delta, behavior: sanft() });
      return;
    }
    const delta = r.top - (s.bottom + 14);    // Stapel oben (Handy): negativ = liegt darunter
    if (delta >= -1) return;
    const rollen = Math.max(delta, -roll.scrollTop);
    if (rollen < -1) roll.scrollBy({ top: rollen, behavior: sanft() });
    const rest = Math.ceil(rollen - delta);
    if (rest <= 1) return;
    el.style.transition = "margin-top .35s cubic-bezier(.16,1,.3,1)";
    el.style.marginTop = `${rest}px`;
    const zurueck = () => { window.clearInterval(wache); el.style.marginTop = ""; };
    const wache = window.setInterval(() => {
      const jetzt = meldungsStapel();
      if (!el.isConnected || !jetzt || jetzt.bottom + 14 <= el.getBoundingClientRect().top - rest) zurueck();
    }, 400);
    window.setTimeout(zurueck, 12000);
  }), warte);
}

// ── „Neu seit deinem letzten Besuch“ — einmal je Besuch gezählt ──────────────────────────────────────────────
// Der neue Rahmen baut die Seite beim Öffnen einmal neu auf (useNeueSeite → neu(true); früher genauso mit dunkel(true)).
// Die erste Fassung markiert alles als gesehen — ohne Merker zählte die zweite deshalb immer 0 („Du bist auf dem
// Stand.“). Die Zahl steht darum hier, außerhalb der Seite, bis man den Raum wirklich verlässt.
let besuchNeu: number | null = null;
const imRaum = () => typeof window !== "undefined" && /^\/agent\/(updates|feedback)(\/|$)/.test(window.location.pathname);
function neuSeitBesuch(): number {
  if (besuchNeu === null) besuchNeu = getUnseenCount();
  return besuchNeu;
}
// Derselbe Neuaufbau schickte die Ticket-Abfrage zweimal: dieselbe Abfrage in denselben zwei Sekunden wird geteilt.
// Nur eine GELUNGENE Abfrage wird geteilt — eine gescheiterte fällt sofort aus dem Merker (sonst lieferte „Nochmal laden“
// zwei Sekunden lang denselben Fehler, ohne neu zu fragen).
let ticketAbfrage: { am: number; p: Promise<any> } | null = null;
function ticketsHolen(frisch: boolean): Promise<any> {
  if (!frisch && ticketAbfrage && Date.now() - ticketAbfrage.am < 2000) return ticketAbfrage.p;
  const p = api("/agent/feedback");
  ticketAbfrage = { am: Date.now(), p };
  const vergessen = () => { if (ticketAbfrage?.p === p) ticketAbfrage = null; };
  p.then((r) => { if (!r?.ok) vergessen(); }, vergessen);
  return p;
}
/** /agent/feedback (Kachel „Feedback“ im Raum More) oder ?feedback öffnet den Teil „Feedback“, sonst „Neuigkeiten“. */
function reiterAus(pfad: string, suche: string): Reiter {
  return suche.includes("feedback") || pfad.startsWith("/agent/feedback") ? "feedback" : "neu";
}
function startReiter(): Reiter {
  if (typeof window === "undefined") return "neu";
  return reiterAus(window.location.pathname, window.location.search);
}

export default function AgentFeedPage() { return <AgentShell><FeedInnen /></AgentShell>; }

function FeedInnen() {
  useNeueSeite("Feed");
  const handy = useHandy();
  const [reiter, setReiterRoh] = useState<Reiter>(startReiter);
  const [mobilAkte, setMobilAkte] = useState(false);
  const listenStand = useRef(0);   // Scrollstand der Liste, bevor am Handy die Akte aufging
  const platzRef = useRef<HTMLDivElement>(null);
  const zurueckRef = useRef<HTMLButtonElement>(null);
  // Die Zahl einmal je Besuch merken – danach gilt alles als gesehen.
  const [ungelesen] = useState(neuSeitBesuch);
  // Als gesehen gilt erst, was man sehen konnte: Startet der Raum mit „Feedback“ (/agent/feedback, Kachel im Raum More),
  // bleiben die Zahl an „Feed“ und die Marken, bis „Neuigkeiten“ wirklich offen ist (Prüfrunde 1).
  const markiert = useRef(false);
  useEffect(() => {
    if (reiter !== "neu" || markiert.current) return;
    markiert.current = true;
    markUpdatesSeen();
  }, [reiter]);
  useEffect(() => () => { if (!imRaum()) besuchNeu = null; }, []);
  // Erster Besuch auf diesem Gerät: Nichts war je gesehen → kein „210 Neuerungen“, sondern ein ruhiger Satz.
  const ersterBesuch = AGENT_UPDATES.length > 0 && ungelesen >= AGENT_UPDATES.length;
  const neuFuerDich = ersterBesuch ? 0 : ungelesen;
  const [feedbackZahl, setFeedbackZahl] = useState<number | null>(null);
  const [boni, setBoni] = useState(0);
  const [antwortenNeu, setAntwortenNeu] = useState(0);
  const [formularAuf, setFormularAuf] = useState(0);
  const [antwortAuf, setAntwortAuf] = useState(0);   // Kachel „Deine Tickets“: das erste Ticket mit neuer Antwort öffnen
  const letztes = AGENT_UPDATES[0];

  /** Teil wechseln (Schalter, Kacheln, Pfeiltasten). Am Handy beginnt der neue Teil mit seiner Liste. */
  const setReiter = useCallback((r: Reiter) => { setReiterRoh(r); setMobilAkte(false); }, []);
  // Die Adresse wählt den Teil — auch, wenn sie sich im Raum ändert (Leiste „Feed“ auf /agent/feedback, ⌘K, Zurück/Vor im
  // Browser). wouter behält für beide Adressen dieselbe Seite; sie wird nicht neu gebaut (Prüfrunde 1). Ortswechsel beginnt oben.
  const [ort] = useLocation();
  const suche = useSearch();
  const ortVorher = useRef(`${ort}?${suche}`);
  useEffect(() => {
    const jetzt = `${ort}?${suche}`;
    if (ortVorher.current === jetzt) return;
    ortVorher.current = jetzt;
    if (!/^\/agent\/(updates|feedback)(\/|$)/.test(ort)) return;   // der Raum wird gerade verlassen
    setReiter(reiterAus(ort, suche));
    rollZu(0);
  }, [ort, suche, setReiter]);
  /** Nur am Handy: die Akte ganzflächig zeigen und oben anfangen. Der Stand der Liste wird für „Zurück“ gemerkt. */
  const akteAuf = useCallback(() => {
    if (!istHandy()) return;
    listenStand.current = rollStand();
    setMobilAkte(true);
    rollZu(0);
    // Die Zeile verschwindet mit der Liste — der Fokus geht auf „Zurück“ (oben), nicht ins Leere.
    requestAnimationFrame(() => zurueckRef.current?.focus({ preventScroll: true }));
  }, []);
  const zurueck = () => {
    setMobilAkte(false);
    const y = listenStand.current;
    requestAnimationFrame(() => {
      const teil = document.getElementById(`r-feed-panel-${reiter}`);
      const ziel = teil?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]') ?? teil?.querySelector<HTMLElement>(".r-feed-neu-knopf");
      ziel?.focus({ preventScroll: true });
      rollZu(y);
    });
  };
  // Der Rundgang erklärt am Handy die Liste: Geht er auf, während die Akte offen ist (Knopf „?“), geht es zuerst zurück
  // zur Liste — sonst zeigten die Schritte auf Teile, die gerade ausgeblendet sind (Prüfrunde 1).
  const zurueckJetzt = useRef(zurueck); zurueckJetzt.current = zurueck;
  const mobilAkteJetzt = useRef(mobilAkte); mobilAkteJetzt.current = mobilAkte;
  useEffect(() => {
    if (typeof MutationObserver === "undefined") return;
    const beobachter = new MutationObserver(() => {
      if (mobilAkteJetzt.current && istHandy() && document.querySelector("body > .ru")) zurueckJetzt.current();
    });
    beobachter.observe(document.body, { childList: true });
    return () => beobachter.disconnect();
  }, []);
  /** „Feedback geben“ aus einem Eintrag: Teil Feedback, Formular, Fokus ins Titelfeld — das Feld rollt dabei ins Bild
   *  (früher nach ganz oben: im kleinen Fenster lag das Feld mit dem Cursor dann unter dem Bildrand). */
  const zumFeedback = () => {
    setReiterRoh("feedback");
    setFormularAuf((n) => n + 1);
    if (istHandy()) { listenStand.current = 0; setMobilAkte(true); rollZu(0); }
  };
  /** Kachel: Teil öffnen und (wenn die Liste nicht im Bild steht) zu ihr scrollen. */
  const oeffne = (r: Reiter) => {
    setReiter(r);
    requestAnimationFrame(() => {
      const el = platzRef.current; if (!el) return;
      const oben = el.getBoundingClientRect().top;
      if (istHandy() || oben < 0 || oben > window.innerHeight * 0.6) el.scrollIntoView({ block: "start", behavior: sanft() });
    });
  };
  /** Kachel „Deine Tickets“: Hat das Admin-Team geantwortet, geht gleich dieses Ticket auf (sonst nur der Teil). */
  const zuDenTickets = () => {
    if (antwortenNeu > 0) { setReiterRoh("feedback"); setAntwortAuf((n) => n + 1); return; }
    oeffne("feedback");
  };
  const reiterTasten = (e: React.KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const r: Reiter = e.key === "Home" ? "neu" : e.key === "End" ? "feedback" : reiter === "neu" ? "feedback" : "neu";
    setReiter(r);
    document.getElementById(`r-feed-tab-${r}`)?.focus();
  };

  // Titel und Satz: beide Teile gleich lang gehalten — und übereinander gestapelt (Stapel), damit beim Umschalten nichts springt.
  const titelNeu = ersterBesuch ? "Alle Neuerungen im Office."
    : ungelesen > 0 ? `${ungelesen === 1 ? "Eine Neuerung" : `${ungelesen} Neuerungen`} für dich.` : "Du bist auf dem Stand.";
  const unterNeu = ersterBesuch ? "Dein erster Besuch: Hier steht alles – jede Änderung mit Schritten zum Bedienen."
    : ungelesen > 0 ? "Neu seit deinem letzten Besuch – einfach erklärt, mit Schritten zum Bedienen."
      : "Was sich im Office geändert hat – einfach erklärt, mit Schritten zum Bedienen.";
  const titelFeedback = antwortenNeu > 0 ? `${antwortenNeu === 1 ? "Eine neue Antwort" : `${antwortenNeu} neue Antworten`} für dich.` : "Sag uns, was besser geht.";
  const unterFeedback = antwortenNeu > 0 ? `${handy ? "Tipp" : "Klick"} auf die Kachel „Deine Tickets“ – dann geht die Antwort gleich auf.`
    : "Schick dem Admin-Team Ideen und Fehler – die Antwort kommt hier in dein Ticket.";
  const schritte = rundgangFeed(reiter, handy);

  return (
    <Seite className={`r-feed r-feed-teil-${reiter}${mobilAkte ? " r-feed-akte-offen" : ""}`}>
      <Seitenkopf
        auge={`Feed · Stand ${letztes ? datumLang(letztes.date) : "–"}`}
        titel={<Stapel an={reiter} neu={titelNeu} feedback={titelFeedback} />}
        unter={<Stapel an={reiter} neu={unterNeu} feedback={unterFeedback} />}
        tun={
          <div className="on-segment r-feed-segment" role="tablist" aria-label="Teil des Feeds wählen" data-fiaon="feed-reiter"
               style={{ ["--pos" as any]: reiter === "neu" ? 0 : 1 }} onKeyDown={reiterTasten}>
            <button type="button" role="tab" id="r-feed-tab-neu" aria-selected={reiter === "neu"} aria-controls="r-feed-panel-neu" tabIndex={reiter === "neu" ? 0 : -1}
                    onClick={() => setReiter("neu")}>
              Neuigkeiten{neuFuerDich > 0 && <><em aria-hidden="true">{neuFuerDich}</em><span className="on-nur-leser"> ({neuFuerDich} neu)</span></>}
            </button>
            <button type="button" role="tab" id="r-feed-tab-feedback" aria-selected={reiter === "feedback"} aria-controls="r-feed-panel-feedback" tabIndex={reiter === "feedback" ? 0 : -1}
                    onClick={() => setReiter("feedback")}>
              Feedback{antwortenNeu > 0 && <><em aria-hidden="true">{antwortenNeu}</em><span className="on-nur-leser"> ({antwortenNeu} mit neuer Antwort)</span></>}
            </button>
          </div>
        }
      />

      <div className="on-kennzahlen r-feed-kacheln" data-fiaon="feed-kacheln" role="group" aria-label="Überblick">
        <button type="button" className={`on-kennzahl r-feed-kachel${neuFuerDich > 0 ? " blau" : ""}`} data-teil="neu" style={stil(0)} onClick={() => oeffne("neu")}
                aria-label={`Neu für dich: ${ersterBesuch ? "alle Einträge" : neuFuerDich} – Neuigkeiten öffnen`}>
          <span>Neu für dich</span>
          <b>{ersterBesuch ? "Alle" : <Zahl n={neuFuerDich} />}</b>
          <small>{ersterBesuch ? "Erster Besuch hier" : "seit dem letzten Besuch"}</small>
        </button>
        <button type="button" className="on-kennzahl r-feed-kachel" data-teil="neu" style={stil(1)} onClick={() => oeffne("neu")} aria-label={`Alle Einträge: ${AGENT_UPDATES.length} – Neuigkeiten öffnen`}>
          <span>Alle Einträge</span>
          <b><Zahl n={AGENT_UPDATES.length} /></b>
          <small>die neuesten oben</small>
        </button>
        <button type="button" className="on-kennzahl r-feed-kachel" data-teil="feedback" style={stil(2)} onClick={zuDenTickets}
                aria-label={`Deine Tickets: ${feedbackZahl ?? "noch nicht geladen"}${antwortenNeu > 0 ? ` – ${antwortenNeu} mit neuer Antwort, öffnet die Antwort` : " – Feedback öffnen"}`}>
          <span>Deine Tickets</span>
          <b>{feedbackZahl == null ? "–" : <Zahl n={feedbackZahl} />}</b>
          <small>{antwortenNeu > 0 ? `${antwortenNeu === 1 ? "1 neue Antwort" : `${antwortenNeu} neue Antworten`} – öffnen` : "Ideen und Fehler von dir"}</small>
        </button>
        <button type="button" className="on-kennzahl r-feed-kachel" data-teil="feedback" style={stil(3)} onClick={() => oeffne("feedback")}
                aria-label={`Erhaltene Boni: ${feedbackZahl == null ? "werden geladen" : boni > 0 ? fmtCents(boni) : "0 Euro"} – Feedback öffnen`}>
          <span>Erhaltene Boni</span>
          {/* „–“ nur, solange es lädt — danach die echte Zahl, auch 0 € (vorher sah 0 aus wie „nicht geladen“). */}
          <b>{feedbackZahl == null ? "–" : boni > 0 ? fmtCents(boni) : "0 €"}</b>
          <small>für umgesetzte Ideen</small>
        </button>
      </div>

      {mobilAkte && (
        <button ref={zurueckRef} type="button" className="r-feed-zurueck" onClick={zurueck}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          {reiter === "neu" ? "Alle Neuigkeiten" : "Deine Tickets"}
        </button>
      )}

      <div ref={platzRef} className="r-feed-anker">
        <div id="r-feed-panel-neu" role="tabpanel" aria-labelledby="r-feed-tab-neu" hidden={reiter !== "neu"} className="r-feed-panel">
          <Neuigkeiten ungelesen={neuFuerDich} mobilAkte={mobilAkte} akteAuf={akteAuf} zumFeedback={zumFeedback} />
        </div>
        <div id="r-feed-panel-feedback" role="tabpanel" aria-labelledby="r-feed-tab-feedback" hidden={reiter !== "feedback"} className="r-feed-panel">
          <Feedback aktiv={reiter === "feedback"} formularAuf={formularAuf} antwortAuf={antwortAuf} mobilAkte={mobilAkte} akteAuf={akteAuf}
                    onStand={(n, b, a) => { setFeedbackZahl(n); setBoni(b); setAntwortenNeu(a); }} />
        </div>
      </div>

      {/* Der Rundgang erklärt den Teil, der gerade offen ist — je Gerät eine Fassung (alle 7 Schritte, ein Merker „feed“). */}
      <Rundgang raum="feed" titel="Feed" schritte={schritte} />
    </Seite>
  );
}

/** Beide Fassungen (Neuigkeiten / Feedback) liegen am Rechner übereinander im selben Feld: Der Kopf ist immer so hoch wie die
 *  längere — beim Umschalten springen Schalter, Kacheln und Liste nicht mehr (Prüfrunde 1). Am Handy zeigt das CSS nur die offene
 *  Fassung (der Schalter steht dort oben). Die verdeckte Fassung lesen Vorleser nicht. */
function Stapel({ an, neu, feedback }: { an: Reiter; neu: string; feedback: string }) {
  return (
    <span className="r-feed-stapel">
      <span key={`n-${an}-${neu}`} className={an === "neu" ? "r-feed-wechsel" : undefined} aria-hidden={an !== "neu" || undefined}>{neu}</span>
      <span key={`f-${an}-${feedback}`} className={an === "feedback" ? "r-feed-wechsel" : undefined} aria-hidden={an !== "feedback" || undefined}>{feedback}</span>
    </span>
  );
}

function Haken() {
  return <svg className="r-feed-haken" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}

// ── Neuigkeiten ──────────────────────────────────────────────────────────────
function Neuigkeiten({ ungelesen, mobilAkte, akteAuf, zumFeedback }: { ungelesen: number; mobilAkte: boolean; akteAuf: () => void; zumFeedback: () => void }) {
  const [filter, setFilter] = useState<UpdateCategory | "alle">("alle");
  // Früher ein Akkordeon (der neueste Eintrag offen); jetzt Liste + Akte — der neueste ist vorgewählt.
  const [gewaehlt, setGewaehlt] = useState<string>(() => AGENT_UPDATES[0]?.id ?? "");
  const [anzahl, setAnzahl] = useState(20);
  const liste = useMemo(() => AGENT_UPDATES.filter((u) => filter === "alle" || u.category === filter), [filter]);
  const zahlen = useMemo(() => { const z: Record<string, number> = {}; for (const u of AGENT_UPDATES) z[u.category] = (z[u.category] || 0) + 1; return z; }, []);
  // „neu“ zählt über die Stelle im ganzen Protokoll, nicht in der gefilterten Liste (wie bisher).
  const stelle = useMemo(() => new Map(AGENT_UPDATES.map((u, i) => [u.id, i])), []);
  const istNeu = (u: AgentUpdate) => (stelle.get(u.id) ?? Number.MAX_SAFE_INTEGER) < ungelesen;
  const sichtbar = liste.slice(0, anzahl);
  const eintrag = sichtbar.find((u) => u.id === gewaehlt) ?? sichtbar[0] ?? null;

  const akteRef = useRef<HTMLElement>(null);
  // Ein anderer Eintrag beginnt in der Akte oben — nie mitten im Text des vorigen.
  useEffect(() => { akteRef.current?.scrollTo?.({ top: 0 }); }, [eintrag?.id]);
  const waehlen = (id: string) => { setGewaehlt(id); akteAuf(); };
  const tasten = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    // Von der Zeile mit dem Fokus aus weiterzählen (sonst von der gewählten) — so springt ↓ nie zurück nach oben.
    const fokusId = (document.activeElement as HTMLElement | null)?.id ?? "";
    const vomFokus = sichtbar.findIndex((u) => zeileId(u.id) === fokusId);
    const i = vomFokus >= 0 ? vomFokus : sichtbar.findIndex((u) => u.id === eintrag?.id);
    const n = sichtbar[Math.max(0, Math.min(sichtbar.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (n) { setGewaehlt(n.id); document.getElementById(zeileId(n.id))?.focus(); }
  };
  // „Ältere Einträge zeigen“: Der erste neue Eintrag wird gewählt und bekommt den Fokus (ohne zu springen) — Auswahl und
  // Fokus stehen auf derselben Zeile, ↓ geht von dort weiter (Prüfrunde 1: vorher sprang ↓ zurück zur alten Auswahl).
  const vorAnzahl = useRef(anzahl);
  useEffect(() => {
    const vorher = vorAnzahl.current; vorAnzahl.current = anzahl;
    if (anzahl <= vorher) return;
    const erste = liste[vorher];
    if (!erste) return;
    setGewaehlt(erste.id);
    requestAnimationFrame(() => document.getElementById(zeileId(erste.id))?.focus({ preventScroll: true }));
  }, [anzahl]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`on-arbeitsplatz r-feed-platz${mobilAkte ? " akte-offen" : ""}`}>
      <section className="on-arbeitsplatz-liste r-feed-liste" aria-label="Neuigkeiten" data-fiaon="feed-liste">
        <header className="r-feed-liste-kopf">
          <div>
            <h2>Neuigkeiten</h2>
            <p>{filter === "alle" ? "Alle Änderungen, die neuesten oben." : `${KATEGORIE_NAME[filter]}: ${KATEGORIE_SATZ[filter]}`}</p>
          </div>
          <span className="r-feed-zahl" aria-label={`${liste.length} Einträge`}><Zahl n={liste.length} /></span>
        </header>
        <div className="r-feed-filter" role="group" aria-label="Nach Art filtern" data-fiaon="feed-filter">
          {/* „Alle“ ohne Zahl — die Gesamtzahl steht schon in der Kachel „Alle Einträge“ und im Kopf der Liste. */}
          <button type="button" className="on-chip" aria-pressed={filter === "alle"} onClick={() => setFilter("alle")}>Alle</button>
          {KATEGORIEN.map((k) => (
            <button key={k} type="button" className="on-chip" aria-pressed={filter === k} title={KATEGORIE_SATZ[k]} onClick={() => setFilter(k)}>
              <i className={`on-punkt-farbe ${KATEGORIE_FARBE[k]}`} aria-hidden="true" />{KATEGORIE_NAME[k]}<em>{zahlen[k] || 0}</em>
            </button>
          ))}
        </div>
        {liste.length === 0 ? (
          <Leer titel="Nichts in dieser Art." text="Wähle „Alle“, dann siehst du jeden Eintrag." />
        ) : (
          <div key={filter} className="r-feed-zeilen" role="listbox" aria-label="Einträge – mit den Pfeiltasten wechseln" onKeyDown={tasten}>
            {sichtbar.map((u, i) => {
              const an = u.id === eintrag?.id;
              const neu = istNeu(u);
              return (
                <button key={u.id} id={zeileId(u.id)} type="button" role="option" aria-selected={an} tabIndex={an ? 0 : -1}
                        data-fiaon={i === 0 ? "feed-erste-zeile" : undefined}
                        className={`on-zeile r-feed-zeile${an ? " an" : ""}`} style={stil(Math.min(i, 14))} onClick={() => waehlen(u.id)}>
                  <i className={`on-punkt-farbe ${KATEGORIE_FARBE[u.category]}`} aria-hidden="true" />
                  <span className="on-zeile-text">
                    <b>{u.title}</b>
                    <small>{u.important && <em className="r-feed-wichtig">Wichtig · </em>}{u.summary}</small>
                  </span>
                  {/* Rechts: Datum, die Art als Wort (der Punkt allein ließ „Verbessert“ und „Behoben“ gleich aussehen) und
                      „ungelesen“ (neu seit dem letzten Besuch — nicht zu verwechseln mit der Art „Neu“). */}
                  <span className="r-feed-zeile-rechts">
                    <time dateTime={u.date}>{datumKurz(u.date)}</time>
                    <small className="r-feed-art">{KATEGORIE_NAME[u.category]}</small>
                    {neu && <span className="r-feed-neu">ungelesen</span>}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {liste.length > anzahl && (
          <button type="button" className="on-leise-knopf r-feed-mehr" onClick={() => setAnzahl((n) => n + 20)}>Ältere Einträge zeigen ({liste.length - anzahl})</button>
        )}
      </section>

      <section ref={akteRef} className="on-arbeitsplatz-akte r-feed-akte" aria-label="Eintrag" data-fiaon="feed-akte">
        {eintrag
          ? <Eintrag key={eintrag.id} u={eintrag} neu={istNeu(eintrag)} zumFeedback={zumFeedback} />
          : <Leer titel="Kein Eintrag gewählt." text="Wähle links einen Eintrag – hier steht dann alles dazu." />}
      </section>
    </div>
  );
}

function Eintrag({ u, neu, zumFeedback }: { u: AgentUpdate; neu: boolean; zumFeedback: () => void }) {
  const ziel = u.link?.href ?? "";
  const extern = /^https?:\/\//i.test(ziel);
  const nurChef = /^\/(admin|chef)(\/|$)/.test(ziel);
  return (
    <article className="r-feed-akte-innen" aria-labelledby={`r-feed-titel-${zeileId(u.id)}`}>
      <span className="on-auge r-feed-auge"><i className={`on-punkt-farbe ${KATEGORIE_FARBE[u.category]}`} aria-hidden="true" />{KATEGORIE_NAME[u.category]} · {datumLang(u.date)}</span>
      <h2 className="r-feed-titel" id={`r-feed-titel-${zeileId(u.id)}`}>{u.title}</h2>
      <p className="r-feed-text">{u.summary}</p>
      {(neu || u.important) && (
        <div className="r-feed-chips">
          {neu && <span className="on-marke-chip"><i className="on-punkt-farbe blau" aria-hidden="true" />Neu seit deinem letzten Besuch</span>}
          {u.important && <span className="on-marke-chip"><i className="on-punkt-farbe warn" aria-hidden="true" />Wichtig – bitte ganz lesen</span>}
        </div>
      )}
      {u.changes.length > 0 && (
        <section className="r-feed-abschnitt">
          <h3>Was wurde gemacht</h3>
          <ul className="r-feed-punkte">{u.changes.map((c, i) => <li key={i} style={stil(i)}>{c}</li>)}</ul>
        </section>
      )}
      {u.howto && u.howto.length > 0 && (
        <section className="r-feed-abschnitt">
          <h3>So bedienst du es</h3>
          <ol className="r-feed-schritte">{u.howto.map((s, i) => <li key={i} style={stil(i)}><i aria-hidden="true">{i + 1}</i><span>{s}</span></li>)}</ol>
        </section>
      )}
      {u.link && (
        <div className="r-feed-knoepfe">
          {extern
            ? <a href={ziel} target="_blank" rel="noreferrer" className="on-knopf">{u.link.label}<span aria-hidden="true">↗</span><span className="on-nur-leser"> (öffnet ein neues Fenster)</span></a>
            : <Link href={ziel} className="on-knopf">{u.link.label}</Link>}
          {nurChef && <small className="r-feed-leise">Nur mit Zugang zum Chefbüro.</small>}
        </div>
      )}
      <div className="r-feed-idee">
        <p><b>Idee fürs Office oder einen Fehler gefunden?</b><span>Schreib es uns – das Admin-Team antwortet dir hier im Feed.</span></p>
        <button type="button" className="on-leise-knopf" onClick={zumFeedback} data-fiaon="feed-feedback-geben">Feedback geben</button>
      </div>
    </article>
  );
}

// ── Feedback ─────────────────────────────────────────────────────────────────
interface ThreadMessage { id: number; author: "agent" | "admin" | "system"; body: string | null; event: string | null; meta: string | null; created_at: string }
interface FeedbackItem { id: number; category: string; title: string; status: string; admin_comment: string | null; reward_cents: number | null; duplicate_of: number | null; created_at: string; messages: ThreadMessage[]; unread: number }
const CATEGORIES: { key: string; label: string; hilfe: string }[] = [
  { key: "verbesserung", label: "Verbesserung", hilfe: "Etwas gibt es schon – es könnte besser gehen." },
  { key: "bug", label: "Fehler", hilfe: "Etwas geht nicht oder zeigt etwas Falsches an." },
  { key: "idee", label: "Idee", hilfe: "Etwas ganz Neues, das dir die Arbeit leichter macht." },
  { key: "sonstiges", label: "Sonstiges", hilfe: "Alles andere, was das Admin-Team wissen sollte." },
];
const STATUS_LABELS: Record<string, string> = { offen: "Offen", geprueft: "Geprüft", umgesetzt: "Umgesetzt", abgelehnt: "Abgelehnt" };
const STATUS_FARBE: Record<string, string> = { offen: "still", geprueft: "blau", umgesetzt: "gruen", abgelehnt: "rot" };
const STATUS_SATZ: Record<string, string> = {
  offen: "Offen heißt: Das Admin-Team hat es noch nicht geprüft.",
  geprueft: "Geprüft heißt: Das Admin-Team hat es angesehen.",
  umgesetzt: "Umgesetzt heißt: Es ist im Office eingebaut.",
  abgelehnt: "Abgelehnt heißt: Es wird nicht umgesetzt.",
};
const artName = (k: string) => CATEGORIES.find((c) => c.key === k)?.label || k;
const OFFLINE = "Keine Verbindung zum Server";
/** Antwort des Servers beim Senden als ganzer, erklärter Satz: was los ist, dass der Text bleibt, was jetzt zu tun ist.
 *  (Vorher stand nur „Serverfehler“ da.) 429 = der Server nimmt höchstens 10 offene Meldungen je Person an. */
function sendeFehler(r: { status?: number; json?: any } | null, was: "feedback" | "antwort"): string {
  const bleibt = was === "feedback" ? "Noch nicht gesendet – dein Text bleibt stehen." : "Deine Antwort ist noch nicht gesendet – der Text bleibt stehen.";
  if (r?.status === 429) return "Du hast schon 10 offene Meldungen. Sobald das Admin-Team eine davon geprüft hat, kannst du wieder senden. Dein Text bleibt stehen.";
  if (!r?.status || r.status >= 500) return `Der Server hatte gerade einen Fehler. ${bleibt} Bitte versuch es gleich noch einmal.`;
  return `${mitPunkt(String(r.json?.error || "Das hat nicht geklappt"))} ${bleibt}`;
}

/** Screenshot clientseitig auf max. 1280px verkleinern (JPEG, DataURL) – wie bisher. */
async function resizeScreenshot(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = url; });
    const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally { URL.revokeObjectURL(url); }
}

type Stand = "laedt" | "ok" | "fehler";
interface FormFehler { title?: string; description?: string; bild?: string; senden?: string }

function Feedback({ aktiv, formularAuf, antwortAuf, mobilAkte, akteAuf, onStand }: {
  aktiv: boolean; formularAuf: number; antwortAuf: number; mobilAkte: boolean; akteAuf: () => void; onStand: (anzahl: number, boniCents: number, neueAntworten: number) => void;
}) {
  const melden = useMeldung();
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [rewardTotal, setRewardTotal] = useState(0);
  const [stand, setStand] = useState<Stand>("laedt");
  const [ladeFehler, setLadeFehler] = useState("");
  const [laedtNeu, setLaedtNeu] = useState(false);
  const [versucht, setVersucht] = useState(false);     // „Nochmal laden“ läuft (mindestens 450 ms sichtbar)
  const [versuchtUm, setVersuchtUm] = useState("");    // „Zuletzt versucht: 14:05 Uhr“
  const nochmalRef = useRef<HTMLButtonElement>(null);
  const [form, setForm] = useState({ category: "verbesserung", title: "", description: "" });
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState<FormFehler>({});
  // Rechts steht entweder das Formular (offenId = null) oder das gewählte Ticket. Früher: Tickets auf-/zuklappen.
  const [offenId, setOffenId] = useState<number | null>(null);
  const [gemeldet, setGemeldet] = useState<{ id: number | null; text: string } | null>(null);
  const [replies, setReplies] = useState<Record<number, string>>({});
  const [replyBusy, setReplyBusy] = useState<number | null>(null);
  const [replyFehler, setReplyFehler] = useState<Record<number, { text: string; leer: boolean } | undefined>>({});
  const [gesendet, setGesendet] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const titelRef = useRef<HTMLInputElement>(null);
  const bildRef = useRef<HTMLDivElement>(null);
  const sendenRef = useRef<HTMLDivElement>(null);
  const antwortRef = useRef<HTMLDivElement>(null);
  const gutRef = useRef<HTMLParagraphElement>(null);
  const akteRef = useRef<HTMLElement>(null);
  const absendenRef = useRef<HTMLButtonElement>(null);
  const antwortKnopfRef = useRef<HTMLButtonElement>(null);
  const anhaengenRef = useRef<HTMLButtonElement>(null);
  const entfernenRef = useRef<HTMLButtonElement>(null);
  const geladenAm = useRef(0);
  /** Ein Knopf war während des Sendens gesperrt (Fokus geht dabei verloren) — danach bekommt er ihn zurück. */
  const fokusZurueck = (k: RefObject<HTMLButtonElement>, nach = 30) => window.setTimeout(() => k.current?.focus({ preventScroll: true }), nach);

  const load = useCallback(async (opt: { leise?: boolean; frisch?: boolean } = {}): Promise<FeedbackItem[] | null> => {
    geladenAm.current = Date.now();
    if (!opt.leise) setLaedtNeu(true);
    try {
      const r = await ticketsHolen(!!opt.frisch);
      if (r.ok) {
        const data: FeedbackItem[] = r.json.data || [];
        setItems(data); setRewardTotal(r.json.rewardTotalCents || 0); setStand("ok"); setLadeFehler("");
        return data;
      }
      if (!opt.leise) { setLadeFehler(String(r.json?.error || "")); setStand((s) => (s === "ok" ? s : "fehler")); }
    } catch {
      if (!opt.leise) { setLadeFehler(`${OFFLINE}.`); setStand((s) => (s === "ok" ? s : "fehler")); }
    } finally {
      if (!opt.leise) setLaedtNeu(false);
    }
    return null;
  }, []);
  useEffect(() => { void load(); }, [load]);
  // Kacheln und Schalter oben: Anzahl, Boni und Tickets mit neuer Antwort — erst, wenn wirklich geladen.
  const neueAntworten = items.filter((x) => x.unread > 0).length;
  useEffect(() => { if (stand === "ok") onStand(items.length, rewardTotal, neueAntworten); }, [stand, items.length, rewardTotal, neueAntworten]); // eslint-disable-line react-hooks/exhaustive-deps
  // Frisch halten, ohne zu stören: beim Öffnen des Teils, beim Zurückkommen ins Fenster und jede Minute — leise
  // (Entwürfe im Formular und in den Antwortfeldern bleiben stehen). Die Leiste fragt den Stand ebenfalls jede Minute.
  useEffect(() => {
    if (!aktiv) return;
    const leise = () => { if (document.visibilityState === "visible" && Date.now() - geladenAm.current > 30_000) void load({ leise: true, frisch: true }); };
    leise();
    const i = window.setInterval(leise, 60_000);
    window.addEventListener("focus", leise);
    return () => { window.clearInterval(i); window.removeEventListener("focus", leise); };
  }, [aktiv, load]);
  // Kommt beim leisen Auffrischen eine neue Antwort in das Ticket, das gerade offen und zu sehen ist, gilt sie als gelesen —
  // genau wie beim Öffnen (toggle). Sonst stünde oben „Eine neue Antwort für dich.“, während man sie liest (Prüfrunde 1).
  // Nur nach einem neuen Laden (nicht beim Öffnen selbst — das erledigt toggle, kein doppelter Aufruf).
  const vorigeItems = useRef(items);
  const liestGerade = useRef<number | null>(null);
  useEffect(() => {
    const neuGeladen = vorigeItems.current !== items; vorigeItems.current = items;
    if (!neuGeladen || !aktiv || offenId == null || (istHandy() && !mobilAkte) || liestGerade.current === offenId) return;
    const f = items.find((x) => x.id === offenId);
    if (!f || f.unread <= 0) return;
    const id = f.id;
    liestGerade.current = id;
    api(`/agent/feedback/${id}/read`, { method: "POST" }).then((r) => {
      if (!r?.ok) return;
      setItems((list) => list.map((x) => (x.id === id ? { ...x, unread: 0 } : x)));
      window.dispatchEvent(new Event("agent-feedback-read"));
    }).catch(() => null).finally(() => { if (liestGerade.current === id) liestGerade.current = null; });
  }, [items, offenId, aktiv, mobilAkte]);
  // Ein anderes Ticket (oder das Formular) beginnt in der Akte oben.
  useEffect(() => { akteRef.current?.scrollTo?.({ top: 0 }); }, [offenId]);
  // Eine Bestätigung an der Stelle muss im Bild stehen — auch wenn man unten am Knopf war: mittig ins Bild (so liegt sie nie
  // unter einer klebenden Kopfleiste, auch nicht im alten Rahmen) und frei von den Meldungen.
  useEffect(() => {
    if (!gemeldet) return;
    const t = window.setTimeout(() => {
      const g = gutRef.current; if (!g) return;
      g.scrollIntoView({ block: "center", behavior: sanft() });
      g.focus({ preventScroll: true });
      freiVonMeldungen(g);
    }, 40);
    return () => window.clearTimeout(t);
  }, [gemeldet, offenId]);

  // Bild gewählt oder entfernt: der Knopf, der den Fokus hatte, verschwindet — der Fokus geht auf den Knopf, der jetzt
  // an seiner Stelle steht (nur wenn er sonst verloren wäre).
  const hatteBild = useRef(false);
  useEffect(() => {
    const vorher = hatteBild.current; hatteBild.current = !!screenshot;
    if (vorher === !!screenshot) return;
    const los = !document.activeElement || document.activeElement === document.body;
    if (los) (screenshot ? entfernenRef : anhaengenRef).current?.focus({ preventScroll: true });
  }, [screenshot]);

  const zumFormular = useCallback((fokus: boolean) => {
    setOffenId(null); setGemeldet(null); setGesendet(null);
    if (fokus) window.setTimeout(() => {
      const t = titelRef.current; if (!t) return;
      t.focus({ preventScroll: true });
      // Das Feld mit dem Cursor muss man sehen — auch im kleinen Fenster (1366 × 657). Steht es nicht ganz im Bild (oder ist
      // es in der Akte weggerollt), rollt das Formular von seinem Anfang an ins Bild: Überschrift und Feld sind dann beide zu
      // sehen. Ist das Fenster dafür zu niedrig, kommt das Feld in die Mitte (Prüfrunde 1).
      const r = t.getBoundingClientRect();
      const kasten = akteRef.current?.getBoundingClientRect();
      const oben = Math.max(8, kasten?.top ?? 0), unten = Math.min(window.innerHeight - 8, kasten?.bottom ?? window.innerHeight);
      if (r.top >= oben && r.bottom <= unten) return;
      const form = formRef.current;
      const abstand = form ? r.bottom - form.getBoundingClientRect().top : Infinity;
      if (form && abstand + 40 <= window.innerHeight - 16) form.scrollIntoView({ block: "start", behavior: sanft() });
      else t.scrollIntoView({ block: "center", behavior: sanft() });
    }, 80);
  }, []);
  useEffect(() => { if (formularAuf > 0) zumFormular(true); }, [formularAuf, zumFormular]);
  const neuesFeedback = () => { zumFormular(true); akteAuf(); };
  // Kachel „Deine Tickets“ mit neuer Antwort: das erste Ticket mit neuer Antwort öffnen und seine Zeile ins Bild holen —
  // vorher stand oben „Eine neue Antwort für dich.“, das Ticket dazu aber womöglich weit unten (Prüfrunde 1).
  useEffect(() => {
    if (antwortAuf === 0) return;
    const f = items.find((x) => x.unread > 0);
    if (!f) return;
    void toggle(f);
    if (istHandy()) {   // am Handy öffnet toggle die Akte ganzflächig (oben) — der Fokus geht auf „Zurück“
      window.setTimeout(() => document.querySelector<HTMLElement>(".r-feed-zurueck")?.focus({ preventScroll: true }), 60);
      return;
    }
    window.setTimeout(() => {
      const z = document.getElementById(`r-feed-tk-${f.id}`);
      z?.scrollIntoView({ block: "nearest", behavior: sanft() });
      z?.focus({ preventScroll: true });
    }, 60);
  }, [antwortAuf]); // eslint-disable-line react-hooks/exhaustive-deps
  /** „Nochmal laden“: fragt wirklich neu (nicht den gemerkten Fehlschlag), zeigt „Lädt …“ sichtbar lange und sagt, wenn es
   *  wieder nicht klappt — mit Uhrzeit. Der Fokus bleibt am Knopf bzw. geht auf „Neues Feedback“ (Prüfrunde 1). */
  const nochmalLaden = async () => {
    if (versucht) return;
    setVersucht(true);
    const t0 = Date.now();
    const daten = await load({ frisch: true });
    const rest = 450 - (Date.now() - t0);
    if (rest > 0) await new Promise((fertig) => window.setTimeout(fertig, rest));
    setVersucht(false);
    if (daten) {
      melden("Deine Tickets sind geladen.");
      window.setTimeout(() => document.querySelector<HTMLElement>('[data-fiaon="feed-neu-knopf"]')?.focus({ preventScroll: true }), 30);
      return;
    }
    setVersuchtUm(uhrBerlin());
    melden(typeof navigator !== "undefined" && navigator.onLine === false
      ? "Klappt noch nicht – du bist gerade offline. Prüf deine Verbindung und versuch es gleich noch einmal."
      : "Klappt noch nicht – der Server antwortet gerade nicht. Versuch es gleich noch einmal.", "fehler");
    fokusZurueck(nochmalRef);
  };

  /** Ticket rechts öffnen (früher: auf-/zuklappen). Eine neue Antwort gilt damit als gelesen – wie bisher. */
  const toggle = async (f: FeedbackItem) => {
    setOffenId(f.id);
    setGemeldet((g) => (g && g.id === f.id ? g : null));
    setGesendet(null);
    akteAuf();
    if (f.unread > 0) {
      try { await api(`/agent/feedback/${f.id}/read`, { method: "POST" }); } catch { return; }
      setItems((list) => list.map((x) => (x.id === f.id ? { ...x, unread: 0 } : x)));
      window.dispatchEvent(new Event("agent-feedback-read"));
    }
  };
  const ticketTasten = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = items.findIndex((x) => x.id === offenId);
    const n = items[i < 0 ? 0 : Math.max(0, Math.min(items.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (n) { void toggle(n); document.getElementById(`r-feed-tk-${n.id}`)?.focus(); }
  };

  const sendReply = async (f: FeedbackItem) => {
    const body = (replies[f.id] || "").trim();
    if (!body) {
      setReplyFehler((x) => ({ ...x, [f.id]: { text: "Bitte schreib zuerst deine Antwort.", leer: true } }));
      zeigeFehler(antwortRef.current);
      return;
    }
    setReplyBusy(f.id); setGesendet(null); setReplyFehler((x) => ({ ...x, [f.id]: undefined }));
    let fehlerText = "";
    try {
      const r = await api(`/agent/feedback/${f.id}/reply`, { method: "POST", body: JSON.stringify({ body }) });
      if (r.ok) {
        setReplies((x) => ({ ...x, [f.id]: "" }));
        melden("Antwort gesendet – das Admin-Team wird benachrichtigt.");
        setGesendet(f.id);
        setReplyBusy(null);
        await load({ frisch: true });
        // Neue Blase und „Gesendet“ ins Bild — über den Meldungen (auch wenn sich zwei, drei stapeln), Fokus zurück auf den Knopf.
        window.setTimeout(() => { antwortRef.current?.scrollIntoView({ block: "nearest", behavior: sanft() }); freiVonMeldungen(antwortRef.current); }, 30);
        fokusZurueck(antwortKnopfRef);
        return;
      }
      fehlerText = sendeFehler(r, "antwort");
    } catch {
      fehlerText = `${OFFLINE} – deine Antwort ist noch nicht gesendet. Der Text bleibt stehen. Bitte versuch es gleich noch einmal.`;
    }
    setReplyBusy(null);
    setReplyFehler((x) => ({ ...x, [f.id]: { text: fehlerText, leer: false } }));
    melden(fehlerText, "fehler");
    zeigeFehler(antwortRef.current);
    freiVonMeldungen(antwortRef.current);
    fokusZurueck(antwortKnopfRef, 280);
  };

  const pickFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    const bildFehler = (t: string) => { setFehler((x) => ({ ...x, bild: t })); melden(t, "fehler"); zeigeFehler(bildRef.current); freiVonMeldungen(bildRef.current); };
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { bildFehler("Bitte ein Bild wählen: JPG, PNG oder WebP."); return; }
    if (f.size > 8 * 1024 * 1024) { bildFehler("Das Bild ist zu groß – höchstens 8 MB."); return; }
    try { setScreenshot(await resizeScreenshot(f)); setFehler((x) => ({ ...x, bild: undefined })); }
    catch { bildFehler("Das Bild ließ sich nicht verarbeiten. Bitte ein anderes wählen."); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const titel = form.title.trim(), text = form.description.trim();
    // Fehlt etwas, steht es am Feld — und die Seite springt hin (früher: grauer Knopf ohne Grund).
    if (!titel || !text) {
      setFehler((x) => ({ ...x, senden: undefined, title: titel ? undefined : "Bitte gib einen kurzen Titel ein.", description: text ? undefined : "Bitte schreib kurz, worum es geht." }));
      zeigeFehler(formRef.current);
      return;
    }
    setBusy(true); setFehler({}); setGemeldet(null);
    let fehlerText = "";
    try {
      const r = await api("/agent/feedback", { method: "POST", body: JSON.stringify({ ...form, title: titel, description: text, screenshot }) });
      if (r.ok) {
        setForm({ category: "verbesserung", title: "", description: "" }); setScreenshot(null);
        melden("Danke – dein Feedback ist beim Admin-Team eingegangen.");
        const neuId = Number(r.json?.feedback?.id) || null;
        const liste = await load({ frisch: true });
        const da = neuId != null && !!liste?.some((x) => x.id === neuId);
        // Das neue Ticket steht rechts — mit der Bestätigung oben (an der Stelle, an der geklickt wurde).
        if (da) setOffenId(neuId);
        setGemeldet({ id: da ? neuId : null, text: "Eingegangen – danke für deinen Beitrag. Das Admin-Team prüft deinen Vorschlag und antwortet dir hier." });
        setBusy(false);
        return;
      }
      fehlerText = sendeFehler(r, "feedback");
    } catch {
      fehlerText = `${OFFLINE} – dein Feedback ist noch nicht gesendet. Dein Text bleibt stehen. Bitte versuch es gleich noch einmal.`;
    }
    setBusy(false);
    setFehler({ senden: fehlerText });
    melden(fehlerText, "fehler");
    zeigeFehler(sendenRef.current);
    freiVonMeldungen(sendenRef.current);
    fokusZurueck(absendenRef, 280);
  };

  const offen = offenId != null ? items.find((x) => x.id === offenId) ?? null : null;
  const kategorie = CATEGORIES.find((c) => c.key === form.category);

  return (
    <>
      {rewardTotal > 0 && (
        <p className="on-hinweis r-feed-boni"><i className="on-punkt-farbe gruen" aria-hidden="true" />
          <span>Bisher erhaltene Feedback-Boni: <b>{fmtCents(rewardTotal)}</b>. Gutschriften fließen in dein normales Guthaben.</span>
        </p>
      )}
      {/* data-rechts sagt dem Rundgang, was rechts steht (Formular oder Ticket). */}
      <div className={`on-arbeitsplatz r-feed-platz${mobilAkte ? " akte-offen" : ""}`} data-rechts={offen ? "ticket" : "formular"}>
        <section className="on-arbeitsplatz-liste r-feed-liste" aria-label="Deine Tickets" data-fiaon="feed-tickets">
          <header className="r-feed-liste-kopf" data-fiaon="feed-tickets-kopf">
            <div>
              <h2>Deine Tickets</h2>
              <p>Ticket = deine Meldung mit Nummer. Hier siehst du den Stand und die Antworten.</p>
            </div>
            <span className="r-feed-zahl">{stand === "ok" ? <Zahl n={items.length} /> : "–"}</span>
          </header>
          <button type="button" className="on-leise-knopf r-feed-neu-knopf" onClick={neuesFeedback} data-fiaon="feed-neu-knopf">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            Neues Feedback
          </button>
          {stand === "laedt" && (
            <div className="r-feed-skelette" aria-busy="true" aria-label="Deine Tickets werden geladen"><div className="on-skelett" /><div className="on-skelett" /><div className="on-skelett" /></div>
          )}
          {stand === "fehler" && (
            <div className="r-feed-ladefehler" role="alert">
              <b>Deine Tickets ließen sich nicht laden.</b>
              <p>{ladeFehler ? `${mitPunkt(ladeFehler)} ` : ""}Neues Feedback schicken geht trotzdem.</p>
              {versuchtUm && <small className="r-feed-leise">Zuletzt versucht: {versuchtUm} Uhr</small>}
              <button ref={nochmalRef} type="button" className="on-leise-knopf" disabled={laedtNeu || versucht} onClick={() => void nochmalLaden()}>
                {laedtNeu || versucht ? "Lädt …" : "Nochmal laden"}
              </button>
            </div>
          )}
          {stand === "ok" && items.length === 0 && (
            <Leer titel="Noch keine Tickets." text="Dein erstes Feedback landet hier – mit der Antwort des Admin-Teams." />
          )}
          {stand === "ok" && items.length > 0 && (
            <div className="r-feed-zeilen" role="listbox" aria-label="Deine Tickets – mit den Pfeiltasten wechseln" onKeyDown={ticketTasten}>
              {items.map((f, i) => {
                const an = f.id === offenId;
                // „Neue Antwort“ fehlt nur, solange man das Ticket rechts wirklich sieht (am Handy: Akte offen).
                const neu = f.unread > 0 && !(an && (!istHandy() || mobilAkte));
                return (
                  <button key={f.id} id={`r-feed-tk-${f.id}`} type="button" role="option" aria-selected={an} tabIndex={an || (offenId == null && i === 0) ? 0 : -1}
                          className={`on-zeile r-feed-zeile r-feed-ticket${an ? " an" : ""}`} style={stil(Math.min(i, 14))} onClick={() => void toggle(f)}>
                    <i className={`on-punkt-farbe ${STATUS_FARBE[f.status] || "still"}`} aria-hidden="true" />
                    <span className="on-zeile-text">
                      <b>#{f.id} · {f.title}</b>
                      <small>
                        {artName(f.category)} · {zeitKurz(f.created_at)}
                        {f.duplicate_of != null && <> · Gibt es schon: #{f.duplicate_of}</>}
                        {f.reward_cents != null && <> · <em className="r-feed-bonus">+{fmtCents(f.reward_cents)} Bonus</em></>}
                      </small>
                    </span>
                    <span className="r-feed-zeile-rechts">
                      <span className="r-feed-status">{STATUS_LABELS[f.status] || f.status}</span>
                      {neu && <span className="r-feed-neu puls">Neue Antwort</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {stand === "ok" && items.length >= 50 && <p className="r-feed-leise r-feed-grenze">Hier stehen deine neuesten 50 Tickets.</p>}
        </section>

        <section ref={akteRef} className="on-arbeitsplatz-akte r-feed-akte r-feed-akte-fb" aria-label={offen ? `Ticket #${offen.id}` : "Neues Feedback"}>
          {offen ? (
            <div key={`t-${offen.id}`} className="r-feed-akte-innen">
              {gemeldet && gemeldet.id === offen.id && <p className="on-gut" role="status" tabIndex={-1} ref={gutRef}><Haken />{gemeldet.text}</p>}
              <span className="on-auge">#{offen.id} · {artName(offen.category)} · {fmtD(offen.created_at)}</span>
              <h2 className="r-feed-titel">{offen.title}</h2>
              <div className="r-feed-chips">
                <span className="on-marke-chip"><i className={`on-punkt-farbe ${STATUS_FARBE[offen.status] || "still"}`} aria-hidden="true" />{STATUS_LABELS[offen.status] || offen.status}</span>
                {offen.duplicate_of != null && <span className="r-feed-chip-leise">Gibt es schon: #{offen.duplicate_of}</span>}
                {offen.reward_cents != null && <span className="r-feed-chip-leise">+{fmtCents(offen.reward_cents)} Bonus</span>}
              </div>
              <p className="r-feed-leise r-feed-erklaer">
                {STATUS_SATZ[offen.status] ?? ""}
                {offen.duplicate_of != null && ` „Gibt es schon“ heißt: Das wurde schon gemeldet – es geht im Ticket #${offen.duplicate_of} weiter.`}
              </p>
              <section className="r-feed-abschnitt">
                <h3>Verlauf · alle Nachrichten</h3>
                <Verlauf messages={offen.messages} />
              </section>
              {offen.status === "abgelehnt" && (
                <p className="on-hinweis r-feed-hinweis"><i className="on-punkt-farbe rot" aria-hidden="true" />Dieses Ticket wurde abgelehnt. Du kannst trotzdem antworten – das Admin-Team sieht deine Nachricht.</p>
              )}
              <div className="r-feed-antwort" ref={antwortRef}>
                <label className="on-feld">
                  <span>Deine Antwort</span>
                  <textarea className="on-eingabe" value={replies[offen.id] ?? ""} rows={3} maxLength={6000} placeholder="Antwort schreiben …"
                            aria-invalid={replyFehler[offen.id]?.leer || undefined} aria-describedby="r-feed-antwort-hilfe"
                            onChange={(e) => { const id = offen.id; const v = e.target.value; setReplies((x) => ({ ...x, [id]: v })); if (replyFehler[id]) setReplyFehler((x) => ({ ...x, [id]: undefined })); }}
                            onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); void sendReply(offen); } }} />
                </label>
                <small className="r-feed-leise" id="r-feed-antwort-hilfe"><span className="r-feed-nur-tastatur">⌘ + Enter (Mac) oder Strg + Enter sendet. </span>Es entsteht kein neues Ticket – die Antwort bleibt in diesem Verlauf.</small>
                {replyFehler[offen.id] && <p className="on-fehlertext" role="alert">{replyFehler[offen.id]!.text}</p>}
                <div className="on-formular-fuss">
                  <button ref={antwortKnopfRef} type="button" className="on-knopf" onClick={() => void sendReply(offen)} disabled={replyBusy === offen.id}>{replyBusy === offen.id ? "Sendet …" : "Antwort senden"}</button>
                  {gesendet === offen.id && <span className="r-feed-gesendet" role="status"><Haken />Gesendet</span>}
                </div>
              </div>
            </div>
          ) : (
            <form key="formular" ref={formRef} className="r-feed-akte-innen r-feed-form" onSubmit={submit} noValidate aria-labelledby="r-feed-form-titel" data-fiaon="feed-formular">
              {gemeldet && gemeldet.id == null && <p className="on-gut" role="status" tabIndex={-1} ref={gutRef}><Haken />{gemeldet.text}</p>}
              <span className="on-auge">Neues Feedback</span>
              <h2 className="r-feed-titel" id="r-feed-form-titel">Was können wir besser machen?</h2>
              <p className="r-feed-text">Schreib uns eine Idee, einen Fehler oder einen Wunsch. Das Admin-Team antwortet dir hier. Wird dein Vorschlag umgesetzt, gibt es eine Provisions-Gutschrift – also Geld auf dein Guthaben.</p>

              <div className="on-feld r-feed-feld">
                <span id="r-feed-art">Worum geht es?</span>
                <div className="on-wahl" role="group" aria-labelledby="r-feed-art">
                  {CATEGORIES.map((c) => (
                    <button key={c.key} type="button" aria-pressed={form.category === c.key} onClick={() => setForm((f) => ({ ...f, category: c.key }))}>{c.label}</button>
                  ))}
                </div>
                {kategorie && <small key={kategorie.key} className="r-feed-wechsel">{kategorie.label}: {kategorie.hilfe}</small>}
              </div>

              <label className="on-feld r-feed-feld">
                <span className="r-feed-label">Titel <em aria-hidden="true">{form.title.length} / 160</em></span>
                <input ref={titelRef} type="text" className="on-eingabe" value={form.title} maxLength={160} placeholder="z. B. Calendar: Wochenansicht verbessern"
                       aria-invalid={!!fehler.title || undefined} aria-describedby={fehler.title ? "r-feed-f-titel" : undefined}
                       onChange={(e) => { const v = e.target.value; setForm((f) => ({ ...f, title: v })); if (fehler.title) setFehler((x) => ({ ...x, title: undefined })); }} />
              </label>
              {fehler.title && <p className="on-fehlertext r-feed-feldfehler" id="r-feed-f-titel" role="alert">{fehler.title}</p>}

              <label className="on-feld r-feed-feld">
                <span className="r-feed-label">Was ist los? <em aria-hidden="true">{form.description.length} / 6000</em></span>
                <textarea className="on-eingabe" value={form.description} rows={5} maxLength={6000}
                          placeholder="So genau wie möglich: Wo warst du, was hast du geklickt, was kam heraus – oder was wünschst du dir?"
                          aria-invalid={!!fehler.description || undefined} aria-describedby={fehler.description ? "r-feed-f-text" : undefined}
                          onChange={(e) => { const v = e.target.value; setForm((f) => ({ ...f, description: v })); if (fehler.description) setFehler((x) => ({ ...x, description: undefined })); }} />
              </label>
              {fehler.description && <p className="on-fehlertext r-feed-feldfehler" id="r-feed-f-text" role="alert">{fehler.description}</p>}

              <div className="r-feed-bild r-feed-feld" ref={bildRef}>
                <span className="r-feed-label">Screenshot (freiwillig)</span>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} onChange={pickFile} />
                {screenshot ? (
                  <div className="r-feed-bild-vorschau">
                    <img src={screenshot} alt="Vorschau deines Screenshots" />
                    <button ref={entfernenRef} type="button" className="on-leise-knopf klein" onClick={() => setScreenshot(null)} aria-label="Screenshot entfernen">Entfernen</button>
                  </div>
                ) : (
                  <button ref={anhaengenRef} type="button" className="on-leise-knopf" onClick={() => fileRef.current?.click()}>Screenshot anhängen</button>
                )}
                <small className="r-feed-leise">Screenshot = ein Foto von deinem Bildschirm. Hilft uns, einen Fehler schnell zu finden. JPG, PNG oder WebP, höchstens 8 MB.</small>
                {fehler.bild && <p className="on-fehlertext" role="alert">{fehler.bild}</p>}
              </div>

              <div className="r-feed-senden r-feed-feld" ref={sendenRef}>
                {fehler.senden && <p className="on-fehlertext" role="alert">{fehler.senden}</p>}
                <div className="on-formular-fuss">
                  <button ref={absendenRef} type="submit" className="on-knopf" disabled={busy}>{busy ? "Sendet …" : "Feedback einreichen"}</button>
                  <small className="r-feed-leise">Geht direkt an das Admin-Team.</small>
                </div>
              </div>
            </form>
          )}
        </section>
      </div>
    </>
  );
}

function Verlauf({ messages }: { messages: ThreadMessage[] }) {
  if (!messages || messages.length === 0) return <p className="r-feed-leise">Noch kein Verlauf.</p>;
  return (
    <ol className="r-feed-verlauf">
      {messages.map((m, i) => m.author === "system"
        ? <li key={m.id} className="r-feed-blase system" style={stil(Math.min(i, 10))}><i className="on-punkt-farbe still" aria-hidden="true" />{m.body} · {fmtDT(m.created_at)}</li>
        : <li key={m.id} className={`r-feed-blase ${m.author}`} style={stil(Math.min(i, 10))}><small>{m.author === "agent" ? "Du" : "Admin-Team"} · {fmtDT(m.created_at)}</small>{m.body}</li>)}
    </ol>
  );
}

