// ═══════════════════════════════════════════════════════════════════════════
// /agent/start — DIE GLOBAL-STARTANSICHT (E-561, 09.12.2026)
//
// Justin, 09.12.2026: „Aktuell ist jedes Mitarbeiter-Dashboard super unübersichtlich und eigentlich noch komplett auf
// den Privatkunden gebaut – baue das um, sodass jeder arbeiten kann, 100 % das, was er braucht“ — und für das Back Office
// sei „alles viel zu kompliziert“.
//
// EINE Liste für heute, in der Reihenfolge des Tages. Jede Zeile sagt, WER und WARUM, und hat EINEN nächsten Klick:
// die Karte im Raum Firmen, die Akte, den Reiter „Gründung bestellen“, das PDF — oder das Ergebnis gleich hier
// (Gespräch: stattgefunden / nicht erreicht; Angebot: erreicht / nicht erreicht / Rückruf / sonstiges).
//
// Drei Ansichten (Vertrieb, Gespräche, Back Office) — welche jemand bekommt, hängt an den Chefbüro-Einstellungen, nie an
// einem Namen im Code. Was die Seite zeigt, rechnet der Server (GET /api/fiaon/agent/global/start): Die Sätze stehen an
// einer Stelle (shared/fiaon-global-start.ts), diese Datei zeichnet nur.
//
// Geschrieben wird hier nichts Neues — jedes Ergebnis nimmt den Weg, den es schon gibt:
//   POST /agent/termine/:id/ergebnis          (wie der Kalender)
//   POST /agent/global/angebote/:id/kontakt   (wie „Offene Angebote“)
// Die alte Startseite bleibt: Schalter oben rechts (und unten in der Leiste), die Wahl hängt am Konto.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { api } from "./shared";
import { useOffice } from "./OfficeShell";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGANG_GLOBAL_START } from "./rundgang-global-start";
import { RUECKRUF_ZEITEN, rueckrufTage } from "@shared/fiaon-lead-takt";
import { KONTAKT_ERGEBNISSE, KONTAKT_TEXT, type KontaktErgebnis } from "@shared/fiaon-global-backoffice";
import {
  START_TEXT, START_ANSICHT_NAME, START_TEAM_PDF, startTelLink, startUhr, startAnsichtLesen, startZielSicher,
  type StartAnsicht, type StartBlock, type StartZeile, type StartMappe,
} from "@shared/fiaon-global-start";
import "@/styles/office-pipeline.css";
import "@/styles/office-rundgang.css";
import "@/styles/office-global.css";
import "@/styles/office-global-start.css";

interface Antwort {
  stand: string; heute: string; ansichten: string[]; vorgabe: string | null; ansicht: string; alt: boolean; nurLesen: boolean;
  satz: string; bloecke: StartBlock[]; luecken: string[];
}
type Zustand = "laedt" | "ok" | "fehler";
type Offen = { id: string; art: "mappe" | "aktion" } | null;

/** „Mo., 14.12.“ aus JJJJ-MM-TT — ohne die Zeitzone des Geräts. */
function tagKurz(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return `${["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."][d.getUTCDay()]}, ${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
}
/** „Mittwoch, 9. Dezember“ für die Pille — Berliner Tag. */
function tagLang(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}

/** Der Schalter „Neue Ansicht / Alte Ansicht“ — in der neuen Startansicht oben rechts. */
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
      <div className="gs-schalter" role="group" aria-label={START_TEXT.schalterTitel} data-fiaon="gs-schalter">
        <button type="button" aria-pressed={start.stand === "global"} disabled={laeuft} onClick={() => void waehlen(false)}>{START_TEXT.schalterNeu}</button>
        <button type="button" aria-pressed={start.stand === "alt"} disabled={laeuft} onClick={() => void waehlen(true)}>{START_TEXT.schalterAlt}</button>
      </div>
      {fehler && <p className="gs-schalter-fehler" role="alert">{START_TEXT.wechselFehler}</p>}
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

export function GlobalStart() {
  const { dunkel, titel, start } = useOffice();
  useEffect(() => { dunkel(true); titel("Dashboard"); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [wunsch, setWunsch] = useState<StartAnsicht | null>(null);   // null = die eigene Ansicht
  const [zustand, setZustand] = useState<Zustand>("laedt");
  const [fehlerText, setFehlerText] = useState("");
  const [daten, setDaten] = useState<Antwort | null>(null);
  const [laedtNeu, setLaedtNeu] = useState(false);
  const [offen, setOffen] = useState<Offen>(null);
  const [gemeldet, setGemeldet] = useState<{ id: string; text: string } | null>(null);
  const geladenAm = useRef(0);
  const meldenRef = useRef(start.melden);
  meldenRef.current = start.melden;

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
  // Frisch halten, ohne zu stören: alle zwei Minuten und beim Zurückkommen ins Fenster — aber nie, während etwas offen ist.
  const offenRef = useRef<Offen>(null); offenRef.current = offen;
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
  // Die Nummern zählen nur Blöcke mit Arbeit — „info“ ist zum Lesen.
  let nr = 0;

  // Nach dem Speichern rutscht eine Zeile oft in einen anderen Block oder verschwindet (das Ergebnis ist eingetragen).
  // Die Rückmeldung bleibt trotzdem stehen: an der Zeile, wenn es sie noch gibt — sonst einmal über der Liste.
  const gemeldetOben = gemeldet && daten && !daten.bloecke.some((b) => b.zeilen.some((z) => z.id === gemeldet.id)) ? gemeldet.text : null;

  const aufzu = (id: string, art: "mappe" | "aktion") => { setOffen(offen?.id === id && offen.art === art ? null : { id, art }); setGemeldet(null); };
  const nachSpeichern = async (id: string, text: string) => { setOffen(null); setGemeldet({ id, text }); await laden(true); };

  return (
    <div className="gl gs" data-fiaon="global-start" data-ansicht={ansicht}>
      <header className="gl-kopf gs-kopf">
        <div className="gs-kopf-zeile">
          <span className="pi-pille">{START_TEXT.pille}{daten?.heute ? ` · ${tagLang(daten.heute)}` : ""}</span>
          <AnsichtSchalter />
        </div>
        <h1 className={(daten?.satz.length ?? 0) > 70 ? "lang" : undefined} data-fiaon="gs-satz">
          {zustand === "ok" && daten ? <SatzMitVerlauf satz={daten.satz} /> : zustand === "laedt" ? "Deine Liste wird geladen …" : START_TEXT.ladeFehler}
        </h1>
        {ansichten.length > 1 && (
          <div className="gs-rollen" role="group" aria-label="Ansicht wählen" data-fiaon="gs-rollen">
            <span>{START_TEXT.ansichtFuer}</span>
            {ansichten.map((a) => (
              <button key={a} type="button" className="gl-chip" aria-pressed={ansicht === a} onClick={() => { setOffen(null); setGemeldet(null); setWunsch(a === start.vorgabe ? null : a); }}>
                {START_ANSICHT_NAME[a]}{a === start.vorgabe ? " · meine" : ""}
              </button>
            ))}
          </div>
        )}
      </header>

      {nurLesen && <p className="gs-luecke" role="status">{START_TEXT.ansichtNurLesen}</p>}

      {zustand === "laedt" && (
        <div className="gl-glas gs-tafel" aria-busy="true" aria-label="Deine Liste wird geladen">
          {[0, 1, 2].map((i) => <div key={i} className="gl-skelett" />)}
        </div>
      )}
      {zustand === "fehler" && (
        <div className="gl-glas gl-still" role="alert">
          <b>{START_TEXT.ladeFehler}</b>
          <p>{fehlerText ? `${fehlerText} ` : ""}{START_TEXT.ladeFehlerUnter}</p>
          <button type="button" className="pi-knopf" disabled={laedtNeu} onClick={() => void laden()}>{laedtNeu ? "Lädt …" : START_TEXT.nochmal}</button>
        </div>
      )}

      {zustand === "ok" && daten && (
        <>
          {daten.luecken.length > 0 && <p className="gs-luecke" role="status">{START_TEXT.luecke} {daten.luecken.join(", ")}. <button type="button" className="gs-mehr" onClick={() => void laden()}>{START_TEXT.nochmal}</button></p>}
          {gemeldetOben && <p className="gs-gut" role="status" data-fiaon="gs-gemeldet">{gemeldetOben}</p>}
          <div className="gl-glas gs-tafel">
            {daten.bloecke.map((b) => {
              const leer = b.zeilen.length === 0;
              if (leer && !b.leer) return null;
              const nummer = !leer && b.ton !== "info" ? ++nr : null;
              return (
                <section key={b.key} className={`gs-block ton-${b.ton}${leer ? " leer" : ""}`} data-block={b.key} aria-label={b.titel}>
                  <div className="gs-block-kopf">
                    <span className="gs-nr" aria-hidden="true">{leer ? "✓" : nummer ?? "i"}</span>
                    <div>
                      <h2>{b.titel}</h2>
                      <p>{leer ? b.leer : b.hinweis}</p>
                    </div>
                    {!leer && <span className="gs-zahl" aria-label={`${b.anzahl} insgesamt`}>{b.anzahl}</span>}
                  </div>
                  {!leer && (
                    <ul className="gs-liste">
                      {b.zeilen.map((z) => (
                        <Zeile key={z.id} z={z} offen={offen?.id === z.id ? offen.art : null} nurLesen={nurLesen} heute={daten.heute}
                               gemeldet={gemeldet?.id === z.id ? gemeldet.text : null}
                               aufzu={aufzu} fertig={nachSpeichern} zurAnsicht={(a) => setWunsch(a === start.vorgabe ? null : a)} />
                      ))}
                    </ul>
                  )}
                  {b.mehr && <Ziel ziel={b.mehr.ziel} klasse="gs-mehr" zurAnsicht={(a) => setWunsch(a === start.vorgabe ? null : a)}>{b.mehr.text} →</Ziel>}
                </section>
              );
            })}
          </div>
          <div className="gs-fuss">
            <span>Stand {startUhr(daten.stand)} Uhr</span>
            <button type="button" className="pi-knopf still klein" disabled={laedtNeu} onClick={() => void laden()}>{laedtNeu ? "Lädt …" : START_TEXT.aktualisieren}</button>
          </div>
        </>
      )}

      <Rundgang key={rundgang.raum} raum={rundgang.raum} titel={rundgang.titel} schritte={rundgang.schritte} />
    </div>
  );
}

/** Der Satz oben: „Heute:“ ruhig, der Rest im Verlauf. */
function SatzMitVerlauf({ satz }: { satz: string }) {
  const m = /^(Heute(?: sind| ist)?:?)\s+(.*)$/.exec(satz);
  if (!m) return <span className="pi-verlauf">{satz}</span>;
  return <>{m[1]} <span className="pi-verlauf">{m[2]}</span></>;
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

function Zeile({ z, offen, nurLesen, heute, gemeldet, aufzu, fertig, zurAnsicht }: {
  z: StartZeile; offen: "mappe" | "aktion" | null; nurLesen: boolean; heute: string; gemeldet: string | null;
  aufzu: (id: string, art: "mappe" | "aktion") => void; fertig: (id: string, text: string) => Promise<void>; zurAnsicht: (a: StartAnsicht) => void;
}) {
  const tel = startTelLink(z.telefon);
  const aktion = nurLesen ? null : z.aktion;
  return (
    <li className="gs-zeile">
      {z.marke != null && <span className={`gs-marke ton-${z.markeTon}`}>{z.marke}</span>}
      <div className="gs-wer" style={z.marke == null ? { gridColumn: "1 / span 2" } : undefined}>
        <b>{z.titel}</b>
        <span>{z.text}</span>
        {z.zusatz && <small>{z.zusatz}</small>}
        {z.achtung && <small className="gs-achtung">{z.achtung}</small>}
        {z.punkte.length > 0 && (
          <ul className="gs-punkte">{z.punkte.map((p, i) => <li key={i} className={`ton-${p.ton}`}><i aria-hidden="true" />{p.text}</li>)}</ul>
        )}
      </div>
      <div className="gs-tun">
        {tel && <a href={tel} className="pi-knopf still klein" aria-label={`${z.titel} anrufen`}>{START_TEXT.anrufen}</a>}
        {z.mappe && <button type="button" className="pi-knopf still klein" aria-expanded={offen === "mappe"} onClick={() => aufzu(z.id, "mappe")}>{offen === "mappe" ? START_TEXT.mappeZu : START_TEXT.mappeAuf}</button>}
        {z.zweit && <Ziel ziel={z.zweit.ziel} klasse="pi-knopf still klein" neuesFenster={z.zweit.neuesFenster} zurAnsicht={zurAnsicht}>{z.zweit.text}</Ziel>}
        {aktion && <button type="button" className={`pi-knopf klein${offen === "aktion" || z.knopf ? " still" : ""}`} aria-expanded={offen === "aktion"} onClick={() => aufzu(z.id, "aktion")}>{offen === "aktion" ? START_TEXT.schliessen : START_TEXT.ergebnis}</button>}
        {z.knopf && <Ziel ziel={z.knopf.ziel} klasse="pi-knopf klein" neuesFenster={z.knopf.neuesFenster} zurAnsicht={zurAnsicht}>{z.knopf.text}</Ziel>}
      </div>
      {gemeldet && <p className="gs-gut gs-auf" role="status">{gemeldet}</p>}
      {offen === "mappe" && z.mappe && <Mappe m={z.mappe} />}
      {offen === "aktion" && aktion?.art === "termin_ergebnis" && <TerminErgebnis terminId={aktion.terminId} name={z.titel} zu={() => aufzu(z.id, "aktion")} fertig={(t) => fertig(z.id, t)} />}
      {offen === "aktion" && aktion?.art === "angebot_kontakt" && <AngebotKontakt angebotId={aktion.angebotId} mitKarte={aktion.mitKarte} heute={heute} zu={() => aufzu(z.id, "aktion")} fertig={(t) => fertig(z.id, t)} />}
    </li>
  );
}

/** Die Lead-Mappe: was vor dem Gespräch zu lesen ist. Nur was da ist, steht da. */
function Mappe({ m }: { m: StartMappe }) {
  return (
    <div className="gs-auf gs-mappe">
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

/** Das Ergebnis eines Gesprächs — derselbe Weg wie der Kalender (POST /agent/termine/:id/ergebnis). */
function TerminErgebnis({ terminId, name, zu, fertig }: { terminId: number; name: string; zu: () => void; fertig: (text: string) => Promise<void> }) {
  const [wahl, setWahl] = useState<"erledigt" | "verpasst" | null>(null);
  const [notiz, setNotiz] = useState("");
  const [ohneMail, setOhneMail] = useState(false);
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState("");
  const speichern = async () => {
    if (!wahl) { setFehler("Bitte zuerst wählen, wie es war."); return; }
    setSendet(true); setFehler("");
    try {
      const r = await api(`/agent/termine/${terminId}/ergebnis`, { method: "POST", body: JSON.stringify({ ergebnis: wahl, notiz: notiz.trim() || undefined, ...(wahl === "verpasst" && ohneMail ? { ohneMail: true } : {}) }) });
      if (r.ok) { window.dispatchEvent(new Event("fiaon-ergebnis")); await fertig(String(r.json?.hinweis || "Gespeichert.")); return; }
      setFehler(String(r.json?.error || "Das ließ sich nicht speichern."));
    } catch { setFehler("Keine Verbindung zum Server — bitte noch einmal."); }
    setSendet(false);
  };
  return (
    <div className="gs-auf gs-form">
      <div className="gs-wahl" role="group" aria-label={`Ergebnis des Gesprächs mit ${name}`}>
        <button type="button" className="gl-chip" aria-pressed={wahl === "erledigt"} onClick={() => { setWahl("erledigt"); setFehler(""); }}>{START_TEXT.stattgefunden}</button>
        <button type="button" className="gl-chip" aria-pressed={wahl === "verpasst"} onClick={() => { setWahl("verpasst"); setFehler(""); }}>{START_TEXT.nichtErreicht}</button>
      </div>
      {wahl === "verpasst" && (
        <>
          <p className="gs-hinweis">Der Lead bekommt von selbst eine Mail mit einem Link für eine neue Zeit – und steht wieder oben im Raum Firmen.</p>
          <label className="gs-haken"><input type="checkbox" checked={ohneMail} onChange={(e) => setOhneMail(e.target.checked)} />{START_TEXT.ohneMail}</label>
        </>
      )}
      {wahl === "erledigt" && <p className="gs-hinweis">Danach in der Karte festhalten, wie es weitergeht – und Justin für das Angebot Bescheid sagen.</p>}
      <label>
        <span className="gl-nur-leser">Notiz</span>
        <textarea value={notiz} maxLength={2000} onChange={(e) => setNotiz(e.target.value)} placeholder={START_TEXT.notiz} />
      </label>
      {fehler && <p className="gs-fehler" role="alert">{fehler}</p>}
      <div className="gs-reihe">
        <button type="button" className="pi-knopf klein" disabled={sendet || !wahl} onClick={() => void speichern()}>{sendet ? START_TEXT.speichert : START_TEXT.speichern}</button>
        <button type="button" className="pi-knopf still klein" disabled={sendet} onClick={zu}>{START_TEXT.abbrechen}</button>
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
  const tage = useMemo(() => rueckrufTage(heute, 12), [heute]);
  const speichern = async () => {
    if (!ergebnis) { setFehler({ text: "Bitte zuerst ein Ergebnis wählen.", feld: null }); return; }
    setSendet(true); setFehler(null);
    try {
      const r = await api(`/agent/global/angebote/${angebotId}/kontakt`, { method: "POST", body: JSON.stringify({ ergebnis, notiz, ...(ergebnis === "rueckruf" ? { tag, zeit } : {}) }) });
      if (r.ok) { await fertig(String(r.json?.meldung || "Gespeichert.")); return; }
      setFehler({ text: String(r.json?.error || "Das ließ sich nicht speichern."), feld: typeof r.json?.feld === "string" ? r.json.feld : null });
    } catch { setFehler({ text: "Keine Verbindung zum Server — bitte noch einmal.", feld: null }); }
    setSendet(false);
  };
  return (
    <div className="gs-auf gs-form">
      <div className="gs-wahl" role="group" aria-label="Ergebnis">
        {KONTAKT_ERGEBNISSE.map((e) => (
          <button key={e} type="button" className="gl-chip" aria-pressed={ergebnis === e} onClick={() => { setErgebnis(e); setFehler(null); }}>{KONTAKT_TEXT[e]}</button>
        ))}
      </div>
      {ergebnis === "rueckruf" && (
        <div className="gs-reihe">
          <label>
            <span className="gl-nur-leser">Tag für den Rückruf</span>
            <select value={tag} onChange={(e) => setTag(e.target.value)} aria-invalid={fehler?.feld === "rueckruf"}>
              <option value="">Tag wählen …</option>
              {tage.map((t) => <option key={t} value={t}>{tagKurz(t)}</option>)}
            </select>
          </label>
          <label>
            <span className="gl-nur-leser">Uhrzeit für den Rückruf</span>
            <select value={zeit} onChange={(e) => setZeit(e.target.value)}>
              <option value="">ohne Uhrzeit</option>
              {RUECKRUF_ZEITEN.map((t) => <option key={t} value={t}>{t} Uhr</option>)}
            </select>
          </label>
        </div>
      )}
      <label>
        <span className="gl-nur-leser">Notiz</span>
        <textarea value={notiz} maxLength={1000} onChange={(e) => setNotiz(e.target.value)} aria-invalid={fehler?.feld === "notiz"}
                  placeholder={ergebnis === "sonstiges" ? "Was war? (Pflicht)" : "Kurze Notiz – was wurde gesagt?"} />
      </label>
      {mitKarte && (ergebnis === "erreicht" || ergebnis === "rueckruf") && <p className="gs-hinweis">Geht auch an die Karte im Raum Firmen. Ist sie ein Business-Lead, braucht es zwei, drei Sätze (mindestens 40 Zeichen).</p>}
      {!mitKarte && ergebnis === "rueckruf" && <p className="gs-hinweis">Die Erinnerung kommt als Aufgabe – am Tag des Rückrufs.</p>}
      {fehler && <p className="gs-fehler" role="alert">{fehler.text}</p>}
      <div className="gs-reihe">
        <button type="button" className="pi-knopf klein" disabled={sendet || !ergebnis} onClick={() => void speichern()}>{sendet ? START_TEXT.speichert : START_TEXT.speichern}</button>
        <button type="button" className="pi-knopf still klein" disabled={sendet} onClick={zu}>{START_TEXT.abbrechen}</button>
      </div>
    </div>
  );
}
