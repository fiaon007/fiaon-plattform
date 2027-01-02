// ═══════════════════════════════════════════════════════════════════════════
// DIE RAUMTOUR DES DATENRAUMS (E-489, 09.11.2026; neue Gestalt E-699, 02.01.2027)
//
// Justin: „stelle alles PERFEKT dar … FOKUS auf das [Hauptprojekt] — aber natürlich auch die anderen — aber
// perfekt, cinematisch — einfach HIGH END — er soll durch die Räume geführt werden wie bei einer 3D-Tour."
//
// Nach der Unterschrift (und bei jedem neuen Besuch) führt die Tour den Gast durch die Projekte:
//   Auftakt     „Willkommen im Datenraum“: Die Tür, die sich bei der Anmeldung Schritt für Schritt geöffnet hat, steht jetzt offen.
//               „Rundgang beginnen“ geht durch sie hindurch.
//   Raum 1…n    das Hauptprojekt zuerst. Jedes Projekt hat seinen eigenen gebauten Raum (RAEUME, Modelle aus client/public/felder),
//               darunter Kennzahlen (zählen hoch), Kurve (zeichnet sich), Kapitel mit den passenden Unterlagen, alle Unterlagen,
//               „Vertragsentwurf anfordern“; die anderen Räume ruhiger, mit „Frage stellen“
//   Schritt     „Ihr nächster Schritt“: Vertragsentwurf (Hauptprojekt vorgewählt), Frage, Rückblick
// Bewegung: Beim Weitergehen tritt man durch den Raum in den nächsten (translateZ), Inhalte gleiten einmal herein, das Raumbild folgt leise
// der Maus. Steuerung: „Weiter“/„Zurück“ und der Fortschritt in der Leiste unten, Tastatur ← →, Wischen am Telefon.
// prefers-reduced-motion → ruhige Überblendung. „Alle Unterlagen“ (die Ordneransicht) ist in jedem Raum oben rechts.
//
// Inhalte (Bühnen) kommen vom Server erst nach der Vereinbarung (GET /api/fiaon/datenraum/buehnen) — in dieser
// Datei steht kein Projekt, keine Zahl. Ohne Bühne zeigt ein Raum Titel, Beschreibung und Unterlagen.
// Gestaltung: der gemeinsame Eingang (styles/eingang.css, die Wurzel trägt #eingang); nur das Besondere der Tour steht in
// styles/datenraum-tour.css, die Liste der Unterlagen in styles/datenraum-gast.css.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { FiaonWortmarke } from "@/components/marke/FiaonWortmarke";
import { Schloss } from "@/components/zugang/Eingang";
import TuerBild from "@/components/zugang/TuerBild";
import { satz } from "@/lib/feinstrich";
import { drAnredeKurz, type DrGastAngaben } from "@shared/fiaon-datenraum-nda";
import { DR_ANFRAGE_TEXT, DR_TOUR_TEXTE, type DrBuehne, type DrBuehneKapitel, type DrBuehneKennzahl, type DrBuehneKurve } from "@shared/fiaon-datenraum-buehne";
import "@/styles/datenraum-tour.css";

const API = "/api/fiaon/datenraum";
const MERKER = "drt-station";
/** Die gebauten Räume der Reihe nach; der letzte gehört dem Gespräch. */
const RAEUME = ["saal", "bibliothek", "loft", "empfang", "sessel"] as const;
const GESPRAECH = "zuzweit";
const raumbild = (nr: number) => RAEUME[(nr - 1) % RAEUME.length];

export interface TourDok { kennung: string; nr: number; titel: string; beschreibung: string; groesse: number; seiten: number | null; typ: string; ansehen: boolean }
export interface TourProjekt { buchstabe: string; titel: string; beschreibung: string; abgedeckt: boolean; dokumente: TourDok[] }
export interface TourStand {
  gast?: DrGastAngaben;
  raum?: { titel: string };
  projekte?: TourProjekt[];
  nda?: { unterzeichnetAm: string } | null;
  kontakt?: { name: string; email: string };
  nachtrag?: boolean;
}
interface Raum { projekt: TourProjekt; buehne: DrBuehne | null; haupt: boolean; nr: number }
type Station = { art: "auftakt" } | ({ art: "raum" } & Raum) | { art: "schritt" };
type AnfrageStand = { laeuft?: boolean; fertig?: string; fehler?: string };
type Senden = (art: "vertrag" | "frage", projekt: string | null, text?: string) => Promise<boolean>;
type Oeffnen = (d: TourDok, e: ReactMouseEvent<HTMLAnchorElement>) => void;

// ── Kleine Helfer ──────────────────────────────────────────────────────────
async function ruf(pfad: string, koerper?: unknown): Promise<{ status: number; j: any }> {
  try {
    const r = await fetch(`${API}${pfad}`, {
      method: koerper === undefined ? "GET" : "POST", credentials: "same-origin", cache: "no-store",
      headers: koerper === undefined ? undefined : { "Content-Type": "application/json" },
      body: koerper === undefined ? undefined : JSON.stringify(koerper),
    });
    return { status: r.status, j: await r.json().catch(() => null) };
  } catch {
    return { status: 0, j: { ok: false, error: "Keine Verbindung. Bitte prüfen Sie Ihre Internetverbindung." } };
  }
}
const ruhigGewuenscht = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; } };
const grosseLeinwand = () => { try { return window.matchMedia("(min-width: 900px) and (pointer: fine)").matches; } catch { return false; } };
const zweistellig = (n: number) => String(n).padStart(2, "0");
const v = (i: number): CSSProperties => ({ "--i": i } as CSSProperties);
const ZAHLWORT = ["keinen", "einen", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
/** Der große Satz eines Raums: Steht er allein, braucht er keinen Punkt. */
const grosserSatz = (t: string) => satz(/[.!?…]\s/.test(t.trim()) ? t : t.trim().replace(/\.$/, ""));
const dokUrl = (d: TourDok) => `${API}/dokument/${encodeURIComponent(d.kennung)}`;
const groesse = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toLocaleString("de-DE", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const dokMeta = (d: TourDok) => [d.typ, d.seiten ? `${d.seiten} ${d.seiten === 1 ? "Seite" : "Seiten"}` : "", groesse(d.groesse)].filter(Boolean).join(" · ");
const datumText = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" });
};

/** Einmal sichtbar geworden? (Inhalte gleiten EINMAL herein — nie an die Scrollposition gekoppelt.) */
function useSichtbar<T extends Element>(): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [da, setDa] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || da) return;
    if (typeof IntersectionObserver === "undefined" || ruhigGewuenscht()) { setDa(true); return; }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setDa(true); io.disconnect(); } }, { threshold: 0.01, rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [da]);
  return [ref, da];
}
function Block({ klasse, label, children }: { klasse: string; label?: string; children: (da: boolean) => ReactNode }) {
  const [ref, da] = useSichtbar<HTMLElement>();
  return <section ref={ref} className={`${klasse} drt-gleit${da ? " da" : ""}`} aria-label={label}>{children(da)}</section>;
}

// ═══════════════════════════════════════════════════════════════════════════
export default function Raumtour({ stand, frisch = false, alleUnterlagen, nachtrag, abgelaufen, abmelden }: {
  stand: TourStand;
  /** Eben unterzeichnet — dann beginnt die Tour beim Auftakt und sagt, dass die Kopie per E-Mail kommt. */
  frisch?: boolean;
  alleUnterlagen: () => void;
  nachtrag: () => void;
  abgelaufen: () => void;
  abmelden: () => void;
}) {
  const [buehnen, setBuehnen] = useState<Record<string, DrBuehne> | null>(null);
  const [station, setStation] = useState<number>(() => {
    if (frisch) return 0;
    try { const n = Number(window.sessionStorage.getItem(MERKER)); return Number.isInteger(n) && n > 0 ? n : 0; } catch { return 0; }
  });
  const [weg, setWeg] = useState<{ von: number; richtung: 1 | -1; nr: number } | null>(null);
  const [leinwand, setLeinwand] = useState<TourDok | null>(null);
  const [anfragen, setAnfragen] = useState<Record<string, AnfrageStand>>({});
  const [ruhig] = useState(ruhigGewuenscht);
  const wurzel = useRef<HTMLDivElement | null>(null);
  const buehne = useRef<HTMLElement | null>(null);
  const wisch = useRef<{ x: number; y: number; t: number } | null>(null);
  const gesehen = useRef<Set<string>>(new Set());
  const genavigiert = useRef(false);
  const durchTuer = useRef(false);   // kam der Gast gerade vom Auftakt, also durch die Tür?

  // Bühnen holen — erst nach der Vereinbarung gibt es sie (sonst 403 → Ordneransicht, die den Weg kennt).
  useEffect(() => {
    let aus = false;
    (async () => {
      const r = await ruf("/buehnen");
      if (aus) return;
      if (r.status === 401) { abgelaufen(); return; }
      if (r.status === 403) { alleUnterlagen(); return; }
      setBuehnen(r.j?.ok && r.j.buehnen && typeof r.j.buehnen === "object" ? (r.j.buehnen as Record<string, DrBuehne>) : {});
    })();
    return () => { aus = true; };
    // Nur beim Öffnen der Tour.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Räume: alle Projekte, die die Vereinbarung abdeckt — das Hauptprojekt zuerst.
  const raeume = useMemo<Raum[]>(() => {
    const offen = (stand.projekte ?? []).filter((p) => p.abgedeckt);
    const b = buehnen ?? {};
    const haupt = offen.find((p) => b[p.buchstabe]?.hauptprojekt) ?? null;
    const reihe = haupt ? [haupt, ...offen.filter((p) => p !== haupt)] : offen;
    return reihe.map((p, i) => ({ projekt: p, buehne: b[p.buchstabe] ?? null, haupt: p === haupt, nr: i + 1 }));
  }, [stand.projekte, buehnen]);
  const stationen = useMemo<Station[]>(() => [{ art: "auftakt" }, ...raeume.map((r) => ({ art: "raum" as const, ...r })), { art: "schritt" }], [raeume]);
  const letzte = stationen.length - 1;
  const aktiv = Math.min(station, letzte);
  const aktivRef = useRef(aktiv);
  aktivRef.current = aktiv;
  const leinwandRef = useRef(false);
  leinwandRef.current = !!leinwand;

  // Ohne ein einziges freigeschaltetes Projekt gibt es nichts zu führen → Ordneransicht (sie erklärt den Stand).
  useEffect(() => { if (buehnen && raeume.length === 0) alleUnterlagen(); }, [buehnen, raeume.length, alleUnterlagen]);

  const gehe = useCallback((ziel: number) => {
    const jetzt = aktivRef.current;
    const z = Math.max(0, Math.min(letzte, ziel));
    if (z === jetzt) return;
    genavigiert.current = true;
    durchTuer.current = jetzt === 0;
    setWeg({ von: jetzt, richtung: z > jetzt ? 1 : -1, nr: Date.now() });
    setStation(z);
  }, [letzte]);

  useEffect(() => {
    if (!weg) return;
    const t = window.setTimeout(() => setWeg(null), ruhig ? 420 : 1320);
    return () => window.clearTimeout(t);
  }, [weg, ruhig]);
  useEffect(() => { try { window.sessionStorage.setItem(MERKER, String(aktiv)); } catch { /* privat — egal */ } }, [aktiv]);
  // Nach jedem Raumwechsel: der Kopf des neuen Raums bekommt den Fokus (Bildschirmleser hören, wo sie sind).
  useEffect(() => {
    if (!genavigiert.current) return;
    const t = window.setTimeout(() => buehne.current?.querySelector<HTMLElement>(`[data-station="${aktiv}"] [data-kopf]`)?.focus({ preventScroll: true }), 80);
    return () => window.clearTimeout(t);
  }, [aktiv]);

  // Tastatur ← → (nicht in Feldern, nicht über der Leinwand), Escape schließt die Leinwand.
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (leinwandRef.current) { if (e.key === "Escape") setLeinwand(null); return; }
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); gehe(aktivRef.current + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); gehe(aktivRef.current - 1); }
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [gehe]);

  // Das Raumbild folgt leise der Maus (nur großer Bildschirm, nur mit Bewegung).
  useEffect(() => {
    const el = wurzel.current;
    if (!el || ruhig || !grosseLeinwand()) return;
    let f = 0; let px = 0; let py = 0;
    const zug = (e: PointerEvent) => {
      px = e.clientX / Math.max(1, window.innerWidth) - 0.5; py = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      if (!f) f = window.requestAnimationFrame(() => { f = 0; el.style.setProperty("--drt-px", px.toFixed(3)); el.style.setProperty("--drt-py", py.toFixed(3)); });
    };
    window.addEventListener("pointermove", zug, { passive: true });
    return () => { window.removeEventListener("pointermove", zug); if (f) window.cancelAnimationFrame(f); };
  }, [ruhig]);

  const oeffnen = useCallback<Oeffnen>((d, e) => {
    if (!d.ansehen) return;
    const bild = d.typ === "PNG" || d.typ === "JPG";
    if (bild || (d.typ === "PDF" && grosseLeinwand())) { e.preventDefault(); setLeinwand(d); }
  }, []);

  const senden = useCallback<Senden>(async (art, projekt, text = "") => {
    const k = `${art}:${projekt ?? "-"}`;
    setAnfragen((a) => ({ ...a, [k]: { laeuft: true } }));
    const r = await ruf("/anfrage", { art, projekt, text });
    if (r.status === 401) { abgelaufen(); return false; }
    if (r.j?.ok) { setAnfragen((a) => ({ ...a, [k]: { fertig: String(r.j.meldung || "Danke. Ihre Nachricht ist bei uns.") } })); return true; }
    setAnfragen((a) => ({ ...a, [k]: { fehler: String(r.j?.error || "Das hat gerade nicht geklappt. Bitte versuchen Sie es noch einmal.") } }));
    return false;
  }, [abgelaufen]);
  const zuruecksetzen = useCallback((k: string) => setAnfragen((a) => { const n = { ...a }; delete n[k]; return n; }), []);

  const kontakt = stand.kontakt ?? { name: "", email: "" };
  const s = stationen[aktiv];
  const fortschritt = s.art === "auftakt" ? "Auftakt" : s.art === "schritt" ? "Abschluss" : `Raum ${s.nr} von ${raeume.length}`;
  const titel = s.art === "raum" ? s.projekt.titel : "";
  const naechste = aktiv < letzte ? stationen[aktiv + 1] : null;
  const naechsterName = !naechste ? "" : naechste.art === "raum" ? naechste.projekt.titel : naechste.art === "schritt" ? "Ihr nächster Schritt" : "";
  // Das Bild des nächsten Raums liegt bereit, bevor man hineingeht.
  useEffect(() => {
    if (!buehnen || aktiv >= letzte) return;
    const name = aktiv + 1 === letzte ? GESPRAECH : raumbild(aktiv + 1);
    const t = window.setTimeout(() => { new Image().src = `/felder/${name}.webp`; }, 900);
    return () => window.clearTimeout(t);
  }, [buehnen, aktiv, letzte]);

  const wischStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (e.touches.length !== 1 || (e.target as HTMLElement).closest?.("textarea, input, [data-kein-wischen]")) { wisch.current = null; return; }
    wisch.current = { x: t.clientX, y: t.clientY, t: Date.now() };
  };
  const wischEnde = (e: React.TouchEvent) => {
    const a = wisch.current; wisch.current = null;
    if (!a) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - a.x; const dy = t.clientY - a.y;
    if (Math.abs(dx) > 64 && Math.abs(dx) > 1.8 * Math.abs(dy) && Date.now() - a.t < 800) gehe(aktivRef.current + (dx < 0 ? 1 : -1));
  };

  const zeigeStation = (i: number, klasse: string) => {
    const st = stationen[i];
    if (!st) return null;
    const schluessel = st.art === "raum" ? `raum-${st.projekt.buchstabe}` : st.art;
    const geht = klasse.startsWith("geht");
    let inhalt: ReactNode;
    if (st.art === "auftakt") {
      inhalt = <Auftakt stand={stand} raeume={raeume} frisch={frisch} beginnen={() => gehe(1)} alleUnterlagen={alleUnterlagen} nachtrag={nachtrag} />;
    } else if (st.art === "raum") {
      inhalt = <RaumBuehne r={st} alleUnterlagen={alleUnterlagen} gesehen={gesehen.current} oeffnen={oeffnen} anfragen={anfragen} senden={senden} zuruecksetzen={zuruecksetzen} kontakt={kontakt} email={stand.gast?.email ?? ""} />;
    } else {
      inhalt = <Schritt raeume={raeume} anfragen={anfragen} senden={senden} zuruecksetzen={zuruecksetzen} kontakt={kontakt} email={stand.gast?.email ?? ""} gehe={gehe} alleUnterlagen={alleUnterlagen} abmelden={abmelden} />;
    }
    return (
      <section key={schluessel} className={`drt-station ${klasse} ${st.art}`} data-station={i} aria-hidden={geht || undefined}>
        <div className="drt-raum" data-fiaon={`drt-station-${st.art}`}>{inhalt}</div>
      </section>
    );
  };

  return (
    <div id="eingang" className={`drt${ruhig ? " ruhig" : ""}`} ref={wurzel} data-fiaon="datenraum-tour" lang="de">
      <main className="drt-buehne" ref={buehne} onTouchStart={wischStart} onTouchEnd={wischEnde}>
        {buehnen === null ? (
          <section className="drt-station auftakt steht"><div className="drt-raum"><Auftakt stand={stand} raeume={[]} frisch={frisch} laedt beginnen={() => {}} alleUnterlagen={alleUnterlagen} nachtrag={nachtrag} /></div></section>
        ) : (
          <>
            {weg && weg.von !== aktiv && zeigeStation(weg.von, weg.richtung > 0 ? "geht-vor" : "geht-zurueck")}
            {zeigeStation(aktiv, `${weg ? (weg.richtung > 0 ? "kommt-vor" : "kommt-zurueck") : "steht"}${durchTuer.current ? " durch" : ""}`)}
            {/* Der Durchgang: Licht, während man hindurchgeht. Vom Auftakt aus kommt es aus der offenen Tür und füllt alles (nicht bei „weniger Bewegung“). */}
            {weg && !ruhig ? <span key={weg.nr} className={`drt-durchgang ${weg.richtung < 0 ? "zurueck" : weg.von === 0 ? "tuer" : "vor"}`} aria-hidden="true" /> : null}
          </>
        )}
      </main>

      {s.art !== "auftakt" && buehnen !== null && (
        <footer className="drt-steuer">
          <button type="button" className="drt-zurueck" onClick={() => gehe(aktiv - 1)} data-fiaon="drt-zurueck"><Pfeil links /><span>Zurück</span></button>
          <nav className="drt-fortschritt" aria-label="Rundgang">
            <p><b>{fortschritt}</b>{titel ? <span> · {titel}</span> : null}</p>
            <ol>
              {raeume.map((r, i) => {
                const nr = i + 1;
                return (
                  <li key={r.projekt.buchstabe} className={nr <= aktiv ? "da" : ""}>
                    <button type="button" onClick={() => gehe(nr)} aria-label={`Raum ${nr} von ${raeume.length}: ${r.projekt.titel}`} aria-current={nr === aktiv ? "step" : undefined} />
                  </li>
                );
              })}
            </ol>
          </nav>
          {aktiv < letzte ? (
            <button type="button" className="ein-knopf drt-weiter" onClick={() => gehe(aktiv + 1)} data-fiaon="drt-weiter">Weiter{naechsterName ? <span>: {naechsterName}</span> : null}</button>
          ) : (
            <button type="button" className="ein-knopf drt-weiter" onClick={alleUnterlagen} data-fiaon="drt-weiter"><span>Alle{"\u00a0"}</span>Unterlagen</button>
          )}
        </footer>
      )}
      <p className="drt-unsichtbar" aria-live="polite">{buehnen === null ? "" : `${fortschritt}${titel ? ` · ${titel}` : ""}`}</p>
      {leinwand && <Leinwand dok={leinwand} zu={() => setLeinwand(null)} />}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// AUFTAKT — die offene Tür, derselbe Rahmen wie bei jeder Anmeldung
// ═══════════════════════════════════════════════════════════════════════════
function Auftakt({ stand, raeume, frisch, laedt = false, beginnen, alleUnterlagen, nachtrag }: {
  stand: TourStand; raeume: Raum[]; frisch: boolean; laedt?: boolean; beginnen: () => void; alleUnterlagen: () => void; nachtrag: () => void;
}) {
  const n = raeume.length;
  const haupt = raeume.find((r) => r.haupt) ?? null;
  const anrede = stand.gast ? drAnredeKurz(stand.gast).replace(" ", "\u00a0") : "";
  const zahl = n < ZAHLWORT.length ? ZAHLWORT[n] : String(n);
  const datum = datumText(stand.nda?.unterzeichnetAm);
  return (
    <div className="drt-auftakt">
      <header className="ein-kopf"><span className="ein-marke"><FiaonWortmarke hoehe={null} /></span></header>
      <div className="ein-bild" data-bild="tuer"><TuerBild halt={3} /></div>
      <div className="ein-mitte">
        <div className="ein-blatt">
          <h1 data-kopf tabIndex={-1}>Willkommen im Datenraum</h1>
          {laedt ? <p className="ein-lead" role="status">Ihr Rundgang wird vorbereitet …</p> : (
            <div className="ein-schritt">
              <p className="ein-lead">
                {anrede ? `${anrede}, Ihr` : "Ihr"} Rundgang führt durch {zahl} {n === 1 ? "Raum" : "Räume"}{haupt && n > 1 ? `. Den Anfang macht ${haupt.projekt.titel}` : ""}.
              </p>
              <dl className="ein-angaben">
                {raeume.map((r) => <div key={r.projekt.buchstabe}><dt>Raum {r.nr}</dt><dd>{r.projekt.titel}</dd></div>)}
                {datum ? <div><dt>Vereinbarung vom {datum}</dt><dd><a href={`${API}/nda.pdf`} target="_blank" rel="noopener">Ihr Exemplar</a></dd></div> : null}
              </dl>
              {frisch ? <p className="ein-meldung gut drt-meldung" role="status">Die Vereinbarung ist unterzeichnet. Eine Kopie kommt per E-{"\u2060"}Mail.</p> : null}
              <div className="ein-form">
                <button type="button" className="ein-knopf" onClick={beginnen} data-fiaon="drt-beginnen">Rundgang beginnen</button>
                <button type="button" className="ein-text drt-mitte" onClick={alleUnterlagen} data-fiaon="drt-alle">Gleich zu allen Unterlagen</button>
              </div>
              {stand.nachtrag ? (
                <div className="ein-weiter">
                  <p>Zu einem weiteren Thema liegen Unterlagen bereit. Dafür ergänzen wir Ihre Vereinbarung um dieses Thema.</p>
                  <button type="button" className="ein-text" onClick={nachtrag}>Ergänzte Vereinbarung ansehen</button>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
      <Fuss />
    </div>
  );
}

function Fuss() {
  return (
    <footer className="ein-fuss">
      <p className="ein-sicher"><Schloss /><span>Vertraulich · FIAON LTD, 128 City Road, London EC1V 2NX</span></p>
      <p className="ein-recht"><a href="/impressum" target="_blank" rel="noopener">Impressum</a><a href="/datenschutz#datenraum" target="_blank" rel="noopener">Datenschutz</a></p>
    </footer>
  );
}

/** Der Kopf eines Raums: das gebaute Modell, darüber der große Satz. */
function Raumkopf({ bild, zeile, gross, unter, alleUnterlagen }: { bild: string; zeile: string; gross: string; unter: string; alleUnterlagen: () => void }) {
  return (
    <header className="drt-kopf">
      <div className="drt-szene" aria-hidden="true"><img src={`/felder/${bild}.webp`} alt="" width={1440} height={810} decoding="async" /></div>
      <div className="drt-leiste">
        <span className="ein-marke"><FiaonWortmarke hoehe={null} /></span>
        <button type="button" onClick={alleUnterlagen} data-fiaon="drt-alle">Alle Unterlagen</button>
      </div>
      <div className="drt-titel">
        {zeile ? <p className="drt-zeile drt-schicht" style={v(0)}>{zeile}</p> : null}
        <h1 className={`drt-schicht${gross.length > 56 ? " lang" : ""}`} style={v(1)} data-kopf tabIndex={-1}>{gross}</h1>
        {unter ? <p className="drt-unter drt-schicht" style={v(2)}>{unter}</p> : null}
      </div>
    </header>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// EIN RAUM — die Bühne eines Projekts
// ═══════════════════════════════════════════════════════════════════════════
function RaumBuehne({ r, alleUnterlagen, gesehen, oeffnen, anfragen, senden, zuruecksetzen, kontakt, email }: {
  r: Raum; alleUnterlagen: () => void; gesehen: Set<string>; oeffnen: Oeffnen; anfragen: Record<string, AnfrageStand>; senden: Senden;
  zuruecksetzen: (k: string) => void; kontakt: { name: string; email: string }; email: string;
}) {
  const b = r.buehne;
  const p = r.projekt;
  // Beim ersten Besuch zählen die Kennzahlen hoch — kommt der Gast zurück, stehen sie einfach da.
  const merk = `raum-${p.buchstabe}`;
  const [zaehlen] = useState(() => !gesehen.has(merk));
  useEffect(() => { gesehen.add(merk); }, [gesehen, merk]);
  const unter = b ? b.untertitel : p.beschreibung;
  const zeile = !b?.claim ? "" : !b.kicker ? p.titel : b.kicker.includes(p.titel) ? b.kicker : `${p.titel} · ${b.kicker}`;
  const nachNr = useMemo(() => new Map(p.dokumente.map((d) => [d.nr, d])), [p.dokumente]);
  return (
    <article className={`drt-inhalt${r.haupt ? " haupt" : ""}`}>
      <Raumkopf bild={raumbild(r.nr)} zeile={satz(zeile)} gross={grosserSatz(b?.claim || p.titel)} unter={satz(unter || "")} alleUnterlagen={alleUnterlagen} />
      <div className="drt-blatt">
        {b && b.kennzahlen.length > 0 ? <Kennzahlen liste={b.kennzahlen} zaehlen={zaehlen} /> : null}
        {b?.kurve ? <Kurve kurve={b.kurve} /> : null}
        {b && b.kapitel.length > 0 ? <Kapitel liste={b.kapitel} nachNr={nachNr} oeffnen={oeffnen} /> : null}
        <Unterlagen docs={p.dokumente} titel={p.titel} oeffnen={oeffnen} />
        {r.haupt ? (
          <Block klasse="drt-abschluss" label="Vertragsentwurf">
            {() => (
              <>
                <div>
                  <h2>Der nächste Schritt zu {p.titel}</h2>
                  {kontakt.name ? <p>{kontakt.name} ist Ihr persönlicher Kontakt.</p> : null}
                </div>
                <div className="drt-wege">
                  <AbschlussKnopf r={r} anfragen={anfragen} senden={senden} kontakt={kontakt} />
                  <FrageFeld projekt={p.buchstabe} anfragen={anfragen} senden={senden} zuruecksetzen={zuruecksetzen} email={email} />
                </div>
              </>
            )}
          </Block>
        ) : (
          <Block klasse="drt-abschluss" label="Frage stellen">
            {() => (
              <>
                <div>
                  <h2>Fragen zu {p.titel}?</h2>
                  {kontakt.name ? <p>{kontakt.name} antwortet persönlich.</p> : null}
                </div>
                <div className="drt-wege"><FrageFeld projekt={p.buchstabe} anfragen={anfragen} senden={senden} zuruecksetzen={zuruecksetzen} email={email} /></div>
              </>
            )}
          </Block>
        )}
        {b?.hinweis ? <p className="ein-hinweis drt-klein">{satz(b.hinweis)}</p> : null}
      </div>
      <Fuss />
    </article>
  );
}

function Kennzahlen({ liste, zaehlen }: { liste: DrBuehneKennzahl[]; zaehlen: boolean }) {
  return (
    <Block klasse={`drt-kennzahlen n${Math.min(6, liste.length)}`} label="Kennzahlen">
      {(da) => liste.map((k, i) => (
        <div key={i}>
          <Zahl wert={k.wert} los={da && zaehlen} verzug={480 + i * 120} />
          <p>{satz(k.label)}</p>
          {k.hinweis ? <small>{satz(k.hinweis)}</small> : null}
        </div>
      ))}
    </Block>
  );
}

/** Die erste Zahl im Wert (deutsch geschrieben: 1.250 oder 12,5) — Vorsilbe, Nachsilbe, Nachkommastellen, Tausenderzeichen. */
function zahlTeile(wert: string): { vor: string; nach: string; roh: string; zahl: number; stellen: number; tausend: string; spanne: boolean } | null {
  const m = /(\d{1,3}(?:([.   ’' ])\d{3})+|\d+)(?:,(\d+))?/.exec(wert);
  if (!m) return null;
  const tausend = m[2] ?? "";
  const ganz = Number(m[1].replace(/[^\d]/g, ""));
  const stellen = m[3]?.length ?? 0;
  const zahl = ganz + (stellen ? Number(`0.${m[3]}`) : 0);
  if (!Number.isFinite(zahl) || zahl === 0) return null;
  // Eine Spanne („0,6–4,75 Mio. €“) gehört zusammen und zählt nicht hoch.
  const bis = /^\s*[–-]\s*\d[\d.,]*/.exec(wert.slice(m.index + m[0].length))?.[0] ?? "";
  return { vor: wert.slice(0, m.index), nach: wert.slice(m.index + m[0].length + bis.length), roh: m[0] + bis, zahl, stellen, tausend, spanne: !!bis };
}
function zahlSchreiben(n: number, t: { stellen: number; tausend: string }): string {
  const [g, k] = n.toFixed(t.stellen).split(".");
  const ganz = t.tausend ? g.replace(/\B(?=(\d{3})+(?!\d))/g, t.tausend) : g;
  return k ? `${ganz},${k}` : ganz;
}
/**
 * Zählt einmal hoch (1,2 s, sanft auslaufend) und endet GENAU auf dem gespeicherten Text. Die Einheit davor und
 * danach („€“, „Mio.“, „Monate“) steht klein neben der großen Zahl.
 */
function Zahl({ wert, los, verzug }: { wert: string; los: boolean; verzug: number }) {
  const teile = useMemo(() => zahlTeile(wert), [wert]);
  const [anzeige, setAnzeige] = useState<string | null>(null);
  useEffect(() => {
    // Eine Jahreszahl („2028“) zählt nicht hoch — sie steht einfach da.
    if (!los || !teile || teile.spanne || ruhigGewuenscht() || /^(1[89]|20)\d{2}$/.test(teile.roh)) { setAnzeige(null); return; }
    let f = 0; let t0 = 0;
    setAnzeige(zahlSchreiben(0, teile));
    const schritt = (t: number) => {
      if (!t0) t0 = t;
      const x = Math.min(1, Math.max(0, (t - t0 - verzug) / 1200));
      const e = 1 - Math.pow(1 - x, 3);
      if (x >= 1) { setAnzeige(null); return; }
      setAnzeige(zahlSchreiben(teile.zahl * e, teile));
      f = window.requestAnimationFrame(schritt);
    };
    f = window.requestAnimationFrame(schritt);
    return () => window.cancelAnimationFrame(f);
  }, [los, teile, verzug]);
  // Die Einheit bleibt beisammen („Mio. €“): Sie rückt höchstens als Ganzes in die nächste Zeile.
  const zusammen = (t: string) => t.replace(/(\S) (?=\S)/g, "$1\u00a0");
  const satz = (zahl: string) => (teile ? <>{teile.vor ? <span className="einheit">{zusammen(teile.vor)}</span> : null}{zahl}{teile.nach ? <span className="einheit">{zusammen(teile.nach)}</span> : null}</> : wert);
  return (
    <span className="drt-zahl" aria-label={wert}>
      <span className="mass" aria-hidden="true">{satz(teile?.roh ?? wert)}</span>
      <span className="lauf" aria-hidden="true">{satz(anzeige ?? teile?.roh ?? wert)}</span>
    </span>
  );
}

// ── Die Kurve: ruhiges SVG, misst seine Breite selbst (Schrift bleibt am Telefon lesbar) ──
function schoeneStufen(lo: number, hi: number, anzahl = 4): number[] {
  const roh = (hi - lo) / Math.max(1, anzahl);
  const p = Math.pow(10, Math.floor(Math.log10(roh)));
  const n = roh / p;
  const stufe = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  const a = Math.floor(lo / stufe) * stufe; const b = Math.ceil(hi / stufe) * stufe;
  const out: number[] = [];
  for (let x = a; x <= b + stufe / 2 && out.length < 12; x += stufe) out.push(Number(x.toFixed(10)));
  return out;
}
const f1 = (n: number) => n.toFixed(1);
/** Monotone kubische Kurve (Fritsch–Carlson): ruhig, ohne Überschwinger. */
function monotonPfad(p: [number, number][]): string {
  const n = p.length;
  if (n < 2) return "";
  if (n === 2) return `M${f1(p[0][0])},${f1(p[0][1])}L${f1(p[1][0])},${f1(p[1][1])}`;
  const dx: number[] = []; const m: number[] = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = p[i + 1][0] - p[i][0]; m[i] = dx[i] === 0 ? 0 : (p[i + 1][1] - p[i][1]) / dx[i]; }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  t[n - 1] = m[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i]; const b = t[i + 1] / m[i]; const q = a * a + b * b;
    if (q > 9) { const k = 3 / Math.sqrt(q); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${f1(p[i][0] + h)},${f1(p[i][1] + t[i] * h)} ${f1(p[i + 1][0] - h)},${f1(p[i + 1][1] - t[i + 1] * h)} ${f1(p[i + 1][0])},${f1(p[i + 1][1])}`;
  }
  return d;
}
function Kurve({ kurve }: { kurve: DrBuehneKurve }) {
  const box = useRef<HTMLDivElement | null>(null);
  const [breite, setBreite] = useState(640);
  const gid = `drt-k-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // clientWidth = Breite im Layout — unabhängig von der 3D-Bewegung beim Raumwechsel.
    const messen = () => setBreite(Math.max(240, Math.round(el.clientWidth)));
    messen();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(messen);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = breite < 520 ? 230 : breite > 1300 ? 380 : 320;
  const R = 18; const T = 26; const U = 34;
  const plan = useMemo(() => {
    const alle = kurve.reihen.flatMap((r) => r.punkte);
    if (!alle.length) return null;
    const ys = alle.map((q) => q.y);
    let lo = Math.min(0, ...ys); let hi = Math.max(...ys);
    if (hi === lo) hi = lo + 1;
    const stufen = schoeneStufen(lo, hi, 4);
    lo = stufen[0]; hi = stufen[stufen.length - 1];
    const schritt = stufen.length > 1 ? stufen[1] - stufen[0] : 1;
    const stellen = schritt < 1 ? Math.min(3, Math.ceil(-Math.log10(schritt) - 1e-9)) : 0;
    // Links so viel Platz, wie die längste Zahl an der Achse braucht.
    const L = 14 + Math.round(7.8 * Math.max(...stufen.map((n) => n.toLocaleString("de-DE", { maximumFractionDigits: stellen }).length)));
    const zahlen = alle.every((x) => typeof x.x === "number");
    const xs: (string | number)[] = [];
    for (const q of alle) if (!xs.some((x) => String(x) === String(q.x))) xs.push(q.x);
    if (zahlen) xs.sort((a, b) => Number(a) - Number(b));
    const xMin = zahlen ? Number(xs[0]) : 0; const xMax = zahlen ? Number(xs[xs.length - 1]) : xs.length - 1;
    const xPos = (x: string | number) => {
      const w = zahlen ? Number(x) : xs.findIndex((y) => String(y) === String(x));
      return L + (xMax === xMin ? (breite - L - R) / 2 : ((w - xMin) / (xMax - xMin)) * (breite - L - R));
    };
    const yPos = (y: number) => T + (1 - (y - lo) / (hi - lo)) * (H - T - U);
    const reihen = kurve.reihen.map((r) => {
      const pts = r.punkte.map((q) => [xPos(q.x), yPos(q.y)] as [number, number]).sort((a, b) => a[0] - b[0]);
      const sortiert = r.punkte.slice().sort((a, b) => xPos(a.x) - xPos(b.x));
      return { name: r.name, d: monotonPfad(pts), pts, erste: sortiert[0], letzte: sortiert[sortiert.length - 1] };
    });
    const r0 = reihen[0];
    const flaeche = r0 && r0.pts.length > 1 ? `${r0.d}L${f1(r0.pts[r0.pts.length - 1][0])},${f1(yPos(lo))}L${f1(r0.pts[0][0])},${f1(yPos(lo))}Z` : "";
    const jede = xs.length <= (breite < 520 ? 5 : 8) ? 1 : Math.ceil(xs.length / (breite < 520 ? 4 : 6));
    const xMarken = xs.map((x, i) => ({ x, i })).filter(({ i }) => i % jede === 0 || i === xs.length - 1);
    return { reihen, flaeche, stufen, stellen, yPos, xPos, xMarken, lo, L };
  }, [kurve, breite, H]);
  if (!plan) return null;
  const zahl = (n: number, s = 2) => n.toLocaleString("de-DE", { maximumFractionDigits: s });
  const xText = (x: string | number) => (typeof x === "number" ? x.toLocaleString("de-DE", { useGrouping: false, maximumFractionDigits: 2 }) : x);
  const ende = plan.reihen[0]?.letzte;
  const endeX = ende ? plan.xPos(ende.x) : 0;
  const beschreibung = `${kurve.titel}${kurve.einheit ? ` (in ${kurve.einheit})` : ""}: ` + plan.reihen.map((r) => `${r.name} von ${zahl(r.erste.y)} (${xText(r.erste.x)}) bis ${zahl(r.letzte.y)} (${xText(r.letzte.x)})`).join("; ");
  return (
    <Block klasse="drt-kurve" label={kurve.titel}>
      {(da) => (
        <figure>
          <figcaption><h2>{satz(kurve.titel)}</h2>{kurve.einheit ? <span>in {kurve.einheit}</span> : null}</figcaption>
          <div className="drt-kurve-flaeche" ref={box}>
            <svg viewBox={`0 0 ${breite} ${H}`} width={breite} height={H} role="img" aria-label={beschreibung}>
              <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#1d4ed8" stopOpacity="0.13" />
                  <stop offset="1" stopColor="#1d4ed8" stopOpacity="0" />
                </linearGradient>
              </defs>
              {plan.stufen.map((t) => (
                <g key={t}>
                  <line className={t === 0 ? "null" : "gitter"} x1={plan.L} x2={breite - R} y1={plan.yPos(t)} y2={plan.yPos(t)} />
                  <text className="achse" x={plan.L - 12} y={plan.yPos(t) + 4} textAnchor="end">{zahl(t, plan.stellen)}</text>
                </g>
              ))}
              {plan.xMarken.map(({ x }) => (
                <text key={String(x)} className="achse" x={plan.xPos(x)} y={H - 9} textAnchor="middle">{xText(x)}</text>
              ))}
              {plan.flaeche ? <path className={`flaeche${da ? " an" : ""}`} d={plan.flaeche} fill={`url(#${gid})`} /> : null}
              {plan.reihen.map((r, i) => <path key={i} className={`linie l${i}${da ? " an" : ""}`} d={r.d} pathLength={1} />)}
              {ende ? (
                <g className={`ende${da ? " an" : ""}`}>
                  <circle cx={endeX} cy={plan.yPos(ende.y)} r="4.5" />
                  <text x={endeX - 2} y={plan.yPos(ende.y) - 12} textAnchor="end">{zahl(ende.y)}</text>
                </g>
              ) : null}
            </svg>
          </div>
          {plan.reihen.length > 1 ? (
            <ul className="drt-legende">{plan.reihen.map((r, i) => <li key={i}><span className={`strich l${i}`} aria-hidden="true" />{r.name}</li>)}</ul>
          ) : null}
          {kurve.fussnote ? <p className="ein-hinweis">{satz(kurve.fussnote)}</p> : null}
        </figure>
      )}
    </Block>
  );
}

function Kapitel({ liste, nachNr, oeffnen }: { liste: DrBuehneKapitel[]; nachNr: Map<number, TourDok>; oeffnen: Oeffnen }) {
  return (
    <div className="drt-kapitel">
      {liste.map((k, i) => {
        const passend = (k.dokumente ?? []).map((n) => nachNr.get(n)).filter((d): d is TourDok => !!d);
        return (
          <Block key={i} klasse="drt-eintrag" label={k.titel}>
            {() => (
              <>
                <h2>{satz(k.titel)}</h2>
                <div>
                  {k.text.split(/\n+/).map((t, j) => <p key={j}>{satz(t)}</p>)}
                  {passend.length ? (
                    <ul>{passend.map((d) => <li key={d.kennung}><DokLink d={d} oeffnen={oeffnen}>{d.titel}</DokLink></li>)}</ul>
                  ) : null}
                </div>
              </>
            )}
          </Block>
        );
      })}
    </div>
  );
}

function DokLink({ d, oeffnen, children }: { d: TourDok; oeffnen: Oeffnen; children: ReactNode }) {
  if (!d.ansehen) return <a href={`${dokUrl(d)}?laden=1`} download aria-label={`${d.titel} herunterladen`}>{children}</a>;
  return <a href={dokUrl(d)} target="_blank" rel="noopener" onClick={(e) => oeffnen(d, e)} aria-label={`${d.titel} ansehen`}>{children}</a>;
}

/** Dieselbe Liste wie in den Ordnern (datenraum-gast.css), mit den eigenen Nummern der Unterlagen. */
function Unterlagen({ docs, titel, oeffnen }: { docs: TourDok[]; titel: string; oeffnen: Oeffnen }) {
  const mitNummer = docs.some((d) => d.nr > 0);
  return (
    <Block klasse="drt-unterlagen" label={`Unterlagen zu ${titel}`}>
      {() => (
        <>
          <h2>Unterlagen</h2>
          {docs.length === 0 ? <p className="drg-leer">Zu diesem Raum folgen die Unterlagen in Kürze.</p> : (
            <ol>
              {docs.map((d, i) => (
                <li key={d.kennung} className="drg-dok">
                  <span className="nr" aria-hidden="true">{zweistellig(mitNummer ? d.nr : i + 1)}</span>
                  <div>
                    <b>{d.titel}</b>
                    {d.beschreibung ? <p>{satz(d.beschreibung)}</p> : null}
                    <p className="meta">{dokMeta(d)}</p>
                  </div>
                  <div className="wege">
                    {d.ansehen ? <DokLink d={d} oeffnen={oeffnen}>Ansehen</DokLink> : null}
                    <a href={`${dokUrl(d)}?laden=1`} download aria-label={`${d.titel} herunterladen`}>Herunterladen</a>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </Block>
  );
}

// ── Abschluss und Frage ────────────────────────────────────────────────────
function AbschlussKnopf({ r, anfragen, senden, kontakt }: {
  r: Raum; anfragen: Record<string, AnfrageStand>; senden: Senden; kontakt: { name: string; email: string };
}) {
  const st = anfragen[`vertrag:${r.projekt.buchstabe}`];
  const bestaetigt = useRef<HTMLParagraphElement | null>(null);
  useEffect(() => {
    if (st?.fertig) bestaetigt.current?.scrollIntoView({ block: "nearest", behavior: ruhigGewuenscht() ? "auto" : "smooth" });
  }, [st?.fertig]);
  const text = r.buehne?.abschluss?.knopf || DR_TOUR_TEXTE.abschlussKnopf;
  const zusatz = r.buehne?.abschluss?.satz || (kontakt.name ? `Sie erhalten den Entwurf persönlich von ${kontakt.name}.` : "Sie erhalten den Entwurf persönlich.");
  if (st?.fertig) return <p ref={bestaetigt} className="ein-meldung gut" role="status">{satz(st.fertig)}</p>;
  return (
    <div className="drt-anfordern">
      <button type="button" className="ein-knopf" disabled={!!st?.laeuft} onClick={() => void senden("vertrag", r.projekt.buchstabe)} data-fiaon="drt-vertrag">{st?.laeuft ? "Wird gesendet …" : text}</button>
      <p className="ein-hinweis">{satz(zusatz)}</p>
      {st?.fehler ? <p className="ein-meldung fehler" role="alert">{st.fehler}</p> : null}
    </div>
  );
}

function FrageFeld({ projekt, anfragen, senden, zuruecksetzen, email, offenStart = false }: {
  projekt: string | null; anfragen: Record<string, AnfrageStand>; senden: Senden; zuruecksetzen: (k: string) => void; email: string; offenStart?: boolean;
}) {
  const [offen, setOffen] = useState(offenStart);
  const [text, setText] = useState("");
  const k = `frage:${projekt ?? "-"}`;
  const st = anfragen[k];
  if (st?.fertig) {
    return (
      <div className="ein-meldung gut" role="status">
        <p>{satz(st.fertig)}</p>
        <button type="button" className="ein-text" onClick={() => { zuruecksetzen(k); setText(""); setOffen(true); }}>Weitere Frage stellen</button>
      </div>
    );
  }
  if (!offen) return <button type="button" className="ein-text" onClick={() => setOffen(true)} data-fiaon="drt-frage">Frage stellen</button>;
  const zuKurz = text.trim().length < DR_ANFRAGE_TEXT.min;
  return (
    <form className="ein-form drt-frage" onSubmit={async (e) => { e.preventDefault(); if (zuKurz || st?.laeuft) return; if (await senden("frage", projekt, text)) setText(""); }}>
      <label className="ein-feld">
        <span>Ihre Frage</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={DR_ANFRAGE_TEXT.max} data-fiaon="drt-frage-text" />
        {email ? <span className="ein-hinweis">Die Antwort kommt per E-{"\u2060"}Mail an {email}.</span> : null}
      </label>
      {st?.fehler ? <p className="ein-meldung fehler" role="alert">{st.fehler}</p> : null}
      <div className="drg-knoepfe">
        <button type="submit" className="ein-knopf" disabled={zuKurz || !!st?.laeuft}>{st?.laeuft ? "Wird gesendet …" : "Frage senden"}</button>
        {offenStart ? null : <button type="button" className="ein-text" onClick={() => setOffen(false)}>Abbrechen</button>}
      </div>
    </form>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// LETZTER RAUM — „Ihr nächster Schritt“
// ═══════════════════════════════════════════════════════════════════════════
function Schritt({ raeume, anfragen, senden, zuruecksetzen, kontakt, email, gehe, alleUnterlagen, abmelden }: {
  raeume: Raum[]; anfragen: Record<string, AnfrageStand>; senden: Senden; zuruecksetzen: (k: string) => void;
  kontakt: { name: string; email: string }; email: string; gehe: (i: number) => void; alleUnterlagen: () => void; abmelden: () => void;
}) {
  const [wahl, setWahl] = useState<string>(() => (raeume.find((r) => r.haupt) ?? raeume[0])?.projekt.buchstabe ?? "");
  const gewaehlt = raeume.find((r) => r.projekt.buchstabe === wahl) ?? raeume[0];
  const blick = (gewaehlt?.buehne?.kennzahlen ?? []).slice(0, 3);
  return (
    <article className="drt-inhalt schritt">
      <Raumkopf bild={GESPRAECH} zeile="" gross="Gehen wir den nächsten Schritt gemeinsam" alleUnterlagen={alleUnterlagen}
        unter={`Fordern Sie den Vertragsentwurf an oder stellen Sie Ihre Frage.${kontakt.name ? ` ${kontakt.name} antwortet persönlich.` : ""}`} />
      <div className="drt-blatt">
        {gewaehlt ? (
          <section className="drt-abschluss drt-entwurf" aria-label="Vertragsentwurf anfordern">
            <div>
              <h2>Der Vertragsentwurf</h2>
              {raeume.length > 1 ? (
                <div className="drg-wahl" role="group" aria-label="Projekt">
                  {raeume.map((r) => <button key={r.projekt.buchstabe} type="button" aria-pressed={r === gewaehlt} onClick={() => setWahl(r.projekt.buchstabe)}>{r.projekt.titel}</button>)}
                </div>
              ) : null}
            </div>
            <div className="drt-wege">
              {gewaehlt.buehne?.claim ? <p className="drt-satz">{grosserSatz(gewaehlt.buehne.claim)}</p> : null}
              {blick.length ? (
                <dl className="ein-angaben" aria-label={`${gewaehlt.projekt.titel} auf einen Blick`}>
                  {blick.map((k, i) => <div key={`${gewaehlt.projekt.buchstabe}-${i}`}><dt>{satz(k.label)}</dt><dd>{satz(k.wert)}</dd></div>)}
                </dl>
              ) : null}
              <AbschlussKnopf r={gewaehlt} anfragen={anfragen} senden={senden} kontakt={kontakt} />
            </div>
          </section>
        ) : null}
        <Block klasse="drt-abschluss" label="Frage stellen">
          {() => (
            <>
              <div><h2>Eine Frage vorab?</h2></div>
              <div className="drt-wege"><FrageFeld projekt={null} anfragen={anfragen} senden={senden} zuruecksetzen={zuruecksetzen} email={email} offenStart /></div>
            </>
          )}
        </Block>
        <Block klasse="drt-abschluss" label="Ihr Rundgang">
          {() => (
            <>
              <div><h2>Ihr Rundgang</h2></div>
              <div className="drt-wege">
                <ol className="drt-rueckblick">
                  {raeume.map((r, i) => (
                    <li key={r.projekt.buchstabe}>
                      <button type="button" onClick={() => gehe(i + 1)}>
                        <span><b>{r.projekt.titel}</b>{r.buehne?.claim ? <small>{grosserSatz(r.buehne.claim)}</small> : null}</span>
                        <Pfeil />
                      </button>
                    </li>
                  ))}
                </ol>
                <div className="drt-links">
                  <button type="button" className="ein-text" onClick={alleUnterlagen}>Alle Unterlagen</button>
                  <a className="ein-text" href={`${API}/nda.pdf`} target="_blank" rel="noopener">Ihr Exemplar der Vereinbarung</a>
                  {kontakt.email ? <a className="ein-text" href={`mailto:${kontakt.email}`}>{kontakt.email}</a> : null}
                  <button type="button" className="ein-text" onClick={abmelden}>Abmelden</button>
                </div>
              </div>
            </>
          )}
        </Block>
      </div>
      <Fuss />
    </article>
  );
}

// ── Leinwand: PDF und Bilder im Raum öffnen (am Telefon öffnen PDFs im neuen Tab) ──
function Leinwand({ dok, zu }: { dok: TourDok; zu: () => void }) {
  const knopf = useRef<HTMLButtonElement | null>(null);
  const url = dokUrl(dok);
  const bild = dok.typ === "PNG" || dok.typ === "JPG";
  useEffect(() => {
    const vorher = document.activeElement as HTMLElement | null;
    knopf.current?.focus();
    return () => { vorher?.focus?.(); };
  }, []);
  return (
    <div className="drt-leinwand" role="dialog" aria-modal="true" aria-label={dok.titel} onClick={(e) => { if (e.target === e.currentTarget) zu(); }}>
      <div className="drt-papier">
        <div className="drt-papier-kopf">
          <p><b>{dok.titel}</b><small>{dokMeta(dok)} · vertraulich</small></p>
          <p className="drt-papier-wege">
            <a href={url} target="_blank" rel="noopener">Neuer Tab</a>
            <a href={`${url}?laden=1`} download>Herunterladen</a>
            <button ref={knopf} type="button" onClick={zu}>Schließen</button>
          </p>
        </div>
        <div className="drt-papier-blatt">{bild ? <img src={url} alt={dok.titel} /> : <iframe src={url} title={dok.titel} />}</div>
      </div>
    </div>
  );
}

// ── Zeichen (selbst gezeichnet, 1,5 px, currentColor) ──────────────────────
function Pfeil({ links = false }: { links?: boolean }) { return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="drt-pfeil">{links ? <path d="M14.5 6.5L9 12l5.5 5.5" /> : <path d="M9.5 6.5L15 12l-5.5 5.5" />}</svg>; }
