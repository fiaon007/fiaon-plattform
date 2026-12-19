// ═══════════════════════════════════════════════════════════════════════════
// KONTO ERÖFFNEN · KREDITKARTE BEANTRAGEN — zwei Knöpfe in der Akte (E-606, 19.12.2026)
//
// Justin: „in der Akte bei den Klienten einen Button mit ‚Konto eröffnung‘ und wenn man
//          drauf klickt bekommt der Klient eine PERFEKT formatierte Mail von uns“ —
//          „Mercury Kreditkarte, Airwallex Konto … im Office gut hinterlegt und für den
//          Kunden klar kommuniziert“ — „niemand von uns wird da was tippen“.
//
// Ein Bauteil für Chefbüro (ton „chef“, hell) und Office (ton „office“, dunkle Bühne, ohne
// Blau-Verlauf). Zwei Karten mit je eigenem Status; ein Klick öffnet die fertige Mail als
// Vorschau (PC- und Handy-Breite), die englische Tätigkeit (schreibt die KI — nur lesen,
// Zähler, „neu erzeugen“), Firmendaten, Anhänge (gefunden / fehlt) und „Senden“ mit Rückfrage.
// Senden geht nur, wenn der Server „sendbar“ sagt — die Regeln prüft er (fiaon-global-konto-mail.ts).
//   basis   z. B. /api/fiaon/chef/global/mandate/REF  oder  /api/fiaon/agent/global/auftraege/REF
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { KONTO_PARTNER, kontoStatusSatz, type KontoAnbieter, type KontoStatus } from "@shared/fiaon-konto-partner";
import "@/styles/konto-knoepfe.css";

interface Feld { titel: string; wert: string | null; pflicht: boolean; hinweis?: string }
interface Anhang { art: string; titel: string; zusatz: string; pflicht: boolean; dokumentId: number | null; dateiname: string | null; groesse: number; fehlt: string | null }
interface Vorschau {
  anbieter: KontoAnbieter; betreff: string; html: string; an: string; kopie: string;
  felder: Feld[]; fehlend: string[]; hinweise: string[];
  taetigkeitDe: string | null; taetigkeitEn: string; taetigkeitZeichen: number; taetigkeitQuelle: "ki" | "vorlage"; taetigkeitMin: number;
  anhaenge: Anhang[]; anhangBytes: number; status: Record<KontoAnbieter, KontoStatus>; mercuryFrei: boolean; sendbar: boolean;
}
type Lage = { status: Record<KontoAnbieter, KontoStatus>; mercuryFrei: boolean; darfFreigeben: boolean };

async function holen(url: string, init?: { method?: "POST"; body?: unknown }): Promise<{ ok: boolean; status: number; j: any }> {
  try {
    const r = await fetch(url, {
      method: init?.method ?? "GET", credentials: "include",
      ...(init?.body !== undefined ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(init.body) } : {}),
    });
    const j = await r.json().catch(() => null);
    return { ok: r.ok && !!j?.ok, status: r.status, j };
  } catch { return { ok: false, status: 0, j: null }; }
}
const fehlerText = (r: { status: number; j: any }) => String(r.j?.error || (r.status === 403 ? "Dafür fehlt dir hier der Zugriff." : r.status === 0 ? "Keine Verbindung zum Server — es wurde nichts gesendet." : `Fehler ${r.status}`));

/** Berliner Tag TT.MM.JJJJ — Hausregel: Berliner Zeit nur über formatToParts. */
function berlinTag(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  const t = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(d).map((p) => [p.type, p.value]));
  return `${t.day}.${t.month}.${t.year}`;
}
const mb = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default function KontoKnoepfe({ basis, ton, freigabePfad, onGesendet }: {
  basis: string; ton: "chef" | "office";
  /** Nur im Chefbüro: wohin „Mercury freigeben“ schreibt (nur der Inhaber darf). */
  freigabePfad?: string;
  onGesendet?: () => void;
}) {
  const [lage, setLage] = useState<Lage | null>(null);
  const [lageFehler, setLageFehler] = useState<string | null>(null);
  const [offen, setOffen] = useState<KontoAnbieter | null>(null);
  const [meldung, setMeldung] = useState<{ text: string; gut: boolean } | null>(null);

  const laden = useCallback(async () => {
    const r = await holen(`${basis}/konto-mail`);
    if (r.ok) { setLage({ status: r.j.status, mercuryFrei: !!r.j.mercuryFrei, darfFreigeben: !!r.j.darfFreigeben }); setLageFehler(null); }
    else setLageFehler(fehlerText(r));
  }, [basis]);
  useEffect(() => { void laden(); }, [laden]);
  useEffect(() => { if (!meldung) return; const t = window.setTimeout(() => setMeldung(null), 7000); return () => window.clearTimeout(t); }, [meldung]);

  // 403 = diese Person pflegt Konto und Karte hier nicht (Back Office) — dann gibt es den Block nicht.
  if (lageFehler && /Zugriff|zuständige Person/.test(lageFehler)) return null;

  const freigeben = async () => {
    if (!freigabePfad) return;
    if (!window.confirm("Hat Mercury unsere Texte freigegeben? Dann ist der Knopf „Kreditkarte beantragen“ ab sofort in jeder Akte aktiv.")) return;
    const r = await holen(freigabePfad, { method: "POST", body: { an: true } });
    setMeldung({ text: r.ok ? String(r.j.meldung) : fehlerText(r), gut: r.ok });
    if (r.ok) void laden();
  };

  return (
    <section className={`kk kk-${ton}`} aria-label="Konto und Kreditkarte" data-fiaon="konto-knoepfe">
      <div className="kk-kopf">
        <span className="kk-auge">Konto &amp; Kreditkarte</span>
        <p>Ein Klick: Der Klient bekommt die fertige Mail mit Link, Firmendaten und Unterlagen.</p>
      </div>
      {lageFehler && <p className="kk-meldung schlecht" role="alert">{lageFehler} <button type="button" className="kk-link" onClick={() => void laden()}>Nochmal laden</button></p>}
      {meldung && <p className={`kk-meldung${meldung.gut ? "" : " schlecht"}`} role="status">{meldung.text}</p>}
      <div className="kk-karten">
        {(["airwallex", "mercury"] as KontoAnbieter[]).map((a) => {
          const P = KONTO_PARTNER[a];
          const gesperrt = a === "mercury" && lage !== null && !lage.mercuryFrei;
          const s = lage?.status?.[a];
          return (
            <div key={a} className={`kk-karte kk-${a}`} data-fiaon={`konto-knopf-${a}`}>
              <div className="kk-karte-kopf">
                <span className="kk-marke">{P.art}</span>
                <span className="kk-wer">über {P.name}</span>
              </div>
              <b className="kk-titel">{a === "airwallex" ? "US-Geschäftskonto" : "Firmenkreditkarte Mercury IO"}</b>
              <span className="kk-satz">{a === "airwallex" ? "Konto der Gesellschaft — Zahlungen in den USA empfangen, weltweit überweisen." : "Kreditkarte der Gesellschaft — läuft auf einem Mercury-Konto, das der Klient dafür eröffnet."}</span>
              <span className={`kk-status${s?.gesendetAm || s?.station?.status === "erledigt" ? " gut" : ""}`} aria-live="polite">
                {lage ? (gesperrt ? "wartet auf Freigabe durch Mercury" : kontoStatusSatz(s, berlinTag)) : "Stand wird geladen …"}
              </span>
              <button type="button" className="kk-knopf" disabled={!lage || gesperrt} onClick={() => setOffen(a)}
                      title={gesperrt ? "Mercurys Compliance prüft unsere Texte noch — danach schaltet die Leitung den Knopf frei." : `Vorschau der Mail an den Klienten öffnen (${P.wasIstEs})`}>
                {P.knopf}
              </button>
              {gesperrt && lage?.darfFreigeben && freigabePfad && <button type="button" className="kk-link" onClick={() => void freigeben()}>Freigabe einschalten</button>}
            </div>
          );
        })}
      </div>
      {offen && <Dialog basis={basis} anbieter={offen} zu={() => setOffen(null)}
                        gesendet={(text) => { setOffen(null); setMeldung({ text, gut: true }); void laden(); onGesendet?.(); }} />}
    </section>
  );
}

function Dialog({ basis, anbieter, zu, gesendet }: { basis: string; anbieter: KontoAnbieter; zu: () => void; gesendet: (meldung: string) => void }) {
  const P = KONTO_PARTNER[anbieter];
  const [v, setV] = useState<Vorschau | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [ansicht, setAnsicht] = useState<"pc" | "handy">("pc");
  const [frage, setFrage] = useState(false);
  const [laeuft, setLaeuft] = useState<"senden" | "neu" | null>(null);
  const schliessen = useRef<HTMLButtonElement>(null);

  const laden = useCallback(async () => {
    setFehler(null);
    const r = await holen(`${basis}/konto-mail/${anbieter}`);
    if (r.ok) setV(r.j.vorschau as Vorschau); else setFehler(fehlerText(r));
  }, [basis, anbieter]);
  useEffect(() => { void laden(); }, [laden]);
  useEffect(() => {
    schliessen.current?.focus();
    const taste = (e: KeyboardEvent) => { if (e.key === "Escape" && !laeuft) zu(); };
    window.addEventListener("keydown", taste);
    const alt = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", taste); document.body.style.overflow = alt; };
  }, [zu, laeuft]);

  const neuErzeugen = async () => {
    setLaeuft("neu");
    const r = await holen(`${basis}/konto-taetigkeit`, { method: "POST", body: {} });
    setLaeuft(null);
    if (!r.ok) { setFehler(fehlerText(r)); return; }
    await laden();
  };
  const senden = async () => {
    setLaeuft("senden");
    const r = await holen(`${basis}/konto-mail/${anbieter}`, { method: "POST", body: {} });
    setLaeuft(null); setFrage(false);
    if (r.ok) gesendet(String(r.j.meldung || "Gesendet.")); else { setFehler(fehlerText(r)); void laden(); }
  };

  const zaehlerGut = !!v && v.taetigkeitZeichen >= v.taetigkeitMin;
  return createPortal(
    <div className="kk-schleier" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !laeuft) zu(); }}>
      <div className="kk-dialog" role="dialog" aria-modal="true" aria-labelledby="kk-dialog-titel" data-fiaon="konto-dialog">
        <header className="kk-dialog-kopf">
          <div>
            <span className={`kk-marke kk-${anbieter}`}>{P.art}</span>
            <h2 id="kk-dialog-titel">{P.knopf}</h2>
            <p>{P.wasIstEs} — so sieht der Klient die Mail.</p>
          </div>
          <button type="button" ref={schliessen} className="kk-zu" aria-label="Schließen" disabled={!!laeuft} onClick={zu}>×</button>
        </header>
        {!v && !fehler && <div className="kk-laedt" aria-busy="true">Die Mail wird vorbereitet … (beim ersten Mal schreibt die KI die englische Tätigkeit — einige Sekunden)</div>}
        {fehler && <p className="kk-meldung schlecht" role="alert">{fehler} {!v && <button type="button" className="kk-link" onClick={() => void laden()}>Nochmal</button>}</p>}
        {v && (
          <div className="kk-dialog-rumpf">
            <div className="kk-vorschau">
              <div className="kk-mailkopf">
                <span><b>An</b> {v.an || "— keine Adresse —"}</span>
                <span><b>Kopie</b> {v.kopie}</span>
                <span><b>Von</b> Mara Lindner | FIAON Global · welcome@fiaon.com</span>
                <span><b>Betreff</b> {v.betreff}</span>
              </div>
              <div className="kk-umschalter" role="group" aria-label="Breite der Vorschau">
                <button type="button" aria-pressed={ansicht === "pc"} onClick={() => setAnsicht("pc")}>PC</button>
                <button type="button" aria-pressed={ansicht === "handy"} onClick={() => setAnsicht("handy")}>Handy</button>
              </div>
              <div className={`kk-rahmen ${ansicht}`}>
                <iframe title={`Vorschau: ${v.betreff}`} srcDoc={v.html} sandbox="" />
              </div>
            </div>
            <aside className="kk-seite">
              <div className="kk-block" data-fiaon="konto-taetigkeit">
                <span className="kk-block-titel">Tätigkeit auf Englisch (Business description)</span>
                <p className="kk-taetigkeit">{v.taetigkeitEn}</p>
                <div className="kk-reihe">
                  <span className={`kk-zaehler${zaehlerGut ? " gut" : " schlecht"}`}>{v.taetigkeitZeichen} Zeichen · mindestens {v.taetigkeitMin}</span>
                  <span className="kk-leise">{v.taetigkeitQuelle === "ki" ? "geschrieben von der KI" : "aus der festen Vorlage"}</span>
                  <button type="button" className="kk-link" disabled={!!laeuft} onClick={() => void neuErzeugen()}>{laeuft === "neu" ? "erzeugt …" : "neu erzeugen"}</button>
                </div>
                {v.taetigkeitDe && <p className="kk-leise">Vom Klienten: „{v.taetigkeitDe.length > 220 ? `${v.taetigkeitDe.slice(0, 220)} …` : v.taetigkeitDe}“</p>}
              </div>
              <div className="kk-block">
                <span className="kk-block-titel">Firmendaten in der Mail</span>
                <ul className="kk-liste">
                  {v.felder.map((f) => (
                    <li key={f.titel} className={f.wert ? "da" : f.pflicht ? "fehlt" : "leer"}>
                      <span>{f.titel}</span><b>{f.wert ?? (f.pflicht ? "fehlt" : "—")}</b>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="kk-block">
                <span className="kk-block-titel">Anhänge (PDF aus dem Tresor){v.anhangBytes ? ` · ${mb(v.anhangBytes)}` : ""}</span>
                <ul className="kk-liste">
                  {v.anhaenge.map((a) => (
                    <li key={a.art} className={a.dokumentId ? "da" : a.pflicht ? "fehlt" : "leer"}>
                      <span>{a.titel}{a.pflicht ? "" : " (wenn da)"}</span>
                      <b>{a.dokumentId ? `${a.dateiname ?? "PDF"}${a.groesse ? ` · ${mb(a.groesse)}` : ""}` : a.fehlt}</b>
                    </li>
                  ))}
                </ul>
                <p className="kk-leise">Ausweis und Reisepass hängen nie an — die lädt der Klient selbst hoch.</p>
              </div>
              {v.fehlend.length > 0 && (
                <div className="kk-block kk-rot" role="alert">
                  <span className="kk-block-titel">Noch nicht sendbar</span>
                  <ul>{v.fehlend.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              )}
              {v.hinweise.length > 0 && (
                <div className="kk-block kk-gelb">
                  <span className="kk-block-titel">Gut zu wissen</span>
                  <ul>{v.hinweise.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              )}
              <div className="kk-tun">
                {!frage
                  ? <button type="button" className={`kk-knopf kk-${anbieter}`} disabled={!v.sendbar || !!laeuft} onClick={() => setFrage(true)} data-fiaon="konto-senden">Senden</button>
                  : (
                    <div className="kk-frage" role="group" aria-label="Senden bestätigen">
                      <p>Mail jetzt an <b>{v.an}</b> senden (Kopie an Florentine, {v.anhaenge.filter((a) => a.dokumentId).length} PDF)?</p>
                      <div className="kk-reihe">
                        <button type="button" className={`kk-knopf kk-${anbieter}`} disabled={!!laeuft} onClick={() => void senden()}>{laeuft === "senden" ? "Sendet …" : "Ja, jetzt senden"}</button>
                        <button type="button" className="kk-knopf still" disabled={!!laeuft} onClick={() => setFrage(false)}>Abbrechen</button>
                      </div>
                    </div>
                  )}
                <button type="button" className="kk-knopf still" disabled={!!laeuft} onClick={zu}>Schließen</button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
