// ═══════════════════════════════════════════════════════════════════════════
// /chef/s/lead-motor — das Steuerpult des Lead-Motors (22.09.2026, E-210)
//
// Justin baut bei Meta (Firma, App, Token, Nummer, Formular) und schickt
// Zwischenstände. Hier sieht er, ob jeder Schritt angekommen ist, richtet die
// Verbindung mit einem Knopf ein, holt den Rückstand nach, schaltet die
// Begrüßungsmail und sieht jeden Lead mit Herkunft, Begrüßung, Klick und
// Antrag. Die Regeln selbst stehen in server/lib/fiaon-meta-leads.ts und
// server/lib/fiaon-lead-willkommen.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import { API, seit, Geruest, Fehlermeldung, useDaten } from "./chef-teile";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "@/pages/agent/rundgaenge";
import "@/styles/office-rundgang.css";
import "@/styles/chef-lead-motor.css";
// E-IT-E (08.10.2026): Akte-Links über den einen Helfer — ohne Kennung kein Link ins Leere.
import { akteLink } from "@/lib/akte-link";
// E-580 Punkt 3: Texte des Schalters „nicht erreicht“ nach einem Anruf.
import { WA_ANRUF_NE_WORTE } from "@shared/fiaon-wa-anruf-nicht-erreicht";
import { EREIGNIS_TEXT, GLOBAL_STUFE } from "@shared/fiaon-meta-ereignisse";

interface Pruefpunkt { key: string; titel: string; ok: boolean | null; text: string }
interface Kaestchen { key?: string; text?: string; is_required?: boolean }
interface Formular {
  id: string; name: string | null; status: string | null; kaestchen: Kaestchen[] | null;
  einwilligung_schluessel: string | null; einwilligung_von: string | null; leads_woche: number;
}
interface WaKnopf { typ: "URL" | "QUICK_REPLY"; text: string }
interface WaVorlage { name: string; kategorie: string; zweck: string; wann: string; text: string; beispiele: string[]; knoepfe: WaKnopf[] }
interface Stand {
  konfig: { bereit: boolean; fehlt: string[]; appId: string | null; zweiApps: boolean };
  adressen: { webhook: string; plattform: string };
  pruefliste: { am: string; punkte: Pruefpunkt[]; bereit: boolean } | null;
  willkommen: { an: boolean; testAdresse: string | null };
  zahlen: {
    heute: number; woche: number; begruesst: number; begruessungFehler: number; linkGeoeffnet: number; antrag: number;
    whatsappJa: number; jeWeg: Record<string, number>; klicks: { mail: number; whatsapp: number; sms: number; mitarbeiter: number };
  };
  letzterLead: { am: string; weg: string } | null;
  letzteMeldung: string | null;
  /** E-244: erste Lead-Meldung per Webhook (liefert die Route erst nach dem Nachtrag webhookBeweis). */
  ersteMeldung?: string | null;
  nachholBis: string | null;
  alarme: { id: number; art: string; text: string; erstellt_am: string; zuletzt_am: string; zaehler: number }[];
  formulare: Formular[];
  messung: Messung;
  ereignisNamen: { web: Record<string, string>; crm: Record<string, string> };
  texte: { einwilligung: string; vorlagen: WaVorlage[] };
  wegText: Record<string, string>;
}
interface Lead {
  id: number; personId: number | null; name: string; nameUnbrauchbar: boolean; email: string | null; telefon: string | null; am: string;
  weg: string; wegText: string; kampagne: string | null; gruppe: string | null; anzeige: string | null; formular: string | null;
  plattform: string | null; whatsapp: { moeglich: boolean; nummer: string | null; art: string; grund: string };
  begruessung: { am: string | null; status: string | null; grund: string | null };
  link: { am: string | null; klicks: number };
  antrag: string | null;
  strecke: { stufe: number; stopp: string | null };
}
interface Messung {
  datensatz: string | null; web: boolean; crm: boolean; global: boolean;
  heute: { name: string; n: number }[]; offen: number; fehler: number; letzterFehler: string | null;
}
interface Ereignis {
  id: number; ereignis_id: string; name: string; quelle: string; ref: string | null; meta_lead_id: string | null;
  wert_cents: number | null; status: string; versuche: number; fehler: string | null; gesendet_am: string | null; created_at: string;
}
interface Meldung { id: number; empfangen_am: string; objekt: string; feld: string; status: string; versuche: number; fehler: string | null; lead_id: number | null }

const zeit = (s: string | null | undefined) => (s ? new Date(s).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—");
const heuteIso = () => new Date().toISOString().slice(0, 10);

async function senden(pfad: string, body: unknown): Promise<any> {
  const r = await fetch(`${API}${pfad}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j?.ok) throw new Error(j?.error || "Das hat nicht geklappt.");
  return j;
}

const BEGRUESSUNG_TEXT: Record<string, string> = {
  gesendet: "Begrüßt", fehler: "Begrüßung fehlgeschlagen", ausgelassen: "Keine Begrüßung", aus: "Begrüßung war aus", laeuft: "Begrüßung läuft",
};

export default function ChefLeadMotor() {
  const stand = useDaten<Stand>("/chef/lead-motor/stand");
  const [wegFilter, setWegFilter] = useState("");
  const leads = useDaten<{ leads: Lead[] }>(`/chef/lead-motor/leads${wegFilter ? `?weg=${encodeURIComponent(wegFilter)}` : ""}`, [wegFilter]);
  const [meldungenOffen, setMeldungenOffen] = useState(false);
  const [meldung, setMeldung] = useState<string | null>(null);
  const [beschaeftigt, setBeschaeftigt] = useState<string | null>(null);
  const [seitDatum, setSeitDatum] = useState("2026-09-21");
  const [nachholErgebnis, setNachholErgebnis] = useState<any | null>(null);
  const [vorschau, setVorschau] = useState<{ betreff: string; html: string; beispiel: boolean; titel?: string } | null>(null);
  const [datensatzFeld, setDatensatzFeld] = useState("");
  const [testCode, setTestCode] = useState("");
  const [ereignisseOffen, setEreignisseOffen] = useState(false);
  const s = stand.daten;

  const melden = (t: string) => { setMeldung(t); window.setTimeout(() => setMeldung(null), 7000); };
  const alles = () => { stand.neu(); leads.neu(); };

  const verbindung = async (einrichten: boolean) => {
    setBeschaeftigt(einrichten ? "einrichten" : "pruefen");
    try {
      const j = await senden("/chef/lead-motor/verbindung", { einrichten });
      melden(j.pruefliste?.bereit ? "Verbunden — Meta meldet jeden Lead direkt." : "Geprüft — die Liste zeigt, was fehlt.");
      alles();
    } catch (err: any) { melden(err.message); } finally { setBeschaeftigt(null); }
  };
  const willkommenSchalten = async (an: boolean) => {
    if (an && !window.confirm("Begrüßungsmail einschalten?\n\nNur, wenn in Make („FIAON Lead #1“) Weg 3 (Brevo) gelöscht ist — sonst doppelte Begrüßung.")) return;
    setBeschaeftigt("willkommen");
    try { await senden("/chef/lead-motor/willkommen", { an }); melden(an ? "Begrüßungsmail an — geht an jeden neuen Lead." : "Begrüßungsmail aus."); stand.neu(); }
    catch (err: any) { melden(err.message); } finally { setBeschaeftigt(null); }
  };
  const vorschauZeigen = async (leadId?: number) => {
    setBeschaeftigt("vorschau");
    try {
      const r = await fetch(`${API}/chef/lead-motor/willkommen/vorschau${leadId ? `?leadId=${leadId}` : ""}`, { credentials: "include" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || "Die Vorschau ließ sich nicht bauen.");
      setVorschau({ betreff: j.betreff, html: j.html, beispiel: !!j.beispiel });
    } catch (err: any) { melden(err.message); } finally { setBeschaeftigt(null); }
  };
  const pruefversand = async () => {
    setBeschaeftigt("pruefung");
    try { const j = await senden("/chef/lead-motor/willkommen/pruefung", {}); melden(j.ergebnis?.grund || "Prüfversand gesendet."); }
    catch (err: any) { melden(err.message); } finally { setBeschaeftigt(null); }
  };
  const nachholen = async () => {
    if (!window.confirm(`Alle Leads seit ${new Date(seitDatum).toLocaleDateString("de-DE")} bei Meta abfragen und fehlende anlegen?\n\nWer schon da ist, wird nicht doppelt angelegt.`)) return;
    setBeschaeftigt("nachholen"); setNachholErgebnis(null);
    try { const j = await senden("/chef/lead-motor/nachholen", { seit: seitDatum }); setNachholErgebnis(j.ergebnis); alles(); }
    catch (err: any) { melden(err.message); } finally { setBeschaeftigt(null); }
  };
  const formulareNeu = async () => {
    setBeschaeftigt("formulare");
    // E-490 F1: Neue Formulare nennt die Antwort mit — ihre Leads holt der nächste Nachhol-Lauf (≤ 5 Minuten) ab der Anlage.
    // Nachbesserung (Gutachten): Einzahl „seine“, Mehrzahl „ihre“; von selbst höchstens 3 Tage zurück (Älteres meldet das Lagezimmer).
    try {
      const j = await senden("/chef/lead-motor/formulare", {});
      const neu = Array.isArray(j.ergebnis?.neu) ? j.ergebnis.neu.length : 0;
      melden(`${j.ergebnis?.formulare ?? 0} Formulare geladen.${neu ? ` ${neu === 1 ? "Ein Formular ist neu" : `${neu} Formulare sind neu`} — der nächste Nachhol-Lauf (in höchstens 5 Minuten) holt ${neu === 1 ? "seine" : "ihre"} Leads ab der Anlage (höchstens 3 Tage zurück; ist ein Formular älter, nennt das Lagezimmer den Tag für „Rückstand nachholen“).` : ""}`);
      stand.neu();
    }
    catch (err: any) { melden(err.message); } finally { setBeschaeftigt(null); }
  };
  const alarmErledigt = async (id: number) => {
    try { await senden(`/chef/lead-motor/alarm/${id}/erledigt`, {}); stand.neu(); } catch (err: any) { melden(err.message); }
  };
  const messungSchalten = async (welcher: "web" | "crm" | "global", an: boolean) => {
    setBeschaeftigt(`messung-${welcher}`);
    try {
      await senden("/chef/lead-motor/messung/schalter", { welcher, an });
      melden(welcher === "web"
        ? (an ? "Web-Messung an." : "Web-Messung aus.")
        : welcher === "global"
        ? (an ? "Global-Leads an — Meta erfährt ab sofort, wer weiterkommt." : "Global-Leads aus — ab sofort geht nichts mehr an Meta.")
        : (an ? "Stufenmeldung an — Meta erfährt, wer zahlt." : "Stufenmeldung aus."));
      stand.neu();
    } catch (err: any) { melden(err.message); } finally { setBeschaeftigt(null); }
  };
  const datensatzSpeichern = async () => {
    setBeschaeftigt("datensatz");
    try { const j = await senden("/chef/lead-motor/messung/datensatz", { id: datensatzFeld }); melden(`Datensatz ${j.id} gespeichert.`); setDatensatzFeld(""); stand.neu(); }
    catch (err: any) { melden(err.message); } finally { setBeschaeftigt(null); }
  };
  const jetztSenden = async () => {
    setBeschaeftigt("senden");
    try { const j = await senden("/chef/lead-motor/messung/senden", {}); melden(`${j.ergebnis?.gesendet ?? 0} Ereignis(se) gemeldet${j.ergebnis?.fehler ? `, ${j.ergebnis.fehler} mit Fehler` : ""}.`); stand.neu(); }
    catch (err: any) { melden(err.message); } finally { setBeschaeftigt(null); }
  };
  const probe = async () => {
    setBeschaeftigt("probe");
    try { const j = await senden("/chef/lead-motor/messung/probe", { testCode }); melden(`Probe angekommen (${j.angenommen} Ereignis) — siehe „Testereignisse“.`); }
    catch (err: any) { melden(err.message); } finally { setBeschaeftigt(null); }
  };
  const kopieren = async (text: string) => {
    try { await navigator.clipboard.writeText(text); melden("Kopiert."); } catch { melden("Kopieren ging nicht — bitte markieren und kopieren."); }
  };

  const direkt = !!s?.konfig.bereit && !!s?.pruefliste?.bereit;
  // E-244 (26.09.2026): Eine grüne Prüfliste beweist den Webhook NICHT — Meta zeigt
  // Abos auch dann als bestehend, wenn nie etwas geliefert wird. Bewiesen ist er erst,
  // wenn eine Lead-Meldung angekommen ist, deren Lead sich abrufen ließ (letzteMeldung;
  // die Beispielmeldung „Test“ aus dem App-Dashboard zählt nicht — Route über webhookBeweis).
  const webhookBewiesen = !!s?.letzteMeldung;
  const auslieferung = s?.alarme.find((a) => a.art === "auslieferung") ?? null;
  const auslieferungTitel = auslieferung ? auslieferung.text.split(" — ")[0] : null;
  const punktKlasse = !s ? "" : s.alarme.length ? " warn" : direkt && webhookBewiesen ? " an" : s.konfig.bereit ? " halb" : "";
  const letzterLeadText = s?.letzterLead ? `Letzter Lead ${seit(s.letzterLead.am)} (${s.letzterLead.weg}).` : "Noch kein Lead.";
  const kopfSatz = !s ? "" : !s.konfig.bereit
    ? "Meta-Zugang fehlt — Leads kommen bis dahin über Make (dort Weg 1 löschen)."
    : !direkt
      ? "Zugang steht — jetzt „Verbindung einrichten“ drücken."
      : webhookBewiesen
        ? `Webhook bestätigt${s.ersteMeldung ? ` (erste Meldung am ${zeit(s.ersteMeldung)})` : ""}. ${letzterLeadText}`
        : `Verbunden, aber bisher nur Nachhol-Lauf — Webhook noch unbewiesen. ${letzterLeadText}`;
  const wege = s ? Object.entries(s.zahlen.jeWeg).sort((a, b) => b[1] - a[1]) : [];

  return (
    <div className="lm">
      <Rundgang raum="lead-motor" titel="Lead-Motor" schritte={RUNDGAENGE.leadMotor.schritte} />
      {stand.laedt && !s && <Geruest zeilen={8} />}
      {stand.fehler && <Fehlermeldung text={stand.fehler} erneut={stand.neu} />}
      {s && (
        <>
          <header className="lm-kopf">
            <div className="lm-wer">
              <span className={`lm-punkt${punktKlasse}`} aria-hidden="true" />
              <div>
                <h1>Lead-Motor</h1>
                <p>{kopfSatz}</p>
              </div>
            </div>
            <div className="lm-kopf-rechts">
              {auslieferungTitel && <span className="lm-chip rot" role="status">{auslieferungTitel}</span>}
              <span className="lm-still">Letzte Meldung von Meta: {s.letzteMeldung ? seit(s.letzteMeldung) : "noch keine"}</span>
            </div>
          </header>

          {s.alarme.length > 0 && (
            <section className="lm-alarme" aria-label="Alarme">
              {s.alarme.map((a) => (
                <div key={a.id} className="lm-alarm">
                  <div>
                    <b>{a.text.split(" — ")[0]}</b>
                    <p>{a.text.split(" — ").slice(1).join(" — ") || a.text}</p>
                    <span className="lm-still">seit {zeit(a.erstellt_am)}{a.zaehler > 1 ? ` · ${a.zaehler}× gemeldet` : ""}</span>
                  </div>
                  <button className="lm-klein" onClick={() => alarmErledigt(a.id)}>Erledigt</button>
                </div>
              ))}
            </section>
          )}

          <section className="lm-zahlen" aria-label="Kennzahlen der letzten 7 Tage">
            <Zahl titel="Leads heute" wert={s.zahlen.heute} unter={`${s.zahlen.woche} in 7 Tagen`} />
            <Zahl titel="Begrüßt" wert={s.zahlen.begruesst} unter={s.zahlen.begruessungFehler ? `${s.zahlen.begruessungFehler} fehlgeschlagen` : "in 7 Tagen"} ton={s.zahlen.begruessungFehler ? "rot" : undefined} />
            <Zahl titel="Link geöffnet" wert={s.zahlen.linkGeoeffnet} unter={`Mail ${s.zahlen.klicks.mail} · WhatsApp ${s.zahlen.klicks.whatsapp} · SMS ${s.zahlen.klicks.sms}`} ton="blau" />
            <Zahl titel="Antrag begonnen" wert={s.zahlen.antrag} unter={s.zahlen.woche ? `${Math.round((s.zahlen.antrag / s.zahlen.woche) * 100)} % der Leads (7 Tage)` : "in 7 Tagen"} ton="gruen" />
            <Zahl titel="WhatsApp möglich" wert={s.zahlen.whatsappJa} unter={s.zahlen.woche ? `${Math.round((s.zahlen.whatsappJa / s.zahlen.woche) * 100)} % · Rest Festnetz/ohne Nr.` : "Leads mit Handynummer"} />
            <div className="lm-zahl lm-wege">
              <span className="lm-zahl-titel">Eingang je Weg (7 Tage)</span>
              <div className="lm-chips">
                {wege.length ? wege.map(([w, n]) => <span key={w} className={`lm-chip${w.startsWith("meta") ? " blau" : ""}`}>{s.wegText[w] ?? w} {n}</span>) : <span className="lm-still">noch keine</span>}
              </div>
            </div>
          </section>

          {/* E-239: Werbekosten neben echtem Geld — was kostet ein zahlender Kunde? */}
          <KostenKarte melden={melden} />

          {/* E-476: das Lead-Dossier an Justin — Schalter, KI-Deckel, Vorschau, Prüfversand, Sammel-Mail. */}
          <DossierKarte melden={melden} zeigen={(betreff, html) => setVorschau({ betreff, html, beispiel: false, titel: "So bekäme Justin das Dossier (nur Vorschau, nichts gesendet)" })} />

          {/* E-476 Scheibe 4: Justins Lead-Mails — Willkommen, Nachfass, Antworten; Schalter, Stand, Vorschau, Prüfversand. */}
          <LeadMailsKarte melden={melden} zeigen={(betreff, html) => setVorschau({ betreff, html, beispiel: false, titel: "So bekäme der Lead die Mail von Justin (nur Vorschau, nichts gesendet)" })} />
          <MaraBusinessKarte melden={melden} />

          {/* E-476 Scheibe 5: Daniels Takt — Lead-Meldung, Erinnerung 15/60/120, Übersicht 18:30, Lead-Wächter, Altbestand ableiten. */}
          <TaktKarte melden={melden} zeigen={(betreff, html, titel) => setVorschau({ betreff, html, beispiel: false, titel })} />

          <details className="lm-karte lm-klapp lm-verbindung"><summary>Verbindung zu Meta<span className="lm-klapp-still">Webhook, Rechte, Seite, Formulare</span></summary>
            <div className="lm-karte-kopf">
              <div>
                <p className="lm-still">{s.pruefliste ? `Zuletzt geprüft ${seit(s.pruefliste.am)}` : "Noch nie geprüft."} · Webhook-Adresse: <code>{s.adressen.webhook}</code></p>
              </div>
              <div className="lm-knoepfe">
                <button className="lm-knopf" onClick={() => verbindung(false)} disabled={!!beschaeftigt}>{beschaeftigt === "pruefen" ? "Prüft …" : "Erneut prüfen"}</button>
                <button className="lm-knopf voll" onClick={() => verbindung(true)} disabled={!!beschaeftigt || !s.konfig.bereit}
                  title={s.konfig.bereit ? "Webhook bei Meta eintragen, Seite abonnieren, Formulare laden" : "Erst die drei Zugangswerte in Render eintragen"}>
                  {beschaeftigt === "einrichten" ? "Richtet ein …" : "Verbindung einrichten"}
                </button>
              </div>
            </div>
            {!s.konfig.bereit && (
              <div className="lm-hinweis">
                <b>Fehlt in Render:</b> {s.konfig.fehlt.join(", ")}.
                <span> dashboard.render.com → fiaon-plattform → Environment. Werte nie in Chat oder Mail.</span>
              </div>
            )}
            <ul className="lm-pruefliste">
              {(s.pruefliste?.punkte ?? []).map((p) => (
                <li key={p.key} className={p.ok === true ? "ok" : p.ok === false ? "fehlt" : "offen"}>
                  <span className="lm-haken" aria-label={p.ok === true ? "erledigt" : p.ok === false ? "fehlt" : "offen"}>{p.ok === true ? "✓" : p.ok === false ? "✕" : "–"}</span>
                  <div><b>{p.titel}</b><p>{p.text}</p></div>
                </li>
              ))}
              {!s.pruefliste && <li className="offen"><span className="lm-haken">–</span><div><b>Noch keine Prüfung</b><p>„Erneut prüfen“ zeigt, was fehlt.</p></div></li>}
            </ul>
          </details>

          <details className="lm-karte lm-klapp lm-messung"><summary>Messung an Meta<span className="lm-klapp-still">Pixel, Conversions API, Ereignisse</span></summary>
            <div className="lm-karte-kopf">
              <div>
                <p className="lm-still" title="Antrag begonnen, Antrag abgeschickt, Zahlung gebucht, Startgespräch. Pixel und Server tragen dieselbe Kennung — Meta zählt sie als eines.">
                  Damit Meta auf <b>zahlende Kunden</b> optimiert: Pixel und Server melden vier Schritte, Kontaktdaten nur verschlüsselt.
                </p>
              </div>
            </div>

            <div className="lm-mess-zeile">
              <div className="lm-mess-block">
                <span className="lm-etikett">Datensatz (Pixel)</span>
                {s.messung.datensatz
                  ? <p className="lm-mess-wert"><code>{s.messung.datensatz}</code> <span className="lm-chip gruen">steht</span></p>
                  : (
                    <div className="lm-reihe">
                      <input className="lm-feld" inputMode="numeric" placeholder="Kennung aus dem Events-Manager" value={datensatzFeld}
                        onChange={(e) => setDatensatzFeld(e.target.value)} aria-label="Kennung des Datensatzes" />
                      <button className="lm-knopf" onClick={datensatzSpeichern} disabled={!!beschaeftigt || datensatzFeld.replace(/\D/g, "").length < 10}>
                        {beschaeftigt === "datensatz" ? "Speichert …" : "Eintragen"}
                      </button>
                    </div>
                  )}
                {!s.messung.datensatz && <p className="lm-still">Kommt mit „Verbindung einrichten“ — oder hier eintragen.</p>}
              </div>

              <div className="lm-mess-block">
                <span className="lm-etikett">Web-Messung (Pixel + Server)</span>
                <button className={`lm-schalter${s.messung.web ? " an" : ""}`} onClick={() => messungSchalten("web", !s.messung.web)}
                  disabled={beschaeftigt === "messung-web"} aria-pressed={s.messung.web}>
                  <span className="lm-schalter-knopf" aria-hidden="true" />{s.messung.web ? "An" : "Aus"}
                </button>
                <p className="lm-still">Nur mit Marketing-Einwilligung im Cookie-Fenster.</p>
              </div>

              <div className="lm-mess-block">
                <span className="lm-etikett">Stufenmeldung (zahlende Leads)</span>
                <button className={`lm-schalter${s.messung.crm ? " an" : ""}`} onClick={() => messungSchalten("crm", !s.messung.crm)}
                  disabled={beschaeftigt === "messung-crm"} aria-pressed={s.messung.crm}>
                  <span className="lm-schalter-knopf" aria-hidden="true" />{s.messung.crm ? "An" : "Aus"}
                </button>
                <p className="lm-still" title="Grundlage für Conversion-Leads-Kampagnen">Meldet je Privat-Lead „Antrag fertig“ und „hat bezahlt“.</p>
              </div>

              {/* E-668: eigener Schalter für Firmenkunden, Vorgabe aus. */}
              <div className="lm-mess-block">
                <span className="lm-etikett">Global-Leads (Firmenkunden)</span>
                <button className={`lm-schalter${s.messung.global ? " an" : ""}`} onClick={() => messungSchalten("global", !s.messung.global)}
                  disabled={beschaeftigt === "messung-global"} aria-pressed={s.messung.global}>
                  <span className="lm-schalter-knopf" aria-hidden="true" />{s.messung.global ? "An" : "Aus"}
                </button>
                <p className="lm-still" title="Nur Lead-Kennung, Stufe und Zeitpunkt. Kein Name, keine Mail, kein Telefon, kein Betrag.">
                  Meldet Eingang, Gespräch, Prüfung, Vertrag und erste Zahlung.
                </p>
                {s.messung.global && !s.messung.crm && <p className="lm-still">Ruht, solange die Stufenmeldung aus ist.</p>}
              </div>
            </div>

            <div className="lm-chips lm-mess-heute">
              {s.messung.heute.length
                ? s.messung.heute.map((h) => <span key={h.name} className={`lm-chip${h.name === "Purchase" || h.name === "converted_lead" || h.name === GLOBAL_STUFE.zahlung ? " gruen" : " blau"}`}>{EREIGNIS_TEXT[h.name] ?? h.name} {h.n}</span>)
                : <span className="lm-still">Heute noch nichts gemeldet.</span>}
              {s.messung.offen > 0 && <span className={`lm-chip${s.messung.fehler ? " rot" : ""}`}>{s.messung.offen} wartet{s.messung.fehler ? ` · ${s.messung.fehler} mit Fehler` : ""}</span>}
            </div>
            {s.messung.letzterFehler && <div className="lm-hinweis gelb">Letzter Fehler: {s.messung.letzterFehler}</div>}

            <div className="lm-reihe">
              <input className="lm-feld" placeholder="Testcode (TEST12345)" value={testCode} onChange={(e) => setTestCode(e.target.value)} aria-label="Testcode aus dem Events-Manager" />
              <button className="lm-knopf" onClick={probe} disabled={!!beschaeftigt || !testCode.trim() || !s.messung.datensatz}
                title="Events-Manager → Datenquellen → Testereignisse → Code kopieren">
                {beschaeftigt === "probe" ? "Sendet …" : "Probe senden"}
              </button>
              <button className="lm-knopf" onClick={jetztSenden} disabled={!!beschaeftigt || !s.messung.offen}>
                {beschaeftigt === "senden" ? "Sendet …" : `Wartende senden${s.messung.offen ? ` (${s.messung.offen})` : ""}`}
              </button>
            </div>

            <details className="lm-unterklapp" onToggle={(e) => setEreignisseOffen((e.target as HTMLDetailsElement).open)}>
              <summary>Gemeldete Ereignisse (die letzten 40)</summary>
              {ereignisseOffen && <EreignisListe />}
            </details>
          </details>

          <details className="lm-karte lm-klapp lm-willkommen"><summary>Begrüßungsmail<span className="lm-klapp-still">Text, Schalter, Vorschau</span></summary>
            <div className="lm-karte-kopf">
              <div>
                <p className="lm-still">Mail Sekunden nach dem Formular, mit persönlichem Link (Antrag vorausgefüllt).</p>
              </div>
              <button className={`lm-schalter${s.willkommen.an ? " an" : ""}`} onClick={() => willkommenSchalten(!s.willkommen.an)} disabled={beschaeftigt === "willkommen"} aria-pressed={s.willkommen.an}>
                <span className="lm-schalter-knopf" aria-hidden="true" />
                {s.willkommen.an ? "An" : "Aus"}
              </button>
            </div>
            {!s.willkommen.an && (
              <div className="lm-hinweis gelb">
                Erst einschalten, wenn in Make („FIAON Lead #1“) Weg 3 (Brevo) gelöscht ist — sonst doppelte Begrüßung.
              </div>
            )}
            <div className="lm-knoepfe">
              <button className="lm-knopf" onClick={() => vorschauZeigen()} disabled={!!beschaeftigt}>{beschaeftigt === "vorschau" ? "Baut …" : "Vorschau"}</button>
              <button className="lm-knopf" onClick={pruefversand} disabled={!!beschaeftigt || !s.willkommen.testAdresse}
                title={s.willkommen.testAdresse ? `An ${s.willkommen.testAdresse}` : "Im Mailwerk eine Testadresse eintragen"}>
                {beschaeftigt === "pruefung" ? "Sendet …" : `Prüfversand${s.willkommen.testAdresse ? ` an ${s.willkommen.testAdresse}` : ""}`}
              </button>
            </div>
          </details>

          <details className="lm-karte lm-klapp lm-rueckstand"><summary>Rückstand nachholen<span className="lm-klapp-still">Leads bei Meta abholen</span></summary>
            <div className="lm-karte-kopf">
              <div>
                <p className="lm-still" title="Der Nachhol-Lauf fragt alle 5 Minuten jedes bekannte Formular ab und sucht alle 15 Minuten selbst nach neuen (deren Leads holt er bis 3 Tage zurück; Älteres meldet das Lagezimmer mit dem Tag für diesen Knopf).">Holt alles ab einem Tag nach, ohne Doppelte. Meta hält Leads 90 Tage. {s.nachholBis ? `Nachhol-Lauf steht bei ${zeit(s.nachholBis)}.` : ""}</p>
              </div>
            </div>
            <div className="lm-reihe">
              <label className="lm-etikett" htmlFor="lm-seit">Seit</label>
              <input id="lm-seit" type="date" className="lm-feld" value={seitDatum} max={heuteIso()} onChange={(e) => setSeitDatum(e.target.value)} />
              <button className="lm-knopf voll" onClick={nachholen} disabled={!!beschaeftigt || !s.konfig.bereit} title={s.konfig.bereit ? "" : "Erst den Meta-Zugang eintragen"}>
                {beschaeftigt === "nachholen" ? "Holt nach …" : "Nachholen"}
              </button>
            </div>
            {nachholErgebnis && (
              <p className="lm-ergebnis">
                {nachholErgebnis.formulare} Formulare gefragt · {nachholErgebnis.gefunden} Leads bei Meta · <b>{nachholErgebnis.neu} neu angelegt</b> · {nachholErgebnis.schonDa} schon da
                {nachholErgebnis.ungueltig ? ` · ${nachholErgebnis.ungueltig} ohne Mail und Telefon` : ""}
                {nachholErgebnis.test ? ` · ${nachholErgebnis.test} Test-Lead${nachholErgebnis.test === 1 ? "" : "s"} von Meta (nicht angelegt)` : ""}
                {nachholErgebnis.fehler?.length ? <span className="lm-rot"> · {nachholErgebnis.fehler.join(" · ")}</span> : null}
              </p>
            )}
          </details>

          <details className="lm-karte lm-klapp lm-formulare"><summary>Formulare<span className="lm-klapp-still">Meta-Formulare und ihre Felder</span></summary>
            <div className="lm-karte-kopf">
              <div>
                <p className="lm-still">WhatsApp-Erlaubnis steht im Hinweistext — kein Kästchen nötig, nur ein Nein zählt.</p>
              </div>
              <button className="lm-knopf" onClick={formulareNeu} disabled={!!beschaeftigt || !s.konfig.bereit}>{beschaeftigt === "formulare" ? "Lädt …" : "Formulare neu laden"}</button>
            </div>
            {s.formulare.length === 0 ? <p className="lm-leer">Noch keine Formulare — sie erscheinen nach „Verbindung einrichten“.</p> : (
              <div className="lm-tabelle-huelle">
                <table className="lm-tabelle">
                  <thead><tr><th>Formular</th><th>Status</th><th>Leads 7 T</th><th>Hinweistext / Kästchen</th></tr></thead>
                  <tbody>
                    {s.formulare.map((f) => (
                      <tr key={f.id}>
                        <td><b>{f.name || f.id}</b><span className="lm-still"> · {f.id}</span></td>
                        <td>{(f.status || "—").toLowerCase() === "active" ? "aktiv" : (f.status || "—").toLowerCase() === "archived" ? "archiviert" : f.status || "—"}</td>
                        <td className="lm-zahlzelle">{f.leads_woche}</td>
                        <td>
                          {(f.kaestchen ?? []).filter((k) => k.key).length === 0
                            ? <span className="lm-chip gruen">Hinweistext — alle erlaubt</span>
                            : (
                              <>
                                <span className="lm-chip">{(f.kaestchen ?? []).filter((k) => k.key).length} Kästchen im Formular</span>
                                <span className="lm-still"> Ohne Haken keine WhatsApp.</span>
                              </>
                            )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </details>

          <section className="lm-karte lm-leads" aria-label="Letzte Leads">
            <div className="lm-karte-kopf">
              <div>
                <h2>Letzte Leads</h2>
                <p className="lm-still">Die jüngsten 60</p>
              </div>
              <div className="lm-reiter">
                {[["", "Alle"], ["meta_webhook", "Meta direkt"], ["meta_nachhol", "Nachgeholt"], ["meta_rueckstand", "Rückstand"], ["make", "Make"]].map(([w, t]) => (
                  <button key={w || "alle"} className={`lm-reiter-knopf${wegFilter === w ? " an" : ""}`} onClick={() => setWegFilter(w)}>{t}</button>
                ))}
              </div>
            </div>
            {leads.fehler && <Fehlermeldung text={leads.fehler} erneut={leads.neu} />}
            {leads.laedt && !leads.daten && <Geruest zeilen={5} />}
            {leads.daten && (leads.daten.leads.length === 0 ? <p className="lm-leer">Keine Leads auf diesem Weg.</p> : (
              <ul className="lm-liste">
                {leads.daten.leads.map((l) => (
                  <li key={l.id} className="lm-zeile">
                    <div className="lm-zeile-kopf">
                      {l.personId
                        ? <a className="lm-name" href={akteLink(l.personId, "chef") ?? undefined} target="_blank" rel="noreferrer">{l.name}</a>
                        : <span className="lm-name">{l.name}</span>}
                      {l.nameUnbrauchbar && <span className="lm-chip gelb" title="Die Anrede lautet „Guten Tag,“ ohne Namen">Name unbrauchbar</span>}
                      <span className={`lm-chip${l.weg.startsWith("meta") ? " blau" : ""}`}>{l.wegText}</span>
                      {l.plattform && <span className="lm-chip">{l.plattform === "instagram" ? "Instagram" : l.plattform === "facebook" ? "Facebook" : l.plattform}</span>}
                      <span className="lm-still">{zeit(l.am)}</span>
                    </div>
                    <div className="lm-zeile-mitte">
                      {(l.kampagne || l.anzeige) && <span>{[l.kampagne, l.gruppe, l.anzeige].filter(Boolean).join(" › ")}</span>}
                      {l.formular && <span className="lm-still">Formular: {l.formular}</span>}
                    </div>
                    <div className="lm-zeile-fuss">
                      <span className={`lm-chip${l.whatsapp.moeglich ? " gruen" : ""}`} title={l.whatsapp.nummer ? `+${l.whatsapp.nummer}` : ""}>{l.whatsapp.grund}</span>
                      <span className={`lm-chip${l.begruessung.status === "gesendet" ? " gruen" : l.begruessung.status === "fehler" ? " rot" : ""}`} title={l.begruessung.grund ?? ""}>
                        {BEGRUESSUNG_TEXT[l.begruessung.status ?? ""] ?? "Noch nicht begrüßt"}{l.begruessung.status === "ausgelassen" && l.begruessung.grund ? `: ${l.begruessung.grund}` : ""}
                      </span>
                      <span className={`lm-chip${l.link.am ? " blau" : ""}`}>{l.link.am ? `Link geöffnet ${seit(l.link.am)}${l.link.klicks > 1 ? ` · ${l.link.klicks}×` : ""}` : "Link nicht geöffnet"}</span>
                      <span className={`lm-chip${l.antrag ? " gruen" : ""}`}>{l.antrag ? `Antrag ${l.antrag}` : "Kein Antrag"}</span>
                      <button className="lm-klein" onClick={() => vorschauZeigen(l.id)}>Begrüßung ansehen</button>
                    </div>
                  </li>
                ))}
              </ul>
            ))}
          </section>

          <Vorlagen melden={setMeldung} />
          {/* E-222/E-223: Werkstatt, Geschäftsprofil und die WhatsApp-Kette. */}
          <Werkstatt melden={setMeldung} />

          <details className="lm-karte lm-texte">
            <summary>Hinweistext im Meta-Formular</summary>
            <div className="lm-texte-inhalt">
              <div className="lm-einwilligung">
                <h3>Hinweistext im Meta-Formular</h3>
                <p className="lm-still" title="Mit Kästchen dürften wir nur der Hälfte schreiben.">Formular → „Datenschutzrichtlinie“ → „Eigene Hinweise“ → Text, KEIN Kästchen. Vom Anwalt absegnen lassen.</p>
                <blockquote>{s.texte.einwilligung}</blockquote>
                <button className="lm-knopf" onClick={() => kopieren(s.texte.einwilligung)}>Text kopieren</button>
              </div>
            </div>
          </details>

          <details className="lm-karte lm-meldungen" onToggle={(e) => setMeldungenOffen((e.target as HTMLDetailsElement).open)}>
            <summary>Meldungen von Meta (die letzten 40)</summary>
            {meldungenOffen && <MeldungenListe />}
          </details>
        </>
      )}

      {vorschau && (
        <div className="lm-schleier" role="dialog" aria-modal="true" aria-label={vorschau.titel ? "Vorschau des Lead-Dossiers" : "Vorschau der Begrüßungsmail"} onClick={() => setVorschau(null)}>
          <div className="lm-fenster" onClick={(e) => e.stopPropagation()}>
            <div className="lm-fenster-kopf">
              <div>
                <span className="lm-still">{vorschau.titel ?? (vorschau.beispiel ? "Beispiel (Maria Muster)" : "So bekäme dieser Lead die Mail")}</span>
                <h2>{vorschau.betreff}</h2>
              </div>
              <button className="lm-klein" onClick={() => setVorschau(null)}>Schließen</button>
            </div>
            <iframe className="lm-vorschau" title="Begrüßungsmail" srcDoc={vorschau.html} sandbox="" />
          </div>
        </div>
      )}
      {meldung && <div className="lm-meldung" role="status">{meldung}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE WHATSAPP-VORLAGEN — MIT KNÖPFEN (23.09.2026, E-215)
//
// Justin: „Ich kann keine Vorlage einreichen, weil ich keinen Knopf dafür habe.
// … mach die Seite ein wenig übersichtlicher und cleaner, ich finde mich da
// nicht zurecht!"
//
// VORHER lagen die Vorlagen als Vorschau-Liste in einer zugeklappten Lade mit
// der Überschrift „Texte zur Freigabe" — ohne eine einzige Handlung. Man konnte
// sie lesen und sonst nichts.
//
// NACHHER ist es ein eigener Bereich mit dem, was man wissen und tun muss:
// oben eine Zeile, die sagt, wie viele nutzbar sind und was zu tun ist; dann
// die zwei Knöpfe; darunter die Liste mit dem Stand JEDER Vorlage. Die Texte
// selbst stehen in einer Lade darunter — wer sie lesen will, klappt sie auf;
// wer einreichen will, muss nicht daran vorbei.
// ═══════════════════════════════════════════════════════════════════════════
interface VorlageStand {
  name: string; zweck: string; wann: string; kategorie: string;
  text: string; beispiele: string[]; knoepfe: WaKnopf[]; status: string;
}
const STATUS_TEXT: Record<string, { text: string; ton: string }> = {
  APPROVED: { text: "freigegeben", ton: "gruen" },
  PENDING: { text: "in Prüfung", ton: "gelb" },
  REJECTED: { text: "abgelehnt", ton: "rot" },
  PAUSED: { text: "pausiert", ton: "gelb" },
  DISABLED: { text: "gesperrt", ton: "rot" },
  FEHLT: { text: "noch nicht eingereicht", ton: "" },
};

interface Lauf { laeuft: boolean; was: string | null; gesamt: number; fertig: number; ergebnis: any; fehler: string | null }

function Vorlagen({ melden }: { melden: (t: string) => void }) {
  const d = useDaten<{ vorlagen: VorlageStand[]; altlasten: { name: string; status: string }[]; lauf: Lauf }>("/chef/lead-motor/vorlagen");
  const [busy, setBusy] = useState<string | null>(null);
  const [offen, setOffen] = useState<string | null>(null);

  // ── E-217: NACHFRAGEN STATT WARTEN ─────────────────────────────────────
  // Vierzehn Vorlagen an Meta dauerten 94 Sekunden; der Knopf stand
  // anderthalb Minuten auf „Reicht ein …" und sah aus wie kaputt. Jetzt läuft
  // die Arbeit im Hintergrund, und die Seite fragt alle drei Sekunden nach.
  const laeuft = d.daten?.lauf?.laeuft === true;
  useEffect(() => {
    if (!laeuft) return;
    const t = window.setInterval(() => d.neu(), 3000);
    return () => window.clearInterval(t);
    // `d.neu` ist stabil; die Abhängigkeit ist bewusst nur der Laufzustand.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [laeuft]);

  // Ist der Lauf fertig, einmal melden — und danach nicht wieder.
  const [gemeldet, setGemeldet] = useState<string | null>(null);
  useEffect(() => {
    const l = d.daten?.lauf;
    if (!l || l.laeuft || !l.ergebnis) return;
    const kennung = `${l.was}-${JSON.stringify(l.ergebnis).length}`;
    if (gemeldet === kennung) return;
    setGemeldet(kennung);
    if (l.was === "einreichen") {
      const f = (l.ergebnis.fehler ?? []).map((x: any) => `${x.name}: ${x.grund}`).join(" · ");
      melden(`${l.ergebnis.eingereicht?.length ?? 0} eingereicht, ${l.ergebnis.schonDa?.length ?? 0} lagen schon bei Meta.${f ? ` Nicht durchgekommen — ${f}` : " Meta prüft (Minuten bis Stunden)."}`);
    } else if (l.was === "aufraeumen") {
      melden(`${l.ergebnis.geloescht?.length ?? 0} alte Vorlage(n) bei Meta gelöscht.`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.daten?.lauf]);

  const tun = async (pfad: string, koerper: unknown, was: string) => {
    setBusy(was);
    try {
      const r = await fetch(`${API}${pfad}`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(koerper ?? {}),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || "Das hat nicht geklappt.");
      return j;
    } finally { setBusy(null); }
  };

  const einreichen = async () => {
    try {
      await tun("/chef/lead-motor/vorlagen/einreichen", {}, "ein");
      melden("Läuft — die Vorlagen gehen an Meta.");
      setGemeldet(null);
      d.neu();
    } catch (e: any) { melden(e.message); }
  };

  const aufraeumen = async () => {
    try {
      const probe = await tun("/chef/lead-motor/vorlagen/aufraeumen", { ausfuehren: false }, "auf");
      if (!probe.geloescht.length) { melden("Nichts aufzuräumen."); return; }
      if (!window.confirm(`Bei Meta endgültig löschen:\n\n${probe.geloescht.join("\n")}\n\nDas lässt sich nicht rückgängig machen.`)) return;
      await tun("/chef/lead-motor/vorlagen/aufraeumen", { ausfuehren: true }, "auf");
      melden("Läuft — die alten Vorlagen werden bei Meta gelöscht.");
      setGemeldet(null);
      d.neu();
    } catch (e: any) { melden(e.message); }
  };

  if (d.fehler) return <section className="lm-karte"><h2>WhatsApp-Vorlagen</h2><Fehlermeldung text={d.fehler} erneut={d.neu} /></section>;
  if (!d.daten) return <section className="lm-karte"><h2>WhatsApp-Vorlagen</h2><Geruest zeilen={3} /></section>;

  const v = d.daten.vorlagen;
  const frei = v.filter((x) => x.status === "APPROVED").length;
  const pruefung = v.filter((x) => x.status === "PENDING").length;
  const fehlt = v.filter((x) => x.status === "FEHLT").length;
  const satz = fehlt > 0
    ? `${fehlt} von ${v.length} noch nicht bei Meta — ohne Freigabe nichts außerhalb des 24-h-Fensters.`
    : pruefung > 0
      ? `${pruefung} in Prüfung bei Meta (Minuten bis Stunden).`
      : `Alle ${v.length} freigegeben.`;

  return (
    <section className="lm-karte lm-vorlagen-karte" aria-label="WhatsApp-Vorlagen">
      <div className="lm-karte-kopf">
        <div>
          <h2>WhatsApp-Vorlagen</h2>
          <p className="lm-still">{satz}</p>
        </div>
        <div className="lm-vorlagen-tun">
          <button className="lm-knopf" disabled={!!busy || laeuft || fehlt === 0} onClick={() => void einreichen()}>
            {laeuft && d.daten.lauf.was === "einreichen"
              ? `Reicht ein … ${d.daten.lauf.fertig}/${d.daten.lauf.gesamt || fehlt}`
              : busy === "ein" ? "Startet …" : fehlt > 0 ? `${fehlt} bei Meta einreichen` : "Alle sind eingereicht"}
          </button>
          {d.daten.altlasten.length > 0 && (
            <button className="lm-klein" disabled={!!busy || laeuft} onClick={() => void aufraeumen()}>
              {laeuft && d.daten.lauf.was === "aufraeumen"
                ? `Räumt auf … ${d.daten.lauf.fertig}/${d.daten.lauf.gesamt || d.daten.altlasten.length}`
                : busy === "auf" ? "Startet …" : `${d.daten.altlasten.length} alte aufräumen`}
            </button>
          )}
        </div>
      </div>

      <div className="lm-vl-zahlen">
        <span className="lm-chip gruen">{frei} freigegeben</span>
        {pruefung > 0 && <span className="lm-chip gelb">{pruefung} in Prüfung</span>}
        {fehlt > 0 && <span className="lm-chip">{fehlt} offen</span>}
        {d.daten.altlasten.length > 0 && <span className="lm-chip rot">{d.daten.altlasten.length} Altlasten bei Meta</span>}
      </div>

      <ul className="lm-vl-liste">
        {v.map((x) => {
          const st = STATUS_TEXT[x.status] ?? { text: x.status.toLowerCase(), ton: "" };
          const auf = offen === x.name;
          return (
            <li key={x.name} className={auf ? "auf" : ""}>
              <button type="button" className="lm-vl-zeile" onClick={() => setOffen(auf ? null : x.name)}>
                <span className="lm-vl-zweck">{x.zweck}</span>
                <span className={`lm-chip ${st.ton}`}>{st.text}</span>
              </button>
              {auf && (
                <div className="lm-vl-auf">
                  <p className="lm-still">{x.wann}</p>
                  <div className="lm-blase">
                    <p>{x.text.replace("{{1}}", x.beispiele[0] ?? "Frau Muster").replace("{{2}}", x.beispiele[1] ?? "").replace("{{3}}", x.beispiele[2] ?? "")}</p>
                    {x.knoepfe.length > 0 && <div className="lm-blase-knoepfe">{x.knoepfe.map((k) => <span key={k.text}>{k.typ === "URL" ? "↗ " : ""}{k.text}</span>)}</div>}
                  </div>
                  <span className="lm-still">Name bei Meta: {x.name} · {x.kategorie === "UTILITY" ? "Service" : "Werbung"}</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE WERKSTATT (23.09.2026, E-222/E-223)
//
// Justin: „Gib mir auch die Möglichkeit mit allen Funktionen, die Meta
// anbietet, dass wir selbst Vorlagen anlegen, bearbeiten und gestalten können."
// Und: „Mache das SUPER seriös, damit das zur Verkaufsmaschine wird."
//
// Drei Dinge an einem Ort: das Geschäftsprofil (was der Kunde im Chat oben
// sieht), eigene Vorlagen (anlegen, ändern, löschen) und der Schalter für die
// WhatsApp-Kette an neue Leads.
// ═══════════════════════════════════════════════════════════════════════════
interface EigeneVorlage {
  name: string; kategorie: string; zweck: string; wann: string;
  kopf?: string; fuss?: string; text: string; beispiele: string[]; knoepfe: WaKnopf[];
  inkassoErlaubt?: boolean;
}
const LEER: EigeneVorlage = {
  name: "", kategorie: "UTILITY", zweck: "", wann: "", kopf: "", fuss: "FIAON LTD · Antworten Sie jederzeit hier",
  text: "", beispiele: [], knoepfe: [],
};

function Werkstatt({ melden }: { melden: (t: string) => void }) {
  const d = useDaten<{ eigene: EigeneVorlage[]; profil: any; vorschlag: any; kette: boolean }>("/chef/lead-motor/werkstatt");
  const [bau, setBau] = useState<EigeneVorlage | null>(null);
  const [funde, setFunde] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [profil, setProfil] = useState<any | null>(null);

  useEffect(() => { if (d.daten?.profil && !profil) setProfil({ ...d.daten.profil }); }, [d.daten, profil]);

  const ruf = async (pfad: string, koerper?: unknown) => {
    const r = await fetch(`${API}${pfad}`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(koerper ?? {}),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || j?.ok === false) throw new Error(j?.error || "Das hat nicht geklappt.");
    return j;
  };

  // Die Prüfung läuft beim Tippen — der Mensch soll nicht erst beim Speichern
  // erfahren, dass ein Wort nicht geht.
  useEffect(() => {
    if (!bau?.text) { setFunde([]); return; }
    const t = window.setTimeout(() => {
      void ruf("/chef/lead-motor/werkstatt/pruefen", bau).then((j) => setFunde(j.funde ?? [])).catch(() => {});
    }, 500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bau?.text, bau?.inkassoErlaubt]);

  const speichern = async () => {
    if (!bau) return;
    setBusy("v");
    try {
      await ruf("/chef/lead-motor/werkstatt/vorlage", bau);
      melden("Gespeichert — „einreichen“ oben schickt sie an Meta.");
      setBau(null); d.neu();
    } catch (e: any) { melden(e.message); } finally { setBusy(null); }
  };

  if (d.fehler) return <section className="lm-karte"><h2>Werkstatt</h2><Fehlermeldung text={d.fehler} erneut={d.neu} /></section>;
  if (!d.daten) return <section className="lm-karte"><h2>Werkstatt</h2><Geruest zeilen={3} /></section>;

  const varianten = (bau?.text.match(/\{\{\d\}\}/g) ?? []).length;

  return (
    <section className="lm-karte lm-werkstatt" aria-label="Werkstatt">
      <div className="lm-karte-kopf">
        <div>
          <h2>Werkstatt</h2>
          <p className="lm-still">Profil, eigene Vorlagen, WhatsApp-Kette</p>
        </div>
        <button type="button" className={`lm-knopf${d.daten.kette ? "" : " "}`}
          onClick={() => void ruf("/chef/lead-motor/werkstatt/kette", { an: !d.daten!.kette })
            .then(() => { melden(d.daten!.kette ? "Kette aus — keine WhatsApp mehr an neue Leads." : "Kette an — neue Leads bekommen sofort ihre erste WhatsApp."); d.neu(); })
            .catch((e) => melden(e.message))}>
          {d.daten.kette ? "WhatsApp-Kette läuft" : "WhatsApp-Kette einschalten"}
        </button>
      </div>

      {/* ── Geschäftsprofil ──────────────────────────────────────────── */}
      <details className="lm-profil">
        <summary>Geschäftsprofil (Kopf im Chat)</summary>
        {profil && (
          <div className="lm-profil-felder">
            <label>Statuszeile<input value={profil.about ?? ""} maxLength={139} onChange={(e) => setProfil({ ...profil, about: e.target.value })} /></label>
            <label>Beschreibung<textarea rows={3} value={profil.description ?? ""} maxLength={512} onChange={(e) => setProfil({ ...profil, description: e.target.value })} /></label>
            <label>Anschrift<input value={profil.address ?? ""} maxLength={256} onChange={(e) => setProfil({ ...profil, address: e.target.value })} /></label>
            <label>E-Mail<input value={profil.email ?? ""} maxLength={128} onChange={(e) => setProfil({ ...profil, email: e.target.value })} /></label>
            <label>Website<input value={(profil.websites ?? [])[0] ?? ""} onChange={(e) => setProfil({ ...profil, websites: [e.target.value, (profil.websites ?? [])[1]].filter(Boolean) })} /></label>
            <div className="lm-profil-tun">
              <button type="button" className="lm-knopf" disabled={busy === "p"}
                onClick={() => { setBusy("p"); void ruf("/chef/lead-motor/werkstatt/profil", profil).then(() => { melden("Profil gesetzt — der Kunde sieht es beim nächsten Öffnen."); d.neu(); }).catch((e) => melden(e.message)).finally(() => setBusy(null)); }}>
                {busy === "p" ? "Setzt …" : "Profil setzen"}
              </button>
              <button type="button" className="lm-klein" onClick={() => setProfil({ ...profil, ...d.daten!.vorschlag })}>Vorschlag übernehmen</button>
            </div>
            <p className="lm-still">
              Profilbild: Meta Business Suite → WhatsApp Manager → Telefonnummer → Profil.
            </p>
          </div>
        )}
      </details>

      {/* ── Eigene Vorlagen ──────────────────────────────────────────── */}
      <div className="lm-eigene">
        <div className="lm-eigene-kopf">
          <h3>Eigene Vorlagen ({d.daten.eigene.length})</h3>
          <button type="button" className="lm-klein" onClick={() => setBau({ ...LEER })}>Neue Vorlage</button>
        </div>
        {d.daten.eigene.map((v) => (
          <div key={v.name} className="lm-eigene-zeile">
            <div>
              <b>{v.zweck || v.name}</b>
              <span className="lm-still">{v.name} · {v.kategorie === "UTILITY" ? "Service" : "Werbung"}{v.inkassoErlaubt ? " · Zahlungserinnerung" : ""}</span>
            </div>
            <div className="lm-eigene-tun">
              <button type="button" className="lm-klein" onClick={() => setBau({ ...LEER, ...v })}>Ändern</button>
              <button type="button" className="lm-klein" onClick={() => {
                if (window.confirm(`Vorlage „${v.name}" löschen? Bei Meta bleibt sie, bis du oben aufräumst.`)) {
                  void ruf("/chef/lead-motor/werkstatt/vorlage", { name: v.name, loeschen: true }).then(() => { melden("Gelöscht."); d.neu(); }).catch((e) => melden(e.message));
                }
              }}>Löschen</button>
            </div>
          </div>
        ))}
      </div>

      {/* ── Der Bauplatz ─────────────────────────────────────────────── */}
      {bau && (
        <div className="lm-bau">
          <div className="lm-bau-felder">
            <label>Name bei Meta<input value={bau.name} onChange={(e) => setBau({ ...bau, name: e.target.value })} placeholder="z. B. fiaon_kk_sommeraktion" /></label>
            <label>Wofür<input value={bau.zweck} onChange={(e) => setBau({ ...bau, zweck: e.target.value })} placeholder="Steht in der Auswahlliste der Mitarbeiter" /></label>
            <label>Art
              <select value={bau.kategorie} onChange={(e) => setBau({ ...bau, kategorie: e.target.value })}>
                <option value="UTILITY">Service (Vorgang, Erinnerung, Bestätigung)</option>
                <option value="MARKETING">Werbung (Angebot, Nachfassen)</option>
              </select>
            </label>
            <label>Kopfzeile <small>höchstens 60</small><input value={bau.kopf ?? ""} maxLength={60} onChange={(e) => setBau({ ...bau, kopf: e.target.value })} /></label>
            <label>Text <small>Platzhalter als {"{{1}}"}, {"{{2}}"} …</small>
              <textarea rows={5} value={bau.text} maxLength={1024} onChange={(e) => setBau({ ...bau, text: e.target.value })} /></label>
            <label>Fußzeile <small>höchstens 60</small><input value={bau.fuss ?? ""} maxLength={60} onChange={(e) => setBau({ ...bau, fuss: e.target.value })} /></label>
            {varianten > 0 && (
              <div className="lm-beispiele">
                <span className="lm-still">Ein Beispiel je Platzhalter (Pflicht bei Meta).</span>
                {Array.from({ length: varianten }, (_x, i) => (
                  <input key={i} value={bau.beispiele[i] ?? ""} placeholder={`Beispiel für {{${i + 1}}}`}
                    onChange={(e) => { const b = [...bau.beispiele]; b[i] = e.target.value; setBau({ ...bau, beispiele: b }); }} />
                ))}
              </div>
            )}
            <div className="lm-knoepfe-bau">
              <span className="lm-still">Knöpfe — höchstens zwei Links, Text je 25 Zeichen</span>
              {bau.knoepfe.map((k, i) => (
                <div key={i} className="lm-knopf-zeile">
                  <select value={k.typ} onChange={(e) => { const n = [...bau.knoepfe]; n[i] = e.target.value === "URL" ? { typ: "URL", text: k.text, url: "https://fiaon.com/start" } as any : { typ: "QUICK_REPLY", text: k.text }; setBau({ ...bau, knoepfe: n }); }}>
                    <option value="URL">Link</option>
                    <option value="QUICK_REPLY">Antwortknopf</option>
                  </select>
                  <input value={k.text} maxLength={25} placeholder="Aufschrift"
                    onChange={(e) => { const n = [...bau.knoepfe]; n[i] = { ...n[i], text: e.target.value } as any; setBau({ ...bau, knoepfe: n }); }} />
                  {k.typ === "URL" && (
                    <input value={(k as any).url ?? ""} placeholder="https://fiaon.com/…"
                      onChange={(e) => { const n = [...bau.knoepfe]; (n[i] as any).url = e.target.value; setBau({ ...bau, knoepfe: [...n] }); }} />
                  )}
                  <button type="button" className="lm-klein" onClick={() => setBau({ ...bau, knoepfe: bau.knoepfe.filter((_x, j) => j !== i) })}>×</button>
                </div>
              ))}
              <button type="button" className="lm-klein" onClick={() => setBau({ ...bau, knoepfe: [...bau.knoepfe, { typ: "QUICK_REPLY", text: "Ja, bitte" }] })}>Knopf hinzufügen</button>
            </div>
            <label className="lm-haken">
              <input type="checkbox" checked={bau.inkassoErlaubt === true} onChange={(e) => setBau({ ...bau, inkassoErlaubt: e.target.checked })} />
              Das ist eine Zahlungserinnerung zur eigenen Rechnung
              <small>Hebt die Inkasso-Sperre auf. Keine Frist mit Folgen, Gebühren oder Drohung — sonst lehnt Meta ab.</small>
            </label>
          </div>

          <div className="lm-vorschau-blase">
            <span className="lm-still">So sieht sie im Chat aus</span>
            <div className="lm-blase">
              {bau.kopf && <b>{bau.kopf}</b>}
              <p>{bau.text.replace(/\{\{(\d)\}\}/g, (_m, n) => bau.beispiele[Number(n) - 1] || `{{${n}}}`)}</p>
              {bau.fuss && <span className="lm-still">{bau.fuss}</span>}
              {bau.knoepfe.length > 0 && <div className="lm-blase-knoepfe">{bau.knoepfe.map((k, i) => <span key={i}>{k.typ === "URL" ? "↗ " : ""}{k.text}</span>)}</div>}
            </div>
            {funde.length > 0 && <ul className="lm-funde">{funde.map((f, i) => <li key={i}>{f}</li>)}</ul>}
          </div>

          <div className="lm-bau-tun">
            <button type="button" className="lm-knopf" disabled={busy === "v" || funde.length > 0 || bau.text.length < 10} onClick={() => void speichern()}>
              {busy === "v" ? "Speichert …" : "Vorlage speichern"}
            </button>
            <button type="button" className="lm-klein" onClick={() => { setBau(null); setFunde([]); }}>Abbrechen</button>
          </div>
        </div>
      )}
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DAS LEAD-DOSSIER AN JUSTIN (E-476, 05.11.2026)
//
// Justin: „Ich möchte für jeden Business-Kunden, der sich einträgt, eine E-Mail bekommen mit allen Details … und
// kurzen Backcheck.“ Kein neuer Raum — die Karte steht hier: drei Schalter (Dossier, KI-Hintergrund, Sammel-Mail für
// den Altbestand), der KI-Tagesdeckel, die Register-Credits des Monats, Vorschau und Prüfversand für eine echte
// Anfrage-Nummer und die letzten Dossiers. Regeln: server/lib/fiaon-lead-dossier.ts.
// ═══════════════════════════════════════════════════════════════════════════
interface DossierStand {
  einstellungen: {
    an: boolean; kiAn: boolean; sammelAn: boolean; ab: string | null; sammelAm: string | null; kiDeckelUsd: number; kiFristS: number; kiStundeMax?: number; anAdresse: string;
    /** E-602: Personen-Recherche (Vorgabe seit 19.12.2026 an) und Visitenkarte mit einem Faden je Lead (Vorgabe an). */
    personAn?: boolean; karteAn?: boolean;
    sammel?: { gesendetAm: string | null; fehlversuche: number; letzterVersuch: string | null; laeuftSeit: string | null; nichtsAm?: string | null };
  };
  kiHeuteUsd: number;
  register: { verbraucht: number; budget: number; monat: number; reserve: number };
  letzte: { id: number; anlass: string; anlassId: number; kanal: string | null; status: string; grund: string | null; temperatur: string | null;
    kiStatus: string | null; kiGrund: string | null; kiKostenCents: number; gesendetAm: string | null; kiAm: string | null; am: string; versuche: number; name: string | null }[];
}

const DOSSIER_STATUS: Record<string, string> = { gesendet: "gesendet", offen: "wartet", laeuft: "läuft", fehler: "Fehler", sammel: "in der Sammel-Mail", doppelt: "doppelt (keine eigene Mail)" };
const KI_STATUS: Record<string, string> = {
  fertig: "Hintergrund belegt", leer: "nichts Verlässliches", folgt: "KI folgt", pausiert: "KI pausiert", frist: "KI zu langsam",
  unvollstaendig: "KI unvollständig", fehler: "KI-Fehler", anbieter: "KI-Rückweg ohne Quellen", deckel: "Tagesdeckel", aus: "KI aus",
  keine_firma: "kein Beleg für eine Firma", laeuft: "KI läuft", gebremst: "gebremst (viele Anfragen)", entfallen: "entfallen (KI 48 h aus)",
  lead_deckel: "entfallen (Kostendeckel je Lead)",
};
const TEMPERATUR: Record<string, string> = { heiss: "heiß", warm: "warm", kalt: "kalt", offen: "offen" };
const dollar = (usd: number) => `${usd.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;

function DossierKarte({ melden, zeigen }: { melden: (t: string) => void; zeigen: (betreff: string, html: string) => void }) {
  const d = useDaten<DossierStand>("/chef/lead-motor/dossier");
  const [busy, setBusy] = useState<string | null>(null);
  const [anfrage, setAnfrage] = useState("");
  const [deckel, setDeckel] = useState("");
  const s = d.daten;
  const nummer = anfrage.replace(/\D/g, "");

  const schalten = async (schalter: "an" | "ki" | "sammel" | "person" | "karte", an: boolean) => {
    if (schalter === "an" && an && !window.confirm("Lead-Dossier einschalten?\n\nAb jetzt kommt zu jedem neuen Business-Lead eine Mail an Justin. Leads aus der Aus-Zeit kommen nicht einzeln hinterher.")) return;
    // E-476 Nachbesserung: Die KI prüft öffentliche Firmendaten über einen Dienstleister — erst mit dem Satz in der Datenschutzerklärung.
    if (schalter === "ki" && an && !window.confirm("KI-Hintergrund einschalten?\n\nDie Websuche prüft öffentliche Angaben zur Firma und zur geschäftlichen Rolle (Dienstleister: OpenAI). Vorher muss der Satz dazu in der Datenschutzerklärung stehen.\n\nEigener Tagesdeckel, höchstens ein Check gleichzeitig.")) return;
    // E-602: Die Personen-Recherche prüft die Person als Unternehmer — erst mit dem ergänzten Satz in der Datenschutzerklärung.
    if (schalter === "person" && an && !window.confirm("Personen-Recherche einschalten?\n\nDie Websuche prüft zusätzlich die anfragende Person NUR als Unternehmer: Ämter in Firmen, Bekanntmachungen, Werdegang, Auftritte, Zitate, Business-Profile und Warn-/Sanktionslisten — jede Aussage mit Quelle, Privates nie. Vorher muss der ergänzte Satz in der Datenschutzerklärung stehen.\n\nKostet etwa 0,60–1,10 $ je Lead (bisher etwa 0,16 $).")) return;
    setBusy(`schalter-${schalter}`);
    try { await senden("/chef/lead-motor/dossier/schalter", { schalter, an }); melden(an ? "Eingeschaltet." : "Ausgeschaltet."); d.neu(); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const deckelSpeichern = async () => {
    setBusy("deckel");
    try { await senden("/chef/lead-motor/dossier/deckel", { usd: Number(deckel.replace(",", ".")) }); melden("Tagesdeckel gespeichert."); setDeckel(""); d.neu(); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const vorschau = async () => {
    setBusy("vorschau");
    try {
      const r = await fetch(`${API}/chef/lead-motor/dossier/vorschau?anfrage=${encodeURIComponent(nummer)}`, { credentials: "include" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || "Die Vorschau ließ sich nicht bauen.");
      zeigen(j.betreff, j.html);
    } catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const pruefversand = async (mitKi: boolean) => {
    if (!window.confirm(`Das Dossier zu Anfrage #${nummer} als Prüfversand an ${s?.einstellungen.anAdresse ?? "Justin"} schicken?${mitKi ? "\n\nMit echtem KI-Hintergrund-Check (Websuche, Kosten aus dem Tagesdeckel)." : ""}\n\nAn den Lead geht nichts.`)) return;
    setBusy(mitKi ? "pruef-ki" : "pruef");
    try {
      const j = await senden("/chef/lead-motor/dossier/pruefversand", { anfrage: Number(nummer), mitKi });
      const faden = j?.faden === "angenommen" ? " Faden-Test: Brevo nimmt die Faden-Kopfzeilen." : j?.faden === "abgelehnt" ? " Faden-Test: Brevo lehnt die Kopfzeilen ab — der gleiche Betreff hält den Faden." : "";
      melden(`${mitKi ? `Prüfversand mit KI gesendet${j?.kiStatus ? ` (KI: ${KI_STATUS[j.kiStatus] ?? j.kiStatus})` : ""}.` : "Prüfversand gesendet."}${faden}`);
      if (mitKi) d.neu();
    }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const sammel = async () => {
    if (!window.confirm("Die Sammel-Mail mit den offenen Alt-Leads (letzte 14 Tage) jetzt an Justin schicken?\n\nAn die Leads geht nichts.")) return;
    setBusy("sammel");
    try { const j = await senden("/chef/lead-motor/dossier/sammel", {}); melden(`Sammel-Mail mit ${j.anzahl} Leads gesendet.`); d.neu(); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const schalter = (welcher: "an" | "ki" | "sammel" | "person" | "karte", an: boolean, text: string) => (
    <div className="lm-reihe">
      <button className={`lm-schalter${an ? " an" : ""}`} onClick={() => schalten(welcher, !an)} disabled={!!busy} aria-pressed={an} aria-label={text}>
        <span className="lm-schalter-knopf" aria-hidden="true" />{an ? "An" : "Aus"}
      </button>
      <span>{text}</span>
    </div>
  );

  return (
    <details className="lm-karte lm-klapp lm-dossier"><summary>Lead-Dossier an Justin<span className="lm-klapp-still">FIAON Global · Mail je Business-Lead, Check, KI mit Quellen</span></summary>
      {d.fehler && <Fehlermeldung text={d.fehler} erneut={d.neu} />}
      {d.laedt && !s && <Geruest zeilen={3} />}
      {s && (
        <>
          <div className="lm-karte-kopf">
            <p className="lm-still">
              Zu jedem Business-Lead (Meta-Formular, Website-Anfrage, Global-Buchung) binnen Minuten eine Mail an {s.einstellungen.anAdresse}:
              Antworten im Klartext, Kontakt, kostenloser Check (Register, Impressum, Mail, Telefon-Land), Bestand, wer anruft — dazu ein
              KI-Hintergrund, in dem jede Aussage eine Quelle hat. Alle Meldungen zu einem Lead stehen in einem Mail-Faden.
              {s.einstellungen.ab ? ` Zählbeginn: ${zeit(s.einstellungen.ab)}.` : " Der Zählbeginn wird beim ersten Lauf gesetzt."}
            </p>
          </div>
          {schalter("an", s.einstellungen.an, "Dossier-Mail an Justin")}
          {schalter("ki", s.einstellungen.kiAn, "KI-Hintergrund (Websuche mit Quellen) — erst mit dem Satz in der Datenschutzerklärung")}
          {schalter("person", !!s.einstellungen.personAn, "Personen-Recherche (die Person als Unternehmer, jede Aussage mit Quelle) — Satz in der Datenschutzerklärung steht seit 19.12.2026")}
          {schalter("karte", s.einstellungen.karteAn !== false, "Lead-Mails als Visitenkarte, eine Mail je Lead (ein Faden je Empfänger: Justin, das Team, wer das Gespräch führt)")}
          {schalter("sammel", s.einstellungen.sammelAn, s.einstellungen.sammelAm
            ? `Sammel-Mail für den Altbestand (gesendet ${zeit(s.einstellungen.sammelAm)})`
            : s.einstellungen.sammel?.nichtsAm
              ? `Sammel-Mail für den Altbestand — es gab keine offenen Alt-Leads (geprüft ${zeit(s.einstellungen.sammel.nichtsAm)})`
            : (s.einstellungen.sammel?.fehlversuche ?? 0) >= 3
              ? "Sammel-Mail für den Altbestand — drei Versuche gescheitert, bitte von Hand senden"
              : (s.einstellungen.sammel?.fehlversuche ?? 0) > 0
                ? `Sammel-Mail für den Altbestand (${s.einstellungen.sammel?.fehlversuche}. Versuch gescheitert, nächster folgt)`
                : "Sammel-Mail für den Altbestand (einmal)")}
          <p className="lm-ergebnis">
            KI heute: <b>{dollar(s.kiHeuteUsd)}</b> von {dollar(s.einstellungen.kiDeckelUsd)} Tagesdeckel (höchstens {s.einstellungen.kiStundeMax ?? 6} Checks je Stunde, immer nur einer gleichzeitig) · Register-Credits diesen Monat: <b>{s.register.verbraucht}</b> von {s.register.budget}
            {" "}(Reserve für den Bestellweg: {s.register.reserve} von {s.register.monat})
          </p>
          <div className="lm-reihe">
            <label className="lm-etikett" htmlFor="lm-dossier-deckel">KI-Tagesdeckel ($)</label>
            <input id="lm-dossier-deckel" className="lm-feld" inputMode="decimal" placeholder={String(s.einstellungen.kiDeckelUsd)} value={deckel} onChange={(e) => setDeckel(e.target.value)} />
            <button className="lm-knopf" onClick={deckelSpeichern} disabled={!!busy || !deckel.trim()}>{busy === "deckel" ? "Speichert …" : "Speichern"}</button>
          </div>
          <div className="lm-reihe">
            <label className="lm-etikett" htmlFor="lm-dossier-anfrage">Anfrage-Nr.</label>
            <input id="lm-dossier-anfrage" className="lm-feld" inputMode="numeric" placeholder="z. B. 56" value={anfrage} onChange={(e) => setAnfrage(e.target.value)} />
            <button className="lm-knopf" onClick={vorschau} disabled={!!busy || !nummer}>{busy === "vorschau" ? "Baut …" : "Vorschau"}</button>
            <button className="lm-knopf" onClick={() => pruefversand(false)} disabled={!!busy || !nummer}>{busy === "pruef" ? "Sendet …" : "Prüfversand an Justin"}</button>
            <button className="lm-knopf" onClick={() => pruefversand(true)} disabled={!!busy || !nummer || !s.einstellungen.kiAn} title={s.einstellungen.kiAn ? "" : "Erst den KI-Hintergrund einschalten"}>{busy === "pruef-ki" ? "Prüft und sendet …" : "Prüfversand mit KI"}</button>
            <button className="lm-knopf" onClick={sammel} disabled={!!busy}>{busy === "sammel" ? "Sendet …" : "Sammel-Mail Altbestand senden"}</button>
          </div>
          {s.letzte.length === 0 ? <p className="lm-leer">Noch kein Dossier.</p> : (
            <ul className="lm-liste">
              {s.letzte.map((z) => (
                <li key={z.id} className="lm-zeile">
                  <div className="lm-zeile-kopf">
                    <span className="lm-name">{z.name ?? (z.anlass === "termin" ? `Termin #${z.anlassId}` : `Anfrage #${z.anlassId}`)}</span>
                    <span className="lm-chip">{z.anlass === "termin" ? `Termin #${z.anlassId}` : `Anfrage #${z.anlassId}`}</span>
                    {z.temperatur && <span className={`lm-chip${z.temperatur === "heiss" ? " rot" : z.temperatur === "warm" ? " gelb" : ""}`}>{TEMPERATUR[z.temperatur] ?? z.temperatur}</span>}
                    <span className={`lm-chip${z.status === "gesendet" ? " gruen" : z.status === "fehler" ? " rot" : ""}`} title={z.grund ?? ""}>{DOSSIER_STATUS[z.status] ?? z.status}{z.status === "fehler" ? ` (${z.versuche}/3)` : ""}</span>
                    {z.kiStatus && <span className={`lm-chip${z.kiStatus === "fertig" ? " blau" : ""}`} title={z.kiGrund ?? ""}>{KI_STATUS[z.kiStatus] ?? z.kiStatus}{z.kiKostenCents ? ` · ${dollar(z.kiKostenCents / 100)}` : ""}</span>}
                    <span className="lm-still">{zeit(z.gesendetAm ?? z.am)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </details>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// JUSTINS LEAD-MAILS (E-476 Scheibe 4, 05.11.2026, Entscheidung 2A)
//
// Dem Business-Lead schreibt Justin — aus js@ mit seiner echten Unterschrift: das Willkommen nach zehn Minuten Ruhe (auch
// nachts), höchstens drei Nachfass-Mails (+1/+3/+7 Werktage) im selben Faden, Schluss bei Termin, Antwort, „keine Mails“,
// Anruf-Ergebnis oder Kunde. Zwei Schalter (Vorgabe AUS); Willkommen EIN setzt den Zählbeginn — alte Leads bekommen nie
// eine automatische Mail (dafür das Entwurf-Skript). Regeln: server/lib/fiaon-global-lead-post.ts.
// ═══════════════════════════════════════════════════════════════════════════
interface LeadMailsStand {
  einstellungen: { willkommenAn: boolean; nachfassAn: boolean; ab: string | null; ruheMin: number; antwortenAn?: boolean; willkommenMaxTag?: number };
  justinFuehrt?: boolean;
  /** E-554: wer das Erstgespräch führt, wenn nicht Justin (null = nicht ermittelbar). */
  gespraechsperson?: string | null;
  zahlen: { willkommen?: number; nachfass?: number; antworten?: number; stopps?: number; fehler?: number; offen?: number };
  letzte: { anfrageId: number; name: string; willkommenAm: string | null; willkommenStatus: string | null; willkommenGrund: string | null;
    nachfassStufe: number; nachfassFaellig: string | null; stopp: string | null; antwortAm: string | null; abgemeldetAm: string | null }[];
  /** E-599: Leads starten ihre Prüfung selbst — Schalter und Zahlen der letzten sieben Tage. */
  selbst?: { an: boolean; zahlen: { tage: number; leads: number; bereit: number; geoeffnet: number; gestartet: number; angenommen: number; ohne: { grund: string; anzahl: number }[] } | null };
}
const WILLKOMMEN_STATUS: Record<string, string> = { gesendet: "Willkommen raus", ausgelassen: "kein Willkommen", fehler: "Fehler", laeuft: "sendet", unklar: "wird abgeglichen" };

/** E-554: das Ergebnis von „Ausgelassene nachholen“ (Trockenlauf oder echter Lauf). */
interface NachholStand {
  schreiben: boolean; seitStunden: number; justin: boolean; gespraechsperson: string | null;
  gefunden: number; gesendet: number; nachfassGefunden: number; nachfassFrei: number; tagesRest: number; abbruch: string | null;
  faelle: { anfrageId: number; art: "willkommen" | "nachfass"; ergebnis: string; grund: string | null }[];
}
const NACHHOL_WORT: Record<string, string> = {
  wuerde_senden: "würde gehen", wuerde_auslassen: "würde nicht gehen", wuerde_warten: "würde warten (Tagesdeckel)", wuerde_freigeben: "Nachfass würde wieder fällig",
  gesendet: "gesendet", ausgelassen: "nicht gesendet", wartet: "wartet", fehler: "Fehler", unklar: "wird abgeglichen", aus: "aus",
  freigegeben: "Nachfass wieder fällig", uebersprungen: "nicht angefasst",
};

// ═══════════════════════════════════════════════════════════════════════════
// MARA BUSINESS AUF WHATSAPP (E-481, 05.11.2026 — Justin: „alles an … vollautomatisiert“)
// E-580 Punkt 3 (17.12.2026): dritter Schalter „nicht erreicht“ nach einem Anruf → WhatsApp (Standard aus, Hinweis auf Metas Freigabe).
//
// Justins digitale Assistentin für Business-Leads: begrüßt einmal mit der Wahl Telefon/E-Mail/WhatsApp (nur mit Ja zu
// WhatsApp), beantwortet Fragen, trägt das Gespräch bei Justin ein, übergibt alles Individuelle an Justin. E-Mail bleibt
// Justins Stimme (js@). Zwei Schalter (Vorgabe AN), der Stand der sechs Vorlagen bei Meta und „Mara testen“ (nichts gesendet).
// E-556 Runde 2 (08.12.2026, Fund K14/K15): Kartentext vorher „Telefonat mit Justin … trägt das Gespräch bei Justin ein“ →
// nachher das Erstgespräch in den freien Zeiten der Gesprächsperson; dazu, dass die festen Vorlagen nur an Metas Freigabe hängen
// (führt jemand aus dem Team statt Justin: die mit „_v2“), nicht an der KI-Pause. Die Tabelle zeigt jede Business-Vorlage — keine feste Zahl mehr.
// ═══════════════════════════════════════════════════════════════════════════
interface MaraBusinessStand {
  an: boolean; taktAn: boolean; nummer: string | null; ab: string | null;
  /** E-580 Punkt 3: „nicht erreicht“ nach einem Anruf → WhatsApp (Standard aus). */
  anrufNe?: { an: boolean; vorlage: string; status: string; gesendet7: number };
  vorlagen: { name: string; kategorie: string; status: string }[];
  zahlen: { kontakte: number; willkommen7: number; mail: number; whatsapp: number; telefon: number; antworten7: number };
}
const MB_STATUS: Record<string, string> = { APPROVED: "freigegeben", PENDING: "in Prüfung bei Meta", REJECTED: "abgelehnt", PAUSED: "pausiert", DISABLED: "abgeschaltet" };

function MaraBusinessKarte({ melden }: { melden: (t: string) => void }) {
  const d = useDaten<MaraBusinessStand>("/chef/lead-motor/mara-business");
  const [busy, setBusy] = useState<string | null>(null);
  const [frage, setFrage] = useState("");
  const [test, setTest] = useState<{ antwort: string; funde: string[]; weg: string | null; uebergabe: string | null } | null>(null);
  const s = d.daten;
  const schalten = async (welcher: "an" | "takt" | "anruf_ne", an: boolean) => {
    if (!an && welcher !== "anruf_ne" && !window.confirm(welcher === "an"
      ? "Mara Business ausschalten?\n\nDann antwortet Mara Business-Leads auf WhatsApp nicht mehr — jede Nachricht wird eine Aufgabe für Justin."
      : "Den WhatsApp-Takt ausschalten?\n\nDann gehen keine Begrüßungen, Termin-Nachrichten, Erinnerungen und Nachfragen mehr hinaus.")) return;
    setBusy(`schalter-${welcher}`);
    try { await senden("/chef/lead-motor/mara-business/schalter", { schalter: welcher, an }); melden(an ? "Eingeschaltet." : "Ausgeschaltet."); d.neu(); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const testen = async () => {
    if (!frage.trim()) return;
    setBusy("test"); setTest(null);
    try { const j = await senden("/chef/lead-motor/mara-business/test", { frage }); setTest(j); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const schalter = (welcher: "an" | "takt" | "anruf_ne", an: boolean, text: string) => (
    <div className="lm-reihe">
      <button className={`lm-schalter${an ? " an" : ""}`} onClick={() => schalten(welcher, !an)} disabled={!!busy} aria-pressed={an} aria-label={text}>
        <span className="lm-schalter-knopf" aria-hidden="true" />{an ? "An" : "Aus"}
      </button>
      <span>{text}</span>
    </div>
  );
  return (
    <details className="lm-karte lm-klapp lm-mara-business"><summary>Mara Business auf WhatsApp<span className="lm-klapp-still">FIAON Global · Justins digitale Assistentin</span></summary>
      {d.fehler && <Fehlermeldung text={d.fehler} erneut={d.neu} />}
      {d.laedt && !s && <Geruest zeilen={3} />}
      {s && (
        <>
          <div className="lm-karte-kopf">
            <p className="lm-still">
              Mara begrüßt jeden neuen Business-Lead einmal auf WhatsApp (nur mit seinem Ja zu WhatsApp, 8–20 Uhr, solange kein Termin
              steht) und lässt ihn wählen: ein Telefonat (das Erstgespräch), E-Mail oder hier auf WhatsApp. Sie beantwortet Fragen, trägt das
              Erstgespräch in die freien Zeiten der Gesprächsperson ein und gibt alles Individuelle an Justin weiter. Begrüßung, Termin,
              Erinnerung und Nachfrage sind feste Vorlagen ohne KI: Sie gehen, sobald Meta sie freigegeben hat — führt jemand aus dem Team
              statt Justin das Erstgespräch, die mit „_v2“ und dem Namen der Gesprächsperson, bis dahin keine. Nur Maras freie Antworten
              warten auf das Ende einer KI-Pause. Die E-Mails schreibt Justin aus js@. Ein Business-Lead wird nie mehr ein Privat-Lead.
              {s.ab ? ` Begrüßungen für Anfragen ab ${zeit(s.ab)}.` : " Der Zählbeginn wird beim ersten Takt gesetzt — ältere Leads bekommen keine Begrüßung."}
            </p>
          </div>
          {schalter("an", s.an, "Mara antwortet Business-Leads auf WhatsApp (aus: jede Nachricht wird eine Aufgabe für Justin)")}
          {schalter("takt", s.taktAn, "Begrüßung mit Wahl · Termin · Erinnerung am Vortag · „nicht erreicht“ · eine Nachfrage")}
          {/* E-580 Punkt 3 (17.12.2026, Meeting 16.12.): „nicht erreicht“ nach einem ANRUF → einmal WhatsApp. Standard aus. */}
          {s.anrufNe && (
            <>
              {schalter("anruf_ne", s.anrufNe.an, WA_ANRUF_NE_WORTE.schalter)}
              <p className="lm-still" data-fiaon="wa-anruf-ne">
                {WA_ANRUF_NE_WORTE.erklaerung}{" "}
                <b>{WA_ANRUF_NE_WORTE.hinweisMeta}</b> — Stand bei Meta: {MB_STATUS[s.anrufNe.status] ?? s.anrufNe.status}
                {s.anrufNe.status !== "APPROVED" ? " (bis zur Freigabe geht nur der Text an Leads, die gerade selbst geschrieben haben)" : ""}.
                {` In 7 Tagen: ${s.anrufNe.gesendet7} gesendet.`}
              </p>
            </>
          )}
          <table className="lm-tabelle">
            <thead><tr><th>Vorlage</th><th>Art</th><th>Stand bei Meta</th></tr></thead>
            <tbody>{s.vorlagen.map((v) => (
              <tr key={v.name}><td>{v.name}</td><td>{v.kategorie === "MARKETING" ? "Marketing" : v.kategorie === "UTILITY" ? "Service" : v.kategorie}</td><td>{MB_STATUS[v.status] ?? v.status}</td></tr>
            ))}</tbody>
          </table>
          <p className="lm-ergebnis">
            <b>{s.zahlen.kontakte}</b> Business-Nummern · <b>{s.zahlen.willkommen7}</b> Begrüßungen (7 Tage) · Wege: {s.zahlen.telefon} Telefon,{" "}
            {s.zahlen.mail} E-Mail, {s.zahlen.whatsapp} WhatsApp · {s.zahlen.antworten7} Mara-Antworten (7 Tage){s.nummer ? "" : " · Achtung: keine WhatsApp-Nummer hinterlegt"}
          </p>
          <div className="lm-reihe">
            <label className="lm-etikett" htmlFor="lm-mb-frage">Mara testen</label>
            <input id="lm-mb-frage" className="lm-feld" placeholder="z. B. Bekomme ich sofort einen Kredit?" value={frage} onChange={(e) => setFrage(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void testen(); }} />
            <button className="lm-knopf" onClick={testen} disabled={!!busy || !frage.trim()}>{busy === "test" ? "Mara denkt …" : "Antwort ansehen"}</button>
          </div>
          {test && (
            <div className="lm-hinweis">
              <p style={{ margin: 0 }}><b>Mara:</b> {test.antwort}</p>
              <p className="lm-still" style={{ margin: "6px 0 0" }}>
                {test.funde.length ? `Die Wand hielte das an: ${test.funde.join(" · ")}` : "Geht durch alle Wände."}{test.weg ? ` · Weg: ${test.weg}` : ""}{test.uebergabe ? " · würde an Justin übergeben" : ""} · Nur Vorschau, nichts gesendet (Musterlead).
              </p>
            </div>
          )}
        </>
      )}
    </details>
  );
}

/** E-671 (30.12.2026): Wer am Telefon Interesse hatte und noch keine Prüfungsseite besitzt. Auswählen, senden, fertig. */
interface TelefonatKandidat { anfrageId: number; name: string; firma: string | null; telefonatAm: string; gespraech: boolean; geantwortet: boolean; notiz: string | null; stand: "senden" | "wartet" | "nicht"; grund: string | null }
function NachTelefonat({ melden, zeigen }: { melden: (t: string) => void; zeigen: (betreff: string, html: string) => void }) {
  const d = useDaten<{ kandidaten: TelefonatKandidat[] }>("/chef/lead-motor/lead-mails/telefonat");
  const [an, setAn] = useState<number[]>([]); // niemand ist vorausgewählt: erst die Notiz lesen, dann ankreuzen
  const [busy, setBusy] = useState<string | null>(null);
  const alle = d.daten?.kandidaten ?? [];
  const frei = alle.filter((k) => k.stand !== "nicht"), gesperrt = alle.filter((k) => k.stand === "nicht");
  const wahl = frei.filter((k) => an.includes(k.anfrageId));
  const vorschau = async () => {
    setBusy("vorschau");
    try {
      const r = await fetch(`${API}/chef/lead-motor/lead-mails/vorschau?art=pruefmail_telefonat`, { credentials: "include" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || "Die Vorschau ließ sich nicht bauen.");
      zeigen(j.betreff, j.html);
    } catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const los = async () => {
    if (!window.confirm(`Prüf-Mail an ${wahl.length} ${wahl.length === 1 ? "Person" : "Personen"} senden?\n\nDie Mails gehen aus js@, Mo–Fr 9 bis 18 Uhr, fünf alle zwei Minuten. Danach erinnert die Plattform von selbst.`)) return;
    setBusy("senden");
    try {
      const j = await senden("/chef/lead-motor/lead-mails/telefonat", { anfragen: wahl.map((k) => k.anfrageId) });
      melden(`${j.aufgenommen} Prüf-Mails gehen jetzt hinaus${j.ausgelassen ? `, ${j.ausgelassen} ausgelassen` : ""}.`); setAn([]); d.neu();
    } catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  return (
    <section className="lm-telefonat" aria-label="Nach dem Telefonat: Prüfung schicken">
      <div className="lm-karte-kopf">
        <div>
          <h3 className="lm-telefonat-titel">Nach dem Telefonat: Prüfung schicken</h3>
          <p className="lm-still">Sie hatten am Telefon Interesse und haben noch keine Prüfung. Notiz lesen, ankreuzen, senden.</p>
        </div>
        {frei.length > 0 && (
          <div className="lm-reihe">
            <button className="lm-knopf" onClick={vorschau} disabled={!!busy}>{busy === "vorschau" ? "Baut …" : "Mail ansehen"}</button>
            <button className="lm-knopf voll" onClick={los} disabled={!!busy || !wahl.length}>{busy === "senden" ? "Sendet …" : wahl.length ? `An ${wahl.length} senden` : "Senden"}</button>
          </div>
        )}
      </div>
      {d.fehler && <Fehlermeldung text={d.fehler} erneut={d.neu} />}
      {d.laedt && !d.daten && <Geruest zeilen={3} />}
      {d.daten && frei.length === 0 && <p className="lm-leer">Alle mit Telefonat haben ihre Prüfung.</p>}
      {frei.length > 0 && (
        <ul className="lm-liste">
          {frei.map((k) => (
            <li key={k.anfrageId} className="lm-zeile">
              <label className="lm-telefonat-zeile">
                <input type="checkbox" checked={an.includes(k.anfrageId)} disabled={!!busy}
                  onChange={(e) => setAn((v) => (e.target.checked ? [...v, k.anfrageId] : v.filter((x) => x !== k.anfrageId)))} />
                <span className="lm-name">{k.name}</span>
                {k.firma && k.firma !== k.name && <span className="lm-still">{k.firma}</span>}
                <span className={`lm-chip${k.gespraech ? " gruen" : ""}`}>{k.gespraech ? "Gespräch geführt" : "Interesse am Telefon"}</span>
                {k.geantwortet && <span className="lm-chip">hat geschrieben</span>}
                <span className="lm-still">{k.stand === "wartet" ? `geht später: ${k.grund}` : `zuletzt gesprochen ${zeit(k.telefonatAm)}`}</span>
                {k.notiz && <span className="lm-telefonat-notiz">„{k.notiz}{k.notiz.length >= 220 ? " …" : ""}“</span>}
              </label>
            </li>
          ))}
        </ul>
      )}
      {gesperrt.length > 0 && (
        <details className="lm-telefonat-gesperrt">
          <summary>{gesperrt.length} bekommen keine Mail</summary>
          <ul className="lm-liste">{gesperrt.map((k) => <li key={k.anfrageId} className="lm-zeile"><span className="lm-name">{k.name}</span> <span className="lm-still">{k.grund}</span></li>)}</ul>
        </details>
      )}
    </section>
  );
}

function LeadMailsKarte({ melden, zeigen }: { melden: (t: string) => void; zeigen: (betreff: string, html: string) => void }) {
  const d = useDaten<LeadMailsStand>("/chef/lead-motor/lead-mails");
  const [busy, setBusy] = useState<string | null>(null);
  const [anfrage, setAnfrage] = useState("");
  const [art, setArt] = useState<"willkommen" | "n1" | "n2" | "n3" | "pruefmail" | "pruefmail_ohne" | "pruefmail_telefonat" | "p1" | "p2">("willkommen");
  const [variante, setVariante] = useState<"meta" | "website" | "bestandskunde" | "oesterreich" | "en">("meta");
  const s = d.daten;
  const nummer = anfrage.replace(/\D/g, "");
  const [ruhe, setRuhe] = useState("");
  const [maxTag, setMaxTag] = useState("");
  const [nachhol, setNachhol] = useState<NachholStand | null>(null);

  const zahlSetzen = async (welche: "ruhe" | "max_tag", roh: string) => {
    const wert = Number(roh.replace(/\D/g, ""));
    if (!wert) return;
    setBusy(`zahl-${welche}`);
    try { await senden("/chef/lead-motor/lead-mails/zahl", { welche, wert }); melden("Gespeichert."); setRuhe(""); setMaxTag(""); d.neu(); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };

  const schalten = async (schalter: "willkommen" | "nachfass" | "antworten" | "selbst_pruefung", an: boolean) => {
    if (schalter === "selbst_pruefung" && an && !window.confirm("Prüfung selbst starten einschalten (E-599)?\n\nAb jetzt bekommt jeder NEUE passende Meta-Lead (Kapital-Wunsch, Deutschland oder Schweiz) statt der Willkommens-Mail sofort seine fertige Prüfungsseite und die Prüf-Mail aus js@ — mit dem Satz zu seiner Firma, wenn wir sie gefunden haben. Der Termin-Link steht als zweite Wahl darin.\n\nBitte vorher die Vorschau „Prüf-Mail“ lesen.")) return;
    if (schalter === "willkommen" && an && !window.confirm("Justins Willkommens-Mail einschalten?\n\nAb jetzt bekommt jeder NEUE Business-Lead zehn Minuten nach dem Formular eine Mail aus js@ (mit Justins Unterschrift und seinem Terminlink) — auch nachts.\n\nLeads von vorher bekommen keine automatische Mail. Bitte vorher den Prüfversand lesen.")) return;
    if (schalter === "nachfass" && an && !window.confirm("Nachfass einschalten?\n\nWer nicht bucht und nicht antwortet, bekommt höchstens drei kurze Mails von Justin (+1/+3/+7 Werktage, Mo–Fr 9–18 Uhr) im selben Faden.")) return;
    if (schalter === "antworten" && !an && !window.confirm("Den Antwort-Leser in js@ ausschalten?\n\nDann landen Antworten von Leads nur noch in Justins Postfach — kein Rückruf-Auftrag, keine Zeile im Cockpit.")) return;
    setBusy(`schalter-${schalter}`);
    try { await senden("/chef/lead-motor/lead-mails/schalter", { schalter, an }); melden(an ? "Eingeschaltet." : "Ausgeschaltet."); d.neu(); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const vorschau = async () => {
    setBusy("vorschau");
    try {
      const q = new URLSearchParams({ art });
      if (nummer) q.set("anfrage", nummer);
      else if (variante === "en") q.set("sprache", "en");
      else q.set("variante", variante);
      const r = await fetch(`${API}/chef/lead-motor/lead-mails/vorschau?${q.toString()}`, { credentials: "include" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || "Die Vorschau ließ sich nicht bauen.");
      zeigen(j.betreff, j.html);
      if (j.funde?.length) melden(`Achtung — die Wand hält diese Mail an: ${j.funde.join("; ")}`);
    } catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const pruefversand = async () => {
    if (!window.confirm("Prüfversand: Willkommen (deutsch, englisch, Website) und Nachfass 1–3 mit einem erfundenen Musterlead aus js@ an Justins Adresse?\n\nAn keinen Lead geht etwas.")) return;
    setBusy("pruef");
    try { const j = await senden("/chef/lead-motor/lead-mails/pruefversand", {}); melden(`Prüfversand an ${j.an}: ${j.gesendet.length} Mails.`); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  // E-554: erst der Trockenlauf (zeigt die Fälle), dann „Jetzt senden“ mit Rückfrage.
  const nachholen = async (schreiben: boolean) => {
    if (schreiben && !window.confirm(`Jetzt nachholen?\n\nDie Leads aus der Liste bekommen ihre Willkommens-Mail aus js@ (mit allen Regeln wie sonst), gestoppte Nachfass-Mails werden wieder fällig.${nachhol?.gespraechsperson ? ` Die Mails nennen ${nachhol.gespraechsperson} als Gesprächsperson.` : ""}`)) return;
    setBusy(schreiben ? "nachhol-senden" : "nachhol");
    try {
      const j = await senden("/chef/lead-motor/lead-mails/nachholen", { schreiben, seitStunden: 24 });
      setNachhol(j);
      if (j.abbruch) melden(j.abbruch);
      else if (schreiben) { melden(`Nachgeholt: ${j.gesendet} Willkommens-Mails gesendet, ${j.nachfassFrei} Nachfass wieder fällig.`); d.neu(); }
    } catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const schalter = (welcher: "willkommen" | "nachfass" | "antworten" | "selbst_pruefung", an: boolean, text: string) => (
    <div className="lm-reihe">
      <button className={`lm-schalter${an ? " an" : ""}`} onClick={() => schalten(welcher, !an)} disabled={!!busy} aria-pressed={an} aria-label={text}>
        <span className="lm-schalter-knopf" aria-hidden="true" />{an ? "An" : "Aus"}
      </button>
      <span>{text}</span>
    </div>
  );

  return (
    <details className="lm-karte lm-klapp lm-leadmails"><summary>Lead-Mails von Justin<span className="lm-klapp-still">FIAON Global · Willkommen, Nachfass, Antworten in js@</span></summary>
      {d.fehler && <Fehlermeldung text={d.fehler} erneut={d.neu} />}
      {d.laedt && !s && <Geruest zeilen={3} />}
      {s && (
        <>
          <div className="lm-karte-kopf">
            <p className="lm-still">
              Jeder neue Business-Lead bekommt {s.einstellungen.ruheMin} Minuten nach dem Formular eine Mail von Justin aus js@ — mit seinen
              Antworten (ohne Betrag) und seinem persönlichen Terminlink. Wer nicht bucht und nicht antwortet, bekommt höchstens drei kurze
              Nachfass-Mails im selben Faden. Schluss bei Termin, Antwort, „keine Mails“, Anruf-Ergebnis im Cockpit oder Kunde. Antworten landen
              bei Justin; das Cockpit bekommt eine Zeile, die zuständige Person einen Rückruf-Auftrag.
              {s.einstellungen.ab ? ` Zählbeginn: ${zeit(s.einstellungen.ab)} — ältere Leads bekommen nie eine automatische Mail.` : " Noch kein Zählbeginn — er wird beim Einschalten gesetzt."}
            </p>
          </div>
          {s.justinFuehrt === false && (s.gespraechsperson ? (
            <p className="lm-hinweis">Die Erstgespräche führt gerade {s.gespraechsperson} (Chefbüro › Einstellungen › Regeln Global, „Gespräche führt“). Die Lead-Mails gehen weiter von Justin aus js@ und nennen {s.gespraechsperson} als Gesprächsperson; der Terminlink bucht in diesem Kalender.</p>
          ) : (
            <p className="lm-hinweis">Die Gespräche führt gerade nicht Justin (Chefbüro › Einstellungen › Regeln Global, „Gespräche führt“), und die Person hat keinen Namen, der in eine Mail taugt (nur Buchstaben, keine Ziffern oder Klammern) — im Konto berichtigen oder jemand anderen wählen. Solange wartet die Willkommens-Mail. Wen in drei Stunden keine Nachricht von uns erreicht, für den entsteht von selbst eine Aufgabe zum Anrufen.</p>
          ))}
          {schalter("willkommen", s.einstellungen.willkommenAn, "Willkommen sofort (auch nachts, aus js@)")}
          {schalter("nachfass", s.einstellungen.nachfassAn, "Nachfass 1–3 (N1 frühestens am Werktag nach dem angekündigten Anruf, Mo–Fr 9–18 Uhr)")}
          {schalter("antworten", s.einstellungen.antwortenAn !== false, "Antworten in js@ lesen (Rückruf-Auftrag, Cockpit-Zeile) — nur mit Willkommen an")}
          {schalter("selbst_pruefung", !!s.selbst?.an, "Prüfung selbst starten (E-599): passende Meta-Leads bekommen statt des Willkommens sofort ihre fertige Prüfungsseite — nur mit Willkommen an")}
          {s.selbst?.zahlen && (
            <p className="lm-ergebnis">
              Prüfung selbst, {s.selbst.zahlen.tage} Tage: <b>{s.selbst.zahlen.leads}</b> Meta-Leads · <b>{s.selbst.zahlen.bereit}</b> Seiten bereit ·{" "}
              <b>{s.selbst.zahlen.geoeffnet}</b> geöffnet · <b>{s.selbst.zahlen.gestartet}</b> Prüfung gestartet · <b>{s.selbst.zahlen.angenommen}</b> angenommen
              {s.selbst.zahlen.ohne.length > 0 ? ` · ohne Seite: ${s.selbst.zahlen.ohne.map((o) => `${o.anzahl}× ${o.grund}`).join(", ")}` : ""}
            </p>
          )}
          <div className="lm-reihe">
            <label className="lm-etikett" htmlFor="lm-lm-ruhe">Ruhe (Min.)</label>
            <input id="lm-lm-ruhe" className="lm-feld" inputMode="numeric" placeholder={String(s.einstellungen.ruheMin)} value={ruhe} onChange={(e) => setRuhe(e.target.value)} />
            <button className="lm-knopf" onClick={() => zahlSetzen("ruhe", ruhe)} disabled={!!busy || !ruhe}>Speichern</button>
            <label className="lm-etikett" htmlFor="lm-lm-max">Höchstens je Tag</label>
            <input id="lm-lm-max" className="lm-feld" inputMode="numeric" placeholder={String(s.einstellungen.willkommenMaxTag ?? 20)} value={maxTag} onChange={(e) => setMaxTag(e.target.value)} />
            <button className="lm-knopf" onClick={() => zahlSetzen("max_tag", maxTag)} disabled={!!busy || !maxTag}>Speichern</button>
          </div>
          <p className="lm-ergebnis">
            7 Tage: <b>{s.zahlen.willkommen ?? 0}</b> Willkommen · <b>{s.zahlen.nachfass ?? 0}</b> Nachfass · <b>{s.zahlen.antworten ?? 0}</b> Antworten ·{" "}
            {s.zahlen.stopps ?? 0} gestoppt · {s.zahlen.offen ?? 0} Nachfass offen{(s.zahlen.fehler ?? 0) > 0 ? ` · ${s.zahlen.fehler} mit Fehler` : ""}
          </p>
          <div className="lm-reihe">
            <label className="lm-etikett" htmlFor="lm-lm-art">Mail</label>
            <select id="lm-lm-art" className="lm-feld" value={art} onChange={(e) => setArt(e.target.value as any)}>
              <option value="willkommen">Willkommen</option><option value="n1">Nachfass 1</option><option value="n2">Nachfass 2</option><option value="n3">Nachfass 3 (letzte)</option>
              <option value="pruefmail">Prüf-Mail (Firma gefunden)</option><option value="pruefmail_ohne">Prüf-Mail (ohne Firma)</option>
              <option value="pruefmail_telefonat">Prüf-Mail (nach dem Telefonat)</option>
              <option value="p1">Prüf-Erinnerung 1</option><option value="p2">Prüf-Erinnerung 2</option>
            </select>
            <label className="lm-etikett" htmlFor="lm-lm-variante">Fassung</label>
            <select id="lm-lm-variante" className="lm-feld" value={variante} onChange={(e) => setVariante(e.target.value as any)} disabled={!!nummer}>
              <option value="meta">Meta-Formular</option><option value="website">Website-Anfrage</option><option value="bestandskunde">Bestandskunde</option>
              <option value="oesterreich">Österreich</option><option value="en">Englisch</option>
            </select>
            <label className="lm-etikett" htmlFor="lm-lm-anfrage">oder Anfrage-Nr.</label>
            <input id="lm-lm-anfrage" className="lm-feld" inputMode="numeric" placeholder="z. B. 56" value={anfrage} onChange={(e) => setAnfrage(e.target.value)} />
            <button className="lm-knopf" onClick={vorschau} disabled={!!busy}>{busy === "vorschau" ? "Baut …" : "Vorschau"}</button>
            <button className="lm-knopf" onClick={pruefversand} disabled={!!busy}>{busy === "pruef" ? "Sendet …" : "Prüfversand an Justin"}</button>
            <button className="lm-knopf" onClick={() => nachholen(false)} disabled={!!busy} title="Leads der letzten 24 Stunden, die nur wegen „Gespräche führt nicht Justin“ keine Mail bekamen — erst ansehen, dann senden">{busy === "nachhol" ? "Sucht …" : "Ausgelassene nachholen"}</button>
          </div>
          {nachhol && (
            <div className="lm-karte-kopf">
              <p className="lm-ergebnis">
                {nachhol.schreiben ? "Nachgeholt" : "Trockenlauf (nichts gesendet)"}, letzte {nachhol.seitStunden} Stunden: <b>{nachhol.gefunden}</b> ohne Willkommen
                {nachhol.schreiben ? <> · <b>{nachhol.gesendet}</b> gesendet</> : <> · <b>{nachhol.faelle.filter((f) => f.ergebnis === "wuerde_senden").length}</b> würden gehen</>}
                {" "}· <b>{nachhol.nachfassGefunden}</b> Nachfass gestoppt · heute noch {nachhol.tagesRest} Willkommens-Mails frei
                {nachhol.gespraechsperson ? ` · Gesprächsperson: ${nachhol.gespraechsperson}` : nachhol.justin ? " · Justin führt selbst" : ""}
              </p>
              {nachhol.faelle.length === 0 ? <p className="lm-leer">Kein Lead zum Nachholen.</p> : (
                <ul className="lm-liste">
                  {nachhol.faelle.map((f) => (
                    <li key={`${f.art}-${f.anfrageId}`} className="lm-zeile">
                      <div className="lm-zeile-kopf">
                        <span className="lm-chip">Anfrage #{f.anfrageId}</span>
                        <span className="lm-chip">{f.art === "willkommen" ? "Willkommen" : "Nachfass"}</span>
                        <span className={`lm-chip${f.ergebnis === "gesendet" || f.ergebnis === "wuerde_senden" || f.ergebnis === "freigegeben" || f.ergebnis === "wuerde_freigeben" ? " gruen" : ""}`}>{NACHHOL_WORT[f.ergebnis] ?? f.ergebnis}</span>
                        {f.grund && <span className="lm-still">{f.grund}</span>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {!nachhol.schreiben && !nachhol.abbruch && nachhol.faelle.some((f) => f.ergebnis === "wuerde_senden" || f.ergebnis === "wuerde_warten" || f.ergebnis === "wuerde_freigeben") && (
                <div className="lm-reihe">
                  <button className="lm-knopf" onClick={() => nachholen(true)} disabled={!!busy}>{busy === "nachhol-senden" ? "Sendet …" : "Jetzt senden"}</button>
                </div>
              )}
            </div>
          )}
          {s.selbst?.an && <NachTelefonat melden={melden} zeigen={zeigen} />}
          {s.letzte.length === 0 ? <p className="lm-leer">Noch keine Lead-Mail.</p> : (
            <ul className="lm-liste">
              {s.letzte.map((z) => (
                <li key={z.anfrageId} className="lm-zeile">
                  <div className="lm-zeile-kopf">
                    <span className="lm-name">{z.name}</span>
                    <span className="lm-chip">Anfrage #{z.anfrageId}</span>
                    {z.willkommenStatus && <span className={`lm-chip${z.willkommenStatus === "gesendet" ? " gruen" : z.willkommenStatus === "fehler" ? " rot" : ""}`} title={z.willkommenGrund ?? ""}>{WILLKOMMEN_STATUS[z.willkommenStatus] ?? z.willkommenStatus}</span>}
                    {z.nachfassStufe > 0 && <span className="lm-chip blau">N{z.nachfassStufe}</span>}
                    {z.antwortAm && <span className="lm-chip gruen">hat geantwortet</span>}
                    {z.stopp && <span className="lm-chip" title="keine weitere Lead-Mail">{z.stopp}</span>}
                    <span className="lm-still">{z.nachfassFaellig && !z.stopp ? `nächste Mail ${zeit(z.nachfassFaellig)}` : zeit(z.willkommenAm)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </details>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DANIELS TAKT & WÄCHTER (E-476 Scheibe 5, 05.11.2026 — Entscheidung 3A)
//
// Jeder neue Business-Lead geht als kurze Lead-Meldung an die Adresse „Lead-Meldungen an“ (Chefbüro › Rückholung › FIAON
// Global; Vorgabe die Visitenkarte der zuständigen Person) — nie an eine private Adresse. Reagiert niemand: Erinnerung an
// Daniel nach 15 Dienstminuten, eine Zeile an Justin nach 60 (im Faden des Leads) und der Rückruf an die Vertretung, nach 120
// ohne Anruf der Zusage-Wächter. Um 18:30 die Übersicht. Dazu die Lead-Wächter (Lagezimmer) und die einmalige Ableitung des
// Altbestands (Vorschau liest, „Anwenden“ nur mit Justins Go). Regeln: server/lib/fiaon-lead-takt.ts.
// E-692 (31.12.2026): Neue Leads bekommen zuerst ihre Prüfung per E-Mail und WhatsApp. Meldung und Erinnerungen gelten nur noch, wenn
// es eine Anruf-Aufgabe gibt (der Lead möchte Hilfe, oder unsere Nachrichten erreichen ihn nicht). Der Schalter „Anruf-Aufgabe bei
// jedem neuen Lead“ holt den Ablauf bis 31.12.2026 zurück (Vorgabe aus).
// ═══════════════════════════════════════════════════════════════════════════
interface TaktStand {
  einstellungen: { taktAn: boolean; meldungT1An?: boolean; uebersichtAn: boolean; anrufNeuAn?: boolean; ab: string | null; uebersichtTag: string | null; webhookStill: string | null };
  meldung: { an: string; quelle: string; karte: string | null; fuer: string | null } | null;
  zahlen: { t1?: number; t1_fehler?: number; e15?: number; e60?: number; e120?: number; vertretung?: number };
  letzte: { anfrageId: number; name: string; eingangAm: string; t1Status: string | null; t1Am: string | null; t1Grund: string | null;
    geoeffnetAm: string | null; geoeffnetVon: string | null; e15: boolean; e60: boolean; e120: boolean; vertretung: string | null }[];
  alarme: { schluessel: string; titel: string; text: string | null; stufe: string; seit: string; zuletzt: string; vorbeiAm: string | null }[];
  vorgaben: { erinnerungMin: number; justinMin: number; zusageMin: number; dienst: string };
}
/** E-692: das Aufräumen der alten Anruf-Aufgaben (server/lib/fiaon-lead-anruf-aufraeumen.ts). */
interface AufraeumZeile { aufgabeId: number; art: "anfrage" | "rueckruf" | "abbruch"; firmaId: number | null; anzeige: string; grund: string; satz: string | null }
interface AufraeumStand { hinweis: string | null; geprueft: number; geschlossen: AufraeumZeile[]; bleibt: AufraeumZeile[]; karten: number }
const AUFRAEUM_ART: Record<AufraeumZeile["art"], string> = { anfrage: "Anruf", rueckruf: "Rückruf der Vertretung", abbruch: "Prüfung unterbrochen" };
interface AbleitungZeile { anfrageId: number; anzeige: string; vorher: string; nachher: string; auftragSchliessen: boolean; firma: { vorher: string; nachher: string; grund: string } | null; warum: string }
const T1_STATUS: Record<string, string> = { gesendet: "Meldung raus", fehler: "Meldung gescheitert", nicht_noetig: "keine Meldung nötig", laeuft: "sendet", auftrag: "Auftrag-Mail raus" };

function TaktKarte({ melden, zeigen }: { melden: (t: string) => void; zeigen: (betreff: string, html: string, titel: string) => void }) {
  const d = useDaten<TaktStand>("/chef/lead-motor/takt");
  const [busy, setBusy] = useState<string | null>(null);
  const [tag, setTag] = useState("");
  const [ab, setAb] = useState("2026-11-01");
  const [ableitung, setAbleitung] = useState<{ zeilen: AbleitungZeile[]; geprueft: number } | null>(null);
  const [alte, setAlte] = useState<AufraeumStand | null>(null);
  const s = d.daten;

  const schalten = async (schalter: "meldung" | "takt" | "uebersicht" | "anruf", an: boolean) => {
    // E-692: Beim Anruf-Schalter ist EIN die Ausnahme — deshalb fragt er beim Einschalten.
    if (schalter === "anruf" && an && !window.confirm("Wieder jeden neuen Lead anrufen lassen?\n\nDann ist jede neue Anfrage sofort eine dringende Aufgabe, mit Meldung und Erinnerungen nach 15, 60 und 120 Minuten — der Ablauf bis 31.12.2026. Die Prüfung per E-Mail und WhatsApp läuft daneben weiter.")) return;
    if (!an && schalter !== "anruf" && !window.confirm(schalter === "meldung"
      ? "Die Lead-Meldung ausschalten?\n\nDann geht zu jedem neuen Lead wieder die kurze Auftrag-Mail — an dieselbe Firmenadresse, nie an ein privates Postfach."
      : schalter === "takt"
        ? "Die Erinnerungen 15/60/120 ausschalten?\n\nDie Lead-Meldung bleibt. Beim Wiedereinschalten zählen nur neue Leads (keine Erinnerung auf einmal für die Aus-Zeit)."
        : "Die Übersicht um 18:30 ausschalten?")) return;
    setBusy(`schalter-${schalter}`);
    try { await senden("/chef/lead-motor/takt/schalter", { schalter, an }); melden(an ? "Eingeschaltet." : "Ausgeschaltet."); d.neu(); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const uebersicht = async (fuer: "justin" | "team") => {
    setBusy(`uebersicht-${fuer}`);
    try {
      const q = new URLSearchParams({ fuer });
      if (/^\d{4}-\d{2}-\d{2}$/.test(tag)) q.set("tag", tag);
      const r = await fetch(`${API}/chef/lead-motor/takt/uebersicht?${q.toString()}`, { credentials: "include" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || "Die Übersicht ließ sich nicht bauen.");
      zeigen(j.betreff, j.html, j.leer ? "Übersicht (heute wäre sie leer — es ginge keine Mail; nur Vorschau)" : `So käme die Übersicht ${fuer === "team" ? "beim Team" : "bei dir"} an (nur Vorschau, nichts gesendet)`);
    } catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const pruefversand = async () => {
    if (!window.confirm("Die heutige Übersicht jetzt als Prüfversand an dich?")) return;
    setBusy("pruef");
    try { const j = await senden("/chef/lead-motor/takt/uebersicht-pruefversand", {}); melden(`Prüfversand an ${j.an}: ${j.betreff}`); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const waechter = async () => {
    setBusy("waechter");
    try { const j = await senden("/chef/lead-motor/takt/waechter", {}); melden(j.aktiv.length ? `Wächter: ${j.aktiv.join(" · ")}` : "Wächter: alles ruhig."); d.neu(); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const ableitungVorschau = async () => {
    setBusy("ableitung");
    try {
      const r = await fetch(`${API}/chef/lead-motor/takt/altbestand?ab=${encodeURIComponent(ab)}`, { credentials: "include" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || "Die Vorschau ließ sich nicht bauen.");
      setAbleitung({ zeilen: j.zeilen, geprueft: j.geprueft });
    } catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const ableitungAnwenden = async () => {
    if (!ableitung?.zeilen.length) return;
    const go = window.prompt(`Den Stand von ${ableitung.zeilen.length} Anfrage(n) aus dem Cockpit übernehmen?\n\nDas schreibt in die Datenbank (Anfrage-Stand, offene Anruf-Aufträge schließen, „Termin“ ohne Termin zurück auf Wiedervorlage). An Leads geht nichts.\n\nNur mit Justins Go: tippe JA.`);
    if (go !== "JA") return;
    setBusy("anwenden");
    try { const j = await senden("/chef/lead-motor/takt/altbestand", { ab, go: "JA" }); melden(`Übernommen: ${j.geaendert} von ${j.geprueft} Anfragen.`); setAbleitung(null); d.neu(); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  // E-692 (31.12.2026): die Aufgaben aus dem alten Ablauf („bittet um einen Anruf“), deren Lead längst in seiner Prüfung ist. Erst ansehen, dann schließen.
  const aufraeumenVorschau = async () => {
    setBusy("aufraeumen");
    try {
      const r = await fetch(`${API}/chef/lead-motor/takt/anruf-aufraeumen`, { credentials: "include" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || "Die Vorschau ließ sich nicht bauen.");
      setAlte(j);
    } catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const aufraeumenAnwenden = async () => {
    if (!alte?.geschlossen.length) return;
    const go = window.prompt(`${alte.geschlossen.length} alte Anruf-Aufgabe(n) schließen?\n\nDiese Leads machen gerade ihre Prüfung oder haben sie schon unterschrieben. An Leads geht nichts hinaus. Wer um einen Anruf gebeten hat oder einen Rückruf zugesagt bekam, bleibt offen.\n\nTippe JA.`);
    if (go !== "JA") return;
    setBusy("aufraeumen-an");
    try { const j = await senden("/chef/lead-motor/takt/anruf-aufraeumen", { go: "JA" }); melden(`${j.geschlossen.length} Aufgaben geschlossen, ${j.bleibt.length} bleiben offen.`); setAlte(null); d.neu(); }
    catch (err: any) { melden(err.message); } finally { setBusy(null); }
  };
  const schalter = (welcher: "meldung" | "takt" | "uebersicht" | "anruf", an: boolean, text: string) => (
    <div className="lm-reihe">
      <button className={`lm-schalter${an ? " an" : ""}`} onClick={() => schalten(welcher, !an)} disabled={!!busy} aria-pressed={an} aria-label={text}>
        <span className="lm-schalter-knopf" aria-hidden="true" />{an ? "An" : "Aus"}
      </button>
      <span>{text}</span>
    </div>
  );

  return (
    <details className="lm-karte lm-klapp lm-takt"><summary>Daniels Takt &amp; Wächter<span className="lm-klapp-still">Lead-Meldung, Erinnerung 15/60/120, Übersicht 18:30, Lagezimmer</span></summary>
      {d.fehler && <Fehlermeldung text={d.fehler} erneut={d.neu} />}
      {d.laedt && !s && <Geruest zeilen={3} />}
      {s && (
        <>
          <div className="lm-karte-kopf">
            <p className="lm-still">
              {/* E-692 (31.12.2026): vorher „Jeder neue Business-Lead geht als kurze Lead-Meldung an …“ */}
              {s.einstellungen.anrufNeuAn ? "Jeder neue Business-Lead geht" : "Neue Leads bekommen zuerst ihre Prüfung per E-Mail und WhatsApp, ohne Anruf-Aufgabe. Braucht ein Lead einen Anruf (er möchte Hilfe, oder unsere Nachrichten erreichen ihn nicht), geht er"} als kurze Lead-Meldung an <b>{s.meldung?.an ?? "—"}</b>
              {s.meldung ? (s.meldung.quelle === "einstellung" ? " (eingetragen)" : ` (Vorgabe${s.meldung.karte ? `: Visitenkarte ${s.meldung.karte}` : ""})`) : ""} — nie an eine
              private Adresse; ändern unter Chefbüro › Einstellungen › Regeln Global. Reagiert niemand, erinnert das System {s.meldung?.fuer?.split(" ")[0] ?? "die zuständige Person"} nach{" "}
              {s.vorgaben.erinnerungMin} Minuten (Dienstzeit Mo–Fr {s.vorgaben.dienst}), schreibt dir nach {s.vorgaben.justinMin} Minuten eine Zeile im Faden des Leads und gibt
              der Vertretung den Rückruf; nach {s.vorgaben.zusageMin} Minuten ohne eingetragenen Anruf schlägt der Zusage-Wächter an. Um 18:30 kommt die Übersicht.
              {s.einstellungen.ab ? ` Zählbeginn: ${zeit(s.einstellungen.ab)} — ältere Leads bekommen keine Meldung.` : ""}
            </p>
          </div>
          {schalter("anruf", s.einstellungen.anrufNeuAn === true, "Anruf-Aufgabe bei jedem neuen Lead (Vorgabe aus: zuerst die Prüfung, Anruf nur bei Hilfe-Wunsch)")}
          {schalter("meldung", s.einstellungen.meldungT1An !== false, "Lead-Meldung an Daniel (Vorgabe an)")}
          {schalter("takt", s.einstellungen.taktAn, "Erinnerungen 15/60/120 Minuten (Vorgabe an)")}
          {schalter("uebersicht", s.einstellungen.uebersichtAn, "Übersicht um 18:30 an dich und das Team (werktags)")}
          <p className="lm-ergebnis">
            7 Tage: <b>{s.zahlen.t1 ?? 0}</b> Lead-Meldungen · <b>{s.zahlen.e15 ?? 0}</b> Erinnerungen nach 15 Min. · <b>{s.zahlen.e60 ?? 0}</b> an dich nach 60 Min. ·{" "}
            {s.zahlen.e120 ?? 0} Zusage-Wächter · {s.zahlen.vertretung ?? 0} Rückrufe an die Vertretung{(s.zahlen.t1_fehler ?? 0) > 0 ? ` · ${s.zahlen.t1_fehler} Meldung(en) gescheitert` : ""}
            {s.einstellungen.uebersichtTag ? ` · letzte Übersicht: ${s.einstellungen.uebersichtTag.split("#")[0].split("-").reverse().join(".")}` : ""}
          </p>
          <div className="lm-reihe">
            <label className="lm-etikett" htmlFor="lm-takt-tag">Übersicht vom</label>
            <input id="lm-takt-tag" className="lm-feld" type="date" value={tag} onChange={(e) => setTag(e.target.value)} />
            <button className="lm-knopf" onClick={() => uebersicht("justin")} disabled={!!busy}>{busy === "uebersicht-justin" ? "Baut …" : "Vorschau (an dich)"}</button>
            <button className="lm-knopf" onClick={() => uebersicht("team")} disabled={!!busy}>{busy === "uebersicht-team" ? "Baut …" : "Vorschau (ans Team)"}</button>
            <button className="lm-knopf" onClick={pruefversand} disabled={!!busy}>{busy === "pruef" ? "Sendet …" : "Heute als Prüfversand an mich"}</button>
          </div>
          <div className="lm-reihe">
            <span className="lm-etikett">Lead-Wächter (Lagezimmer)</span>
            <button className="lm-knopf" onClick={waechter} disabled={!!busy}>{busy === "waechter" ? "Prüft …" : "Jetzt prüfen"}</button>
            {s.einstellungen.webhookStill && <span className="lm-chip" title="Bekannter Zustand — einmal gemeldet, nicht täglich. Der Nachhol-Lauf fängt jeden Lead nach spätestens 5 Minuten auf.">Meta-Webhook still seit {zeit(s.einstellungen.webhookStill)} (bekannt)</span>}
          </div>
          {s.alarme.length === 0 ? <p className="lm-leer">Kein Lead-Wächter hat angeschlagen.</p> : (
            <ul className="lm-liste">
              {s.alarme.map((a) => (
                <li key={a.schluessel} className="lm-zeile">
                  <div className="lm-zeile-kopf">
                    <span className={`lm-chip${a.vorbeiAm ? " gruen" : a.stufe === "rot" ? " rot" : ""}`}>{a.vorbeiAm ? "vorbei" : a.stufe === "rot" ? "rot" : "gelb"}</span>
                    <span className="lm-name">{a.titel}</span>
                    <span className="lm-still">seit {zeit(a.seit)}</span>
                  </div>
                  {a.text && !a.vorbeiAm && <p className="lm-still lm-takt-text">{a.text}</p>}
                </li>
              ))}
            </ul>
          )}
          {s.letzte.length > 0 && (
            <ul className="lm-liste">
              {s.letzte.map((z) => (
                <li key={z.anfrageId} className="lm-zeile">
                  <div className="lm-zeile-kopf">
                    <span className="lm-name">{z.name}</span>
                    <span className="lm-chip">Anfrage #{z.anfrageId}</span>
                    {z.t1Status && <span className={`lm-chip${z.t1Status === "gesendet" ? " gruen" : z.t1Status === "fehler" ? " rot" : ""}`} title={z.t1Grund ?? ""}>{T1_STATUS[z.t1Status] ?? z.t1Status}</span>}
                    {z.geoeffnetAm && <span className="lm-chip blau" title={`geöffnet ${zeit(z.geoeffnetAm)}`}>geöffnet{z.geoeffnetVon ? ` (${z.geoeffnetVon.split(" ")[0]})` : ""}</span>}
                    {z.e15 && <span className="lm-chip">15 Min.</span>}
                    {z.e60 && <span className="lm-chip rot">60 Min.</span>}
                    {z.e120 && <span className="lm-chip rot">Zusage</span>}
                    {z.vertretung && <span className="lm-chip">Rückruf: {z.vertretung.split(" ")[0]}</span>}
                    <span className="lm-still">{zeit(z.eingangAm)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="lm-reihe">
            <span className="lm-etikett">Alte Anruf-Aufgaben</span>
            <button className="lm-knopf" onClick={aufraeumenVorschau} disabled={!!busy}>{busy === "aufraeumen" ? "Prüft …" : "Aufräumen (Vorschau)"}</button>
            {alte && alte.geschlossen.length > 0 && (
              <button className="lm-knopf" onClick={aufraeumenAnwenden} disabled={!!busy}>{busy === "aufraeumen-an" ? "Schließt …" : `${alte.geschlossen.length} schließen`}</button>
            )}
          </div>
          {alte && (alte.hinweis || !alte.geprueft || !alte.geschlossen.length) && (
            <p className="lm-leer">{alte.hinweis ?? (alte.geprueft ? "Keine Aufgabe zu schließen. Alle offenen brauchen wirklich einen Anruf." : "Keine alte Anruf-Aufgabe offen.")}</p>
          )}
          {alte && alte.geprueft > 0 && (
            <ul className="lm-liste">
              {[...alte.geschlossen, ...alte.bleibt].map((z) => (
                <li key={z.aufgabeId} className="lm-zeile">
                  <div className="lm-zeile-kopf">
                    <span className={`lm-chip${z.satz ? " gruen" : ""}`}>{z.satz ? "wird geschlossen" : "bleibt offen"}</span>
                    <span className="lm-name">{z.anzeige || `Aufgabe #${z.aufgabeId}`}</span>
                    <span className="lm-chip">{AUFRAEUM_ART[z.art]}</span>
                  </div>
                  <p className="lm-still lm-takt-text">{z.grund}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="lm-reihe">
            <label className="lm-etikett" htmlFor="lm-takt-ab">Altbestand ab</label>
            <input id="lm-takt-ab" className="lm-feld" type="date" value={ab} onChange={(e) => setAb(e.target.value)} />
            <button className="lm-knopf" onClick={ableitungVorschau} disabled={!!busy}>{busy === "ableitung" ? "Prüft …" : "Stand ableiten (Vorschau)"}</button>
            {ableitung && ableitung.zeilen.length > 0 && (
              <button className="lm-knopf" onClick={ableitungAnwenden} disabled={!!busy}>{busy === "anwenden" ? "Schreibt …" : "Anwenden (nur mit Justins Go)"}</button>
            )}
          </div>
          {ableitung && (ableitung.zeilen.length === 0 ? <p className="lm-leer">{ableitung.geprueft} Anfragen geprüft — der Stand stimmt überall.</p> : (
            <ul className="lm-liste">
              {ableitung.zeilen.map((z) => (
                <li key={z.anfrageId} className="lm-zeile">
                  <div className="lm-zeile-kopf">
                    <span className="lm-name">{z.anzeige}</span>
                    <span className="lm-chip">Anfrage #{z.anfrageId}</span>
                    {z.vorher !== z.nachher && <span className="lm-chip blau">{z.vorher} → {z.nachher}</span>}
                    {z.auftragSchliessen && <span className="lm-chip gruen">Auftrag schließen</span>}
                    {z.firma && <span className="lm-chip rot" title={z.firma.grund}>Cockpit {z.firma.vorher} → {z.firma.nachher}</span>}
                  </div>
                  <p className="lm-still lm-takt-text">{z.warum}</p>
                </li>
              ))}
            </ul>
          ))}
        </>
      )}
    </details>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// WAS EIN ZAHLENDER KUNDE KOSTET (24.09.2026, E-239)
//
// Justin will eine Kampagne auf „Kaufen" spielen und cent-genau sehen, was ein
// ECHTER zahlender Kunde kostet. Die Karte legt die Ausgaben laut Meta neben
// unser Geld: zahlend heißt Rate 1 ist gebucht, nie „Kunde sagt, er hat
// bezahlt". Die Regeln der Zählung stehen in server/lib/fiaon-meta-kosten.ts.
// Wo es nichts zu teilen gibt, steht ein Satz — nie ∞ und nie eine 0 als Ersatz.
// ═══════════════════════════════════════════════════════════════════════════
interface KostenZeile {
  schluessel: string; art: "konto" | "extern" | "website"; kampagneId: string | null; name: string;
  ausgabenCents: number | null; impressionen: number | null; klicks: number | null; leadsMeta: number | null;
  leads: number; ueberWebsite: number; menschen: number; antraege: number; zahlende: number;
  umsatzRatenCents: number; auskuenfte: number; auskunftCents: number;
  kostenJeLeadCents: number | null; kostenJeAntragCents: number | null; kostenJeZahlendemCents: number | null;
  hinweis: string | null;
}
interface KostenBericht {
  von: string; bis: string; stand: string | null;
  letzterAbruf: { am: string; ok: boolean; seit: string; bis: string; fehler: string[]; hinweis: string | null; konten: string[] } | null;
  werbekonten: string[];
  zeilen: KostenZeile[];
  summe: Omit<KostenZeile, "schluessel" | "art" | "kampagneId" | "name" | "hinweis"> & { ausgabenCents: number };
}

/** Cent → „1.234,56 €" (Komma, zwei Stellen). */
const euro = (cents: number) => `${(cents / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const tagText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });

function KostenKarte({ melden }: { melden: (t: string) => void }) {
  const [tage, setTage] = useState(30);
  const d = useDaten<{ bericht: KostenBericht; metaBereit: boolean }>(`/chef/lead-motor/kosten?tage=${tage}`, [tage]);
  const [busy, setBusy] = useState(false);
  const b = d.daten?.bericht ?? null;

  const abrufen = async () => {
    setBusy(true);
    try {
      const j = await senden("/chef/lead-motor/kosten/abrufen", { tage: Math.min(tage, 90) });
      const e = j.ergebnis;
      melden(e?.fehler?.length
        ? `Teilweise abgerufen — ${e.fehler.join(" · ")}`
        : `Kosten abgerufen: ${euro(e?.ausgabenCents ?? 0)} vom ${tagText(e.seit)} bis ${tagText(e.bis)}.`);
      d.neu();
    } catch (err: any) { melden(err.message); } finally { setBusy(false); }
  };

  const jeZahlendem = (z: { art?: KostenZeile["art"]; kostenJeZahlendemCents: number | null; hinweis?: string | null }) => {
    // Der Satz kommt vom Server: Make-Kampagne außerhalb des Kontos, Lead ohne Kampagne oder Kosten noch nicht abgerufen.
    if (z.art === "extern") return <span className="lm-still">{z.hinweis ?? "Kosten nicht abrufbar"}</span>;
    if (z.art === "website") return <span className="lm-still">Kampagne unbekannt — zählt nicht in die Summe</span>;
    return z.kostenJeZahlendemCents != null ? <b>{euro(z.kostenJeZahlendemCents)}</b> : <span className="lm-still">noch kein zahlender Kunde</span>;
  };
  const unterzeile = (text: string | null) => (text ? <div className="lm-still">{text}</div> : null);

  return (
    <section className="lm-karte lm-kosten" aria-label="Was ein zahlender Kunde kostet">
      <div className="lm-karte-kopf">
        <div>
          <h2>Was ein zahlender Kunde kostet</h2>
          <p className="lm-still" title="Gezählt nach Eingang: die Leads aus dem Zeitraum und alles, was sie seitdem bezahlt haben.">
            Meta-Ausgaben gegen echtes Geld — zahlend = Rate 1 gebucht.
          </p>
        </div>
        <div className="lm-knoepfe">
          <div className="lm-reiter" role="group" aria-label="Zeitraum">
            {[7, 30, 90].map((n) => (
              <button key={n} className={`lm-reiter-knopf${tage === n ? " an" : ""}`} onClick={() => setTage(n)} aria-pressed={tage === n}>{n} Tage</button>
            ))}
          </div>
          <button className="lm-knopf" onClick={() => void abrufen()} disabled={busy || !d.daten?.metaBereit}
            title={d.daten?.metaBereit === false ? "Erst den Meta-Zugang eintragen" : "Ausgaben je Anzeige und Tag bei Meta holen (dort nur lesend)"}>
            {busy ? "Ruft ab …" : "Kosten jetzt abrufen"}
          </button>
        </div>
      </div>

      {d.fehler && <Fehlermeldung text={d.fehler} erneut={d.neu} />}
      {d.laedt && !b && <Geruest zeilen={4} />}
      {b && (
        <>
          <p className="lm-still">
            {tagText(b.von)} bis {tagText(b.bis)} · Kosten-Stand: {b.stand ? `${zeit(b.stand)} (${seit(b.stand)})` : "noch nie abgerufen"}
            {" · "}Werbekonto {b.werbekonten.length ? b.werbekonten.join(", ") : "noch unbekannt"}
          </p>
          {!b.stand && (
            <div className="lm-hinweis">
              Noch keine Kosten — „Kosten jetzt abrufen“, danach alle 3 Stunden automatisch.
            </div>
          )}
          {b.letzterAbruf && (b.letzterAbruf.fehler?.length > 0 || (!b.letzterAbruf.konten?.length && b.letzterAbruf.hinweis)) && (
            <div className="lm-hinweis gelb">
              Letzter Abruf {zeit(b.letzterAbruf.am)}: {b.letzterAbruf.fehler?.length ? b.letzterAbruf.fehler.join(" · ") : b.letzterAbruf.hinweis}
            </div>
          )}

          {b.zeilen.length === 0 ? <p className="lm-leer">In diesem Zeitraum weder Ausgaben noch Leads aus Meta.</p> : (
            <div className="lm-tabelle-huelle">
              <table className="lm-tabelle">
                <thead>
                  <tr><th>Kampagne</th><th>Ausgaben</th><th>Leads</th><th>Anträge fertig</th><th>Zahlende</th><th>Umsatz</th><th>Kosten je Zahlendem</th></tr>
                </thead>
                <tbody>
                  {b.zeilen.map((z) => (
                    <tr key={z.schluessel}>
                      <td>
                        <b>{z.name}</b>
                        {unterzeile(z.art === "website" ? "auch unbezahlte Klicks aus Beiträgen" : z.art === "extern" && z.schluessel.startsWith("extern:") ? "Leads über Make" : null)}
                      </td>
                      <td className="lm-zahlzelle">
                        {z.ausgabenCents != null ? euro(z.ausgabenCents) : "—"}
                        {unterzeile(z.kostenJeLeadCents != null ? `je Lead ${euro(z.kostenJeLeadCents)}` : null)}
                      </td>
                      <td className="lm-zahlzelle">
                        {z.leads.toLocaleString("de-DE")}
                        {unterzeile(z.art === "website" ? "Anträge mit Meta-Klick" : z.leadsMeta != null ? `Meta zählt ${z.leadsMeta.toLocaleString("de-DE")}` : null)}
                        {unterzeile(z.art !== "website" && z.ueberWebsite > 0 ? `davon ${z.ueberWebsite.toLocaleString("de-DE")} über die Website` : null)}
                      </td>
                      <td className="lm-zahlzelle">
                        {z.antraege.toLocaleString("de-DE")}
                        {unterzeile(z.kostenJeAntragCents != null ? `je Antrag ${euro(z.kostenJeAntragCents)}` : null)}
                      </td>
                      <td className="lm-zahlzelle">
                        {z.zahlende.toLocaleString("de-DE")}
                        {unterzeile(z.auskuenfte > 0 ? `+ ${z.auskuenfte} ${z.auskuenfte === 1 ? "Auskunft" : "Auskünfte"} bezahlt` : null)}
                      </td>
                      <td className="lm-zahlzelle">
                        {euro(z.umsatzRatenCents + z.auskunftCents)}
                        {unterzeile(z.auskunftCents > 0 ? `davon Auskünfte ${euro(z.auskunftCents)}` : null)}
                      </td>
                      <td className="lm-zahlzelle">{jeZahlendem(z)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td><b>Summe Werbekonto</b>{unterzeile("nur Kampagnen mit bekannten Kosten")}</td>
                    <td className="lm-zahlzelle">
                      <b>{euro(b.summe.ausgabenCents)}</b>
                      {unterzeile(b.summe.kostenJeLeadCents != null ? `je Lead ${euro(b.summe.kostenJeLeadCents)}` : null)}
                    </td>
                    <td className="lm-zahlzelle">
                      <b>{b.summe.leads.toLocaleString("de-DE")}</b>
                      {unterzeile(`Meta zählt ${(b.summe.leadsMeta ?? 0).toLocaleString("de-DE")}`)}
                    </td>
                    <td className="lm-zahlzelle">
                      <b>{b.summe.antraege.toLocaleString("de-DE")}</b>
                      {unterzeile(b.summe.kostenJeAntragCents != null ? `je Antrag ${euro(b.summe.kostenJeAntragCents)}` : null)}
                    </td>
                    <td className="lm-zahlzelle">
                      <b>{b.summe.zahlende.toLocaleString("de-DE")}</b>
                      {unterzeile(b.summe.auskuenfte > 0 ? `+ ${b.summe.auskuenfte} ${b.summe.auskuenfte === 1 ? "Auskunft" : "Auskünfte"} bezahlt` : null)}
                    </td>
                    <td className="lm-zahlzelle"><b>{euro(b.summe.umsatzRatenCents + b.summe.auskunftCents)}</b></td>
                    <td className="lm-zahlzelle">{jeZahlendem({ kostenJeZahlendemCents: b.summe.kostenJeZahlendemCents })}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}

          <div className="lm-hinweis gelb">
            „DE Kampagne 2“ (Make) liegt in einem anderen Werbekonto — ihre Zeilen stehen ohne Kosten da.
          </div>
          <p className="lm-still" title="Antrag und Zahlung zählen nur, wenn sie nach dem Lead kamen (einen Tag Spielraum). „Website (Meta-Klick)“: Anträge nach einem Klick aus Facebook oder Instagram ohne Kampagnenkennung.">
            Je Mensch einmal, der erste Lead bestimmt die Kampagne. Umsatz = bezahlte Raten + Auskünfte.
            {b.zeilen.some((z) => z.art === "website") ? " „Website (Meta-Klick)“ zählt nicht in die Summe." : ""}
          </p>
        </>
      )}
    </section>
  );
}

/** Was wir Meta gemeldet haben — erst geladen, wenn der Bereich aufgeklappt ist. */
function EreignisListe() {
  const e = useDaten<{ ereignisse: Ereignis[] }>("/chef/lead-motor/messung/ereignisse");
  if (e.fehler) return <Fehlermeldung text={e.fehler} erneut={e.neu} />;
  if (!e.daten) return <Geruest zeilen={4} />;
  if (e.daten.ereignisse.length === 0) return <p className="lm-leer">Noch nichts gemeldet.</p>;
  return (
    <div className="lm-tabelle-huelle">
      <table className="lm-tabelle">
        <thead><tr><th>Wann</th><th>Ereignis</th><th>Woher</th><th>Antrag / Lead</th><th>Wert</th><th>Status</th></tr></thead>
        <tbody>
          {e.daten.ereignisse.map((z) => (
            <tr key={z.id}>
              <td>{zeit(z.gesendet_am ?? z.created_at)}</td>
              <td><b>{EREIGNIS_TEXT[z.name] ?? z.name}</b></td>
              <td>{z.quelle === "crm" ? "Lead-Stufe" : "Website"}</td>
              <td>{z.ref ?? (z.meta_lead_id ? `Lead ${z.meta_lead_id}` : "—")}</td>
              <td className="lm-zahlzelle">{z.wert_cents != null ? `${(z.wert_cents / 100).toLocaleString("de-DE", { minimumFractionDigits: 2 })} €` : "—"}</td>
              {/* E-239: „abgelehnt" (Meta lehnt genau dieses Ereignis ab, kein neuer Versuch), „zu_alt" (älter als 7 Tage), „widerrufen" (Einwilligung zurückgenommen). */}
              <td className={z.status === "fehler" || z.status === "abgelehnt" ? "lm-rot" : ""}>{z.status === "gesendet" ? "gemeldet" : z.status === "fehler" ? `Fehler: ${z.fehler ?? ""}` : z.status === "abgelehnt" ? `abgelehnt: ${z.fehler ?? ""}` : z.status === "zu_alt" ? "zu alt (über 7 Tage)" : z.status === "widerrufen" ? "nicht gesendet (widerrufen)" : "wartet"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Erst geladen, wenn der Bereich aufgeklappt ist. */
function MeldungenListe() {
  const meldungen = useDaten<{ meldungen: Meldung[] }>("/chef/lead-motor/meldungen");
  if (meldungen.fehler) return <Fehlermeldung text={meldungen.fehler} erneut={meldungen.neu} />;
  if (!meldungen.daten) return <Geruest zeilen={4} />;
  if (meldungen.daten.meldungen.length === 0) return <p className="lm-leer">Noch keine Meldung.</p>;
  return (
    <div className="lm-tabelle-huelle">
      <table className="lm-tabelle">
        <thead><tr><th>Empfangen</th><th>Art</th><th>Status</th><th>Lead</th><th>Hinweis</th></tr></thead>
        <tbody>
          {meldungen.daten.meldungen.map((m) => (
            <tr key={m.id}>
              <td>{zeit(m.empfangen_am)}</td>
              <td>{m.objekt === "page" && m.feld === "leadgen" ? "Lead" : `${m.objekt}/${m.feld}`}</td>
              <td>{m.status === "verarbeitet" ? "angelegt" : m.status === "test" ? "Test-Lead (nicht angelegt)" : m.status === "beispiel" ? "Beispiel aus dem App-Dashboard" : m.status}{m.versuche > 1 ? ` (${m.versuche} Versuche)` : ""}</td>
              <td className="lm-zahlzelle">{m.lead_id ?? "—"}</td>
              <td className="lm-still">{m.fehler ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Zahl({ titel, wert, unter, ton }: { titel: string; wert: number; unter?: string; ton?: "blau" | "gruen" | "rot" }) {
  return (
    <div className={`lm-zahl${ton ? ` ${ton}` : ""}`}>
      <span className="lm-zahl-titel">{titel}</span>
      <span className="lm-zahl-wert">{wert.toLocaleString("de-DE")}</span>
      {unter && <span className="lm-zahl-unter">{unter}</span>}
    </div>
  );
}
