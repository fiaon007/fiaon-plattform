// ═══════════════════════════════════════════════════════════════════════════
// FIAON Academy — Abschlussprüfung (23.08.2026, Plan §11 Nachtrag)
// Schummelsicher: Fragen kommen ohne Lösungen vom Server, jede Antwort wird mit
// Zeitstempel gemeldet, Tab-/Fensterwechsel werden gezählt, Auswertung im Server.
// E-567 (09.12.2026): neuer Office-Stil. Nach „Prüfung starten“ und nach jeder Antwort steht die Karte oben im Bild
// (am Handy lief die 45-Sekunden-Uhr schon, während die Frage oberhalb des Bildes stand). Netzfehler hängen den Knopf
// nicht mehr auf. Fehlt die Urkunde nach dem Bestehen noch, lädt die Seite sie von selbst nach.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Award, Clock, Download, Check, ShieldCheck } from "lucide-react";
import { api } from "../shared";
import { useMeldung } from "../office-neu/bausteine";
import { obenInsBild } from "./raum";
import type { PruefungsLage, Zertifikat } from "./fortschritt";

interface Frage { id: string; frage: string; antworten: string[] }
interface Sitzung { sitzung: number; fragen: Frage[]; beantwortet: string[]; gestartetAm: string; regeln: PruefungsLage["regeln"] }
interface Ergebnis { punkte: number; gesamt: number; prozent: number; bestanden: boolean; tabwechsel: number; jeKapitel: Record<string, { richtig: number; gesamt: number }>; zertifikat: Zertifikat | null }

const KAPITEL_NAMEN: Record<string, string> = { fiaon: "Was FIAON ist", plattform: "Plattform", ablauf: "Ablauf", gespraech: "Gespräch", recht: "Rechtswissen", schufa: "SCHUFA", oesterreich: "Österreich", schweiz: "Schweiz", werkzeuge: "Werkzeuge", situationen: "Situationen" };
const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
const datum = (iso: string) => new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const BUCHSTABEN = "ABCDEFGH";

export function Pruefung({ lage, zertifikat, onNeu, onLauf }: { lage: PruefungsLage; zertifikat: Zertifikat | null; onNeu: () => void | Promise<unknown>; onLauf?: (laeuft: boolean) => void }) {
  const melden = useMeldung();
  const [sitzung, setSitzung] = useState<Sitzung | null>(null);
  const [index, setIndex] = useState(0);
  const [wahl, setWahl] = useState<number | null>(null);
  const [restFrage, setRestFrage] = useState(0);
  const [restGesamt, setRestGesamt] = useState(0);
  const [tabwechsel, setTabwechsel] = useState(0);
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const frageStart = useRef(Date.now());
  const abschlussLaeuft = useRef(false);
  // Läuft die Zeit ab, meldet die Seite von selbst. Ist dann das Netz weg, wartet sie 5 Sekunden bis zum nächsten Versuch
  // und meldet die Störung nur EINMAL — sonst kämen jede Sekunde ein Aufruf und eine Meldung über den Knöpfen.
  const naechsterVersuch = useRef(0);
  const [stoerung, setStoerung] = useState(false);
  const stoerungRef = useRef(false);
  const stoerungAn = (text: string) => {
    naechsterVersuch.current = Date.now() + 5000;
    if (!stoerungRef.current) melden(text, "fehler");
    stoerungRef.current = true; setStoerung(true); setFehler(null);
  };
  const stoerungAus = () => { naechsterVersuch.current = 0; stoerungRef.current = false; setStoerung(false); };
  const weiterKnopf = useRef<HTMLButtonElement>(null);
  /** Der Knopf war beim Senden gesperrt — nach einem Fehler kehrt der Fokus auf ihn zurück. */
  const fokusKnopf = () => window.setTimeout(() => { const a = document.activeElement; if (!a || a === document.body) weiterKnopf.current?.focus({ preventScroll: true }); }, 0);
  const rahmenRef = useRef<HTMLDivElement>(null);
  const fokusRef = useRef<HTMLElement | null>(null);

  // Die Seite blendet während der laufenden Prüfung die Reiter aus (keine Ablenkung, kein Wegklicken aus Versehen).
  useEffect(() => { onLauf?.(!!sitzung && !ergebnis); }, [sitzung, ergebnis]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tab-/Fensterwechsel zählen (visibilitychange) – wird mit jeder Antwort gemeldet
  useEffect(() => {
    if (!sitzung || ergebnis) return;
    const auf = () => { if (document.hidden) setTabwechsel((t) => t + 1); };
    document.addEventListener("visibilitychange", auf); window.addEventListener("blur", auf);
    return () => { document.removeEventListener("visibilitychange", auf); window.removeEventListener("blur", auf); };
  }, [sitzung, ergebnis]);

  // Uhren
  useEffect(() => {
    if (!sitzung || ergebnis) return;
    const tick = () => {
      const gesamt = sitzung.regeln.sekundenGesamt - Math.floor((Date.now() - new Date(sitzung.gestartetAm).getTime()) / 1000);
      setRestGesamt(gesamt);
      setRestFrage(sitzung.regeln.sekundenJeFrage - Math.floor((Date.now() - frageStart.current) / 1000));
      if (gesamt <= 0 && Date.now() >= naechsterVersuch.current) abschliessen(true);
    };
    tick(); const i = setInterval(tick, 500); return () => clearInterval(i);
  }, [sitzung, index, ergebnis]); // eslint-disable-line react-hooks/exhaustive-deps

  // Zeit je Frage abgelaufen → als unbeantwortet melden und weiter
  useEffect(() => { if (sitzung && !ergebnis && restFrage < 0 && !sendet && Date.now() >= naechsterVersuch.current) antworten(null); }, [restFrage]); // eslint-disable-line react-hooks/exhaustive-deps

  // Neue Frage, Start oder Ergebnis: die Karte oben ins Bild holen und die Frage (das Ergebnis) fokussieren.
  useEffect(() => {
    if (!sitzung && !ergebnis) return;
    obenInsBild(rahmenRef.current);
    fokusRef.current?.focus({ preventScroll: true });
  }, [sitzung?.sitzung, index, !!ergebnis]); // eslint-disable-line react-hooks/exhaustive-deps

  // Bestanden, aber die Urkunde fehlt noch: von selbst nachladen (statt „lade die Seite neu“) — achtmal, alle 4 Sekunden.
  // Kommt sie dann noch nicht, sagt die Karte das ehrlich und bietet „Nochmal nachsehen“ an (statt ewig „kommt gleich“).
  const urkunde = ergebnis?.zertifikat ?? zertifikat;
  const [nachgeladen, setNachgeladen] = useState(0);
  const [siehtNach, setSiehtNach] = useState(false);
  const [zuletztGesehen, setZuletztGesehen] = useState<string | null>(null);
  useEffect(() => {
    if (!ergebnis?.bestanden || urkunde) return;
    let n = 0;
    const t = setInterval(() => { n++; setNachgeladen(n); onNeu(); if (n >= 8) clearInterval(t); }, 4000);
    return () => clearInterval(t);
  }, [ergebnis?.bestanden, !!urkunde]); // eslint-disable-line react-hooks/exhaustive-deps
  const nachsehen = async () => {
    if (siehtNach) return;
    setSiehtNach(true);
    try { await onNeu(); } finally {
      setSiehtNach(false);
      setZuletztGesehen(new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }));
    }
  };

  const starten = async () => {
    setFehler(null); setSendet(true);
    let r: any;
    try { r = await api("/agent/academy/pruefung/start", { method: "POST", body: JSON.stringify({}) }); }
    catch { setSendet(false); const t = "Keine Verbindung zum Server – die Prüfung ist nicht gestartet. Bitte noch einmal."; setFehler(t); melden(t, "fehler"); return; }
    setSendet(false);
    if (!r.ok) { setFehler(r.json?.error || "Die Prüfung konnte nicht gestartet werden."); return; }
    const s: Sitzung = r.json;
    const erste = s.fragen.findIndex((f) => !s.beantwortet.includes(f.id));
    setSitzung(s); setIndex(Math.max(0, erste)); setWahl(null); setTabwechsel(0); frageStart.current = Date.now();
  };

  const antworten = async (antwort: number | null) => {
    if (!sitzung || sendet) return;
    const f = sitzung.fragen[index]; if (!f) return;
    const vonSelbst = antwort === null;                       // die Zeit der Frage ist um
    // Die letzte Antwort ist schon gespeichert, nur die Auswertung fehlt noch (Netz weg): nicht noch einmal antworten.
    if (sitzung.beantwortet.includes(f.id)) { await abschliessen(vonSelbst); return; }
    setSendet(true); setFehler(null);
    let r: any;
    try { r = await api("/agent/academy/pruefung/antwort", { method: "POST", body: JSON.stringify({ sitzung: sitzung.sitzung, frageId: f.id, antwort, tabwechsel }) }); }
    catch { setSendet(false); if (vonSelbst) { stoerungAn("Keine Verbindung zum Server. Wir versuchen es von selbst weiter."); return; }
      const t = "Keine Verbindung zum Server – deine Antwort ist noch nicht gespeichert. Bitte noch einmal."; setFehler(t); melden(t, "fehler"); fokusKnopf(); return; }
    setSendet(false);
    if (!r.ok) { if (r.json?.abgelaufen) { await abschliessen(vonSelbst); return; }
      if (vonSelbst) { stoerungAn("Die Antwort ließ sich nicht speichern. Wir versuchen es von selbst weiter."); return; }
      setFehler(r.json?.error || "Antwort nicht gespeichert."); fokusKnopf(); return; }
    stoerungAus();
    const naechste = sitzung.fragen.findIndex((x, i) => i > index && !sitzung.beantwortet.includes(x.id));
    sitzung.beantwortet.push(f.id);
    if (naechste === -1) { await abschliessen(vonSelbst); return; }
    setIndex(naechste); setWahl(null); frageStart.current = Date.now();
  };

  const abschliessen = async (vonSelbst = false) => {
    if (!sitzung || abschlussLaeuft.current) return;
    abschlussLaeuft.current = true; setSendet(true);
    let r: any;
    try { r = await api("/agent/academy/pruefung/abschluss", { method: "POST", body: JSON.stringify({ sitzung: sitzung.sitzung, tabwechsel }) }); }
    catch { setSendet(false); abschlussLaeuft.current = false; if (vonSelbst) { stoerungAn("Keine Verbindung zum Server. Wir versuchen es von selbst weiter."); return; }
      const t = "Keine Verbindung zum Server – die Prüfung ist noch nicht ausgewertet. Bitte noch einmal."; setFehler(t); melden(t, "fehler"); naechsterVersuch.current = Date.now() + 5000; fokusKnopf(); return; }
    setSendet(false); abschlussLaeuft.current = false;
    if (!r.ok) {
      naechsterVersuch.current = Date.now() + 5000;
      if (vonSelbst) { stoerungAn("Die Prüfung ließ sich nicht auswerten. Wir versuchen es von selbst weiter."); return; }
      setFehler(r.json?.error || "Die Prüfung konnte nicht ausgewertet werden."); fokusKnopf(); return;
    }
    stoerungAus();
    setErgebnis(r.json); onNeu();
    melden(r.json?.bestanden ? "Prüfung bestanden – herzlichen Glückwunsch!" : "Prüfung ausgewertet – dein Ergebnis steht in der Karte.");
  };

  // ── Ergebnis ──
  if (ergebnis) return (
    <div className={`r-academy-pr-ergebnis${ergebnis.bestanden ? " gut" : ""}`} ref={rahmenRef}>
      <div className="r-academy-pr-ergebnis-kopf">
        <span className="on-marke-chip"><i className={`on-punkt-farbe ${ergebnis.bestanden ? "gruen" : "rot"}`} aria-hidden="true" />{ergebnis.bestanden ? "Bestanden" : "Nicht bestanden"}</span>
        <b className="r-academy-pr-prozent" ref={(el) => { fokusRef.current = el; }} tabIndex={-1}>{ergebnis.prozent} %</b>
        <p>{ergebnis.punkte} von {ergebnis.gesamt} Fragen richtig · bestanden ab {Math.round(lage.regeln.schwelle * 100)}{"\u00a0"}%</p>
      </div>
      <div className="r-academy-pr-kapitel">
        {Object.entries(ergebnis.jeKapitel).map(([k, v], i) => (
          <div key={k} className={v.richtig === v.gesamt ? "voll" : v.richtig === 0 ? "leer" : ""} style={{ ["--i" as any]: i }}>
            <span><i className={`on-punkt-farbe ${v.richtig === v.gesamt ? "gruen" : v.richtig === 0 ? "rot" : "still"}`} aria-hidden="true" />{KAPITEL_NAMEN[k] || k}</span>
            <b>{v.richtig}<em>/{v.gesamt}</em></b>
          </div>
        ))}
      </div>
      {ergebnis.tabwechsel > 0 && <p className="r-academy-leise">Vermerkt: {ergebnis.tabwechsel} Tab- oder Fensterwechsel während der Prüfung.</p>}
      {ergebnis.bestanden && urkunde ? <Urkunde z={urkunde} />
        : ergebnis.bestanden && nachgeladen < 8 ? <p className="r-academy-status" role="status"><i className="on-punkt-farbe blau" aria-hidden="true" />Deine Urkunde kommt gleich – sie erscheint hier von selbst.</p>
        : ergebnis.bestanden ? (
          <div className="r-academy-urkunde-wartet" role="status">
            <p className="r-academy-status"><i className="on-punkt-farbe warn" aria-hidden="true" />
              {zuletztGesehen ? `Um ${zuletztGesehen} war sie noch nicht da. Bestanden ist bestanden – schau in ein paar Minuten noch einmal nach.`
                : "Die Urkunde braucht länger als sonst. Bestanden ist bestanden – sie kommt."}
            </p>
            <button type="button" className="on-leise-knopf" disabled={siehtNach} aria-busy={siehtNach || undefined} onClick={() => void nachsehen()}>{siehtNach ? "Sieht nach …" : "Nochmal nachsehen"}</button>
          </div>
        )
        : <p className="r-academy-absatz">Eine Wiederholung ist frühestens nach {lage.regeln.sperreStunden} Stunden möglich, höchstens {lage.regeln.versucheJeWoche} Versuche je Woche. Lies die Kapitel, in denen Fragen fehlten, noch einmal.</p>}
    </div>
  );

  // ── Laufende Prüfung ──
  if (sitzung) {
    const f = sitzung.fragen[index]; const nr = sitzung.beantwortet.length + 1;
    const knapp = restGesamt < 120;
    return (
      <div className="r-academy-pr-lauf" ref={rahmenRef}>
        <div className="r-academy-pr-uhren">
          <div className="r-academy-pr-uhr"><span><Clock size={13} aria-hidden="true" />Diese Frage</span><b>{mmss(restFrage)}</b></div>
          <div className="r-academy-pr-uhr mitte"><span>Frage</span><b>{nr}<em> / {sitzung.fragen.length}</em></b></div>
          <div className={`r-academy-pr-uhr rechts${knapp ? " knapp" : ""}`}><span>{knapp && <i className="on-punkt-farbe rot" aria-hidden="true" />}Gesamt</span><b>{mmss(restGesamt)}</b></div>
        </div>
        <div className="r-academy-pr-balken" aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(100, (restFrage / sitzung.regeln.sekundenJeFrage) * 100))}%` }} /></div>
        <div className="r-academy-pr-frage" key={f.id}>
          <p className="r-academy-frage-text gross" ref={(el) => { fokusRef.current = el; }} tabIndex={-1}>{f.frage}</p>
          <div className="r-academy-antworten" role="group" aria-label="Antworten">
            {f.antworten.map((a, i) => (
              <button key={i} type="button" disabled={sendet} aria-pressed={wahl === i} className={`r-academy-antwort mit-buchstabe${wahl === i ? " gewaehlt" : ""}`} onClick={() => setWahl(i)}>
                <span className="r-academy-buchstabe" aria-hidden="true">{BUCHSTABEN[i] ?? i + 1}</span><span className="r-academy-antwort-text">{a}</span>
              </button>
            ))}
          </div>
          {fehler && <p className="on-fehlertext" role="alert">{fehler}</p>}
          {stoerung && <p className="r-academy-status" role="status"><i className="on-punkt-farbe rot" aria-hidden="true" />Keine Verbindung – wir versuchen es alle 5 Sekunden von selbst weiter. Lass die Seite offen.</p>}
          <div className="r-academy-uebung-fuss">
            <button ref={weiterKnopf} type="button" className="on-knopf" disabled={wahl === null || sendet} onClick={() => antworten(wahl)}>{sendet ? "Speichert …" : nr === sitzung.fragen.length ? "Antworten und Prüfung abschließen" : "Antworten und weiter"}</button>
            <small>Keine Rückkehr zu beantworteten Fragen. Tab-Wechsel werden vermerkt{tabwechsel > 0 ? ` (${tabwechsel})` : ""}.</small>
          </div>
        </div>
      </div>
    );
  }

  // ── Einstieg ──
  const gesperrt = !lage.frei;
  const sperre = lage.sperreBis && new Date(lage.sperreBis) > new Date() ? lage.sperreBis : null;
  return (
    <div className="r-academy-pr-einstieg" ref={rahmenRef}>
      {zertifikat && <Urkunde z={zertifikat} />}
      <div className="on-kennzahlen r-academy-pr-regeln">
        <div className="on-kennzahl" style={{ ["--i" as any]: 0 }}><span>Fragen</span><b>{lage.regeln.fragen}</b><small>zufällig aus dem Pool, Antworten gemischt</small></div>
        <div className="on-kennzahl" style={{ ["--i" as any]: 1 }}><span>Je Frage</span><b>{lage.regeln.sekundenJeFrage}<em> s</em></b><small>{Math.round(lage.regeln.sekundenGesamt / 60)} Minuten gesamt</small></div>
        <div className="on-kennzahl" style={{ ["--i" as any]: 2 }}><span>Zum Bestehen</span><b>{Math.round(lage.regeln.schwelle * 100)}<em> %</em></b><small>der Fragen richtig</small></div>
        <div className="on-kennzahl" style={{ ["--i" as any]: 3 }}><span>Versuche</span><b>{lage.regeln.versucheJeWoche}</b><small>je Woche · Wiederholung nach {lage.regeln.sperreStunden}{"\u00a0"}h</small></div>
      </div>
      <ul className="r-academy-regeln">
        <li>Eine Frage nach der anderen – kein Zurück.</li>
        <li>Läuft die Zeit einer Frage ab, gilt sie als unbeantwortet.</li>
        <li>Tab- und Fensterwechsel werden gezählt und vermerkt. Leg das Handy weg, schließ die anderen Tabs.</li>
        <li>Die Fragen sind meist ein Fall mit einer Entscheidung. Ausgewertet wird im Server – der Browser kennt die Lösungen nicht.</li>
        <li>Bestanden: Stufe „Zertifizierter Bonitätsmanager“, Urkunde als PDF und 5 Prozentpunkte mehr Provision.</li>
      </ul>
      {lage.letzte && <p className="r-academy-leise">Letzter Versuch am {datum(lage.letzte.am)}: {lage.letzte.punkte} von {lage.letzte.gesamt} – {lage.letzte.bestanden ? "bestanden" : "nicht bestanden"}{lage.letzte.tabwechsel ? ` · ${lage.letzte.tabwechsel} Tab-Wechsel` : ""}.</p>}
      {fehler && <p className="on-fehlertext" role="alert">{fehler}</p>}
      <div className="r-academy-uebung-fuss">
        {gesperrt ? <><p className="r-academy-sperre"><ShieldCheck size={16} aria-hidden="true" />Die Prüfung öffnet sich, wenn alle zehn Kapiteltests bestanden sind.</p><Link href="/agent/academy" className="on-leise-knopf">Zur Ausbildung</Link></>
          : sperre ? <p className="r-academy-sperre"><Clock size={16} aria-hidden="true" />Nächster Versuch ab {datum(sperre)}.</p>
          : lage.versucheFrei <= 0 ? <p className="r-academy-sperre"><Clock size={16} aria-hidden="true" />Höchstens {lage.regeln.versucheJeWoche} Versuche je Woche – bitte nächste Woche.</p>
          : <button type="button" className="on-knopf r-academy-gross" disabled={sendet} onClick={starten}>{sendet ? "Startet …" : lage.laufend ? "Laufende Prüfung fortsetzen" : zertifikat ? "Prüfung erneut ablegen" : "Prüfung starten"}</button>}
      </div>
    </div>
  );
}

export function Urkunde({ z }: { z: Zertifikat }) {
  const am = new Date(z.bestandenAm).toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric" });
  return (
    <div className="r-academy-urkunde">
      <div className="r-academy-urkunde-siegel" aria-hidden="true"><Award size={26} strokeWidth={1.5} /></div>
      <div className="r-academy-urkunde-text">
        <small>Deine Urkunde</small>
        <b>{z.stufe}</b>
        <span>Urkunde {z.nummer} · {am} · {z.punkte} von {z.gesamt} · Prüf-Code {z.pruefCode}</span>
      </div>
      <div className="r-academy-urkunde-knoepfe">
        {/* „download“: Klappt es nicht, landet die Antwort als Datei — man verlässt das Office nicht. */}
        <a className="on-knopf klein" href="/api/fiaon/agent/academy/urkunde.pdf?download=1" download><Download size={15} aria-hidden="true" />PDF herunterladen</a>
        <a className="on-leise-knopf klein" href="/api/fiaon/agent/academy/urkunde.pdf" target="_blank" rel="noreferrer"><Check size={15} aria-hidden="true" />Ansehen</a>
      </div>
    </div>
  );
}
