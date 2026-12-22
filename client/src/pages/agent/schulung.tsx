// ═══════════════════════════════════════════════════════════════════════════
// SCHULUNG — DIE LEITUNGS-FASSUNG (/agent/schulung)
//
// ── WOFÜR ──────────────────────────────────────────────────────────────────
// Die Schulungs- und Vertriebsleitung schult die Mitarbeiter selbst. Dafür
// braucht sie an EINER Stelle: die drei Academy-Reisen, den Funktionskatalog
// (ohne die Verwaltungs-Themen), die Kernbotschaft und den Stand ihres Teams.
//
// ── WARUM NICHT EINFACH /admin/funktionen FREIGEBEN ───────────────────────
// Weil dort Dinge stehen, die die Leitung nicht entscheidet: Auszahlungen
// ablehnen, Provisionen nachbuchen, Boni vergeben. Eine Seite, auf der man
// Knöpfe sieht, die man nicht drücken darf, erzeugt Rückfragen statt Klarheit.
//
// Der Katalog wird IMPORTIERT und gefiltert (`katalogFuerLeitung`), nicht
// kopiert: Eine zweite Fassung würde beim nächsten neuen Eintrag
// auseinanderlaufen — und dann schult die Leitung eine Funktion, die es nicht
// mehr gibt.
//
// ── DER ZUGANG ─────────────────────────────────────────────────────────────
// Die Seite prüft die Rolle über `/agent/academy` (das Feld `istLeitung`, das
// der Server liefert). Kein eigener Rollen-Vergleich hier: Eine zweite Fassung
// derselben Regel geht auseinander.
//
// ── E-567 (09.12.2026): REITER „SCHULUNG“ DER ACADEMY IM NEUEN OFFICE-STIL ──
// C: Kacheln (wartet auf Freigabe · freigegeben · Team in der Academy). B: links die Personen in der Schulung,
// rechts ihre Akte mit „Freigeben“ → Rückfrage als Office-Dialog (kein window.confirm) → Meldung im Bild und der neue
// Stand in der Akte. Darunter Karten: Kernbotschaft (helle Fassung), Team-Stand, die alten Reisen, Funktionskatalog.
// Während des Ladens steht ein Platzhalter (vorher sah jeder kurz die Leitungs-Ansicht).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ChevronLeft, Lock } from "lucide-react";
import { AgentShell } from "./shared";
import { Link } from "wouter";
import { katalogFuerLeitung, anzahlNurVerwaltung } from "@/pages/admin-funktionen";
import { KernbotschaftKarte } from "@/components/KernbotschaftKarte";
import { useNeueSeite, useMeldung, Seite, Karte, Leer, Dialog, Zahl, istHandy } from "./office-neu/bausteine";
import { AcademyKopf, ZurueckPille, Skelett, LadeFehler, Haken, obenInsBild, zurZeile, leitungMerken } from "./academy/raum";

const tag = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("de-DE") : "");
const initialen = (name: string) => String(name || "?").split(/\s+/).map((t) => t[0]).join("").slice(0, 2).toUpperCase();
const pruefText = (m: any) => m.pruefungBestanden
  ? `Prüfung bestanden${m.zertifikatAm ? ` (${tag(m.zertifikatAm)})` : ""}`
  : m.pruefungsVersuche ? `Prüfung: ${m.pruefungsVersuche} Versuch(e), noch nicht bestanden` : "Prüfung noch nicht begonnen";

/** Die Office-Übersicht der Ausbildung in die Form der Team-Karte bringen (Satz je Mensch, „angefangen“, Hinweis). */
function teamStandAusUebersicht(j: any): { mitarbeiter: any[]; hinweis: string } | null {
  if (!Array.isArray(j?.mitarbeiter)) return null;
  const mitarbeiter = j.mitarbeiter.map((m: any) => {
    const angefangen = !!m.angefangen || Number(m.prozent) > 0 || Number(m.kapitelBestanden) > 0;
    const gesamt = Number(m.kapitelGesamt) || 10;
    return {
      ...m,
      angefangen,
      kurz: m.zertifikat
        ? `Ausbildung: ${gesamt}/${gesamt} Kapitel · Prüfung bestanden`
        : `Ausbildung: ${Number(m.kapitelBestanden) || 0}/${gesamt} Kapitel · ${Number(m.prozent) || 0} %`,
    };
  });
  const dabei = mitarbeiter.filter((m: any) => m.angefangen).length;
  return { mitarbeiter, hinweis: `${dabei} von ${mitarbeiter.length} haben die Ausbildung geöffnet.` };
}

export default function AgentSchulungPage() {
  return <AgentShell><SchulungInnen /></AgentShell>;
}

function SchulungInnen() {
  useNeueSeite("Academy");
  const melden = useMeldung();
  const [academy, setAcademy] = useState<any>(null);
  const [academyFehler, setAcademyFehler] = useState(false);
  const [stand, setStand] = useState<any>(null);
  const [standGeladen, setStandGeladen] = useState(false);
  const [laedt, setLaedt] = useState(true);
  // 07.09.2026 (E-161): Schulung mit Freigabe — wer wartet, wer ist durch.
  const [freigaben, setFreigaben] = useState<any[] | null>(null);
  const [freigabenFehler, setFreigabenFehler] = useState<string | null>(null);
  const [freigabenLaedt, setFreigabenLaedt] = useState(false);
  const [frage, setFrage] = useState<{ id: number; name: string } | null>(null);
  const [laeuft, setLaeuft] = useState<number | null>(null);
  const [ergebnis, setErgebnis] = useState<{ id: number; text: string; gut: boolean } | null>(null);
  const [wahl, setWahl] = useState<number | null>(null);
  const [mobilAkte, setMobilAkte] = useState(false);
  const akteRef = useRef<HTMLDivElement>(null);
  const freigebenKnopf = useRef<HTMLButtonElement>(null);
  const gutRef = useRef<HTMLParagraphElement>(null);
  // Hat es geklappt, ist „Freigeben“ weg — der Fokus geht auf die Erfolgszeile statt ins Nichts.
  useEffect(() => { if (ergebnis?.gut && laeuft === null) gutRef.current?.focus({ preventScroll: true }); }, [ergebnis, laeuft]);
  // Ging die Freigabe nicht durch, steht der Grund in der Akte — und der Fokus liegt wieder auf „Freigeben“.
  useEffect(() => { if (ergebnis && !ergebnis.gut && laeuft === null) freigebenKnopf.current?.focus({ preventScroll: true }); }, [ergebnis, laeuft]);

  // freigabenLaedt: „Nochmal laden“ zeigt „Lädt …“, solange die Liste kommt — ein Klick sieht nie aus, als täte er nichts.
  const freigabenLaden = () => { setFreigabenLaedt(true); return fetch("/api/fiaon/agent/schulung/team", { credentials: "include" })
    .then((r) => r.json())
    .then((j) => { setFreigaben(j?.ok ? j.team : null); setFreigabenFehler(j?.ok ? null : String(j?.error || "Die Liste ließ sich nicht laden.")); })
    .catch(() => { setFreigaben(null); setFreigabenFehler("Keine Verbindung zum Server."); })
    .finally(() => setFreigabenLaedt(false)); };
  /** Freigeben — erst nach der Rückfrage im Dialog. Genau EIN Aufruf; der Knopf ist währenddessen gesperrt. */
  const freigeben = async (id: number, name: string) => {
    setFrage(null); setWahl(id); setLaeuft(id); setErgebnis(null);
    try {
      const r = await fetch(`/api/fiaon/agent/schulung/${id}/freigeben`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notiz: "Freigabe nach Schulung" }) });
      const j = await r.json().catch(() => null);
      const text = j?.ok ? String(j.meldung) : String(j?.error || "Freigabe nicht möglich.");
      setErgebnis({ id, text, gut: !!j?.ok });
      melden(text, j?.ok ? "gut" : "fehler");
      await freigabenLaden();
    } catch {
      const text = `Keine Verbindung zum Server – ${name} ist noch nicht freigegeben. Bitte noch einmal.`;
      setErgebnis({ id, text, gut: false });
      melden(text, "fehler");
    }
    setLaeuft(null);
  };
  const academyLaden = () => {
    setLaedt(true); setAcademyFehler(false);
    return fetch("/api/fiaon/agent/academy", { credentials: "include" })
      .then((r) => r.json())
      .then((j) => { setAcademy(j?.ok ? j : null); setAcademyFehler(!j?.ok); if (j?.ok) leitungMerken(!!j.istLeitung); setLaedt(false); })
      .catch(() => { setAcademyFehler(true); setLaedt(false); });
  };

  useEffect(() => {
    document.title = "Schulung — FIAON Team";
    void academyLaden();
    // Der Team-Stand aus der Office-Quelle (22.12.2026). VORHER /admin/academy/stand — die Verwaltungs-Route
    // antwortet mit Office-Anmeldung 403, die Kachel zeigte „–“. Und sie zählte die alten Reisen; das Team lernt
    // heute in den 10 Kapiteln der Ausbildung. /agent/academy/uebersicht liefert genau das (dieselben aktiven
    // Mitarbeiter ohne Testkonten), für Vertriebsleitung und Admin — dieselben Rechte wie vorher.
    void fetch("/api/fiaon/agent/academy/uebersicht", { credentials: "include" })
      .then((r) => r.json())
      .then((j) => setStand(j?.ok ? teamStandAusUebersicht(j) : null))
      .catch(() => {})
      .finally(() => setStandGeladen(true));
    void freigabenLaden();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const katalog = katalogFuerLeitung();

  // ── NUR FÜR DIE LEITUNG ────────────────────────────────────────────────
  // Der Server hat entschieden; hier wird nur angezeigt oder nicht.
  if (!laedt && academy && !academy.istLeitung) {
    return (
      <Seite className="r-academy r-academy-schulung">
        {/* Ohne Reiter: Der Reiter „Schulung“ gibt es nur für die Leitung — eine Leiste ohne gewählten Reiter wäre verwirrend.
            Der Weg zurück ist der Knopf „Zur Academy“ und die Pille oben. */}
        <AcademyKopf aktiv="schulung" leitung={false} ohneReiter zurueck={<ZurueckPille href="/agent/academy" text="Academy" />} auge="Academy · Schulung" titel="Schulung" unter="Hier schult die Leitung neue Kollegen ein und gibt sie frei." />
        <section className="on-karte r-academy-gesperrt">
          <div className="on-leer">
            <span className="on-leer-zeichen" aria-hidden="true"><Lock size={18} strokeWidth={1.75} /></span>
            <b>Diese Seite ist für die Vertriebsleitung.</b>
            <p>Deine eigene Reise findest du unter Academy – dort lernst du in 10 Kapiteln alles bis zur Urkunde.</p>
            <Link href="/agent/academy" className="on-knopf">Zur Academy</Link>
          </div>
        </section>
      </Seite>
    );
  }

  const liste = freigaben ?? [];
  const wartend = liste.filter((m) => m.inSchulung);
  const freigegeben = liste.filter((m) => !m.inSchulung);
  const person = liste.find((m) => m.id === wahl) ?? wartend[0] ?? liste[0] ?? null;
  const teamAngefangen = Array.isArray(stand?.mitarbeiter) ? stand.mitarbeiter.filter((m: any) => m.angefangen).length : 0;
  const waehlen = (id: number) => {
    setWahl(id);
    if (istHandy()) setMobilAkte(true);
    requestAnimationFrame(() => obenInsBild(akteRef.current));
  };
  const tasten = (e: ReactKeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = liste.findIndex((m) => m.id === person?.id);
    const n = liste[Math.max(0, Math.min(liste.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (n) { setWahl(n.id); document.getElementById(`r-academy-person-${n.id}`)?.focus(); }
  };

  return (
    <Seite className="r-academy r-academy-schulung">
      <div data-fiaon="leitung-schulung" className="r-academy-schulung-innen">
        {/* „‹ Mehr“ steht wie jede Zurück-Pille der Academy über dem Auge (am Handy sonst eine eigene Zeile zwischen Satz und Reitern). */}
        <AcademyKopf aktiv="schulung" leitung={!!academy?.istLeitung || laedt} auge="Academy · Für die Vertriebsleitung" titel="Schulung"
                     unter="Alles zum Einschulen: wer auf Freigabe wartet, die Kernbotschaft, der Stand deines Teams und was das System kann."
                     zurueck={<ZurueckPille href="/agent/mehr" text="Mehr" hilfe="Zurück zur Seite „Mehr“" />} />

        {laedt ? <Skelett zeilen={3} hoehe={96} /> : (
          <>
            {academyFehler && <LadeFehler titel="Deine Rolle ließ sich nicht prüfen." text="Ohne diese Antwort zeigt die Seite alles – was du nicht darfst, lehnt der Server ab." nochmal={() => void academyLaden()} />}

            <div className="on-kennzahlen r-academy-schulung-zahlen">
              <div className="on-kennzahl" style={{ ["--i" as any]: 0 }}><span>Wartet auf Freigabe</span><b>{freigaben ? <Zahl n={wartend.length} /> : "–"}</b><small>in der Schulung, noch ohne Kunden</small></div>
              <div className="on-kennzahl" style={{ ["--i" as any]: 1 }}><span>Freigegeben</span><b>{freigaben ? <Zahl n={freigegeben.length} /> : "–"}</b><small>in den letzten 30 Tagen</small></div>
              <div className="on-kennzahl" style={{ ["--i" as any]: 2 }}><span>Team in der Academy</span><b>{Array.isArray(stand?.mitarbeiter) ? <Zahl n={teamAngefangen} /> : "–"}</b><small>{Array.isArray(stand?.mitarbeiter) ? `von ${stand.mitarbeiter.length} haben angefangen` : "Stand hier gerade nicht abrufbar"}</small></div>
            </div>

            {/* 07.09.2026 (Besprechung 06.09., E-161): Neue Mitarbeiter arbeiten erst eigenständig, wenn die
                Schulungsleitung sie freigibt. Bis dahin: Login ja, Academy ja, kein Pool-Nachschub. */}
            {freigaben === null ? (
              <Karte titel="Schulung und Freigabe" i={3}>
                {freigabenFehler && !freigabenLaedt ? (
                  <div className="r-academy-meldung">
                    <p className="on-fehlertext" role="alert">{freigabenFehler}</p>
                    <button type="button" className="on-leise-knopf klein" onClick={() => void freigabenLaden()}>Nochmal laden</button>
                  </div>
                ) : <Skelett zeilen={2} hoehe={52} />}
              </Karte>
            ) : liste.length === 0 ? (
              <Karte titel="Schulung und Freigabe" i={3}>
                <Leer titel="Niemand wartet auf Freigabe." text="Neue Kollegen erscheinen hier, sobald sie in der Schulung sind. Wer freigegeben ist, bleibt 30 Tage sichtbar." />
              </Karte>
            ) : (
              <section className={`on-arbeitsplatz r-academy-platz${mobilAkte ? " akte-offen" : ""}`} aria-label="Schulung und Freigabe">
                <div className="on-arbeitsplatz-liste r-academy-liste">
                  <header className="r-academy-liste-kopf">
                    <div><h2>Schulung und Freigabe</h2><p>Wer hier steht, ist in der Schulung und bekommt noch keine Kunden. Die Prüfung in der Academy ist der Maßstab — freigeben heißt: ab jetzt eigenständig.</p></div>
                    <span className="r-academy-liste-zahl" aria-label={`${wartend.length} warten`}>{wartend.length}</span>
                  </header>
                  <div className="on-liste" role="listbox" aria-label="Personen in der Schulung" onKeyDown={tasten}>
                    {liste.map((m, i) => {
                      const an = m.id === person?.id;
                      return (
                        <button key={m.id} id={`r-academy-person-${m.id}`} type="button" role="option" aria-selected={an} tabIndex={an ? 0 : -1}
                                className={`on-zeile r-academy-kzeile${an ? " an" : ""}`} style={{ ["--i" as any]: i }} onClick={() => waehlen(m.id)}>
                          <span className="r-academy-nr klein" aria-hidden="true">{initialen(m.name)}</span>
                          <span className="on-zeile-text"><b>{m.name}</b><small>{m.rolle}{m.gesperrt ? " · Zugang gesperrt" : ""} · {pruefText(m)}</small></span>
                          <span className="on-zeile-meta">{m.inSchulung ? <><i className="on-punkt-farbe warn" aria-hidden="true" />wartet</> : <><i className="on-punkt-farbe gruen" aria-hidden="true" />frei</>}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="on-arbeitsplatz-akte r-academy-akte" ref={akteRef} aria-live="polite">
                  <button type="button" className="r-academy-zurueck r-academy-nur-handy" onClick={() => { setMobilAkte(false); if (person) zurZeile(`r-academy-person-${person.id}`); }}><ChevronLeft size={16} aria-hidden="true" />Alle Personen</button>
                  {person && (
                    <div className="r-academy-akte-innen on-akte-ein" key={person.id}>
                      <span className="r-academy-auge">{person.inSchulung ? "In der Schulung" : "Freigegeben"}</span>
                      <h2 className="r-academy-akte-titel">{person.name}</h2>
                      <div className="r-academy-chips">
                        <span className="on-marke-chip">{person.rolle}</span>
                        {person.gesperrt && <span className="on-marke-chip"><i className="on-punkt-farbe rot" aria-hidden="true" />Zugang gesperrt</span>}
                        {person.seit && <span className="r-academy-chip-leise">dabei seit {tag(person.seit)}</span>}
                      </div>
                      <dl className="r-academy-fakten">
                        <div><dt>Prüfung</dt><dd><i className={`on-punkt-farbe ${person.pruefungBestanden ? "gruen" : person.pruefungsVersuche ? "warn" : "still"}`} aria-hidden="true" />{pruefText(person)}</dd></div>
                        <div><dt>Kunden</dt><dd>{person.inSchulung ? "Bekommt noch keine Kunden aus dem Pool." : "Arbeitet eigenständig und bekommt Kunden aus dem Pool."}</dd></div>
                        {!person.inSchulung && <div><dt>Freigabe</dt><dd>freigegeben{person.freigabeVon ? ` von ${person.freigabeVon}` : ""}{person.freigabeAm ? ` am ${tag(person.freigabeAm)}` : ""}</dd></div>}
                      </dl>
                      {ergebnis && ergebnis.id === person.id && (ergebnis.gut
                        ? <p ref={gutRef} tabIndex={-1} className="on-gut r-academy-gut" role="status"><Haken />{ergebnis.text}</p>
                        : <p className="on-fehlertext" role="alert">{ergebnis.text}</p>)}
                      <div className="r-academy-knoepfe">
                        {person.inSchulung
                          ? <button ref={freigebenKnopf} type="button" className="on-knopf" disabled={laeuft === person.id} onClick={() => setFrage({ id: person.id, name: person.name })}>{laeuft === person.id ? "Gibt frei …" : "Freigeben"}</button>
                          : <span className="r-academy-status"><i className="on-punkt-farbe gruen" aria-hidden="true" />Schon freigegeben – hier ist nichts mehr zu tun.</span>}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                1. DIE KERNBOTSCHAFT — VOR ALLEM ANDEREN

                Sie steht vor allem anderen, weil sie in jedem Gespräch vorkommt.
                Dasselbe Bauteil wie in der Academy und im Cockpit (helle Fassung).
                ══════════════════════════════════════════════════════════════════ */}
            <Karte titel="Die Kernbotschaft" hinweis="Sie kommt in jedem Gespräch vor – wörtlich so, freigegeben von der Geschäftsführung." className="r-academy-kern" i={4}>
              <KernbotschaftKarte />
            </Karte>

            {/* ══════════════════════════════════════════════════════════════════
                2. WER HAT SCHON ANGEFANGEN?

                Kein Urteil, nur ein Stand. Die Leitung sieht, mit wem sie noch
                einmal durchgehen sollte.
                ══════════════════════════════════════════════════════════════════ */}
            <Karte titel="Dein Team" hinweis={stand?.hinweis || "Wer in der Academy schon angefangen hat – kein Urteil, nur ein Stand."} className="r-academy-team" i={5}>
              {stand?.mitarbeiter?.length > 0 ? (
                <ul className="r-academy-teamliste">
                  {stand.mitarbeiter.map((m: any) => (
                    <li key={m.id} data-fiaon="leitung-teamstand">
                      <span className="r-academy-team-name">{m.name}</span>
                      <span className="r-academy-leise">{m.rolle}</span>
                      <span className="r-academy-team-stand"><i className={`on-punkt-farbe ${m.angefangen ? "gruen" : "warn"}`} aria-hidden="true" />{m.kurz}{!m.angefangen && " — noch nicht geöffnet"}</span>
                    </li>
                  ))}
                </ul>
              ) : standGeladen ? (
                <p className="r-academy-status"><i className="on-punkt-farbe still" aria-hidden="true" />Der Stand deines Teams lässt sich hier gerade nicht abrufen. Die Team-Zentrale in der Verwaltung zeigt ihn.</p>
              ) : <Skelett zeilen={2} hoehe={44} />}
            </Karte>

            {/* ══════════════════════════════════════════════════════════════════
                3. DIE REISEN ZUM VORFÜHREN
                ══════════════════════════════════════════════════════════════════ */}
            <Karte titel="Die Reisen" hinweis="Die drei Reisen der alten Academy. Heute lernt das Team in den 10 Kapiteln der Ausbildung – ein Klick öffnet die Academy zum Vorführen (Bildschirm teilen)." className="r-academy-reisen" i={6}>
              {(academy?.reisen ?? []).length > 0 ? (
                <div className="r-academy-reisenliste">
                  {(academy?.reisen ?? []).map((r: any) => (
                    <Link key={r.key} href={`/agent/academy/${r.key}`} data-fiaon="leitung-reise" className="r-academy-reise">
                      <span className="r-academy-reise-text">
                        <b>{r.titel}</b>
                        <span>{r.unterzeile}</span>
                        <small>{r.kapitelZahl} Kapitel · ~{r.dauerMin} Min{r.fortschritt?.kapitel > 0 && ` · du bist bei ${r.fortschritt.kapitel}`}</small>
                      </span>
                      <i aria-hidden="true">›</i>
                    </Link>
                  ))}
                </div>
              ) : <p className="r-academy-leise">{academyFehler ? "Die Reisen ließen sich nicht laden – oben: „Nochmal laden“." : "Keine Reisen hinterlegt."}</p>}
            </Karte>

            {/* ══════════════════════════════════════════════════════════════════
                4. DER FUNKTIONSKATALOG — GEFILTERT
                ══════════════════════════════════════════════════════════════════ */}
            <Karte titel="Was das System kann" className="r-academy-katalog" i={7}
                   hinweis={`Derselbe Katalog wie in der Verwaltung, ohne ${anzahlNurVerwaltung()} Einträge, die nur die Geschäftsführung entscheidet (Auszahlungen ablehnen, Provisionen nachbuchen, Boni vergeben). „Öffnen“ führt in die Verwaltung (neuer Tab) – dafür brauchst du den Verwaltungs-Zugang.`}>
              <div className="r-academy-katalog-gruppen">
                {katalog.map((g, gi) => (
                  <details key={g.title} data-fiaon="leitung-katalog-gruppe" className="r-academy-katalog-gruppe" open={gi === 0}>
                    <summary>
                      <span className="r-academy-katalog-kopf"><b>{g.title}</b><small>{g.intro}</small></span>
                      <em>{g.items.length}</em>
                      <i aria-hidden="true">›</i>
                    </summary>
                    <ul>
                      {g.items.map((i) => (
                        <li key={i.name}>
                          <b>{i.name}</b>
                          <span>{i.desc}</span>
                          {/* Der Weg dorthin — im neuen Tab, damit die Schulung nicht verlassen wird. */}
                          {i.href && <a href={i.href} target="_blank" rel="noreferrer" className="r-academy-oeffnen" aria-label={`${i.name} öffnen (neuer Tab)`}>öffnen →</a>}
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </Karte>
          </>
        )}
      </div>

      {/* Der Dialog-Baustein hängt sich selbst ins <body> (über allen Ebenen); sein Aussehen hier: .on-dialog:has(.r-academy-dialog-text). */}
      {frage && (
        <Dialog offen titel={`${frage.name.split(" ")[0]} freigeben?`} unter={`Ab jetzt arbeitet ${frage.name.split(" ")[0]} eigenständig und bekommt Kunden aus dem Pool.`} zu={() => setFrage(null)}
                fuss={<>
                  <button type="button" className="on-leise-knopf" onClick={() => setFrage(null)}>Abbrechen</button>
                  <button type="button" className="on-knopf" onClick={() => void freigeben(frage.id, frage.name)}>Ja, freigeben</button>
                </>}>
          <p className="r-academy-dialog-text">Die Prüfung in der Academy ist der Maßstab. Freigeben heißt: ab jetzt eigenständig – das lässt sich hier nicht zurücknehmen.</p>
        </Dialog>
      )}
    </Seite>
  );
}
