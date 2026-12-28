// ═══════════════════════════════════════════════════════════════════════════
// TAG UND UHRZEIT WÄHLEN (E-617) — ein Kalenderblatt mit den freien Tagen, daneben die Zeiten, geordnet nach Tageszeit.
// Das Blatt beginnt mit der Woche des ersten freien Tages und läuft über den Monatswechsel (28.12.2026): Ein Monatsblatt zeigte am
// Monatsende fast nur graue Tage. Höchstens vier Wochen je Blatt, die Pfeile erscheinen erst, wenn mehr frei ist.
// Ein Baustein für drei Orte: Buchen und Verschieben auf der Terminseite, Verschieben im Partnerbereich.
// Pfeiltasten im Kalender springen von freiem Tag zu freiem Tag; gesperrte Tage sind nicht anwählbar.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from "react";
import { gespraechTagLang } from "@shared/fiaon-partner-gespraech";
import "@/styles/gespraech.css";

export interface ZeitSlot { iso: string; tag: string; zeit: string }
const WOCHE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const mittag = (tag: string) => new Date(`${tag}T12:00:00Z`);
const TAG_MS = 864e5, WOCHEN = 4;
const monatWort = (t: string, jahr: boolean) => new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", month: "long", ...(jahr ? { year: "numeric" } : {}) }).format(mittag(t));
const monatKurz = (t: string) => new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", month: "short" }).format(mittag(t));
const plus = (t: string, n: number) => new Date(mittag(t).getTime() + n * TAG_MS).toISOString().slice(0, 10);
const montag = (t: string) => plus(t, -((mittag(t).getUTCDay() + 6) % 7));
const abstand = (von: string, bis: string) => Math.round((mittag(bis).getTime() - mittag(von).getTime()) / TAG_MS);
const tageszeit = (zeit: string) => { const h = Number(zeit.slice(0, 2)); return h < 12 ? "Vormittag" : h < 17 ? "Nachmittag" : "Abend"; };

export function Zeitwahl({ slots, tag, setTag, wert, setWert, ohne }: {
  slots: ZeitSlot[]; tag: string; setTag: (t: string) => void; wert: string; setWert: (iso: string) => void;
  /** diese Zeit nicht anbieten (die bisherige beim Verschieben) */
  ohne?: string | null;
}) {
  const frei = useMemo(() => slots.filter((s) => s.iso !== ohne), [slots, ohne]);
  const tage = useMemo(() => Array.from(new Set(frei.map((s) => s.tag))), [frei]);
  const beginn = tage.length ? montag(tage[0]) : "";
  const seiteVon = (t: string) => (beginn && t ? Math.max(0, Math.floor(abstand(beginn, t) / (7 * WOCHEN))) : 0);
  const seiten = tage.length ? seiteVon(tage[tage.length - 1]) + 1 : 0;
  const [seiteRoh, setSeite] = useState(() => seiteVon(tag)); const seite = Math.min(seiteRoh, Math.max(0, seiten - 1));
  // Wird der Tag von außen gesetzt („Am Wochenende“), blättert der Kalender mit.
  useEffect(() => { setSeite(seiteVon(tag)); }, [tag, beginn]); // eslint-disable-line react-hooks/exhaustive-deps
  const blatt = useMemo(() => {
    if (!beginn) return [];
    const ab = plus(beginn, seite * 7 * WOCHEN); const bis = seite < seiten - 1 ? 7 * WOCHEN : Math.min(7 * WOCHEN, (Math.floor(abstand(ab, tage[tage.length - 1]) / 7) + 1) * 7);
    return Array.from({ length: bis }, (_, i) => plus(ab, i));
  }, [beginn, seite, seiten, tage]);
  const raster = useRef<HTMLDivElement>(null);
  const gruppen = useMemo(() => {
    const aus = new Map<string, ZeitSlot[]>();
    for (const s of frei) if (s.tag === tag) { const g = tageszeit(s.zeit); aus.set(g, [...(aus.get(g) ?? []), s]); }
    return Array.from(aus.entries());
  }, [frei, tag]);
  const waehlen = (t: string) => { setTag(t); setSeite(seiteVon(t)); if (wert && !frei.some((s) => s.iso === wert && s.tag === t)) setWert(""); };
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
  if (!blatt.length) return null;
  const da = blatt.filter((t) => tage.includes(t)); const [v, b] = [da[0] ?? blatt[0], da[da.length - 1] ?? blatt[0]];
  const titel = v.slice(0, 7) === b.slice(0, 7) ? monatWort(v, true) : `${monatWort(v, v.slice(0, 4) !== b.slice(0, 4))} bis ${monatWort(b, true)}`;
  return (
    <div className="zw">
      <div className="zw-monat">
        <div className="zw-kopf">
          <b aria-live="polite">{titel}</b>
          {seiten > 1 && (
            <span>
              <button type="button" disabled={seite <= 0} onClick={() => setSeite(seite - 1)} aria-label="Frühere Wochen"><Pfeil links /></button>
              <button type="button" disabled={seite >= seiten - 1} onClick={() => setSeite(seite + 1)} aria-label="Spätere Wochen"><Pfeil /></button>
            </span>
          )}
        </div>
        <div className="zw-raster" key={seite} role="group" aria-label={`Freie Tage, ${titel}`} ref={raster} onKeyDown={taste}>
          {WOCHE.map((w) => <small key={w} aria-hidden="true">{w}</small>)}
          {blatt.map((t, i) => {
            const frei = tage.includes(t); const neu = i === 0 || t.endsWith("-01");
            return (
              <button key={t} type="button" data-tag={t} style={{ animationDelay: `${i * 9}ms` }} disabled={!frei} aria-pressed={tag === t} className={tag === t ? "an" : ""}
                aria-label={frei ? gespraechTagLang(mittag(t)) : `${gespraechTagLang(mittag(t))}, nicht frei`} tabIndex={frei && (tag === t || (!blatt.includes(tag) && t === da[0])) ? 0 : -1} onClick={() => waehlen(t)}>
                {Number(t.slice(8))}{neu && <em>{monatKurz(t)}</em>}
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
