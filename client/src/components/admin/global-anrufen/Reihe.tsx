// ═══════════════════════════════════════════════════════════════════════════
// LEADS ANRUFEN — links: die Reihe (E-611, 21.12.2026)
// Eine Liste in der Reihenfolge zum Anrufen, je Gruppe eine Überschrift. Die Filter darüber zeigen nur eine Gruppe; „Weitere“
// öffnet, was nicht angerufen wird (Klienten, Termine, abgelehnt) — nichts verschwindet, es steht nur nicht im Weg.
// E-692 (31.12.2026): „Prüfung läuft“ steht mit seiner Zahl immer da, nicht unter „Weitere“ — dort sind seither die meisten Leads.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from "react";
import { DIALER_GRUPPEN, type DialerGruppe, type DialerKey, type DialerListe } from "@shared/fiaon-global-dialer";
import { GRUPPE_PUNKT } from "./LeadTeile";
import { titelVon } from "./speicher";
import type { Filter, Platz } from "./zustand";

const KURZ: Partial<Record<DialerGruppe, string>> = {
  angebot: "Angebot draußen", abgelaufen: "Abgelaufen", geplatzt: "Geplatzt", eingereicht: "Zur Prüfung", schriftlich: "Schriftlich", abgelehnt: "Kein Interesse", falsche_nummer: "Falsche Nr.", gesperrt: "Gesperrt",
};

/** „2 von 3“: Einer aus der Gruppe ist heute nicht mehr dran — sonst widerspräche die Überschrift dem Filter darüber. */
const anzahlWort = (hier: number, alle: number): string => (alle > hier ? `${hier} von ${alle}` : String(hier));

export function Filterleiste({ gruppen, filter, setzen, dran }: { gruppen: DialerListe["gruppen"]; filter: Filter; setzen: (f: Filter) => void; dran: number }) {
  const knopf = (g: DialerListe["gruppen"][number]) => (
    <button key={g.key} type="button" className="cga-chip" aria-pressed={filter === g.key} title={g.satz} onClick={() => setzen(filter === g.key ? null : g.key)} data-cga-gruppe={g.key}>
      <i className={`cga-punkt ${GRUPPE_PUNKT[g.key]}`} aria-hidden="true" />{KURZ[g.key] ?? g.titel}<em>{g.anzahl}</em>
    </button>
  );
  const voll = gruppen.filter((g) => g.anzahl > 0);
  const inPruefung = voll.filter((g) => g.key === "pruefung");
  const weitere = voll.filter((g) => !g.anrufbar && g.key !== "pruefung");
  const imWeiteren = weitere.some((g) => g.key === filter);
  const [auf, setAuf] = useState(imWeiteren);
  return (
    <div className="cga-filter" data-cga="filter">
      <div className="cga-chips">
        <button type="button" className="cga-chip" aria-pressed={filter === null} onClick={() => setzen(null)}>Alle dran<em>{dran}</em></button>
        {voll.filter((g) => g.anrufbar).map(knopf)}
        {inPruefung.map(knopf)}
        {weitere.length > 0 && <button type="button" className="cga-chip sacht" aria-expanded={auf || imWeiteren} onClick={() => { if (auf && imWeiteren) setzen(null); setAuf((v) => !v); }}>Weitere<em>{weitere.reduce((s, g) => s + g.anzahl, 0)}</em></button>}
        {(auf || imWeiteren) && weitere.map(knopf)}
      </div>
    </div>
  );
}

export function Reihe({ plaetze, gruppen, gewaehlt, amApparat, uebersprungen, waehlen, leer }: {
  plaetze: Platz[]; gruppen: DialerListe["gruppen"]; gewaehlt: DialerKey | null; amApparat: DialerKey | null; uebersprungen: ReadonlySet<string>; waehlen: (k: DialerKey) => void; leer: string;
}) {
  const huelle = useRef<HTMLDivElement | null>(null);
  const abschnitte = useMemo(() => DIALER_GRUPPEN.map((g) => ({ g, zeilen: plaetze.filter((p) => p.gruppe === g.key).map((p) => p.zeile) })).filter((a) => a.zeilen.length > 0), [plaetze]);
  // Die gewählte Zeile bleibt im Bild — gerollt wird nur die Liste, nie das Fenster (sonst springt die Seite mitten im Lesen).
  useEffect(() => {
    const h = huelle.current;
    const z = gewaehlt ? h?.querySelector<HTMLElement>(`[data-key="${gewaehlt}"]`) : null;
    if (!h || !z || h.scrollHeight <= h.clientHeight) return;
    const oben = z.offsetTop - 44;
    const unten = z.offsetTop + z.offsetHeight + 12;
    if (oben < h.scrollTop) h.scrollTop = oben;
    else if (unten > h.scrollTop + h.clientHeight) h.scrollTop = unten - h.clientHeight;
  }, [gewaehlt]);
  return (
    <div className="cga-zeilen" ref={huelle} data-cga="liste">
      {abschnitte.map(({ g, zeilen }) => (
        <section key={g.key} aria-label={g.titel}>
          <h3 title={g.satz}><i className={`cga-punkt ${GRUPPE_PUNKT[g.key]}`} aria-hidden="true" />{g.titel}<em>{anzahlWort(zeilen.length, gruppen.find((x) => x.key === g.key)?.anzahl ?? 0)}</em></h3>
          {zeilen.map((z) => (
            <button key={z.key} type="button" data-key={z.key} data-cga="zeile" onClick={() => waehlen(z.key)} aria-current={gewaehlt === z.key ? "true" : undefined}
                    className={`cga-zeile${gewaehlt === z.key ? " an" : ""}${amApparat === z.key ? " spricht" : ""}${!z.dran || uebersprungen.has(z.key) ? " blass" : ""}`}>
              <span className="cga-zeile-name"><b>{titelVon(z)}</b>{z.temperatur === "heiss" && <em>heiß</em>}</span>
              {z.name && z.firma && z.firma !== z.name && <small className="firma">{z.firma}</small>}
              <small>{amApparat === z.key ? <><i className="cga-punkt live" aria-hidden="true" />Am Telefon</> : !z.waehlbar && z.gruppe !== "gesperrt" ? "Nummer bitte prüfen" : !z.dran && z.wiederAm ? z.wiederAm : uebersprungen.has(z.key) ? `Übersprungen · ${z.stand}` : z.stand}</small>
            </button>
          ))}
        </section>
      ))}
      {abschnitte.length === 0 && <p className="cga-leer-klein">{leer}</p>}
    </div>
  );
}
