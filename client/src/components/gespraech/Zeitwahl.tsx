// ═══════════════════════════════════════════════════════════════════════════
// TAG UND UHRZEIT WÄHLEN (E-617) — ein Monatsblatt mit den freien Tagen, daneben die Zeiten, geordnet nach Tageszeit.
// Ein Baustein für drei Orte: Buchen und Verschieben auf der Terminseite, Verschieben im Partnerbereich.
// Pfeiltasten im Kalender springen von freiem Tag zu freiem Tag; gesperrte Tage sind nicht anwählbar.
// ═══════════════════════════════════════════════════════════════════════════
import { useMemo, useRef, useState } from "react";
import { gespraechTagLang } from "@shared/fiaon-partner-gespraech";
import "@/styles/gespraech.css";

export interface ZeitSlot { iso: string; tag: string; zeit: string }
const WOCHE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const mittag = (tag: string) => new Date(`${tag}T12:00:00Z`);
const monatsName = (m: string) => new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(`${m}-15T12:00:00Z`));
function monatsBlatt(m: string): (string | null)[] {
  const [j, mo] = m.split("-").map(Number);
  const tage = new Date(Date.UTC(j, mo, 0)).getUTCDate();
  const vor = (new Date(Date.UTC(j, mo - 1, 1)).getUTCDay() + 6) % 7;
  return [...Array.from({ length: vor }, () => null), ...Array.from({ length: tage }, (_, i) => `${m}-${String(i + 1).padStart(2, "0")}`)];
}
const tageszeit = (zeit: string) => { const h = Number(zeit.slice(0, 2)); return h < 12 ? "Vormittag" : h < 17 ? "Nachmittag" : "Abend"; };

export function Zeitwahl({ slots, tag, setTag, wert, setWert, ohne }: {
  slots: ZeitSlot[]; tag: string; setTag: (t: string) => void; wert: string; setWert: (iso: string) => void;
  /** diese Zeit nicht anbieten (die bisherige beim Verschieben) */
  ohne?: string | null;
}) {
  const frei = useMemo(() => slots.filter((s) => s.iso !== ohne), [slots, ohne]);
  const tage = useMemo(() => Array.from(new Set(frei.map((s) => s.tag))), [frei]);
  const monate = useMemo(() => Array.from(new Set(tage.map((t) => t.slice(0, 7)))), [tage]);
  const [monat, setMonat] = useState(() => (tag || tage[0] || "").slice(0, 7));
  const m = monate.includes(monat) ? monat : (tag && monate.includes(tag.slice(0, 7)) ? tag.slice(0, 7) : monate[0] ?? "");
  const blatt = useMemo(() => (m ? monatsBlatt(m) : []), [m]);
  const raster = useRef<HTMLDivElement>(null);
  const gruppen = useMemo(() => {
    const aus = new Map<string, ZeitSlot[]>();
    for (const s of frei) if (s.tag === tag) { const g = tageszeit(s.zeit); aus.set(g, [...(aus.get(g) ?? []), s]); }
    return Array.from(aus.entries());
  }, [frei, tag]);
  const waehlen = (t: string) => { setTag(t); setMonat(t.slice(0, 7)); if (wert && !frei.some((s) => s.iso === wert && s.tag === t)) setWert(""); };
  const taste = (e: React.KeyboardEvent) => {
    const schritt = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
    if (!schritt) return;
    e.preventDefault();
    const i = Math.max(0, tage.indexOf(tag));
    const ziel = Math.abs(schritt) === 1 ? tage[i + schritt]
      : tage.reduce((b, t) => { const soll = mittag(tag || tage[0]).getTime() + schritt * 864e5; return Math.abs(mittag(t).getTime() - soll) < Math.abs(mittag(b).getTime() - soll) ? t : b; }, tage[i]);
    if (!ziel) return;
    waehlen(ziel);
    requestAnimationFrame(() => raster.current?.querySelector<HTMLButtonElement>(`[data-tag="${ziel}"]`)?.focus());
  };
  if (!m) return null;
  const mi = monate.indexOf(m);
  return (
    <div className="zw">
      <div className="zw-monat">
        <div className="zw-kopf">
          <b aria-live="polite">{monatsName(m)}</b>
          {monate.length > 1 && (
            <span>
              <button type="button" disabled={mi <= 0} onClick={() => setMonat(monate[mi - 1])} aria-label="Vorheriger Monat"><Pfeil links /></button>
              <button type="button" disabled={mi >= monate.length - 1} onClick={() => setMonat(monate[mi + 1])} aria-label="Nächster Monat"><Pfeil /></button>
            </span>
          )}
        </div>
        <div className="zw-raster" key={m} role="group" aria-label={`Freie Tage im ${monatsName(m)}`} ref={raster} onKeyDown={taste}>
          {WOCHE.map((w) => <small key={w} aria-hidden="true">{w}</small>)}
          {blatt.map((t, i) => {
            if (!t) return <span key={`l${i}`} />;
            const da = tage.includes(t);
            return (
              <button key={t} type="button" data-tag={t} style={{ animationDelay: `${i * 9}ms` }} disabled={!da} aria-pressed={tag === t} className={tag === t ? "an" : ""}
                aria-label={da ? gespraechTagLang(mittag(t)) : `${gespraechTagLang(mittag(t))}, nicht frei`} tabIndex={da && (tag === t || (!tag && t === tage[0])) ? 0 : -1} onClick={() => waehlen(t)}>
                {Number(t.slice(8))}
              </button>
            );
          })}
        </div>
      </div>
      <div className="zw-zeiten" key={tag} aria-live="polite">
        {tag && gruppen.length ? (
          <>
            <p className="zw-tag">{gespraechTagLang(mittag(tag))}</p>
            {gruppen.map(([g, liste]) => (
              <div key={g}>
                <small>{g}</small>
                <div className="zw-reihe">
                  {liste.map((s, i) => <button key={s.iso} type="button" style={{ animationDelay: `${i * 35}ms` }} className={wert === s.iso ? "an" : ""} aria-pressed={wert === s.iso} onClick={() => setWert(s.iso)}>{s.zeit}</button>)}
                </div>
              </div>
            ))}
          </>
        ) : <p className="zw-leer">Wählen Sie einen Tag, dann sehen Sie hier die freien Zeiten.</p>}
      </div>
    </div>
  );
}
export function Pfeil({ links = false }: { links?: boolean }) {
  return <svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden="true" style={links ? { transform: "scaleX(-1)" } : undefined}><path d="M7.5 4.5L13 10l-5.5 5.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
