// ═══════════════════════════════════════════════════════════════════════════
// /agent/tools/tagescheck — Tages-Check (23.08.2026, Plan §4/§11)
//
// Mein Tag in Zahlen: dokumentierte Kontakte, erreichte Kunden, Termine und
// Abschlüsse heute; Ziel 5 Abschlüsse am Tag als Ring. „Was jetzt am meisten
// bringt“: Rückrufe/Zusagen fällig > heiße A-Kunden > B-Kunden ohne Kontakt
// seit 3 Tagen – mit Anruf- und Akte-Knopf.
// Daten: GET /agent/start (Zahlen, Zusagen, Rückrufe), /agent/termine,
// /agent/tickets/zaehler, /agent/leistung?from=heute (Kontakte, Ergebnisse,
// Abschlüsse), /agent/kunden/liste (Stufen A/B, letzter Kontakt).
//
// E-567 (09.12.2026, neues Office): VORHER dunkle Fläche; beim Selbst-Nachladen (alle 2 Minuten) sprang die große
// Überschrift auf „Lade deinen Tag …“, ein Fehler stand oben und ging nie wieder weg, nur ein Fehler von /agent/start
// wurde gezeigt (scheiterte /agent/leistung, standen still falsche Nullen da), „Neu laden“ war beim Laden nicht
// gesperrt, die Berliner Stunde kam aus toLocaleTimeString().slice(0, 2) (Zeit-Falle).
// NACHHER (C + B): Ziel-Ring als die eine dunkle Stelle + vier Kacheln mit dünner Zahl („–“, wenn eine Zahl fehlt),
// darunter Liste → Person (am Handy mit „Zurück“), Termine heute, sechs Plätze, offene Raten und ein Fuß mit
// „Stand … · Neu laden“. Das Nachladen läuft leise (Takt 120 s wie bisher); was fehlt, steht als Hinweis mit
// „Neu laden“ und als Meldung im Bild — und verschwindet, sobald es wieder klappt. Abfragen und Sortierung unverändert.
//
// E-567 Prüfrunde (10.12.2026): VORHER sprang eine bewusst gewählte Person nach dem Nachladen still auf die erste
// Zeile (am Handy stand plötzlich ein anderer Kunde mit aktivem „Anrufen“); scheiterte ein späteres Nachladen, stand
// der Hinweis oben außer Sicht, die Liste zeigte alte Daten ohne Vermerk und rutschte (Safari) nach unten; das leise
// Nachladen sperrte „Neu laden“. NACHHER: Die Wahl hängt an der Person (personId). Ist sie weg, wählt der Rechner die
// Nächste an derselben Stelle und sagt es; am Handy geht die Person zu, du landest an derselben Stelle der Liste.
// Jede Fläche sagt selbst, wenn sie alte Daten zeigt („Stand 14:02 – Neu laden ging gerade nicht“); oben steht nur, was
// noch NIE geladen werden konnte. „Neu laden“ ist nur nach deinem Klick kurz gesperrt.
//
// E-567 Prüfung 2 (19.12.2026): VORHER stand ein Ladefehler bis zu 4× im Bild (Hinweis oben, Karte, Meldung, Fuß), nach
// einem Klick auf „Neu laden“ kam eine zweite fast gleiche Meldung dazu; jede Zeile der Liste brauchte 2 Klicks zum
// Anrufen; der Knopf hieß „Calendar“ ohne Erklärung. NACHHER: Beim Öffnen sagt es der Hinweis oben (keine zusätzliche
// Meldung), eine Meldung kommt nur, wenn ein späteres Nachladen scheitert oder du klickst — und ersetzt dann die alte;
// am Rechner hat jede Zeile ein Hörer-Symbol (derselbe Anruf wie „Anrufen“); „Zum Calendar“ mit Erklärung.
// ═══════════════════════════════════════════════════════════════════════════
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { ChevronLeft, Phone, FileText, PhoneCall, Users, Calendar, Trophy, ListChecks, RefreshCw, Headset, X } from "lucide-react";
import { AgentShell, api } from "../shared";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Karte, Leer, Zahl, istHandy, ohneBewegung } from "../office-neu/bausteine";
import { maraMarke } from "@shared/fiaon-mara-marke";
import { ARTEN } from "@shared/fiaon-leitfaeden";
import { berlinStunde } from "../zeit";
import { ToolsReiter, rollenUnterMeldungen, meldungenSchliessen } from "./tools-teile";

const ZIEL = 5;
const heuteBerlin = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
/** Mitternacht Berlin als echter Zeitpunkt (für ?from= an /agent/leistung). */
function tagesbeginnBerlin(): Date {
  const probe = new Date(heuteBerlin() + "T00:00:00Z");
  const off = new Date(probe.toLocaleString("en-US", { timeZone: "Europe/Berlin" })).getTime() - new Date(probe.toLocaleString("en-US", { timeZone: "UTC" })).getTime();
  return new Date(probe.getTime() - off);
}
const uhr = (iso: string) => new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const anrufen = (nummer: string | null | undefined, personId: number, name: string) => { if (!nummer) return; window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer, personId, name } })); };
const kontaktTage = (iso: string | null) => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000) : null);

/** „ · von Mara" hinter der Terminart (E-236) — Aufschrift aus shared/fiaon-mara-marke.ts. */
function MaraZusatz({ herkunft }: { herkunft?: string | null }) {
  const m = maraMarke(herkunft);
  return m ? <span title={m.titel} className="r-tools-mara"> · {m.text}<span className="on-nur-leser"> – {m.titel}</span></span> : null;
}

interface Vorschlag { personId: number; name: string; grund: "rueckruf" | "zusage" | "A" | "B"; text: string; nummer: string | null }
type Quelle = "start" | "termine" | "tickets" | "leistung" | "kunden";
const QUELLEN: Quelle[] = ["start", "termine", "tickets", "leistung", "kunden"];
const NICHTS: Record<Quelle, boolean> = { start: false, termine: false, tickets: false, leistung: false, kunden: false };
/** Wie die Quellen im Hinweis heißen (dieselben Wörter wie vorher in der Fehlerzeile). */
const NAME: Record<Quelle, string> = { start: "Zahlen und Rückrufe", termine: "Termine", tickets: "Anliegen", leistung: "Kontakte und Abschlüsse", kunden: "Kundenliste" };

const GRUND: Record<Vorschlag["grund"], string> = { rueckruf: "Rückruf", zusage: "Zusage", A: "Stufe A", B: "Stufe B" };
/** Farbpunkt je Grund: Rückruf und Zusage gelb, Stufe A rot (zuerst), Stufe B grau. */
const PUNKT: Record<Vorschlag["grund"], string> = { rueckruf: "warn", zusage: "warn", A: "rot", B: "still" };
/** „So gehst du vor“: der Kurzsatz des passenden Leitfadens (dieselbe Quelle wie der Gesprächs-Begleiter). */
const leitKurz = (key: string) => ARTEN.find((a) => a.key === key)?.kurz ?? "";
const LEIT: Record<Vorschlag["grund"], string> = { rueckruf: leitKurz("rueckruf"), zusage: leitKurz("rueckruf"), A: leitKurz("stufe_a"), B: leitKurz("stufe_b") };
/** Meldungen des Tages-Checks (Lade-Fehler und „Neu geladen“) — eine neue ersetzt die alte. */
const tagesMeldung = (t: string) => t.startsWith("Tages-Check:") || t.startsWith("Neu laden ging nicht") || t.startsWith("Neu geladen") || t.startsWith("Keine Verbindung – dein Tag");
const zeit = (d: Date) => d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });

/** Wo rollt die Seite? (im Office: #root; sonst das Dokument) */
function rollerVon(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const s = getComputedStyle(p);
    if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) return p;
  }
  return null;
}
/** Hat der Browser selbst einen Scroll-Anker (Chrome, Firefox)? Safari nicht — dort gleicht die Seite selbst aus. */
const eigenerAnker = () => typeof CSS !== "undefined" && !!CSS.supports?.("overflow-anchor", "auto");

export default function AgentTagescheckPage() { return <AgentShell><TagescheckInnen /></AgentShell>; }

function TagescheckInnen() {
  useNeueSeite("Tools");
  const melden = useMeldung();
  const [start, setStart] = useState<any>(null);
  const [termine, setTermine] = useState<any[]>([]);
  const [tickets, setTickets] = useState(0);
  const [leistung, setLeistung] = useState<any>(null);
  const [kunden, setKunden] = useState<any[]>([]);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(true);
  // E-567: Was schon einmal geladen ist (sonst „–“ statt einer falschen 0) und wann zuletzt geladen wurde.
  const [quellen, setQuellen] = useState<Record<Quelle, boolean>>(NICHTS);
  const [stand, setStand] = useState<Date | null>(null);
  // Prüfrunde: je Quelle, wann sie zuletzt kam, und ob das LETZTE Nachladen scheiterte (dann stehen alte Daten da);
  // oben steht nur, was noch nie geladen werden konnte. „Neu laden“ ist nur nach einem Klick gesperrt.
  const geladen = useRef<Record<Quelle, boolean>>(NICHTS);
  const [standJe, setStandJe] = useState<Partial<Record<Quelle, Date>>>({});
  const [veraltet, setVeraltet] = useState<Record<Quelle, boolean>>(NICHTS);
  const [fehltGanz, setFehltGanz] = useState<string | null>(null);
  const [vonHandLaedt, setVonHandLaedt] = useState(false);
  const handTimer = useRef(0);
  const letzterFehler = useRef<string | null>(null);
  // Prüfrunde: Die Wahl hängt an der Person (personId), nicht an „Grund + Person“ — und nie still an der ersten Zeile.
  const [wahl, setWahl] = useState<number | null>(null);
  const [weg, setWeg] = useState<{ name: string; idx: number } | null>(null);
  const [akteOffen, setAkteOffen] = useState(false);
  const flaecheRef = useRef<HTMLDivElement>(null);
  const zahlenRef = useRef<HTMLDivElement>(null);
  // Der neue Rahmen setzt die Seite nach dem ersten Zeichnen einmal neu ein (alte Fläche → neue Seite). Antworten, die
  // danach noch für die erste, schon abgebaute Seite ankommen, melden sich nicht (sonst stünde jede Meldung doppelt da).
  const aktiv = useRef(true);
  useEffect(() => { aktiv.current = true; return () => { aktiv.current = false; window.clearTimeout(handTimer.current); }; }, []);

  /** Nach jeder Antwort: was ist da, was ist alt, was fehlt ganz (nur Anzeige — die Abfragen selbst bleiben, wie sie sind). */
  const merken = (ok: Record<Quelle, boolean>, startFehler?: string, keineVerbindung?: string) => {
    const vorher = geladen.current;
    const neu = { ...NICHTS };
    for (const q of QUELLEN) neu[q] = vorher[q] || ok[q];
    geladen.current = neu;
    setQuellen(neu);
    const alt = { ...NICHTS };
    for (const q of QUELLEN) alt[q] = !ok[q] && vorher[q];
    setVeraltet(alt);
    const jetzt = new Date();
    setStandJe((st) => { const n = { ...st }; for (const q of QUELLEN) if (ok[q]) n[q] = jetzt; return n; });
    const nie = QUELLEN.filter((q) => !neu[q]);
    setFehltGanz(!nie.length ? null : keineVerbindung ?? `Nicht geladen: ${nie.map((q) => (q === "start" && startFehler ? `${NAME.start} (${startFehler})` : NAME[q])).join(" · ")} – tipp oben auf „Neu laden“.`);
  };

  // Der Knopf „Neu laden“ übergibt sein Klick-Ereignis — der Start und der 2-Minuten-Takt rufen ohne Argument. So meldet
  // sich ein Klick immer, das leise Nachladen nur, wenn ein Fehler neu auftaucht.
  const laden = (anlass?: unknown) => {
    const vonHand = !!anlass && typeof anlass === "object";
    // Der Knopf ist nach einem Klick kurz gesperrt (der Fokus fällt dabei weg) — danach steht der Fokus wieder auf ihm.
    const knopf = vonHand && (anlass as { currentTarget?: unknown }).currentTarget instanceof HTMLElement ? (anlass as { currentTarget: HTMLElement }).currentTarget : null;
    const fokusZurueck = () => window.requestAnimationFrame(() => { if (knopf?.isConnected && document.activeElement === document.body) knopf.focus({ preventScroll: true }); });
    const handFertig = () => { if (vonHand) { window.clearTimeout(handTimer.current); setVonHandLaedt(false); } };
    setLaedt(true);
    if (vonHand) {
      setVonHandLaedt(true);
      // Hängt eine Abfrage (api() hat keinen Zeitablauf), ist der Knopf nach 20 s wieder frei.
      window.clearTimeout(handTimer.current);
      handTimer.current = window.setTimeout(() => setVonHandLaedt(false), 20_000);
    }
    const von = tagesbeginnBerlin().toISOString();
    Promise.all([
      api("/agent/start"), api("/agent/termine"), api("/agent/tickets/zaehler"),
      api(`/agent/leistung?from=${encodeURIComponent(von)}`), api("/agent/kunden/liste?limit=500"),
    ]).then(([s, t, z, l, k]) => {
      if (!aktiv.current) return;
      const warDa = geladen.current;
      const fehlt: string[] = [];
      if (s.ok) setStart(s.json); else fehlt.push(s.json?.error ? `Zahlen und Rückrufe (${s.json.error})` : "Zahlen und Rückrufe");
      if (t.ok) setTermine(t.json.termine || []); else fehlt.push("Termine");
      if (z.ok) setTickets((z.json.meine || 0) + (z.json.pool || 0)); else fehlt.push("Anliegen");
      if (l.ok) setLeistung(l.json); else fehlt.push("Kontakte und Abschlüsse");
      if (k.ok) setKunden(k.json.kunden || []); else fehlt.push("Kundenliste");
      const ok: Record<Quelle, boolean> = { start: !!s.ok, termine: !!t.ok, tickets: !!z.ok, leistung: !!l.ok, kunden: !!k.ok };
      merken(ok, s.ok ? undefined : s.json?.error);
      const text = fehlt.length ? `Nicht geladen: ${fehlt.join(" · ")}. Darum fehlen hier gerade Zahlen oder Namen – tipp oben auf „Neu laden“.` : null;
      setFehler(text);
      if (fehlt.length < 5) setStand(new Date());
      setLaedt(false); handFertig();
      // Prüfrunde: Nach deinem Klick sagt die Meldung „Neu laden ging nicht“ — so stehen nicht zwei gleiche Meldungen übereinander.
      // Prüfung 2: VORHER kam beim Öffnen zusätzlich zum Hinweis oben eine Meldung, und nach einem Klick stand eine zweite fast
      // gleiche darüber. NACHHER meldet sich das leise Nachladen nur, wenn Daten, die schon da waren, jetzt alt sind (sonst
      // sagt es der Hinweis oben, an der Stelle); jede neue Meldung ersetzt die alte des Tages-Checks.
      const was = fehlt.map((f) => f.replace(/ \(.*\)$/, "")).join(", ");
      const jetztAlt = QUELLEN.some((q) => !ok[q] && warDa[q]);
      if (text && (vonHand || (text !== letzterFehler.current && jetztAlt))) { meldungenSchliessen(tagesMeldung); melden(vonHand ? `Neu laden ging nicht (${was}) – versuch es gleich noch einmal.` : `Tages-Check: nicht alles geladen (${was}).`, "fehler"); }
      else if (!text && vonHand) { meldungenSchliessen(tagesMeldung); melden("Neu geladen – dein Tag ist aktuell."); }
      letzterFehler.current = text;
      fokusZurueck();
    }).catch(() => {
      if (!aktiv.current) return;
      const text = "Keine Verbindung – dein Tag konnte nicht geladen werden.";
      const warDa = geladen.current;
      merken(NICHTS, undefined, text);
      setFehler(text); setLaedt(false); handFertig();
      if (vonHand || (text !== letzterFehler.current && QUELLEN.some((q) => warDa[q]))) { meldungenSchliessen(tagesMeldung); melden(text, "fehler"); }
      letzterFehler.current = text;
      fokusZurueck();
    });
  };
  useEffect(() => { laden(); const i = setInterval(laden, 120_000); return () => clearInterval(i); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const heute = heuteBerlin();
  const termineHeute = useMemo(() => termine.filter((t) => new Date(t.beginn).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) === heute), [termine, heute]);
  const me = leistung?.me || null;
  const kontakte = Number(me?.kontakte ?? 0);
  const erreicht = me?.outcomes ? Object.entries(me.outcomes as Record<string, number>).filter(([k]) => k.startsWith("erreicht") || k === "rueckruf_termin").reduce((s, [, n]) => s + Number(n), 0) : 0;
  const abschluesse = Number(me?.abschluesse ?? 0);
  const anteil = Math.min(1, abschluesse / ZIEL);

  const vorschlaege = useMemo<Vorschlag[]>(() => {
    const liste: Vorschlag[] = []; const drin = new Set<number>();
    const nummerVon = (id: number) => kunden.find((k) => k.personId === id)?.telefonWaehlbar ?? null;
    const jetzt = Date.now(); const tagEnde = new Date(heute + "T23:59:59").getTime();
    for (const r of (start?.rueckrufe || [])) {
      if (new Date(r.am).getTime() > tagEnde) continue;
      if (drin.has(r.personId)) continue; drin.add(r.personId);
      liste.push({ personId: r.personId, name: r.name, grund: "rueckruf", text: `${new Date(r.am).getTime() <= jetzt ? "fällig seit" : "heute"} ${uhr(r.am)}${r.notiz ? ` · ${r.notiz}` : ""}`, nummer: nummerVon(r.personId) });
    }
    for (const z of (start?.zusagen || [])) {
      if (!z.zusagedatum || z.zusagedatum.slice(0, 10) > heute) continue;
      if (drin.has(z.personId)) continue; drin.add(z.personId);
      liste.push({ personId: z.personId, name: z.name, grund: "zusage", text: `Zahlungszusage ${z.zusagedatum.slice(0, 10) < heute ? "überfällig" : "heute"}${z.produkt ? ` · ${z.produkt}` : ""}`, nummer: z.telefonWaehlbar ?? nummerVon(z.personId) });
    }
    for (const k of kunden.filter((x) => x.stufe?.marke === "A")) {
      if (drin.has(k.personId)) continue; drin.add(k.personId);
      liste.push({ personId: k.personId, name: k.name, grund: "A", text: `Zahlung gemeldet · ${k.produkt || "Paket"}${k.letzterKontakt ? ` · Kontakt vor ${kontaktTage(k.letzterKontakt)} Tagen` : ""}`, nummer: k.telefonWaehlbar });
    }
    for (const k of kunden.filter((x) => x.stufe?.marke === "B")) {
      const t = kontaktTage(k.letzterKontakt);
      if (t != null && t < 3) continue;
      if (drin.has(k.personId)) continue; drin.add(k.personId);
      liste.push({ personId: k.personId, name: k.name, grund: "B", text: `${t == null ? "noch kein Kontakt" : `seit ${t} Tagen kein Kontakt`} · ${k.produkt || "Antrag fertig"}`, nummer: k.telefonWaehlbar });
    }
    return liste.slice(0, 15);
  }, [start, kunden, heute]);

  // E-567: Berliner Stunde über formatToParts (zeit.ts) — vorher toLocaleTimeString().slice(0, 2) (um Mitternacht „24“).
  const stunde = berlinStunde();
  const fehltNoch = ZIEL - abschluesse;
  const ersterLauf = laedt && stand === null && fehler === null;
  const lage = ersterLauf ? "Zahlen, Termine und Kunden kommen gleich."
    : !quellen.leistung ? "Deine Abschlüsse von heute konnten nicht geladen werden – darunter steht, was fehlt."
      : abschluesse >= ZIEL ? "Ziel erreicht – alles darüber ist Bonus."
        : stunde == null ? `Noch ${fehltNoch} bis zum Ziel.`
          : stunde < 11 ? `Noch ${fehltNoch} bis zum Ziel. Der Vormittag ist die beste Zeit für A-Kunden.`
            : stunde < 15 ? `Noch ${fehltNoch} bis zum Ziel. Jetzt Rückrufe und Zusagen nachfassen.`
              : `Noch ${fehltNoch} bis zum Ziel. Am Nachmittag erreichst du die meisten – dranbleiben.`;
  const titelText = ersterLauf ? "Lade deinen Tag …"
    : !quellen.leistung ? "Deine Abschlüsse fehlen gerade."
      : abschluesse >= ZIEL ? `Ziel erreicht – ${abschluesse} Abschlüsse.`
        : `Heute ${abschluesse} von ${ZIEL} Abschlüssen.`;

  // Liste → Person: am Rechner ist die erste Zeile gewählt; am Handy ersetzt die Person die Liste („Zurück“ führt zurück).
  // Prüfrunde: Ist eine Person gewählt, zählt NUR sie — fehlt sie nach dem Nachladen, wird nie still eine andere gezeigt.
  const gewaehlt = wahl != null ? (vorschlaege.find((v) => v.personId === wahl) ?? null) : (vorschlaege[0] ?? null);
  useEffect(() => { if (!gewaehlt) setAkteOffen(false); }, [gewaehlt]);
  // Am Rechner wird die gezeigte Person festgehalten: Kommt beim Nachladen jemand oben dazu, bleibt rechts, wer da war.
  useEffect(() => { if (wahl == null && gewaehlt && !istHandy()) setWahl(gewaehlt.personId); }, [wahl, gewaehlt]);
  const letzte = useRef<{ id: number; name: string; idx: number } | null>(null);
  // Die gewählte Person steht nicht mehr auf der Liste (z. B. gerade angerufen und gebucht):
  //   Rechner → die Nächste an derselben Stelle wird gewählt, Hinweis an der Stelle + Meldung;
  //   Handy   → die Person geht zu, du landest an derselben Stelle der Liste (Fokus auf der Zeile), Hinweis + Meldung.
  useLayoutEffect(() => {
    if (wahl == null || vorschlaege.some((v) => v.personId === wahl)) return;
    const alt = letzte.current;
    if (!alt || alt.id !== wahl) { setWahl(null); return; }
    const handy = istHandy();
    const naechste = vorschlaege.length ? vorschlaege[Math.min(alt.idx, vorschlaege.length - 1)] : null;
    setWeg({ name: alt.name, idx: Math.min(alt.idx, vorschlaege.length) });
    const fokusAufZeile = (id: number, rollen: boolean) => window.requestAnimationFrame(() => {
      const z = document.getElementById(`r-tools-v-${id}`);
      if (rollen) z?.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" });
      z?.focus({ preventScroll: true });
    });
    if (handy) {
      const warOffen = akteOffen;
      setWahl(null); setAkteOffen(false);
      if (naechste && (warOffen || flaecheRef.current?.contains(document.activeElement))) fokusAufZeile(naechste.personId, warOffen);
      melden(`„${alt.name}“ steht nicht mehr auf der Liste – vermutlich erledigt.${warOffen ? " Du bist zurück in der Liste." : ""}`);
    } else {
      setWahl(naechste?.personId ?? null);
      const a = document.activeElement;
      if (naechste && (!a || a === document.body || flaecheRef.current?.contains(a))) fokusAufZeile(naechste.personId, false);
      melden(`„${alt.name}“ steht nicht mehr auf der Liste – vermutlich erledigt.${naechste ? ` Gewählt ist jetzt „${naechste.name}“.` : ""}`);
    }
  }, [vorschlaege]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (gewaehlt) letzte.current = { id: gewaehlt.personId, name: gewaehlt.name, idx: vorschlaege.findIndex((v) => v.personId === gewaehlt.personId) }; });
  const waehlen = (v: Vorschlag) => {
    setWahl(v.personId); setWeg(null);
    if (istHandy()) {
      setAkteOffen(true);
      window.requestAnimationFrame(() => {
        rollenUnterMeldungen(flaecheRef.current, "start");
        flaecheRef.current?.querySelector<HTMLElement>(".r-tools-zurueck")?.focus({ preventScroll: true });
      });
    }
  };
  const zurueck = () => {
    const id = gewaehlt ? gewaehlt.personId : null;
    setAkteOffen(false);
    window.requestAnimationFrame(() => {
      const z = id != null ? document.getElementById(`r-tools-v-${id}`) : null;
      z?.scrollIntoView({ block: "center" }); z?.focus({ preventScroll: true });
    });
  };
  const listeFehlt = !quellen.start && !quellen.kunden && !ersterLauf;
  const teilweise = !listeFehlt && !ersterLauf && (!quellen.start || !quellen.kunden);
  const satzProzent = Math.round(Number(start?.verdienst?.satzBp ?? 2500) / 100);

  // Prüfrunde: Safari hat keinen Scroll-Anker — ändert sich oben etwas (Hinweis kommt oder geht), während du weiter unten
  // liest, rollt die Seite um genau so viel mit. So springt die Liste nicht. (Chrome und Firefox machen das selbst.)
  const zahlenPos = useRef<number | null>(null);
  useLayoutEffect(() => {
    const z = zahlenRef.current;
    if (!z) return;
    const roller = rollerVon(z);
    const oben = z.getBoundingClientRect().top;
    const abs = roller ? oben - roller.getBoundingClientRect().top + roller.scrollTop : oben + window.scrollY;
    const vorher = zahlenPos.current; zahlenPos.current = abs;
    if (vorher == null || Math.abs(abs - vorher) < 1 || eigenerAnker() || oben >= 0) return;
    if (roller) roller.scrollTop += abs - vorher; else window.scrollBy(0, abs - vorher);
  }, [fehltGanz, titelText, lage]);

  /** „Stand 14:02“ einer Quelle (oder des ganzen Tages). */
  const standVon = (q: Quelle) => { const d = standJe[q] ?? stand; return d ? zeit(d) : "–"; };
  const listeAlt = veraltet.start || veraltet.kunden;
  // Kurz, damit es am Handy in höchstens zwei Zeilen neben „Neu laden“ passt.
  const listeAltText = veraltet.start && veraltet.kunden
    ? `Liste von ${standVon(standJe.start && standJe.kunden && standJe.kunden < standJe.start ? "kunden" : "start")} Uhr – Neu laden ging gerade nicht.`
    : veraltet.start ? `Rückrufe und Zusagen von ${standVon("start")} Uhr – Neu laden ging nicht.`
      : `Stufe A und B von ${standVon("kunden")} Uhr – Neu laden ging nicht.`;
  const neuKnopfText = vonHandLaedt ? "Lädt …" : "Neu laden";

  const kacheln: { t: string; n: number; da: boolean; q: Quelle; u: string; Icon: typeof PhoneCall }[] = [
    { t: "Kontakte", n: kontakte, da: quellen.leistung, q: "leistung", u: "heute dokumentiert", Icon: PhoneCall },
    { t: "Erreicht", n: erreicht, da: quellen.leistung, q: "leistung", u: "Kunden erreicht", Icon: Users },
    { t: "Termine", n: termineHeute.length, da: quellen.termine, q: "termine", u: "heute im Kalender", Icon: Calendar },
    // E-567: VORHER „Aufgaben und Anliegen“ — gezählt werden nur Anliegen (Tickets: deine plus Pool).
    { t: "Anliegen", n: tickets, da: quellen.tickets, q: "tickets", u: "deine und im Pool", Icon: ListChecks },
  ];
  /** Hinweis an der Stelle: „Bettina ist nicht mehr dabei“ — genau dort, wo die Zeile stand. */
  const wegZeile = weg && (
    <li className="r-tools-weg" key="r-tools-weg">
      <i className="on-punkt-farbe still" aria-hidden="true" />
      <span><b>{weg.name}</b> steht nicht mehr auf der Liste – vermutlich erledigt.</span>
      <button type="button" className="r-tools-weg-zu" onClick={() => {
        // Der Knopf verschwindet mit dem Hinweis — der Fokus geht auf die Zeile, die jetzt an dieser Stelle steht.
        const naechste = vorschlaege[Math.min(weg.idx, vorschlaege.length - 1)];
        setWeg(null);
        if (naechste) window.requestAnimationFrame(() => document.getElementById(`r-tools-v-${naechste.personId}`)?.focus({ preventScroll: true }));
      }} aria-label="Hinweis schließen" title="Hinweis schließen"><X size={14} strokeWidth={1.8} /></button>
    </li>
  );

  return (
    <div className="r-tools" data-fiaon="tools-tagescheck" lang="de">
      <Seite className="r-tools-seite">
        <Seitenkopf auge={`Tools · Tages-Check${stand ? ` · Stand ${zeit(stand)}` : ""}`} titel={titelText} unter={lage}
          tun={<>
            {/* Wie vorher oben im Kopf: „Neu laden“ (dazu steht es unten im Fuß neben „Stand …“). */}
            <button type="button" className="on-leise-knopf r-tools-neu" onClick={laden} disabled={vonHandLaedt} title="Zahlen, Termine und Liste jetzt neu holen">
              <RefreshCw size={14} strokeWidth={1.75} className={laedt ? "r-tools-dreht" : undefined} aria-hidden="true" /> {neuKnopfText}
            </button>
            <Link href="/agent/tools" className="r-tools-alle"><ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />Alle Tools</Link>
          </>} />
        <ToolsReiter aktiv="/agent/tools/tagescheck" />

        {/* Oben nur, was noch NIE geladen werden konnte (dann fehlen Zahlen oder Namen ganz). Scheitert ein späteres
            Nachladen, sagt das jede Fläche selbst — dort, wo die alten Daten stehen. „Neu laden“ steht direkt darüber im Kopf. */}
        <div className="r-tools-ladefehler-platz">
          {fehltGanz && (
            <div className="on-hinweis r-tools-ladefehler" role="alert">
              <i className="on-punkt-farbe rot" aria-hidden="true" />
              <span>{fehltGanz}{laedt && <em className="r-tools-laedt-gerade"> Lädt gerade neu …</em>}</span>
            </div>
          )}
        </div>

        <div className="r-tools-tag-zahlen" ref={zahlenRef}>
          <div className={`r-tools-ziel${abschluesse >= ZIEL ? " voll" : ""}`}>
            <div className="r-tools-ring" role="img" aria-label={quellen.leistung ? `${abschluesse} von ${ZIEL} Abschlüssen heute` : "Abschlüsse heute: nicht geladen"}>
              <svg viewBox="0 0 100 100" aria-hidden="true"><circle className="spur" cx="50" cy="50" r="46" /><circle className="lauf" cx="50" cy="50" r="46" style={{ strokeDashoffset: 289 * (1 - anteil) }} /></svg>
              <div className="r-tools-ring-innen" aria-hidden="true"><b>{quellen.leistung ? abschluesse : "–"}</b><small>von {ZIEL}</small></div>
            </div>
            <div className="r-tools-ziel-text">
              <span>{abschluesse >= ZIEL && <i className="on-punkt-farbe gruen" aria-hidden="true" />}Ziel: {ZIEL} Abschlüsse am Tag</span>
              <p>{abschluesse >= ZIEL ? <><Trophy size={14} strokeWidth={1.75} aria-hidden="true" /> Stark. Jeder weitere Abschluss ist Bonus.</> : `${fehltNoch} fehlen noch. Du bekommst ${satzProzent} % jeder bezahlten Rate – zwölf Monate lang.`}</p>
              <small>{veraltet.leistung ? `Stand ${standVon("leistung")} Uhr – Neu laden ging gerade nicht. ` : ""}Es zählen nur bankbestätigte Abschlüsse.</small>
            </div>
          </div>
          {kacheln.map((k, i) => (
            <div key={k.t} className={`on-kennzahl r-tools-kennzahl${k.da && veraltet[k.q] ? " alt" : ""}`} style={{ ["--i" as any]: i + 1 }}>
              <span>{k.t}</span>
              <b>{k.da ? <Zahl n={k.n} /> : "–"}</b>
              <small>{k.da ? (veraltet[k.q] ? `Stand ${standVon(k.q)} · nicht neu geladen` : k.u) : ersterLauf ? "lädt …" : "nicht geladen"}</small>
              <k.Icon className="r-tools-kennzahl-zeichen" size={16} strokeWidth={1.75} aria-hidden="true" />
            </div>
          ))}
        </div>

        {ersterLauf ? (
          <div className="r-tools-lade" aria-label="Lädt …"><div className="on-skelett" /><div className="on-skelett" /><div className="on-skelett" /></div>
        ) : listeFehlt ? (
          <Karte i={2}>
            <div className="r-tools-nichts">
              <b>Die Liste fehlt gerade.</b>
              <p>Rückrufe, Zusagen und Kunden konnten nicht geladen werden. Deshalb steht hier niemand – das heißt nicht, dass nichts zu tun ist.</p>
              <button type="button" className="on-leise-knopf" onClick={laden} disabled={vonHandLaedt}>{neuKnopfText}</button>
            </div>
          </Karte>
        ) : vorschlaege.length === 0 ? (
          <Karte i={2}>
            <Leer titel="Nichts Dringendes." text="Öffne die Pipeline und nimm dir die nächsten Leads vor."
              knopf={<Link href="/agent/pipeline" className="on-knopf">Zur Pipeline</Link>} />
            {teilweise && <p className="r-tools-tipp"><i className="on-punkt-farbe warn" aria-hidden="true" />{!quellen.start ? "Rückrufe und Zusagen fehlen gerade – sie konnten nicht geladen werden." : "Die Kundenliste fehlt gerade – Stufe A und B konnten nicht geladen werden."}</p>}
            {listeAlt && <p className="r-tools-tipp"><i className="on-punkt-farbe rot" aria-hidden="true" />{listeAltText}</p>}
          </Karte>
        ) : (
          <div ref={flaecheRef} className={`on-arbeitsplatz r-tools-flaeche${akteOffen && gewaehlt ? " akte-offen" : ""}${wahl != null ? " r-tools-hand" : ""}`}>
            <section className="on-arbeitsplatz-liste r-tools-liste" aria-label="Was jetzt am meisten bringt">
              <div className="r-tools-liste-kopf">
                <div>
                  <h2>Was jetzt am meisten bringt</h2>
                  <p>Rückrufe und Zusagen fällig · dann Stufe A · dann B ohne Kontakt seit 3 Tagen. Höchstens 15, das Wichtigste oben.</p>
                </div>
                <span className="r-tools-liste-zahl"><Zahl n={vorschlaege.length} /></span>
                {/* Prüfrunde: Stand der Liste — scheitert ein Nachladen, steht HIER, dass die Liste alt ist. „Neu laden“ steht in
                    beiden Fällen daneben, so bleibt die Zeile gleich hoch (nichts rutscht, auch nicht in Safari). */}
                <div className={`r-tools-stand-zeile${listeAlt ? " alt" : ""}`} role={listeAlt ? "status" : undefined}>
                  {listeAlt ? (
                    <span className="r-tools-stand-text"><i className="on-punkt-farbe rot" aria-hidden="true" /><span className="on-fehlertext">{listeAltText}</span></span>
                  ) : <span className="r-tools-stand-text"><span>{stand ? `Stand ${zeit(stand)} Uhr · lädt alle 2 Minuten neu` : "Lädt alle 2 Minuten neu"}</span></span>}
                  <button type="button" className="r-tools-textknopf" onClick={laden} disabled={vonHandLaedt} title="Liste, Zahlen und Termine jetzt neu holen">{neuKnopfText}</button>
                </div>
              </div>
              {teilweise && <p className="r-tools-tipp r-tools-liste-tipp"><i className="on-punkt-farbe warn" aria-hidden="true" />{!quellen.start ? "Unvollständig: Rückrufe und Zusagen fehlen gerade." : "Unvollständig: Stufe A und B fehlen gerade (Kundenliste)."}</p>}
              <ul className="r-tools-vliste">
                {vorschlaege.map((v, i) => {
                  const an = !!gewaehlt && gewaehlt.personId === v.personId;
                  return (
                    <Fragment key={v.personId}>
                      {weg && weg.idx === i && wegZeile}
                      <li className="r-tools-vzeile-platz">
                        <button type="button" id={`r-tools-v-${v.personId}`} className="r-tools-vzeile" aria-current={an ? "true" : undefined} onClick={() => waehlen(v)} style={{ ["--i" as any]: i }}>
                          <i className={`on-punkt-farbe ${PUNKT[v.grund]}`} aria-hidden="true" />
                          <span className="r-tools-vzeile-text"><b>{v.name}</b><small>{v.text}</small></span>
                          <span className="r-tools-vzeile-marke">{GRUND[v.grund]}</span>
                        </button>
                        {/* Prüfung 2: Am Rechner ruft das Hörer-Symbol direkt an (derselbe Anruf wie „Anrufen“ rechts) — vorher
                            hatte jede Zeile ihren eigenen Knopf; ohne Symbol waren es 2 Klicks. Am Handy: Zeile antippen, dann „Anrufen“. */}
                        <button type="button" className="r-tools-vzeile-anruf" disabled={!v.nummer} onClick={() => anrufen(v.nummer, v.personId, v.name)}
                          aria-label={v.nummer ? `${v.name} anrufen` : `${v.name}: keine wählbare Nummer`} title={v.nummer ? `${v.name} anrufen` : "Keine wählbare Nummer hinterlegt – in der Akte nachtragen"}>
                          <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </li>
                    </Fragment>
                  );
                })}
                {weg && weg.idx >= vorschlaege.length && wegZeile}
              </ul>
            </section>
            <section className="on-arbeitsplatz-akte r-tools-person-spalte" aria-label="Gewählte Person">
              {gewaehlt && (
                <div className="r-tools-person" key={gewaehlt.personId}>
                  <button type="button" className="r-tools-zurueck" onClick={zurueck} aria-label="Zurück zur Liste"><ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />Liste</button>
                  <span className="on-auge">{GRUND[gewaehlt.grund]}</span>
                  <h3>{gewaehlt.name}</h3>
                  <p className="r-tools-person-text">{gewaehlt.text}</p>
                  <div className="r-tools-knoepfe">
                    <button type="button" className="on-knopf" disabled={!gewaehlt.nummer} onClick={() => anrufen(gewaehlt.nummer, gewaehlt.personId, gewaehlt.name)} title={gewaehlt.nummer ? `${gewaehlt.name} anrufen` : "Keine wählbare Nummer hinterlegt"}><Phone size={15} strokeWidth={1.75} aria-hidden="true" /> Anrufen</button>
                    <Link href={`/agent/pipeline?person=${gewaehlt.personId}`} className="on-leise-knopf"><FileText size={15} strokeWidth={1.75} aria-hidden="true" /> Akte</Link>
                    <Link href={`/agent/tools/gespraech?person=${gewaehlt.personId}`} className="on-leise-knopf" title="Öffnet den Gesprächs-Begleiter (Leitfaden, Timer, Notiz) – der Kunde ist schon gewählt"><Headset size={15} strokeWidth={1.75} aria-hidden="true" /> Gesprächs-Begleiter</Link>
                  </div>
                  {!gewaehlt.nummer && <p className="r-tools-tipp"><i className="on-punkt-farbe still" aria-hidden="true" />Keine wählbare Nummer hinterlegt – öffne die Akte und trag sie nach.</p>}
                  {listeAlt && <p className="r-tools-tipp"><i className="on-punkt-farbe rot" aria-hidden="true" />{listeAltText}</p>}
                  {LEIT[gewaehlt.grund] && <div className="r-tools-leitsatz"><small>So gehst du vor</small><p>{LEIT[gewaehlt.grund]}</p></div>}
                </div>
              )}
            </section>
          </div>
        )}

        <div className="r-tools-unten">
          {termineHeute.length > 0 && (
            <Karte titel="Termine heute" zahl={termineHeute.length} i={3}
              hinweis={veraltet.termine
                ? <span className="r-tools-alt-hinweis"><i className="on-punkt-farbe rot" aria-hidden="true" /><span className="on-fehlertext">Stand {standVon("termine")} Uhr – Neu laden ging gerade nicht.</span><button type="button" className="r-tools-textknopf" onClick={laden} disabled={vonHandLaedt}>{neuKnopfText}</button></span>
                : "Nach Uhrzeit."}>
              <ol className="r-tools-termine">
                {termineHeute.map((t, i) => (
                  <li key={t.id} className="r-tools-termin" style={{ ["--i" as any]: i }}>
                    <time dateTime={t.beginn}>{uhr(t.beginn)}</time>
                    {/* 24.09.2026 (E-236): „von Mara" und die Notiz (worum es geht). */}
                    <div className="r-tools-termin-text">
                      <b>{t.name}</b>
                      <small>{t.terminArtText || t.quelle || "Gespräch"}{t.status === "verpasst" ? " · verpasst" : ""}<MaraZusatz herkunft={t.herkunft} /></small>
                      {t.notiz && <small className="r-tools-termin-notiz" title={t.notiz}>{t.notiz}</small>}
                    </div>
                    <div className="r-tools-termin-tun">
                      <button type="button" className="on-knopf klein" disabled={!t.telefon} onClick={() => anrufen(t.telefon, t.personId, t.name)} title={t.telefon ? `${t.name} anrufen` : "Keine Nummer hinterlegt"}><Phone size={14} strokeWidth={1.75} aria-hidden="true" /> Anrufen</button>
                      <Link href={`/agent/pipeline?person=${t.personId}`} className="on-leise-knopf klein">Akte</Link>
                    </div>
                    {!t.telefon && <span className="r-tools-termin-ohne">Keine Nummer hinterlegt – in der Akte nachtragen.</span>}
                  </li>
                ))}
              </ol>
            </Karte>
          )}

          <Karte titel="Deine sechs Plätze" hinweis={veraltet.start ? `2 je Stufe · dahinter wartet der Pool. Stand ${standVon("start")} Uhr – nicht neu geladen.` : "2 je Stufe · dahinter wartet der Pool."} className="r-tools-plaetze-karte" i={4}>
            {/* ── ZWEI ZAHLEN, NICHT EINE (25.08.2026) ───────────────────────
                Justin: „Passt die Anzeige nicht — man hat ja nur 2a, 2b, 2c.
                Dein Vorrat / Pipeline nach Stufe / A 4 …"
                Er hat recht, und der Fehler war die Beschriftung, nicht die
                Zahl: Hier stand der VORRAT je Stufe (alle Menschen, die dort
                warten), während die Arbeitsliste immer nur ZWEI je Stufe
                zeigt. „A 4" las sich deshalb wie ein Widerspruch zum
                2+2+2-Modell, das jeder kennt.
                NACHHER steht beides nebeneinander: was gerade auf dem Tisch
                liegt (immer 2, oder weniger wenn der Vorrat leer ist) und was
                dahinter wartet. Erst zusammen ergeben sie einen Satz. */}
            <div className="r-tools-plaetze">
              {([
                ["A", start?.kunden?.tier1, "Zahlung gemeldet"],
                ["B", start?.kunden?.tier2, "Antrag fertig"],
                ["C", start?.kunden?.tier3, "Leads"],
              ] as const).map(([stufe, vorrat, was], i) => {
                const v = Number(vorrat ?? 0);
                const inArbeit = Math.min(2, v);
                // Seit dem Kundenpool (25.08.2026) kommt der Nachschub aus dem
                // gemeinsamen Topf — nicht mehr aus einem eigenen Vorrat.
                const pool = Number((start?.kunden?.pool ?? {})[stufe === "A" ? "a" : stufe === "B" ? "b" : "c"] ?? 0);
                return (
                  <div key={stufe} className="r-tools-platz" style={{ ["--i" as any]: i }}>
                    <span>Stufe {stufe}</span>
                    <b>{vorrat == null ? "–" : `${inArbeit} / 2`}</b>
                    <small>{was}</small>
                    <em><i className={`on-punkt-farbe ${pool > 0 ? "blau" : "still"}`} aria-hidden="true" />{pool > 0 ? `${pool} im Pool` : "Pool leer"}</em>
                  </div>
                );
              })}
            </div>
            {/* 25.08.2026: Offene Raten gehören jetzt dem Betreuer — ohne
                eigene Abteilung gäbe es sonst keinen Ort dafür. Der Kasten
                erscheint nur, wenn wirklich etwas offen ist. */}
            {Number(start?.kunden?.rateOffen ?? 0) > 0 && (
              <Link href="/agent/pipeline?filter=rate_offen" className="r-tools-raten">
                <i className="on-punkt-farbe rot" aria-hidden="true" />
                <span><b>{start.kunden.rateOffen} {start.kunden.rateOffen === 1 ? "offene Rate" : "offene Raten"}</b><small>Fällig und nicht bezahlt — ansehen</small></span>
                <span aria-hidden="true">›</span>
              </Link>
            )}
            <div className="r-tools-knoepfe">
              <Link href="/agent/pipeline" className="on-leise-knopf">Zur Pipeline</Link>
              <Link href="/agent/kalender" className="on-leise-knopf" title="Öffnet den Calendar mit allen deinen Terminen">Zum Calendar</Link>
            </div>
            <p className="r-tools-fussnote">Kontakte und erreichte Kunden zählen, was du heute als Ergebnis gebucht hast. Ein Anruf ohne Ergebnis zählt nicht – buche ihn in der Akte.</p>
          </Karte>
        </div>

        <footer className="r-tools-fuss">
          <span>Lädt alle 2 Minuten von selbst neu.</span>
          <span className="r-tools-fuss-rechts">
            {fehler && <span className="on-fehlertext">{QUELLEN.some((q) => veraltet[q]) ? "Neu laden ging gerade nicht." : "Nicht alles geladen."}</span>}
            {stand && <span>Stand {zeit(stand)} Uhr</span>}
            <button type="button" className="on-leise-knopf klein" onClick={laden} disabled={vonHandLaedt}><RefreshCw size={14} strokeWidth={1.75} className={laedt ? "r-tools-dreht" : undefined} aria-hidden="true" /> {neuKnopfText}</button>
          </span>
        </footer>
      </Seite>
    </div>
  );
}
