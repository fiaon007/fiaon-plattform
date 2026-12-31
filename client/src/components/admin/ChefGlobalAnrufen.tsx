// ═══════════════════════════════════════════════════════════════════════════
// CHEFBÜRO › LEADS ANRUFEN — Justins Anrufseite für FIAON Global (E-611, 21.12.2026)
//
// Justin: „Mach mir eine eigene Seite mit Dialer … von den Global Leads, aber so, dass ich genau weiß, was der ehemalige
//          Stand ist: neuer Lead (noch nie kontaktiert, neueste zuerst), Angebot draußen, abgelaufen … und immer Link der
//          Website … jedes Gespräch durch die KI erfasst und Handlungen damit gemacht werden.“
//
// Links die Reihe, rechts der EINE Lead. Ein Klick = es klingelt. Nach dem Auflegen am selben Platz: Ergebnis mit einem Tipp
// oder der Vorschlag der KI, dann der nächste Lead. Nie wählt die Seite von selbst.
//
// Die Teile: global-anrufen/zustand.ts (reine Zustandsmaschine, geprüft) · speicher.ts (der Anruf überlebt den Seitenwechsel)
// · AnrufKarte · Nachbereitung · LeadTeile · Reihe. Gestaltung: chef-global-anrufen.css (.cga-), Graphit, kein Blau (E-567).
// Das Telefon dockt im Gespräch links unten an (392 px) und verdeckt dort nur die Liste — die Spalten deshalb nie tauschen.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useLocation, useSearch } from "wouter";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "@/pages/agent/rundgaenge";
import { telefonBereit } from "@/lib/office-zustand";
import { DIALER_GRUPPEN, type DialerKey, type DialerListe } from "@shared/fiaon-global-dialer";
import { useDaten } from "./chef-teile";
import { DIENST, PFAD, senden, useLead, vorladen } from "./global-anrufen/netz";
import { dialer, titelVon, useDialer, useKlingelt } from "./global-anrufen/speicher";
import { amTelefon, eiligerLead, naechsterLead, nachlaufOffen, reiheFiltern, reiheHalten, reiheOrdnen, istAnrufbar, wartende, type Filter, type Platz } from "./global-anrufen/zustand";
import { AnrufKarte } from "./global-anrufen/AnrufKarte";
import { Haken, Nachbereitung, type Quittung } from "./global-anrufen/Nachbereitung";
import { Filterleiste, Reihe } from "./global-anrufen/Reihe";
import { Angebote, Antworten, LeadCheck, LeadDaten, LeadKopf, Verlauf, useAnfang } from "./global-anrufen/LeadTeile";
import { mehrzahl, uhrzeit, zeitWort } from "./global-anrufen/formate";
import "@/styles/office-rundgang.css";
import "@/styles/chef-global-anrufen.css";

const NACHLADEN_MS = 60_000;
/** Erst nach einer Tipp-Pause ist ein Buchstabe wieder ein Befehl: Legt der Kunde auf, während Justin noch mitschreibt, liefe sein Satz sonst als N und Enter weiter. */
const TIPP_PAUSE_MS = 1_200;
/** Und erst, wenn das, was gerade dasteht, eine Sekunde da ist. */
const WECHSEL_PAUSE_MS = 1_000;
const FELD = "input, textarea, select, [contenteditable='true']";
const breit = () => typeof window !== "undefined" && !!window.matchMedia?.("(min-width: 961px)").matches;
const merken = (k: string, v: string) => { try { window.sessionStorage.setItem(k, v); } catch { /* privates Fenster */ } };
const gemerkt = (k: string) => { try { return window.sessionStorage.getItem(k); } catch { return null; } };

/** ?lead=k12&anruf=88 — so führen „Zurück“ am Handy, ein Link aus einer Aufgabe und die Leiste oben an dieselbe Stelle. */
function adresseLesen(s: string): { lead: DialerKey | null; anruf: number | null } {
  const p = new URLSearchParams(s);
  const lead = p.get("lead") ?? "";
  const anruf = Number(p.get("anruf"));
  return { lead: /^[ka][1-9]\d{0,8}$/.test(lead) ? lead as DialerKey : null, anruf: Number.isInteger(anruf) && anruf > 0 ? anruf : null };
}

export default function ChefGlobalAnrufen() {
  const adresse = useSearch();
  const [, navigate] = useLocation();
  const { lead: gewaehlt, anruf: anrufOffen } = useMemo(() => adresseLesen(adresse), [adresse]);
  const { daten, laedt, fehler, neu, leise } = useDaten<DialerListe>(DIENST, [], NACHLADEN_MS);
  const einzel = useLead(gewaehlt);
  const zustand = useDialer();
  const klingelt = useKlingelt();
  const telefonDa = useSyncExternalStore(telefonBereit.abonnieren, telefonBereit.lesen);
  const [filter, setFilterRoh] = useState<Filter>(() => DIALER_GRUPPEN.find((g) => g.key === gemerkt("cga-filter"))?.key ?? null);
  const [uebersprungen, setUebersprungen] = useState<ReadonlySet<string>>(() => new Set((gemerkt("cga-uebersprungen") ?? "").split(",").filter(Boolean)));
  const [quittung, setQuittung] = useState<Quittung | null>(null);
  /** „Schon gesprochen? Ergebnis eintragen“ — für diesen Lead ohne Anruf über die Seite. */
  const [ohneAnruf, setOhneAnruf] = useState<DialerKey | null>(null);
  const rundgangStart = useRef<(() => void) | null>(null);
  const spaeterRef = useRef<(() => void) | null>(null);
  const blatt = useRef<HTMLDivElement | null>(null);
  const kopf = useRef<HTMLHeadingElement | null>(null);

  // ── Die Reihe. Solange ein Gespräch läuft oder eingetragen wird, behält jeder seinen Platz. ──
  const still = zustand.phase !== "bereit";
  const zuletzt = useRef<Platz[] | null>(null);
  const reihe = useMemo(() => {
    const zeilen = daten?.zeilen ?? [];
    return still && zuletzt.current?.length ? reiheHalten(zuletzt.current, zeilen) : reiheOrdnen(zeilen);
  }, [daten, still]);
  useEffect(() => { zuletzt.current = reihe; }, [reihe]);
  const inArbeit = still ? zustand.ziel?.key ?? null : null;
  const sichtbar = useMemo(() => reiheFiltern(reihe, filter, inArbeit), [reihe, filter, inArbeit]);
  const dranZahl = useMemo(() => reiheFiltern(reihe, null).length, [reihe]);
  /** E-692: so viele Leads führen E-Mail und WhatsApp gerade durch ihre Prüfung — die leere Reihe sagt es, statt nur leer zu sein. */
  const inPruefung = daten?.gruppen.find((g) => g.key === "pruefung")?.anzahl ?? 0;

  // Wer stand zuletzt unter diesem Lead? Fällt er selbst aus der Reihe (eingetragen, ein Kollege war schneller), geht es dort weiter, nicht von vorn.
  const danach = useRef<{ key: DialerKey | null; keys: DialerKey[] }>({ key: null, keys: [] });
  useEffect(() => {
    const i = sichtbar.findIndex((p) => p.zeile.key === gewaehlt);
    if (i >= 0) danach.current = { key: gewaehlt, keys: sichtbar.slice(i + 1).map((p) => p.zeile.key) };
  }, [sichtbar, gewaehlt]);
  const folge = useCallback((ohne: ReadonlySet<string>) => naechsterLead(sichtbar, gewaehlt, ohne, { jetzt: Date.now(), danach: danach.current.key === gewaehlt ? danach.current.keys : [] }), [sichtbar, gewaehlt]);

  const lead = einzel.lead;
  const zeile = (gewaehlt ? reihe.find((p) => p.zeile.key === gewaehlt)?.zeile : null) ?? lead;

  /** Von „Ändern“ in der Quittung geht es danach dorthin zurück, wo er war. */
  const zurueckZu = useRef<DialerKey | null>(null);
  const waehlen = useCallback((k: DialerKey, anruf?: number) => { zurueckZu.current = null; navigate(`${PFAD}?lead=${k}${anruf ? `&anruf=${anruf}` : ""}`); }, [navigate]);
  useAnfang(gewaehlt, blatt, kopf);
  useEffect(() => { setOhneAnruf(null); }, [gewaehlt]);
  // Vor dem Zeichnen: Ab jetzt steht ein anderer Lead da, „Anrufen“ ruht einen Moment.
  useLayoutEffect(() => { dialer.zeigt(gewaehlt); }, [gewaehlt]);
  useEffect(() => { dialer.pruefen(); }, []);
  // Ein Angebot, das inzwischen eine Karte hat (alter Link, Aufgabe): dieselbe Stelle unter dem neuen Schlüssel.
  useEffect(() => {
    if (!einzel.umgezogen || !gewaehlt) return;
    dialer.umziehen(gewaehlt, einzel.umgezogen);
    navigate(`${PFAD}?lead=${einzel.umgezogen}${anrufOffen ? `&anruf=${anrufOffen}` : ""}`, { replace: true });
  }, [einzel.umgezogen]); // eslint-disable-line react-hooks/exhaustive-deps
  // Der Nächste liegt schon bereit — dann steht er sofort ganz da, und unter dem Finger rutscht nichts weg.
  const vorschau = folge(uebersprungen);
  useEffect(() => { if (lead) vorladen(vorschau); }, [lead?.key, vorschau]); // eslint-disable-line react-hooks/exhaustive-deps

  // Rechner ohne Auswahl: der erste Lead der Reihe — die Seite ist nie leer. Am Handy bleibt die Liste stehen.
  useEffect(() => {
    if (gewaehlt || !breit() || !sichtbar.length) return;
    const k = zustand.ziel && still ? zustand.ziel.key : naechsterLead(sichtbar, null, uebersprungen, { jetzt: Date.now() }) ?? sichtbar[0].zeile.key;
    navigate(`${PFAD}?lead=${k}`, { replace: true });
  }, [gewaehlt, sichtbar.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const setFilter = (f: Filter) => {
    setFilterRoh(f); merken("cga-filter", f ?? "");
    if (still || !breit()) return;
    const neueReihe = reiheFiltern(reihe, f);
    if (!neueReihe.some((p) => p.zeile.key === gewaehlt) && neueReihe.length) waehlen(naechsterLead(neueReihe, null, uebersprungen) ?? neueReihe[0].zeile.key);
  };

  const [durch, setDurch] = useState(false);
  useEffect(() => { setDurch(false); }, [gewaehlt, filter]);
  /** Zum Nächsten — immer aus der Reihe, wie sie gerade dasteht. */
  const weiter = useCallback((ohne: ReadonlySet<string> = uebersprungen, kiFertig = false) => {
    const z = dialer.lesen();
    if (amTelefon(z.phase)) return;
    // Nur das eigene Gespräch abschließen. Ein noch offenes bei einem anderen Lead bleibt offen („Noch offen: Gespräch mit …“).
    if (z.phase === "nachbereitung" && z.ziel?.key === gewaehlt) dialer.weiter(kiFertig);
    const k = folge(ohne);
    if (k) waehlen(k); else setDurch(true);
  }, [folge, gewaehlt, uebersprungen, waehlen]);
  const ueberspringen = useCallback(() => {
    if (amTelefon(dialer.lesen().phase)) return; // im Gespräch springt nichts, also darf auch nichts als „übersprungen“ gelten
    const satz = gewaehlt && zeile && istAnrufbar(zeile.gruppe) ? new Set([...Array.from(uebersprungen), gewaehlt]) : uebersprungen;
    setUebersprungen(satz); merken("cga-uebersprungen", Array.from(satz).join(","));
    weiter(satz);
  }, [gewaehlt, zeile, uebersprungen, weiter]);
  const fertig = (q: Quittung) => {
    setQuittung(q); setOhneAnruf(null);
    const zurueck = zurueckZu.current;
    if (zurueck && zurueck !== q.key) waehlen(zurueck); else if (woanders) waehlen(woanders.key); else weiter(undefined, q.kiFertig);
    neu();
  };
  const aendern = (q: Quittung) => { const hier = gewaehlt; waehlen(q.key as DialerKey, q.callId ?? undefined); zurueckZu.current = hier; if (q.callId === null) window.setTimeout(() => setOhneAnruf(q.key as DialerKey), 0); };
  const nachgeladen = () => { neu(); einzel.neu(); };

  // Verlassene Gespräche: etwas öfter nachsehen, bis sie oben stehen.
  const jetzt = Date.now();
  const nachlauf = nachlaufOffen(zustand.nachlauf, daten?.offen ?? [], jetzt);
  useEffect(() => {
    if (!nachlauf.length) return;
    const uhr = window.setInterval(leise, 15_000);
    return () => window.clearInterval(uhr);
  }, [nachlauf.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Wer ist am Telefon, und welcher Teil gehört auf diese Seite? ──
  const amApparat = amTelefon(zustand.phase) ? zustand.ziel : null;
  const hierBearbeitet = zustand.phase === "nachbereitung" && zustand.ziel?.key === gewaehlt;
  const woanders = zustand.ziel && still && zustand.ziel.key !== gewaehlt ? zustand.ziel : null;
  const nachCallId = hierBearbeitet ? zustand.callId : anrufOffen;
  const nachZeigen = !!zeile && !amApparat && (nachCallId !== null || ohneAnruf === gewaehlt);
  const offen = wartende(daten?.offen ?? [], nachlauf, [nachCallId, zustand.callId]);
  // Wer nicht warten darf: ein zugesagter Rückruf, dessen Uhrzeit da ist, oder ein heißer Lead von eben. Aus der frischen Liste, nicht aus der gehaltenen.
  const eilig = amApparat ? null : eiligerLead(reiheOrdnen(daten?.zeilen ?? []), gewaehlt, uebersprungen, jetzt);

  // ── Tastatur: Enter = Anrufen, N = Nächster. Nie in Feldern, nie bei gehaltener Taste, nie mitten im Tippen. Enter gehört außerdem dem Knopf,
  //    auf dem der Fokus steht; N hat auf Knöpfen und Links keine andere Bedeutung und gilt dort. ──
  const anrufbarJetzt = !!zeile && !!zeile.waehlbar && zeile.gruppe !== "gesperrt" && !zeile.nachts && !nachZeigen && !durch && telefonDa && !klingelt && !amTelefon(zustand.phase) && !zustand.fremd;
  const tippAm = useRef(0);
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const ziel = e.target as HTMLElement | null;
      const befehl = e.key === "Enter" ? "anrufen" : e.key === "n" || e.key === "N" ? "weiter" : null;
      const imFeld = !!ziel?.closest?.(FELD);
      const tippt = Date.now() - tippAm.current < TIPP_PAUSE_MS;
      // Was in ein Feld geht oder zu einem laufenden Satz gehört, ist Schreiben — auch, wenn das Feld gerade verschwunden ist.
      if (imFeld || tippt || !befehl) { if (e.key.length === 1 || e.key === "Enter" || e.key === "Backspace") tippAm.current = Date.now(); return; }
      if (e.defaultPrevented || e.repeat || e.shiftKey || ziel?.closest?.("[role='dialog'], [role='alertdialog']")) return;
      if (befehl === "anrufen" && ziel?.closest?.("button, a, summary")) return;
      if (document.querySelector("[aria-modal='true']")) return; // Rundgang, Wählansicht oder Suche liegt darüber
      if (Date.now() - dialer.wechselAm() < WECHSEL_PAUSE_MS) return;
      if (befehl === "anrufen" && anrufbarJetzt && zeile) { e.preventDefault(); if (dialer.anrufen(zeile)) setQuittung(null); }
      else if (befehl === "weiter" && !amTelefon(zustand.phase)) { e.preventDefault(); if (nachZeigen) spaeterRef.current?.(); else ueberspringen(); }
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [anrufbarJetzt, zeile, nachZeigen, ueberspringen, zustand.phase]);
  /** Nach einem Klick auf Website, LinkedIn oder „lesen“ steht der Fokus wieder am Namen — sonst öffnete Enter dieselbe Seite noch einmal. */
  const fokusZurueck = (e: React.MouseEvent) => {
    if (e.detail > 0 && (e.target as HTMLElement).closest?.("a[target='_blank'], summary, .cga-website-grund button")) window.setTimeout(() => kopf.current?.focus({ preventScroll: true }), 0);
  };
  // Sobald es wählt, gehört die Zeile „Eingetragen bei …“ der Vergangenheit an.
  useEffect(() => { if (zustand.phase === "waehlt") setQuittung(null); }, [zustand.phase]);

  const h = daten?.heute;
  /** Was über dem Lead steht — am Handy auch über der Liste, wenn gerade kein Lead offen ist: Endet dort ein Gespräch, soll er es sehen. */
  const meldungen = (
    <>
      {eilig && !nachZeigen && (
        <div className="cga-amtelefon" data-cga="eilig" role="status">
          <span><i className="cga-punkt warn" aria-hidden="true" />{eilig.warum === "rueckruf" ? "Rückruf jetzt" : "Eben gemeldet"}: <b>{titelVon(eilig.zeile)}</b>{eilig.warum === "rueckruf" ? `, zugesagt für ${uhrzeit(eilig.zeile.faelligUm!)}` : `, ${zeitWort(eilig.zeile.eingangAm, jetzt)}`}</span>
          <button type="button" className="cga-knopf" onClick={() => waehlen(eilig.zeile.key)}>Hin</button>
        </div>
      )}
      {woanders && (
        <div className="cga-amtelefon" data-cga="amtelefon" role="status">
          <span><i className={`cga-punkt ${amApparat ? "live" : "warn"}`} aria-hidden="true" />{amApparat ? "Im Gespräch mit" : "Noch offen: Gespräch mit"} <b>{woanders.titel}</b></span>
          <button type="button" className="cga-knopf" onClick={() => waehlen(woanders.key)}>Zurück dorthin</button>
        </div>
      )}
      {zustand.rettung && (
        <div className="cga-amtelefon" data-cga="rettung" role="alert">
          <span><i className="cga-punkt rot" aria-hidden="true" />Deine Notiz zu <b>{zustand.rettung.titel}</b> ist nicht gespeichert: „{zustand.rettung.text}“</span>
          <span className="cga-reihe"><button type="button" className="cga-knopf" onClick={() => void navigator.clipboard?.writeText(zustand.rettung?.text ?? "").catch(() => {})}>Text kopieren</button><button type="button" className="cga-text sacht" onClick={() => dialer.rettungZu()}>Ist erledigt</button></span>
        </div>
      )}
      {quittung && quittung.key !== gewaehlt && (
        <div className="cga-quittung" data-cga="quittung" role="status">
          <span>Eingetragen bei <button type="button" className="cga-text" onClick={() => waehlen(quittung.key as DialerKey, quittung.callId ?? undefined)}>{quittung.titel}</button></span>
          <Haken zeilen={quittung.zeilen} />
          <button type="button" className="cga-text" onClick={() => aendern(quittung)} data-cga="quittung-aendern">Ändern</button>
        </div>
      )}
    </>
  );
  return (
    <div className={`cga${gewaehlt ? " mit-lead" : ""}`}>
      <Rundgang raum="chef-global-anrufen" titel="Leads anrufen" schritte={RUNDGAENGE.globalAnrufen.schritte} knopf="keiner" startRef={rundgangStart} />
      <div className="cga-blatt" ref={blatt}>
        <header className="cga-kopf">
          <h1>Leads anrufen</h1>
          <div className="cga-kopf-rechts">
            {h && <p className="cga-heute" data-cga="heute">Heute <b>{h.angerufen}</b> angerufen · <b>{h.erreicht}</b> erreicht · <b>{h.interesse}</b> Interesse</p>}
            <button type="button" className="cga-text sacht" onClick={() => rundgangStart.current?.()}>Rundgang</button>
          </div>
        </header>

        {(offen.length > 0 || nachlauf.length > 0) && (
          <div className="cga-wartet" data-cga="wartet" role="status">
            {offen.length > 0 && <b><i className="cga-punkt warn" aria-hidden="true" />{offen.length === 1 ? "1 Gespräch wartet auf dich" : `${offen.length} Gespräche warten auf dich`}</b>}
            {offen.length > 0 && <span className="cga-chips">
              {offen.slice(0, 4).map((o) => <button key={o.callId} type="button" className="cga-chip" disabled={!!amApparat} onClick={() => waehlen(o.key, o.callId)}>{o.titel}<em>{zeitWort(o.am, jetzt)}</em></button>)}
              {offen.length > 4 && <span className="cga-leise">und {offen.length - 4} mehr</span>}
            </span>}
            {nachlauf.length > 0 && <span className="cga-leise">Die KI schreibt noch {mehrzahl(nachlauf.length, "Gespräch", "Gespräche")} nach.</span>}
          </div>
        )}
        {daten && daten.luecken.length > 0 && <p className="cga-luecken" role="status"><i className="cga-punkt warn" aria-hidden="true" />Gerade nicht geladen: {daten.luecken.join(", ")}.</p>}
        {fehler && daten && <p className="cga-luecken" role="alert"><i className="cga-punkt rot" aria-hidden="true" />Neu laden hat nicht geklappt. Du siehst den letzten Stand. <button type="button" className="cga-text" onClick={neu}>Nochmal</button></p>}

        {!gewaehlt && <div className="cga-meldungen">{meldungen}</div>}
        {fehler && !daten ? <Fehler text={fehler} erneut={neu} gross /> : <div className="cga-raum">
          <aside className="cga-liste" aria-label="Die Reihe">
            {daten && <Filterleiste gruppen={daten.gruppen} filter={filter} setzen={setFilter} dran={dranZahl} />}
            {laedt && !daten && <Geruest zeilen={8} />}
            {daten && <Reihe plaetze={sichtbar} gruppen={daten.gruppen} gewaehlt={gewaehlt} amApparat={amApparat?.key ?? null} uebersprungen={uebersprungen} waehlen={(k) => waehlen(k)}
                             leer={filter ? "Hier ist niemand." : `Niemand ist gerade dran.${inPruefung ? ` ${mehrzahl(inPruefung, "Lead ist", "Leads sind")} in der Prüfung.` : ""}`} />}
            {daten && <KiSchalter an={daten.kiAllein} onGeaendert={neu} />}
          </aside>

          <main className="cga-lead">
            {gewaehlt && <button type="button" className="cga-zurueck" onClick={() => navigate(PFAD)}>‹ Alle Leads</button>}
            {meldungen}

            {!gewaehlt || (durch && !still && !nachZeigen) ? (
              daten && <Durch reiheLeer={dranZahl === 0} filter={filter} inPruefung={inPruefung} uebersprungen={sichtbar.filter((p) => uebersprungen.has(p.zeile.key)).length}
                              alle={() => { setFilterRoh(null); merken("cga-filter", ""); const k = naechsterLead(reiheFiltern(reihe, null), gewaehlt, uebersprungen, { jetzt: Date.now() }); if (k) waehlen(k); }}
                              nochmal={() => { setUebersprungen(new Set()); merken("cga-uebersprungen", ""); const k = naechsterLead(sichtbar, gewaehlt, new Set()) ?? sichtbar[0]?.zeile.key; if (k) { setDurch(false); waehlen(k); } }} />
            ) : !zeile ? (
              einzel.fehler ? <Fehler text={einzel.fehler} erneut={einzel.neu} /> : <Geruest zeilen={6} />
            ) : (
              <div className="cga-lead-inhalt" key={gewaehlt} onClick={fokusZurueck}>
                <LeadKopf zeile={zeile} lead={lead} kopfRef={kopf} onGeaendert={nachgeladen} />
                {nachZeigen ? (
                  <Nachbereitung key={nachCallId ?? "ohne"} callId={nachCallId} zeile={zeile} lead={lead} live={hierBearbeitet} spaeterRef={spaeterRef}
                                 ende={hierBearbeitet ? { verbunden: zustand.verbunden, mitAufnahme: zustand.mitAufnahme } : null}
                                 dauerSek={hierBearbeitet ? zustand.dauerSek : null} notizStart={hierBearbeitet ? zustand.notiz : ""}
                                 onNochmal={telefonDa && !zustand.fremd && !klingelt && zeile.waehlbar && zeile.gruppe !== "gesperrt" ? () => { if (dialer.anrufen(zeile)) waehlen(zeile.key); } : null}
                                 onFertig={fertig} onGeaendert={nachgeladen}
                                 onSpaeter={(kiFertig) => { if (nachCallId === null) setOhneAnruf(null); else { weiter(undefined, kiFertig); neu(); } }} />
                ) : (
                  <AnrufKarte zeile={zeile} wunschzeit={lead?.wunschzeit ?? null} einstieg={lead?.einstieg ?? null} hinweisSatz={daten?.hinweisSatz ?? ""} zustand={zustand} telefonDa={telefonDa}
                              eigenesErgebnis={() => setOhneAnruf(gewaehlt)} ueberspringen={ueberspringen} />
                )}
                <LeadDaten zeile={zeile} lead={lead} />
                {lead ? (
                  <>
                    <Angebote lead={lead} amApparat={amApparat?.key === lead.key} onGeaendert={nachgeladen} />
                    <Verlauf key={`v-${lead.key}`} eintraege={lead.verlauf} />
                    <Antworten lead={lead} />
                    <LeadCheck lead={lead} />
                  </>
                ) : einzel.fehler ? <Fehler text={einzel.fehler} erneut={einzel.neu} /> : <Geruest zeilen={4} />}
              </div>
            )}
          </main>
        </div>}
      </div>
    </div>
  );
}

function Durch({ reiheLeer, filter, inPruefung, uebersprungen, alle, nochmal }: { reiheLeer: boolean; filter: Filter; inPruefung: number; uebersprungen: number; alle: () => void; nochmal: () => void }) {
  return (
    <div className="cga-durch" data-cga="leer">
      <h2>{filter && !reiheLeer ? "Diese Gruppe ist durch." : "Alles geschafft."}</h2>
      <p>{filter && !reiheLeer ? "Weiter geht es mit der ganzen Reihe." : uebersprungen ? "Alle anderen sind angerufen." : `Gerade ist niemand dran. Möchte ein Lead Hilfe, erscheint er hier von selbst.${inPruefung ? ` ${mehrzahl(inPruefung, "Lead ist", "Leads sind")} gerade in der Prüfung, E-Mail und WhatsApp laufen von selbst.` : ""}`}</p>
      <div className="cga-reihe">
        {filter && !reiheLeer && <button type="button" className="cga-knopf voll" onClick={alle}>Zur ganzen Reihe</button>}
        {uebersprungen > 0 && <button type="button" className="cga-knopf" onClick={nochmal}>Übersprungene zeigen ({uebersprungen})</button>}
      </div>
    </div>
  );
}

/**
 * Darf die KI Eindeutiges allein eintragen? Vorgabe: nein, sie schlägt nur vor. Umlegen, sobald gemessen ist, wie gut sie echte Gespräche liest.
 */
function KiSchalter({ an, onGeaendert }: { an: boolean; onGeaendert: () => void }) {
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const setzen = async (neu: boolean) => {
    setLaeuft(true); setFehler(null);
    const j = await senden(`${DIENST}/einstellung`, { kiAllein: neu });
    setLaeuft(false);
    if (j.ok) onGeaendert(); else setFehler(j.error ?? "Das ließ sich nicht speichern.");
  };
  return (
    <div className="cga-schalter" data-cga="ki-schalter">
      <label className="cga-haken">
        <input type="checkbox" checked={an} disabled={laeuft} onChange={(e) => void setzen(e.target.checked)} />
        <span><b>KI trägt Eindeutiges allein ein</b><small className="cga-beleg">{an ? "Interesse, Mailbox und nicht erreicht, 90 Sekunden nachdem du weitergezogen bist." : "Aus: Sie schlägt vor, du klickst."}</small></span>
      </label>
      {fehler && <p className="cga-fehler" role="alert">{fehler}</p>}
    </div>
  );
}

function Geruest({ zeilen }: { zeilen: number }) {
  return <div className="cga-geruest" aria-hidden="true">{Array.from({ length: zeilen }).map((_, i) => <span key={i} />)}</div>;
}
function Fehler({ text, erneut, gross = false }: { text: string; erneut: () => void; gross?: boolean }) {
  return (
    <div className={gross ? "cga-durch" : "cga-fehlerblock"} role="alert" data-cga="fehler">
      <p><i className="cga-punkt rot" aria-hidden="true" />{text}</p>
      <button type="button" className="cga-knopf" onClick={erneut}>Nochmal versuchen</button>
    </div>
  );
}
