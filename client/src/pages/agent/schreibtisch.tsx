// ═══════════════════════════════════════════════════════════════════════════
// /agent/start — Raum 1: Der Schreibtisch (23.08.2026)
//
// Was heute zählt, in Reihenfolge: Termine, Rückrufe, offene Aufgaben,
// Kasse. Keine Listen mit zwanzig Spalten – Karten, ein Klick (anrufen,
// Akte). Daten: /agent/start (Verdienst, Kundenzahlen, Zusagen),
// /agent/termine, /agent/tickets/zaehler. Telefon: Ereignis `fiaon-anrufen`.
// Die bisherige Startseite bleibt unter /agent/start-alt erreichbar.
//
// E-561 (09.12.2026): Wer eine Rolle in FIAON Global hat (Chefbüro-Einstellungen), sieht hier die GLOBAL-STARTANSICHT
// (./global-start.tsx) — eine Liste für heute je Rolle. Dieser Schreibtisch ist dann die „Alte Ansicht“: unverändert,
// über den Schalter erreichbar, mit einem Balken, der zurückführt. Alle anderen Konten sehen ihn wie bisher.
//
// E-567 (09.12.2026) — im neuen Office-Stil (Justin: „Mischung aus B und C … es soll nichts mehr Blaues geben“):
//   C oben: Datum mit laufender Uhr, ein dünner Satz für heute, „Als Nächstes“ (die eine dunkle Stelle) und die
//     Kacheln mit je einer dünnen Zahl (jede führt in ihren Raum).
//   „Neu von Mara“ bleibt als eigene Karte sichtbar, wenn es etwas gibt (der Kunde wartet).
//   B darunter: Reiter „Heute dran · Jetzt dran · Nächste Tage“ — links die Liste, rechts die Einzelheiten mit allen
//     Knöpfen (Anrufen, Akte, Öffnen). Am Handy Liste → Einzelheiten mit „Zurück“.
//   Ganz unten „Mehr für dich“ (Availability, Earnings, Academy, bisherige Startseite).
// Die Seite steht immer im ALTEN Rahmen (Konten ohne Global-Rolle, „Alte Ansicht“) — in seiner hellen Fläche.
// Rückmeldungen stehen immer im Bild (eigene Meldung, siehe ./schreibtisch-teile.tsx), dazu an der Stelle des Klicks.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as TastenEreignis } from "react";
import { Link } from "wouter";
import { Phone } from "lucide-react";
import { AgentShell, api } from "./shared";
import { useOffice } from "./OfficeShell";
import { useAcademyFortschritt } from "./academy/fortschritt";
import "@/styles/office-termintreue.css";
import { terminArtAusQuelle } from "@shared/fiaon-termin-art";
import { maraMarke, MARA_NEU_STUNDEN } from "@shared/fiaon-mara-marke";
import { Rundgang } from "@/components/agent/Rundgang";
import { HeuteDranBlock, type HeuteDranStand } from "@/components/agent/HeuteDran";
import { RUNDGAENGE } from "./rundgaenge";
import { GlobalStart, AltBalken, StartLaedt } from "./global-start";
import { RUNDGANG_ALT_SCHALTER } from "./rundgang-global-start";
import { useNeueSeite, Zahl, Leer, ohneBewegung } from "./office-neu/bausteine";
import { useStMeldung, useStAuswahl, StFlaeche, StListenKopf, StZeile, StGruppe, StAkte, StSkelett, StPfeil, StHaken } from "./schreibtisch-teile";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-schreibtisch.css";

const euro = (c: number) => (c / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const uhr = (iso: string) => new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const heuteIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
// 17.09.2026 (E-188): Ein Erstgespräch zu FIAON Global hängt an einem
// Firmenkontakt ohne Antrag — seine „Akte" ist das Firmen-Cockpit. Die
// Vertriebsakte zeigt nur eigene Kunden und bliebe für ihn leer.
const terminZiel = (t: any) => {
  const pid = t.personId ?? t.person_id;
  return t.quelle === "global" ? `/agent/firmen?person=${pid}` : `/agent/kunden?person=${pid}`;
};
const anrufen = (nummer: string | null | undefined, personId: number | null, name: string) => { if (!nummer) return; window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer, personId, name } })); };
const sanft = (): ScrollBehavior => (ohneBewegung() ? "auto" : "smooth");
/** Ziele des Rundgangs „dashboard“ (rundgaenge.ts): Diese Klassen müssen an den passenden Stellen stehen. */
const ZIEL = { kacheln: "st-kachel", heute: "st-heute", jetzt: "st-block", mara: "st-mara-block" } as const;
const tagKurz = (iso: string) => new Date(iso).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" });

// ═══════════════════════════════════════════════════════════════════════════
// NEU VON MARA (24.09.2026, E-236)
//
// Justin: „im jeweiligen Dashboard anzeigen lassen, dass ein neuer Termin über
// Mara gebucht wurde". Mara trägt Rückrufe selbst beim Betreuer ein
// (herkunft mara_whatsapp/mara_mail) oder der Kunde bucht über ihren Link
// (mara_whatsapp_link). Ohne Hinweis stand so ein Termin still in der Liste —
// der Mitarbeiter hat ihn nie angelegt und wusste nicht, dass der Kunde wartet.
//
// Der Block zeigt jeden Mara-Termin, der in den letzten 72 Stunden
// eingetragen wurde und noch bevorsteht. „Gesehen" blendet ihn für DIESES
// Gerät aus (localStorage, reine Bequemlichkeit — der Termin selbst steht
// weiter im Kalender und in den Listen darunter, mit Marke).
// ═══════════════════════════════════════════════════════════════════════════
const MARA_GESEHEN_KEY = "fiaon-mara-termine-gesehen";
function maraGesehenLesen(): number[] {
  try { const v = JSON.parse(localStorage.getItem(MARA_GESEHEN_KEY) || "[]"); return Array.isArray(v) ? v.map(Number).filter(Number.isFinite) : []; }
  catch { return []; }
}
function maraGesehenSchreiben(ids: number[]) {
  // Nur die letzten 200 — die Liste soll nicht endlos wachsen.
  try { localStorage.setItem(MARA_GESEHEN_KEY, JSON.stringify(ids.slice(-200))); } catch { /* gesperrt: dann eben erneut sichtbar */ }
}
/** Die Aufschrift „von Mara" neben der Terminart — dieselbe wie im Kalender. */
function MaraHinweis({ herkunft }: { herkunft?: string | null }) {
  const m = maraMarke(herkunft);
  if (!m) return null;
  return <span className="st-mara r-schreibtisch-mara-marke" title={m.titel}>{m.text}<span className="sr-only on-nur-leser"> – {m.titel}</span></span>;
}

export default function AgentSchreibtischPage() { return <AgentShell><Weiche /></AgentShell>; }

/** E-561: neue Ansicht (FIAON Global), alte Ansicht (dieser Schreibtisch) — oder noch unklar (erstes Öffnen des Geräts). */
function Weiche() {
  const { start } = useOffice();
  if (start.stand === "laedt") return <StartLaedt />;
  if (start.stand === "global") return <GlobalStart />;
  return <SchreibtischInnen />;
}

type Reiter = "heute" | "jetzt" | "tage";
type JetztEintrag =
  | { id: string; art: "termin"; t: any }
  | { id: string; art: "rueckruf"; r: any }
  | { id: string; art: "zusage"; z: any }
  | { id: string; art: "karte"; k: any };
/** Gleiche Kennung zweimal (zwei Rückrufe derselben Person)? Dann „-2“, „-3“ anhängen — jede Zeile bleibt wählbar. */
function eindeutig<T extends { id: string }>(liste: T[]): T[] {
  const gesehen = new Map<string, number>();
  return liste.map((e) => { const n = (gesehen.get(e.id) ?? 0) + 1; gesehen.set(e.id, n); return n === 1 ? e : { ...e, id: `${e.id}-${n}` }; });
}

function SchreibtischInnen() {
  // `ansicht` = neue/alte Ansicht (E-561) — bewusst nicht `start`: So heißt hier schon die Antwort von /agent/start.
  const { dunkel, start: ansicht } = useOffice();
  // E-567: im neuen Stil gebaut. Im alten Rahmen (immer, siehe Weiche) steht die Seite in seiner hellen Fläche —
  // dunkel(false), falls das Ladebild davor (StartLaedt) die dunkle Fläche eingeschaltet hat.
  const neuerRahmen = useNeueSeite("Dashboard");
  useEffect(() => { dunkel(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const { melden, meldungen } = useStMeldung(neuerRahmen);
  const [start, setStart] = useState<any>(null);
  const [termine, setTermine] = useState<any[]>([]);
  const [anliegen, setAnliegen] = useState<number>(0);
  const [aufgabenOffen, setAufgabenOffen] = useState<number>(0);
  const [fehler, setFehler] = useState<string | null>(null);
  const [geladen, setGeladen] = useState(false);
  const [laedtNeu, setLaedtNeu] = useState(false);
  // Klappt das stille Neuladen (alle 2 Minuten) nicht, sagt das EINE Meldung im Bild — der Hinweis oben ist beim Arbeiten
  // in den Listen nicht zu sehen. Dazu steht an den Reitern, von wann die Zahlen sind.
  const [standUhr, setStandUhr] = useState<string | null>(null);
  const standRef = useRef<string | null>(null);
  const warGut = useRef(false);
  const meldenRef = useRef(melden);
  meldenRef.current = melden;
  const gescheitert = () => {
    if (warGut.current) meldenRef.current(`Das Dashboard ließ sich nicht neu laden. Die Zahlen sind von ${standRef.current} Uhr.`, "fehler");
    warGut.current = false;
  };
  const laden = () =>
    // ── 24.08.2026: DIE KACHEL HIESS „AUFGABEN & ANLIEGEN" UND ZÄHLTE NUR
    // ANLIEGEN ────────────────────────────────────────────────────────────
    // VORHER holte diese Seite ausschließlich /agent/tickets/zaehler — das
    // sind die Kunden-ANLIEGEN — und schrieb die Zahl unter die Beschriftung
    // „Aufgaben & Anliegen", verlinkt auf /agent/aufgaben.
    // GEMESSEN bei einem Vertriebskonto: 22 offene Aufgaben und 1
    // offenes Anliegen. Die Kachel zeigte 1 und schickte ihn auf eine Seite
    // mit 22 Zeilen.
    // NACHHER kommen beide Zahlen aus denselben Quellen wie die Marken in der
    // Leiste (/agent/vermerke/zahlen und /agent/tickets/zaehler) und stehen
    // getrennt beschriftet nebeneinander.
    Promise.all([
      api("/agent/start"), api("/agent/termine"),
      api("/agent/tickets/zaehler"), api("/agent/vermerke/zahlen"),
    ]).then(([s, t, z, v]) => {
      // E-567: Ein späteres gutes Laden nimmt den alten Fehler wieder weg (vorher blieb er bis zum Neuladen stehen).
      if (s.ok) {
        setStart(s.json); setFehler(null);
        standRef.current = uhr(new Date().toISOString()); setStandUhr(standRef.current); warGut.current = true;
      } else { setFehler(s.json?.error || "Das Dashboard konnte nicht geladen werden."); gescheitert(); }
      if (t.ok) setTermine(t.json.termine || []);
      if (z.ok) setAnliegen((z.json.meine || 0) + (z.json.pool || 0));
      if (v.ok) setAufgabenOffen((v.json.heute || 0) + (v.json.ueberfaellig || 0) + (v.json.auftraege || 0));
      return !!s.ok;
    }).catch(() => { setFehler("Keine Verbindung."); gescheitert(); return false; })
      .finally(() => setGeladen(true));
  useEffect(() => { laden(); const i = setInterval(laden, 120_000); return () => clearInterval(i); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /** „Nochmal laden“ am Fehler-Hinweis — dieselbe Abfrage, mit Rückmeldung im Bild. */
  const titelRef = useRef<HTMLHeadingElement>(null);
  const nochmal = async () => {
    if (laedtNeu) return;
    setLaedtNeu(true);
    const ok = await laden();
    setLaedtNeu(false);
    melden(ok ? "Das Dashboard ist wieder aktuell." : "Das hat noch nicht geklappt. Versuch es gleich noch einmal.", ok ? "gut" : "fehler");
    // Geklappt: Der Hinweis samt Knopf verschwindet — der Fokus geht auf den Satz für heute, nicht ins Leere.
    if (ok) window.requestAnimationFrame(() => titelRef.current?.focus({ preventScroll: true }));
  };

  const heute = heuteIso();
  const termineHeute = useMemo(() => termine.filter((t) => new Date(t.beginn).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) === heute).sort((a, b) => new Date(a.beginn).getTime() - new Date(b.beginn).getTime()), [termine, heute]);
  const termineSpaeter = useMemo(() => termine.filter((t) => new Date(t.beginn).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) > heute), [termine, heute]);
  // ── 24.08.2026: „RÜCKRUFE" WAREN GAR KEINE RÜCKRUFE ───────────────────────
  // VORHER stand hier „const zusagen = start?.zusagen || []" — das ist die
  // Liste ALLER Kunden mit einem Zahlungs-Zusagedatum, ohne jede Zeitgrenze
  // (die Abfrage in /agent/start hat LIMIT 60). Die Seite schrieb darüber
  // „Heute … und N Rückrufe" und rendert jede Zeile als „Rückruf".
  // GEMESSEN bei einem Vertriebskonto am 24.08.2026: 35 solcher Zeilen —
  // davon 0 mit Zusage auf heute, 30 in der Vergangenheit, 5 in der Zukunft.
  // Seine 9 ECHTEN Rückrufe (Gesprächsergebnis „rueckruf_termin", vom Server
  // als „rueckrufe" mitgeliefert) standen überhaupt nicht auf der Seite.
  // NACHHER: zwei getrennte, ehrlich beschriftete Mengen, beide auf „heute
  // oder früher fällig" begrenzt — nur das gehört auf einen Tagesplan.
  const zusagenFaellig: any[] = useMemo(
    () => ((start?.zusagen || []) as any[])
      .filter((z) => z.zusagedatum && String(z.zusagedatum).slice(0, 10) <= heute)
      .sort((a, b) => String(a.zusagedatum).localeCompare(String(b.zusagedatum))),
    [start, heute],
  );
  const rueckrufeFaellig: any[] = useMemo(
    () => ((start?.rueckrufe || []) as any[])
      .filter((r) => r.am && new Date(r.am).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) <= heute),
    [start, heute],
  );
  const v = start?.verdienst || {}; const k = start?.kunden || {};
  const [mandate, setMandate] = useState<number | null>(null);
  const [mandateFehler, setMandateFehler] = useState(false);
  useEffect(() => { api("/agent/vertrieb/mandate").then((r) => { if (r.ok) setMandate(Number(r.json.anzahl ?? r.json.mandate ?? 0)); else setMandateFehler(true); }).catch(() => setMandateFehler(true)); }, []);
  const [jetzt, setJetzt] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setJetzt(new Date()), 1_000); return () => clearInterval(i); }, []); // Uhr live (Justin 23.08.)
  const datum = jetzt.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Berlin" });
  const uhrzeit = jetzt.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Europe/Berlin" });
  const naechster = termineHeute.find((t) => new Date(t.beginn).getTime() > Date.now() - 15 * 60000);
  // ── Neu von Mara (E-236) ─────────────────────────────────────────────────
  const [maraGesehen, setMaraGesehen] = useState<number[]>(() => maraGesehenLesen());
  const maraNeu = useMemo(() => termine
    .filter((t) => maraMarke(t.herkunft) && t.status === "gebucht" && t.gebuchtAm
      && Date.now() - new Date(t.gebuchtAm).getTime() < MARA_NEU_STUNDEN * 3_600_000
      && new Date(t.beginn).getTime() > Date.now() - 15 * 60000
      && !maraGesehen.includes(Number(t.id)))
    .sort((a, b) => new Date(a.beginn).getTime() - new Date(b.beginn).getTime()), [termine, maraGesehen]);
  // Die Zeile gleitet erst hinaus, dann rückt der Rest nach. Bis dahin (und kurz danach) zählt kein zweiter Tipp — sonst
  // blendete ein Doppeltipp gleich den nächsten Kunden mit aus.
  const [maraGeht, setMaraGeht] = useState<number[]>([]);
  const maraSperre = useRef(0);
  const maraAbhaken = (ids: number[]) => {
    if (Date.now() < maraSperre.current) return;
    const dauer = ohneBewegung() ? 0 : 260;
    maraSperre.current = Date.now() + dauer + 400;
    setMaraGeht(ids);
    window.setTimeout(() => { setMaraGeht([]); maraSpeichern(ids); }, dauer);
  };
  const maraSpeichern = (ids: number[]) => {
    const neu = Array.from(new Set([...maraGesehen, ...ids]));
    maraGesehenSchreiben(neu); setMaraGesehen(neu);
    // E-567: Rückmeldung im Bild — und der Fokus springt zur nächsten Zeile (oder zu den Reitern, wenn keine mehr da ist).
    const rest = maraNeu.filter((t) => !ids.includes(Number(t.id)));
    const stelle = Math.max(0, maraNeu.findIndex((t) => ids.includes(Number(t.id))));
    const naechste = rest[Math.min(stelle, rest.length - 1)];
    melden(ids.length > 1 ? `Alle ${ids.length} als gesehen markiert. Die Termine bleiben im Kalender.` : "Als gesehen markiert. Der Termin bleibt im Kalender.");
    window.requestAnimationFrame(() => {
      let ziel = naechste ? document.getElementById(`st-mara-gesehen-${naechste.id}`) : document.getElementById(`st-reiter-${reiterRef.current}`);
      // Am Handy sind die Reiter weg, solange Einzelheiten offen sind — dann der Name dort.
      if (ziel && !ziel.offsetParent) ziel = document.querySelector<HTMLElement>(".r-schreibtisch-panel:not([hidden]) .r-schreibtisch-akte-titel");
      (ziel as HTMLElement | null)?.focus({ preventScroll: true });
    });
  };
  // Was heute wirklich auf dem Tisch liegt — dieselbe Menge, die „Jetzt dran"
  // darunter Zeile für Zeile zeigt. Die Überschrift darf nichts anderes zählen.
  const dranGesamt = termineHeute.length + rueckrufeFaellig.length + zusagenFaellig.length;

  // ── KONTO & KARTE: WER IST HEUTE BEREIT? (24.08.2026) ────────────────────
  // Justin: „Ja, in die Tagesliste bitte bei den Mitarbeitern, die die Kunden
  // betreuen." Bewusst eine EIGENE Gruppe unten in „Jetzt dran" und nicht
  // zwischen den Terminen: Ein Termin um 10:00 ist zeitgebunden, ein bereiter
  // Kunde nicht — er darf die Reihenfolge des Tages nicht durcheinanderbringen,
  // aber er darf auch nicht untergehen. Die Liste blendet aus, wem schon
  // geschickt wurde; ein zweiter Link wirkt wie eine Mahnung.
  const [karteBereit, setKarteBereit] = useState<any[]>([]);
  useEffect(() => {
    let an = true;
    api("/agent/karte/bereit/liste").then((r) => { if (an && r.ok) setKarteBereit(r.json.kunden || []); });
    return () => { an = false; };
  }, []);
  // E-IT-B (08.10.2026): Arbeit sind „Mail kam nicht an“ und „eingeladen, nicht geklickt“; „bereit“ und
  // „wartet auf Widerrufsfrist“ laufen von selbst und stehen nur zur Information in der Liste.
  const karteArbeit = useMemo(() => karteBereit.filter((k: any) => k.zustand === "nicht_angekommen" || k.zustand === "nicht_geklickt"), [karteBereit]);
  // Gemessen 08.10. (Produktion, nur lesend): je Betreuer bis zu 88 Fälle — „Jetzt dran“ zeigt die ersten acht
  // (nicht angekommen zuerst, dann die am längsten Eingeladenen), der Rest steht im Bestand-Filter.
  const KARTE_SICHTBAR = 8;

  // ── E-567: die Reiter (B) ────────────────────────────────────────────────
  const [heuteStand, setHeuteStand] = useState<HeuteDranStand>({ geladen: false, sichtbar: true, offen: 0 });
  const [reiter, setReiter] = useState<Reiter>("heute");
  const reiterRef = useRef<Reiter>(reiter);
  reiterRef.current = reiter;
  const werkRef = useRef<HTMLElement>(null);
  // Ohne Tagesliste (Geschäftsführung, Testkonten) gibt es „Heute dran“ nicht — dann beginnt die Seite mit „Jetzt dran“.
  useEffect(() => { if (heuteStand.geladen && !heuteStand.sichtbar && reiter === "heute") setReiter("jetzt"); }, [heuteStand, reiter]);
  const reiterListe: { key: Reiter; titel: string; zahl: number | null; ziel: string; hinweis: string }[] = [
    ...(heuteStand.sichtbar ? [{ key: "heute" as Reiter, titel: "Heute dran", zahl: heuteStand.geladen && !heuteStand.fehler ? heuteStand.offen : null, ziel: ZIEL.heute, hinweis: "Alles für heute aus allen Räumen – nach Wichtigkeit sortiert." }] : []),
    { key: "jetzt", titel: "Jetzt dran", zahl: geladen ? dranGesamt : null, ziel: ZIEL.jetzt, hinweis: "Termine von heute, fällige Rückrufe und Zahlungszusagen." },
    { key: "tage", titel: "Nächste Tage", zahl: geladen ? termineSpaeter.length : null, ziel: "", hinweis: "Alle Termine ab morgen." },
  ];
  const reiterWaehlen = (r: Reiter, hinScrollen = false) => {
    setReiter(r);
    // Von weiter oben (Knopf in „Als Nächstes“): zur Liste rollen und den Reiter in den Fokus nehmen.
    if (hinScrollen) window.requestAnimationFrame(() => {
      werkRef.current?.scrollIntoView({ block: "start", behavior: sanft() });
      document.getElementById(`st-reiter-${r}`)?.focus({ preventScroll: true });
    });
  };
  const reiterTasten = (e: TastenEreignis) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = reiterListe.findIndex((r) => r.key === reiter);
    const n = reiterListe[(i + (e.key === "ArrowRight" ? 1 : -1) + reiterListe.length) % reiterListe.length];
    setReiter(n.key);
    document.getElementById(`st-reiter-${n.key}`)?.focus();
  };

  // „Jetzt dran“ und „Nächste Tage“ als Listen mit Auswahl (dieselben Mengen wie vorher, dieselbe Reihenfolge).
  const jetztListe: JetztEintrag[] = useMemo(() => eindeutig<JetztEintrag>([
    ...termineHeute.map((t) => ({ id: `t${t.id}`, art: "termin" as const, t })),
    ...rueckrufeFaellig.map((r) => ({ id: `r${r.personId}`, art: "rueckruf" as const, r })),
    ...zusagenFaellig.map((z) => ({ id: `z${z.personId}`, art: "zusage" as const, z })),
    ...karteArbeit.slice(0, KARTE_SICHTBAR).map((k: any) => ({ id: `kk${k.personId}`, art: "karte" as const, k })),
  ]), [termineHeute, rueckrufeFaellig, zusagenFaellig, karteArbeit]);
  const jetztAuswahl = useStAuswahl("jetzt", jetztListe.map((e) => e.id), { aktiv: reiter === "jetzt", melden });
  const jetztGewaehlt = jetztListe.find((e) => e.id === jetztAuswahl.gewaehlt) ?? null;
  const tageListe = useMemo(() => termineSpaeter.map((t) => ({ id: `s${t.id}`, t })), [termineSpaeter]);
  const tageAuswahl = useStAuswahl("tage", tageListe.map((e) => e.id), { aktiv: reiter === "tage", melden });
  const tageGewaehlt = tageListe.find((e) => e.id === tageAuswahl.gewaehlt) ?? null;

  // Eine Zeile in „Jetzt dran“: links die Zeit (oder die Art), rechts der Anruf-Knopf, wenn es eine Nummer gibt.
  const anrufRund = (nummer: string | null | undefined, name: string, tun: () => void) => (nummer
    ? <button type="button" className="r-schreibtisch-rund" onClick={tun} aria-label={`${name} anrufen`} title={`${name} anrufen`}><Phone size={16} strokeWidth={1.8} aria-hidden="true" /></button>
    : null);
  const keineNummer = <p className="r-schreibtisch-ohne-nummer"><i className="on-punkt-farbe still" aria-hidden="true" />Keine Telefonnummer hinterlegt – öffne die Akte und trag sie dort ein.</p>;

  return (
    <div className={`r-schreibtisch st${neuerRahmen ? "" : " alt-rahmen"}`} data-fiaon="schreibtisch">
      {/* E-561: In der alten Ansicht steht oben der Weg zurück zur Global-Startansicht (nur für Konten mit Global-Rolle). */}
      <AltBalken />

      {/* ── C · Kopf: Datum mit laufender Uhr, ein Satz für heute ───────────────────────────────────────── */}
      <header className="r-schreibtisch-kopf st-kopf">
        <div className="r-schreibtisch-kopf-text">
          <span className="r-schreibtisch-auge st-pille">
            <i className="r-schreibtisch-live" aria-hidden="true" />{datum}<span aria-hidden="true">·</span><time className="st-uhr" aria-label={`Es ist ${uhrzeit} Uhr`}>{uhrzeit}</time>
          </span>
          {/* 24.08.2026: VORHER „Heute N Gespräche und M Rückrufe" — M war die
              Zahl der Zahlungszusagen ohne Zeitgrenze (bei einem Konto 35, davon 0
              auf heute). NACHHER nennt die Zeile genau die Mengen, die
              darunter in „Jetzt dran" stehen, jede mit ihrem eigenen Namen. */}
          {!geladen
            ? <div className="on-skelett r-schreibtisch-titel-skelett" aria-busy="true" aria-label="Dein Tag wird geladen" />
            : <h1 ref={titelRef} tabIndex={-1} className="r-schreibtisch-titel">{dranGesamt ? <>Heute <span className="st-verlauf">{termineHeute.length} {termineHeute.length === 1 ? "Termin" : "Termine"}</span>{rueckrufeFaellig.length ? <>, {rueckrufeFaellig.length} {rueckrufeFaellig.length === 1 ? "Rückruf" : "Rückrufe"}</> : null}{zusagenFaellig.length ? <>, {zusagenFaellig.length} fällige {zusagenFaellig.length === 1 ? "Zahlungszusage" : "Zahlungszusagen"}</> : null}.</> : fehler && !start ? <>Heute kein Termin – <span className="st-verlauf leise">der Rest lädt gerade nicht.</span></> : <>Ein ruhiger Tag – <span className="st-verlauf leise">Zeit für neue Kunden.</span></>}</h1>}
          <p className="r-schreibtisch-unter">{naechster ? "Dein nächster Termin steht gleich hier unten. Ein Klick: anrufen oder Akte." : "Alles, was heute zählt, steht hier in Reihenfolge. Ein Klick: anrufen oder Akte."}</p>
        </div>
        {/* Vorher: „Dein Tag"-Karte. Nachher (E-052): entfernt – die Zahlen leben im Wallet/Bestand. */}
      </header>

      {/* Ein Ladefehler: was fehlt, warum — und „Nochmal laden“ direkt daneben (vorher nur „Serverfehler“, ohne Ausweg). */}
      {fehler && (
        <div className="r-schreibtisch-hinweis st-fehler" role="alert">
          <i className="on-punkt-farbe rot" aria-hidden="true" />
          <div className="r-schreibtisch-hinweis-text">
            <b>Ein Teil des Dashboards fehlt gerade.</b>
            <small className="on-fehlertext">Grund: {String(fehler).replace(/[.\s]+$/, "")}. Termine und Zahlen können unvollständig sein.</small>
          </div>
          {/* aria-disabled statt disabled: Der Fokus bleibt auf dem Knopf, während er lädt. */}
          <button type="button" className="on-leise-knopf klein" aria-disabled={laedtNeu} onClick={() => void nochmal()}>{laedtNeu ? "Lädt …" : "Nochmal laden"}</button>
        </div>
      )}

      {/* ── C · „Als Nächstes“ (die eine dunkle Stelle) + die Kacheln ──────────────────────────────────────
          Vorher: 4 Kacheln (auch Rückrufe/heiße Kunden). Nachher (E-052): Termine heute · Aufgaben & Anliegen · Mein Bestand.
          24.08.2026: Aus einer Kachel „Aufgaben & Anliegen" mit NUR den
          Anliegen (gemessen: 1 statt 22 + 1) werden zwei getrennte Kacheln, jede
          mit ihrer eigenen Quelle und ihrem eigenen Ziel. */}
      <div className="r-schreibtisch-oben">
        <section className="r-schreibtisch-naechst" aria-label="Als Nächstes">
          {!geladen ? (
            <div className="r-schreibtisch-naechst-laedt" aria-busy="true" aria-label="Wird geladen"><i /><i /><i /></div>
          ) : naechster ? (
            <>
              <span className="r-schreibtisch-naechst-auge">Als Nächstes · {naechster.art || terminArtAusQuelle(naechster.quelle).text}</span>
              <span className="r-schreibtisch-naechst-zeit">{uhr(naechster.beginn)}</span>
              <b className="r-schreibtisch-naechst-titel">{naechster.name}</b>
              <span className="r-schreibtisch-naechst-text">
                {naechster.notiz || `${naechster.dauerMin || naechster.dauer_min || 15} Minuten · die Akte liegt bereit.`}
              </span>
              <div className="r-schreibtisch-naechst-knoepfe">
                <button type="button" className="r-schreibtisch-weiss" onClick={() => anrufen(naechster.telefon ?? naechster.primary_phone, naechster.personId ?? naechster.person_id, naechster.name)}
                        // aria-disabled statt disabled: Der Knopf bleibt erreichbar und nennt seinen Grund (anrufen() tut ohne Nummer nichts).
                        aria-disabled={!(naechster.telefon ?? naechster.primary_phone) || undefined} title={(naechster.telefon ?? naechster.primary_phone) ? `${naechster.name} anrufen` : "Keine Telefonnummer hinterlegt"}>
                  <Phone size={15} strokeWidth={1.9} aria-hidden="true" />Anrufen
                </button>
                <Link href={terminZiel(naechster)} className="r-schreibtisch-glas">Akte öffnen</Link>
              </div>
              {!(naechster.telefon ?? naechster.primary_phone) && <span className="r-schreibtisch-naechst-klein">Keine Telefonnummer hinterlegt – trag sie in der Akte ein.</span>}
            </>
          ) : dranGesamt > 0 ? (
            <>
              <span className="r-schreibtisch-naechst-auge">Als Nächstes</span>
              <b className="r-schreibtisch-naechst-titel gross">Kein weiterer Termin heute.</b>
              <span className="r-schreibtisch-naechst-text">In „Jetzt dran“ {dranGesamt === 1 ? "steht noch ein Eintrag" : `stehen ${dranGesamt} Einträge`} für heute – Rückrufe und Zahlungszusagen zuerst.</span>
              <div className="r-schreibtisch-naechst-knoepfe">
                <button type="button" className="r-schreibtisch-weiss" onClick={() => reiterWaehlen("jetzt", true)}>„Jetzt dran“ ansehen</button>
              </div>
            </>
          ) : (
            <>
              <span className="r-schreibtisch-naechst-auge">Als Nächstes</span>
              {/* Ohne Antwort von /agent/start fehlen Rückrufe und Zusagen — dann nicht „nichts Dringendes“ behaupten. */}
              <b className="r-schreibtisch-naechst-titel gross">{fehler && !start ? (termineHeute.length ? "Kein Termin mehr heute." : "Heute kein Termin.") : "Ein ruhiger Tag."}</b>
              <span className="r-schreibtisch-naechst-text">{fehler && !start
                ? "Rückrufe und Zahlungszusagen ließen sich gerade nicht laden – oben steht „Nochmal laden“."
                : "Kein Termin und nichts Dringendes. Nimm dir die heißesten Kunden in der Pipeline vor."}</span>
              <div className="r-schreibtisch-naechst-knoepfe">
                <Link href="/agent/pipeline" className="r-schreibtisch-weiss">Zur Pipeline</Link>
              </div>
            </>
          )}
        </section>

        {/* Die Kacheln: je eine dünne Zahl, jede führt dorthin, wo du damit etwas machst. */}
        <section className={`r-schreibtisch-kacheln ${ZIEL.kacheln}`} aria-label="Deine Zahlen">
          {/* Rundgang „Neu von Mara“: Ohne neue Mara-Termine gibt es ihre Karte nicht — dann zeigt der Schritt hierher, wo sie landen. */}
          <Link href="/agent/kalender" className={`r-schreibtisch-kachel${maraNeu.length === 0 ? ` ${ZIEL.mara}` : ""}`} style={{ ["--i" as any]: 1 }} title="Alle Termine von heute – im Kalender">
            <span className="r-schreibtisch-kachel-titel">Termine heute</span>
            <b className="r-schreibtisch-kachel-zahl"><Zahl n={termineHeute.length} /></b>
            <span className="r-schreibtisch-kachel-fuss">Kalender öffnen<StPfeil /></span>
          </Link>
          <Link href="/agent/aufgaben" className="r-schreibtisch-kachel" style={{ ["--i" as any]: 2 }} title="Heute fällig, überfällig und offene Aufträge – dieselbe Zahl wie in der Leiste">
            <span className="r-schreibtisch-kachel-titel">Aufgaben fällig</span>
            <b className="r-schreibtisch-kachel-zahl"><Zahl n={aufgabenOffen} /></b>
            <span className="r-schreibtisch-kachel-fuss">Tasks öffnen<StPfeil /></span>
          </Link>
          <Link href="/agent/anliegen" className="r-schreibtisch-kachel" style={{ ["--i" as any]: 3 }} title="Offene Anliegen: deine und die noch freien">
            <span className="r-schreibtisch-kachel-titel">Anliegen offen</span>
            <b className="r-schreibtisch-kachel-zahl"><Zahl n={anliegen} /></b>
            <span className="r-schreibtisch-kachel-fuss">Tickets öffnen<StPfeil /></span>
          </Link>
          <Link href="/agent/bestand" className="r-schreibtisch-kachel" style={{ ["--i" as any]: 4 }} title="Deine Kunden mit Mandat">
            <span className="r-schreibtisch-kachel-titel">Mein Bestand</span>
            <b className="r-schreibtisch-kachel-zahl">{mandate != null ? <Zahl n={mandate} /> : "–"}</b>
            <span className="r-schreibtisch-kachel-fuss">{mandateFehler && mandate == null ? "Gerade nicht lesbar" : "Bestand öffnen"}<StPfeil /></span>
          </Link>
          {/* Nur zeigen, wenn es etwas zu zeigen gibt: Eine Kachel mit 0 lehrt
              den Blick, sie zu überspringen — und dann sieht man auch die 3
              nicht mehr. */}
          {/* E-IT-B (08.10.2026): „Bereit für Konto & Karte“ zeigte fast nur Gekündigte (107 von 110) — die
              Automatik lädt alle anderen binnen Minuten ein. Jetzt „nachfassen“: nur, wo ein Mensch etwas tun kann,
              ohne Ausgeschlossene. Die Kachel zählt, was Arbeit ist (nicht die Fälle „wartet auf Widerrufsfrist“). */}
          {karteArbeit.length > 0 && (
            <Link href="/agent/bestand?filter=karte" className="r-schreibtisch-kachel breit" style={{ ["--i" as any]: 5 }} title="Die Einladung kam nicht an oder wurde nicht genutzt">
              <i className="on-punkt-farbe warn" aria-hidden="true" />
              <b className="r-schreibtisch-kachel-zahl"><Zahl n={karteArbeit.length} /></b>
              <span className="r-schreibtisch-kachel-text">
                <span className="r-schreibtisch-kachel-titel">Konto &amp; Karte nachfassen</span>
                <small>Einladung kam nicht an oder wurde nicht genutzt.</small>
              </span>
              <span className="r-schreibtisch-kachel-fuss">Im Bestand ansehen<StPfeil /></span>
            </Link>
          )}
        </section>
      </div>

      {/* ── Neu von Mara — eigene Karte, solange etwas Neues da ist (der Kunde wartet) ─────────────────── */}
      {maraNeu.length > 0 && (
        <section className={`on-karte r-schreibtisch-mara ${ZIEL.mara}`} aria-label="Neue Termine von Mara">
          <div className="r-schreibtisch-mara-kopf">
            <div>
              <span className="r-schreibtisch-mara-auge"><i className="on-punkt-farbe warn" aria-hidden="true" />Neu von Mara</span>
              <h2>{maraNeu.length === 1 ? "Ein Termin wartet auf deinen Anruf." : `${maraNeu.length} Termine warten auf deinen Anruf.`}</h2>
              <p>Von Mara für dich vereinbart oder über ihren Link gebucht. Ruf pünktlich an – Mara hat dem Kunden genau diese Uhrzeit bestätigt.</p>
            </div>
            <span className="r-schreibtisch-mara-zahl"><Zahl n={maraNeu.length} /></span>
          </div>
          <div className="r-schreibtisch-mara-liste">
            {maraNeu.map((t, i) => {
              const m = maraMarke(t.herkunft)!;
              const istHeute = new Date(t.beginn).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) === heute;
              return (
                <div key={`m${t.id}`} className={`r-schreibtisch-mara-zeile st-zeile${maraGeht.includes(Number(t.id)) ? " geht" : ""}`} style={{ ["--i" as any]: i }}>
                  <div className="r-schreibtisch-mara-zeit">
                    <b>{uhr(t.beginn)}</b>
                    <small>{istHeute ? "heute" : tagKurz(t.beginn)}</small>
                  </div>
                  <div className="r-schreibtisch-mara-wer">
                    <b>{t.name}</b>
                    <small>{m.titel}{t.gebuchtAm ? ` · eingetragen ${new Date(t.gebuchtAm).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })} Uhr` : ""}</small>
                    {t.notiz && <small className="r-schreibtisch-mara-notiz" title={t.notiz}>{t.notiz}</small>}
                  </div>
                  <div className="r-schreibtisch-mara-tun">
                    <Link href={terminZiel(t)} className="on-knopf klein">Akte öffnen</Link>
                    <button type="button" id={`st-mara-gesehen-${t.id}`} className="on-leise-knopf klein" onClick={() => maraAbhaken([Number(t.id)])}
                            aria-label={`${t.name}: als gesehen markieren`} title="Blendet den Hinweis auf diesem Gerät aus. Der Termin bleibt im Kalender.">
                      <StHaken />Gesehen
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {maraNeu.length > 1 && (
            <div className="r-schreibtisch-mara-fuss">
              <button type="button" className="on-text-knopf r-schreibtisch-mara-alle" onClick={() => maraAbhaken(maraNeu.map((t) => Number(t.id)))}>Alle als gesehen markieren</button>
              <small>Nur auf diesem Gerät. Die Termine bleiben im Kalender und in „Jetzt dran“.</small>
            </div>
          )}
        </section>
      )}

      {/* ── B · Die Listen für heute: Reiter, links die Liste, rechts die Einzelheiten ─────────────────────── */}
      <section ref={werkRef} className="r-schreibtisch-werk" aria-label="Deine Listen für heute">
        <div className="r-schreibtisch-werk-kopf">
          <div className="on-reiter r-schreibtisch-reiter" role="tablist" aria-label="Deine Listen für heute" onKeyDown={reiterTasten}>
            {reiterListe.map((r) => (
              <button key={r.key} id={`st-reiter-${r.key}`} type="button" role="tab" aria-selected={reiter === r.key} aria-controls={`st-panel-${r.key}`}
                      tabIndex={reiter === r.key ? 0 : -1} title={r.hinweis}
                      // Für den Rundgang: Ist die Liste verborgen, zeigt sein Schritt auf ihren Reiter (sonst auf die Liste selbst).
                      className={reiter === r.key ? "an" : r.ziel} onClick={() => reiterWaehlen(r.key)}>
                {r.titel}<em>{r.zahl ?? (r.key === "heute" && heuteStand.fehler ? "–" : "…")}</em>
              </button>
            ))}
          </div>
          {fehler && start && standUhr && (
            <p className="r-schreibtisch-alt-stand"><i className="on-punkt-farbe rot" aria-hidden="true" />Stand {standUhr} Uhr – nicht aktuell
              <button type="button" className="on-text-knopf" aria-disabled={laedtNeu} onClick={() => void nochmal()}>{laedtNeu ? "Lädt …" : "Nochmal laden"}</button>
            </p>
          )}
        </div>

        {/* E-406 A (19.10.2026): „Heute dran“ — eine Liste aus allen Orten mit Arbeit (Aufträge, Rückrufe, Termine,
            Inkasso, Zahlung gemeldet, Ausweis, Anliegen, Pipeline, Bonität), nach Wirkung sortiert, Menge nach Arbeitszeit. */}
        <HeuteDranBlock aktiv={reiter === "heute"} onStand={setHeuteStand} melden={melden} />

        {/* ── Jetzt dran: Termine, dann Rückrufe, dann Zahlungszusagen — darunter Konto & Karte ─────────── */}
        <div id="st-panel-jetzt" role="tabpanel" aria-labelledby="st-reiter-jetzt" hidden={reiter !== "jetzt"} className={`r-schreibtisch-panel ${ZIEL.jetzt}`}>
          {!geladen ? <StSkelett zeilen={3} label="„Jetzt dran“ wird geladen" /> : jetztListe.length === 0 ? (
            <section className="on-karte r-schreibtisch-leer-karte">
              <StListenKopf titel="Jetzt dran" zahl={0} hinweis="0 heute fällig · Termine, dann Rückrufe, dann Zahlungszusagen" />
              <Leer titel={fehler && !start ? "Heute kein Termin." : "Nichts Dringendes."}
                    text={fehler && !start ? "Rückrufe und Zahlungszusagen ließen sich gerade nicht laden – oben steht „Nochmal laden“." : "Öffne die Pipeline und nimm dir die heißesten Kunden vor."}
                    knopf={<Link href="/agent/pipeline" className="on-leise-knopf klein">Zur Pipeline</Link>} />
            </section>
          ) : (
            <StFlaeche auswahl={jetztAuswahl} label="Jetzt dran"
              liste={(
                <>
                  <StListenKopf titel="Jetzt dran" zahl={dranGesamt} hinweis={`${dranGesamt} heute fällig · Termine, dann Rückrufe, dann Zahlungszusagen`} />
                  {dranGesamt === 0 && <p className="r-schreibtisch-leer-satz">Nichts Dringendes. Öffne die Pipeline und nimm dir die heißesten Kunden vor.</p>}
                  <div className="r-schreibtisch-zeilen">
                    {jetztListe.filter((e) => e.art !== "karte").map((e, i) => {
                      if (e.art === "termin") {
                        const t = e.t; const nr = t.telefon ?? t.primary_phone;
                        return (
                          <StZeile key={e.id} auswahl={jetztAuswahl} id={e.id} i={i} punkt={t.status === "verpasst" ? "rot" : "blau"}
                                   marke={uhr(t.beginn)} markeKlein={`${t.dauerMin || t.dauer_min || 15} min`} titel={t.name}
                                   text={<>{t.art || terminArtAusQuelle(t.quelle).text}{t.status === "verpasst" ? " · verpasst" : ""}<MaraHinweis herkunft={t.herkunft} /></>}
                                   tun={anrufRund(nr, t.name, () => anrufen(t.telefon ?? t.primary_phone, t.personId ?? t.person_id, t.name))} />
                        );
                      }
                      if (e.art === "rueckruf") {
                        const r = e.r;
                        return (
                          <StZeile key={e.id} auswahl={jetztAuswahl} id={e.id} i={i} punkt="warn"
                                   marke={!r.am ? "fällig" : new Date(r.am).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) === heute
                                     ? new Date(r.am).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })
                                     : new Date(r.am).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" })}
                                   markeKlein="Rückruf"
                                   titel={r.name} text={r.notiz || r.terminArtText || "Rückruf vereinbart"}
                                   tun={anrufRund(r.telefon, r.name, () => anrufen(r.telefon, r.personId, r.name))} />
                        );
                      }
                      const z = (e as Extract<JetztEintrag, { art: "zusage" }>).z;
                      return (
                        <StZeile key={e.id} auswahl={jetztAuswahl} id={e.id} i={i} punkt="still"
                                 marke={z.zusagedatum ? new Date(z.zusagedatum).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }) : "fällig"}
                                 markeKlein="Zusage" titel={z.name} text={z.hinweis || z.produkt || "Zahlung zugesagt"}
                                 tun={anrufRund(z.telefonWaehlbar, z.name, () => anrufen(z.telefonWaehlbar, z.personId, z.name))} />
                      );
                    })}
                  </div>
                  {/* ── Bereit für Konto & Karte ──────────────────────────────────
                      Steht bewusst UNTER den zeitgebundenen Punkten: Wer heute seine
                      zweite Rate bezahlt hat, soll heute den Anruf bekommen — aber
                      erst, nachdem der 10-Uhr-Termin gelaufen ist. */}
                  {karteArbeit.length > 0 && (
                    <div className="r-schreibtisch-zeilen r-schreibtisch-karte-gruppe">
                      <StGruppe titel="Konto & Karte – nachfassen" text="Die Einladung kam nicht an oder wurde nicht genutzt – Gekündigte und Gesperrte stehen hier nicht" />
                      {jetztListe.filter((e) => e.art === "karte").map((e, i) => {
                        const kk = (e as Extract<JetztEintrag, { art: "karte" }>).k;
                        return (
                          <StZeile key={e.id} auswahl={jetztAuswahl} id={e.id} i={i + dranGesamt} punkt={kk.zustand === "nicht_angekommen" ? "warn" : "still"}
                                   marke="Karte" markeKlein={kk.zustand === "nicht_angekommen" ? "kam nicht an" : "nicht geklickt"} titel={kk.name} text={kk.satz} />
                        );
                      })}
                      {karteArbeit.length > KARTE_SICHTBAR && (
                        <Link href="/agent/bestand?filter=karte" className="on-text-knopf r-schreibtisch-mehr-link">
                          Alle {karteArbeit.length} im Bestand ansehen<StPfeil />
                        </Link>
                      )}
                    </div>
                  )}
                </>
              )}
              akte={jetztGewaehlt ? (() => {
                const e = jetztGewaehlt;
                if (e.art === "termin") {
                  const t = e.t; const nr = t.telefon ?? t.primary_phone; const m = maraMarke(t.herkunft);
                  return (
                    // 24.08.2026: VORHER fiel die Anzeige auf den TECHNISCHEN Quellwert zurück („agent_manuell“) — NACHHER
                    // übersetzt derselbe Helfer wie im Kalender in Klartext. 24.09.2026 (E-236): „von Mara“ und die Notiz.
                    <StAkte key={e.id} auswahl={jetztAuswahl} zurueckText="Jetzt dran" auge={<>Termin heute{t.status === "verpasst" ? " · verpasst" : ""}</>}
                            zeit={uhr(t.beginn)} zeitKlein={`${t.dauerMin || t.dauer_min || 15} min`} titel={t.name}
                            text={<>{t.art || terminArtAusQuelle(t.quelle).text}{t.status === "verpasst" ? " · verpasst" : ""}<MaraHinweis herkunft={t.herkunft} /></>}
                            chips={t.status === "verpasst" ? <span className="on-marke-chip"><i className="on-punkt-farbe rot" aria-hidden="true" />verpasst – noch nicht abgearbeitet</span> : null}
                            notiz={t.notiz}
                            knoepfe={(
                              <>
                                <button type="button" className="on-knopf" onClick={() => anrufen(t.telefon ?? t.primary_phone, t.personId ?? t.person_id, t.name)} disabled={!nr}><Phone size={15} aria-hidden="true" />Anrufen</button>
                                <Link href={terminZiel(t)} className="on-leise-knopf">Akte öffnen</Link>
                              </>
                            )}
                            tipp={m ? m.satz : "Ruf pünktlich an. In der Akte steht alles zum Kunden – dort hältst du auch fest, wie das Gespräch lief."}>
                      {!nr && keineNummer}
                    </StAkte>
                  );
                }
                if (e.art === "rueckruf") {
                  const r = e.r;
                  return (
                    // Die ECHTEN Rückrufe: Gesprächsergebnis „Rückruf vereinbart", vom Server als „rueckrufe" geliefert.
                    <StAkte key={e.id} auswahl={jetztAuswahl} zurueckText="Jetzt dran" auge="Rückruf · fällig"
                            // Von einem früheren Tag: Der Tag ist das Wichtige, nicht die Uhrzeit (wie links in der Liste).
                            zeit={!r.am ? "fällig" : new Date(r.am).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) === heute ? uhr(r.am) : new Date(r.am).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" })}
                            zeitKlein={r.am && new Date(r.am).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) !== heute ? `fällig seit ${uhr(r.am)} Uhr` : undefined}
                            titel={r.name} text={r.notiz || r.terminArtText || "Rückruf vereinbart"}
                            knoepfe={(
                              <>
                                <button type="button" className="on-knopf" onClick={() => anrufen(r.telefon, r.personId, r.name)} disabled={!r.telefon}><Phone size={15} aria-hidden="true" />Anrufen</button>
                                <Link href={`/agent/kunden?person=${r.personId}`} className="on-leise-knopf">Akte öffnen</Link>
                              </>
                            )}
                            tipp="Zugesagte Rückrufe sind Versprechen. Darum stehen sie vor allem anderen, was du dir selbst vorgenommen hast.">
                      {!r.telefon && keineNummer}
                    </StAkte>
                  );
                }
                if (e.art === "zusage") {
                  const z = e.z;
                  return (
                    // Die Zahlungszusagen — heute oder früher fällig (Feld „zusagedatum“, nicht „zusageAm“).
                    <StAkte key={e.id} auswahl={jetztAuswahl} zurueckText="Jetzt dran" auge="Zahlungszusage · fällig"
                            zeit={z.zusagedatum ? new Date(z.zusagedatum).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }) : "fällig"}
                            zeitKlein={z.zusagedatum ? "zugesagt bis" : undefined}
                            titel={z.name} text={z.hinweis || z.produkt || "Zahlung zugesagt"}
                            chips={typeof z.betrag === "number" && z.betrag > 0 ? <span className="on-marke-chip" title="Betrag der letzten Bestellung – was davon noch offen ist, steht in der Akte">Betrag {euro(z.betrag)}</span> : null}
                            knoepfe={(
                              <>
                                <button type="button" className="on-knopf" onClick={() => anrufen(z.telefonWaehlbar, z.personId, z.name)} disabled={!z.telefonWaehlbar}><Phone size={15} aria-hidden="true" />Anrufen</button>
                                <Link href={`/agent/kunden?person=${z.personId}`} className="on-leise-knopf">Akte öffnen</Link>
                              </>
                            )}
                            tipp="Die Zahlung ist bis zu diesem Tag zugesagt. In der Akte siehst du, was gebucht und was noch offen ist.">
                      {!z.telefonWaehlbar && keineNummer}
                    </StAkte>
                  );
                }
                const kk = e.k;
                return (
                  <StAkte key={e.id} auswahl={jetztAuswahl} zurueckText="Jetzt dran" auge="Konto & Karte – nachfassen"
                          titel={kk.name} text={kk.satz}
                          chips={<span className="on-marke-chip"><i className={`on-punkt-farbe ${kk.zustand === "nicht_angekommen" ? "warn" : "still"}`} aria-hidden="true" />{kk.zustand === "nicht_angekommen" ? "Einladung nicht angekommen" : "Einladung nicht geklickt"}</span>}
                          knoepfe={<Link href={`/agent/kunden?person=${kk.personId}`} className="on-knopf">Akte öffnen</Link>}
                          tipp={kk.zustand === "nicht_angekommen"
                            ? "Die Einladung unserer Partnerbank kam nicht an: Adresse in der Akte prüfen, dann dort erneut senden."
                            : "Seit Tagen nicht geklickt: anrufen und den Kunden durch den Antrag begleiten."} />
                );
              })() : <Leer titel="Wähle eine Zeile aus der Liste." text="Dann steht hier alles dazu – mit den Knöpfen Anrufen und Akte." />}
            />
          )}
        </div>

        {/* ── Nächste Tage — Vorher: „Die nächsten Tage" (5) + Pipeline-Stufen. Nachher (E-052): ALLE bevorstehenden Termine. ── */}
        <div id="st-panel-tage" role="tabpanel" aria-labelledby="st-reiter-tage" hidden={reiter !== "tage"} className="r-schreibtisch-panel">
          {!geladen ? <StSkelett zeilen={3} label="Die nächsten Termine werden geladen" /> : tageListe.length === 0 ? (
            <section className="on-karte r-schreibtisch-leer-karte">
              <StListenKopf titel="Nächste Tage" zahl={0} hinweis="Termine ab morgen · 0 bevorstehend" />
              <Leer titel="Keine weiteren Termine gebucht." text="Schick deinen wartenden Kunden den Terminlink." />
            </section>
          ) : (
            <StFlaeche auswahl={tageAuswahl} label="Termine in den nächsten Tagen"
              liste={(
                <>
                  <StListenKopf titel="Nächste Tage" zahl={termineSpaeter.length} hinweis={`Termine ab morgen · ${termineSpaeter.length} bevorstehend`} />
                  <div className="r-schreibtisch-zeilen">
                    {tageListe.map((e, i) => (
                      <StZeile key={e.id} auswahl={tageAuswahl} id={e.id} i={i} punkt="still"
                               marke={tagKurz(e.t.beginn)} markeKlein={uhr(e.t.beginn)} titel={e.t.name}
                               text={<>{e.t.art || terminArtAusQuelle(e.t.quelle).text}<MaraHinweis herkunft={e.t.herkunft} /></>} />
                    ))}
                  </div>
                </>
              )}
              akte={tageGewaehlt ? (
                <StAkte key={tageGewaehlt.id} auswahl={tageAuswahl} zurueckText="Nächste Tage"
                        auge={`Termin · ${new Date(tageGewaehlt.t.beginn).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Berlin" })}`}
                        zeit={uhr(tageGewaehlt.t.beginn)} zeitKlein={`${tageGewaehlt.t.dauerMin || tageGewaehlt.t.dauer_min || 15} min`}
                        titel={tageGewaehlt.t.name}
                        text={<>{tageGewaehlt.t.art || terminArtAusQuelle(tageGewaehlt.t.quelle).text}<MaraHinweis herkunft={tageGewaehlt.t.herkunft} /></>}
                        notiz={tageGewaehlt.t.notiz}
                        knoepfe={<Link href={terminZiel(tageGewaehlt.t)} className="on-knopf">Akte öffnen</Link>}
                        tipp={maraMarke(tageGewaehlt.t.herkunft)?.satz ?? "Schau vor dem Termin kurz in die Akte – dann weißt du, worum es geht."} />
              ) : <Leer titel="Wähle einen Termin aus der Liste." text="Dann steht hier alles dazu – mit dem Knopf zur Akte." />}
            />
          )}
        </div>
      </section>

      {/* Vorher: Termintreue-Karte. Nachher (E-052): Termintreue sieht nur der Admin je Mitarbeiter (Chefbüro). */}

      {/* ── Mehr für dich ──────────────────────────────────────────────────────────────────────────────── */}
      <nav className="r-schreibtisch-mehr st-schnell" aria-label="Mehr für dich">
        <span className="r-schreibtisch-mehr-auge">Mehr für dich</span>
        <div className="r-schreibtisch-mehr-raster">
          <Link href="/agent/arbeitszeiten" className="r-schreibtisch-mehr-karte" style={{ ["--i" as any]: 0 }}><b>Availability</b><span>Termine kommen nur in deinen Zeiten.</span><StPfeil /></Link>
          <Link href="/agent/gehalt" className="r-schreibtisch-mehr-karte" style={{ ["--i" as any]: 1 }}><b>Earnings</b><span>Was 5 Abschlüsse am Tag bringen.</span><StPfeil /></Link>
          <AcademyKarte />
          <Link href="/agent/start-alt" className="r-schreibtisch-mehr-karte still" style={{ ["--i" as any]: 3 }}><b>Bisherige Startseite</b><span>Übergangsweise weiter erreichbar.</span><StPfeil /></Link>
        </div>
      </nav>
      {/* 24.08.2026 (Justin): Jeder Raum erklaert sich beim ersten
          Betreten selbst — danach jederzeit ueber den Knopf unten links. */}
      <Rundgang raum="dashboard" titel={RUNDGAENGE.dashboard.titel}
                schritte={ansicht.stand === "alt" ? [...RUNDGAENGE.dashboard.schritte, RUNDGANG_ALT_SCHALTER] : RUNDGAENGE.dashboard.schritte} />
      {meldungen}
    </div>
  );
}

/**
 * Termintreue-Karte (E-044, Plan §16): Pünktlichkeit wird serverseitig
 * gemessen (fiaon_termin_treue, Lauf „termintreue-bewerten"). Hier sieht der
 * Mitarbeiter seine eigene Bilanz der letzten 30 Tage — und ab dem ersten
 * verpassten Termin einen ruhigen, aber unmissverständlichen Hinweis.
 */
function TermintreueKarte() {
  const [treue, setTreue] = useState<{ puenktlich: number; verspaetet: number; verpasst: number } | null>(null);
  useEffect(() => {
    api("/agent/termintreue").then((r) => { if (r.ok) setTreue(r.json); }).catch(() => {});
  }, []);
  if (!treue) return null;
  return (
    <section className="tt-karte">
      <div className="tt-karte-kopf"><b>Termintreue</b><small>letzte 30 Tage</small></div>
      <div className="tt-zahlen">
        <div className="tt-zahl gut"><b>{treue.puenktlich}</b><span>pünktlich</span></div>
        <div className="tt-zahl warn"><b>{treue.verspaetet}</b><span>verspätet</span></div>
        <div className="tt-zahl rot"><b>{treue.verpasst}</b><span>verpasst</span></div>
      </div>
      {treue.verpasst >= 1 && (
        <p className="tt-warnhinweis">Verpasste Termine werden der Leitung gemeldet – ab 5 endet die Zusammenarbeit.</p>
      )}
    </section>
  );
}

/** Academy-Kachel mit echtem Ausbildungsstand (E-040). */
function AcademyKarte() {
  const { stand } = useAcademyFortschritt();
  const p = stand?.prozent ?? null;
  return (
    <Link href="/agent/academy" className="r-schreibtisch-mehr-karte" style={{ ["--i" as any]: 2 }}>
      <b>Academy{stand?.zertifikat ? " · Zertifiziert" : p != null && p > 0 ? ` · ${p} %` : ""}</b>
      <span>{stand?.zertifikat ? "Zertifizierter Bonitätsmanager – 30 % Provision." : p != null && p > 0 ? "Deine Ausbildung läuft – mach weiter." : "Deine Ausbildung zum Bonitätsmanager."}</span>
      {!stand?.zertifikat && p != null && p > 0 && (
        <span className="r-schreibtisch-mehr-balken" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p} aria-label="Fortschritt der Ausbildung"><i style={{ width: `${Math.min(100, p)}%` }} /></span>
      )}
      <StPfeil />
    </Link>
  );
}
