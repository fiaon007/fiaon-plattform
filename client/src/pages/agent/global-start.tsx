// ═══════════════════════════════════════════════════════════════════════════
// /agent/start — DIE GLOBAL-STARTANSICHT (E-561, 09.12.2026) · im neuen Office-Stil (E-567)
//
// Justin, 09.12.2026: „Aktuell ist jedes Mitarbeiter-Dashboard super unübersichtlich und eigentlich noch komplett auf
// den Privatkunden gebaut … für das Back Office ist alles viel zu kompliziert.“ — und zum Stil: „Mischung aus B und C … ALLES
// muss übersichtlich sein … jeder Knopf, jedes Eingabefeld … PERFEKTE und VIELE Animationen“.
//
// C (Kacheln): oben die Begrüßung und EIN Satz für heute, darunter „Als Nächstes“ und je Aufgabe eine Kachel mit einer
//   dünnen Zahl. Eine Kachel antippen öffnet die Arbeit.
// B (Arbeitsplatz): links die Liste dieses Blocks, rechts die Akte der gewählten Zeile mit ALLEN Knöpfen (Anrufen,
//   Mappe, Ergebnis, Karte, Akte, PDF). Am Handy: Liste → Akte, mit „Zurück“.
//
// Welche Ansicht jemand bekommt, hängt an den Chefbüro-Einstellungen, nie an einem Namen. Die Sätze stehen an einer
// Stelle (shared/fiaon-global-start.ts); der Server rechnet (GET /api/fiaon/agent/global/start).
// Geschrieben wird hier nichts Neues — jedes Ergebnis nimmt den Weg, den es schon gibt:
//   POST /agent/termine/:id/ergebnis          (wie der Kalender)
//   POST /agent/global/angebote/:id/kontakt   (wie „Offene Angebote“)
// Rückmeldungen stehen immer im Bild: als Meldung (useMeldung) UND an der Stelle, an der geklickt wurde.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { api } from "./shared";
import { useOffice } from "./OfficeShell";
import { useMeldung } from "./OfficeNeuRahmen";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGANG_GLOBAL_START } from "./rundgang-global-start";
import { RUECKRUF_ZEITEN, rueckrufTage } from "@shared/fiaon-lead-takt";
import { KONTAKT_ERGEBNISSE, KONTAKT_TEXT, type KontaktErgebnis } from "@shared/fiaon-global-backoffice";
import {
  START_TEXT, START_ANSICHT_NAME, START_TEAM_PDF, startTelLink, startUhr, startAnsichtLesen, startZielSicher,
  type StartAnsicht, type StartBlock, type StartZeile, type StartMappe, type StartTon,
} from "@shared/fiaon-global-start";
import { AnrufAkte } from "./anrufliste";
import "@/styles/office-rundgang.css";
import "@/styles/office-global-start.css";
import "@/styles/office-heute.css";

interface Antwort {
  stand: string; heute: string; ansichten: string[]; vorgabe: string | null; ansicht: string; alt: boolean; nurLesen: boolean;
  satz: string; bloecke: StartBlock[]; luecken: string[];
}
type Zustand = "laedt" | "ok" | "fehler";
type Offen = "mappe" | "aktion" | null;
const FARBE: Record<StartTon, string> = { rot: "rot", warn: "warn", gut: "gruen", blau: "blau", still: "still" };

/** „Mo., 14.12.“ aus JJJJ-MM-TT — ohne die Zeitzone des Geräts. */
function tagKurz(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return `${["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."][d.getUTCDay()]}, ${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
}
/** „Mittwoch, 9. Dezember“ — Berliner Tag. */
function tagLang(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}
/** Gruß nach Berliner Stunde (formatToParts — nie Number(format()), das ergibt NaN). */
function gruss(): string {
  const h = Number(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).find((x) => x.type === "hour")?.value ?? "12");
  return h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend";
}
/** Uhr je Minute (Berliner Zeit) und Wetter am Standort — wie die Begrüßung im alten Rahmen (Justin, 24.08.2026:
 *  „Es ist 00:00 Uhr, das Wetter an deinem heutigen Standort ist …“). Ohne Antwort vom Wetterdienst steht nur die Uhr. */
function useUhrUndWetter() {
  const [uhr, setUhr] = useState(() => new Date());
  const [wetter, setWetter] = useState<{ wort: string; grad: number | null } | null>(null);
  useEffect(() => {
    const bisMinute = 60_000 - (Date.now() % 60_000);
    let takt: number | undefined;
    const start = window.setTimeout(() => { setUhr(new Date()); takt = window.setInterval(() => setUhr(new Date()), 60_000); }, bisMinute);
    return () => { window.clearTimeout(start); if (takt) window.clearInterval(takt); };
  }, []);
  useEffect(() => {
    let tz = "Europe/Berlin";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch { /* Standard bleibt */ }
    let an = true;
    const holen = () => api(`/agent/wetter?tz=${encodeURIComponent(tz)}`)
      .then((r) => { if (an && r.ok && r.json?.wetter?.wort) setWetter({ wort: String(r.json.wetter.wort), grad: typeof r.json.wetter.grad === "number" ? r.json.wetter.grad : null }); })
      .catch(() => { /* ohne Wetter ist auch gut */ });
    holen();
    const i = window.setInterval(holen, 30 * 60_000);
    return () => { an = false; window.clearInterval(i); };
  }, []);
  const zeit = uhr.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
  return { zeit, wetter };
}
const ohneBewegung = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const istHandy = () => typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 899px)").matches;

/** Eine Zahl, die beim ersten Erscheinen hochzählt (einmal, ohne Bewegung sofort). */
function Zahl({ n }: { n: number }) {
  const [w, setW] = useState(() => (ohneBewegung() ? n : 0));
  const jetzt = useRef(w);
  jetzt.current = w;
  useEffect(() => {
    if (ohneBewegung()) { setW(n); return; }
    const von = jetzt.current; const t0 = performance.now(); let raf = 0;
    const schritt = (t: number) => { const p = Math.min(1, (t - t0) / 650); const e = 1 - Math.pow(1 - p, 3); setW(Math.round(von + (n - von) * e)); if (p < 1) raf = requestAnimationFrame(schritt); };
    raf = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return <>{w}</>;
}

/** Der Schalter „Neue Ansicht / Alte Ansicht“ — oben rechts auf der Startseite (und in der Leiste). */
export function AnsichtSchalter() {
  const { start } = useOffice();
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(false);
  if (start.stand !== "global" && start.stand !== "alt") return null;
  const waehlen = async (alt: boolean) => {
    if (laeuft || (start.stand === "alt") === alt) return;
    setLaeuft(true); setFehler(false);
    const ok = await start.wechseln(alt);
    setLaeuft(false); setFehler(!ok);
  };
  return (
    <>
      <div className="on-segment" role="group" aria-label={START_TEXT.schalterTitel} data-fiaon="gs-schalter">
        <button type="button" aria-pressed={start.stand === "global"} disabled={laeuft} onClick={() => void waehlen(false)}>{START_TEXT.schalterNeu}</button>
        <button type="button" aria-pressed={start.stand === "alt"} disabled={laeuft} onClick={() => void waehlen(true)}>{START_TEXT.schalterAlt}</button>
      </div>
      {fehler && <p className="oh-fehler" role="alert">{START_TEXT.wechselFehler}</p>}
    </>
  );
}

/** Der Balken über der ALTEN Startseite: sagt, wo man ist, und führt zurück. */
export function AltBalken() {
  const { start } = useOffice();
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(false);
  if (start.stand !== "alt") return null;
  const zurueck = async () => {
    if (laeuft) return;
    setLaeuft(true); setFehler(false);
    const ok = await start.wechseln(false);
    setLaeuft(false); setFehler(!ok);
  };
  return (
    <div className="gs-altbalken" role="status" data-fiaon="gs-altbalken">
      <p>{START_TEXT.altBalken}{fehler && <small role="alert">{START_TEXT.wechselFehler}</small>}</p>
      <button type="button" className="pi-knopf" disabled={laeuft} onClick={() => void zurueck()}>{laeuft ? "Wechselt …" : START_TEXT.altBalkenKnopf}</button>
    </div>
  );
}

/** Solange noch nicht klar ist, welche Ansicht gilt (nur beim allerersten Öffnen auf einem Gerät). */
export function StartLaedt() {
  const { dunkel, titel } = useOffice();
  useEffect(() => { dunkel(true); titel("Dashboard"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="gs-laedt" aria-busy="true" aria-label="Deine Übersicht wird geladen">{[0, 1, 2].map((i) => <div key={i} className="gl-skelett" />)}</div>;
}

// ── Die Kacheln: wie groß ist welche? (4 Spalten am Rechner, ohne Lücken) ──────────────────────────────────
interface Kachel { b: StartBlock; w: 1 | 2 | 3 | 4; h: 1 | 2; zeilen: number }
function kachelnLegen(bloecke: StartBlock[]): { kacheln: Kachel[]; naechstW: 1 | 4; naechstH: 1 | 2 } {
  const voll = bloecke.filter((b) => b.zeilen.length > 0);
  const arbeit = voll.filter((b) => b.ton !== "info");
  const info = voll.filter((b) => b.ton === "info");
  const paare = (l: StartBlock[]): Kachel[] => l.map((b, i) => ({ b, w: (i === l.length - 1 && l.length % 2 === 1 ? 4 : 2) as 2 | 4, h: 1, zeilen: 2 }));
  if (!arbeit.length) return { naechstW: 4, naechstH: 1, kacheln: paare(info) };
  const k: Kachel[] = [];
  const [a0, a1, a2, ...rest] = arbeit;
  if (!a1) k.push({ b: a0, w: 3, h: 2, zeilen: 4 });
  else if (!a2) { k.push({ b: a0, w: 2, h: 2, zeilen: 4 }); k.push({ b: a1, w: 1, h: 2, zeilen: 3 }); }
  else { k.push({ b: a0, w: 2, h: 2, zeilen: 4 }); k.push({ b: a1, w: 1, h: 1, zeilen: 1 }); k.push({ b: a2, w: 1, h: 1, zeilen: 1 }); }
  return { kacheln: [...k, ...paare([...rest, ...info])], naechstW: 1, naechstH: 2 };
}

export function GlobalStart() {
  const { neu, titel, start, vorname } = useOffice();
  const melden = useMeldung();
  useEffect(() => { neu(true); titel("Dashboard"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [, navigate] = useLocation();
  const suche = useSearch();
  const offenKey = new URLSearchParams(suche).get("block");

  const [wunsch, setWunsch] = useState<StartAnsicht | null>(null);   // null = die eigene Ansicht
  const [zustand, setZustand] = useState<Zustand>("laedt");
  const [fehlerText, setFehlerText] = useState("");
  const [daten, setDaten] = useState<Antwort | null>(null);
  const [laedtNeu, setLaedtNeu] = useState(false);
  const [gemeldet, setGemeldet] = useState<{ id: string; text: string } | null>(null);
  const geladenAm = useRef(0);
  const meldenRef = useRef(start.melden);
  meldenRef.current = start.melden;
  const offenRef = useRef(false);

  const laden = useCallback(async (leise = false) => {
    if (!leise) setLaedtNeu(true);
    try {
      const r = await api(`/agent/global/start${wunsch ? `?ansicht=${wunsch}` : ""}`);
      if (r.ok && r.json) {
        const j = r.json as Antwort;
        setDaten(j); setZustand("ok"); geladenAm.current = Date.now();
        // Die Leiste zieht nach, falls sich Rolle oder Wahl geändert haben (z. B. „Alte Ansicht“ auf einem anderen Gerät).
        meldenRef.current({ ansichten: j.ansichten ?? [], vorgabe: j.vorgabe ?? null, alt: j.alt === true });
      } else if (r.status === 403 && wunsch) {
        setWunsch(null);                                  // diese Ansicht gehört nicht (mehr) zum Konto → die eigene
      } else if (r.status === 403) {
        meldenRef.current({ ansichten: [], vorgabe: null, alt: false });   // keine Rolle mehr → die bisherige Startseite
      } else if (!leise) { setFehlerText(String(r.json?.error || "")); setZustand("fehler"); }
    } catch { if (!leise) { setFehlerText("Keine Verbindung zum Server."); setZustand("fehler"); } }
    setLaedtNeu(false);
  }, [wunsch]);
  useEffect(() => { setZustand((z) => (z === "ok" ? z : "laedt")); void laden(); }, [laden]);
  // Frisch halten, ohne zu stören: alle zwei Minuten und beim Zurückkommen ins Fenster — nie, während ein Formular offen ist.
  useEffect(() => {
    const leise = () => { if (!offenRef.current && document.visibilityState === "visible" && Date.now() - geladenAm.current > 60_000) void laden(true); };
    const i = window.setInterval(leise, 120_000);
    window.addEventListener("focus", leise);
    return () => { window.clearInterval(i); window.removeEventListener("focus", leise); };
  }, [laden]);

  const ansicht = startAnsichtLesen(daten?.ansicht) ?? start.vorgabe ?? "vertrieb";
  const ansichten = start.ansichten;
  const nurLesen = !!daten?.nurLesen;
  const rundgang = RUNDGANG_GLOBAL_START[ansicht];
  const bloecke = daten?.bloecke ?? [];
  const offenBlock = offenKey ? bloecke.find((b) => b.key === offenKey && b.zeilen.length > 0) ?? null : null;
  // Gespeichert, und die Zeile ist danach weg (das Ergebnis steht): die Bestätigung bleibt oben stehen.
  const gemeldetOben = gemeldet && daten && !bloecke.some((b) => b.zeilen.some((z) => z.id === gemeldet.id)) ? gemeldet.text : null;

  const oeffnen = (key: string | null) => {
    setGemeldet(null);
    navigate(key ? `/agent/start?block=${encodeURIComponent(key)}` : "/agent/start");
    window.scrollTo({ top: 0, behavior: ohneBewegung() ? "auto" : "smooth" });
  };
  const zurAnsicht = (a: StartAnsicht) => { setGemeldet(null); setWunsch(a === start.vorgabe ? null : a); navigate("/agent/start"); };

  return (
    <div className="oh" data-fiaon="global-start" data-ansicht={ansicht}>
      {zustand === "laedt" && (
        <div className="oh-laedt" aria-busy="true" aria-label="Deine Liste wird geladen">
          <div className="oh-skelett gross" /><div className="oh-skelett" /><div className="oh-skelett" />
        </div>
      )}
      {zustand === "fehler" && (
        <div className="oh-still" role="alert">
          <b>{START_TEXT.ladeFehler}</b>
          <p>{fehlerText ? `${fehlerText} ` : ""}{START_TEXT.ladeFehlerUnter}</p>
          <button type="button" className="on-knopf" disabled={laedtNeu} onClick={() => void laden()}>{laedtNeu ? "Lädt …" : START_TEXT.nochmal}</button>
        </div>
      )}
      {zustand === "ok" && daten && !offenBlock && (
        <Kacheln daten={daten} vorname={vorname} ansicht={ansicht} ansichten={ansichten} vorgabe={start.vorgabe} nurLesen={nurLesen}
                 oeffnen={oeffnen} zurAnsicht={zurAnsicht} laden={laden} laedtNeu={laedtNeu} />
      )}
      {zustand === "ok" && daten && offenBlock && (
        <BlockAnsicht key={`${ansicht}-${offenBlock.key}`} daten={daten} block={offenBlock} nurLesen={nurLesen} gemeldet={gemeldet} gemeldetOben={gemeldetOben}
                      oeffnen={oeffnen} zurAnsicht={zurAnsicht} offenRef={offenRef}
                      fertig={async (id, text) => { setGemeldet({ id, text }); melden(text); await laden(true); }} />
      )}
      <Rundgang key={rundgang.raum} raum={rundgang.raum} titel={rundgang.titel} schritte={rundgang.schritte} />
    </div>
  );
}

// ═══ C · DIE KACHELN ══════════════════════════════════════════════════════════════════════════════════════
function Kacheln({ daten, vorname, ansicht, ansichten, vorgabe, nurLesen, oeffnen, zurAnsicht, laden, laedtNeu }: {
  daten: Antwort; vorname: string; ansicht: StartAnsicht; ansichten: StartAnsicht[]; vorgabe: StartAnsicht | null; nurLesen: boolean;
  oeffnen: (key: string | null) => void; zurAnsicht: (a: StartAnsicht) => void; laden: (leise?: boolean) => Promise<void>; laedtNeu: boolean;
}) {
  const { zeit, wetter } = useUhrUndWetter();
  const { kacheln, naechstW, naechstH } = useMemo(() => kachelnLegen(daten.bloecke), [daten.bloecke]);
  const leere = daten.bloecke.filter((b) => b.zeilen.length === 0 && b.leer);
  // „Als Nächstes“: die erste Zeile des ersten Blocks, der jetzt dran ist — sonst die erste überhaupt.
  const erster = daten.bloecke.find((b) => b.ton === "jetzt" && b.zeilen.length) ?? daten.bloecke.find((b) => b.ton !== "info" && b.zeilen.length) ?? null;
  const jetzt = erster?.zeilen[0] ?? null;
  const tel = jetzt ? startTelLink(jetzt.telefon) : null;
  return (
    <>
      <header className="oh-kopf">
        <div className="oh-kopf-text">
          <span className="oh-auge" title={`Stand der Liste: ${startUhr(daten.stand)} Uhr`}>
            {tagLang(daten.heute)} · {zeit} Uhr{wetter ? ` · ${wetter.wort}${wetter.grad != null ? `, ${wetter.grad} °C` : ""}` : ""}
          </span>
          <h1>{gruss()}{vorname ? `, ${vorname}` : ""}.</h1>
          <p className="oh-satz" data-fiaon="gs-satz">{daten.satz}</p>
        </div>
        <div className="oh-kopf-rechts">
          {ansichten.length > 1 && (
            <div className="oh-rollen" data-fiaon="gs-rollen">
              <span>{START_TEXT.ansichtFuer}</span>
              <div className="on-segment" role="group" aria-label="Ansicht wählen">
                {ansichten.map((a) => (
                  <button key={a} type="button" aria-pressed={ansicht === a} onClick={() => zurAnsicht(a)}>{START_ANSICHT_NAME[a]}{a === vorgabe ? " · meine" : ""}</button>
                ))}
              </div>
            </div>
          )}
          <AnsichtSchalter />
        </div>
      </header>

      {nurLesen && <p className="oh-hinweis" role="status"><i className="on-punkt-farbe blau" aria-hidden="true" />{START_TEXT.ansichtNurLesen}</p>}
      {daten.luecken.length > 0 && <p className="oh-hinweis" role="status"><i className="on-punkt-farbe warn" aria-hidden="true" />{START_TEXT.luecke} {daten.luecken.join(", ")}. <button type="button" className="on-text-knopf" onClick={() => void laden()}>{START_TEXT.nochmal}</button></p>}

      <div className="oh-raster">
        <section className="oh-naechst" data-w={naechstW} data-h={naechstH} style={{ ["--i" as any]: 0 }} aria-label="Als Nächstes">
          {jetzt && erster ? (
            <>
              <span className="oh-naechst-auge">Als Nächstes · {erster.titel}</span>
              <span className="oh-naechst-marke">{/^\d{1,2}:\d{2}$/.test(jetzt.marke ?? "") ? jetzt.marke : "Jetzt"}</span>
              <b className="oh-naechst-titel">{jetzt.titel}</b>
              <span className="oh-naechst-text">{jetzt.text}</span>
              <div className="oh-naechst-knoepfe">
                <button type="button" className="oh-weiss" onClick={() => oeffnen(erster.key)}>Öffnen</button>
                {tel && <a href={tel} className="oh-glas-knopf" aria-label={`${jetzt.titel} anrufen`}>{START_TEXT.anrufen}</a>}
              </div>
            </>
          ) : (
            <>
              <span className="oh-naechst-auge">Als Nächstes</span>
              <b className="oh-naechst-titel gross">Alles erledigt. Stark.</b>
              <span className="oh-naechst-text">Heute wartet nichts mehr auf dich. Neue Arbeit erscheint hier von selbst.</span>
            </>
          )}
        </section>
        {kacheln.map((k, i) => (
          <button key={k.b.key} type="button" className={`oh-kachel ton-${k.b.ton}`} data-block={k.b.key} data-w={k.w} data-h={k.h} style={{ ["--i" as any]: i + 1 }}
                  onClick={() => oeffnen(k.b.key)} aria-label={`${k.b.titel}: ${k.b.anzahl} – öffnen`}>
            <span className="oh-kachel-kopf"><span className="oh-kachel-titel">{k.b.titel}</span><span className="oh-kachel-zahl"><Zahl n={k.b.anzahl} /></span></span>
            <span className="oh-kachel-zeilen">
              {k.b.zeilen.slice(0, k.zeilen).map((z) => (
                <span key={z.id} className="oh-kachel-zeile">
                  <i className={`on-punkt-farbe ${FARBE[z.markeTon]}`} aria-hidden="true" />
                  <span><b>{z.titel}</b><small>{z.text}</small></span>
                  {z.marke && <em className="oh-kachel-marke">{z.marke}</em>}
                </span>
              ))}
            </span>
            <span className="oh-kachel-fuss">{k.b.ton === "info" ? "Ansehen" : "Öffnen"} ›</span>
          </button>
        ))}
      </div>

      {leere.length > 0 && (
        <div className="oh-erledigt" aria-label="Erledigt">
          {leere.map((b) => <span key={b.key} className="oh-erledigt-chip"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>{b.leer}</span>)}
        </div>
      )}
      <div className="oh-fuss">
        <span>Stand {startUhr(daten.stand)} Uhr</span>
        <button type="button" className="on-leise-knopf klein" disabled={laedtNeu} onClick={() => void laden()}>{laedtNeu ? "Lädt …" : START_TEXT.aktualisieren}</button>
      </div>
    </>
  );
}

// ═══ B · DER ARBEITSPLATZ: Liste links, Akte rechts ════════════════════════════════════════════════════════
function BlockAnsicht({ daten, block, nurLesen, gemeldet, gemeldetOben, oeffnen, zurAnsicht, offenRef, fertig }: {
  daten: Antwort; block: StartBlock; nurLesen: boolean; gemeldet: { id: string; text: string } | null; gemeldetOben: string | null;
  oeffnen: (key: string | null) => void; zurAnsicht: (a: StartAnsicht) => void; offenRef: React.MutableRefObject<boolean>;
  fertig: (id: string, text: string) => Promise<void>;
}) {
  const [gewaehlt, setGewaehlt] = useState<string>(block.zeilen[0]?.id ?? "");
  const [mobilAkte, setMobilAkte] = useState(false);
  const [offen, setOffen] = useState<Offen>(null);
  const akteRef = useRef<HTMLElement>(null);
  const zeile = block.zeilen.find((z) => z.id === gewaehlt) ?? block.zeilen[0];
  // Die gewählte Zeile ist weg (Ergebnis gespeichert): die nächste in derselben Liste übernimmt — der Fluss reißt nicht ab.
  const vorige = useRef<StartZeile[]>(block.zeilen);
  useEffect(() => {
    if (!block.zeilen.some((z) => z.id === gewaehlt)) {
      const alt = vorige.current.findIndex((z) => z.id === gewaehlt);
      const naechste = block.zeilen[Math.max(0, Math.min(alt, block.zeilen.length - 1))];
      if (naechste) setGewaehlt(naechste.id);
    }
    vorige.current = block.zeilen;
  }, [block.zeilen]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { offenRef.current = offen === "aktion"; }, [offen, offenRef]);
  // Für Gespräche liegt die Mappe offen — das Lesen vor dem Gespräch ist die Arbeit.
  useEffect(() => { setOffen(zeile?.mappe && !zeile.aktion ? "mappe" : null); }, [zeile?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const waehlen = (id: string) => {
    setGewaehlt(id);
    if (istHandy()) { setMobilAkte(true); window.scrollTo({ top: 0 }); }
  };
  const tasten = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = block.zeilen.findIndex((z) => z.id === zeile?.id);
    const n = block.zeilen[Math.max(0, Math.min(block.zeilen.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (n) { setGewaehlt(n.id); document.getElementById(`ow-z-${n.id}`)?.focus(); }
  };
  const nachSpeichern = async (id: string, text: string) => {
    setOffen(null);
    // E-670: In der Anrufliste geht es nach dem Eintragen gleich mit der nächsten Zeile weiter (die eben bearbeitete rutscht nach unten).
    const hier = block.zeilen.findIndex((z) => z.id === id);
    if (hier >= 0 && block.zeilen[hier].anruf && block.zeilen.length > 1) setGewaehlt((block.zeilen[hier + 1] ?? block.zeilen[0]).id);
    await fertig(id, text);
    // Die Bestätigung steht oben in der Akte — dorthin scrollen, damit man sie sieht (am Handy und bei langer Akte).
    akteRef.current?.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" });
  };
  const andere = daten.bloecke.filter((b) => b.zeilen.length > 0);

  return (
    <div className={`ow${mobilAkte ? " akte-offen" : ""}`}>
      <div className="ow-kopf">
        <button type="button" className="ow-zurueck" onClick={() => (mobilAkte ? setMobilAkte(false) : oeffnen(null))}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          {mobilAkte ? block.titel : "Heute"}
        </button>
        <div className="ow-reiter" role="tablist" aria-label="Blöcke">
          {andere.map((b) => (
            <button key={b.key} type="button" role="tab" aria-selected={b.key === block.key} className={b.key === block.key ? "an" : ""} onClick={() => oeffnen(b.key)}>
              {b.titel}<em>{b.anzahl}</em>
            </button>
          ))}
        </div>
      </div>
      {(gemeldetOben || (zeile?.anruf && gemeldet && gemeldet.id !== zeile.id)) && <p className="ow-gut" role="status" data-fiaon="gs-gemeldet"><Haken />{gemeldetOben || gemeldet?.text}</p>}

      <div className={`ow-flaeche${mobilAkte ? " akte-offen" : ""}`}>
        <section className="ow-liste" aria-label={block.titel} onKeyDown={tasten}>
          <header className="ow-liste-kopf">
            <div><h2>{block.titel}</h2><p>{block.hinweis}</p></div>
            <span className="ow-zahl">{block.anzahl}</span>
          </header>
          <div className="ow-zeilen" role="listbox" aria-label={`${block.titel} – Einträge`}>
            {block.zeilen.map((z, i) => (
              <button key={z.id} id={`ow-z-${z.id}`} type="button" role="option" aria-selected={z.id === zeile?.id} className={`ow-zeile${z.id === zeile?.id ? " an" : ""}`}
                      style={{ ["--i" as any]: i }} onClick={() => waehlen(z.id)}>
                <i className={`on-punkt-farbe ${FARBE[z.markeTon]}`} aria-hidden="true" />
                <span className="ow-zeile-text"><b>{z.titel}</b><small>{z.text}</small></span>
                {z.marke && <span className="ow-zeile-marke">{z.marke}</span>}
              </button>
            ))}
          </div>
          {block.mehr && <Ziel ziel={block.mehr.ziel} klasse="on-text-knopf ow-mehr" zurAnsicht={zurAnsicht}>{block.mehr.text} ›</Ziel>}
        </section>

        <section className="ow-akte" ref={akteRef} aria-live="polite" aria-label="Akte">
          {zeile && <Akte key={zeile.id} z={zeile} block={block} nurLesen={nurLesen} heute={daten.heute} offen={offen} setOffen={setOffen}
                          gemeldet={gemeldet?.id === zeile.id ? gemeldet.text : null} zurAnsicht={zurAnsicht} fertig={(t) => nachSpeichern(zeile.id, t)} gesendet={(t) => fertig(zeile.id, t)} />}
        </section>
      </div>
    </div>
  );
}

function Haken() {
  return <svg className="ow-haken" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}

/**
 * Ein Ziel aus der Antwort des Servers: ein Weg im Office (Link), ein Team-PDF (neues Fenster) oder „?ansicht=…“
 * (die andere Ansicht dieser Seite). Alles andere wird nicht verlinkt.
 */
function Ziel({ ziel, klasse, neuesFenster, zurAnsicht, children }: { ziel: string; klasse: string; neuesFenster?: boolean; zurAnsicht: (a: StartAnsicht) => void; children: ReactNode }) {
  const wechsel = /^\?ansicht=([a-z]+)$/.exec(ziel);
  if (wechsel) {
    const a = startAnsichtLesen(wechsel[1]);
    return a ? <button type="button" className={klasse} onClick={() => { zurAnsicht(a); window.scrollTo?.({ top: 0 }); }}>{children}</button> : null;
  }
  const sicher = startZielSicher(ziel);
  if (!sicher) return null;
  if (START_TEAM_PDF.test(sicher) || neuesFenster) return <a href={sicher} target="_blank" rel="noreferrer" className={klasse}>{children}</a>;
  return <Link href={sicher} className={klasse}>{children}</Link>;
}

function Akte({ z, block, nurLesen, heute, offen, setOffen, gemeldet, zurAnsicht, fertig, gesendet }: {
  z: StartZeile; block: StartBlock; nurLesen: boolean; heute: string; offen: Offen; setOffen: (o: Offen) => void; gemeldet: string | null;
  zurAnsicht: (a: StartAnsicht) => void; fertig: (text: string) => Promise<void>; gesendet: (text: string) => Promise<void>;
}) {
  const tel = startTelLink(z.telefon);
  const aktion = nurLesen ? null : z.aktion;
  if (z.anruf) {
    return (
      <div className="ow-akte-innen">
        <span className="ow-auge">{block.titel}</span>
        <h2 className="ow-titel">{z.titel}</h2>
        <p className="ow-text">{z.text}</p>
        <AnrufAkte k={z.anruf} heute={heute} nurLesen={nurLesen} fertig={fertig} gesendet={gesendet} />
      </div>
    );
  }
  return (
    <div className="ow-akte-innen">
      {gemeldet && <p className="ow-gut" role="status"><Haken />{gemeldet}</p>}
      <span className="ow-auge">{block.titel}</span>
      <h2 className="ow-titel">{z.titel}</h2>
      <p className="ow-text">{z.text}</p>
      <div className="ow-chips">
        {z.marke != null && <span className="on-marke-chip"><i className={`on-punkt-farbe ${FARBE[z.markeTon]}`} aria-hidden="true" />{z.marke}</span>}
        {z.zusatz && <span className="ow-chip-leise">{z.zusatz}</span>}
      </div>
      {z.achtung && <p className="ow-achtung"><i className="on-punkt-farbe warn" aria-hidden="true" />{z.achtung}</p>}
      {z.punkte.length > 0 && (
        <ul className="ow-punkte">{z.punkte.map((p, i) => <li key={i}><i className={`on-punkt-farbe ${FARBE[p.ton]}`} aria-hidden="true" />{p.text}</li>)}</ul>
      )}
      <div className="ow-knoepfe">
        {z.knopf && <Ziel ziel={z.knopf.ziel} klasse="on-knopf" neuesFenster={z.knopf.neuesFenster} zurAnsicht={zurAnsicht}>{z.knopf.text}</Ziel>}
        {aktion && <button type="button" className={z.knopf || offen === "aktion" ? "on-leise-knopf" : "on-knopf"} aria-expanded={offen === "aktion"} onClick={() => setOffen(offen === "aktion" ? null : "aktion")}>{offen === "aktion" ? START_TEXT.schliessen : START_TEXT.ergebnis}</button>}
        {tel && <a href={tel} className="on-leise-knopf" aria-label={`${z.titel} anrufen`}>{START_TEXT.anrufen}</a>}
        {z.mappe && <button type="button" className="on-leise-knopf" aria-expanded={offen === "mappe"} onClick={() => setOffen(offen === "mappe" ? null : "mappe")}>{offen === "mappe" ? START_TEXT.mappeZu : START_TEXT.mappeAuf}</button>}
        {z.zweit && <Ziel ziel={z.zweit.ziel} klasse="on-leise-knopf" neuesFenster={z.zweit.neuesFenster} zurAnsicht={zurAnsicht}>{z.zweit.text}</Ziel>}
      </div>
      <p className="ow-tipp"><i className="on-punkt-farbe blau" aria-hidden="true" />{block.hinweis}</p>
      {offen === "aktion" && aktion?.art === "termin_ergebnis" && <TerminErgebnis terminId={aktion.terminId} name={z.titel} zu={() => setOffen(null)} fertig={fertig} />}
      {offen === "aktion" && aktion?.art === "angebot_kontakt" && <AngebotKontakt angebotId={aktion.angebotId} mitKarte={aktion.mitKarte} heute={heute} zu={() => setOffen(null)} fertig={fertig} />}
      {offen === "mappe" && z.mappe && <Mappe m={z.mappe} />}
    </div>
  );
}

/** Die Lead-Mappe: was vor dem Gespräch zu lesen ist. Nur was da ist, steht da. */
function Mappe({ m }: { m: StartMappe }) {
  return (
    <div className="ow-mappe">
      {m.hinweis && <section className="breit"><h3>Bitte beachten</h3><p>{m.hinweis}</p></section>}
      {m.erzaehlt && (
        <section className="breit">
          <h3>Aus dem Telefonat{m.eingetragenVon ? ` (${m.eingetragenVon})` : ""}{m.einschaetzung ? ` · Einschätzung: ${m.einschaetzung}` : ""}</h3>
          <p>{m.erzaehlt}</p>
        </section>
      )}
      {m.antworten.length > 0 && (
        <section>
          <h3>Aus dem Formular{m.temperatur ? ` · ${m.temperatur}` : ""}</h3>
          <dl>{m.antworten.map((a, i) => <div key={i}><dt>{a.frage}</dt><dd>{a.antwort}</dd></div>)}</dl>
          {m.wunschzeit && <p className="leise">Erreichbar: {m.wunschzeit}</p>}
        </section>
      )}
      {m.nachricht && <section><h3>Nachricht aus der Anfrage</h3><p>{m.nachricht}</p></section>}
      {(m.firma || m.check) && (
        <section>
          <h3>Geprüft</h3>
          {m.firma && <p>{m.firma}</p>}
          {m.check && <p className="leise">{m.check}</p>}
        </section>
      )}
      {(m.kurzbild || m.punkte.length > 0) && (
        <section>
          <h3>Hintergrund</h3>
          {m.kurzbild && <p>{m.kurzbild}</p>}
          {m.punkte.length > 0 && <ul>{m.punkte.map((p, i) => <li key={i}>{p}</li>)}</ul>}
        </section>
      )}
      {m.auffaellig.length > 0 && <section className="breit"><h3>Auffällig</h3><ul className="warn">{m.auffaellig.map((p, i) => <li key={i}>{p}</li>)}</ul></section>}
    </div>
  );
}

/** Fehler im Formular: an die Stelle scrollen und das Feld in den Fokus nehmen — nie eine Meldung, die man nicht sieht. */
function zeigeFehler(el: HTMLElement | null) {
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" });
  window.setTimeout(() => { const f = el.querySelector<HTMLElement>("[aria-invalid='true']") ?? el; f.focus?.({ preventScroll: true }); }, 250);
}

/** Das Ergebnis eines Gesprächs — derselbe Weg wie der Kalender (POST /agent/termine/:id/ergebnis). */
function TerminErgebnis({ terminId, name, zu, fertig }: { terminId: number; name: string; zu: () => void; fertig: (text: string) => Promise<void> }) {
  const [wahl, setWahl] = useState<"erledigt" | "verpasst" | null>(null);
  const [notiz, setNotiz] = useState("");
  const [ohneMail, setOhneMail] = useState(false);
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState("");
  const form = useRef<HTMLDivElement>(null);
  useEffect(() => { form.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }); }, []);
  const speichern = async () => {
    if (!wahl) { setFehler("Bitte zuerst wählen, wie es war."); zeigeFehler(form.current); return; }
    setSendet(true); setFehler("");
    try {
      const r = await api(`/agent/termine/${terminId}/ergebnis`, { method: "POST", body: JSON.stringify({ ergebnis: wahl, notiz: notiz.trim() || undefined, ...(wahl === "verpasst" && ohneMail ? { ohneMail: true } : {}) }) });
      if (r.ok) { window.dispatchEvent(new Event("fiaon-ergebnis")); await fertig(String(r.json?.hinweis || "Gespeichert.")); return; }
      setFehler(String(r.json?.error || "Das ließ sich nicht speichern.")); zeigeFehler(form.current);
    } catch { setFehler("Keine Verbindung zum Server — bitte noch einmal."); zeigeFehler(form.current); }
    setSendet(false);
  };
  return (
    <div className="ow-form" ref={form}>
      <h3>Wie war das Gespräch?</h3>
      <div className="on-wahl" role="group" aria-label={`Ergebnis des Gesprächs mit ${name}`}>
        <button type="button" aria-pressed={wahl === "erledigt"} onClick={() => { setWahl("erledigt"); setFehler(""); }}>{START_TEXT.stattgefunden}</button>
        <button type="button" aria-pressed={wahl === "verpasst"} onClick={() => { setWahl("verpasst"); setFehler(""); }}>{START_TEXT.nichtErreicht}</button>
      </div>
      {wahl === "verpasst" && (
        <>
          <p className="ow-form-hinweis">Der Lead bekommt von selbst eine Mail mit einem Link für eine neue Zeit – und steht wieder oben im Raum Firmen.</p>
          <label className="on-haken"><input type="checkbox" checked={ohneMail} onChange={(e) => setOhneMail(e.target.checked)} />{START_TEXT.ohneMail}</label>
        </>
      )}
      {wahl === "erledigt" && <p className="ow-form-hinweis">Danach in der Karte festhalten, wie es weitergeht – und Justin für das Angebot Bescheid sagen.</p>}
      <label className="on-feld">
        <span>Notiz (freiwillig)</span>
        <textarea className="on-eingabe" value={notiz} maxLength={2000} onChange={(e) => setNotiz(e.target.value)} placeholder={START_TEXT.notiz} />
      </label>
      {fehler && <p className="oh-fehler" role="alert">{fehler}</p>}
      <div className="ow-form-reihe">
        <button type="button" className="on-knopf" disabled={sendet || !wahl} onClick={() => void speichern()}>{sendet ? START_TEXT.speichert : START_TEXT.speichern}</button>
        <button type="button" className="on-leise-knopf" disabled={sendet} onClick={zu}>{START_TEXT.abbrechen}</button>
      </div>
    </div>
  );
}

/** Das Ergebnis eines Anrufs zu einem offenen Angebot — derselbe Weg wie die Seite „Offene Angebote“ (E-554). */
function AngebotKontakt({ angebotId, mitKarte, heute, zu, fertig }: { angebotId: number; mitKarte: boolean; heute: string; zu: () => void; fertig: (text: string) => Promise<void> }) {
  const [ergebnis, setErgebnis] = useState<KontaktErgebnis | null>(null);
  const [notiz, setNotiz] = useState("");
  const [tag, setTag] = useState("");
  const [zeit, setZeit] = useState("");
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState<{ text: string; feld: string | null } | null>(null);
  const form = useRef<HTMLDivElement>(null);
  const tage = useMemo(() => rueckrufTage(heute, 12), [heute]);
  useEffect(() => { form.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }); }, []);
  const speichern = async () => {
    if (!ergebnis) { setFehler({ text: "Bitte zuerst ein Ergebnis wählen.", feld: null }); zeigeFehler(form.current); return; }
    setSendet(true); setFehler(null);
    try {
      const r = await api(`/agent/global/angebote/${angebotId}/kontakt`, { method: "POST", body: JSON.stringify({ ergebnis, notiz, ...(ergebnis === "rueckruf" ? { tag, zeit } : {}) }) });
      if (r.ok) { await fertig(String(r.json?.meldung || "Gespeichert.")); return; }
      setFehler({ text: String(r.json?.error || "Das ließ sich nicht speichern."), feld: typeof r.json?.feld === "string" ? r.json.feld : null }); zeigeFehler(form.current);
    } catch { setFehler({ text: "Keine Verbindung zum Server — bitte noch einmal.", feld: null }); zeigeFehler(form.current); }
    setSendet(false);
  };
  return (
    <div className="ow-form" ref={form}>
      <h3>Was kam beim Anruf heraus?</h3>
      <div className="on-wahl" role="group" aria-label="Ergebnis">
        {KONTAKT_ERGEBNISSE.map((e) => (
          <button key={e} type="button" aria-pressed={ergebnis === e} onClick={() => { setErgebnis(e); setFehler(null); }}>{KONTAKT_TEXT[e]}</button>
        ))}
      </div>
      {ergebnis === "rueckruf" && (
        <div className="ow-form-reihe">
          <label className="on-feld" style={{ flex: 1 }}>
            <span>Tag für den Rückruf</span>
            <select className="on-eingabe" value={tag} onChange={(e) => setTag(e.target.value)} aria-invalid={fehler?.feld === "rueckruf"}>
              <option value="">Tag wählen …</option>
              {tage.map((t) => <option key={t} value={t}>{tagKurz(t)}</option>)}
            </select>
          </label>
          <label className="on-feld" style={{ flex: 1 }}>
            <span>Uhrzeit (freiwillig)</span>
            <select className="on-eingabe" value={zeit} onChange={(e) => setZeit(e.target.value)}>
              <option value="">ohne Uhrzeit</option>
              {RUECKRUF_ZEITEN.map((t) => <option key={t} value={t}>{t} Uhr</option>)}
            </select>
          </label>
        </div>
      )}
      <label className="on-feld">
        <span>Notiz{ergebnis === "sonstiges" ? " (Pflicht)" : " (freiwillig)"}</span>
        <textarea className="on-eingabe" value={notiz} maxLength={1000} onChange={(e) => setNotiz(e.target.value)} aria-invalid={fehler?.feld === "notiz"}
                  placeholder={ergebnis === "sonstiges" ? "Was war?" : "Kurze Notiz – was wurde gesagt?"} />
      </label>
      {mitKarte && (ergebnis === "erreicht" || ergebnis === "rueckruf") && <p className="ow-form-hinweis">Geht auch an die Karte im Raum Firmen. Ist sie ein Business-Lead, braucht es zwei, drei Sätze (mindestens 40 Zeichen).</p>}
      {!mitKarte && ergebnis === "rueckruf" && <p className="ow-form-hinweis">Die Erinnerung kommt als Aufgabe – am Tag des Rückrufs.</p>}
      {fehler && <p className="oh-fehler" role="alert">{fehler.text}</p>}
      <div className="ow-form-reihe">
        <button type="button" className="on-knopf" disabled={sendet || !ergebnis} onClick={() => void speichern()}>{sendet ? START_TEXT.speichert : START_TEXT.speichern}</button>
        <button type="button" className="on-leise-knopf" disabled={sendet} onClick={zu}>{START_TEXT.abbrechen}</button>
      </div>
    </div>
  );
}
