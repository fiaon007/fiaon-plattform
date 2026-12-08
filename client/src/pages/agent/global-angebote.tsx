// ═══════════════════════════════════════════════════════════════════════════
// /agent/global-angebote — OFFENE ANGEBOTE MIT KONTAKT-ERGEBNIS (E-554, 08.12.2026)
//
// Aus dem Team-Chat am 08.12.2026: „Bei den Kunden mit Angeboten, kann man da irgendwo angeben erreicht, nicht
// erreicht oder sonstiges?“ — bis heute nicht. Diese Liste zeigt jedes offene Angebot (ohne Kooperationen, ohne
// Angebote, aus denen schon eine Akte wurde) mit Kontakt, Gültig-bis, dem letzten Ergebnis und einem Ergebnis-Knopf:
// erreicht · nicht erreicht · Rückruf vereinbart (mit Tag und Uhrzeit) · sonstiges, dazu eine kurze Notiz.
//
// Gespeichert wird als interner Verlauf am Angebot (nie für den Kunden sichtbar). Ist das Angebot einer Karte im
// Raum Firmen zugeordnet, läuft das Ergebnis zusätzlich über den Ergebnis-Weg der Karte — dann zählt der Anruf dort,
// und die Karte taucht nicht als „nie angerufen“ wieder auf. Bei einem Business-Lead verlangt die Karte bei
// „erreicht“ und „Rückruf“ zwei, drei Sätze (mindestens 40 Zeichen) — die Seite zeigt den Satz am Notizfeld.
//
// Wer das sieht: die Leitung und die zuständige Person für FIAON Global aus den Einstellungen (Server: GET /api/fiaon/agent/global/angebote).
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { AgentShell, api } from "./shared";
import { useOffice } from "./OfficeShell";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { berlinTag, tagText, zeitText, telLink } from "./global-logik";
import { RUECKRUF_ZEITEN, rueckrufTage } from "@shared/fiaon-lead-takt";
import { KONTAKT_ERGEBNISSE, KONTAKT_TEXT, ANGEBOT_ART_TEXT, type KontaktErgebnis } from "@shared/fiaon-global-backoffice";
import "@/styles/office-pipeline.css";
import "@/styles/office-rundgang.css";
import "@/styles/office-global.css";
import "@/styles/office-backoffice.css";

interface Zeile {
  id: number; angebotRef: string; art: keyof typeof ANGEBOT_ART_TEXT;
  kunde: string; firma: string | null; email: string | null; telefon: string | null;
  gueltigBis: string | null; abgelaufen: boolean;
  letztesErgebnis: { am: string; ergebnis: KontaktErgebnis | null; text: string; wer: string; notiz: string | null; rueckrufUm: string | null } | null;
  /** E-554 Nachbesserung: der vereinbarte Rückruf ist heute oder vorbei — die Zeile steht oben. */
  rueckruf?: "heute" | "ueberfaellig" | null;
  firmaId: number | null; cockpitLink: string | null;
}
type Zustand = "laedt" | "ok" | "kein_zugriff" | "fehler";
interface Form { ergebnis: KontaktErgebnis | null; notiz: string; tag: string; zeit: string }

/** „Mo., 14.12.“ aus JJJJ-MM-TT — auf UTC-Mitternacht gerechnet, ohne Zeitzone des Rechners. */
function tagKurz(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return `${["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."][d.getUTCDay()]}, ${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
}
const sichererLink = (l: string | null): string | null => (l && /^\/agent\/firmen\?firma=\d+$/.test(l) ? l : null);

export default function AgentGlobalAngebotePage() { return <AgentShell><Innen /></AgentShell>; }

function Innen() {
  const { dunkel, titel } = useOffice();
  useEffect(() => { dunkel(true); titel("Offene Angebote"); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [zustand, setZustand] = useState<Zustand>("laedt");
  const [fehlerText, setFehlerText] = useState("");
  const [zeilen, setZeilen] = useState<Zeile[]>([]);
  const [suche, setSuche] = useState("");
  const [offen, setOffen] = useState<number | null>(null);
  const [form, setForm] = useState<Form>({ ergebnis: null, notiz: "", tag: "", zeit: "" });
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState<{ text: string; feld: string | null } | null>(null);
  const [gemeldet, setGemeldet] = useState<{ id: number; text: string } | null>(null);

  const laden = useCallback(async () => {
    try {
      const r = await api("/agent/global/angebote");
      if (r.ok) { setZeilen(Array.isArray(r.json?.zeilen) ? r.json.zeilen : []); setZustand("ok"); }
      else if (r.status === 403) setZustand("kein_zugriff");
      else { setFehlerText(String(r.json?.error || "")); setZustand("fehler"); }
    } catch { setFehlerText("Keine Verbindung zum Server."); setZustand("fehler"); }
  }, []);
  useEffect(() => { void laden(); }, [laden]);

  const heute = useMemo(() => berlinTag(), []);
  const tage = useMemo(() => rueckrufTage(heute, 12), [heute]);
  const gefiltert = useMemo(() => {
    const q = suche.trim().toLowerCase();
    return q ? zeilen.filter((z) => [z.kunde, z.firma ?? "", z.angebotRef, z.email ?? "", z.telefon ?? ""].some((t) => t.toLowerCase().includes(q))) : zeilen;
  }, [zeilen, suche]);

  const oeffnen = (id: number) => {
    setOffen(offen === id ? null : id);
    setForm({ ergebnis: null, notiz: "", tag: "", zeit: "" }); setFehler(null); setGemeldet(null);
  };
  const speichern = async (z: Zeile) => {
    if (!form.ergebnis) { setFehler({ text: "Bitte zuerst ein Ergebnis wählen.", feld: null }); return; }
    setSendet(true); setFehler(null);
    try {
      const r = await api(`/agent/global/angebote/${z.id}/kontakt`, {
        method: "POST",
        body: JSON.stringify({ ergebnis: form.ergebnis, notiz: form.notiz, ...(form.ergebnis === "rueckruf" ? { tag: form.tag, zeit: form.zeit } : {}) }),
      });
      if (r.ok) {
        setGemeldet({ id: z.id, text: String(r.json?.meldung || "Gespeichert.") });
        setOffen(null);
        await laden();
      } else {
        setFehler({ text: String(r.json?.error || "Das ließ sich nicht speichern."), feld: typeof r.json?.feld === "string" ? r.json.feld : null });
      }
    } catch { setFehler({ text: "Keine Verbindung zum Server — bitte noch einmal.", feld: null }); }
    setSendet(false);
  };

  return (
    <div className="gl" data-fiaon="global-angebote">
      <header className="gl-kopf">
        <Link href="/agent/global" className="gl-zurueck">← Zurück zu FIAON Global</Link>
        <span className="pi-pille">FIAON Global · Offene Angebote</span>
        <h1>Wer ein Angebot hat. <span className="pi-verlauf">Und was beim letzten Anruf war.</span></h1>
        <p>Anrufen, dann das Ergebnis eintragen. Es bleibt intern — der Kunde sieht es nie.</p>
      </header>

      {zustand === "laedt" && (
        <div className="gl-glas gl-tafel" aria-busy="true" aria-label="Angebote werden geladen">
          <div className="gl-liste">{[0, 1, 2].map((i) => <div key={i} className="gl-skelett" />)}</div>
        </div>
      )}
      {zustand === "kein_zugriff" && (
        <div className="gl-glas gl-still" role="status">
          <b>Die offenen Angebote sieht die zuständige Person für FIAON Global und die Leitung.</b>
          <p>Deine Firmenkontakte findest du im Raum Firmen.</p>
          <Link href="/agent/firmen" className="pi-knopf still">Zum Raum Firmen</Link>
        </div>
      )}
      {zustand === "fehler" && (
        <div className="gl-glas gl-still" role="alert">
          <b>Die Angebote lassen sich gerade nicht laden.</b>
          <p>{fehlerText || "Der Server hat nicht geantwortet."} Versuch es gleich noch einmal.</p>
          <button type="button" className="pi-knopf" onClick={() => void laden()}>Noch einmal laden</button>
        </div>
      )}

      {zustand === "ok" && (
        <>
          <div className="gl-leiste">
            <span className="bo-hinweis">{zeilen.length === 1 ? "1 offenes Angebot" : `${zeilen.length} offene Angebote`}</span>
            <div className="gl-suchgruppe">
              <label className="pi-suche">
                <span className="gl-nur-leser">Angebote durchsuchen</span>
                <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Name, Firma, Nummer …" />
              </label>
            </div>
          </div>

          <section className="gl-glas gl-tafel bo-tafel" aria-label="Offene Angebote">
            {gefiltert.length === 0 ? (
              <div className="gl-still" role="status">
                <b>{zeilen.length === 0 ? "Gerade ist kein Angebot offen." : "Kein Treffer."}</b>
                <p>{zeilen.length === 0 ? "Neue Angebote erscheinen hier, sobald sie verschickt sind." : "Leere das Suchfeld."}</p>
              </div>
            ) : (
              <ul className="bo-liste">
                {gefiltert.map((z) => {
                  const karte = sichererLink(z.cockpitLink);
                  const le = z.letztesErgebnis;
                  return (
                    <li key={z.id} className="bo-zeile bo-angebot">
                      <span className="bo-zelle">
                        <b>{z.firma && z.firma !== z.kunde ? `${z.kunde} · ${z.firma}` : z.kunde}</b>
                        <small>{ANGEBOT_ART_TEXT[z.art] ?? "Angebot"} · <span className="gl-mono">{z.angebotRef}</span></small>
                        <small>gültig bis <span className={z.abgelaufen ? "warn" : "hell"}>{tagText(z.gueltigBis)}</span>{z.abgelaufen ? " · abgelaufen" : ""}</small>
                        {z.rueckruf && <span className={`pi-marke ${z.rueckruf === "ueberfaellig" ? "dringend" : "warn"}`} style={{ justifySelf: "start" }}>{z.rueckruf === "ueberfaellig" ? "Rückruf überfällig" : "Rückruf heute"}</span>}
                      </span>
                      <span className="bo-zelle bo-kontakt">
                        {z.telefon ? <a href={telLink(z.telefon)}>{z.telefon}</a> : <small>keine Telefonnummer</small>}
                        {z.email ? <a href={`mailto:${z.email}`}>{z.email}</a> : <small>keine E-Mail</small>}
                        {karte ? <Link href={karte}>Zur Cockpit-Karte</Link> : <small>keine Cockpit-Karte</small>}
                      </span>
                      <span className="bo-zelle">
                        {le ? (
                          <>
                            <small>Zuletzt: <span className="hell">{le.ergebnis ? KONTAKT_TEXT[le.ergebnis] : le.text}</span>{le.rueckrufUm ? ` · Rückruf ${le.rueckrufUm.length > 10 ? `${tagText(le.rueckrufUm.slice(0, 10))}, ${le.rueckrufUm.slice(11)} Uhr` : tagText(le.rueckrufUm)}` : ""}</small>
                            <small>{zeitText(le.am)} · {le.wer}</small>
                            {le.notiz && <small>„{le.notiz.length > 140 ? `${le.notiz.slice(0, 140)} …` : le.notiz}“</small>}
                          </>
                        ) : <small>Noch kein Ergebnis eingetragen.</small>}
                        {gemeldet?.id === z.id && <p className="bo-gut" role="status">{gemeldet.text}</p>}
                      </span>
                      <span className="bo-knoepfe">
                        <button type="button" className={`pi-knopf klein${offen === z.id ? " still" : ""}`} aria-expanded={offen === z.id} onClick={() => oeffnen(z.id)}>
                          {offen === z.id ? "Schließen" : "Ergebnis eintragen"}
                        </button>
                      </span>
                      {offen === z.id && (
                        <div className="bo-form">
                          <div className="bo-wahl" role="group" aria-label="Ergebnis">
                            {KONTAKT_ERGEBNISSE.map((e) => (
                              <button key={e} type="button" className="gl-chip" aria-pressed={form.ergebnis === e} onClick={() => { setForm({ ...form, ergebnis: e }); setFehler(null); }}>{KONTAKT_TEXT[e]}</button>
                            ))}
                          </div>
                          {form.ergebnis === "rueckruf" && (
                            <div className="bo-reihe">
                              <label>
                                <span className="gl-nur-leser">Tag für den Rückruf</span>
                                <select value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} aria-invalid={fehler?.feld === "rueckruf"}>
                                  <option value="">Tag wählen …</option>
                                  {tage.map((t) => <option key={t} value={t}>{tagKurz(t)}</option>)}
                                </select>
                              </label>
                              <label>
                                <span className="gl-nur-leser">Uhrzeit für den Rückruf</span>
                                <select value={form.zeit} onChange={(e) => setForm({ ...form, zeit: e.target.value })}>
                                  <option value="">ohne Uhrzeit</option>
                                  {RUECKRUF_ZEITEN.map((t) => <option key={t} value={t}>{t} Uhr</option>)}
                                </select>
                              </label>
                            </div>
                          )}
                          <label>
                            <span className="gl-nur-leser">Notiz</span>
                            <textarea value={form.notiz} maxLength={1000} onChange={(e) => setForm({ ...form, notiz: e.target.value })} aria-invalid={fehler?.feld === "notiz"}
                                      placeholder={form.ergebnis === "sonstiges" ? "Was war? (Pflicht)" : "Kurze Notiz — was hat er gesagt?"} />
                          </label>
                          {z.firmaId && (form.ergebnis === "erreicht" || form.ergebnis === "rueckruf") && (
                            <p className="bo-hinweis">Geht auch an die Cockpit-Karte. Ist sie ein Business-Lead, braucht es zwei, drei Sätze (mindestens 40 Zeichen).</p>
                          )}
                          {!z.firmaId && form.ergebnis === "rueckruf" && (
                            <p className="bo-hinweis">Die Erinnerung kommt als Aufgabe unter Tasks — am Tag des Rückrufs.</p>
                          )}
                          {fehler && <p className="bo-fehler" role="alert">{fehler.text}</p>}
                          <div className="bo-reihe">
                            <button type="button" className="pi-knopf klein" disabled={sendet || !form.ergebnis} onClick={() => void speichern(z)}>{sendet ? "Speichert …" : "Speichern"}</button>
                            <button type="button" className="pi-knopf still klein" disabled={sendet} onClick={() => oeffnen(z.id)}>Abbrechen</button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      <Rundgang raum="globalAngebote" titel={RUNDGAENGE.globalAngebote.titel} schritte={RUNDGAENGE.globalAngebote.schritte} />
    </div>
  );
}
