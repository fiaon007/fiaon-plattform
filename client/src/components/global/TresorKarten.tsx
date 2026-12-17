// ═══════════════════════════════════════════════════════════════════════════════
// E-592 (17.12.2026, Justin): der Tresor im Kundenportal neu — „gut, clean geordnet, mit Erklär-Knopf zu JEDEM Dokument,
// perfekt animiert, 10000 % gepflegt“.
//   · Gruppen in der Reihenfolge der Mappen (GLOBAL_TRESOR), je Gruppe Karten mit Symbol, Dokumenttyp, Titel und Angaben.
//   · Der Knopf „i“ erklärt jedes Dokument: „Was ist das?“ und „Wofür brauchen Sie es?“ (shared/fiaon-global-tresor-erklaerung.ts).
//     Am Rechner beim Darüberfahren und mit der Tastatur, am Telefon per Tippen; Escape und Tippen daneben schließen.
//   · Mustervorlagen und ersetzte Fassungen stehen eingeklappt unter „Archiv & Vorlagen“ — nie gelöscht.
//   · Bewegung: Karten tauchen gestaffelt auf, die Erklärung blendet weich ein; bei „weniger Bewegung“ alles ruhig.
// Die Daten (Titel, Links, Marken, Unterschrift) baut client/src/pages/global-portal.tsx — hier nur Darstellung.
// ═══════════════════════════════════════════════════════════════════════════════
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { tresorKurzTitel, type DokErklaerung } from "@shared/fiaon-global-tresor-erklaerung";
import "@/styles/global-portal-tresor.css";

export interface TresorKarte {
  key: string;
  /** Mappe (GLOBAL_TRESOR-Kategorie oder „vertrag“/„nachweise“) */
  gruppe: string;
  titel: string;
  unter: string;
  href: string;
  erkl: DokErklaerung;
  marke?: { text: string; ton: string };
  aktion?: { text: string; los: () => void };
}

export interface TresorGruppe { key: string; titel: string; text: string }

export interface TresorTexte {
  was: string; wofuer: string; oeffnen: string; info: (titel: string) => string;
  archivTitel: string; archivText: string; archivZeigen: (n: number) => string; archivVerbergen: string;
}

// Schlanke Symbole (1.4er-Linie) je Mappe — dieselbe Hand wie die übrigen Portal-Symbole.
const SYMBOL: Record<string, ReactNode> = {
  gesellschaft: <><path d="M4 20V9l8-5 8 5v11" /><path d="M9 20v-6h6v6" /><path d="M3 20h18" /></>,
  vertrag: <><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5" /><path d="M10 13h6M10 17h4" /></>,
  nachweise: <><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  vollmacht: <><path d="M4 20l4-1 11-11-3-3L5 16z" /><path d="M14 6l3 3" /></>,
  bank: <><path d="M3 10l9-6 9 6" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" /><path d="M3 20h18" /></>,
  kapital: <><rect x="3" y="6" width="18" height="12" rx="2.5" /><path d="M3 10h18M7 15h4" /></>,
  steuern: <><path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21z" /><path d="M10 8h4M10 12h4" /></>,
  post: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></>,
  identitaet: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><circle cx="9" cy="11" r="2.2" /><path d="M6 16c.8-1.6 1.8-2.3 3-2.3s2.2.7 3 2.3M15 10h3M15 13h3" /></>,
  unternehmen: <><rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M9 7V5h6v2M3 12h18" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></>,
  sonstiges: <><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5" /></>,
  archiv: <><rect x="3" y="4" width="18" height="5" rx="1.5" /><path d="M5 9v10h14V9M10 13h4" /></>,
  siegel: <><circle cx="12" cy="10" r="6" /><path d="M9.5 10l1.7 1.7L14.5 8.4" /><path d="M8.5 15l-1.5 6 5-2.5 5 2.5-1.5-6" /></>,
  mappe: <><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z" /></>,
  telefon: <><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M11 17.5h2" /></>,
  person: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1.2-3.6 3.8-5.5 7-5.5s5.8 1.9 7 5.5" /></>,
};
// E-592: Symbol und Rang je Dokument (Schlüssel der Erklärung) — so stehen in jeder Gruppe die wichtigsten Papiere oben.
const SYMBOL_JE_DOK: Record<string, string> = {
  certificate: "gesellschaft", articles: "gesellschaft", gruendungsurkunde: "gesellschaft", cp575: "siegel", ein_fax: "siegel", ein_blatt: "siegel", ein_brief: "siegel",
  itin: "siegel", oa_unterschrieben: "vertrag", oa: "vertrag", oa_art: "vertrag", muster_oa: "archiv", ersetzt: "archiv", gruendungsmappe: "mappe",
  ir: "vollmacht", ir_organizer: "vollmacht", membership: "nachweise", ss4: "steuern", irs_brief: "post", telefon: "telefon", befugnisse: "vollmacht",
  vollmacht: "vollmacht", reisepass: "identitaet", personalausweis: "identitaet", adressnachweis: "identitaet", registerauszug: "unternehmen",
  vertrag: "vertrag", rechnung: "steuern", nachweis: "nachweise", post: "post", info: "info",
};
const RANG: Record<string, number> = {
  certificate: 1, articles: 1, gruendungsurkunde: 1, oa_unterschrieben: 2, cp575: 3, ein_fax: 4, ein_blatt: 5, ein_brief: 5, itin: 6,
  gruendungsmappe: 7, membership: 8, ir: 9, ir_organizer: 10, oa: 11, oa_art: 11, vertrag: 1, rechnung: 2,
};
const rang = (k: TresorKarte) => RANG[k.erkl.schluessel] ?? 50;
function Symbol({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {SYMBOL[k] ?? SYMBOL.sonstiges}
    </svg>
  );
}

function Karte({ k, i, texte, offen, setOffen }: { k: TresorKarte; i: number; texte: TresorTexte; offen: boolean; setOffen: (v: boolean) => void }) {
  const id = useId();
  const fein = useRef(false);
  useEffect(() => { fein.current = typeof window !== "undefined" && !!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches; }, []);
  const titel = tresorKurzTitel(k.titel);
  return (
    <article className={`tk-karte${offen ? " tk-offen" : ""}${k.erkl.archiv ? " tk-archiv" : ""}`} style={{ ["--i" as string]: Math.min(i, 14) }} data-fiaon="tresor-karte">
      <div className="tk-kopf">
        <span className="tk-symbol" aria-hidden="true"><Symbol k={k.erkl.archiv ? "archiv" : (SYMBOL_JE_DOK[k.erkl.schluessel] ?? k.gruppe)} /></span>
        <div className="tk-text">
          <span className="tk-typ">{k.erkl.typ}</span>
          <a className="tk-titel" href={k.href} target="_blank" rel="noopener">{titel}</a>
          {k.unter && <small className="tk-unter">{k.unter}</small>}
        </div>
        <div className="tk-info-wrap"
             onMouseEnter={() => { if (fein.current) setOffen(true); }}
             onMouseLeave={() => { if (fein.current) setOffen(false); }}>
          <button type="button" className="tk-info" aria-expanded={offen} aria-describedby={offen ? id : undefined} aria-label={texte.info(titel)}
                  onClick={(e) => { e.stopPropagation(); setOffen(!offen); }}
                  onFocus={() => { if (fein.current) setOffen(true); }}
                  onBlur={() => { if (fein.current) setOffen(false); }}
                  data-fiaon="tresor-erklaeren">
            <span aria-hidden="true">i</span>
          </button>
          <div id={id} role="tooltip" className="tk-pop" aria-hidden={!offen}>
            <span className="tk-pop-typ">{k.erkl.typ}</span>
            <b>{texte.was}</b>
            <p>{k.erkl.was}</p>
            <b>{texte.wofuer}</b>
            <p>{k.erkl.wofuer}</p>
          </div>
        </div>
      </div>
      <div className="tk-fuss">
        {/* Archiv-Stücke tragen keine Marke („Neu“ soll den Blick nicht auf eine Vorlage lenken). */}
        {k.marke && !k.erkl.archiv ? <span className={`gp-marke ${k.marke.ton}`}>{k.marke.text}</span> : <span />}
        {k.aktion
          ? <button type="button" className="gp-knopf klein" onClick={k.aktion.los}>{k.aktion.text}</button>
          : <a className="tk-oeffnen" href={k.href} target="_blank" rel="noopener" aria-label={`${titel} · ${texte.oeffnen}`}>{texte.oeffnen}<span aria-hidden="true">→</span></a>}
      </div>
    </article>
  );
}

export default function TresorKarten({ karten, gruppen, mappe, texte, leer }: {
  karten: TresorKarte[]; gruppen: TresorGruppe[]; mappe: string; texte: TresorTexte; leer?: ReactNode;
}) {
  const [offen, setOffen] = useState<string | null>(null);
  const [archivAuf, setArchivAuf] = useState(false);
  const wurzel = useRef<HTMLDivElement>(null);
  // Tippen daneben oder Escape schließt die Erklärung.
  useEffect(() => {
    if (!offen) return;
    const zu = (e: MouseEvent | TouchEvent) => { if (!(e.target as HTMLElement | null)?.closest?.(".tk-info-wrap")) setOffen(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOffen(null); };
    document.addEventListener("mousedown", zu); document.addEventListener("touchstart", zu, { passive: true }); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", zu); document.removeEventListener("touchstart", zu); document.removeEventListener("keydown", esc); };
  }, [offen]);

  const sichtbar = karten.filter((k) => mappe === "alle" || k.gruppe === mappe);
  const aktiv = sichtbar.filter((k) => !k.erkl.archiv);
  const archiv = sichtbar.filter((k) => k.erkl.archiv);
  const geordnet = (l: TresorKarte[]) => l.map((k, i) => ({ k, i })).sort((x, y) => rang(x.k) - rang(y.k) || x.i - y.i).map((x) => x.k);
  const reihen = gruppen.map((g) => ({ g, liste: geordnet(aktiv.filter((k) => k.gruppe === g.key)) })).filter((x) => x.liste.length);
  let lauf = 0;

  if (!aktiv.length && !archiv.length) return <div className="tk-wurzel">{leer}</div>;
  return (
    <div className="tk-wurzel" ref={wurzel} data-fiaon="tresor-karten">
      {reihen.map(({ g, liste }) => (
        <section key={g.key} className="tk-gruppe" aria-labelledby={`tk-g-${g.key}`}>
          {(mappe === "alle" || reihen.length > 1) && (
            <header className="tk-gruppe-kopf">
              <span className="tk-gruppe-symbol" aria-hidden="true"><Symbol k={g.key} /></span>
              <div>
                <h3 id={`tk-g-${g.key}`}>{g.titel}<i>{liste.length}</i></h3>
                {g.text && <p>{g.text}</p>}
              </div>
            </header>
          )}
          <div className="tk-raster">
            {liste.map((k) => <Karte key={k.key} k={k} i={lauf++} texte={texte} offen={offen === k.key} setOffen={(v) => setOffen(v ? k.key : null)} />)}
          </div>
        </section>
      ))}
      {archiv.length > 0 && (
        <section className={`tk-gruppe tk-archivgruppe${archivAuf ? " auf" : ""}`} aria-labelledby="tk-g-archiv">
          <button type="button" className="tk-archiv-kopf" aria-expanded={archivAuf} onClick={() => setArchivAuf(!archivAuf)} data-fiaon="tresor-archiv">
            <span className="tk-gruppe-symbol" aria-hidden="true"><Symbol k="archiv" /></span>
            <span className="tk-archiv-text">
              <h3 id="tk-g-archiv">{texte.archivTitel}<i>{archiv.length}</i></h3>
              <p>{texte.archivText}</p>
            </span>
            <span className="tk-archiv-schalter">{archivAuf ? texte.archivVerbergen : texte.archivZeigen(archiv.length)}<span className="tk-pfeil" aria-hidden="true">⌄</span></span>
          </button>
          {/* Erst beim Aufklappen gerendert — eingeklappt ist nichts davon per Tastatur erreichbar; die Karten tauchen dann weich auf. */}
          {archivAuf && (
            <div className="tk-archiv-inhalt">
              <div className="tk-raster">
                {archiv.map((k, j) => <Karte key={k.key} k={k} i={j} texte={texte} offen={offen === k.key} setOffen={(v) => setOffen(v ? k.key : null)} />)}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
