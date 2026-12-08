// ═══════════════════════════════════════════════════════════════════════════
// /agent/backoffice — DAS BACK OFFICE FÜR FIAON GLOBAL (E-554, 08.12.2026)
//
// Aus dem Team-Treffen am 08.12.2026: Das Back Office bestellt beim US-Gründungspartner (Gründung, Post,
// Agent-Wechsel, Löschung), richtet die US-Telefonnummern ein und pflegt die Kundenportale. Diese Seite zeigt
// alle LAUFENDEN Global-Aufträge auf einen Blick: Firma, Kunde, bezahlt am, Stand der Stationen, nächster Schritt,
// die eigenen offenen Aufgaben — und je Auftrag „Akte“ und „Gründung bestellen“.
//
// Wer das sieht: die Leitung und wer in der Einstellung global_backoffice_agent_ids steht (Server:
// GET /api/fiaon/agent/global/backoffice, 403 für alle anderen — dann blendet die Leiste den Raum aus).
// Datensparsam: keine Beträge, keine E-Mail, keine Telefonnummer des Kunden. Die stehen in der Akte.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { AgentShell, api, useAgentInfo } from "./shared";
import { useOffice } from "./OfficeShell";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { berlinTag, tagText, fristLage } from "./global-logik";
import { backofficeZugriffMerken } from "./global-zugriff";
import "@/styles/office-pipeline.css";
import "@/styles/office-rundgang.css";
import "@/styles/office-global.css";
import "@/styles/office-backoffice.css";

interface Station { k: string; s: string; titel: string; backoffice: boolean }
interface Zeile {
  ref: string; firma: string; kunde: string; bezahltAm: string | null;
  stationen: Station[];
  naechsteStation: { k: string; s: string; titel: string } | null;
  offenBeiUns: { k: string; titel: string; nachhalten: boolean }[];
  naechsterSchritt: { text: string; bis?: string } | null;
  naechsteFrist: { titel: string; faelligAm: string } | null;
  meineAufgaben: { id: number; titel: string; faelligAm: string | null; link: string | null }[];
  gruendungOffen: boolean; wartetAufMich: boolean; aktenLink: string; gruendungLink: string;
  /** E-554 Nachbesserung: Übernahme (nichts gründen) und „Start ab“ (Widerrufsfrist — noch nichts bestellen). */
  uebernahme?: boolean; startAb?: string | null;
}
type Filter = "mich" | "alle";
type Zustand = "laedt" | "ok" | "kein_zugriff" | "fehler";

const STAND_TEXT: Record<string, string> = { offen: "offen", in_arbeit: "in Arbeit", beantragt: "beantragt", erledigt: "erledigt", entfaellt: "entfällt" };

/** Nur interne Links (/agent/…) werden als Link gesetzt — eine Aufgabe trägt sonst fremden Text. */
const internerLink = (l: string | null): string | null => (l && /^\/agent\/[A-Za-z0-9/_?=&%.-]*$/.test(l) ? l : null);

export default function AgentBackofficePage() { return <AgentShell><Innen /></AgentShell>; }

function Innen() {
  const { dunkel, titel } = useOffice();
  const { agent } = useAgentInfo();
  useEffect(() => { dunkel(true); titel("Back Office"); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [zustand, setZustand] = useState<Zustand>("laedt");
  const [fehlerText, setFehlerText] = useState("");
  const [zeilen, setZeilen] = useState<Zeile[]>([]);
  const [filter, setFilter] = useState<Filter>("mich");
  const [suche, setSuche] = useState("");
  const [laedtNeu, setLaedtNeu] = useState(false);
  // Die Namen der Stationen: auf Tipp (Handy hat kein Darüberfahren) — je Zeile auf- und zuklappbar.
  const [namenAuf, setNamenAuf] = useState<string | null>(null);

  const laden = useCallback(async () => {
    setLaedtNeu(true);
    try {
      const r = await api("/agent/global/backoffice");
      if (r.ok) { setZeilen(Array.isArray(r.json?.zeilen) ? r.json.zeilen : []); setZustand("ok"); backofficeZugriffMerken(agent?.email, true); }
      else if (r.status === 403) { setZustand("kein_zugriff"); backofficeZugriffMerken(agent?.email, false); }
      else { setFehlerText(String(r.json?.error || "")); setZustand("fehler"); }
    } catch { setFehlerText("Keine Verbindung zum Server."); setZustand("fehler"); }
    setLaedtNeu(false);
  }, [agent?.email]);
  useEffect(() => { void laden(); }, [laden]);

  const heute = useMemo(() => berlinTag(), []);
  const gefiltert = useMemo(() => {
    const q = suche.trim().toLowerCase();
    return zeilen.filter((z) => (filter === "alle" || z.wartetAufMich)
      && (!q || [z.firma, z.kunde, z.ref, z.naechsterSchritt?.text ?? "", z.naechsteStation?.titel ?? ""].some((t) => t.toLowerCase().includes(q))));
  }, [zeilen, filter, suche]);
  const zahl = { mich: zeilen.filter((z) => z.wartetAufMich).length, alle: zeilen.length };

  return (
    <div className="gl" data-fiaon="backoffice">
      <header className="gl-kopf">
        <span className="pi-pille">FIAON Global · Back Office</span>
        <h1>Alle laufenden Aufträge. <span className="pi-verlauf">Was heute auf dich wartet.</span></h1>
        <p>Je Auftrag: Stationen, nächster Schritt, deine Aufgaben.</p>
      </header>

      {zustand === "laedt" && (
        <div className="gl-glas gl-tafel" aria-busy="true" aria-label="Aufträge werden geladen">
          <div className="gl-liste">{[0, 1, 2].map((i) => <div key={i} className="gl-skelett" />)}</div>
        </div>
      )}
      {zustand === "kein_zugriff" && (
        <div className="gl-glas gl-still" role="status">
          <b>Diese Seite gehört dem Back Office und der Leitung.</b>
          <p>Freigeschaltet wird sie von der Leitung. Bis dahin findest du deine Global-Aufgaben unter Tasks.</p>
          <Link href="/agent/aufgaben" className="pi-knopf still">Zu den Aufgaben</Link>
        </div>
      )}
      {zustand === "fehler" && (
        <div className="gl-glas gl-still" role="alert">
          <b>Die Aufträge lassen sich gerade nicht laden.</b>
          <p>{fehlerText || "Der Server hat nicht geantwortet."} Es ist nichts verloren — versuch es gleich noch einmal.</p>
          <button type="button" className="pi-knopf" disabled={laedtNeu} onClick={() => void laden()}>{laedtNeu ? "Lädt …" : "Noch einmal laden"}</button>
        </div>
      )}

      {zustand === "ok" && (
        <>
          <div className="gl-leiste bo-filterleiste">
            <div className="gl-filter" role="group" aria-label="Filter">
              <button type="button" className="gl-chip" aria-pressed={filter === "mich"} onClick={() => setFilter("mich")}>Wartet auf mich<em>{zahl.mich}</em></button>
              <button type="button" className="gl-chip" aria-pressed={filter === "alle"} onClick={() => setFilter("alle")}>Alle<em>{zahl.alle}</em></button>
            </div>
            <div className="gl-suchgruppe">
              <label className="pi-suche">
                <span className="gl-nur-leser">Aufträge durchsuchen</span>
                <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Firma, Kunde, Referenz …" />
              </label>
              <button type="button" className="pi-knopf still klein" disabled={laedtNeu} onClick={() => void laden()}>{laedtNeu ? "Lädt …" : "Aktualisieren"}</button>
            </div>
          </div>

          <div className="bo-legende" aria-hidden="true">
            <span><i className="bo-punkt s-erledigt" /> erledigt</span>
            <span><i className="bo-punkt s-beantragt" /> beantragt (wartet auf Behörde)</span>
            <span><i className="bo-punkt s-in_arbeit" /> in Arbeit</span>
            <span><i className="bo-punkt s-offen bo" /> offen · Back-Office-Station</span>
          </div>

          <section className="gl-glas gl-tafel bo-tafel" aria-label="Laufende Aufträge">
            {gefiltert.length === 0 ? (
              <div className="gl-still" role="status">
                <b>{zeilen.length === 0 ? "Gerade läuft kein bezahlter Global-Auftrag." : filter === "mich" && !suche ? "Nichts wartet auf dich. Stark." : "In dieser Ansicht liegt gerade nichts."}</b>
                <p>{zeilen.length === 0 ? "Sobald ein Kunde bezahlt hat, steht sein Auftrag hier." : "Wechsle auf „Alle“ oder leere das Suchfeld."}</p>
                {zeilen.length > 0 && <button type="button" className="pi-knopf still klein" onClick={() => { setFilter("alle"); setSuche(""); }}>Alle zeigen</button>}
              </div>
            ) : (
              <ul className="bo-liste">
                {gefiltert.map((z) => {
                  const frist = z.naechsteFrist ? fristLage(z.naechsteFrist.faelligAm, heute) : null;
                  return (
                    <li key={z.ref} className={`bo-zeile${z.wartetAufMich ? " mich" : ""}`}>
                      <span className="bo-zelle">
                        <b>{z.firma}</b>
                        <small>{z.kunde} · <span className="gl-mono">{z.ref}</span>{z.bezahltAm ? ` · bezahlt ${tagText(z.bezahltAm)}` : ""}</small>
                        {z.uebernahme && <small className="warn">Übernahme – nichts gründen</small>}
                        {z.startAb && <small className="warn">Start ab {tagText(z.startAb)} – noch nichts bestellen</small>}
                      </span>
                      <span className="bo-zelle">
                        <button type="button" className="bo-punkte" aria-expanded={namenAuf === z.ref} aria-label="Stationen mit Namen zeigen"
                                onClick={() => setNamenAuf(namenAuf === z.ref ? null : z.ref)}>
                          {z.stationen.map((s) => (
                            <i key={s.k} className={`bo-punkt s-${s.s}${s.backoffice ? " bo" : ""}`} title={`${s.titel}: ${STAND_TEXT[s.s] ?? s.s}`} />
                          ))}
                        </button>
                        {namenAuf === z.ref && (
                          <ul className="bo-namen">{z.stationen.map((s) => <li key={s.k}><i className={`bo-punkt s-${s.s}${s.backoffice ? " bo" : ""}`} aria-hidden="true" />{s.titel} · {STAND_TEXT[s.s] ?? s.s}</li>)}</ul>
                        )}
                        {z.offenBeiUns.length > 0
                          ? <small className="warn">Bei uns: {z.offenBeiUns[0].titel}{z.offenBeiUns[0].nachhalten ? " (nachhalten)" : ""}{z.offenBeiUns.length > 1 ? ` +${z.offenBeiUns.length - 1}` : ""}</small>
                          : z.naechsteStation && <small>Als Nächstes: <span className="hell">{z.naechsteStation.titel}</span></small>}
                      </span>
                      <span className="bo-zelle">
                        {z.naechsterSchritt?.text && <small>Schritt: <span className="hell">{z.naechsterSchritt.text}</span>{z.naechsterSchritt.bis ? ` · bis ${tagText(z.naechsterSchritt.bis)}` : ""}</small>}
                        {z.naechsteFrist && <small>Frist: <span className="hell">{z.naechsteFrist.titel}</span> · {tagText(z.naechsteFrist.faelligAm)}{frist?.text ? ` · ${frist.text}` : ""}</small>}
                        {z.meineAufgaben.length > 0 && (
                          <ul className="bo-aufgaben" aria-label="Deine offenen Aufgaben">
                            {z.meineAufgaben.slice(0, 3).map((a) => {
                              const l = internerLink(a.link);
                              return <li key={a.id}>{l ? <Link href={l}>{a.titel}</Link> : a.titel}{a.faelligAm ? ` · ${tagText(a.faelligAm)}` : ""}</li>;
                            })}
                            {z.meineAufgaben.length > 3 && <li>+{z.meineAufgaben.length - 3} unter Tasks</li>}
                          </ul>
                        )}
                      </span>
                      <span className="bo-knoepfe">
                        <Link href={z.aktenLink} className="pi-knopf still klein">Akte</Link>
                        {z.gruendungOffen && <Link href={z.gruendungLink} className="pi-knopf klein">Gründung bestellen</Link>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      <Rundgang raum="backoffice" titel={RUNDGAENGE.backoffice.titel} schritte={RUNDGAENGE.backoffice.schritte} />
    </div>
  );
}
