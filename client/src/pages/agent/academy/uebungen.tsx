// ═══════════════════════════════════════════════════════════════════════════
// FIAON Academy — Übungen: Einwand-Trainer, Anruf-Simulator, Rechner
// (Löschfrist, Verjährung, Inkassokosten – Logik aus den öffentlichen
// Werkzeugen), Fallstudie, Kapiteltest (23.08.2026, Plan §11)
// E-567 (09.12.2026): neuer Office-Stil (hell, ohne Blau, Farbe nur als Punkt). Netzfehler hängen nichts mehr auf
// (Knöpfe kommen zurück, der Grund steht da); ein Kapiteltest, der nicht gespeichert wurde, zeigt nie „Nicht bestanden“.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Send, PhoneOff, RotateCcw, ChevronLeft, ChevronRight, Star, BookOpen, Lock } from "lucide-react";
import { api } from "../shared";
import { istHandy, ohneBewegung, useMeldung } from "../office-neu/bausteine";
import { Haken, Skelett, insBild, obenInsBild, useKarteZeigen } from "./raum";
import type { Einwand, Fall, Frage, RechnerArt, RechnerErgebnis } from "./typen";

const BEWERTUNG = { gut: { text: "Gut", farbe: "gruen" }, mittel: { text: "Geht", farbe: "warn" }, schlecht: { text: "Schadet", farbe: "rot" } } as const;

// ── Einwand-Trainer ───────────────────────────────────────────────────────
export function EinwandTrainer({ einwaende, fertig, sendet, onFertig }: { einwaende: Einwand[]; fertig: boolean; sendet?: boolean; onFertig: (e: any) => void }) {
  const reihenfolge = useMemo(() => einwaende.map((e) => { const idx = e.antworten.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx; }), [einwaende]);
  const [aktiv, setAktiv] = useState(0);
  const [wahl, setWahl] = useState<Record<number, number>>({});
  const e = einwaende[aktiv];
  const gewaehlt = wahl[aktiv];
  const beantwortet = Object.keys(wahl).length;
  const punkte = Object.entries(wahl).reduce((s, [i, a]) => s + (einwaende[Number(i)].antworten[a].bewertung === "gut" ? 1 : 0), 0);
  const alle = beantwortet === einwaende.length;
  // Neuer Einwand: erst die Aussage des Kunden lesen, dann antworten — der Kopf der Übung steht nach dem Wechsel im Bild.
  const rahmenRef = useRef<HTMLDivElement>(null);
  const titelRef = useRef<HTMLHeadingElement>(null);
  useKarteZeigen(aktiv, rahmenRef, titelRef);
  return (
    <div className="r-academy-einwand" ref={rahmenRef}>
      <div className="r-academy-einwand-kopf"><span>Einwand {aktiv + 1} von {einwaende.length}</span><span>{punkte} gut · {beantwortet} beantwortet</span></div>
      <div className="r-academy-einwand-spur" role="group" aria-label="Einwände">
        {einwaende.map((_, i) => {
          const b = wahl[i] !== undefined ? einwaende[i].antworten[wahl[i]].bewertung : null;
          return (
            <button key={i} type="button" className={`r-academy-spur-punkt${i === aktiv ? " an" : ""}${b ? ` ${b}` : ""}`} aria-current={i === aktiv ? "step" : undefined}
                    onClick={() => setAktiv(i)} aria-label={`Einwand ${i + 1}${b ? ` – ${BEWERTUNG[b].text}` : ""}`} title={`Einwand ${i + 1}`}><i aria-hidden="true" /></button>
          );
        })}
      </div>
      <div className="r-academy-uebung-karte" key={aktiv}>
        <small className="r-academy-feldname">Der Kunde sagt</small>
        <h3 ref={titelRef} tabIndex={-1}>{e.einwand}</h3>
        {e.kontext && <p className="r-academy-einwand-kontext">{e.kontext}</p>}
        <div className="r-academy-antworten">
          {reihenfolge[aktiv].map((ai) => { const a = e.antworten[ai]; const offen = gewaehlt !== undefined; return (
            <button key={ai} type="button" disabled={offen} aria-pressed={gewaehlt === ai} className={`r-academy-antwort${offen ? ` zeig-${a.bewertung}` : ""}${gewaehlt === ai ? " gewaehlt" : ""}`} onClick={() => setWahl({ ...wahl, [aktiv]: ai })}>
              <span className="r-academy-antwort-text">{a.text}</span>
              {offen && <span className="on-marke-chip r-academy-bewertung"><i className={`on-punkt-farbe ${BEWERTUNG[a.bewertung].farbe}`} aria-hidden="true" />{BEWERTUNG[a.bewertung].text}{gewaehlt === ai ? " · deine Wahl" : ""}</span>}
              {offen && <span className="r-academy-begruendung">{a.begruendung}</span>}
            </button>
          ); })}
        </div>
        <div className="r-academy-uebung-nav">
          <button type="button" className="on-leise-knopf" disabled={aktiv === 0} onClick={() => setAktiv(aktiv - 1)}><ChevronLeft size={16} aria-hidden="true" />Zurück</button>
          <span />
          <button type="button" className="on-knopf" disabled={aktiv === einwaende.length - 1 || gewaehlt === undefined} onClick={() => setAktiv(aktiv + 1)}>Nächster Einwand<ChevronRight size={16} aria-hidden="true" /></button>
        </div>
      </div>
      <div className="r-academy-uebung-fuss">
        {fertig ? <p className="on-gut r-academy-gut"><Haken />Trainer abgeschlossen</p> : <button type="button" className="on-knopf" disabled={!alle || sendet} aria-busy={sendet || undefined} onClick={() => onFertig({ punkte, gesamt: einwaende.length })}>{sendet ? "Speichert …" : `Trainer abschließen (${punkte} von ${einwaende.length} gut)`}</button>}
        {!alle && !fertig && <small>Alle {einwaende.length} Einwände beantworten – dann abschließen. Dein Ergebnis wird gespeichert.</small>}
      </div>
    </div>
  );
}

// ── Anruf-Simulator ───────────────────────────────────────────────────────
interface Szenario { key: string; titel: string; beschreibung: string; ziel: string }
interface Nachricht { rolle: "kunde" | "manager"; text: string }
interface Bewertung { note: number; staerken: string[]; schwaechen: string[]; text: string; wortregelVerstoesse: string[] }

export function Simulator({ fertig, onFertig }: { fertig: boolean; onFertig: (e: any) => void }) {
  const [szenarien, setSzenarien] = useState<Szenario[]>([]);
  const [szenLaedt, setSzenLaedt] = useState(true);
  const [szenFehler, setSzenFehler] = useState<string | null>(null);
  const [szenario, setSzenario] = useState<Szenario | null>(null);
  const [verlauf, setVerlauf] = useState<Nachricht[]>([]);
  const [eingabe, setEingabe] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [bewertung, setBewertung] = useState<Bewertung | null>(null);
  const ende = useRef<HTMLDivElement>(null);
  const melden = useMeldung();
  /** Netzfehler: der Grund steht über dem Eingabefeld UND als Meldung im Bild. */
  const netzFehler = (t: string) => { setFehler(t); melden(t, "fehler"); };
  const szenarienLaden = () => {
    setSzenLaedt(true); setSzenFehler(null);
    api("/agent/academy/szenarien")
      .then((r) => { if (r.ok) setSzenarien(r.json.szenarien); else setSzenFehler(String(r.json?.error || "Die Szenarien ließen sich nicht laden.")); })
      .catch(() => setSzenFehler("Keine Verbindung zum Server."))
      .finally(() => setSzenLaedt(false));
  };
  useEffect(() => { szenarienLaden(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { ende.current?.scrollIntoView({ behavior: ohneBewegung() ? "auto" : "smooth", block: "nearest" }); }, [verlauf, bewertung]);

  const starten = async (s: Szenario) => {
    setSzenario(s); setVerlauf([]); setBewertung(null); setFehler(null); setLaedt(true);
    try {
      const r = await api("/agent/academy/simulator", { method: "POST", body: JSON.stringify({ szenario: s.key, nachrichten: [] }) });
      if (r.ok) setVerlauf([{ rolle: "kunde", text: r.json.antwort }]); else setFehler(r.json?.error || "Der Simulator ist gerade nicht erreichbar.");
    } catch { netzFehler("Keine Verbindung zum Server – bitte noch einmal starten."); }
    setLaedt(false);
  };
  const senden = async () => {
    const text = eingabe.trim(); if (!text || !szenario || laedt) return;
    const neu: Nachricht[] = [...verlauf, { rolle: "manager", text }];
    setVerlauf(neu); setEingabe(""); setLaedt(true); setFehler(null);
    try {
      const r = await api("/agent/academy/simulator", { method: "POST", body: JSON.stringify({ szenario: szenario.key, nachrichten: neu }) });
      if (r.ok) setVerlauf([...neu, { rolle: "kunde", text: r.json.antwort }]); else setFehler(r.json?.error || "Der KI-Kunde antwortet gerade nicht.");
    } catch { netzFehler("Keine Verbindung zum Server – der Kunde hat deine Nachricht nicht bekommen."); }
    setLaedt(false);
  };
  const beenden = async () => {
    if (!szenario || laedt) return;
    setLaedt(true); setFehler(null);
    try {
      const r = await api("/agent/academy/simulator", { method: "POST", body: JSON.stringify({ szenario: szenario.key, nachrichten: verlauf, beenden: true }) });
      if (r.ok) { setBewertung(r.json.bewertung); if (!fertig && r.json.bewertung.note <= 3) onFertig({ szenario: szenario.key, note: r.json.bewertung.note, punkte: 6 - r.json.bewertung.note, gesamt: 5, nachrichten: verlauf.length }); }
      else setFehler(r.json?.error || "Die Bewertung ist gerade nicht möglich.");
    } catch { netzFehler("Keine Verbindung zum Server – die Bewertung ist gerade nicht möglich."); }
    setLaedt(false);
  };

  if (!szenario) return (
    <div className="r-academy-sim-wahl">
      {szenLaedt && <Skelett zeilen={2} hoehe={104} />}
      {!szenLaedt && szenFehler && (
        <div className="r-academy-sim-fehler" role="alert">
          <p className="on-fehlertext">{szenFehler}</p>
          <button type="button" className="on-leise-knopf klein" onClick={() => szenarienLaden()}>Nochmal laden</button>
        </div>
      )}
      {szenarien.map((s) => <button key={s.key} type="button" className="r-academy-sim-szenario" onClick={() => starten(s)}><b>{s.titel}</b><p>{s.beschreibung}</p><small>Dein Ziel: {s.ziel}</small></button>)}
      {fertig && <p className="on-gut r-academy-gut"><Haken />Simulator abgeschlossen – du kannst weiter üben.</p>}
    </div>
  );
  return (
    <div className="r-academy-sim">
      <div className="r-academy-sim-kopf">
        <div><small className="r-academy-feldname">Szenario</small><b>{szenario.titel}</b></div>
        <button type="button" className="on-leise-knopf klein" onClick={() => { setSzenario(null); setVerlauf([]); setBewertung(null); }}><RotateCcw size={14} aria-hidden="true" />Anderes Szenario</button>
      </div>
      <p className="r-academy-sim-ziel"><b>Dein Ziel:</b> {szenario.ziel}</p>
      <div className="r-academy-sim-verlauf" aria-live="polite">
        {verlauf.map((n, i) => <div key={i} className={`r-academy-sim-blase ${n.rolle}`}><small>{n.rolle === "kunde" ? "Kunde" : "Du"}</small><p>{n.text}</p></div>)}
        {laedt && !bewertung && <div className="r-academy-sim-blase kunde tippt" aria-label="Der Kunde schreibt"><small>Kunde</small><p><span /><span /><span /></p></div>}
        {bewertung && (
          <div className="r-academy-sim-bewertung">
            <div className="r-academy-sim-note">
              <b>Note {bewertung.note}</b>
              <span className="r-academy-sterne" role="img" aria-label={`${6 - bewertung.note} von 5 Sternen`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} fill={n <= 6 - bewertung.note ? "currentColor" : "none"} aria-hidden="true" />)}</span>
              <small>{bewertung.note <= 2 ? "Sehr gut" : bewertung.note === 3 ? "Bestanden" : "Noch einmal üben"}</small>
            </div>
            <p>{bewertung.text}</p>
            <div className="r-academy-sim-spalten">
              <div><b><i className="on-punkt-farbe gruen" aria-hidden="true" />Stärken</b><ul>{bewertung.staerken.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
              <div><b><i className="on-punkt-farbe warn" aria-hidden="true" />Schwächen</b><ul>{bewertung.schwaechen.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
            </div>
            {bewertung.wortregelVerstoesse.length > 0 && <p className="r-academy-pruefzeile rot"><i className="on-punkt-farbe rot" aria-hidden="true" />Wortregel-Verstöße: {bewertung.wortregelVerstoesse.join(" · ")}</p>}
            <div className="r-academy-uebung-nav"><button type="button" className="on-knopf" onClick={() => starten(szenario)}><RotateCcw size={14} aria-hidden="true" />Noch einmal</button><span>Ein anderes Szenario wählst du oben.</span></div>
          </div>
        )}
        <div ref={ende} />
      </div>
      {fehler && <p className="on-fehlertext" role="alert">{fehler}</p>}
      {!bewertung && (
        <div className="r-academy-sim-eingabe">
          <label className="on-nur-leser" htmlFor="r-academy-sim-feld">Was sagst du dem Kunden?</label>
          {/* Am Rechner sendet Enter (Shift+Enter = neue Zeile). Am Handy gibt es kein Shift — dort macht Enter eine neue Zeile, gesendet wird mit „Sagen“. */}
          <textarea id="r-academy-sim-feld" className="on-eingabe" value={eingabe} onChange={(e) => setEingabe(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !istHandy()) { e.preventDefault(); senden(); } }}
                    placeholder={istHandy() ? "Was sagst du?" : "Was sagst du? (Enter sendet, Shift+Enter neue Zeile)"} rows={2} disabled={laedt} />
          <button type="button" className="on-knopf" onClick={senden} disabled={laedt || !eingabe.trim()}><Send size={15} aria-hidden="true" />Sagen</button>
          <button type="button" className="on-leise-knopf" onClick={beenden} disabled={laedt || verlauf.length < 3} title="Gespräch beenden und bewerten lassen"><PhoneOff size={15} aria-hidden="true" />Beenden</button>
        </div>
      )}
      {!bewertung && verlauf.length < 3 && <small className="r-academy-uebung-hinweis">„Beenden“ geht ab drei Nachrichten – dann bekommst du deine Bewertung. Ab Note 3 gilt die Übung als geschafft.</small>}
    </div>
  );
}

// ── Rechner ───────────────────────────────────────────────────────────────
const tage = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86400000);
const plusMonate = (d: Date, m: number) => { const x = new Date(d); x.setMonth(x.getMonth() + m); return x; };
const fmt = (d: Date) => d.toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric" });
const iso = (d: Date) => d.toLocaleDateString("sv-SE");
const parse = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + "T12:00:00") : null);
const jahresende = (d: Date, plusJahre: number) => new Date(d.getFullYear() + plusJahre, 11, 31, 23, 59, 59);
const euro = (n: number) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const zahl = (s: string) => { const n = parseFloat(String(s).replace(/\./g, "").replace(",", ".")); return isFinite(n) && n >= 0 ? n : 0; };
const TABELLE: [number, number][] = [[500, 49], [1000, 88], [1500, 127], [2000, 166], [3000, 222], [4000, 278], [5000, 334], [6000, 390], [7000, 446], [8000, 502], [9000, 558], [10000, 614], [13000, 666], [16000, 718], [19000, 770], [22000, 822], [25000, 874], [30000, 955], [35000, 1036], [40000, 1117], [45000, 1198], [50000, 1279]];
const gebuehr10 = (wert: number) => { for (const [bis, g] of TABELLE) if (wert <= bis) return g; return 1279 + Math.ceil((wert - 50000) / 15000) * 110; };

export function Rechner({ rechner, aufgabe, fertig, sendet, onFertig }: { sendet?: boolean; rechner: RechnerArt; aufgabe: { text: string; erwartet: string; pruefe: (e: RechnerErgebnis) => boolean }; fertig: boolean; onFertig: (e: any) => void }) {
  const [ergebnis, setErgebnis] = useState<RechnerErgebnis | null>(null);
  const geloest = !!ergebnis && aufgabe.pruefe(ergebnis);
  return (
    <div className="r-academy-rechner">
      <div className="r-academy-aufgabe"><small className="r-academy-feldname">Aufgabe</small><p>{aufgabe.text}</p></div>
      <div className="r-academy-uebung-karte r-academy-rechner-karte">
        {rechner === "loeschfrist" && <Loeschfrist onErgebnis={setErgebnis} />}
        {rechner === "verjaehrung" && <Verjaehrung onErgebnis={setErgebnis} />}
        {rechner === "inkassokosten" && <Inkassokosten onErgebnis={setErgebnis} />}
      </div>
      <div className="r-academy-uebung-fuss">
        {fertig ? <p className="on-gut r-academy-gut"><Haken />Übung abgeschlossen</p>
          : geloest ? <button type="button" className="on-knopf" disabled={sendet} aria-busy={sendet || undefined} onClick={() => onFertig({ rechner, ergebnis, punkte: 1, gesamt: 1 })}>{sendet ? "Speichert …" : "Stimmt – Übung abschließen"}</button>
          : <small><i className="on-punkt-farbe still" aria-hidden="true" /> Erwartet: {aufgabe.erwartet}</small>}
      </div>
    </div>
  );
}

/** Ergebnis eines Rechners: neutral, die Lage steht als kleiner Punkt davor. */
function Ergebnis({ ton, stufe, children }: { ton: "rot" | "gruen" | "warn" | "blau"; stufe: string; children: ReactNode }) {
  return <div className="r-academy-rc-ergebnis" role="status"><span className="on-marke-chip"><i className={`on-punkt-farbe ${ton}`} aria-hidden="true" />{stufe}</span>{children}</div>;
}

type LfArt = "erledigt" | "offen" | "titel" | "rsb" | "anfrage" | "konto";
const LF_ARTEN: { wert: LfArt; label: string }[] = [{ wert: "erledigt", label: "Erledigte Forderung (bezahlt)" }, { wert: "offen", label: "Offene Forderung" }, { wert: "titel", label: "Titulierte Forderung" }, { wert: "rsb", label: "Restschuldbefreiung" }, { wert: "anfrage", label: "Kreditanfrage" }, { wert: "konto", label: "Gekündigtes Konto / Karte (durch die Bank)" }];
function Loeschfrist({ onErgebnis }: { onErgebnis: (e: RechnerErgebnis) => void }) {
  const [art, setArt] = useState<LfArt | "">(""); const [erledigt, setErledigt] = useState(""); const [gemeldet, setGemeldet] = useState(""); const [weitere, setWeitere] = useState<"nein" | "ja" | "">("");
  const heute = useMemo(() => new Date(), []);
  const e = useMemo(() => {
    if (!art) return null;
    const ed = parse(erledigt), m = parse(gemeldet);
    if (art === "offen") return { titel: "Drei Jahre ab der Meldung, und jede neue Meldung startet die Frist neu.", datum: null as Date | null, regel: "Solange der Gläubiger den Stand weiter meldet, bleibt eine offene Forderung stehen. Nach der Zahlung noch drei Jahre. Zuerst prüfen: War die Meldung zulässig (§ 37a Abs. 3 BDSG)? Begleichung innerhalb von 100 Tagen nach Meldung → 18 Monate.", kurz: false };
    if (!ed) return { titel: art === "anfrage" ? "Datum der Anfrage eingeben." : art === "rsb" ? "Datum der Restschuldbefreiung eingeben." : "Erledigungsdatum eingeben.", datum: null, regel: "", kurz: false };
    if (art === "anfrage") return { titel: `Löschung am ${fmt(plusMonate(ed, 12))}`, datum: plusMonate(ed, 12), regel: "Kreditanfragen: zwölf Monate gespeichert, zehn Tage für Dritte sichtbar. Konditionsanfragen sind neutral.", kurz: false };
    if (art === "rsb") { const d = plusMonate(ed, 6); return { titel: d < heute ? `Der Eintrag hätte am ${fmt(d)} gelöscht sein müssen.` : `Löschung am ${fmt(d)}`, datum: d, regel: "Seit März 2023 nur noch sechs Monate (EuGH 7.12.2023, C-26/22, C-64/22).", kurz: false }; }
    let monate = 36, regel = "Erledigte, titulierte Forderungen und bankseitige Kündigungen: drei Jahre nach dem Erledigungsdatum, taggenau.", kurz = false;
    if (art === "erledigt" && m && weitere === "nein") { const frist = tage(m, ed); if (frist >= 0 && frist <= 100 && m >= new Date("2024-01-01")) { monate = 18; kurz = true; regel = `Innerhalb von ${frist} Tagen nach der Meldung beglichen, keine weiteren Negativmerkmale: kurze Frist der Verhaltensregeln 2024 – Löschung 18 Monate nach Erledigung.`; } else if (frist > 100) regel += ` Die 100-Tage-Regel greift nicht: ${frist} Tage zwischen Meldung und Begleichung.`; }
    else if (art === "erledigt" && m && weitere === "ja") regel += " Mit weiteren Negativmerkmalen bleibt es bei drei Jahren.";
    const d = plusMonate(ed, monate); const rest = tage(heute, d);
    return { titel: rest < 0 ? `Der Eintrag hätte am ${fmt(d)} gelöscht sein müssen.` : `Löschung am ${fmt(d)} – in ${rest} Tagen`, datum: d, regel, kurz };
  }, [art, erledigt, gemeldet, weitere, heute]);
  useEffect(() => { if (e) onErgebnis({ art: "loeschfrist", datum: e.datum ? iso(e.datum) : null, kurz: e.kurz, titel: e.titel }); }, [e]); // eslint-disable-line react-hooks/exhaustive-deps
  const alarm = !!(e?.datum && e.datum < heute);
  return (
    <>
      <div className="r-academy-rc-feld">
        <span className="r-academy-feldname" id="r-academy-lf-art">1 · Art des Eintrags</span>
        <div className="on-wahl" role="group" aria-labelledby="r-academy-lf-art">{LF_ARTEN.map((a) => <button key={a.wert} type="button" aria-pressed={art === a.wert} onClick={() => setArt(a.wert)}>{a.label}</button>)}</div>
      </div>
      {art && art !== "offen" && (
        <label className="r-academy-rc-feld">
          <span className="r-academy-feldname">2 · {art === "anfrage" ? "Datum der Anfrage" : art === "rsb" ? "Datum der Restschuldbefreiung" : "Erledigungsdatum laut Datenkopie"}</span>
          <input type="date" className="on-eingabe" value={erledigt} onChange={(ev) => setErledigt(ev.target.value)} />
        </label>
      )}
      {art === "erledigt" && (
        <div className="r-academy-rc-feld">
          <span className="r-academy-feldname" id="r-academy-lf-100">3 · Für die 100-Tage-Regel: Meldedatum und weitere Einträge</span>
          <input type="date" className="on-eingabe" aria-label="Meldedatum (für die 100-Tage-Regel)" value={gemeldet} onChange={(ev) => setGemeldet(ev.target.value)} />
          <div className="on-wahl" role="group" aria-label="Weitere Negativeinträge?">
            <button type="button" aria-pressed={weitere === "nein"} onClick={() => setWeitere("nein")}>Keine weiteren Negativeinträge</button>
            <button type="button" aria-pressed={weitere === "ja"} onClick={() => setWeitere("ja")}>Es gibt weitere Einträge</button>
          </div>
        </div>
      )}
      {e && <Ergebnis ton={alarm ? "rot" : e.kurz ? "gruen" : "blau"} stufe={alarm ? "Frist überschritten" : e.kurz ? "Kurze Frist" : "Reguläre Frist"}><h4>{e.titel}</h4>{e.regel && <p>{e.regel}</p>}</Ergebnis>}
    </>
  );
}

function Verjaehrung({ onErgebnis }: { onErgebnis: (e: RechnerErgebnis) => void }) {
  const [faellig, setFaellig] = useState(""); const [titel, setTitel] = useState<"nein" | "ja" | "">(""); const [anerkannt, setAnerkannt] = useState(""); const [gehemmt, setGehemmt] = useState<"nein" | "ja" | "">("");
  const heute = useMemo(() => new Date(), []);
  const e = useMemo(() => {
    const f = parse(faellig); if (!f || !titel) return null; const a = parse(anerkannt);
    if (titel === "ja") { const d = new Date(f); d.setFullYear(d.getFullYear() + 30); return { datum: d, verjaehrt: d < heute, regel: "Titulierte Forderungen verjähren erst nach 30 Jahren (§ 197 Abs. 1 Nr. 3 BGB). Ein Mahnbescheid allein ist kein Titel – er hemmt nur.", hinweis: "", fertig: true }; }
    let start = f; let grund = "Regelmäßige Verjährung drei Jahre ab Ende des Jahres der Fälligkeit (§§ 195, 199 BGB).";
    if (a && a > f) { start = a; grund += ` Anerkennung am ${fmt(a)} → Neubeginn (§ 212 BGB) ab Ende dieses Jahres.`; }
    const d = jahresende(start, 3); const hinweis = gehemmt === "ja" ? "Mahnbescheid, Klage oder Verhandlungen hemmen die Verjährung (§§ 203, 204 BGB) – das Datum verschiebt sich; prüfen lassen." : "";
    return { datum: d, verjaehrt: d < heute && gehemmt !== "ja", regel: grund, hinweis, fertig: gehemmt !== "" };
  }, [faellig, titel, anerkannt, gehemmt, heute]);
  useEffect(() => { if (e && e.fertig) onErgebnis({ art: "verjaehrung", datum: iso(e.datum), verjaehrt: e.verjaehrt }); }, [e]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <label className="r-academy-rc-feld">
        <span className="r-academy-feldname">1 · Fälligkeit der Forderung</span>
        <input type="date" className="on-eingabe" value={faellig} onChange={(ev) => setFaellig(ev.target.value)} />
      </label>
      <div className="r-academy-rc-feld">
        <span className="r-academy-feldname" id="r-academy-vj-titel">2 · Gibt es einen Titel?</span>
        <div className="on-wahl" role="group" aria-labelledby="r-academy-vj-titel">
          <button type="button" aria-pressed={titel === "nein"} onClick={() => setTitel("nein")}>Nein – nur Mahnungen und Inkasso</button>
          <button type="button" aria-pressed={titel === "ja"} onClick={() => setTitel("ja")}>Ja – Vollstreckungsbescheid, Urteil, Vergleich</button>
        </div>
      </div>
      {titel === "nein" && (
        <div className="r-academy-rc-feld">
          <span className="r-academy-feldname" id="r-academy-vj-3">3 · Anerkennung (freiwillig) und Hemmung</span>
          <input type="date" className="on-eingabe" aria-label="Datum der Anerkennung (freiwillig)" value={anerkannt} onChange={(ev) => setAnerkannt(ev.target.value)} />
          <div className="on-wahl" role="group" aria-label="Mahnbescheid oder Klage?">
            <button type="button" aria-pressed={gehemmt === "nein"} onClick={() => setGehemmt("nein")}>Kein Mahnbescheid, keine Klage</button>
            <button type="button" aria-pressed={gehemmt === "ja"} onClick={() => setGehemmt("ja")}>Mahnbescheid oder Klage zugestellt</button>
          </div>
        </div>
      )}
      {e && e.fertig && (
        <Ergebnis ton={e.verjaehrt ? "gruen" : e.hinweis ? "warn" : "blau"} stufe={e.verjaehrt ? "Voraussichtlich verjährt" : e.hinweis ? "Prüfung nötig" : "Noch nicht verjährt"}>
          <h4>{e.verjaehrt ? `Verjährt seit dem ${fmt(e.datum)}.` : `Verjährung ${e.hinweis ? "frühestens " : ""}am ${fmt(e.datum)}.`}</h4>
          <p>{e.regel}</p>{e.hinweis && <p>{e.hinweis}</p>}
          {e.verjaehrt && <p><b>Wichtig:</b> Verjährung wirkt nur bei Einrede – nichts zahlen, nichts vereinbaren, nichts zusagen.</p>}
        </Ergebnis>
      )}
    </>
  );
}

function Inkassokosten({ onErgebnis }: { onErgebnis: (e: RechnerErgebnis) => void }) {
  const [haupt, setHaupt] = useState(""); const [kosten, setKosten] = useState(""); const [auslagen, setAuslagen] = useState(""); const [sonst, setSonst] = useState(""); const [lage, setLage] = useState<"erstes" | "weiter" | "">("");
  const e = useMemo(() => {
    const h = zahl(haupt); if (!h || !lage) return null; const satz = lage === "erstes" ? 0.5 : 0.9;
    let geb = Math.round(gebuehr10(h) * satz * 100) / 100; let deckel = ""; if (h <= 50) { const max = Math.round(gebuehr10(h) * 0.5 * 100) / 100; if (geb > max) { geb = max; deckel = "Bei Hauptforderungen bis 50 Euro ist nach § 13e Abs. 1 RDG höchstens eine 0,5-Geschäftsgebühr erstattungsfähig (24,50 Euro)."; } }
    const ausl = Math.min(20, Math.round(geb * 0.2 * 100) / 100); const gef = zahl(kosten) + zahl(auslagen) + zahl(sonst); const zul = Math.round((geb + ausl) * 100) / 100; const diff = Math.round((gef - zul) * 100) / 100;
    return { h, satz, geb, ausl, zul, gef, diff, deckel };
  }, [haupt, kosten, auslagen, sonst, lage]);
  useEffect(() => { if (e) onErgebnis({ art: "inkassokosten", zulaessig: e.zul, differenz: e.diff, ueberhoeht: e.diff > 5 }); }, [e]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="r-academy-rc-feld">
        <span className="r-academy-feldname">1 · Was steht im Inkassoschreiben? (in Euro)</span>
        <div className="r-academy-rc-zahlen">
          <label className="on-feld"><span>Hauptforderung</span><input className="on-eingabe" inputMode="decimal" placeholder="89,00" value={haupt} onChange={(ev) => setHaupt(ev.target.value)} /></label>
          <label className="on-feld"><span>Inkassogebühr</span><input className="on-eingabe" inputMode="decimal" placeholder="70,20" value={kosten} onChange={(ev) => setKosten(ev.target.value)} /></label>
          <label className="on-feld"><span>Auslagen</span><input className="on-eingabe" inputMode="decimal" placeholder="20,00" value={auslagen} onChange={(ev) => setAuslagen(ev.target.value)} /></label>
          <label className="on-feld"><span>Sonstige Posten</span><input className="on-eingabe" inputMode="decimal" placeholder="18,00" value={sonst} onChange={(ev) => setSonst(ev.target.value)} /></label>
        </div>
      </div>
      <div className="r-academy-rc-feld">
        <span className="r-academy-feldname" id="r-academy-ik-lage">2 · Lage</span>
        <div className="on-wahl" role="group" aria-labelledby="r-academy-ik-lage">
          <button type="button" aria-pressed={lage === "erstes"} onClick={() => setLage("erstes")}>Erstes Schreiben, unstreitig (0,5)</button>
          <button type="button" aria-pressed={lage === "weiter"} onClick={() => setLage("weiter")}>Mehrere Schreiben / Ratenvereinbarung (0,9)</button>
        </div>
      </div>
      {e && (
        <Ergebnis ton={e.diff > 5 ? "rot" : "gruen"} stufe={e.diff > 5 ? `Um ${euro(e.diff)} überhöht` : "Im Rahmen"}>
          <h4>{e.diff > 5 ? `Zulässig sind rund ${euro(e.zul)} – gefordert werden ${euro(e.gef)}.` : `Die geforderten Kosten von ${euro(e.gef)} liegen im Rahmen (rund ${euro(e.zul)}).`}</h4>
          <table className="r-academy-tabelle klein"><tbody>
            <tr><td>Geschäftsgebühr {e.satz.toFixed(1).replace(".", ",")} (Gegenstandswert {euro(e.h)})</td><td>{euro(e.geb)}</td></tr>
            <tr><td>Auslagenpauschale (20 %, höchstens 20 €)</td><td>{euro(e.ausl)}</td></tr>
            <tr><td>Sonstige Posten ohne Nachweis</td><td>0,00 €</td></tr>
            <tr><td><b>Zulässige Inkassokosten (ohne Zinsen)</b></td><td><b>{euro(e.zul)}</b></td></tr>
          </tbody></table>
          {e.deckel && <p>{e.deckel}</p>}
        </Ergebnis>
      )}
    </>
  );
}

// ── Fallstudie ────────────────────────────────────────────────────────────
export function FallStudie({ fall, fertig, sendet, onFertig }: { fall: Fall; fertig: boolean; sendet?: boolean; onFertig: (e: any) => void }) {
  const [wahl, setWahl] = useState<number | null>(null);
  const richtig = wahl !== null && !!fall.optionen[wahl].richtig;
  const aufloesungRef = useRef<HTMLDivElement>(null);
  // Die Auflösung erscheint unter den Antworten — dorthin holen, wenn sie unten aus dem Bild ragt.
  useEffect(() => { if (wahl !== null) requestAnimationFrame(() => insBild(aufloesungRef.current)); }, [wahl]);
  return (
    <div className="r-academy-fall">
      <div className="r-academy-aufgabe"><small className="r-academy-feldname">Die Situation</small><p>{fall.situation}</p></div>
      {fall.akte && <div className="r-academy-fall-akte"><small className="r-academy-feldname">Aus der Akte</small><ul>{fall.akte.map((a, i) => <li key={i}>{a}</li>)}</ul></div>}
      <p className="r-academy-frage-text">{fall.frage}</p>
      <div className="r-academy-antworten">
        {fall.optionen.map((o, i) => (
          <button key={i} type="button" disabled={wahl !== null} aria-pressed={wahl === i} className={`r-academy-antwort${wahl !== null ? (o.richtig ? " zeig-gut" : i === wahl ? " zeig-schlecht" : "") : ""}${wahl === i ? " gewaehlt" : ""}`} onClick={() => setWahl(i)}>
            <span className="r-academy-antwort-text">{o.text}</span>
            {wahl !== null && (o.richtig || i === wahl) && <span className="on-marke-chip r-academy-bewertung"><i className={`on-punkt-farbe ${o.richtig ? "gruen" : "rot"}`} aria-hidden="true" />{o.richtig ? (i === wahl ? "Richtig · deine Wahl" : "Richtig") : "Deine Wahl"}</span>}
            {wahl !== null && <span className="r-academy-begruendung">{o.folge}</span>}
          </button>
        ))}
      </div>
      {wahl !== null && (
        <div ref={aufloesungRef} className={`r-academy-aufloesung${richtig ? " gut" : ""}`} role="status">
          <small className="r-academy-feldname"><i className={`on-punkt-farbe ${richtig ? "gruen" : "rot"}`} aria-hidden="true" />{richtig ? "Richtig entschieden" : "So wäre es richtig"}</small>
          <p>{fall.aufloesung}</p>
          <div className="r-academy-merk"><BookOpen size={18} strokeWidth={1.75} aria-hidden="true" /><p><b>Die Lehre:</b> {fall.lehre}</p></div>
          <div className="r-academy-uebung-fuss">
            {fertig ? <p className="on-gut r-academy-gut"><Haken />Fall abgeschlossen</p> : <button type="button" className="on-knopf" disabled={sendet} aria-busy={sendet || undefined} onClick={() => onFertig({ wahl, richtig, punkte: richtig ? 1 : 0, gesamt: 1 })}>{sendet ? "Speichert …" : "Fall abschließen"}</button>}
            {!richtig && !fertig && <button type="button" className="on-leise-knopf" onClick={() => setWahl(null)}>Noch einmal entscheiden</button>}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Kapiteltest ───────────────────────────────────────────────────────────
/** onErgebnis: true/false = gespeichert (bestanden/nicht bestanden), null = NICHT gespeichert — dann bleiben die
 *  Antworten stehen und der Knopf „Test abgeben“ kommt zurück (der Grund steht direkt darunter). */
export function KapitelTest({ fragen, schwelle, gesperrt, bestanden, letztePunkte, onErgebnis }: { fragen: Frage[]; schwelle: number; gesperrt: boolean; bestanden: boolean; letztePunkte: { punkte: number; gesamt: number } | null; onErgebnis: (punkte: number, gesamt: number) => Promise<boolean | null> }) {
  const [antworten, setAntworten] = useState<(number | null)[]>(() => fragen.map(() => null));
  const [abgegeben, setAbgegeben] = useState(false);
  const [sendet, setSendet] = useState(false);
  const [ergebnisBestanden, setErgebnisBestanden] = useState<boolean | null>(null);
  const testRef = useRef<HTMLDivElement>(null);
  const ergebnisRef = useRef<HTMLDivElement>(null);
  const mischung = useMemo(() => fragen.map((f) => { const idx = f.antworten.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx; }), [fragen]);
  const punkte = antworten.reduce<number>((s, a, i) => s + (a === fragen[i].richtig ? 1 : 0), 0);
  const beantwortet = antworten.filter((a) => a !== null).length;
  const alle = beantwortet === fragen.length;
  const noetig = Math.ceil(fragen.length * schwelle);
  useEffect(() => { if (abgegeben) requestAnimationFrame(() => insBild(ergebnisRef.current)); }, [abgegeben]);
  /** Was noch fehlt, sieht man nicht von selbst: dorthin rollen und die erste Antwort in den Fokus nehmen. */
  const zurOffenen = () => {
    const el = testRef.current?.querySelectorAll<HTMLElement>(".r-academy-test-frage")[antworten.findIndex((a) => a === null)];
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" });
    el.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  };
  if (gesperrt) return <div className="r-academy-test-zu"><Lock size={16} aria-hidden="true" /><p>Der Kapiteltest öffnet sich, wenn alle Schritte und Übungen dieses Kapitels abgeschlossen sind.</p></div>;
  const abgeben = async () => {
    setSendet(true);
    let ok: boolean | null = null;
    try { ok = await onErgebnis(punkte, fragen.length); } finally { setSendet(false); }
    if (ok === null) return;
    setAbgegeben(true); setErgebnisBestanden(ok);
  };
  return (
    <div className="r-academy-test" ref={testRef}>
      {bestanden && !abgegeben && <p className="on-gut r-academy-gut"><Haken />Bestanden{letztePunkte ? ` – ${letztePunkte.punkte} von ${letztePunkte.gesamt}` : ""}. Du kannst den Test jederzeit wiederholen.</p>}
      {fragen.map((f, i) => (
        <fieldset key={i} className="r-academy-test-frage" style={{ ["--i" as any]: i }}>
          <legend className="r-academy-feldname">Frage {i + 1} von {fragen.length}</legend>
          <p className="r-academy-frage-text">{f.frage}</p>
          <div className="r-academy-antworten">
            {mischung[i].map((ai) => (
              <button key={ai} type="button" disabled={abgegeben} aria-pressed={antworten[i] === ai}
                      className={`r-academy-antwort${abgegeben ? (ai === f.richtig ? " zeig-gut" : antworten[i] === ai ? " zeig-schlecht" : "") : antworten[i] === ai ? " gewaehlt" : ""}`}
                      onClick={() => setAntworten(antworten.map((a, j) => (j === i ? ai : a)))}>
                <span className="r-academy-antwort-text">{f.antworten[ai]}</span>
                {abgegeben && (ai === f.richtig || antworten[i] === ai) && <span className="on-marke-chip r-academy-bewertung"><i className={`on-punkt-farbe ${ai === f.richtig ? "gruen" : "rot"}`} aria-hidden="true" />{ai === f.richtig ? (antworten[i] === ai ? "Richtig · deine Wahl" : "Richtig") : "Deine Wahl"}</span>}
              </button>
            ))}
          </div>
          {abgegeben && <p className={`r-academy-erklaerung${antworten[i] === f.richtig ? " gut" : ""}`}><i className={`on-punkt-farbe ${antworten[i] === f.richtig ? "gruen" : "rot"}`} aria-hidden="true" />{f.erklaerung}</p>}
        </fieldset>
      ))}
      {!abgegeben ? (
        <div className="r-academy-uebung-fuss">
          <button type="button" className="on-knopf" disabled={!alle || sendet} onClick={abgeben}>{sendet ? "Wird ausgewertet …" : "Test abgeben"}</button>
          <small>{alle ? `Bestanden ab ${Math.round(schwelle * 100)}\u00a0% – ${noetig} von ${fragen.length} Fragen.` : `Noch ${fragen.length - beantwortet} von ${fragen.length} Fragen offen. Bestanden ab ${noetig} richtigen.`}</small>
          {!alle && beantwortet > 0 && <button type="button" className="on-text-knopf r-academy-zur-offenen" onClick={zurOffenen}>Zur ersten offenen Frage</button>}
        </div>
      ) : (
        <div ref={ergebnisRef} className={`r-academy-test-ergebnis${ergebnisBestanden ? " gut" : ""}`} role="status">
          <span className="on-marke-chip"><i className={`on-punkt-farbe ${ergebnisBestanden ? "gruen" : "rot"}`} aria-hidden="true" />{ergebnisBestanden ? "Bestanden" : "Nicht bestanden"}</span>
          <b>{punkte} von {fragen.length} richtig</b>
          <p>{ergebnisBestanden ? "Bestanden – das nächste Kapitel ist frei." : `Nicht bestanden (nötig: ${noetig}). Lies die Erklärungen und versuch es noch einmal.`}</p>
          {!ergebnisBestanden && <button type="button" className="on-leise-knopf" onClick={() => { setAntworten(fragen.map(() => null)); setAbgegeben(false); setErgebnisBestanden(null); requestAnimationFrame(() => obenInsBild(testRef.current)); }}><RotateCcw size={14} aria-hidden="true" />Noch einmal</button>}
        </div>
      )}
    </div>
  );
}
