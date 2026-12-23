// ═══════════════════════════════════════════════════════════════════════════
// ALLE 51 US-STAATEN: KACHELKARTE, FILTER, TABELLE (E-629, 23.12.2026)
// Drei Teile, ein Zustand: Filter-Knöpfe dimmen Karte und Tabelle, die Karte zeigt beim Zeigen, Antippen oder Fokus die Eckdaten,
// die Tabelle sortiert nach jeder Spalte. Jede Kachel und jede Zeile ist ein echter Link auf die Staatsseite — für Menschen ohne
// Maus, für Google und für alles ohne JavaScript. Bewegung nur über opacity und transform (styles/global-staaten.css).
// ═══════════════════════════════════════════════════════════════════════════
import { useMemo, useState } from "react";
import {
  STAATEN_EIGENE, STAATEN_KURZ, STAATEN_NACH_CODE, fuenfJahre, jahresSchnitt, laufendText, staatName, staatPfad, usd, type StaatKurz, type StaatSprache,
} from "@shared/fiaon-global-seiten/us-staaten/liste";
import { STAAT_KACHEL } from "@shared/fiaon-global-seiten/us-staaten/karte";
import { sauber as W } from "@/components/site/global/VerkaufSatz";
import "@/styles/global-staaten.css";

type FilterId = "est" | "ust" | "kst" | "gebuehr" | "register" | "billig";
const FILTER: { id: FilterId; de: string; en: string; passt: (s: StaatKurz) => boolean }[] = [
  { id: "gebuehr", de: "Keine Jahresgebühr", en: "No annual fee", passt: (s) => s.laufend === 0 },
  { id: "billig", de: "Gründung unter 100 $", en: "Formation under $100", passt: (s) => s.gruendung < 100 },
  { id: "est", de: "Keine Einkommensteuer", en: "No income tax", passt: (s) => !s.est },
  { id: "kst", de: "Keine Körperschaftsteuer", en: "No corporate income tax", passt: (s) => !s.kst },
  { id: "ust", de: "Keine Sales Tax", en: "No sales tax", passt: (s) => !s.ust },
  { id: "register", de: "Inhaber nicht im Register", en: "Owners not in the register", passt: (s) => s.inhaber === "nein" },
];
const WORT = {
  de: {
    filter: "Filtern", alle: "Alle zeigen", treffer: (n: number) => `${n} von ${STAATEN_KURZ.length} angezeigt`, karte: "Karte der US-Bundesstaaten", leer: "Kein Staat erfüllt alle gewählten Punkte. Nehmen Sie einen Filter weg.",
    gruendung: "Gründung", jahr: "Laufend", fuenf: "Gründung und fünf Jahre", kst: "Körperschaftsteuer", est: "Einkommensteuer", ust: "Sales Tax", staat: "Bundesstaat", keine: "keine",
    seite: "Vor- und Nachteile ansehen", standard: "Hier gründen wir", sort: "Sortieren nach", plus: "Dafür", minus: "Dagegen", mehr: "Ganze Tabelle zeigen", weniger: "Weniger zeigen",
    skala: ["0 $ im Jahr", "unter 50 $", "50 bis 149 $", "ab 150 $"],
  },
  en: {
    filter: "Filter", alle: "Show all", treffer: (n: number) => `${n} of ${STAATEN_KURZ.length} shown`, karte: "Map of the US states", leer: "No state meets every point you chose. Remove one filter.",
    gruendung: "Formation", jahr: "Recurring", fuenf: "Formation plus five years", kst: "Corporate income tax", est: "Personal income tax", ust: "Sales tax", staat: "State", keine: "none",
    seite: "See the pros and cons", standard: "We form here", sort: "Sort by", plus: "In favour", minus: "Against", mehr: "Show the full table", weniger: "Show fewer",
    skala: ["$0 a year", "under $50", "$50 to $149", "$150 or more"],
  },
} as const;

/** Vier Stufen nach der Gebühr im Jahresschnitt — die Farbe der Kachel; dieselbe Aussage steht als Text in der Tafel und in der Tabelle. */
const stufe = (s: StaatKurz) => { const j = jahresSchnitt(s); return j === 0 ? 0 : j < 50 ? 1 : j < 150 ? 2 : 3; };
type Spalte = "name" | "gruendung" | "jahr" | "fuenf";
const wert: Record<Exclude<Spalte, "name">, (s: StaatKurz) => number> = { gruendung: (s) => s.gruendung, jahr: jahresSchnitt, fuenf: fuenfJahre };
const SICHTBAR = 15;

/** Prozentzeichen bleiben bei ihrer Zahl (geschütztes Leerzeichen). */
const fest = (t: string): string => t.replace(/ %/g, "\u00a0%");

export default function StaatenKarte({ sp }: { sp: StaatSprache }) {
  const w = WORT[sp];
  const [filter, setFilter] = useState<FilterId[]>([]);
  const [code, setCode] = useState("DE");
  const [sort, setSort] = useState<{ nach: Spalte; ab: boolean }>({ nach: "name", ab: false });
  const [offen, setOffen] = useState(false);
  const passt = useMemo(() => new Set(STAATEN_KURZ.filter((s) => FILTER.every((f) => !filter.includes(f.id) || f.passt(s))).map((s) => s.code)), [filter]);
  const zeilen = useMemo(() => {
    const l = STAATEN_KURZ.filter((s) => passt.has(s.code));
    l.sort((a, b) => (sort.nach === "name" ? a[sp].localeCompare(b[sp], sp) : wert[sort.nach](a) - wert[sort.nach](b) || a[sp].localeCompare(b[sp], sp)));
    return sort.ab ? l.reverse() : l;
  }, [passt, sort, sp]);
  const s = STAATEN_NACH_CODE.get(code) ?? STAATEN_KURZ[0];
  const kopf = (nach: Spalte, text: string) => (
    <th scope="col" aria-sort={sort.nach === nach ? (sort.ab ? "descending" : "ascending") : "none"}>
      <button type="button" onClick={() => setSort((x) => ({ nach, ab: x.nach === nach ? !x.ab : false }))}>{text}<i aria-hidden="true" data-an={sort.nach === nach ? "1" : undefined} data-ab={sort.ab ? "1" : undefined} /></button>
    </th>
  );
  return (
    <div className="us">
      <div className="us-filter" role="group" aria-label={w.filter}>
        {FILTER.map((f) => {
          const an = filter.includes(f.id);
          return <button key={f.id} type="button" aria-pressed={an} onClick={() => setFilter((x) => (an ? x.filter((y) => y !== f.id) : [...x, f.id]))}>{f[sp]}</button>;
        })}
        <span className="us-zahl" role="status">{w.treffer(passt.size)}</span>
        {filter.length > 0 && <button type="button" className="us-alle" onClick={() => setFilter([])}>{w.alle}</button>}
      </div>
      {passt.size === 0 && <p className="us-leer">{w.leer}</p>}

      <div className="us-buehne">
        <nav className="us-karte" aria-label={w.karte}>
          {STAATEN_KURZ.map((x) => {
            const [sx, z] = STAAT_KACHEL[x.code];
            return (
              <a key={x.code} href={staatPfad(x, sp)} aria-label={`${staatName(x, sp)}: ${usd(x.gruendung, sp)}, ${laufendText(x, sp)}`}
                className={`us-kachel s${stufe(x)}${STAATEN_EIGENE.includes(x.code) ? " eigen" : ""}`} data-aus={passt.has(x.code) ? undefined : "1"} data-an={x.code === code ? "1" : undefined}
                style={{ gridColumn: sx + 1, gridRow: z + 1, ["--v" as string]: sx + z }}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setCode(x.code); }} onFocus={() => setCode(x.code)}
                onClick={(e) => { if (code !== x.code && window.matchMedia("(hover: none)").matches) { e.preventDefault(); setCode(x.code); } }}>
                {x.code}
              </a>
            );
          })}
          <ul className="us-skala" aria-hidden="true">{w.skala.map((t, i) => <li key={t}><i className={`s${i}`} />{t}</li>)}</ul>
        </nav>

        <aside className="us-tafel" aria-live="polite">
          <div key={s.code} className="us-tafel-innen">
            <span className="tag">{s.code}{STAATEN_EIGENE.includes(s.code) ? ` · ${w.standard}` : ""}</span>
            <h3>{staatName(s, sp)}</h3>
            <dl>
              <div><dt>{w.gruendung}</dt><dd>{usd(s.gruendung, sp)}</dd></div>
              <div><dt>{w.jahr}</dt><dd>{laufendText(s, sp)}</dd></div>
              <div><dt>{w.fuenf}</dt><dd>{usd(fuenfJahre(s), sp)}</dd></div>
              <div><dt>{w.est}</dt><dd>{s.est ? fest(s.est[sp]) : w.keine}</dd></div>
              <div><dt>{w.ust}</dt><dd>{s.ust ? fest(s.ust[sp]) : w.keine}</dd></div>
            </dl>
            <p><b>{w.plus}</b> {W(s.plus[sp])}</p>
            <p><b>{w.minus}</b> {W(s.minus[sp])}</p>
            <a className="fg-knopf hell" href={staatPfad(s, sp)}>{w.seite}</a>
          </div>
        </aside>
      </div>

      <div className="us-tabelle" role="group" aria-label={w.staat} tabIndex={0}>
        <table>
          <thead><tr>{kopf("name", w.staat)}{kopf("gruendung", w.gruendung)}{kopf("jahr", w.jahr)}{kopf("fuenf", w.fuenf)}<th scope="col">{w.kst}</th><th scope="col">{w.est}</th><th scope="col">{w.ust}</th></tr></thead>
          <tbody>
            {zeilen.map((x, i) => (
              <tr key={x.code} hidden={!offen && filter.length === 0 && i >= SICHTBAR}>
                <th scope="row"><a href={staatPfad(x, sp)}>{staatName(x, sp)}</a></th>
                <td data-label={w.gruendung}>{usd(x.gruendung, sp)}</td><td data-label={w.jahr}>{laufendText(x, sp)}</td><td data-label={w.fuenf}>{usd(fuenfJahre(x), sp)}</td>
                <td data-label={w.kst}>{x.kst ? fest(x.kst[sp]) : w.keine}</td><td data-label={w.est}>{x.est ? fest(x.est[sp]) : w.keine}</td><td data-label={w.ust}>{x.ust ? fest(x.ust[sp]) : w.keine}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filter.length === 0 && <button type="button" className="fg-textknopf fd-mehr" aria-expanded={offen} onClick={() => setOffen((x) => !x)}>{offen ? w.weniger : w.mehr}</button>}
    </div>
  );
}
