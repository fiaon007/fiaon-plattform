// ═══════════════════════════════════════════════════════════════════════════
// /agent/vertrieb — DIE LEITUNG
//
// ── DER AUFTRAG (Justin, 25.08.2026) ───────────────────────────────────────
// „Baue die Vertriebsleiter-Ansicht um, komplett neu, in unserem CI, komplett
// logisch und clean — UND achte darauf, dass man hier wirklich 100 % Zugriff
// auf ALLE Kunden hat und es eben alles logisch und realitätsnah ist. Der
// Vertriebsleiter soll ‚alles' machen können."
//
// ── WAS AN DER ALTEN FASSUNG NICHT STIMMTE ─────────────────────────────────
// Sie war über Monate gewachsen: fünf Reiter, die nach den EINGEBAUTEN
// Funktionen benannt waren („Zuweisungen", „Dubletten", „Zahlungen"), nicht
// nach dem, was eine Leitung tut. Wer wissen wollte, wie der Tag steht, musste
// vier Reiter durchklicken und im Kopf zusammensetzen.
//
// ── DIE NEUE ORDNUNG FOLGT DEM ARBEITSTAG ──────────────────────────────────
//   1. LAGE       Was braucht heute eine Entscheidung? Eine Seite, keine Suche.
//   2. KUNDEN     ALLE — ohne Ausnahme, mit Suche über die ganze Kartei.
//   3. TEAM       Wer trägt wie viel, und wo hakt es.
//   4. GELD       Zahlungen buchen, überfällige Zusagen, offene Rechnungen.
//   5. ORDNUNG    Dubletten, Testeinträge, Befunde der Bestandswache.
//
// ── EINE AKTE, ÜBERALL ─────────────────────────────────────────────────────
// Der Raum öffnet DIESELBE Akte wie Pipeline, Bestand und Collections
// (`Akte` aus pipeline.tsx). Justin am 24.08.: „Wenn ich da die Akte öffne,
// hat die plötzlich eine ganz andere Ansicht — die Akte selbst soll bitte
// einheitlich sein." Eine zweite Fassung nur für die Leitung wäre genau der
// Fehler, der damals behoben wurde.
//
// ── WAS „ALLES MACHEN KÖNNEN" WIRKLICH HEISST ──────────────────────────────
// Der Server lässt die Leitung an jeden Menschen (`darfAnKunde` gibt für
// `vertriebsleiter` und `admin` bedingungslos `true`). Diese Seite muss das
// also nicht erkämpfen — sie muss es nur ERREICHBAR machen. Deshalb steht die
// Suche über ALLE Kunden ganz vorn und nicht hinter einem Filter.
//
// ── E-567 (21.12.2026): DIE LEITUNG IM NEUEN OFFICE ─────────────────────────
// VORHER: dunkel und blau, die Akte als Lade über der Seite, Lage-Kacheln ohne Filter, Systemfenster (prompt/confirm/
//   alert) für „Betreuer ändern“ und „Sperre aufheben“, ein toter Knopf „—“ je Mitarbeiter, jeder Ladefehler hieß „Kein
//   Zugang“, ein Bereichswechsel vergaß Suche und Filter.
// NACHHER: dünner Titel „Leitung“ + ein Satz, Reiter Lage · Kunden · Team · Geld · Ordnung (in der Adresse ?bereich=).
//   Die Lage-Kacheln öffnen DIREKT die passende Liste (Filter mitgegeben; „zahlend ohne Betreuer“ und „bezahlt ohne
//   Startgespräch“ zeigen die Menschen aus GET /agent/vertrieb/bestandswache). Kunden und Geld: Liste links, rechts
//   DIESELBE Akte als Fläche, darüber die Leitungs-Leiste (Betreuer ändern, Sperre aufheben) mit Office-Dialog.
//   Team: „Kunden ansehen“ je Mitarbeiter. Fehler mit „Nochmal laden“, Suche und Filter bleiben beim Wechsel.
// Logik unverändert: dieselben Aufrufe (Pfad, Methode, Körper), dieselbe Rechnung „zusammen … offen“.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { Link } from "wouter";
import { Search, RefreshCw, X } from "lucide-react";
import { AgentShell, api } from "./shared";
import { ZusageTafel } from "./vertrieb-zusage";
import { ToastAnbieter, eur } from "@/lib/fiaon-ui";
import { akteFehlerAus } from "@/lib/akte-link";
import { Akte, type Kunde } from "./pipeline";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Zahl, Dialog, Karte } from "./office-neu/bausteine";
import { useAktePlatz, Flaeche, AkteBand, AkteHuelle, AkteLeer, AkteFehlt, Zeile, Hoerer, zeilenTasten, zurZeile, anrufen } from "./akte-platz";
import "@/styles/office-pipeline.css";
import "@/styles/office-raum-vertrieb.css";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import "@/styles/office-rundgang.css";

type Raum = "lage" | "kunden" | "team" | "geld" | "ordnung";

const RAEUME: { key: Raum; label: string; satz: string }[] = [
  { key: "lage",    label: "Lage",    satz: "Was heute eine Entscheidung braucht." },
  { key: "kunden",  label: "Kunden",  satz: "Jeder Mensch in der Kartei — ohne Ausnahme." },
  { key: "team",    label: "Team",    satz: "Wer trägt wie viel, und wo hakt es." },
  { key: "geld",    label: "Geld",    satz: "Zahlungen, Zusagen, offene Rechnungen." },
  { key: "ordnung", label: "Ordnung", satz: "Dubletten und Befunde der Bestandswache." },
];
const raumAusAdresse = (): Raum => {
  try { const b = new URLSearchParams(window.location.search).get("bereich"); return RAEUME.some((r) => r.key === b) ? (b as Raum) : "lage"; } catch { return "lage"; }
};

const dtag = (iso: string | null | undefined): string =>
  iso ? new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" }) : "—";
const tageSeit = (iso: string | null | undefined): string => {
  if (!iso) return "nie";
  const t = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return t === 0 ? "heute" : t === 1 ? "gestern" : `vor ${t} Tagen`;
};
const uhrzeit = (d: Date) => d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const NETZ_FEHLER = "Keine Verbindung zum Server – bitte noch einmal.";
/** api() wirft bei Netzfehlern — hier wird daraus eine Antwort mit Grund. */
const holeSicher = async (lauf: () => Promise<any>): Promise<any> => { try { return await lauf(); } catch { return { ok: false, status: 0, json: { error: NETZ_FEHLER } }; } };
/** Farbe nur als Punkt: gesperrt rot, Zahlung gemeldet gelb, bezahlt grün, Rechnung offen graphit, Neukunde grau. */
const punktVon = (p: any) => (p.gesperrt ? "rot" : p.tier === 1 ? "warn" : p.tier === 0 ? "gruen" : p.tier === 2 ? "blau" : "still");

export default function AgentVertriebSeite() {
  return <AgentShell><ToastAnbieter ton="dunkel"><LeitungInnen /></ToastAnbieter></AgentShell>;
}

/** Was in der Akte-Spalte über der Akte steht: die Zeile aus der Liste, zu der sie gehört. */
type Gewaehlt = { personId: number; name: string; agentName?: string | null; gesperrt?: boolean } | null;

function LeitungInnen() {
  // E-567: im neuen Stil. VORHER dunkel(true) + titel("Leitung").
  useNeueSeite("Leitung");
  const melden = useMeldung();

  const [raum, setRaumRoh] = useState<Raum>(raumAusAdresse);
  const [ueber, setUeber] = useState<any | null>(null);
  const ueberRef = useRef<any | null>(null);
  ueberRef.current = ueber;
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState<{ art: "kein" | "fehler"; text: string } | null>(null);
  const [stand, setStand] = useState<Date | null>(null);
  const [offen, setOffen] = useState<number | null>(null);
  const [gewaehlt, setGewaehlt] = useState<Gewaehlt>(null);
  // Die Listen laden neu, wenn sich etwas geändert hat (Aktualisieren, Akte, Betreuer, Sperre).
  const [runde, setRunde] = useState(0);
  // Suche, Filter und Betreuer-Wahl bleiben beim Wechsel der Bereiche stehen (VORHER waren sie weg).
  const [kFilter, setKFilter] = useState("alle");
  const [kAgent, setKAgent] = useState<string>(() => { try { return new URLSearchParams(window.location.search).get("agent") ?? ""; } catch { return ""; } });
  const [kSuche, setKSuche] = useState("");
  const [gFilter, setGFilter] = useState("ueberfaellig");
  const [gSuche, setGSuche] = useState("");
  // ── DIE VERPFLICHTUNGSERKLÄRUNG ─────────────────────────────────────────
  // Der Server lässt niemanden in diesen Raum, der sie nicht angenommen hat
  // (`nurMitZusage` in server/routes/fiaon-vertrieb.ts, Antwort 403 mit
  // code "zusage_erforderlich"). Sie gehört hierher — im neuen Stil als helles Blatt.
  const [zusageOffen, setZusageOffen] = useState(false);
  // Betreuer ändern / Sperre aufheben — als Office-Dialog (VORHER window.prompt / confirm / alert).
  const [verschieben, setVerschieben] = useState<{ p: any; agentId: number; agentName: string } | null>(null);
  const [grund, setGrund] = useState("");
  const [entsperren, setEntsperren] = useState<any | null>(null);
  const [dialogFehler, setDialogFehler] = useState<string | null>(null);
  const [dialogLaeuft, setDialogLaeuft] = useState(false);

  // Ein Wechsel des Bereichs schließt eine offene Akte — sonst stünde im neuen Bereich die alte Akte statt seines Inhalts.
  const setRaum = (r: Raum) => {
    if (r !== raum && offen != null) oeffnen(null);
    setRaumRoh(r);
    try {
      const u = new URL(window.location.href);
      if (r === "lage") u.searchParams.delete("bereich"); else u.searchParams.set("bereich", r);
      window.history.replaceState(null, "", u.toString());
    } catch { /* ohne Adresse geht es auch */ }
  };

  const laden = useCallback(async () => {
    setLaedt(true);
    const r = await holeSicher(() => api("/agent/vertrieb/uebersicht"));
    setLaedt(false);
    setRunde((n) => n + 1);
    if (!r.ok) {
      if (r.json?.code === "zusage_erforderlich") { setZusageOffen(true); setFehler(null); return; }
      // 404 heißt hier nicht „kaputt", sondern „diese Rolle sieht den Raum
      // nicht" (nurLeitung antwortet bewusst mit 404 statt 403). Der Satz sagt
      // das, statt den Menschen raten zu lassen.
      if (r.status === 404) { setFehler({ art: "kein", text: "Dieser Raum ist der Vertriebsleitung vorbehalten. Wenn du ihn brauchst, kann Justin dir die Rolle geben." }); return; }
      // E-567: Ein Serverfehler ist kein „kein Zugang“ — und eine offene Akte bleibt offen, wenn die Zahlen schon da sind.
      const text = r.json?.error || "Die Übersicht ließ sich nicht laden.";
      if (ueberRef.current) melden(`Nicht aktualisiert – ${text}`, "fehler"); else setFehler({ art: "fehler", text });
      return;
    }
    setFehler(null);
    setZusageOffen(false);
    setUeber(r.json);
    setStand(new Date());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { void laden(); }, [laden]);

  // Die Akte per Adresse öffnen — dieselbe Sprungmarke wie in allen Räumen.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("person");
    if (p && Number(p) > 0) setOffen(Number(p));
  }, []);
  const oeffnen = (id: number | null, zeile?: Gewaehlt) => {
    setOffen(id);
    setGewaehlt(id ? (zeile ?? null) : null);
    const u = new URL(window.location.href);
    if (id) u.searchParams.set("person", String(id)); else u.searchParams.delete("person");
    window.history.replaceState(null, "", u.toString());
  };
  const akteZu = () => { const id = offen; oeffnen(null); zurZeile(id); };
  const { akteRef, flaecheRef } = useAktePlatz(offen, akteZu);
  useEffect(() => {
    const auf = (e: Event) => {
      const id = Number((e as CustomEvent).detail?.personId);
      if (Number.isFinite(id) && id > 0) oeffnen(id);
    };
    window.addEventListener("fiaon-akte-oeffnen", auf as EventListener);
    return () => window.removeEventListener("fiaon-akte-oeffnen", auf as EventListener);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 04.09.2026 (E-120): Betreuer direkt aus der Liste ändern — mit Grund, der im Verlauf steht.
  // 05.09.2026 — Daniel: „Können wir gesperrte Kunden selber wieder entsperren?" Jetzt hier, neben dem roten „gesperrt".
  // E-567: Beides fragt im Office-Dialog; der Satz des Servers („X ist jetzt bei Y.“) steht danach im Bild.
  const sperreAufheben = (p: any) => { setDialogFehler(null); setEntsperren(p); };
  const sperreBestaetigt = async () => {
    const p = entsperren; if (!p) return;
    setDialogLaeuft(true); setDialogFehler(null);
    const r = await holeSicher(() => api(`/agent/vertrieb/person/${p.personId}/sperre`, { method: "POST", body: JSON.stringify({ sperren: false }) }));
    setDialogLaeuft(false);
    if (!r.ok) { setDialogFehler(r.json?.error || "Nicht entsperrt — der Server hat abgelehnt."); return; }
    setEntsperren(null);
    melden(r.json?.meldung || `${p.name} ist entsperrt.`);
    setGewaehlt((g) => (g && g.personId === p.personId ? { ...g, gesperrt: false } : g));
    setRunde((n) => n + 1);
  };
  const betreuerAendern = (p: any, agentId: number, agentName: string) => { setDialogFehler(null); setGrund(""); setVerschieben({ p, agentId, agentName }); };
  const betreuerBestaetigt = async () => {
    const v = verschieben; if (!v) return;
    if (grund.trim().length < 5) { setDialogFehler("Bitte den Grund in einem Satz (mindestens 5 Zeichen)."); return; }
    setDialogLaeuft(true); setDialogFehler(null);
    const r = await holeSicher(() => api(`/agent/kunden/${v.p.personId}/betreuer`, { method: "POST", body: JSON.stringify({ agentId: v.agentId, grund: grund.trim() }) }));
    setDialogLaeuft(false);
    if (!r.ok) { setDialogFehler(r.json?.error || "Nicht verschoben — der Server hat abgelehnt."); return; }
    setVerschieben(null);
    melden(r.json?.meldung || `${v.p.name} ist jetzt bei ${v.agentName}.`);
    setGewaehlt((g) => (g && g.personId === v.p.personId ? { ...g, agentName: v.agentName } : g));
    setRunde((n) => n + 1);
  };

  // Die Erklärung liegt VOR allem anderen: Ohne sie gibt der Server keine
  // Kundendaten heraus, also gibt es auch nichts zu zeigen.
  if (zusageOffen) {
    return <ZusageTafel basis="/agent/vertrieb/zusage" ton="dunkel" onAngenommen={() => { setZusageOffen(false); void laden(); }} />;
  }

  if (fehler && !ueber) {
    return (
      <div className="r-vertrieb"><Seite>
        <Seitenkopf auge="Leitung" titel={fehler.art === "kein" ? "Kein Zugang zu diesem Raum." : "Die Übersicht ließ sich nicht laden."} unter={fehler.text}
          tun={fehler.art === "fehler" ? <button type="button" className="on-knopf" onClick={() => void laden()} disabled={laedt}>{laedt ? "Lädt …" : "Nochmal laden"}</button> : undefined} />
      </Seite></div>
    );
  }

  const z = ueber?.zahlen ?? {};
  const agenten: any[] = ueber?.agenten ?? [];
  // Wem man Kunden geben kann: das Forderungsmanagement betreut nicht (der Server lehnt es ab) — es steht nicht zur Wahl.
  const betreuerWahl = agenten.filter((a) => String(a.rolle) !== "inkasso");
  const zuListe = (r: "kunden" | "geld", filter: string) => {
    if (r === "kunden") { setKFilter(filter); setKSuche(""); } else { setGFilter(filter); setGSuche(""); }
    setRaum(r);
    oeffnen(null);
    window.requestAnimationFrame(() => document.querySelector<HTMLElement>(".r-vertrieb-reiter")?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };
  const offeneDinge = [z.ohneAgent, z.bezahltOhneBetreuer, z.zusageUeberfaellig, z.zusageHeute, z.bezahltOhneOnboarding, z.gesperrt].filter((n) => Number(n) > 0).length;
  const kopfSatz = !ueber ? "Lädt …" : offeneDinge === 0 ? "Heute ist nichts offen, was eine Entscheidung braucht."
    : `${offeneDinge} ${offeneDinge === 1 ? "Sache braucht" : "Dinge brauchen"} heute eine Entscheidung.`;

  // Die Akte: in Kunden und Geld rechts neben der Liste, sonst über die ganze Breite (mit „‹ Zurück“).
  const akteInhalt = (zurueck: string, extra?: ReactNode) => offen == null ? null : (
    <div className="r-akteplatz-innen" key={offen}>
      <AkteBand zurueck={zurueck} onZu={akteZu} auge={gewaehlt ? `Akte · ${gewaehlt.name}` : "Akte"} extra={extra} />
      {gewaehlt && (
        <div className="r-vertrieb-leiste r-akteplatz-vorspann" aria-label="Leitung">
          <span className="r-vertrieb-leiste-auge">Leitung</span>
          {/* 04.09.2026 (E-120): Florentine: „Im Management sollte ich Kunden selbstständig Mitarbeitern zuweisen können." */}
          <label className="on-feld r-vertrieb-betreuer"><span>Betreuer</span>
            <select className="on-eingabe" value="" aria-label={`Betreuer von ${gewaehlt.name} ändern`}
                    onChange={(e) => { const id = Number(e.target.value); if (id) betreuerAendern(gewaehlt, id, betreuerWahl.find((a) => a.id === id)?.name || ""); }}>
              <option value="">{gewaehlt.agentName || "ohne Betreuer"} — ändern …</option>
              {betreuerWahl.filter((a) => a.name !== gewaehlt.agentName).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </label>
          {gewaehlt.gesperrt && (
            <button type="button" className="on-leise-knopf" onClick={() => void sperreAufheben(gewaehlt)}
              title="Vertriebssperre aufheben — der Kunde ist danach wieder in Listen und Verteilung">Vertriebssperre aufheben</button>
          )}
        </div>
      )}
      <AkteVonAussen key={offen} personId={offen} onZu={akteZu} onGeaendert={() => void laden()} />
    </div>
  );
  const listenRaum = raum === "kunden" || raum === "geld";

  return (
    <div className="r-vertrieb">
      <Seite className="r-vertrieb-seite">
        <Seitenkopf auge="Privatkunden · Leitung" titel="Leitung" unter={kopfSatz}
          tun={<>
            <span className="r-vertrieb-stand" aria-live="polite">{laedt && ueber ? "Lädt …" : stand ? `Stand ${uhrzeit(stand)}` : ""}</span>
            <button type="button" className="on-leise-knopf" onClick={() => void laden()} disabled={laedt} title="Zahlen und Listen neu laden – die offene Akte bleibt">
              <RefreshCw size={14} strokeWidth={1.8} className={laedt ? "r-vertrieb-dreh an" : "r-vertrieb-dreh"} /> Aktualisieren
            </button>
          </>} />

        {/* Die Bereiche — nach dem Arbeitstag geordnet, nicht nach Funktionen. */}
        <nav className="on-reiter r-vertrieb-reiter" role="tablist" aria-label="Bereiche">
          {RAEUME.map((r) => (
            <button key={r.key} type="button" role="tab" aria-selected={raum === r.key} className={raum === r.key ? "an" : undefined}
                    onClick={() => setRaum(r.key)} title={r.satz}>{r.label}</button>
          ))}
        </nav>
        <p className="r-vertrieb-satz">{RAEUME.find((r) => r.key === raum)?.satz}</p>

        {/* Akte aus Lage, Team oder Ordnung: über die ganze Breite — der Bereich darunter bleibt, wie er war (versteckt). */}
        {offen != null && !listenRaum && (
          <Flaeche offen flaecheRef={flaecheRef} akteRef={akteRef} akte={akteInhalt(RAEUME.find((r) => r.key === raum)?.label ?? "Zurück")} />
        )}
        <div hidden={offen != null && !listenRaum}>
          {raum === "lage" && <Lage z={z} geladen={!!ueber} wache={ueber?.bestandswache ?? []} agenten={agenten} aufRaum={setRaum} zuListe={zuListe} />}
          {raum === "team" && <Team agenten={agenten} z={z} aufRaum={setRaum} zuKunden={(id) => { setKAgent(String(id)); setKFilter("alle"); setKSuche(""); setRaum("kunden"); }} />}
          {raum === "ordnung" && <Ordnung wache={ueber?.bestandswache ?? []} onAkte={(id) => oeffnen(id)} zuListe={zuListe} />}
        </div>
        {raum === "kunden" && (
          <AlleKunden onAkte={(p) => oeffnen(p.personId, p)} agenten={agenten} offen={offen} runde={runde}
            filter={kFilter} setFilter={setKFilter} agent={kAgent} setAgent={setKAgent} q={kSuche} setQ={setKSuche}
            flaecheRef={flaecheRef} akteRef={akteRef} akte={akteInhalt("Kunden")} />
        )}
        {raum === "geld" && (
          <Geld onAkte={(p) => oeffnen(p.personId, p)} offen={offen} runde={runde} filter={gFilter} setFilter={setGFilter} suche={gSuche} setSuche={setGSuche}
            flaecheRef={flaecheRef} akteRef={akteRef} akte={akteInhalt("Geld")} />
        )}
      </Seite>

      <Dialog offen={!!verschieben} zu={() => { if (!dialogLaeuft) setVerschieben(null); }}
        titel={verschieben ? `${verschieben.p.name} zu ${verschieben.agentName} verschieben?` : "Betreuer ändern"}
        unter="Der Grund steht im Verlauf des Kunden – der Kollege liest ihn."
        fuss={<>
          <button type="button" className="on-leise-knopf" disabled={dialogLaeuft} onClick={() => setVerschieben(null)}>Abbrechen</button>
          <button type="button" className="on-knopf" disabled={dialogLaeuft} onClick={() => void betreuerBestaetigt()}>{dialogLaeuft ? "Verschiebt …" : "Verschieben"}</button>
        </>}>
        <label className="on-feld"><span>Warum? (ein Satz)</span>
          <textarea className="on-eingabe" value={grund} onChange={(e) => { setGrund(e.target.value); setDialogFehler(null); }} aria-invalid={!!dialogFehler || undefined}
            placeholder="z. B. Urlaubsvertretung bis Freitag" />
        </label>
        {dialogFehler && <p className="on-fehlertext r-vertrieb-dialog-fehler" role="alert">{dialogFehler}</p>}
      </Dialog>
      <Dialog offen={!!entsperren} zu={() => { if (!dialogLaeuft) setEntsperren(null); }}
        titel={entsperren ? `${entsperren.name} entsperren?` : "Entsperren?"}
        unter="Der Kunde erscheint danach wieder in den Anruflisten und in der Verteilung."
        fuss={<>
          <button type="button" className="on-leise-knopf" disabled={dialogLaeuft} onClick={() => setEntsperren(null)}>Abbrechen</button>
          <button type="button" className="on-knopf" disabled={dialogLaeuft} onClick={() => void sperreBestaetigt()}>{dialogLaeuft ? "Entsperrt …" : "Ja, entsperren"}</button>
        </>}>
        <p className="on-hinweis"><i className="on-punkt-farbe still" aria-hidden="true" />Gemeint ist die Vertriebssperre. Die Kontosperre (Anmeldung des Kunden) steht in der Akte unter „Mehr“.</p>
        {dialogFehler && <p className="on-fehlertext r-vertrieb-dialog-fehler" role="alert">{dialogFehler}</p>}
      </Dialog>

      <Rundgang raum="vertrieb" titel={RUNDGAENGE.vertrieb?.titel ?? "Leitung"}
                schritte={RUNDGAENGE.vertrieb?.schritte ?? []} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE AKTE — dieselbe wie überall
//
// Sie erwartet einen ganzen Kunden, nicht nur eine Kennung. Hier wird er
// nachgeladen; das ist derselbe Weg, den auch der Bestand-Raum geht.
// E-567: als Fläche (alsSeite) statt als Lade — und mit „Nochmal laden“, wenn sie nicht aufgeht.
// ═══════════════════════════════════════════════════════════════════════════
function AkteVonAussen({ personId, onZu, onGeaendert }: {
  personId: number; onZu: () => void; onGeaendert: () => void;
}) {
  const [k, setK] = useState<Kunde | null>(null);
  const [fehler, setFehler] = useState<{ titel: string; text: string } | null>(null);
  const [runde, setRunde] = useState(0);
  useEffect(() => {
    let an = true;
    setFehler(null);
    holeSicher(() => api(`/agent/crm/kunden/${personId}`)).then((r) => {
      if (!an) return;
      if (r.ok && r.json?.kunde) { setK(r.json.kunde); setFehler(null); }
      else setFehler(akteFehlerAus(r));
    });
    return () => { an = false; };
  }, [personId, runde]);

  if (fehler || !k) {
    return <AkteFehlt laedt={!fehler} titel={fehler?.titel} text={fehler?.text} onZu={onZu} nochmal={fehler ? () => setRunde((n) => n + 1) : undefined} />;
  }
  return (
    <AkteHuelle>
      <Akte k={k} alsSeite onZu={onZu} onWeg={onZu}
            onNeu={(neu: Kunde) => setK(neu)}
            onErledigt={() => { onGeaendert(); }}
            onZaehler={onGeaendert} />
    </AkteHuelle>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 1 · LAGE — was heute eine Entscheidung braucht
//
// Bewusst KEINE Kachelwand mit allen Zahlen, die es gibt: Nur das, wozu die
// Leitung etwas tun MUSS. E-567: Jede Kachel öffnet DIREKT die passende Liste (VORHER nur den Bereich, ohne Filter).
// ═══════════════════════════════════════════════════════════════════════════
function Lage({ z, geladen, wache, agenten, aufRaum, zuListe }: {
  z: any; geladen: boolean; wache: any[]; agenten: any[]; aufRaum: (r: Raum) => void; zuListe: (r: "kunden" | "geld", filter: string) => void;
}) {
  const schwer = wache.filter((b) => Number(b.gewicht) >= 2);
  const punkte = [
    { n: z.ohneAgent ?? 0, was: "Ohne Betreuer", warum: "Sie stehen in keiner Arbeitsliste — niemand ruft sie an.", raum: "kunden" as const, filter: "ohne_agent", ton: "rot" },
    { n: z.bezahltOhneBetreuer ?? 0, was: "Zahlend ohne Betreuer", warum: "Sie zahlen und haben keinen Ansprechpartner.", raum: "kunden" as const, filter: "wache_ohne_betreuer", ton: "rot" },
    { n: z.zusageUeberfaellig ?? 0, was: "Zusage gebrochen", warum: "Zugesagt und verstrichen — hier fehlt Geld.", raum: "geld" as const, filter: "ueberfaellig", ton: "warn" },
    { n: z.zusageHeute ?? 0, was: "Zusage heute", warum: "Heute fällig — heute nachhalten.", raum: "geld" as const, filter: "zusage_heute", ton: "still" },
    { n: z.bezahltOhneOnboarding ?? 0, was: "Bezahlt, ohne Startgespräch", warum: "Bezahlt, aber nie freigeschaltet. Der teuerste Zustand, den wir haben.", raum: "kunden" as const, filter: "wache_ohne_onboarding", ton: "warn" },
    { n: z.gesperrt ?? 0, was: "Gesperrt", warum: "Kein Kontakt möglich — prüfen, ob die Sperre noch stimmt.", raum: "kunden" as const, filter: "gesperrt", ton: "still" },
  ];

  return (
    <div className="r-vertrieb-bereich">
      <section className="on-kennzahlen lt-punkte r-vertrieb-kacheln" aria-label="Was eine Entscheidung braucht">
        {punkte.map((p, i) => (
          <button key={p.was} type="button" className={`on-kennzahl r-vertrieb-kachel${p.n > 0 ? "" : " ruhig"}`} style={{ ["--i" as any]: i }}
                  onClick={() => zuListe(p.raum, p.filter)} aria-label={`${p.was}: ${p.n} – Liste öffnen`}>
            <span>{p.was} {p.n > 0 && <i className={`on-punkt-farbe ${p.ton}`} aria-hidden="true" />}</span>
            <b>{geladen ? <Zahl n={Number(p.n) || 0} /> : "–"}</b>
            <small>{p.n > 0 ? p.warum : "Nichts offen."}</small>
            <em className="r-vertrieb-kachel-fuss">Liste öffnen ›</em>
          </button>
        ))}
      </section>

      <div className="on-raster zwei">
        <Karte titel="Befunde der Bestandswache" hinweis="Die schweren zuerst – täglich neu gemessen."
          rechts={<button type="button" className="on-text-knopf" onClick={() => aufRaum("ordnung")}>alle ansehen ›</button>}>
          {schwer.length === 0 ? <p className="r-vertrieb-leise">{geladen ? "Keine schweren Befunde." : "Lädt …"}</p> : (
            <ul className="r-vertrieb-punkte">{schwer.slice(0, 4).map((b) => <li key={b.art}><i className="on-punkt-farbe warn" aria-hidden="true" />{b.klartext}</li>)}</ul>
          )}
        </Karte>
        <Karte titel="Das Team heute" hinweis="Mandate und Menschen in Arbeit."
          rechts={<button type="button" className="on-text-knopf" onClick={() => aufRaum("team")}>Einzelheiten ›</button>}>
          {!geladen ? <p className="r-vertrieb-leise">Lädt …</p> : agenten.every((a) => !a.gesamt && !a.mandate) ? <p className="r-vertrieb-leise">Noch keine Zahlen.</p> : (
            <ul className="r-vertrieb-team-kurz">
              {agenten.filter((a) => a.gesamt > 0 || a.mandate > 0).slice(0, 8).map((a) => (
                <li key={a.id}><b>{a.name}</b><span>{a.mandate} Mandate · {a.gesamt} in Arbeit</span></li>
              ))}
            </ul>
          )}
        </Karte>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Die Liste links + Akte rechts — für Kunden und Geld gleich gebaut.
// ═══════════════════════════════════════════════════════════════════════════
function PersonenPlatz({ kopf, zeilen, offen, onAkte, flaecheRef, akteRef, akte, leer, fuss, zeileUnter, zeileRechts, label }: {
  kopf: ReactNode; zeilen: any[] | null; offen: number | null; onAkte: (p: any) => void;
  flaecheRef: Ref<HTMLDivElement>; akteRef: Ref<HTMLElement>; akte: ReactNode; leer: ReactNode; fuss?: ReactNode;
  zeileUnter: (p: any) => ReactNode; zeileRechts: (p: any) => ReactNode; label: string;
}) {
  const [zeigen, setZeigen] = useState(100);
  useEffect(() => { setZeigen(100); }, [zeilen]);
  const waehle = (p: any) => { onAkte(p); };
  const tasten = (e: KeyboardEvent<HTMLElement>) => zeilenTasten(e, (el) => {
    const id = Number(el.id.replace("r-akteplatz-z-", "")); const p = (zeilen ?? []).find((x) => x.personId === id); if (p) onAkte(p);
  });
  return (
    <Flaeche offen={offen != null} flaecheRef={flaecheRef} akteRef={akteRef}
      liste={(
        <div className="r-vertrieb-liste" onKeyDown={tasten}>
          {kopf}
          {zeilen && zeilen.length === 0 && <div className="r-akteplatz-liste-leer">{leer}</div>}
          {zeilen && zeilen.length > 0 && (
            <ul className="r-akteplatz-zeilen" aria-label={label}>
              {zeilen.slice(0, zeigen).map((p, i) => (
                <Zeile key={p.personId} id={p.personId} i={i} an={offen === p.personId} punkt={punktVon(p)} onWaehlen={() => waehle(p)}
                  titel={p.name} unter={zeileUnter(p)} meta={<>{p.agentName || <span className="r-vertrieb-rot">ohne Betreuer</span>} · {tageSeit(p.letzterKontakt)}</>}
                  rechts={zeileRechts(p)}
                  tun={p.telefonWaehlbar ? <Hoerer nummer={p.telefonWaehlbar} name={p.name} onClick={() => anrufen(p.telefonWaehlbar, p.personId, p.name)} /> : undefined} />
              ))}
            </ul>
          )}
          {zeilen && zeilen.length > zeigen && (
            <div className="r-akteplatz-mehr"><button type="button" className="on-leise-knopf" onClick={() => setZeigen((n) => n + 100)}>Weitere {Math.min(100, zeilen.length - zeigen)} zeigen</button></div>
          )}
          {fuss}
        </div>
      )}
      akte={akte ?? (
        <AkteLeer titel="Wähle links einen Menschen." text="Seine Akte geht hier auf – dieselbe wie in Pipeline und Bestand. Darüber stehen Betreuer und Vertriebssperre."
          punkte={["Mit ↑ und ↓ blätterst du durch die Liste.", "Der Hörer in der Zeile ruft direkt an.", "Der Punkt: rot gesperrt, gelb Zahlung gemeldet, grün bezahlt, dunkelgrau Rechnung offen, hellgrau Neukunde."]} />
      )} />
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 2 · KUNDEN — alle, ohne Ausnahme
//
// Justin: „Achte darauf, dass man hier wirklich 100 % Zugriff auf ALLE Kunden
// hat." Der Server lässt die Leitung bereits an jeden Menschen — diese Seite macht den Zugriff ERREICHBAR:
// Die Suche steht ganz vorn, und jede Zeile öffnet dieselbe Akte wie überall sonst.
// ═══════════════════════════════════════════════════════════════════════════
const KUNDEN_FILTER: { key: string; label: string; satz: string }[] = [
  { key: "alle", label: "Alle", satz: "Alle in Arbeit (Stufe 1 bis 3). Bezahlte stehen unter „Bezahlt“, Beendete im „Archiv“." },
  { key: "ohne_agent", label: "Ohne Betreuer", satz: "Steht in keiner Arbeitsliste." },
  { key: "tier1", label: "Zahlung gemeldet", satz: "Sagt, er habe gezahlt." },
  { key: "tier2", label: "Rechnung offen", satz: "Antrag fertig, Geld fehlt." },
  { key: "tier3", label: "Neukunde", satz: "Noch kein Antrag." },
  { key: "bezahlt", label: "Bezahlt", satz: "Geld ist da." },
  { key: "ueberfaellig", label: "Zusage gebrochen", satz: "Datum verstrichen." },
  { key: "gesperrt", label: "Gesperrt", satz: "Kein Kontakt möglich." },
  { key: "archiv", label: "Archiv", satz: "Vertrag beendet, storniert oder Konto gesperrt — die Akte bleibt." },
  // E-567: die zwei Listen der Bestandswache — dieselbe Abfrage wie im Chefbüro (GET /agent/vertrieb/bestandswache).
  { key: "wache_ohne_betreuer", label: "Zahlend ohne Betreuer", satz: "Bezahlt, aber niemand ist zuständig." },
  { key: "wache_ohne_onboarding", label: "Bezahlt, ohne Startgespräch", satz: "Bezahlt, aber nie freigeschaltet." },
];

function AlleKunden({ onAkte, agenten, offen, runde, filter, setFilter, agent, setAgent, q, setQ, flaecheRef, akteRef, akte }: {
  onAkte: (p: any) => void; agenten: any[]; offen: number | null; runde: number;
  filter: string; setFilter: (f: string) => void; agent: string; setAgent: (a: string) => void; q: string; setQ: (q: string) => void;
  flaecheRef: Ref<HTMLDivElement>; akteRef: Ref<HTMLElement>; akte: ReactNode;
}) {
  const [liste, setListe] = useState<any[] | null>(null);
  const [laedt, setLaedt] = useState(true);
  const [anzahl, setAnzahl] = useState(0);
  const [fehler, setFehler] = useState<string | null>(null);
  const nr = useRef(0);
  const wache = filter.startsWith("wache_");

  const holen = useCallback(async () => {
    const meine = ++nr.current;
    setLaedt(true);
    let r: any;
    if (wache) r = await holeSicher(() => api(`/agent/vertrieb/bestandswache?art=${filter.slice(6)}`));
    else {
      const p = new URLSearchParams({ filter, limit: "400" });
      if (agent) p.set("agent", agent);
      if (q.trim()) p.set("q", q.trim());
      r = await holeSicher(() => api(`/agent/vertrieb/personen?${p}`));
    }
    if (meine !== nr.current) return; // eine ältere Antwort überschreibt keine neue
    setLaedt(false);
    if (!r.ok) { setFehler(r.json?.error || "Die Liste ließ sich nicht laden."); return; }
    setFehler(null);
    if (wache) {
      const s = q.trim().toLowerCase();
      const zeilen = ((r.json.zeilen ?? []) as any[]).map((z) => ({
        personId: z.personId, name: z.name, ref: z.ref, telefonWaehlbar: null, agentName: z.zustaendig, letzterKontakt: null,
        wacheSatz: [z.tage != null ? `bezahlt vor ${z.tage} ${z.tage === 1 ? "Tag" : "Tagen"}` : "", z.terminAm ? `Startgespräch ${dtag(z.terminAm)}` : "", z.eingeladenAm ? `eingeladen ${dtag(z.eingeladenAm)}` : ""].filter(Boolean).join(" · "),
      })).filter((z) => !s || `${z.name} ${z.ref ?? ""}`.toLowerCase().includes(s));
      setListe(zeilen); setAnzahl(zeilen.length);
    } else { setListe(r.json.personen || []); setAnzahl(r.json.anzahl ?? 0); }
  }, [filter, agent, q, wache]);

  // Die Suche wartet einen Moment — sonst fragt jede Taste den Server.
  useEffect(() => { const t = setTimeout(() => { void holen(); }, q ? 320 : 0); return () => clearTimeout(t); }, [holen, q, runde]);

  const jetzige = KUNDEN_FILTER.find((f) => f.key === filter);
  return (
    <PersonenPlatz offen={offen} onAkte={onAkte} flaecheRef={flaecheRef} akteRef={akteRef} akte={akte} zeilen={liste} label="Kunden"
      kopf={<>
        <label className="on-suchfeld r-akteplatz-suchfeld lt-such-feld">
          <Search size={16} strokeWidth={1.8} aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)}
                 placeholder="Name, E-Mail, Telefon, Vorgang, Verwendungszweck" aria-label="Kunden suchen" />
          {q && <button type="button" className="r-akteplatz-suche-weg" onClick={() => setQ("")} aria-label="Suche leeren" title="Suche leeren"><X size={15} /></button>}
        </label>
        <label className="on-feld r-vertrieb-wahl"><span>Betreuer</span>
          <select className="on-eingabe" value={agent} onChange={(e) => setAgent(e.target.value)} aria-label="Betreuer" disabled={wache}>
            <option value="">Alle Betreuer</option>
            <option value="0">Ohne Betreuer</option>
            {agenten.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <div className="r-vertrieb-chips" role="group" aria-label="Filter">
          {KUNDEN_FILTER.map((f) => (
            <button key={f.key} type="button" className="on-chip" aria-pressed={filter === f.key}
                    onClick={() => setFilter(f.key)} title={f.satz}>{f.label}</button>
          ))}
        </div>
        <p className="r-vertrieb-zaehler">
          <b>{laedt ? "Lädt …" : `${anzahl >= 400 ? "400+" : anzahl} ${anzahl === 1 ? "Mensch" : "Menschen"}`}</b>
          <span>{jetzige?.satz}{anzahl >= 400 ? " · mehr als 400 — bitte enger suchen" : ""}</span>
        </p>
        {fehler && <p className="on-fehlertext r-vertrieb-listen-fehler" role="alert">{fehler} <button type="button" className="on-text-knopf" onClick={() => void holen()}>Nochmal laden</button></p>}
      </>}
      leer={fehler ? "Die Liste ist gerade nicht da." : q ? `Nichts gefunden zu „${q}“. Die Suche findet Wortteile – probier weniger Wörter oder nur den Nachnamen.` : "In diesem Filter steht niemand."}
      zeileUnter={(p) => wache ? (p.wacheSatz || p.ref || "") : <>{p.produkt || "kein Paket"}{p.betrag ? ` · ${eur(p.betrag)}` : ""}{p.ref ? ` · ${p.ref}` : ""}</>}
      zeileRechts={(p) => p.gesperrt ? <span className="r-vertrieb-marke">gesperrt</span>
        : p.zusagedatum ? <span className="r-vertrieb-marke">zahlt {dtag(p.zusagedatum)}</span>
        : !wache && p.tier === 1 ? <span className="r-vertrieb-marke">Zahlung gemeldet</span>
        : !wache && p.tier === 2 ? <span className="r-vertrieb-marke">Rechnung offen</span>
        : !wache && p.tier === 3 ? <span className="r-vertrieb-marke">Neukunde</span>
        : !wache && p.tier === 0 ? <span className="r-vertrieb-marke">bezahlt</span> : null} />
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 3 · TEAM — wer trägt wie viel
//
// Die Zahlen stammen aus derselben Quelle wie die Ansicht der Mitarbeiter
// selbst (`mandat_seit` für die Mandate, `priority_tier` für die Arbeit).
// ═══════════════════════════════════════════════════════════════════════════
const ROLLEN_TEXT: Record<string, string> = {
  vertriebsleiter: "Leitung",
  agent: "Bonitätsmanager",
  onboarding: "Onboarding",
  inkasso: "Forderungen & Zahlungen",
  admin: "Verwaltung",
};

// „Zuletzt online 10:42 · offline seit 1 Std 23 Min" (P14): aus dem letzten
// Präsenz-Heartbeat gerechnet — dieselbe Quelle wie der Flur.
function offlineSeit(zuletzt: string | null): string {
  if (!zuletzt) return "noch nie online";
  const min = Math.max(0, Math.round((Date.now() - new Date(zuletzt).getTime()) / 60000));
  const uhr = new Date(zuletzt).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  if (min < 60) return `zuletzt ${uhr} · offline seit ${min} Min`;
  const tage = Math.floor(min / 1440);
  if (tage >= 1) return `zuletzt ${new Date(zuletzt).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })} ${uhr}`;
  return `zuletzt ${uhr} · offline seit ${Math.floor(min / 60)} Std ${min % 60} Min`;
}

function Team({ agenten, z, aufRaum, zuKunden }: { agenten: any[]; z: any; aufRaum: (r: Raum) => void; zuKunden: (agentId: number) => void }) {
  const sortiert = [...agenten].sort((a, b) => (b.mandate + b.gesamt) - (a.mandate + a.gesamt));
  const gesamtMandate = agenten.reduce((s, a) => s + (a.mandate || 0), 0);
  const gesamtArbeit = agenten.reduce((s, a) => s + (a.gesamt || 0), 0);

  return (
    <div className="r-vertrieb-bereich">
      <section className="on-kennzahlen r-vertrieb-kacheln drei">
        <div className="on-kennzahl r-vertrieb-kachel" style={{ ["--i" as any]: 0 }}>
          <span>Mandate im Team</span><b><Zahl n={gesamtMandate} /></b>
          <small>Menschen, die zahlen und betreut werden.</small>
        </div>
        <div className="on-kennzahl r-vertrieb-kachel" style={{ ["--i" as any]: 1 }}>
          <span>In Arbeit</span><b><Zahl n={gesamtArbeit} /></b>
          <small>Stufe 1 bis 3 — noch kein Abschluss.</small>
        </div>
        <button type="button" className="on-kennzahl r-vertrieb-kachel" style={{ ["--i" as any]: 2 }} onClick={() => aufRaum("kunden")}>
          <span>Ohne Betreuer {(z.ohneAgent ?? 0) > 0 && <i className="on-punkt-farbe rot" aria-hidden="true" />}</span><b><Zahl n={Number(z.ohneAgent ?? 0)} /></b>
          <small>Niemand ist zuständig — hier verteilst du.</small>
          <em className="r-vertrieb-kachel-fuss">Zu den Kunden ›</em>
        </button>
      </section>

      <Karte titel="Jeder Einzelne" hinweis="Nach Last sortiert. „Kunden ansehen“ zeigt seine Kundenliste.">
        {sortiert.length === 0 ? <p className="r-vertrieb-leise">Keine aktiven Mitarbeiter.</p> : (
          <ul className="r-vertrieb-team">
            {sortiert.map((a) => (
              <li key={a.id}>
                <span className="r-vertrieb-team-wer">
                  <b><i className={`on-punkt-farbe ${a.online ? "gruen" : "still"}`} aria-hidden="true" />{a.name}</b>
                  <small>
                    {ROLLEN_TEXT[String(a.rolle)] ?? a.rolle}
                    {" · "}
                    {a.online ? (a.praesenz === "telefon" ? "online · am Telefon" : "online") : offlineSeit(a.zuletztOnline)}
                  </small>
                </span>
                <span className="r-vertrieb-team-zahl"><b>{a.mandate}</b><small>Mandate</small></span>
                <span className="r-vertrieb-team-zahl"><b>{a.gesamt}</b><small>{a.tier1} gemeldet · {a.tier2} offen · {a.tier3} neu</small></span>
                <Link href={`/agent/vertrieb?bereich=kunden&agent=${a.id}`} className="on-leise-knopf klein"
                      onClick={(e) => { e.preventDefault(); zuKunden(a.id); }}
                      title="Die Kundenliste dieses Mitarbeiters">Kunden ansehen ›</Link>
              </li>
            ))}
          </ul>
        )}
      </Karte>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 4 · GELD — Zahlungen, Zusagen, offene Rechnungen
// ═══════════════════════════════════════════════════════════════════════════
function Geld({ onAkte, offen, runde, filter, setFilter, suche, setSuche, flaecheRef, akteRef, akte }: {
  onAkte: (p: any) => void; offen: number | null; runde: number; filter: string; setFilter: (f: string) => void;
  suche: string; setSuche: (s: string) => void; flaecheRef: Ref<HTMLDivElement>; akteRef: Ref<HTMLElement>; akte: ReactNode;
}) {
  const [liste, setListe] = useState<any[] | null>(null);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState<string | null>(null);
  const [nochmal, setNochmal] = useState(0);
  // ── SUCHE (27.08.2026, Team-Punkt 3) ────────────────────────────────────
  // Gesucht wird über Name, Referenz und Betreuer, in der
  // bereits geladenen Liste — ohne neuen Serverruf, Treffer beim Tippen.
  useEffect(() => {
    let an = true;
    setLaedt(true);
    holeSicher(() => api(`/agent/vertrieb/personen?filter=${filter}&limit=300`)).then((r) => {
      if (!an) return;
      setLaedt(false);
      if (r.ok) { setListe(r.json.personen || []); setFehler(null); }
      else setFehler(r.json?.error || "Die Liste ließ sich nicht laden.");
    });
    return () => { an = false; };
  }, [filter, runde, nochmal]);

  const sichtbar = (liste ?? []).filter((p) => {
    if (!suche.trim()) return true;
    const q = suche.trim().toLowerCase();
    return [p.name, p.ref, p.agentName, p.produkt].some((f) => String(f || "").toLowerCase().includes(q));
  });
  const summe = sichtbar.reduce((s, p) => s + (p.betrag ?? 0), 0);

  return (
    <PersonenPlatz offen={offen} onAkte={onAkte} flaecheRef={flaecheRef} akteRef={akteRef} akte={akte} zeilen={liste ? sichtbar : null} label="Geld"
      kopf={<>
        <label className="on-suchfeld r-akteplatz-suchfeld">
          <Search size={16} strokeWidth={1.8} aria-hidden="true" />
          <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)}
                 placeholder="Name, Referenz, Betreuer" aria-label="In der Geld-Liste suchen" />
          {suche && <button type="button" className="r-akteplatz-suche-weg" onClick={() => setSuche("")} aria-label="Suche leeren" title="Suche leeren"><X size={15} /></button>}
        </label>
        <div className="r-vertrieb-chips" role="group" aria-label="Filter">
          {[["ueberfaellig", "Zusage gebrochen"], ["zusage_heute", "Zusage heute"], ["tier1", "Zahlung gemeldet"], ["tier2", "Rechnung offen"]].map(([k, t]) => (
            <button key={k} type="button" className="on-chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{t}</button>
          ))}
        </div>
        <p className="r-vertrieb-zaehler">
          <b>{laedt ? "Lädt …" : `${sichtbar.length} ${sichtbar.length === 1 ? "Fall" : "Fälle"}${suche.trim() && sichtbar.length !== (liste?.length ?? 0) ? ` (von ${liste?.length ?? 0})` : ""}`}</b>
          {summe > 0 && <span>zusammen {eur(summe)} offen</span>}
        </p>
        {fehler && <p className="on-fehlertext r-vertrieb-listen-fehler" role="alert">{fehler} <button type="button" className="on-text-knopf" onClick={() => setNochmal((n) => n + 1)}>Nochmal laden</button></p>}
      </>}
      leer={fehler ? "Die Liste ist gerade nicht da." : suche.trim() ? "Kein Treffer für diese Suche in diesem Filter." : "Hier ist nichts offen."}
      zeileUnter={(p) => <>{p.produkt || "kein Paket"}{p.ref ? ` · ${p.ref}` : ""}</>}
      zeileRechts={(p) => <>{p.betrag ? eur(p.betrag) : "ohne Betrag"}{p.zusagedatum && <small>zugesagt {dtag(p.zusagedatum)}</small>}</>}
      fuss={<p className="r-vertrieb-fuss">Alles zu Zahlungen und Raten steht in der Akte im Reiter „Geld“ – dort, wo auch der Beleg liegt. Diese Liste zeigt nur, wo Geld fehlt; ein zweiter Ort für dasselbe würde mit der Zeit auseinanderlaufen.</p>} />
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 5 · ORDNUNG — was die Kartei verschmutzt
//
// Dubletten und Befunde der Bestandswache. Bewusst ein eigener Bereich: Das ist Arbeit, die niemand jeden Tag tut,
// die aber liegen bleibt, wenn sie zwischen den Kunden versteckt ist.
// ═══════════════════════════════════════════════════════════════════════════
function Ordnung({ wache, onAkte, zuListe }: {
  wache: any[]; onAkte: (id: number) => void; zuListe: (r: "kunden" | "geld", filter: string) => void;
}) {
  const melden = useMeldung();
  const [dubletten, setDubletten] = useState<any[] | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  const dublettenHolen = async () => {
    setLaedt(true); setFehler(null);
    const r = await holeSicher(() => api("/agent/vertrieb/dubletten?limit=50"));
    setLaedt(false);
    // E-IT-E (08.10.2026): Der Server liefert „kandidaten" mit links/rechts —
    // hier wurde „paare"/„dubletten" gelesen, die Liste meldete deshalb IMMER
    // „Keine Paare gefunden" (am 07.10.2026 lagen 4 offene Paare vor).
    if (r.ok) {
      setDubletten(((r.json.kandidaten ?? []) as any[]).map((k) => ({
        a: { personId: k.links?.id, name: k.links?.name, email: k.links?.email || k.links?.telefon || "" },
        b: { personId: k.rechts?.id, name: k.rechts?.name, email: k.rechts?.email || k.rechts?.telefon || "" },
        grund: k.stufeText,
        betreuer: `${k.links?.betreuerAnzeige ?? "—"} / ${k.rechts?.betreuerAnzeige ?? "—"}`,
        streit: k.betreuerStreit === true,
      })));
    }
    else { const t = r.json?.error || "Nicht geladen."; setFehler(t); melden(`Dubletten nicht geladen – ${t}`, "fehler"); }
  };
  const mitListe: Record<string, string> = { bezahlt_ohne_betreuer: "wache_ohne_betreuer", bezahlt_ohne_onboarding: "wache_ohne_onboarding" };

  return (
    <div className="r-vertrieb-bereich">
      <Karte titel="Befunde der Bestandswache" hinweis="Täglich neu gemessen. Wo es eine Liste gibt, führt der Befund direkt hin.">
        {wache.length === 0 ? <p className="r-vertrieb-leise">Keine Befunde. Die Kartei ist sauber.</p> : (
          <ul className="r-vertrieb-befunde">
            {[...wache].sort((a, b) => Number(b.gewicht) - Number(a.gewicht)).map((b) => (
              <li key={b.art}>
                <b>{b.anzahl}</b>
                <span><i className={`on-punkt-farbe ${Number(b.gewicht) >= 2 ? "warn" : "still"}`} aria-hidden="true" />{b.klartext}</span>
                {mitListe[b.art] && <button type="button" className="on-text-knopf" onClick={() => zuListe("kunden", mitListe[b.art])}>Wer? ›</button>}
              </li>
            ))}
          </ul>
        )}
      </Karte>

      <Karte titel="Doppelte Menschen" hinweis="Ein Mensch, der zweimal in der Kartei steht, bekommt zwei Rechnungen und zwei Anrufe."
        rechts={<button type="button" className="on-knopf" onClick={() => void dublettenHolen()} disabled={laedt}>
          {laedt ? "Sucht …" : dubletten ? "Erneut suchen" : "Jetzt suchen"}
        </button>}>
        {fehler && <p className="on-fehlertext" role="alert">{fehler}</p>}
        {dubletten === null && !fehler && (
          <p className="r-vertrieb-leise">
            Die Suche vergleicht Namen, Adressen und Rufnummern — sie läuft nicht von selbst, weil
            sie die Datenbank spürbar beansprucht.
          </p>
        )}
        {dubletten?.length === 0 && <p className="r-vertrieb-leise">Keine Paare gefunden.</p>}
        {dubletten && dubletten.length > 0 && (
          <>
            <p className="r-vertrieb-leise">{dubletten.length > 30 ? `Die ersten 30 von ${dubletten.length} Paaren.` : `${dubletten.length} ${dubletten.length === 1 ? "Paar" : "Paare"}.`}</p>
            <ul className="r-vertrieb-dubletten">
              {dubletten.slice(0, 30).map((d: any, i: number) => (
                <li key={i}>
                  <button type="button" className="r-vertrieb-dub-seite" onClick={() => onAkte(d.a?.personId ?? d.aId)}>
                    <small>A</small><b>{d.a?.name ?? d.aName ?? "—"}</b><span>{d.a?.email ?? d.aEmail ?? ""}</span>
                  </button>
                  <span className="r-vertrieb-dub-mitte"><em>{d.grund || d.treffer || "ähnlich"}</em>
                    {d.betreuer && <small>{d.streit ? "Zwei aktive Betreuer: " : "Betreuung: "}{d.betreuer}</small>}</span>
                  <button type="button" className="r-vertrieb-dub-seite" onClick={() => onAkte(d.b?.personId ?? d.bId)}>
                    <small>B</small><b>{d.b?.name ?? d.bName ?? "—"}</b><span>{d.b?.email ?? d.bEmail ?? ""}</span>
                  </button>
                  <button type="button" className="on-leise-knopf klein" onClick={() => onAkte(d.a?.personId ?? d.aId)}>ansehen</button>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="r-vertrieb-fuss">
          Zusammenführen ist <b>nicht</b> umkehrbar: Der zweite Mensch verschwindet, und seine
          Anträge, Zahlungen und Gespräche hängen danach am ersten. Deshalb steht der Knopf dafür
          in der Akte und nicht in dieser Liste — dort siehst du beide Seiten vollständig, bevor du
          entscheidest.
        </p>
      </Karte>
    </div>
  );
}
