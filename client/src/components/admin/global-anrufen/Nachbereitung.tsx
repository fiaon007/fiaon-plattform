// ═══════════════════════════════════════════════════════════════════════════
// LEADS ANRUFEN — nach dem Auflegen, am selben Platz wie die Anruf-Karte (E-611, 21.12.2026)
//
// Justin: „jedes Gespräch durch die KI erfasst und Handlungen damit gemacht werden.“
//
// Zwei Wege, beide ohne Warten:
//   · SCHNELL — solange die KI schreibt, speichert EIN Tipp auf ein Ergebnis und öffnet den nächsten Lead. Protokoll und
//     Vorschläge trägt die KI nach (Leiste oben „wartet auf dich“).
//   · MIT KI — ist sie fertig, steht alles vorausgefüllt da, jeder Vorschlag mit dem Satz aus dem Gespräch. EIN Knopf
//     „Übernehmen und weiter“ bucht. Was Justin angefasst hat, überschreibt die KI nicht mehr (zustand.ts, `hand`).
// Mails werden hier nur als Entwurf in js@ abgelegt, nie gesendet.
//
// WAS HIER ANGEFASST IST, BLEIBT: Wahl, Aufgaben und Mailtext liegen je Gespräch im Speicher (speicher.ts) — ein Blick auf einen anderen
// Lead wirft nichts weg. Und solange das Gespräch vor ihm liegt, sagt die Seite es dem Server: Dann trägt die KI nichts allein ein.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { ZeichenHaken } from "@/lib/fiaon-zeichen";
import { DIALER_ERGEBNIS_TEXT, DIALER_MAIL_LIEGT, dialerRuhetag, type DialerAnruf, type DialerLead, type DialerZeile } from "@shared/fiaon-global-dialer";
import { ruhig } from "../chef-teile";
import { DIENST, holen, melden, notizSichern, senden } from "./netz";
import { dialer, titelVon, useRuht, type MailFeld } from "./speicher";
import { berlinJetzt, tagPlus, tagWort, webAdresse } from "./formate";
import {
  RUECKRUF_HOECHSTENS_TAGE, WAHLEN, WAHL_TERMIN, abfrageIn, ansichtAus, ergebnisRumpf, formularFehlt, formularFuellen, formularStart,
  gespraechsZeile, quittungZeilen, rueckrufErlaubt, rueckrufSchnell, rueckrufZeiten, uebernehmenRumpf,
  type Ansicht, type EndeKurz, type ErgebnisRumpf, type Formular, type Rueckruf, type Wahl,
} from "./zustand";

/** Fragt den Anruf zwei Minuten lang alle 3 s ab, danach alle 15 s — wer hier sitzen bleibt, bekommt das Ergebnis der KI auch bei einem langen Gespräch. */
function useAnruf(callId: number | null) {
  const [anruf, setAnruf] = useState<DialerAnruf | null>(null);
  const [wartet, setWartet] = useState(0);
  useEffect(() => {
    setAnruf(null); setWartet(0);
    if (callId === null) return;
    let weg = false;
    let uhr = 0;
    const start = Date.now();
    const fragen = async () => {
      const r = await holen<DialerAnruf>(`${DIENST}/anruf/${callId}`);
      if (weg) return;
      const sek = (Date.now() - start) / 1000;
      if (r.ok) setAnruf(r.daten);
      setWartet(sek);
      const naechste = abfrageIn(r.ok ? r.daten : null, sek);
      if (naechste !== null) uhr = window.setTimeout(() => void fragen(), naechste);
    };
    void fragen();
    return () => { weg = true; window.clearTimeout(uhr); };
  }, [callId]);
  return { anruf, wartet, setAnruf };
}

const KOPF: Record<Ansicht, { titel: string; satz: string }> = {
  schreibt: { titel: "Die KI schreibt mit …", satz: "Du musst nicht warten. Ein Tipp speichert und öffnet den Nächsten." },
  vorschlag: { titel: "Das hat die KI gehört", satz: "Passt es? Ein Klick trägt alles ein." },
  niemand: { titel: "Nicht zustande gekommen", satz: "Ein Tipp speichert und öffnet den Nächsten." },
  technik: { titel: "Schon eingetragen", satz: "War es anders? Dann tipp auf das Richtige." },
  ohne: { titel: "Wie lief es?", satz: "Ein Tipp speichert und öffnet den Nächsten." },
  spaeter: { titel: "Kommt später", satz: "Die KI braucht länger. Sobald sie fertig ist, steht es hier. Bist du schon weiter, meldet es sich oben." },
  fertig: { titel: "Erledigt", satz: "Dieses Gespräch ist eingetragen." },
};
const HINWEIS_OHNE = "Ohne Aufzeichnung kann die KI nichts lesen. Trag das Ergebnis bitte selbst ein.";
const HINWEIS_FEHLER = "Die KI konnte das Gespräch gerade nicht lesen. Sie versucht es von selbst noch einmal.";

export interface Quittung {
  key: string; titel: string; zeilen: string[];
  /** Das Gespräch dazu — „Ändern“ öffnet genau dieses und berichtigt es, statt einen zweiten Anruf einzutragen. */
  callId: number | null;
  /** Die KI ist mit diesem Gespräch durch — es kommt nichts mehr nach. */
  kiFertig: boolean;
}
/** So oft sagt die Seite dem Server, dass das Gespräch noch vor ihm liegt. */
const OFFEN_TAKT_MS = 20_000;

/** Tag und Uhrzeit für den Rückruf: drei schnelle Knöpfe, dahinter die freie Wahl. */
function RueckrufWahl({ wert, uebernehmen, laeuft }: { wert: Rueckruf | null; uebernehmen: (r: Rueckruf) => void; laeuft: boolean }) {
  const jetzt = Date.now();
  const heute = berlinJetzt(jetzt).tag;
  const [frei, setFrei] = useState(false);
  const [tag, setTag] = useState(wert?.tag ?? tagPlus(heute, 1));
  const [zeit, setZeit] = useState(wert?.zeit ?? "10:00");
  const zeiten = rueckrufZeiten(tag, jetzt);
  const ruhetag = dialerRuhetag(tag);
  const gueltig = tag >= heute && tag <= tagPlus(heute, RUECKRUF_HOECHSTENS_TAGE) && (zeit === "" || zeiten.includes(zeit));
  return (
    <div className="cga-rueckruf" data-cga="rueckruf-wahl" role="group" aria-label="Wann zurückrufen?">
      <span className="cga-frage">Wann rufst du zurück?</span>
      <div className="cga-chips">
        {rueckrufSchnell(jetzt).map((s) => (
          <button key={s.key} type="button" className="cga-chip" disabled={laeuft} aria-pressed={wert?.tag === s.tag && wert?.zeit === s.zeit} onClick={() => uebernehmen({ tag: s.tag, zeit: s.zeit })}>{s.text}{dialerRuhetag(s.tag) ? ` (${dialerRuhetag(s.tag)})` : ""}</button>
        ))}
        <button type="button" className="cga-chip" aria-expanded={frei} disabled={laeuft} onClick={() => setFrei((v) => !v)}>Tag und Uhrzeit …</button>
      </div>
      {frei && (
        <div className="cga-rueckruf-frei">
          <label>Tag<input type="date" value={tag} min={heute} max={tagPlus(heute, RUECKRUF_HOECHSTENS_TAGE)} onChange={(e) => setTag(e.target.value)} /></label>
          <label>Uhrzeit
            <select value={zeit} onChange={(e) => setZeit(e.target.value)}>
              <option value="">egal</option>
              {zeiten.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </label>
          <button type="button" className="cga-knopf" disabled={!gueltig || laeuft} onClick={() => uebernehmen({ tag, zeit: zeit || null })}>Nehmen</button>
        </div>
      )}
      {frei && ruhetag && <p className="cga-leise"><i className="cga-punkt warn" aria-hidden="true" />{tagWort(tag, heute)} ist ein {ruhetag}. Passt das wirklich?</p>}
    </div>
  );
}

export function Nachbereitung({ callId, zeile, lead, ende, dauerSek, notizStart, live, spaeterRef, onNochmal, onFertig, onSpaeter, onGeaendert }: {
  /** null = Ergebnis ohne Anruf über diese Seite (eigenes Handy). */
  callId: number | null;
  zeile: DialerZeile;
  lead: DialerLead | null;
  ende: EndeKurz | null;
  dauerSek: number | null;
  notizStart: string;
  /** Das gerade beendete Gespräch — seine Notiz überlebt den Seitenwechsel. */
  live: boolean;
  /** Hier liegt „Später“, damit die Taste N denselben Weg geht wie der Knopf (samt Notiz). */
  spaeterRef: React.MutableRefObject<(() => void) | null>;
  /** Noch einmal wählen, wenn niemand abnahm. null = geht gerade nicht. */
  onNochmal: (() => void) | null;
  onFertig: (q: Quittung) => void;
  onSpaeter: (kiFertig: boolean) => void;
  onGeaendert: () => void;
}) {
  const { anruf, wartet, setAnruf } = useAnruf(callId);
  const gemerkt = dialer.formular(callId);
  const [f, setF] = useState<Formular>(() => gemerkt?.f ?? formularStart(notizStart));
  const [laeuft, setLaeuft] = useState<string | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [rueckrufAuf, setRueckrufAuf] = useState(false);
  const heute = berlinJetzt(Date.now()).tag;
  const ansicht: Ansicht = callId === null ? "ohne" : ansichtAus(anruf, wartet, ende);
  const mitKi = ansicht === "vorschlag";
  const ki = anruf?.ki ?? null;
  const kiFertig = callId === null || (!!anruf && anruf.kiStatus !== "wartet" && anruf.kiStatus !== "laeuft");
  // Der Lead hat die Mail am Telefon verlangt: „Übernehmen“ legt sie mit ab (nur als Entwurf), außer Justin nimmt den Haken weg. Nach einem
  // Nein oder „nicht mehr kontaktieren“ geht nichts mit. Vorher blieb sie zugeklappt liegen und war mit dem nächsten Lead vergessen.
  const [mailHand, setMailHand] = useState<MailFeld | null>(() => gemerkt?.mail ?? null);
  useEffect(() => { if (callId !== null) dialer.formularMerken(callId, { f, mail: mailHand }); }, [callId, f, mailHand]);
  const mail: MailFeld | null = mailHand ?? (ki?.mail ? { betreff: ki.mail.betreff, text: ki.mail.text, ablegen: true } : null);
  const mailLiegt = !!anruf?.erledigt.includes(DIALER_MAIL_LIEGT);
  const mailPasst = f.wahl !== "kein_interesse" && f.wahl !== "nummer_falsch" && !(ki?.keinKontakt && f.nachfassStoppen);
  const mailGehtMit = !!mail && mail.ablegen && !mailLiegt && mailPasst;
  const mailFehlt = ansicht === "fertig" && fehler !== null;
  const kopf = mailFehlt ? { titel: "Fast erledigt", satz: "Alles ist eingetragen. Nur die Mail fehlt noch." } : callId === null ? { titel: "Wie lief es?", satz: "Ein Tipp speichert und öffnet den Nächsten." } : KOPF[ansicht];
  const unterSatz = ansicht === "ohne" && callId !== null ? anruf?.kiHinweis || (anruf?.kiStatus === "fehler" ? HINWEIS_FEHLER : HINWEIS_OHNE)
    : (ansicht === "niemand" || ansicht === "spaeter") && anruf?.kiHinweis ? anruf.kiHinweis
    : ansicht === "vorschlag" && ki && ki.offen.length > 0 ? "Etwas ist offen geblieben. Lies es bitte kurz, dann übernimm den Rest."
    : ansicht === "technik" && anruf?.ergebnis ? `${DIALER_ERGEBNIS_TEXT[anruf.ergebnis.wert]}. ${kopf.satz}` : kopf.satz;

  useEffect(() => { if (anruf) setF((v) => formularFuellen(v, anruf)); }, [anruf]);
  // Nach dem Auflegen rückt der Block nach oben: Ergebnis, Rückruf, Notiz und der eine Knopf passen dann ohne Rollen ins Bild.
  const block = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (callId !== null) block.current?.scrollIntoView({ block: "start", behavior: ruhig() ? "auto" : "smooth" });
  }, [callId]);
  useEffect(() => { if (mailFehlt) block.current?.scrollIntoView({ block: "start", behavior: ruhig() ? "auto" : "smooth" }); }, [mailFehlt]);

  // ── Liegt das Gespräch gerade vor ihm? Alle 20 Sekunden ein Wort an den Server, beim Weggehen noch eines. „Später entscheiden“ sagt mehr: Dieses
  //    Gespräch entscheidet nur er. ──
  const spaeterMarke = useRef(false);
  useEffect(() => {
    if (callId === null) return;
    const pfad = `${DIENST}/anruf/${callId}/offen`;
    const da = () => { if (document.visibilityState === "visible") melden(pfad, { offen: true }); };
    da();
    const uhr = window.setInterval(da, OFFEN_TAKT_MS);
    return () => { window.clearInterval(uhr); melden(pfad, { offen: false, ...(spaeterMarke.current ? { spaeter: true } : {}) }); };
  }, [callId]);

  // ── Hat er bis eben mitgeschrieben, tippt er hier weiter: Der Cursor steht am Ende seiner Notiz, noch bevor der nächste Buchstabe kommt. ──
  const notizFeld = useRef<HTMLTextAreaElement | null>(null);
  useLayoutEffect(() => {
    const el = notizFeld.current;
    if (callId === null || !el || !dialer.schriebEben(callId)) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, [callId]);

  // Ein leeres Feld gilt vor der KI als unberührt — ihre Notiz darf hinein. Löscht Justin danach ihren Text, bleibt er weg.
  const notizSetzen = (text: string) => { setF((v) => ({ ...v, notiz: text, hand: { ...v.hand, notiz: mitKi || text.trim().length > 0 } })); if (live) dialer.notiz(text); };

  const ergebnisPfad = callId === null ? `${DIENST}/lead/${zeile.key}/ergebnis` : `${DIENST}/anruf/${callId}/ergebnis`;
  const buchen = async (art: string, pfad: string, rumpf: ErgebnisRumpf) => {
    if (laeuft) return;
    setLaeuft(art); setFehler(null);
    let j = await senden(pfad, rumpf);
    // Kennt der Server den Anruf nicht (die Zeile dazu fehlt), geht Justins Ergebnis nicht verloren: Es gehört dann direkt an den Lead.
    if (!j.ok && j.status === 404 && callId !== null && pfad === ergebnisPfad) j = await senden(`${DIENST}/lead/${zeile.key}/ergebnis`, rumpf);
    if (!j.ok) { setLaeuft(null); setFehler(j.error || "Das ließ sich nicht speichern."); return; }
    if (art === "uebernehmen" && mail && mailGehtMit) {
      const m = await senden(`${DIENST}/anruf/${callId}/entwurf`, { betreff: mail.betreff.trim(), text: mail.text.trim() });
      if (!m.ok) {
        // Alles andere ist eingetragen. Er bleibt hier, bis er die Mail gesehen hat — sonst fehlte sie, und niemand wüsste es.
        const frisch = await holen<DialerAnruf>(`${DIENST}/anruf/${callId}`);
        if (frisch.ok) setAnruf(frisch.daten);
        setLaeuft(null); setFehler(`Eingetragen. Nur der Mail-Entwurf ging nicht: ${m.error ?? "bitte noch einmal versuchen."}`);
        onGeaendert();
        return;
      }
      j = m;
    }
    setLaeuft(null);
    if (callId !== null) dialer.formularVergessen(callId);
    onFertig({ key: zeile.key, titel: titelVon(zeile), zeilen: quittungZeilen(j, rumpf, heute), kiFertig, callId });
  };
  const schnell = (w: Wahl, r: Rueckruf | null) => void buchen(w, ergebnisPfad, ergebnisRumpf(w, f.notiz, r));

  const waehlen = (w: Wahl) => {
    setFehler(null);
    if (!mitKi) {
      if (w === "rueckruf") {
        // Wieder zugeklappt heißt: doch nicht gewählt — sonst hielte die KI das für Justins Entscheidung.
        const auf = !rueckrufAuf;
        setRueckrufAuf(auf);
        setF((v) => ({ ...v, wahl: auf ? "rueckruf" : null, hand: { ...v.hand, wahl: auf } }));
        return;
      }
      setRueckrufAuf(false);
      schnell(w, null);
      return;
    }
    setF((v) => ({ ...v, wahl: w, hand: { ...v.hand, wahl: true } }));
    setRueckrufAuf(w === "rueckruf" && !f.rueckruf);
  };
  const rueckrufNehmen = (r: Rueckruf) => {
    if (!mitKi) { schnell("rueckruf", r); return; }
    setF((v) => ({ ...v, rueckruf: r, wahl: rueckrufErlaubt(v.wahl) ? v.wahl : "rueckruf", hand: { ...v.hand, rueckruf: true } }));
    setRueckrufAuf(false);
  };
  const uebernehmen = () => {
    const fehlt = formularFehlt(f);
    const rumpf = uebernehmenRumpf(f);
    if (!rumpf || fehlt) { setFehler(fehlt); return; }
    void buchen("uebernehmen", `${DIENST}/anruf/${callId}/uebernehmen`, { ...rumpf });
  };

  /** Ohne Ergebnis weiter. Was Justin selbst geschrieben hat, kommt vorher an den Lead — klappt das nicht, bleibt er hier. */
  const spaeter = async () => {
    if (laeuft) return;
    if (callId !== null && ansicht !== "fertig" && f.hand.notiz && f.notiz.trim().length > 1) {
      setLaeuft("spaeter"); setFehler(null);
      const j = await notizSichern(zeile, f.notiz.trim());
      setLaeuft(null);
      if (!j.ok) { setFehler(`Die Notiz ist noch nicht gespeichert. ${j.error ?? ""}`.trim()); return; }
      if (live) dialer.notiz("");
      // Sie steht jetzt am Lead: Kommt er zu diesem Gespräch zurück, darf sie nicht noch einmal mitgehen.
      dialer.formularMerken(callId, { f: { ...f, notiz: "", hand: { ...f.hand, notiz: false } }, mail: mailHand });
    }
    spaeterMarke.current = mitKi;
    onSpaeter(kiFertig);
  };
  useEffect(() => { spaeterRef.current = () => void spaeter(); return () => { spaeterRef.current = null; }; });

  const wahlen = useMemo(() => (f.wahl === "termin" || ki?.ergebnis === "erreicht_termin" ? [...WAHLEN, WAHL_TERMIN] : [...WAHLEN]), [f.wahl, ki]);
  /** Schon übernommen und doch falsch? Dann zeigt „Ergebnis ändern“ die Wahl noch einmal — jeder Tipp berichtigt dieses eine Gespräch. */
  const [aendern, setAendern] = useState(false);
  const ruht = useRuht();
  const nachfassZeigen = mitKi && (ki?.keinKontakt || ((f.wahl === "kein_interesse" || f.wahl === "nummer_falsch") && !!lead?.nachfass?.laeuft));

  return (
    <section ref={block} className={`cga-nach ${ansicht}`} data-cga="nachbereitung" data-ansicht={ansicht} aria-label="Nach dem Gespräch">
      <header className="cga-nach-kopf">
        <span className="cga-auge hell">{callId === null ? "Ohne Anruf" : gespraechsZeile(dauerSek ?? anruf?.dauerSek ?? null, ende ? ende.verbunden : true)} · {titelVon(zeile)}</span>
        <h3 aria-live="polite">{kopf.titel}{ansicht === "schreibt" && <span className="cga-welle" aria-hidden="true"><i /><i /><i /><i /><i /></span>}</h3>
        <p data-volltext>{unterSatz}</p>
      </header>

      <div className="cga-nach-koerper">
        {anruf && anruf.erledigt.length > 0 && <Haken zeilen={anruf.erledigt} />}
        {ki && ki.offen.length > 0 && ansicht !== "fertig" && (
          <ul className="cga-auffaellig offen" data-cga="offen" role="status">{ki.offen.map((o, i) => <li key={i} data-volltext><i className="cga-punkt warn" aria-hidden="true" /><span>{o}</span></li>)}</ul>
        )}

        {ansicht === "fertig" && !aendern && !mailFehlt && callId !== null && <p><button type="button" className="cga-text" onClick={() => setAendern(true)} data-cga="aendern">Ergebnis ändern</button></p>}
        {(ansicht !== "fertig" || aendern) && (
          <>
            <div className="cga-chips ergebnis" role="group" aria-label="Ergebnis" data-cga="ergebnis">
              {wahlen.map((w) => (
                <button key={w.key} type="button" className="cga-chip" aria-pressed={f.wahl === w.key} aria-busy={laeuft === w.key || undefined} disabled={laeuft !== null} onClick={() => waehlen(w.key)}>{w.text}</button>
              ))}
            </div>
            {mitKi && ki?.beleg && !f.hand.wahl && <Beleg text={ki.beleg} />}
            {mitKi && !ki?.sicher && ki?.offen.length === 0 && !f.hand.wahl && <p className="cga-leise"><i className="cga-punkt warn" aria-hidden="true" />Die KI ist sich nicht sicher. Schau kurz drauf.</p>}

            {rueckrufAuf && <RueckrufWahl wert={f.rueckruf} uebernehmen={rueckrufNehmen} laeuft={laeuft !== null} />}
            {mitKi && !rueckrufAuf && rueckrufErlaubt(f.wahl) && f.rueckruf && (
              <div className="cga-vorschlag-zeile" data-cga="rueckruf">
                <div><b>{f.wahl === "termin" ? "Genannt war" : "Rückruf"} {tagWort(f.rueckruf.tag, heute)}{f.rueckruf.zeit ? `, ${f.rueckruf.zeit} Uhr` : ""}{dialerRuhetag(f.rueckruf.tag, zeile.land) ? ` · ${dialerRuhetag(f.rueckruf.tag, zeile.land)}, wirklich?` : ""}</b>
                  {ki?.rueckruf && !f.hand.rueckruf && <Beleg text={ki.rueckruf.beleg} />}
                  {f.wahl === "termin" && <small>Steht der Termin noch nicht im Kalender, wird daraus dein Rückruf.</small>}</div>
                <span className="cga-reihe">
                  {f.wahl === "termin" && lead?.officeLink?.startsWith("/") && <Link href={lead.officeLink} className="cga-text" data-cga="termin-eintragen">Termin eintragen</Link>}
                  <button type="button" className="cga-text" onClick={() => setRueckrufAuf(true)}>Ändern</button>
                  <button type="button" className="cga-text sacht" onClick={() => setF((v) => ({ ...v, rueckruf: null, wahl: v.wahl === "rueckruf" ? "interesse" : v.wahl, hand: { ...v.hand, rueckruf: true, wahl: true } }))}>Ohne</button>
                </span>
              </div>
            )}

            <label className="cga-feld">
              <span>Notiz{mitKi && !f.hand.notiz ? " (von der KI)" : ""}</span>
              <textarea ref={notizFeld} rows={mitKi ? 4 : 2} value={f.notiz} onChange={(e) => notizSetzen(e.target.value)} placeholder="Wenn du magst: ein Satz dazu." data-cga="notiz" />
            </label>
            {mitKi && f.hand.notiz && ki?.notiz && !f.notiz.includes(ki.notiz) && (
              <button type="button" className="cga-text" onClick={() => notizSetzen(`${f.notiz.trim()}${f.notiz.trim() ? "\n\n" : ""}${ki.notiz}`)}>Notiz der KI dazunehmen</button>
            )}

            {mitKi && ki && ki.aufgaben.length > 0 && (
              <fieldset className="cga-aufgaben" data-cga="aufgaben">
                <legend>Aufgaben für dich</legend>
                {ki.aufgaben.map((a, i) => (
                  <label key={i} className="cga-haken">
                    <input type="checkbox" checked={f.aufgaben.includes(i)}
                           onChange={(e) => setF((v) => ({ ...v, aufgaben: e.target.checked ? [...v.aufgaben, i] : v.aufgaben.filter((x) => x !== i), hand: { ...v.hand, aufgaben: true } }))} />
                    <span><b>{a.titel}</b>{a.faellig && <small> bis {tagWort(a.faellig, heute)}</small>}<Beleg text={a.beleg} /></span>
                  </label>
                ))}
              </fieldset>
            )}
            {nachfassZeigen && (
              <label className="cga-haken" data-cga="nachfass-stoppen">
                <input type="checkbox" checked={f.nachfassStoppen} onChange={(e) => setF((v) => ({ ...v, nachfassStoppen: e.target.checked, hand: { ...v.hand, nachfass: true } }))} />
                <span><b>{ki?.keinKontakt ? "Nicht mehr kontaktieren" : "Nachfass-Mails stoppen"}</b>{ki?.keinKontakt && <small className="cga-beleg">Er hat es am Telefon verlangt. Sperrt den Kontakt fürs ganze Team und stoppt die Nachfass-Mails.</small>}</span>
              </label>
            )}
          </>
        )}

        {mitKi && ki?.website && <WebsiteVorschlag url={ki.website} leadKey={zeile.key} onGeaendert={onGeaendert} />}
        {callId !== null && ki?.mail && mail && (mitKi || ansicht === "fertig") && (
          <MailVorschlag key={`mail-${callId}`} callId={callId} mail={mail} warum={ki.mail.warum} an={lead?.email ?? null} setzen={setMailHand} liegt={mailLiegt} mitHaken={mitKi && mailPasst}
                         gescheitert={mailFehlt}
                         onAbgelegt={(e) => { setFehler(null); if (e && anruf) setAnruf({ ...anruf, erledigt: e }); onGeaendert(); }} />
        )}
        {ki?.whatsapp && (mitKi || ansicht === "fertig") && <WhatsappVorschlag text={ki.whatsapp.text} warum={ki.whatsapp.warum} nummer={zeile.waehlbar} />}

        {fehler && <p className="cga-fehler" role="alert">{fehler}</p>}
        <footer className="cga-nach-fuss">
          {mitKi && <button type="button" className="cga-knopf voll gross" disabled={laeuft !== null} onClick={uebernehmen} data-cga="uebernehmen">{laeuft === "uebernehmen" ? "Trägt ein …" : "Übernehmen und weiter"}</button>}
          {(ansicht === "fertig" || ansicht === "technik") && <button type="button" className="cga-knopf voll gross" disabled={laeuft !== null} onClick={() => void spaeter()} data-cga="naechster">Weiter zum Nächsten</button>}
          {onNochmal && (ansicht === "niemand" || ansicht === "technik") && <button type="button" className="cga-knopf" disabled={laeuft !== null} data-ruht={ruht ? "1" : undefined} onClick={onNochmal} data-cga="nochmal">Noch einmal anrufen</button>}
          {ansicht !== "fertig" && ansicht !== "technik" && (
            <button type="button" className="cga-text sacht" disabled={laeuft !== null} onClick={() => void spaeter()} data-cga="spaeter"
                    title={callId === null ? undefined : "Das Protokoll kommt von selbst in den Verlauf. Was offen bleibt, steht oben in der Leiste."}>
              {callId === null ? "Abbrechen" : mitKi ? "Später entscheiden" : "Weiter ohne Ergebnis"}
            </button>
          )}
        </footer>

        {anruf?.protokoll && (
          <details className="cga-falte">
            <summary>Protokoll</summary>
            <p className="cga-langtext" data-volltext>{anruf.protokoll}</p>
          </details>
        )}
      </div>
    </section>
  );
}

export function Haken({ zeilen }: { zeilen: string[] }) {
  return (
    <ul className="cga-hakenliste" data-cga="erledigt">
      {zeilen.map((z, i) => <li key={`${i}-${z}`}><ZeichenHaken size={14} />{z}</li>)}
    </ul>
  );
}

/** Der wörtliche Satz aus dem Gespräch — jede Handlung der KI hat einen. */
function Beleg({ text }: { text: string }) {
  return <q className="cga-beleg" data-volltext>{text.replace(/^[„"“»]|[“"”«]$/g, "")}</q>;
}

function WebsiteVorschlag({ url, leadKey, onGeaendert }: { url: string; leadKey: string; onGeaendert: () => void }) {
  const [stand, setStand] = useState<{ gut: boolean; text: string } | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const ziel = webAdresse(url);
  if (!ziel) return null;
  const eintragen = async () => {
    setLaeuft(true);
    const j = await senden(`${DIENST}/lead/${leadKey}/website`, { aktion: "eintragen", url: ziel });
    setLaeuft(false);
    setStand({ gut: j.ok, text: j.ok ? "Eingetragen." : j.error || "Das ließ sich nicht speichern." });
    if (j.ok) onGeaendert();
  };
  return (
    <div className="cga-vorschlag-zeile">
      <div><b>Nannte die Website {url.replace(/^https?:\/\//, "")}</b><small>Gesprochene Adressen sind oft ungenau. Bitte kurz ansehen.</small></div>
      <span className="cga-reihe">
        <a className="cga-text" href={ziel} target="_blank" rel="noopener noreferrer">Ansehen ↗</a>
        {stand ? <small role="status" className={stand.gut ? "" : "cga-fehler"}>{stand.text}</small> : <button type="button" className="cga-text" disabled={laeuft} onClick={() => void eintragen()}>Eintragen</button>}
      </span>
    </div>
  );
}

function MailVorschlag({ callId, mail, warum, an, setzen, liegt, mitHaken, gescheitert, onAbgelegt }: {
  callId: number; mail: MailFeld; warum: string; an: string | null; setzen: (m: MailFeld) => void; liegt: boolean;
  /** Der Haken entscheidet, ob „Übernehmen“ sie mit ablegt. Danach (oder nach einem Nein) bleibt nur der Knopf. */
  mitHaken: boolean;
  gescheitert: boolean;
  onAbgelegt: (erledigt: string[] | null) => void;
}) {
  const [laeuft, setLaeuft] = useState(false);
  const [auf, setAuf] = useState(false);
  // Ging der Entwurf beim „Übernehmen“ nicht, steht die Mail offen da — mit dem Knopf für den zweiten Versuch.
  useEffect(() => { if (gescheitert) setAuf(true); }, [gescheitert]);
  const [stand, setStand] = useState<{ gut: boolean; text: string } | null>(null);
  const ablegen = async () => {
    setLaeuft(true); setStand(null);
    const j = await senden(`${DIENST}/anruf/${callId}/entwurf`, { betreff: mail.betreff.trim(), text: mail.text.trim() });
    setLaeuft(false);
    setStand({ gut: j.ok, text: j.ok ? j.meldung || "Liegt als Entwurf in js@fiaon.com. Gesendet wird nichts." : j.error || "Der Entwurf ließ sich nicht anlegen." });
    if (j.ok) onAbgelegt(Array.isArray(j.erledigt) ? j.erledigt.map(String) : null);
  };
  const fertig = liegt || stand?.gut === true;
  return (
    <div className="cga-mail" data-cga="mail">
      {mitHaken && !fertig ? (
        <label className="cga-haken">
          <input type="checkbox" checked={mail.ablegen} onChange={(e) => setzen({ ...mail, ablegen: e.target.checked })} data-cga="mail-haken" />
          <span><b>Mail als Entwurf in Gmail ablegen</b><small className="cga-beleg">{warum || mail.betreff}</small></span>
        </label>
      ) : <p className="cga-mail-titel"><b>{fertig ? "Mail liegt als Entwurf in Gmail" : "Mail vorbereitet"}</b>{!fertig && warum && <small className="cga-beleg">{warum}</small>}</p>}
      <details className="cga-falte vorschlag" open={auf} onToggle={(e) => setAuf(e.currentTarget.open)}>
        <summary><span>{fertig ? "Mail lesen" : "Mail lesen und ändern"}</span></summary>
        <div className="cga-falte-inhalt">
          {an && <p className="cga-leise">An {an}</p>}
          <label className="cga-feld"><span>Betreff</span><input type="text" value={mail.betreff} disabled={fertig} onChange={(e) => setzen({ ...mail, betreff: e.target.value })} /></label>
          <label className="cga-feld"><span>Text</span><textarea rows={9} value={mail.text} disabled={fertig} onChange={(e) => setzen({ ...mail, text: e.target.value })} /></label>
          <div className="cga-reihe">
            <button type="button" className="cga-knopf" disabled={laeuft || !mail.betreff.trim() || !mail.text.trim() || fertig} onClick={() => void ablegen()} data-cga="entwurf">{laeuft ? "Legt ab …" : fertig ? "Liegt in Gmail" : "Jetzt ablegen"}</button>
            {stand && <small role="status" className={stand.gut ? "" : "cga-fehler"}>{stand.text}</small>}
          </div>
        </div>
      </details>
    </div>
  );
}

function WhatsappVorschlag({ text, warum, nummer }: { text: string; warum: string; nummer: string | null }) {
  const [kopiert, setKopiert] = useState(false);
  const kopieren = async () => { try { await navigator.clipboard.writeText(text); setKopiert(true); } catch { setKopiert(false); } };
  return (
    <details className="cga-falte vorschlag" data-cga="whatsapp">
      <summary><span>WhatsApp vorbereitet</span><small>{warum}</small></summary>
      <div className="cga-falte-inhalt">
        <p className="cga-langtext" data-volltext>{text}</p>
        <div className="cga-reihe">
          <button type="button" className="cga-knopf" onClick={() => void kopieren()}>{kopiert ? "Kopiert" : "Text kopieren"}</button>
          {nummer && <Link href={`/chef/s/whatsapp?nummer=${encodeURIComponent(nummer.replace(/\D/g, ""))}`} className="cga-text">WhatsApp öffnen</Link>}
        </div>
      </div>
    </details>
  );
}
