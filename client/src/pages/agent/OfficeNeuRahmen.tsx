// ═══════════════════════════════════════════════════════════════════════════
// DER NEUE RAHMEN DES OFFICE (E-567, 09.12.2026) — nur in der NEUEN Ansicht
//
// Justin: „Mischung aus B und C … JEDE Seite … ALLES muss übersichtlich sein … jeder Knopf, jedes Eingabefeld …
// achte auch auf Scrollfehler (unten bestätigt, oben stand die Meldung, es wurde nicht nach oben gescrollt)“.
//
// · Leiste links (Rechner): alle Räume wie bisher, in Gruppen; was für FIAON Global nicht gebraucht wird, liegt
//   eingeklappt unter „Privat (alt)“ — erreichbar, nicht weg. Oben die Suche (⌘K / Strg+K), unten Person, Präsenz,
//   Ansicht, Einführung, Abmelden.
// · Handy: ein Kopf (Marke, Suche, Menü) — nichts klebt über dem Inhalt; das Menü kommt als Blatt von unten.
// · MELDUNGEN stehen IMMER im sichtbaren Bild (unten am Rechner, oben am Handy), egal wohin gescrollt ist:
//   useMeldung().melden("Gespeichert.") — dazu bleibt die Bestätigung an der Stelle, an der man geklickt hat.
// · Räume, die noch nicht umgebaut sind, laufen unverändert in ihrer dunklen Fläche (AltRaum) im neuen Rahmen.
// E-567 (22.12., Justin: „ALLES einheitlich … nichts mehr Blaues“): Dieser Rahmen gilt jetzt für JEDES Konto — auch
// ohne Global-Rolle und in der „Alten Ansicht“ (dort zeigt die Leiste alle Räume, der Schalter führt zurück).
// ═══════════════════════════════════════════════════════════════════════════
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Search, Menu, X, LogOut, Compass, PanelLeftClose, PanelLeftOpen, RefreshCw } from "lucide-react";
import type { Raum } from "./OfficeShell";
import { START_TEXT } from "@shared/fiaon-global-start";
import { standbildMerken, standbildAus } from "./OfficeStandbild";
import "@/styles/office-neu.css";
import "@/styles/office-bausteine.css";
import "@/styles/office-raum-gemeinsam.css";

// ── Meldungen ────────────────────────────────────────────────────────────────
export type MeldungArt = "gut" | "fehler";
interface Meldung { id: number; text: string; art: MeldungArt; geht: boolean }
const MeldungCtx = createContext<(text: string, art?: MeldungArt) => void>(() => {});
/** Eine Meldung, die immer im Bild steht — egal, wohin gescrollt ist (neuer Rahmen und — seit E-567 — auch die alte Ansicht). */
export const useMeldung = () => useContext(MeldungCtx);

/** Ein Satz bleibt 4,2 Sekunden stehen, ein Fehler 7. Längere Meldungen so lange, wie man zum Lesen braucht (höchstens 14). */
const lesezeit = (text: string, art: MeldungArt): number => Math.min(14_000, Math.max(art === "fehler" ? 7000 : 4200, text.length * 55));

/** E-567: Meldungen auch in der ALTEN Ansicht. Umgebaute Räume melden über useMeldung(); ohne Anbieter blieb dort jede
 *  Meldung unsichtbar (die Bau-Prüfer haben es gefunden — viele Privat-Mitarbeiter arbeiten in der alten Ansicht). */
export function MeldungAnbieter({ children }: { children: ReactNode }) {
  const [meldungen, setMeldungen] = useState<Meldung[]>([]);
  const naechste = useRef(1);
  const schliessen = useCallback((id: number) => {
    setMeldungen((l) => l.map((m) => (m.id === id ? { ...m, geht: true } : m)));
    window.setTimeout(() => setMeldungen((l) => l.filter((m) => m.id !== id)), 320);
  }, []);
  const melden = useCallback((text: string, art: MeldungArt = "gut") => {
    const id = naechste.current++;
    setMeldungen((l) => [...(art === "gut" ? l.filter((m) => m.art !== "fehler") : l).slice(-2), { id, text, art, geht: false }]);
    window.setTimeout(() => schliessen(id), lesezeit(text, art));
  }, [schliessen]);
  return <MeldungCtx.Provider value={melden}>{children}<Meldungen liste={meldungen} schliessen={schliessen} /></MeldungCtx.Provider>;
}

function Meldungen({ liste, schliessen }: { liste: Meldung[]; schliessen: (id: number) => void }) {
  return (
    <div className="on-meldungen" role="status" aria-live="polite">
      {liste.map((m) => (
        <div key={m.id} className={`on-meldung${m.art === "fehler" ? " fehler" : ""}${m.geht ? " geht" : ""}`}>
          <span className="on-meldung-zeichen" aria-hidden="true">
            {m.art === "fehler"
              ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 7v6M12 17h.01" /></svg>
              : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" /></svg>}
          </span>
          <span>{m.text}</span>
          <button type="button" aria-label="Meldung schließen" onClick={() => schliessen(m.id)}>×</button>
        </div>
      ))}
    </div>
  );
}

// ── Die Suche ⌘K ─────────────────────────────────────────────────────────────
interface Treffer { key: string; titel: string; unter: string; href?: string; tun?: () => void; Icon?: any; gruppe: string }
function Suche({ eintraege, zu }: { eintraege: Treffer[]; zu: () => void }) {
  const [q, setQ] = useState("");
  const [an, setAn] = useState(0);
  const [, navigate] = useLocation();
  const feld = useRef<HTMLInputElement>(null);
  useEffect(() => { feld.current?.focus(); }, []);
  const liste = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return eintraege;
    return eintraege.filter((e) => `${e.titel} ${e.unter}`.toLowerCase().includes(t));
  }, [q, eintraege]);
  useEffect(() => { setAn(0); }, [q]);
  const waehlen = (e: Treffer | undefined) => {
    if (!e) return;
    zu();
    if (e.tun) e.tun(); else if (e.href) navigate(e.href);
  };
  const taste = (ev: React.KeyboardEvent) => {
    if (ev.key === "ArrowDown") { ev.preventDefault(); setAn((i) => Math.min(liste.length - 1, i + 1)); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); setAn((i) => Math.max(0, i - 1)); }
    else if (ev.key === "Enter") { ev.preventDefault(); waehlen(liste[an]); }
    else if (ev.key === "Escape") { ev.preventDefault(); zu(); }
  };
  let gruppe = "";
  return (
    <>
      <div className="on-schleier" onClick={zu} aria-hidden="true" />
      <div className="on-suche" role="dialog" aria-modal="true" aria-label="Suchen">
        <div className="on-suche-feld">
          <Search size={18} aria-hidden="true" />
          <input ref={feld} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={taste} placeholder="Raum oder Funktion suchen …" aria-label="Suchbegriff" />
          <button type="button" className="on-rund" onClick={zu} aria-label="Suche schließen"><X size={16} /></button>
        </div>
        <div className="on-suche-liste" role="listbox" aria-label="Treffer">
          {liste.length === 0 && <p className="on-suche-leer">Nichts gefunden. Versuch ein anderes Wort – zum Beispiel „Kalender“ oder „Akte“.</p>}
          {liste.map((e, i) => {
            const kopf = e.gruppe !== gruppe ? (gruppe = e.gruppe) : null;
            return (
              <div key={e.key}>
                {kopf && <div className="on-suche-gruppe">{kopf}</div>}
                <button type="button" role="option" aria-selected={i === an} className={`on-suche-treffer${i === an ? " an" : ""}`} onMouseEnter={() => setAn(i)} onClick={() => waehlen(e)}>
                  {e.Icon ? <e.Icon size={18} strokeWidth={1.75} aria-hidden="true" /> : <span style={{ width: 18 }} />}
                  <span>{e.titel}<small>{e.unter}</small></span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ── Der Rahmen ───────────────────────────────────────────────────────────────
export interface NeuRahmenProps {
  agent: { name: string; email?: string; avatar?: string | null };
  raeume: Raum[];
  privat: Raum[];
  aktivHref: string | null;
  zaehler: Record<string, number>;
  gruppen: Record<string, string>;
  praesenz: string;
  praesenzListe: { key: string; label: string; farbe: string }[];
  setPraesenz: (p: any) => void;
  logout: (e: React.MouseEvent) => void;
  banner?: ReactNode;
  /** E-567 (22.12.): `stand` = welche Ansicht gerade gilt. „global“/„alt“ zeigen den Schalter (in beide Richtungen);
   *  null = Konto ohne Global-Rolle — kein Schalter. Fehlt `stand`, gilt „global“ (wie bisher). */
  ansicht: { waehlen: (alt: boolean) => void; wechselt: boolean; fehler: boolean; stand?: "global" | "alt" | null };
  ohneMarke: (href: string) => boolean;
  /** Der Knopf „Aktualisieren“ (wie im alten Rahmen) — nur, wenn die Seite ihn anbietet. */
  onRefresh?: () => void;
  children: ReactNode;
  unten?: ReactNode;
}

export function NeuRahmen(p: NeuRahmenProps) {
  const [location] = useLocation();
  const [suche, setSuche] = useState(false);
  const [menue, setMenue] = useState(false);
  const [meldungen, setMeldungen] = useState<Meldung[]>([]);
  const naechste = useRef(1);

  const schliessen = useCallback((id: number) => {
    setMeldungen((l) => l.map((m) => (m.id === id ? { ...m, geht: true } : m)));
    window.setTimeout(() => setMeldungen((l) => l.filter((m) => m.id !== id)), 320);
  }, []);
  const melden = useCallback((text: string, art: MeldungArt = "gut") => {
    const id = naechste.current++;
    setMeldungen((l) => [...(art === "gut" ? l.filter((m) => m.art !== "fehler") : l).slice(-2), { id, text, art, geht: false }]);
    window.setTimeout(() => schliessen(id), lesezeit(text, art));
  }, [schliessen]);

  // Rundgang-Knopf und andere Teile werden außerhalb des Rahmens gezeichnet (Portal) — die Klasse am body gibt ihnen den Stil.
  useEffect(() => { document.body.classList.add("on-koerper"); return () => document.body.classList.remove("on-koerper"); }, []);
  // E-567: Standbild von Leiste + Handy-Kopf für den Raumwechsel (OfficeStandbild.tsx) — nach jedem Zeichnen frisch.
  // E-567: Leiste einklappen (wie im alten Rahmen, derselbe Merker) — dann nur Zeichen, Namen als Tooltip.
  const [eng, setEng] = useState(() => { try { return localStorage.getItem("fiaon_office_leiste") === "zu"; } catch { return false; } });
  useEffect(() => { try { localStorage.setItem("fiaon_office_leiste", eng ? "zu" : "auf"); } catch { /* egal */ } }, [eng]);
  const leisteRef = useRef<HTMLElement>(null);
  const kopfRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => { standbildMerken(standbildAus(leisteRef.current, kopfRef.current, eng)); });
  // ⌘K / Strg+K öffnet die Suche, überall im neuen Office.
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSuche((s) => !s); }
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, []);
  // Ortswechsel: Menü zu, Suche zu, und oben anfangen — ein neuer Raum beginnt nie mitten auf der Seite.
  const vorher = useRef(location);
  useEffect(() => {
    if (vorher.current === location) return;
    vorher.current = location;
    setMenue(false); setSuche(false);
    // Unteradresse im selben Raum (z. B. Wallet-Reiter): der Raum entscheidet selbst über den Bildlauf.
    // Ein NEUER Raum beginnt oben — das macht die Hülle beim ersten Zeichnen (OfficeShell, obenAnfangen).
  }, [location]);
  useEffect(() => {
    if (!menue) return;
    const r = document.documentElement; const vor = r.style.overflow; r.style.overflow = "hidden";
    return () => { r.style.overflow = vor; };
  }, [menue]);

  const initialen = String(p.agent.name || "?").split(/\s+/).map((t) => t[0]).join("").slice(0, 2).toUpperCase();
  const pr = p.praesenzListe.find((x) => x.key === p.praesenz) ?? p.praesenzListe[0];

  const punkt = (r: Raum) => {
    const an = p.aktivHref === r.href;
    const b = r.badge && !p.ohneMarke(r.href) ? p.zaehler[r.badge] || 0 : 0;
    return (
      <Link key={r.href} href={r.href} className={`on-punkt${an ? " an" : ""}`} aria-current={an ? "page" : undefined} title={r.label}>
        <r.Icon size={18} strokeWidth={1.75} aria-hidden="true" /><span>{r.label}</span>{b > 0 && <em>{b}</em>}
      </Link>
    );
  };
  const liste = (
    <>
      {(["arbeit", "team", "ich", "mehr"] as Raum["gruppe"][]).map((g) => {
        const l = p.raeume.filter((r) => r.gruppe === g);
        if (!l.length) return null;
        return (
          <div key={g} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {p.gruppen[g] && <div className="on-gruppe-titel">{p.gruppen[g]}</div>}
            {l.map(punkt)}
          </div>
        );
      })}
      {p.privat.length > 0 && (
        <details className="on-zu" open={p.privat.some((r) => r.href === p.aktivHref)}>
          <summary>Privat (alt) <i aria-hidden="true">›</i></summary>
          <p className="on-zu-satz">Räume aus dem Privatkunden-Geschäft – alles noch da.</p>
          {p.privat.map(punkt)}
        </details>
      )}
    </>
  );
  // E-567 (22.12.): Der Rahmen gilt jetzt für ALLE — auch in der alten Ansicht. Der Schalter zeigt, was gilt, und führt
  // in beide Richtungen. Konten ohne Global-Rolle (stand null) sehen keinen Schalter (wie im alten Rahmen).
  const ansichtStand = p.ansicht.stand === undefined ? "global" : p.ansicht.stand;
  const imAlten = ansichtStand === "alt";
  const ansichtKnoepfe = (
    <>
      <button type="button" aria-pressed={!imAlten} disabled={p.ansicht.wechselt} title={START_TEXT.schalterNeu} onClick={() => { if (imAlten) p.ansicht.waehlen(false); }}>{START_TEXT.schalterNeu}</button>
      <button type="button" aria-pressed={imAlten} disabled={p.ansicht.wechselt} title={START_TEXT.schalterAlt} onClick={() => { if (!imAlten) p.ansicht.waehlen(true); }}>{START_TEXT.schalterAlt}</button>
    </>
  );
  const ansichtSchalter = (
    <div className="on-segment" role="group" aria-label={START_TEXT.schalterTitel}>{ansichtKnoepfe}</div>
  );
  const ich = (
    <div className="on-ich">
      <Link href="/agent/more/profil" className="on-gesicht" title="Profil">{p.agent.avatar ? <img src={p.agent.avatar} alt="" /> : initialen}</Link>
      <div style={{ minWidth: 0, flex: 1 }}>
        <b>{p.agent.name}</b>
        <label className="on-praesenz"><i style={{ background: pr?.farbe }} aria-hidden="true" />
          <span className="on-nur-leser">Präsenz</span>
          <select value={p.praesenz} onChange={(e) => p.setPraesenz(e.target.value)}>{p.praesenzListe.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}</select>
        </label>
      </div>
      <button type="button" className="on-rund" title="Abmelden" aria-label="Abmelden" onClick={p.logout}><LogOut size={15} /></button>
    </div>
  );
  const einfuehrung = () => { setMenue(false); window.dispatchEvent(new CustomEvent("fiaon-einfuehrung-starten")); };

  const eintraege: Treffer[] = useMemo(() => [
    ...p.raeume.map((r) => ({ key: r.href, titel: r.label, unter: p.gruppen[r.gruppe] || "Mehr", href: r.href, Icon: r.Icon, gruppe: "Räume" })),
    ...p.privat.map((r) => ({ key: r.href, titel: r.label, unter: "Privat (alt)", href: r.href, Icon: r.Icon, gruppe: "Privat (alt)" })),
    { key: "tun-einfuehrung", titel: "Einführung starten", unter: "Das Office in zwei Minuten erklärt", tun: einfuehrung, Icon: Compass, gruppe: "Aktionen" },
    ...(ansichtStand === "global" ? [{ key: "tun-alt", titel: START_TEXT.schalterAlt, unter: "Zur bisherigen Startseite wechseln", tun: () => p.ansicht.waehlen(true), gruppe: "Aktionen" }] : []),
    ...(ansichtStand === "alt" ? [{ key: "tun-neu", titel: START_TEXT.schalterNeu, unter: "Zurück zu deinem Tag für FIAON Global", tun: () => p.ansicht.waehlen(false), gruppe: "Aktionen" }] : []),
    ...(p.onRefresh ? [{ key: "tun-aktualisieren", titel: "Aktualisieren", unter: "Die Zahlen dieser Seite neu laden", tun: p.onRefresh, gruppe: "Aktionen" }] : []),
  ], [p.raeume, p.privat, p.gruppen, ansichtStand, p.onRefresh]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <MeldungCtx.Provider value={melden}>
      <div className={`on${eng ? " eng" : ""}`} data-fiaon="office-neu">
        <aside className="on-leiste" aria-label="Räume" ref={leisteRef}>
          <div className="on-leiste-kopf">
            <Link href="/agent/start" className="on-marke" aria-label="FIAON Office – Startseite"><b>FIAON</b><span>OFFICE</span></Link>
            <button type="button" className="on-klapp" onClick={() => setEng(!eng)} aria-expanded={!eng}
                    aria-label={eng ? "Leiste ausklappen" : "Leiste einklappen"} title={eng ? "Leiste ausklappen" : "Leiste einklappen"}>
              {eng ? <PanelLeftOpen size={16} strokeWidth={1.75} aria-hidden="true" /> : <PanelLeftClose size={16} strokeWidth={1.75} aria-hidden="true" />}
            </button>
          </div>
          <button type="button" className="on-suche-knopf" onClick={() => setSuche(true)} aria-label="Suchen (⌘K)"><Search size={15} aria-hidden="true" />Suchen<kbd>⌘K</kbd></button>
          <nav className="on-leiste-liste" aria-label="Räume">{liste}</nav>
          <div className="on-fuss">
            {ich}
            {ansichtStand && (
              <div className="on-fuss-ansicht" style={{ display: "flex", flexDirection: "column", gap: 6, padding: "0 4px" }}>
                <span className="on-gruppe-titel" style={{ padding: "4px 2px 0" }}>{START_TEXT.schalterTitel}</span>
                {ansichtSchalter}
                {p.ansicht.fehler && <small style={{ color: "#c03a3f", fontSize: 12 }} role="alert">{START_TEXT.wechselFehler}</small>}
              </div>
            )}
            <div className="on-fuss-zeile">
              <button type="button" className="on-leise-knopf klein" onClick={einfuehrung} title="Einführung" aria-label="Einführung"><Compass size={15} aria-hidden="true" /><span>Einführung</span></button>
              {p.onRefresh && <button type="button" className="on-leise-knopf klein" onClick={p.onRefresh} title="Aktualisieren" aria-label="Aktualisieren"><RefreshCw size={15} aria-hidden="true" /><span>Aktualisieren</span></button>}
            </div>
          </div>
        </aside>

        <div style={{ minWidth: 0 }}>
          <header className="on-kopf" ref={kopfRef}>
            <Link href="/agent/start" className="on-marke" aria-label="FIAON Office – Startseite"><b>FIAON</b><span>OFFICE</span></Link>
            <button type="button" className="on-rund" onClick={() => setSuche(true)} aria-label="Suchen"><Search size={18} /></button>
            <button type="button" className="on-rund" onClick={() => setMenue(true)} aria-label="Menü öffnen" aria-expanded={menue}><Menu size={19} /></button>
          </header>
          {p.banner}
          <main className="on-inhalt" id="inhalt">{p.children}</main>
        </div>

        {menue && (
          <>
            <div className="on-schleier" onClick={() => setMenue(false)} aria-hidden="true" />
            <div className="on-blatt" role="dialog" aria-modal="true" aria-label="Räume">
              <div className="on-blatt-griff" aria-hidden="true" />
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 4px 10px" }}>
                {ich}
                <button type="button" className="on-rund" onClick={() => setMenue(false)} aria-label="Menü schließen" style={{ width: 44, height: 44, flexBasis: 44 }}><X size={18} /></button>
              </div>
              <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>{liste}</nav>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--on-linie)" }}>
                {ansichtStand && (
                  <>
                    <span className="on-gruppe-titel" style={{ padding: "0 4px" }}>{START_TEXT.schalterTitel}</span>
                    <div className="on-segment gross" role="group" aria-label={START_TEXT.schalterTitel}>{ansichtKnoepfe}</div>
                    {p.ansicht.fehler && <small style={{ color: "#c03a3f", fontSize: 12, padding: "0 4px" }} role="alert">{START_TEXT.wechselFehler}</small>}
                  </>
                )}
                <button type="button" className="on-leise-knopf" style={{ minHeight: 46 }} onClick={einfuehrung}><Compass size={16} aria-hidden="true" />Einführung</button>
                {p.onRefresh && <button type="button" className="on-leise-knopf" style={{ minHeight: 46 }} onClick={() => { setMenue(false); p.onRefresh?.(); }}><RefreshCw size={16} aria-hidden="true" />Aktualisieren</button>}
              </div>
            </div>
          </>
        )}
        {suche && <Suche eintraege={eintraege} zu={() => setSuche(false)} />}
        <Meldungen liste={meldungen} schliessen={schliessen} />
        {p.unten}
      </div>
    </MeldungCtx.Provider>
  );
}

/** Ein Raum, der noch nicht umgebaut ist: unverändert in seiner dunklen Fläche, im neuen Rahmen. */
export function AltRaum({ szene, dunkel, voll, aus = false, children }: { szene: string; dunkel: boolean; voll: boolean; aus?: boolean; children: ReactNode }) {
  // E-567: IMMER dieselben drei Ebenen — sonst hängte React die Seite neu ein, sobald sie neu(true) meldet oder dunkel(true)
  // setzt (Daten doppelt geladen, Eingaben weg). Ist die Seite schon neu (aus) bzw. dunkel, wirken die Ebenen nicht (display:contents).
  return (
    <div className={aus ? "on-alt-aus" : `of on-alt szene-${szene}${dunkel ? " dunkel" : ""}${voll ? " voll" : ""}`}>
      <div className={aus ? "on-alt-aus" : `of-inhalt${dunkel ? " dunkel" : ""}`}>
        <div className={aus || dunkel ? "on-alt-aus" : "of-flaeche"}>{children}</div>
      </div>
    </div>
  );
}
