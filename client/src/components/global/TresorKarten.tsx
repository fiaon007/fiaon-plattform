// ═══════════════════════════════════════════════════════════════════════════════
// E-592 (17.12.2026, Justin): der Tresor im Kundenportal — „gut, clean geordnet, mit Erklär-Knopf zu JEDEM Dokument,
// perfekt animiert, 10000 % gepflegt“.
//   · Gruppen in der Reihenfolge der Mappen (GLOBAL_TRESOR), je Gruppe eine Liste: Blatt, Titel, Angaben, Stand, Öffnen.
//   · E-699 (02.01.2027): Statt eines Symbols liegt vorn das Dokument selbst als kleines Blatt Papier — Urkunde mit Siegel,
//     Behördenbrief, Vertrag mit Unterschrift, Rechnung, Formular, Pass. Man erkennt die Art, bevor man liest.
//   · Der Knopf „i“ erklärt jedes Dokument: „Was ist das?“ und „Wofür brauchen Sie es?“ (shared/fiaon-global-tresor-erklaerung.ts).
//     Am Rechner beim Darüberfahren und mit der Tastatur, am Telefon per Tippen; Escape und Tippen daneben schließen.
//   · Mustervorlagen und ersetzte Fassungen stehen eingeklappt unter „Archiv & Vorlagen“ — nie gelöscht.
// Aussehen: styles/global-buero.css. Die Daten (Titel, Links, Marken, Unterschrift) baut client/src/pages/global-portal.tsx.
// ═══════════════════════════════════════════════════════════════════════════════
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { tresorKurzTitel, type DokErklaerung } from "@shared/fiaon-global-tresor-erklaerung";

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

// ── Das Dokument als Blatt Papier (60 × 78). Keine Bilder, nur Linien: gestochen scharf auf jedem Bildschirm. ──
type Papierart = "urkunde" | "brief" | "vertrag" | "rechnung" | "formular" | "pass" | "ausweis" | "mappe" | "blatt";
const PAPIER_JE_DOK: Record<string, Papierart> = {
  certificate: "urkunde", articles: "urkunde", gruendungsurkunde: "urkunde", membership: "urkunde",
  cp575: "brief", ein_fax: "brief", ein_blatt: "brief", ein_brief: "brief", itin: "brief", irs_brief: "brief", post: "brief", adressnachweis: "brief",
  oa_unterschrieben: "vertrag", oa: "vertrag", oa_art: "vertrag", muster_oa: "vertrag", ersetzt: "vertrag", ir: "vertrag", ir_organizer: "vertrag",
  befugnisse: "vertrag", vollmacht: "vertrag", weisung: "vertrag", vertrag: "vertrag", bank_vertrag: "vertrag", kapital: "vertrag",
  rechnung: "rechnung", kontoauszug: "rechnung", einkommen: "rechnung",
  ss4: "formular", steuer: "formular", jahresbericht: "formular", registerauszug: "formular", gesellschafterliste: "formular",
  reisepass: "pass", personalausweis: "ausweis", gruendungsmappe: "mappe",
};
const ZEILEN = (von: number, bis: number, schritt: number, x = 9, lang = 42) => {
  const d: string[] = [];
  for (let y = von, i = 0; y <= bis; y += schritt, i++) d.push(`M${x} ${y}h${i % 3 === 2 ? Math.round(lang * 0.72) : lang}`);
  return d.join("");
};
const INHALT: Record<Papierart, ReactNode> = {
  urkunde: <><rect className="pr" x="5.5" y="5.5" width="49" height="67" rx="1" /><path className="pd" d="M18 18h24" /><path className="pl" d="M22 24h16M13 33h34M16 38h28M13 43h34" />
    <circle className="ps" cx="30" cy="58" r="7.5" /><circle className="pr" cx="30" cy="58" r="5" /></>,
  brief: <><circle className="pr" cx="13" cy="13" r="4.5" /><path className="pl" d="M22 11h20M22 15h13M9 27h18M9 31h13" /><path className="pd" d="M9 41h25" /><path className="pl" d={ZEILEN(48, 66, 4.5)} /></>,
  vertrag: <><path className="pd" d="M9 13h27" /><path className="pl" d={ZEILEN(22, 52, 5)} /><path className="pr" d="M9 68h17M34 68h17" /><path className="pu" d="M11 66c3-7 5-6 4-1 2-4 4-5 5-2 1-2 2-2 4-1" /></>,
  rechnung: <><path className="pd" d="M9 13h16" /><path className="pl" d="M40 13h11M40 17h11M9 30h20M43 30h8M9 37h24M45 37h6M9 44h17M43 44h8" /><path className="pr" d="M9 51h42" /><path className="pd" d="M37 58h14" /></>,
  formular: <><path className="pd" d="M9 13h13" /><path className="pl" d="M28 13h23" /><path className="pr" d="M9 20h42v46H9zM9 29h42M9 38h42M9 47h42M9 56h42M30 20v18M36 47v19" /><path className="pl" d="M12 25h9M33 25h10M12 34h13M12 43h22M12 52h15" /></>,
  pass: <><rect className="pn" x=".5" y=".5" width="59" height="77" rx="4" /><circle className="ph" cx="30" cy="34" r="10" /><path className="ph" d="M20 34h20M30 24c-5 6-5 14 0 20M30 24c5 6 5 14 0 20M17 13h26M21 60h18" /></>,
  ausweis: <><rect className="pr" x="6" y="22" width="48" height="31" rx="3" /><circle className="ps" cx="17" cy="34" r="4" /><path className="ps" d="M10 47c1-5 3.5-7 7-7s6 2 7 7z" /><path className="pl" d="M30 32h18M30 37h14M30 42h18" /></>,
  mappe: <><path className="pm" d="M.5 12a4 4 0 0 1 4-4h15l5 6h31a4 4 0 0 1 4 4v56a3.5 3.5 0 0 1-3.5 3.5h-52A3.5 3.5 0 0 1 .5 74z" /><path className="pr" d="M.5 24h59" /><path className="pd" d="M9 36h20" /><path className="pl" d="M9 42h13" /></>,
  blatt: <><path className="pd" d="M9 15h24" /><path className="pl" d={ZEILEN(25, 62, 5.3)} /></>,
};
function Papier({ art }: { art: Papierart }) {
  return (
    <svg className={`tk-papier tk-papier-${art}`} viewBox="0 0 60 78" width="52" height="68" fill="none" aria-hidden="true">
      {art !== "pass" && art !== "mappe" && <path className="pp" d="M3 .5h43L59.5 14v61a2.5 2.5 0 0 1-2.5 2.5H3A2.5 2.5 0 0 1 .5 75V3A2.5 2.5 0 0 1 3 .5z" />}
      {INHALT[art]}
      {art !== "pass" && art !== "mappe" && art !== "urkunde" && <path className="pe" d="M46 .5V12a2 2 0 0 0 2 2h11.5z" />}
    </svg>
  );
}

// E-592: Rang je Dokument (Schlüssel der Erklärung) — so stehen in jeder Gruppe die wichtigsten Papiere oben.
const RANG: Record<string, number> = {
  certificate: 1, articles: 1, gruendungsurkunde: 1, oa_unterschrieben: 2, cp575: 3, ein_fax: 4, ein_blatt: 5, ein_brief: 5, itin: 6,
  gruendungsmappe: 7, membership: 8, ir: 9, ir_organizer: 10, oa: 11, oa_art: 11, vertrag: 1, rechnung: 2,
};
const rang = (k: TresorKarte) => RANG[k.erkl.schluessel] ?? 50;

function Karte({ k, in: gruppe, texte, offen, setOffen }: { k: TresorKarte; in: string; texte: TresorTexte; offen: boolean; setOffen: (v: boolean) => void }) {
  const id = useId();
  const fein = useRef(false);
  useEffect(() => { fein.current = typeof window !== "undefined" && !!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches; }, []);
  const titel = tresorKurzTitel(k.titel);
  // Sagt der Titel schon, was es ist („Reisepass“), oder die Gruppe („Nachweise …“), steht die Art nicht noch einmal darunter.
  const typ = [titel, gruppe].some((x) => x.toLowerCase().includes(k.erkl.typ.toLowerCase())) ? "" : k.erkl.typ;
  return (
    <article className={`tk-karte${offen ? " tk-offen" : ""}${k.erkl.archiv ? " tk-archiv" : ""}`} data-fiaon="tresor-karte">
      <Papier art={PAPIER_JE_DOK[k.erkl.schluessel] ?? "blatt"} />
      <div className="tk-text">
        <a className="tk-titel" href={k.href} target="_blank" rel="noopener">{titel}</a>
        {(typ || k.unter) && <small className="tk-unter">{[typ, k.unter].filter(Boolean).join(" · ")}</small>}
      </div>
      {/* Archiv-Stücke tragen keine Marke („Neu“ soll den Blick nicht auf eine Vorlage lenken). */}
      {k.marke && !k.erkl.archiv && <span className={`gp-marke ${k.marke.ton}`}>{k.marke.text}</span>}
      <div className="tk-wege">
        {k.aktion
          ? <button type="button" className="gp-knopf klein" onClick={k.aktion.los}>{k.aktion.text}</button>
          : <a className="tk-oeffnen" href={k.href} target="_blank" rel="noopener" aria-label={`${titel} · ${texte.oeffnen}`}>{texte.oeffnen}</a>}
        <div className="tk-info-wrap"
             onMouseEnter={() => { if (fein.current) setOffen(true); }}
             onMouseLeave={() => { if (fein.current) setOffen(false); }}>
          <button type="button" className="tk-info" aria-expanded={offen} aria-describedby={offen ? id : undefined} aria-label={texte.info(titel)}
                  onClick={(e) => { e.stopPropagation(); setOffen(fein.current || !offen); /* Mit der Maus ist es schon offen: Der Klick hält es, er schließt es nicht. */ }}
                  onFocus={() => { if (fein.current) setOffen(true); }}
                  onBlur={() => { if (fein.current) setOffen(false); }}
                  data-fiaon="tresor-erklaeren">
            <span aria-hidden="true">i</span>
          </button>
          <div id={id} role="tooltip" className="tk-pop" aria-hidden={!offen}>
            <b>{texte.was}</b>
            <p>{k.erkl.was}</p>
            <b>{texte.wofuer}</b>
            <p>{k.erkl.wofuer}</p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function TresorKarten({ karten, gruppen, mappe, texte, leer }: {
  karten: TresorKarte[]; gruppen: TresorGruppe[]; mappe: string; texte: TresorTexte; leer?: ReactNode;
}) {
  const [offen, setOffen] = useState<string | null>(null);
  const [archivAuf, setArchivAuf] = useState(false);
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
  const karte = (k: TresorKarte) => <Karte key={k.key} k={k} in={gruppen.find((g) => g.key === k.gruppe)?.titel ?? ""} texte={texte} offen={offen === k.key} setOffen={(v) => setOffen(v ? k.key : null)} />;

  if (!aktiv.length && !archiv.length) return <div className="tk-wurzel">{leer}</div>;
  return (
    <div className="tk-wurzel" data-fiaon="tresor-karten">
      {reihen.map(({ g, liste }) => (
        <section key={g.key} className="tk-gruppe" aria-labelledby={`tk-g-${g.key}`}>
          <header className="tk-gruppe-kopf">
            <h2 id={`tk-g-${g.key}`}>{g.titel}</h2>
            {g.text && <p>{g.text}</p>}
          </header>
          <div className="tk-raster">{liste.map(karte)}</div>
        </section>
      ))}
      {archiv.length > 0 && (
        <section className={`tk-gruppe tk-archivgruppe${archivAuf ? " auf" : ""}`} aria-labelledby="tk-g-archiv">
          <header className="tk-gruppe-kopf">
            <h2 id="tk-g-archiv">{texte.archivTitel}</h2>
            <p>{texte.archivText}</p>
          </header>
          <div>
            <button type="button" className="tk-archiv-schalter" aria-expanded={archivAuf} onClick={() => setArchivAuf(!archivAuf)} data-fiaon="tresor-archiv">{archivAuf ? texte.archivVerbergen : texte.archivZeigen(archiv.length)}</button>
            {/* Erst beim Aufklappen gerendert — eingeklappt ist nichts davon per Tastatur erreichbar. */}
            {archivAuf && <div className="tk-raster tk-archiv-inhalt">{archiv.map(karte)}</div>}
          </div>
        </section>
      )}
    </div>
  );
}
