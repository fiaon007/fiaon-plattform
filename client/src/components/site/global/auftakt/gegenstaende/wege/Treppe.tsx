// ═══════════════════════════════════════════════════════════════════════════
// DIE TREPPE — EINE LICHTLINIE, DIE STATION FÜR STATION STEIGT (E-542 Bau-3, A3, 03.12.2026)
//
// Für Bonität und Business Credit: frei schwebende Glasscheiben, auf jeder liegt eine Perle, der Lichtfaden verbindet sie und
// hebt ab — erst flach, dann steiler. Keine Zahl, keine Achse, kein Diagramm. Die Titel der unteren Stationen stehen rechts der
// Scheibe, die der oberen links: Dort ist immer frei, der Faden läuft nie durch die Schrift.
// ═══════════════════════════════════════════════════════════════════════════
import { useId, type CSSProperties, type ReactNode } from "react";
import { SCHRITTE, band, flugBild, kurve, pfad, stilWerte, type Punkt, type Stueck } from "./zeichnung";

const z = (v: number): string => String(Math.round(v * 100) / 1000);
/** Tiefe: Die unterste Scheibe liegt nah (groß), die oberste fern (klein). */
const groesse = (i: number, n: number): string => (1.12 - 0.27 * (i / (n - 1))).toFixed(3);

/** Bis hierher trägt die Treppe ihre Titel; mehr Stationen bekommen den Bogen. */
export const TREPPE_HOECHSTENS = 6;

const takt = (n: number): number => (n <= 4 ? 88 : n === 5 ? 80 : 68);
/** Höhe des Felds in 1/10 em. */
export const treppenHoehe = (n: number, mitZiel: boolean): number => (mitZiel ? 156 : 66) + takt(n) * (n - 1) + 44;

function lage(n: number, mitZiel: boolean) {
  const H = treppenHoehe(n, mitZiel);
  const x0 = 68, x1 = 396;
  // Abheben: die Schritte nach rechts werden kürzer, der Faden steiler.
  const perlen = Array.from({ length: n }, (_, i): Punkt => [x0 + (x1 - x0) * (1 - Math.pow(1 - i / (n - 1), 1.34)), H - 52 - takt(n) * i]);
  const p = perlen, letzte = p[n - 1], vor = p[n - 2];
  const a: Punkt = [2, p[0][1] + 17];
  const e: Punkt = mitZiel ? letzte : [letzte[0] + (letzte[0] - vor[0]) * 0.86, letzte[1] - 58];
  const alle: Punkt[] = mitZiel ? [a, ...p] : [a, ...p, e];
  const stuecke: Stueck[] = [];
  for (let i = 0; i < alle.length - 1; i++) {
    const v = alle[Math.max(0, i - 1)], s = alle[i], t = alle[i + 1], w = alle[Math.min(alle.length - 1, i + 2)];
    stuecke.push([[s[0] + (t[0] - v[0]) / 6, s[1] + (t[1] - v[1]) / 6], [t[0] - (w[0] - s[0]) / 6, t[1] - (w[1] - s[1]) / 6], t]);
  }
  const punkte = kurve(a, stuecke), flug = flugBild(punkte);
  return { H, perlen, pfad: pfad(a, stuecke), band: band(punkte, 0.8, 2.6), anfang: a, ende: e, flug: flug.punkte, t: perlen.map(flug.zeitBei) };
}

export function Treppe({ stationen, ziel }: { stationen: readonly string[]; ziel?: ReactNode }) {
  const id = `at-w-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const n = stationen.length, l = lage(n, !!ziel);
  const stil: Record<string, string> = { "--hoch": z(l.H) };
  for (let i = 0; i <= SCHRITTE; i++) { stil[`--x${i}`] = z(l.flug[i][0]); stil[`--y${i}`] = z(l.flug[i][1]); }
  const verlauf = (v: string, anfang: string, mitte: string, ende: string, aus: number) => (
    <linearGradient id={`${id}-${v}`} gradientUnits="userSpaceOnUse" x1={l.anfang[0]} y1={l.anfang[1]} x2={l.ende[0]} y2={l.ende[1]}>
      <stop offset="0" stopColor={anfang} stopOpacity="0" /><stop offset=".14" stopColor={anfang} stopOpacity=".9" />
      <stop offset=".55" stopColor={mitte} /><stop offset=".86" stopColor={ende} /><stop offset="1" stopColor={ende} stopOpacity={aus} />
    </linearGradient>
  );
  return (
    <div className="at-w-feld at-w-treppe" style={stilWerte(stil)}>
      {l.perlen.map(([x, y], i) => <i key={i} className="at-w-scheibe" style={{ "--x": z(x), "--y": z(y), "--g": groesse(i, n), "--t": l.t[i].toFixed(3) } as CSSProperties} />)}
      <div className="at-w-vorhang"><div>
        <svg className="at-w-faden" viewBox={`0 0 460 ${l.H}`} preserveAspectRatio="none" focusable="false">
          <defs>{verlauf("f", "#6fb3ff", "#288dfa", "#1d4ed8", ziel ? 1 : 0)}{verlauf("h", "#288dfa", "#288dfa", "#288dfa", ziel ? 1 : 0)}</defs>
          <path className="hof" d={l.pfad} stroke={`url(#${id}-h)`} /><path className="mitte" d={l.pfad} stroke={`url(#${id}-h)`} />
          <path d={l.band} fill={`url(#${id}-f)`} />
        </svg>
      </div></div>
      <i className="at-w-funke" />
      <div className="at-w-stationen">
        {stationen.map((t, i) => {
          // Ab der Mitte stehen die Titel links: Rechts wird es nach oben hin eng, links ist dort frei.
          const links = n <= 3 ? i === n - 1 : i >= (n - 1) / 2;
          return (
            <div key={i} className="at-w-station" data-seite={links ? "links" : "rechts"}
              style={{ "--x": z(l.perlen[i][0]), "--y": z(l.perlen[i][1]), "--g": groesse(i, n), "--t": l.t[i].toFixed(3), "--b": z(links ? l.perlen[i][0] - 64 : 456 - l.perlen[i][0] - 68) } as CSSProperties}>
              <i className="at-w-perle" /><span className="at-w-titel">{t}</span>
            </div>
          );
        })}
      </div>
      {/* A5: kein data-at-fuss am Ziel — es steht OBEN auf der Treppe; das Lot der Bühne liefe von dort quer durch die Stufen, und in der Totale
          rückte der Landepunkt an den rechten Rand (/business/wissen/bundesstaat-waehlen). Das Lot hängt am Fuß der ganzen Treppe. */}
      {ziel && <div className="at-w-oben" style={{ "--x": z(l.ende[0]), "--y": z(l.ende[1]) } as CSSProperties}>{ziel}<i className="at-w-lot" /></div>}
    </div>
  );
}
