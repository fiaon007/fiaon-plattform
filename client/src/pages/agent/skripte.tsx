import { useState, useEffect, useMemo, useCallback, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { FileText, Search, ChevronLeft, ExternalLink, X } from "lucide-react";
import { AgentShell, api, fmtD } from "./shared";
import { useNeueSeite, useMeldung, Seite, istHandy } from "./office-neu/bausteine";
import { AcademyKopf, useIstLeitung, LadeFehler, Skelett, obenInsBild, zurZeile } from "./academy/raum";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import "@/styles/office-rundgang.css";

// ============================================================================
// /agent/skripte (I2) — durchsuchbare, nach Kategorie gruppierte Leitfäden.
// Rich-Text direkt lesbar, PDFs im Viewer (neuer Tab).
// E-567 (09.12.2026): Reiter „Skripte“ der Academy im neuen Office-Stil — B: links Suche und Liste nach Bereich,
// rechts das gewählte Skript mit „PDF öffnen“. Laden, Fehler (mit „Nochmal laden“) und „noch keine Skripte“ sind
// klar getrennt; die Suche liest nur den Text, nicht den HTML-Quelltext. Am Handy: Liste → Skript mit „Zurück“.
// ============================================================================

interface Script {
  id: number;
  title: string;
  category: string;
  content_html: string | null;
  file_name: string | null;
  updated_at: string;
}

export default function AgentSkriptePage() {
  return (
    <AgentShell>
      <SkripteContent />
    </AgentShell>
  );
}

/** Nur der lesbare Text (ohne Tags) — sonst findet „strong“ fast jedes Skript. */
const nurText = (html: string | null) => (html || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").toLowerCase();

function SkripteContent() {
  useNeueSeite("Academy");
  const melden = useMeldung();
  const leitung = useIstLeitung();
  const [scripts, setScripts] = useState<Script[]>([]);
  const [loading, setLoading] = useState(true);
  const [fehler, setFehler] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [mobilAkte, setMobilAkte] = useState(false);
  const akteRef = useRef<HTMLDivElement>(null);
  const sucheRef = useRef<HTMLInputElement>(null);

  const laden = useCallback(() => {
    setLoading(true); setFehler(null);
    return api("/agent/scripts")
      .then((r) => {
        if (r.ok) setScripts(r.json.data);
        else setFehler(String(r.json?.error || "Die Skripte ließen sich gerade nicht laden."));
        setLoading(false);
      })
      .catch(() => { setFehler("Keine Verbindung zum Server."); setLoading(false); melden("Keine Verbindung zum Server – die Skripte sind nicht geladen.", "fehler"); });
  }, [melden]);
  useEffect(() => { laden(); }, [laden]);

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? scripts.filter((s) => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || nurText(s.content_html).includes(q))
      : scripts;
    const map = new Map<string, Script[]>();
    for (const s of filtered) {
      if (!map.has(s.category)) map.set(s.category, []);
      map.get(s.category)!.push(s);
    }
    return Array.from(map.entries());
  }, [scripts, search]);
  const sichtbar = useMemo(() => grouped.flatMap(([, l]) => l), [grouped]);
  // Ist das gewählte Skript durch die Suche weg, rückt das erste sichtbare nach — die Akte springt nie ins Leere.
  const aktiv = sichtbar.find((s) => s.id === gewaehlt) ?? sichtbar[0] ?? null;

  const waehlen = (id: number) => {
    setGewaehlt(id);
    if (istHandy()) setMobilAkte(true);
    requestAnimationFrame(() => obenInsBild(akteRef.current));
  };
  const tasten = (e: ReactKeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = sichtbar.findIndex((s) => s.id === aktiv?.id);
    const n = sichtbar[Math.max(0, Math.min(sichtbar.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    if (n) { setGewaehlt(n.id); document.getElementById(`r-academy-skript-${n.id}`)?.focus(); }
  };

  return (
    <Seite className="r-academy r-academy-skripte">
      <AcademyKopf aktiv="skripte" leitung={leitung} auge="Academy · Skripte" titel="Skripte"
                   unter="Die Gesprächsleitfäden der Leitung – zum Nachlesen vor dem Anruf, mit PDF. Die Kurzfassungen zum Kopieren stehen unter „Leitfäden“." />
      {fehler && <LadeFehler text={fehler} nochmal={laden} laedt={loading} />}

      {/* .sk-liste: Ziel des Skripte-Rundgangs (rundgaenge.ts) — an der ganzen Arbeitsfläche, die IMMER sichtbar ist
          (am Handy ist bei offenem Skript die Listenspalte ausgeblendet; dort zeigte der Rundgang sonst ins Leere). */}
      <section className={`on-arbeitsplatz r-academy-platz sk-liste${mobilAkte ? " akte-offen" : ""}`} aria-label="Skripte">
        <div className="on-arbeitsplatz-liste r-academy-liste">
          <label className="on-suchfeld r-academy-suche">
            <Search size={15} strokeWidth={1.8} aria-hidden="true" />
            <span className="on-nur-leser">Skripte durchsuchen</span>
            <input ref={sucheRef} type="search" aria-label="Skripte durchsuchen" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Suchen in Titel, Bereich oder Text …" />
            {/* Eigenes graues ×: das eingebaute des Browsers ist blau (und am Handy winzig). */}
            {search && <button type="button" className="r-academy-suche-leeren" aria-label="Suche leeren" title="Suche leeren" onClick={() => { setSearch(""); sucheRef.current?.focus(); }}><X size={14} aria-hidden="true" /></button>}
          </label>
          {loading && !scripts.length ? <Skelett zeilen={4} hoehe={52} />
            : fehler && !scripts.length ? <p className="r-academy-leise r-academy-liste-leer">Die Liste ist leer, weil sie nicht geladen werden konnte. Oben: „Nochmal laden“.</p>
            : grouped.length === 0 ? (
              // Kein Haken (der heißt „erledigt“): ein Blatt, wenn es noch nichts gibt — eine Lupe, wenn die Suche nichts findet.
              <div className="on-leer r-academy-leer">
                <span className="on-leer-zeichen" aria-hidden="true">{search ? <Search size={18} strokeWidth={1.75} /> : <FileText size={18} strokeWidth={1.75} />}</span>
                <b>{search ? "Keine Treffer." : "Noch keine Skripte hinterlegt."}</b>
                <p>{search ? `Zu „${search.trim()}“ steht nichts in Titel, Bereich oder Text.` : "Sobald die Leitung ein Skript hochlädt, steht es hier. Bis dahin helfen dir die Kurzfassungen unter „Leitfäden“."}</p>
                {search && <button type="button" className="on-leise-knopf klein" onClick={() => setSearch("")}>Suche leeren</button>}
              </div>
            ) : (
              <div className="r-academy-skgruppen" role="listbox" aria-label="Skripte nach Bereich" onKeyDown={tasten}>
                {grouped.map(([category, items]) => (
                  <div key={category} role="group" aria-label={category} className="r-academy-skgruppe">
                    <h2 className="r-academy-gruppe-titel">{category}<span>{items.length}</span></h2>
                    {items.map((s, i) => {
                      const an = s.id === aktiv?.id;
                      return (
                        <button key={s.id} id={`r-academy-skript-${s.id}`} type="button" role="option" aria-selected={an} tabIndex={an ? 0 : -1}
                                className={`on-zeile r-academy-kzeile${an ? " an" : ""}`} style={{ ["--i" as any]: i }} onClick={() => waehlen(s.id)}>
                          <span className="r-academy-nr klein" aria-hidden="true"><FileText size={15} strokeWidth={1.7} /></span>
                          <span className="on-zeile-text"><b>{s.title}</b><small>Stand {fmtD(s.updated_at)}{s.file_name ? " · mit PDF" : ""}</small></span>
                          <span className="on-zeile-pfeil" aria-hidden="true">›</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
        </div>

        <div className="on-arbeitsplatz-akte r-academy-akte" ref={akteRef} aria-live="polite">
          <button type="button" className="r-academy-zurueck r-academy-nur-handy" onClick={() => { setMobilAkte(false); if (aktiv) zurZeile(`r-academy-skript-${aktiv.id}`); }}><ChevronLeft size={16} aria-hidden="true" />Alle Skripte</button>
          {aktiv ? (
            <div className="r-academy-akte-innen on-akte-ein" key={aktiv.id}>
              <span className="r-academy-auge">{aktiv.category}</span>
              <h2 className="r-academy-akte-titel">{aktiv.title}</h2>
              <p className="r-academy-akte-text r-academy-leise">Stand {fmtD(aktiv.updated_at)}</p>
              {aktiv.file_name && (
                <div className="r-academy-knoepfe">
                  <a href={`/api/fiaon/agent/scripts/${aktiv.id}/file`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="on-knopf">
                    <ExternalLink size={15} aria-hidden="true" />PDF öffnen
                  </a>
                  <span className="r-academy-leise">{aktiv.file_name} · öffnet in einem neuen Tab</span>
                </div>
              )}
              {aktiv.content_html
                ? <div className="r-academy-skript-text" dangerouslySetInnerHTML={{ __html: aktiv.content_html }} />
                : <p className="r-academy-leise">Zu diesem Skript gibt es keinen Text hier – alles steht im PDF.</p>}
            </div>
          ) : (
            <div className="r-academy-akte-leer">
              {/* Was hier fehlt, sagt der Grund dazu: lädt noch · ließ sich nicht laden · gibt es noch nicht · passt nicht zur Suche. */}
              <div className="on-leer r-academy-leer">
                <span className="on-leer-zeichen" aria-hidden="true">{search.trim() && scripts.length ? <Search size={18} strokeWidth={1.75} /> : <FileText size={18} strokeWidth={1.75} />}</span>
                <b>{loading ? "Lädt …" : fehler ? "Noch nichts zu zeigen." : !scripts.length ? "Noch kein Skript da." : search.trim() ? "Kein Skript passt zur Suche." : "Wähl links ein Skript."}</b>
                <p>{fehler ? "Sobald die Liste geladen ist, steht hier das gewählte Skript – mit dem Knopf für das PDF."
                  : !scripts.length && !loading ? "Lädt die Leitung ein Skript hoch, steht hier der ganze Text."
                  : "Dann steht hier der ganze Text – und der Knopf für das PDF."}</p>
              </div>
            </div>
          )}
        </div>
      </section>
      {/* E-472 (09.12.2026): Rundgang je Raum (E-063) — auch für die Skripte, mit den neuen Leitfäden. */}
      <Rundgang raum="skripte" titel={RUNDGAENGE.skripte.titel} schritte={RUNDGAENGE.skripte.schritte} />
    </Seite>
  );
}
