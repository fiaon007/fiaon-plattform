// ═══════════════════════════════════════════════════════════════════════════
// /agent/kalender → „Team" — DER TEAMKALENDER (E-516, 16.11.2026)
//
// Florentine (16.11.): „ein übergreifender Kalender für das gesamte Team …
// wann Florentine, Dani oder Justin Termine haben, mit welchem Kunden und zu
// welcher Uhrzeit … wer gerade Kapazitäten hat … Doppelbuchungen vermeiden."
// Justin (16.11.): alle aktiven Mitarbeiter sehen alles mit Namen;
// „Übernehmen" geht still (keine Mail an den Kunden, Kunde bleibt beim Betreuer).
//
// Aufbau:
//   · „Jetzt": je Person ein Chip — frei bis …, im Termin bis …, geblockt,
//     nicht im Dienst. Ein Klick blendet die Person aus/ein.
//   · Tag: eine Spalte je Person (Zeitraster aus Arbeitszeiten + Terminen),
//     Arbeitszeit hell, geblockte Zeit schraffiert, Termine als Karten.
//   · Woche: je Person eine Zeile, je Tag die Termine als kurze Chips.
//   · Klick auf einen Termin: Blatt rechts mit Kunde, Art, Zeit — „Öffnen" (Akte bzw.
//     Firmen-Cockpit) und „Übernehmen".
// Daten: GET /agent/calendar/team, POST /agent/termine/:id/uebernehmen
// (server/routes/fiaon-kalender.ts → server/lib/fiaon-teamkalender.ts).
// Regeln „Jetzt frei", Namen: shared/fiaon-teamkalender.ts.
//
// E-567 (09.12.2026): im neuen Office-Stil — hell, ohne Blau; Farbe je Person nur als kleiner Punkt. Das Blatt zum
// Termin und „Für Kollegen eintragen“ kommen rechts herein (Esc schließt, Fokus kehrt zurück); „Übernehmen“ fragt im
// Office-Dialog (vorher ein Browserfenster). Ein fehlgeschlagenes Neuladen lässt den Teamkalender stehen (vorher war
// dann alles weg, auch ein halb ausgefülltes Formular). Eigenes Präfix .r-kalender-t- (vorher .tk- — dasselbe wie die
// Telefonkartei im Chefbüro, die Stile mischten sich).
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useLocation } from "wouter";
import { Search } from "lucide-react";
import { api } from "./shared";
import { useMeldung, zeigeFehler } from "./office-neu/bausteine";
import {
  jetztFrei, uhrAusMinuten, TEAM_STANDARD_DAUER, KOLLEGEN_ARTEN,
  type TeamKalenderAntwort, type TeamTermin, type Zerleger, type KollegenArt,
} from "@shared/fiaon-teamkalender";
import { Seitenblatt, FehlerText, personFarbe, artSchluessel, type Rueckfrage } from "./calendar-teile";

// ── Berliner Zeit über formatToParts (nie über die Gerätezeit) ─────────────
const TEILER = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false });
const WD: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
const zerlege: Zerleger = (d) => {
  const o = TEILER.formatToParts(d).reduce<Record<string, string>>((a, p) => { a[p.type] = p.value; return a; }, {});
  return { tag: `${o.year}-${o.month}-${o.day}`, min: (Number(o.hour) % 24) * 60 + Number(o.minute), wd: WD[o.weekday] ?? 1 };
};
const ausKey = (key: string) => { const [y, m, d] = key.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); };
const plusTage = (key: string, n: number) => { const d = ausKey(key); d.setUTCDate(d.getUTCDate() + n); return zerlege(d).tag; };
const hm = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const datumKurz = (key: string) => { const [, m, d] = key.split("-"); return `${d}.${m}.`; };
const zeitText = (iso: string) => uhrAusMinuten(zerlege(new Date(iso)).min);
/** Der kleine Punkt hinter „frei bis …“ — Farbe nur als Punkt (grün frei, Bernstein geblockt, grau sonst). */
const ZUSTAND_PUNKT: Record<string, string> = { frei: "gruen", termin: "blau", belegt: "warn", ausser_dienst: "still", ohne_zeiten: "still" };

/** Wohin ein Termin führt — Global ins Firmen-Cockpit, Startgespräch ins Onboarding, sonst die Akte (wie im eigenen Kalender). */
function oeffnenHref(t: TeamTermin): string {
  if (t.quelle === "global") return t.firmaId ? `/agent/firmen?firma=${t.firmaId}` : `/agent/firmen?person=${t.personId}`;
  if (t.quelle === "onboarding_call") return `/agent/onboarding?person=${t.personId}`;
  if (t.quelle === "inkasso_call") return `/agent/collections?person=${t.personId}`;
  return `/agent/kunden?person=${t.personId}`;
}

// Höhe einer Stunde im Tagesraster und Mindesthöhe einer Karte.
const STUNDE_PX = 56;
const MIN_KARTE = 36;

interface Lage { top: number; hoehe: number; links: number; breite: number }
/** Überlappende Termine EINER Person nebeneinander statt übereinander (wie die Wochenansicht des eigenen Kalenders). */
function spaltenLage(liste: TeamTermin[], vonMin: number): Map<number, Lage> {
  const its = liste.map((t) => {
    const top = ((zerlege(new Date(t.beginn)).min - vonMin) / 60) * STUNDE_PX;
    const hoehe = Math.max(MIN_KARTE, ((t.dauerMin || TEAM_STANDARD_DAUER) / 60) * STUNDE_PX);
    return { id: t.id, top, ende: top + hoehe };
  }).sort((a, b) => a.top - b.top || b.ende - a.ende);
  const res = new Map<number, Lage>();
  let gruppe: typeof its = []; let gruppenEnde = -1;
  const fertig = () => {
    const spaltenEnde: number[] = []; const spalte = new Map<number, number>();
    for (const it of gruppe) {
      let s = spaltenEnde.findIndex((e) => e <= it.top + 1);
      if (s === -1) { s = spaltenEnde.length; spaltenEnde.push(0); }
      spaltenEnde[s] = it.ende + 2; spalte.set(it.id, s);
    }
    const n = Math.max(1, spaltenEnde.length);
    for (const it of gruppe) res.set(it.id, { top: it.top, hoehe: it.ende - it.top, links: (spalte.get(it.id)! / n) * 100, breite: 100 / n });
    gruppe = [];
  };
  for (const it of its) {
    if (gruppe.length && it.top >= gruppenEnde) { fertig(); gruppenEnde = -1; }
    gruppe.push(it); gruppenEnde = Math.max(gruppenEnde, it.ende + 2);
  }
  if (gruppe.length) fertig();
  return res;
}

export function TeamKalender({ ansicht, tagKey, heuteKey, wochenKeys, jetzt, onTag, onTeamAbo, onGeaendert, flash, fragen, neu, onIch }: {
  ansicht: "tag" | "woche";
  tagKey: string;
  heuteKey: string;
  wochenKeys: string[];
  jetzt: Date;
  /** Klick auf einen Tag in der Woche → Tagesansicht dieses Tages. */
  onTag: (key: string) => void;
  onTeamAbo: () => void;
  /** Nach dem Übernehmen: auch die eigene Ansicht („Ich") neu laden — der Termin gehört jetzt mir. */
  onGeaendert?: () => void;
  flash: (text: string, warn?: boolean) => void;
  /** E-567: Rückfragen im Office-Dialog (statt Browserfenster). */
  fragen: (f: Rueckfrage) => Promise<boolean>;
  /** E-567: zählt hoch, wenn im Fuß „Aktualisieren“ gedrückt wird — dann lädt auch der Teamkalender neu. */
  neu?: number;
  /** E-567: der eigene Termin im Blatt → „Unter „Ich“ öffnen“ (wechselt zu „Ich“ und wählt ihn aus). */
  onIch?: (terminId: number, beginn: string) => void;
}) {
  const [, navigiere] = useLocation();
  const [daten, setDaten] = useState<TeamKalenderAntwort | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedtNeu, setLaedtNeu] = useState(false);
  const [aus, setAus] = useState<Set<number>>(() => new Set());
  const [blatt, setBlatt] = useState<TeamTermin | null>(null);
  const [busy, setBusy] = useState(false);
  const [blattFehler, setBlattFehler] = useState<string | null>(null);
  // E-517: „Für Kollegen eintragen" — offen mit vorgewählter Person und (aus dem Klick in die Spalte) Tag und Uhrzeit.
  const [eintragen, setEintragen] = useState<{ agentId: number | null; tag: string | null; min: number | null } | null>(null);
  useEffect(() => { setBlattFehler(null); }, [blatt]);

  // Fenster: die gezeigte Woche (bzw. der Tag) mit einem Tag Luft auf jeder Seite.
  const [vonKey, bisKey] = ansicht === "woche" ? [wochenKeys[0], wochenKeys[6]] : [tagKey, tagKey];
  // E-567 Fix-Runde 1: Scheitert ein Neuladen, das du angestoßen hast („Aktualisieren“ unten im Fuß, „Nochmal“), kommt eine
  // Meldung ins Bild — vorher stand der Hinweis nur oben im Teamkalender, weit außerhalb des Bildes.
  const flashRef = useRef(flash);
  flashRef.current = flash;
  const laden = useCallback((laut = false) => {
    const von = new Date(ausKey(plusTage(vonKey, -1)).getTime() - 12 * 3600e3);
    const bis = new Date(ausKey(plusTage(bisKey, 1)).getTime() + 12 * 3600e3);
    setLaedtNeu(true);
    const scheitern = (text: string) => { setFehler(text); if (laut) flashRef.current(`Teamkalender: Neu laden hat nicht geklappt (${text})`, true); };
    api(`/agent/calendar/team?from=${encodeURIComponent(von.toISOString())}&to=${encodeURIComponent(bis.toISOString())}`)
      .then((r) => { if (r.ok) { setDaten(r.json as TeamKalenderAntwort); setFehler(null); } else scheitern(r.json?.error || "Der Teamkalender konnte nicht geladen werden."); setLaedtNeu(false); })
      .catch(() => { scheitern("Keine Verbindung."); setLaedtNeu(false); });
  }, [vonKey, bisKey]);
  useEffect(() => { laden(); }, [laden]);
  // Alle zwei Minuten frisch — wer gerade frei ist, ändert sich.
  useEffect(() => { const i = setInterval(() => laden(), 120_000); return () => clearInterval(i); }, [laden]);
  // „Aktualisieren“ im Fuß der Seite (nicht beim ersten Zeichnen — da lädt schon der Effekt oben).
  const neuGesehen = useRef(neu);
  useEffect(() => { if (neu === neuGesehen.current) return; neuGesehen.current = neu; laden(true); }, [neu]); // eslint-disable-line react-hooks/exhaustive-deps

  // E-567 Fix-Runde 1: die Farbe an der Person (Kennung), nicht am Listenplatz — bei jedem Betrachter gleich. Vergeben wird sie
  // reihum nach der Kennung: So haben zwei Kollegen erst ab neun Personen dieselbe Farbe (vorher bei vier schon zwei).
  const farbe = useMemo(() => {
    const m = new Map<number, string>();
    (daten?.personen ?? []).map((p) => p.id).sort((a, b) => a - b).forEach((id, platz) => m.set(id, personFarbe(platz)));
    return m;
  }, [daten]);
  // Woche ↔ Tag: Fokus und Blick. Nach „Tag öffnen“ in der Woche steht der Fokus auf dem Tagesraster (vorher fiel er ins
  // Leere, der Knopf war weg); in der Woche rollt die Zeile am Handy zu „Heute“ (vorher standen Mo/Di da, heute lag rechts außerhalb).
  const tagKarteRef = useRef<HTMLElement>(null);
  const vorigeAnsicht = useRef(ansicht);
  const wocheRolleRef = useRef<HTMLDivElement>(null);
  const eintragenKnopfRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const war = vorigeAnsicht.current; vorigeAnsicht.current = ansicht;
    if (war !== "woche" || ansicht !== "tag") return;
    window.requestAnimationFrame(() => { if (!document.activeElement || document.activeElement === document.body) tagKarteRef.current?.focus({ preventScroll: true }); });
  }, [ansicht]);
  useEffect(() => {
    if (ansicht !== "woche" || !daten) return;
    const rolle = wocheRolleRef.current; if (!rolle) return;
    const heute = rolle.querySelector<HTMLElement>(".r-kalender-t-w-kopf.heute");
    if (heute && rolle.scrollWidth > rolle.clientWidth) {
      const namen = rolle.querySelector<HTMLElement>(".r-kalender-t-w-ecke")?.offsetWidth ?? 96;
      rolle.scrollLeft = Math.max(0, heute.offsetLeft - namen);
    }
  }, [ansicht, !!daten, wochenKeys[0]]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const el = wocheRolleRef.current; if (el) el.classList.toggle("am-ende", el.scrollLeft + el.clientWidth >= el.scrollWidth - 4); });
  const amRand = (e: React.UIEvent<HTMLDivElement>) => { const el = e.currentTarget; el.classList.toggle("am-ende", el.scrollLeft + el.clientWidth >= el.scrollWidth - 4); };
  const frei = useMemo(() => (daten ? jetztFrei(daten, jetzt, zerlege) : []), [daten, jetzt]);
  const sichtbar = useMemo(() => (daten?.personen ?? []).filter((p) => !aus.has(p.id)), [daten, aus]);
  const umschalten = (id: number) => setAus((v) => { const n = new Set(v); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const uebernehmen = async (t: TeamTermin) => {
    const bei = daten?.personen.find((p) => p.id === t.agentId)?.vorname ?? "Kollegen";
    if (!(await fragen({
      titel: `Termin um ${zeitText(t.beginn)} Uhr mit ${t.kunde} von ${bei} übernehmen?`,
      text: "Der Kunde bekommt KEINE Mail, die Uhrzeit bleibt. Der Kunde bleibt bei seinem Betreuer — nur das Gespräch führst du.",
      ja: "Ja, übernehmen",
    }))) return;
    setBusy(true); setBlattFehler(null);
    const r = await api(`/agent/termine/${t.id}/uebernehmen`, { method: "POST" }).catch(() => ({ ok: false, json: null as any }));
    setBusy(false);
    if (r.ok) { flash(r.json?.hinweis || "Übernommen."); setBlatt(null); laden(); onGeaendert?.(); }
    else { const text = r.json?.error || "Das Übernehmen hat nicht geklappt."; flash(text, true); setBlattFehler(text); }
  };

  if (fehler && !daten) {
    return (
      <div className="on-karte r-kalender-t-still" role="alert">
        <b>Der Teamkalender ließ sich nicht laden.</b>
        <p>{fehler}</p>
        {/* E-567 Fix-Runde 1: nicht gesperrt, während er lädt (sonst fiel der Fokus ins Leere) — ein zweiter Klick tut nichts. */}
        <button type="button" className="on-knopf" aria-disabled={laedtNeu} onClick={() => { if (!laedtNeu) laden(true); }}>{laedtNeu ? "Lädt …" : "Nochmal"}</button>
      </div>
    );
  }
  if (!daten) return <div className="r-kalender-laden" aria-busy="true" aria-label="Der Teamkalender wird geladen"><div className="on-skelett" /><div className="on-skelett gross" /></div>;

  const terminVon = (id: number) => daten.termine.filter((t) => t.agentId === id);

  return (
    <>
      {fehler && (
        <p className="on-hinweis r-kalender-t-hinweis" role="status">
          <i className="on-punkt-farbe warn" aria-hidden="true" />Neu laden hat nicht geklappt ({fehler}) — du siehst den letzten Stand.
          <button type="button" className="on-text-knopf" aria-disabled={laedtNeu} onClick={() => { if (!laedtNeu) laden(true); }}>{laedtNeu ? "Lädt …" : "Nochmal"}</button>
        </p>
      )}
      {/* ── JETZT: wer ist frei? Ein Klick blendet die Person aus oder ein. ── */}
      <section className="on-karte r-kalender-t-jetzt" aria-label="Wer ist gerade frei">
        <div className="on-karte-kopf">
          <div>
            <h2>Team · jetzt</h2>
            <p>{uhrAusMinuten(zerlege(jetzt).min)} Uhr · Tippe auf eine Person, um sie aus- oder einzublenden.</p>
          </div>
        </div>
        <div className="r-kalender-t-chips">
          {daten.personen.map((p, pi) => {
            const f = frei.find((x) => x.agentId === p.id);
            const name = p.ich ? `${p.vorname} (du)` : p.vorname;
            return (
              <button key={p.id} type="button" className={`r-kalender-t-chip${aus.has(p.id) ? " aus" : ""}`} data-zustand={f?.zustand ?? ""}
                      aria-pressed={!aus.has(p.id)} onClick={() => umschalten(p.id)}
                      style={{ "--r-person": farbe.get(p.id), "--i": Math.min(pi, 12) } as CSSProperties}
                      title={aus.has(p.id) ? "Ausgeblendet — antippen zum Einblenden" : p.anwesend ? "Gerade im Office — antippen zum Ausblenden" : "Antippen zum Ausblenden"}>
                <i className="r-kalender-t-punkt" aria-hidden="true" />
                <b>{name}{p.anwesend && <em className="r-kalender-t-online" aria-label="gerade im Office" />}</b>
                <span><i className={`on-punkt-farbe ${ZUSTAND_PUNKT[f?.zustand ?? ""] ?? "still"}`} aria-hidden="true" />{f?.text ?? ""}</span>
              </button>
            );
          })}
        </div>
        <div className="r-kalender-t-fuss">
          <span className="r-kalender-t-legende">
            <span><i className="r-kalender-muster dienst" aria-hidden="true" />Arbeitszeit</span>
            <span><i className="r-kalender-muster sperre" aria-hidden="true" />geblockt</span>
            <span><i className="r-kalender-muster vertretung" aria-hidden="true" />übernommen</span>
          </span>
          <span className="r-kalender-t-knoepfe">
            <button type="button" ref={eintragenKnopfRef} className="on-leise-knopf klein" onClick={() => setEintragen({ agentId: null, tag: ansicht === "tag" ? tagKey : null, min: null })}>Termin für Kollegen eintragen</button>
            <button type="button" className="on-leise-knopf klein" onClick={onTeamAbo}>Team im Handy-Kalender</button>
          </span>
        </div>
      </section>

      {ansicht === "tag" && <TeamTag daten={daten} personen={sichtbar} tagKey={tagKey} istHeute={tagKey === heuteKey} jetzt={jetzt} farbe={farbe} onTermin={setBlatt}
                                      onFrei={(agentId, min) => setEintragen({ agentId, tag: tagKey, min })} karteRef={tagKarteRef} onRand={amRand} />}
      {ansicht === "woche" && (
        <section className="on-karte r-kalender-t-woche-karte" aria-label="Team-Woche">
          <div className="r-kalender-t-rolle" ref={wocheRolleRef} onScroll={amRand}>
            <div className="r-kalender-t-woche" style={{ "--tk-spalten": wochenKeys.length } as CSSProperties}>
              <div className="r-kalender-t-w-ecke" />
              {wochenKeys.map((k, i) => (
                <button key={k} type="button" className={`r-kalender-t-w-kopf${k === heuteKey ? " heute" : ""}`} onClick={() => onTag(k)} title="Diesen Tag öffnen" aria-label={`${k === heuteKey ? "Heute, " : ""}${TAGE[i]} ${datumKurz(k)} – Tag öffnen`}>
                  <b>{k === heuteKey ? "Heute" : TAGE[i]}</b><small>{datumKurz(k)}</small>
                </button>
              ))}
              {sichtbar.map((p) => (
                <WochenZeile key={p.id} name={p.ich ? `${p.vorname} (du)` : p.vorname} farbe={farbe.get(p.id) ?? personFarbe(0)}
                             termine={terminVon(p.id)} wochenKeys={wochenKeys} heuteKey={heuteKey} onTermin={setBlatt} onMehr={onTag} />
              ))}
            </div>
          </div>
          {!sichtbar.length && <p className="r-kalender-nichts">Alle ausgeblendet — tippe oben auf eine Person.</p>}
        </section>
      )}

      <Seitenblatt offen={!!blatt} label={blatt ? `Termin: ${blatt.kunde}` : "Termin"} titel={blatt?.kunde ?? ""}
                   auge={blatt ? [blatt.firma, blatt.artText].filter(Boolean).join(" · ") : undefined} zu={() => setBlatt(null)}>
        {blatt && (
          <TerminBlatt t={blatt} bei={daten.personen.find((p) => p.id === blatt.agentId)?.vorname ?? "—"}
                       ich={daten.personen.find((p) => p.ich)?.id ?? 0} farbe={farbe.get(blatt.agentId) ?? personFarbe(0)} busy={busy} fehler={blattFehler}
                       onOeffnen={() => navigiere(oeffnenHref(blatt))} onUebernehmen={() => void uebernehmen(blatt)}
                       onIch={onIch ? () => { const t = blatt; setBlatt(null); onIch(t.id, t.beginn); } : undefined} />
        )}
      </Seitenblatt>

      <Seitenblatt offen={!!eintragen} label="Termin für Kollegen eintragen" titel="Für Kollegen eintragen" auge="Team" zu={() => setEintragen(null)}
                   zurueck={() => eintragenKnopfRef.current}>
        {eintragen && (
          <KollegenTermin personen={daten.personen} farbe={farbe} start={eintragen} onZu={() => setEintragen(null)}
                          onFertig={(hinweis) => { setEintragen(null); flash(hinweis); laden(); onGeaendert?.(); }} />
        )}
      </Seitenblatt>
    </>
  );
}

// ── TAG: eine Spalte je Person ──────────────────────────────────────────────
function TeamTag({ daten, personen, tagKey, istHeute, jetzt, farbe, onTermin, onFrei, karteRef, onRand }: {
  daten: TeamKalenderAntwort; personen: TeamKalenderAntwort["personen"]; tagKey: string; istHeute: boolean; jetzt: Date;
  farbe: Map<number, string>; onTermin: (t: TeamTermin) => void;
  /** E-517: Klick auf eine freie Stelle der Spalte → „Für Kollegen eintragen" mit Person und Uhrzeit (auf 15 Minuten abgerundet). */
  onFrei: (agentId: number, min: number) => void;
  /** E-567 Fix-Runde 1: Ziel für den Fokus nach „Tag öffnen“ in der Woche. */
  karteRef?: React.RefObject<HTMLElement>;
  /** Verlauf am rechten Rand der Spalten (Handy): weg, sobald ganz nach rechts gerollt ist. */
  onRand?: (e: React.UIEvent<HTMLDivElement>) => void;
}) {
  const wd = zerlege(ausKey(tagKey)).wd;
  const amTag = useMemo(() => daten.termine.filter((t) => zerlege(new Date(t.beginn)).tag === tagKey), [daten, tagKey]);
  // Das Fenster: Arbeitszeiten der sichtbaren Personen an diesem Wochentag + alle Termine, eine Stunde Luft, mindestens 8 Stunden.
  const [vonStd, bisStd] = useMemo(() => {
    const ids = new Set(personen.map((p) => p.id));
    const werte: number[] = [];
    for (const d of daten.dienst) if (ids.has(d.agentId) && d.wochentag === wd) { werte.push(hm(d.von), hm(d.bis)); }
    for (const t of amTag) if (ids.has(t.agentId)) { const m = zerlege(new Date(t.beginn)).min; werte.push(m, m + (t.dauerMin || TEAM_STANDARD_DAUER)); }
    if (!werte.length) return [8, 19];
    let v = Math.max(0, Math.floor(Math.min(...werte) / 60) - 1);
    let b = Math.min(24, Math.ceil(Math.max(...werte) / 60) + 1);
    while (b - v < 8 && b < 24) b++;
    while (b - v < 8 && v > 0) v--;
    return [v, b];
  }, [daten, personen, amTag, wd]);
  const vonMin = vonStd * 60;
  const hoehe = (bisStd - vonStd) * STUNDE_PX;
  const px = (m: number) => Math.max(0, Math.min(hoehe, ((m - vonMin) / 60) * STUNDE_PX));
  const jetztMin = istHeute ? zerlege(jetzt).min : null;
  const rasterRef = useRef<HTMLDivElement | null>(null);
  // Der Verlauf am rechten Rand (Handy) nur, wenn es seitlich wirklich weitergeht.
  const rolleRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => { const el = rolleRef.current; if (el) el.classList.toggle("am-ende", el.scrollLeft + el.clientWidth >= el.scrollWidth - 4); });

  if (!personen.length) return <section className="on-karte" ref={karteRef} tabIndex={-1} aria-label="Team-Tag"><p className="r-kalender-nichts">Alle ausgeblendet — tippe oben auf eine Person.</p></section>;
  return (
    <section className="on-karte r-kalender-t-tag-karte" aria-label="Team-Tag" ref={karteRef} tabIndex={-1}>
      <p className="r-kalender-klein r-kalender-t-tipp">Auf eine freie Stelle in einer Spalte klicken: Termin für diese Person eintragen. Auf einen Termin klicken: Akte öffnen oder übernehmen.</p>
      <div className="r-kalender-t-rolle" ref={rolleRef} onScroll={onRand}>
        <div className="r-kalender-t-tag" ref={rasterRef} style={{ "--tk-spalten": personen.length } as CSSProperties}>
          <div className="r-kalender-t-zeiten">
            <div className="r-kalender-t-kopf-leer" />
            <div className="r-kalender-t-zeitspalte" style={{ height: hoehe }}>
              {Array.from({ length: bisStd - vonStd + 1 }, (_, i) => <span key={i} style={{ top: i * STUNDE_PX }}>{String(vonStd + i).padStart(2, "0")}:00</span>)}
            </div>
          </div>
          {personen.map((p, pi) => {
            const liste = amTag.filter((t) => t.agentId === p.id);
            const lage = spaltenLage(liste, vonMin);
            const dienst = daten.dienst.filter((d) => d.agentId === p.id && d.wochentag === wd);
            const sperren = daten.sperren.filter((s) => s.agentId === p.id).map((s) => {
              const b = zerlege(new Date(s.beginn)); const e = zerlege(new Date(new Date(s.ende).getTime() - 1));
              if (b.tag > tagKey || e.tag < tagKey) return null;
              return { von: b.tag === tagKey ? b.min : 0, bis: e.tag === tagKey ? e.min + 1 : 24 * 60, grund: s.grund };
            }).filter((x): x is { von: number; bis: number; grund: string | null } => !!x);
            const offen = liste.filter((t) => !t.abgesagt).length;
            return (
              <div key={p.id} className="r-kalender-t-spalte-huelle" style={{ "--r-person": farbe.get(p.id), ["--i" as any]: pi } as CSSProperties}>
                <div className="r-kalender-t-person"><i className="r-kalender-t-punkt" aria-hidden="true" /><b>{p.ich ? `${p.vorname} (du)` : p.vorname}</b><small>{offen ? `${offen} ${offen === 1 ? "Termin" : "Termine"}` : "frei"}</small></div>
                <div className="r-kalender-t-spalte" style={{ height: hoehe }} title={`Auf eine freie Stelle klicken: Termin für ${p.ich ? "dich" : p.vorname} eintragen`}
                     onClick={(e) => {
                       if ((e.target as HTMLElement).closest(".r-kalender-t-termin")) return;
                       const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
                       onFrei(p.id, Math.max(0, Math.floor((vonMin + (y / STUNDE_PX) * 60) / 15) * 15));
                     }}>
                  {Array.from({ length: bisStd - vonStd }, (_, i) => <div key={i} className="r-kalender-t-linie" style={{ top: (i + 1) * STUNDE_PX }} />)}
                  {dienst.map((d, i) => <div key={`d${i}`} className="r-kalender-t-dienst" style={{ top: px(hm(d.von)), height: px(hm(d.bis)) - px(hm(d.von)) }} />)}
                  {sperren.map((s, i) => <div key={`s${i}`} className="r-kalender-t-belegt" style={{ top: px(s.von), height: Math.max(14, px(s.bis) - px(s.von)) }} title={s.grund ?? "geblockt"}><span>{s.grund ?? "belegt"}</span></div>)}
                  {jetztMin != null && jetztMin >= vonMin && jetztMin <= bisStd * 60 && <div className="r-kalender-t-jetzt-linie" style={{ top: px(jetztMin) }} />}
                  {liste.map((t) => {
                    const l = lage.get(t.id);
                    if (!l) return null;
                    return (
                      <button key={t.id} type="button" className={`r-kalender-t-termin${t.abgesagt ? " abgesagt" : ""}${t.vertretung ? " vertretung" : ""}`}
                              style={{ top: l.top, height: l.hoehe, left: `calc(${l.links}% + 3px)`, width: `calc(${l.breite}% - 6px)` } as CSSProperties}
                              onClick={() => onTermin(t)} aria-label={`${zeitText(t.beginn)} Uhr ${t.kunde}, ${t.artText}${t.abgesagt ? ", abgesagt" : ""}`}>
                        {/* E-567 Fix-Runde 1: Name als eigener Teil mit „…“ — vorher hart abgeschnitten, am Handy stand nur „10:00“. */}
                        <b><i className="r-kalender-art" data-art={artSchluessel({ quelle: t.quelle })} aria-hidden="true" />{zeitText(t.beginn)}<span className="r-kalender-kurz">{t.kunde}</span></b>
                        {l.hoehe >= 48 && <span>{t.firma ? `${t.firma} · ` : ""}{t.artText}{t.abgesagt ? " · abgesagt" : ""}</span>}
                      </button>
                    );
                  })}
                  {!liste.length && !dienst.length && <div className="r-kalender-t-leer-spalte">keine Zeiten an diesem Tag</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── WOCHE: je Person eine Zeile ─────────────────────────────────────────────
function WochenZeile({ name, farbe, termine, wochenKeys, heuteKey, onTermin, onMehr }: {
  name: string; farbe: string; termine: TeamTermin[]; wochenKeys: string[]; heuteKey: string; onTermin: (t: TeamTermin) => void;
  /** E-567: „+ n weitere“ ist ein Knopf — öffnet den Tag (vorher nur Text, ab dem 6. Termin kam man nicht ran). */
  onMehr: (key: string) => void;
}) {
  return (
    <>
      <div className="r-kalender-t-w-name" style={{ "--r-person": farbe } as CSSProperties}><i className="r-kalender-t-punkt" aria-hidden="true" /><b>{name}</b></div>
      {wochenKeys.map((k) => {
        const liste = termine.filter((t) => zerlege(new Date(t.beginn)).tag === k).sort((a, b) => +new Date(a.beginn) - +new Date(b.beginn));
        return (
          <div key={k} className={`r-kalender-t-w-zelle${k === heuteKey ? " heute" : ""}`}>
            {liste.slice(0, 5).map((t) => (
              <button key={t.id} type="button" className={`r-kalender-t-w-chip${t.abgesagt ? " abgesagt" : ""}${t.vertretung ? " vertretung" : ""}`}
                      onClick={() => onTermin(t)} title={`${zeitText(t.beginn)} ${t.kunde} · ${t.artText}`}>
                <i className="r-kalender-art" data-art={artSchluessel({ quelle: t.quelle })} aria-hidden="true" /><b>{zeitText(t.beginn)}</b><span className="r-kalender-kurz">{t.kunde}</span>
              </button>
            ))}
            {liste.length > 5 && <button type="button" className="on-text-knopf r-kalender-t-mehr" onClick={() => onMehr(k)}>+{liste.length - 5} weitere — Tag öffnen</button>}
          </div>
        );
      })}
    </>
  );
}

// ── DAS BLATT ZUM TERMIN ────────────────────────────────────────────────────
function TerminBlatt({ t, bei, ich, farbe, busy, fehler, onOeffnen, onUebernehmen, onIch }: {
  t: TeamTermin; bei: string; ich: number; farbe: string; busy: boolean; fehler: string | null;
  onOeffnen: () => void; onUebernehmen: () => void;
  /** E-567: der eigene Termin — direkt unter „Ich“ öffnen (Ergebnis, Verschieben, alles Weitere). */
  onIch?: () => void;
}) {
  const beginn = new Date(t.beginn);
  const ende = new Date(beginn.getTime() + (t.dauerMin || TEAM_STANDARD_DAUER) * 60_000);
  const vorbei = ende.getTime() < Date.now();
  const darf = t.agentId !== ich && !t.abgesagt && t.status === "gebucht" && !vorbei;
  const z = zerlege(beginn);
  const fehlerRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (fehler) zeigeFehler(fehlerRef.current); }, [fehler]);
  return (
    <div className="r-kalender-t-blatt" style={{ "--r-person": farbe } as CSSProperties}>
      <dl className="r-kalender-fakten">
        <div><dt>Wann</dt><dd>{TAGE[z.wd - 1]} {datumKurz(z.tag)} · {zeitText(t.beginn)}–{zeitText(ende.toISOString())} Uhr</dd></div>
        <div><dt>Art</dt><dd><i className="r-kalender-art" data-art={artSchluessel({ quelle: t.quelle })} aria-hidden="true" />{t.artText}</dd></div>
        <div><dt>Bei</dt><dd><i className="r-kalender-t-punkt" aria-hidden="true" />{t.agentId === ich ? `${bei} (du)` : bei}{t.vertretung ? " · übernommen/vertreten" : ""}</dd></div>
        <div><dt>Gebucht</dt><dd>{t.selbstGebucht ? "vom Kunden selbst" : "von einem Mitarbeiter eingetragen"}</dd></div>
        {t.abgesagt && <div><dt>Stand</dt><dd><i className="on-punkt-farbe still" aria-hidden="true" />abgesagt</dd></div>}
        {t.status === "verpasst" && <div><dt>Stand</dt><dd><i className="on-punkt-farbe rot" aria-hidden="true" />nicht erschienen — Ergebnis fehlt</dd></div>}
      </dl>
      {fehler && <div ref={fehlerRef} tabIndex={-1}><FehlerText text={fehler} /></div>}
      <div className="r-kalender-form-reihe">
        <button type="button" className="on-knopf" onClick={onOeffnen}>{t.quelle === "global" ? "Im Firmen-Cockpit öffnen" : "Akte öffnen"}</button>
        {darf && <button type="button" className="on-leise-knopf" disabled={busy} onClick={onUebernehmen}>{busy ? "Übernimmt …" : "Übernehmen"}</button>}
        {t.agentId === ich && onIch && <button type="button" className="on-leise-knopf" onClick={onIch}>Unter „Ich“ öffnen</button>}
      </div>
      {darf && <p className="r-kalender-klein">„Übernehmen“ legt den Termin still zu dir: keine Mail an den Kunden, gleiche Uhrzeit, der Kunde bleibt bei seinem Betreuer.</p>}
      {!darf && t.agentId !== ich && !t.abgesagt && vorbei && <p className="r-kalender-klein">Der Termin ist vorbei — übernehmen geht nur vorher oder währenddessen.</p>}
      {t.agentId === ich && <p className="r-kalender-klein">Das ist dein eigener Termin. Ergebnis, Verschieben und alles Weitere stehen unter „Ich“.</p>}
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════════════
// FÜR KOLLEGEN EINTRAGEN (E-517, 16.11.2026)
//
// Für wen → welcher Kunde → welche Art → eine FREIE Zeit der Kollegin (dieselbe
// Rechnung wie jede Buchung; was hier steht, nimmt der Server auch an). Ein
// Global-Kontakt aus dem Firmen-Cockpit bekommt nur das Global-Gespräch (und die
// Bestätigung im Global-Rahmen), alle anderen die bekannten Arten.
// Server: GET /agent/termine/kollegen/kunden · …/frei · POST /agent/termine/kollegen.
// E-567: Nennt der Server das Feld (feld), ist es rot markiert und im Fokus; unter dem Knopf steht, was noch fehlt.
// ═══════════════════════════════════════════════════════════════════════════
interface KKunde { personId: number; name: string; firma: string | null; global: boolean; betreuer: string | null }
interface KFrei { tag: string; zeiten: { beginn: string; uhrzeit: string }[] }

function KollegenTermin({ personen, farbe, start, onZu, onFertig }: {
  personen: TeamKalenderAntwort["personen"]; farbe: Map<number, string>;
  start: { agentId: number | null; tag: string | null; min: number | null };
  onZu: () => void; onFertig: (hinweis: string) => void;
}) {
  const melden = useMeldung();
  const [agentId, setAgentId] = useState<number | null>(start.agentId ?? personen.find((p) => !p.ich)?.id ?? personen[0]?.id ?? null);
  const [q, setQ] = useState("");
  const [treffer, setTreffer] = useState<KKunde[]>([]);
  const [sucht, setSucht] = useState(false);
  const [suchFehler, setSuchFehler] = useState(false);
  const [kunde, setKunde] = useState<KKunde | null>(null);
  const [art, setArt] = useState<KollegenArt>("rueckruf");
  const [frei, setFrei] = useState<KFrei[] | null>(null);
  const [tag, setTag] = useState<string | null>(start.tag);
  const [beginn, setBeginn] = useState<string | null>(null);
  const [notiz, setNotiz] = useState("");
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState<{ text: string; feld: string | null } | null>(null);
  const zielMin = useRef<number | null>(start.min);
  const formRef = useRef<HTMLDivElement>(null);
  // E-567 Fix-Runde 1: Kunde angetippt — die Trefferliste verschwindet, der Fokus geht auf den gewählten Kunden (vorher ins Leere).
  const kundeRef = useRef<HTMLButtonElement>(null);
  const warKunde = useRef(false);
  useEffect(() => {
    if (kunde && !warKunde.current) window.setTimeout(() => { if (!document.activeElement || document.activeElement === document.body) kundeRef.current?.focus({ preventScroll: true }); }, 30);
    warKunde.current = !!kunde;
  }, [kunde]);

  // Kundensuche (je Kollegin — wen ich für SIE eintragen darf)
  useEffect(() => {
    if (!agentId || q.trim().length < 2) { setTreffer([]); return; }
    const t = window.setTimeout(() => {
      setSucht(true);
      api(`/agent/termine/kollegen/kunden?agentId=${agentId}&q=${encodeURIComponent(q.trim())}`)
        .then((r) => { setTreffer(r.ok ? (r.json.kunden || []) : []); setSuchFehler(!r.ok); setSucht(false); }).catch(() => { setSuchFehler(true); setSucht(false); });
    }, 250);
    return () => window.clearTimeout(t);
  }, [q, agentId]);
  // Ein Global-Kontakt bekommt das Global-Gespräch, alle anderen anfangs den Rückruf.
  useEffect(() => { if (kunde) setArt(kunde.global ? "global" : (art === "global" ? "rueckruf" : art)); }, [kunde]); // eslint-disable-line react-hooks/exhaustive-deps
  // Freie Zeiten der Kollegin für die gewählte Art
  useEffect(() => {
    if (!agentId) return;
    setFrei(null); setBeginn(null);
    api(`/agent/termine/kollegen/frei?agentId=${agentId}&art=${art}`).then((r) => {
      const tage: KFrei[] = r.ok ? (r.json.tage || []) : [];
      setFrei(tage);
      const wunschTag = tage.find((x) => x.tag === tag) ?? tage[0] ?? null;
      setTag(wunschTag?.tag ?? null);
      // Aus dem Klick in die Spalte: die erste freie Zeit ab der geklickten Uhrzeit vorwählen.
      if (wunschTag && zielMin.current != null) {
        const z = wunschTag.zeiten.find((x) => hm(x.uhrzeit) >= zielMin.current!);
        if (z) setBeginn(z.beginn);
        zielMin.current = null;
      }
    }).catch(() => setFrei([]));
  }, [agentId, art]); // eslint-disable-line react-hooks/exhaustive-deps

  const arten = KOLLEGEN_ARTEN.filter((a) => (kunde?.global ? a.art === "global" : a.art !== "global"));
  const person = personen.find((p) => p.id === agentId) ?? null;
  const zeitenAmTag = frei?.find((x) => x.tag === tag)?.zeiten ?? [];
  const kannSpeichern = !!agentId && !!kunde && !!beginn && !busy && (art !== "rueckruf" || notiz.trim().length > 0);
  const fehltNoch = !kunde ? "Erst den Kunden suchen und antippen." : !beginn ? "Bitte eine freie Uhrzeit antippen." : art === "rueckruf" && !notiz.trim() ? "Beim Rückruf bitte kurz den Grund eintragen." : null;

  const speichern = async () => {
    if (!kannSpeichern) return;
    setBusy(true); setFehler(null);
    const r = await api("/agent/termine/kollegen", { method: "POST", body: JSON.stringify({ agentId, personId: kunde!.personId, beginn, art, notiz: notiz.trim() || null }) })
      .catch(() => ({ ok: false, json: null as any }));
    setBusy(false);
    if (r.ok) onFertig(r.json?.hinweis || "Eingetragen.");
    else {
      const text = r.json?.error || "Der Termin konnte nicht eingetragen werden.";
      setFehler({ text, feld: typeof r.json?.feld === "string" ? r.json.feld : null });
      if (!r.json) melden(text, "fehler");
      window.setTimeout(() => zeigeFehler(formRef.current), 30);
    }
  };

  return (
    <div className="r-kalender-formular r-kalender-t-eintragen" ref={formRef} style={{ "--r-person": agentId ? farbe.get(agentId) : undefined } as CSSProperties}>
      <p className="r-kalender-form-hinweis">Nur in freien Zeiten — so gibt es keine Doppelbuchung. Der Kunde bekommt eine Bestätigung mit dem Namen der Person; sein Betreuer bleibt derselbe.</p>

      <div className="on-feld">
        <span>1 · Für wen?</span>
        <div className="on-wahl r-kalender-t-wahl" role="radiogroup" aria-label="Für wen">
          {personen.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={agentId === p.id}
                    style={{ "--r-person": farbe.get(p.id) } as CSSProperties} onClick={() => { setAgentId(p.id); setKunde(null); setTreffer([]); }}>
              <i className="r-kalender-t-punkt" aria-hidden="true" />{p.ich ? `${p.vorname} (du)` : p.vorname}
            </button>
          ))}
        </div>
      </div>

      <div className="on-feld">
        <span>2 · Welcher Kunde?</span>
        {!kunde ? (
          <>
            <span className="on-suchfeld"><Search size={15} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, Firma, E-Mail oder Nummer" aria-label="Kunde suchen" aria-invalid={fehler?.feld === "kunde"} autoFocus /></span>
            {sucht && <p className="r-kalender-klein" role="status">Sucht …</p>}
            {!sucht && q.trim().length >= 2 && suchFehler && <FehlerText text="Die Suche hat gerade nicht geklappt — bitte noch einmal tippen." />}
            {!sucht && q.trim().length >= 2 && !suchFehler && treffer.length === 0 && <p className="r-kalender-klein" role="status">Niemand gefunden. Eintragen lassen sich eigene Kunden, Kunden der Person, Kunden ohne Betreuer und Kontakte aus dem Firmen-Cockpit.</p>}
            {treffer.length > 0 && (
              <div className="r-kalender-treffer">
                {treffer.map((k) => (
                  <button key={k.personId} type="button" onClick={() => setKunde(k)}>
                    <span>{k.name}{k.firma ? ` · ${k.firma}` : ""}</span>
                    <small>{k.global ? "FIAON Global" : k.betreuer ? `betreut von ${k.betreuer}` : "ohne Betreuer"}</small>
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="r-kalender-treffer"><button type="button" ref={kundeRef} className="an" onClick={() => setKunde(null)} aria-label={`${kunde.name} – anderen Kunden wählen`}><span>{kunde.name}{kunde.firma ? ` · ${kunde.firma}` : ""}</span><small>ändern</small></button></div>
        )}
      </div>

      {kunde && (
        <>
          <div className="on-feld">
            <span>3 · Worum geht es?</span>
            <div className="on-wahl r-kalender-arten" role="radiogroup" aria-label="Art des Termins" aria-invalid={fehler?.feld === "art" || undefined}>
              {arten.map((a) => (
                <button key={a.art} type="button" role="radio" aria-checked={art === a.art} onClick={() => setArt(a.art)}>{a.text}</button>
              ))}
            </div>
          </div>

          <div className="on-feld">
            <span>4 · Freie Zeit von {person?.ich ? "dir" : person?.vorname}</span>
            {frei === null && <div className="on-skelett r-kalender-t-skelett" aria-busy="true" aria-label="Lade freie Zeiten" />}
            {frei !== null && frei.length === 0 && <p className="r-kalender-klein">In den nächsten 7 Tagen ist keine Zeit frei (keine Arbeitszeiten hinterlegt oder alles belegt).</p>}
            {frei !== null && frei.length > 0 && (
              <>
                <div className="r-kalender-t-tage" role="tablist" aria-label="Tag">
                  {frei.map((t) => {
                    const z = zerlege(ausKey(t.tag));
                    return (
                      <button key={t.tag} type="button" role="tab" aria-selected={tag === t.tag} onClick={() => { setTag(t.tag); setBeginn(null); }}>
                        <b>{TAGE[z.wd - 1]}</b><small>{datumKurz(t.tag)}</small>
                      </button>
                    );
                  })}
                </div>
                <div className="r-kalender-t-uhrzeiten" role="radiogroup" aria-label="Uhrzeit" aria-invalid={fehler?.feld === "zeit" || undefined}>
                  {zeitenAmTag.map((z) => (
                    <button key={z.beginn} type="button" role="radio" aria-checked={beginn === z.beginn} onClick={() => setBeginn(z.beginn)}>{z.uhrzeit}</button>
                  ))}
                </div>
              </>
            )}
          </div>

          <label className="on-feld">
            <span>{art === "rueckruf" ? "5 · Warum der Rückruf? (Pflicht — steht im Termin)" : "5 · Notiz für die Person (freiwillig)"}</span>
            <input className="on-eingabe" value={notiz} onChange={(e) => setNotiz(e.target.value)} aria-invalid={fehler?.feld === "notiz"}
                   placeholder={art === "rueckruf" ? "Zum Beispiel: will die Unterlagen besprechen" : "Notiz (freiwillig)"} aria-label="Notiz" />
          </label>
        </>
      )}

      {fehler && <FehlerText text={fehler.text} />}
      <div className="r-kalender-form-reihe">
        <button type="button" className="on-knopf" disabled={!kannSpeichern} onClick={() => void speichern()}>{busy ? "Trägt ein …" : "Termin eintragen"}</button>
        <button type="button" className="on-leise-knopf" onClick={onZu}>Abbrechen</button>
      </div>
      {!busy && fehltNoch && <p className="r-kalender-klein">{fehltNoch}</p>}
    </div>
  );
}
