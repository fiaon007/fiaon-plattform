// ═══════════════════════════════════════════════════════════════════════════
// /agent/arbeitszeiten — Raum 9: Wann arbeite ich? (23.08.2026)
//
// Pflicht im Office (E-039): Ohne Wochenplan (≥ 15 h) bekommt niemand Leads
// oder Termine. Wochenraster Mo–So, 6–22 Uhr in halben Stunden; malen mit
// Maus/Finger, Vorlagen, Stunden live, speichern → PUT /agent/arbeitszeiten.
//
// E-567 (09.12.2026) — der Raum im neuen Office-Stil. Justin: „Mischung aus B und C … jeder Knopf … achte auch auf
// Scrollfehler … ALLES muss übersichtlich sein … PERFEKTE und VIELE Animationen“.
// · Rechner (Arbeitsplatz): links die Arbeit — „Schnell eintragen“ als flache Leiste, darunter das Raster; rechts ein
//   mitlaufendes Feld (Akte) mit der Wochensumme (die eine dunkle Stelle) und „Wochenplan speichern“. Summe, Stand und
//   Knopf stehen beim Malen IMMER im Bild — auch bei den Abendstunden —, und unter dem Knopf liegt nichts mehr, was
//   der Rundgang- oder Telefonknopf (fest unten rechts) verdecken könnte.
// · Malen über Pointer Events: Maus, Finger und Stift gleich; jeder Druck schaltet genau einmal, egal wie lange er dauert
//   (das Zeitfenster gegen den Klick derselben Geste läuft ab dem Loslassen). Tastatur: Pfeiltasten wandern,
//   Leertaste/Enter schaltet, Umschalt+Pfeil malt weiter.
// · Handy (unter 900 px — dieselbe Grenze wie der Rahmen): Summe → Schnell eintragen → Tages-Reiter direkt über ihrer
//   Liste → halbe Stunden → Speichern unten; jeder Knopf ≥ 44 px.
// · Rückmeldung am Knopf: die Stand-Zeile ÜBER dem Knopf sagt immer, was gilt (nichts springt); unter dem Knopf stehen
//   nur Fehler. Laden scheitert → Hinweis mit „Noch einmal laden“ (oben und am Knopf); Malen und Speichern bleiben
//   gesperrt (sonst überschriebe ein leeres Raster den echten Plan). Ungespeichert → der Browser fragt vor dem Neuladen.
// · Unverändert: die Raster-Logik (ausBloecken, zuBloecken, setze, vorlage) und GET/PUT /agent/arbeitszeiten — der PUT
//   ersetzt ALLE Zeiten und spiegelt sie in die Terminmaschine (server/routes/fiaon-office.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgentShell, api } from "./shared";
import { useOffice } from "./OfficeShell";
import { Seite, Seitenkopf, Karte, useNeueSeite, useMeldung, zeigeFehler, istHandy, ohneBewegung } from "./office-neu/bausteine";
import { startArbeitszeitenPflicht } from "@shared/fiaon-global-start";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-verfuegbarkeit.css";

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const START = 6, ENDE = 22; // Stunden
const SLOTS = (ENDE - START) * 2; // halbe Stunden
const slotZeit = (i: number) => `${String(START + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`;
const VORLAGEN: [string, [number, number][]][] = [["Vormittag 9–13", [[9, 13]]], ["Nachmittag 14–18", [[14, 18]]], ["Voller Tag 9–17", [[9, 17]]], ["Abend 17–21", [[17, 21]]]];

type Raster = boolean[][]; // [tag][slot]
const leer = (): Raster => TAGE.map(() => Array(SLOTS).fill(false));
function ausBloecken(bloecke: { wochentag: number; von: string; bis: string }[]): Raster {
  const r = leer();
  for (const b of bloecke) { const t = b.wochentag - 1; const v = (Number(b.von.slice(0, 2)) - START) * 2 + (b.von.slice(3) === "30" ? 1 : 0); const e = (Number(b.bis.slice(0, 2)) - START) * 2 + (b.bis.slice(3) === "30" ? 1 : 0); for (let i = Math.max(0, v); i < Math.min(SLOTS, e); i++) r[t][i] = true; }
  return r;
}
function zuBloecken(r: Raster) {
  const out: { wochentag: number; von: string; bis: string }[] = [];
  r.forEach((tag, t) => { let i = 0; while (i < SLOTS) { if (!tag[i]) { i++; continue; } let j = i; while (j < SLOTS && tag[j]) j++; out.push({ wochentag: t + 1, von: slotZeit(i), bis: j >= SLOTS ? `${ENDE}:00` : slotZeit(j) }); i = j; } });
  return out;
}

// ── E-567: nur fürs Anzeigen (die Logik oben bleibt, wie sie war) ─────────────────────────────────────────────
const TAGE_LANG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const WERKTAGE = [0, 1, 2, 3, 4];
const bisZeit = (i: number) => (i + 1 >= SLOTS ? `${ENDE}:00` : slotZeit(i + 1));
/** „9“, „9:30“, „22“ — für die Beschriftung eines Blocks im Raster. */
const kurzZeit = (i: number) => `${START + Math.floor(i / 2)}${i % 2 ? ":30" : ""}`;
/** Deutsche Zahl mit Komma: 17,5 */
const zahl = (n: number) => (Math.round(n * 10) / 10).toLocaleString("de-DE");
const gleich = (a: Raster, b: Raster) => a.every((tag, t) => tag.every((an, i) => an === b[t][i]));
/** Das sichtbare von gleichen Elementen — die Speichern-Karte steht für Rechner und Handy je einmal im Code. */
const sichtbar = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel)).find((el) => el.getClientRects().length > 0) ?? null;
/** Steht das Element ganz im Bild? oben/unten: Platz für Meldungen oben (Handy) und die festen Knöpfe unten rechts. */
const ganzImBild = (el: Element | null, oben = 0, unten = 0) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.height > 0 && r.top >= oben && r.bottom <= window.innerHeight - unten;
};
/** Abstände für ganzImBild: am Handy stehen Meldungen oben und Rundgang/Telefon unten rechts über dem Inhalt. */
const raender = () => (istHandy() ? { oben: 80, unten: 140 } : { oben: 0, unten: 0 });
/** Uhrzeit in deutscher Zeit, „12:04“ — über formatToParts (Hausregel: nie Number(Intl.format())). */
const berlinUhr = () => {
  const teile = new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Europe/Berlin" }).formatToParts(new Date());
  const wert = (art: string) => teile.find((p) => p.type === art)?.value ?? "00";
  return `${wert("hour")}:${wert("minute")}`;
};
/** Text vom Server in einfachen Worten und mit Punkt am Ende (vorher stand dort „Serverfehler Malen und …“). */
const serverSatz = (s: string) => {
  const t = s.trim();
  if (!t) return "";
  if (/^serverfehler\.?$/i.test(t)) return "Der Server hat einen Fehler gemeldet.";
  return /[.!?…]$/.test(t) ? t : `${t}.`;
};
/** Die zusammenhängenden Blöcke eines Tages: [erste halbe Stunde, erste freie danach]. */
function bloeckeVon(tag: boolean[]): [number, number][] {
  const out: [number, number][] = [];
  let i = 0;
  while (i < SLOTS) { if (!tag[i]) { i++; continue; } let j = i; while (j < SLOTS && tag[j]) j++; out.push([i, j]); i = j; }
  return out;
}

/** Alle Sätze des Raums an einer Stelle. Global = Konto mit Rolle bei FIAON Global (Erstgespräche), sonst Privat. */
const TEXT = {
  auge: "Availability",
  titel: "Wann arbeitest du?",
  unter: (global: boolean, m: number) => global
    ? `Nur in diesen Zeiten werden Erstgespräche bei dir gebucht. Mindestens ${m} h pro Woche.`
    : `Termine und Leads kommen nur in diesen Zeiten. Mindestens ${m} h pro Woche.`,
  rasterTitel: "Deine Woche",
  rasterHinweis: "Über die Felder ziehen – mit Maus oder Finger. Ein Feld = 30 Minuten.",
  tastatur: "Ohne Maus: Pfeiltasten wandern, Leertaste schaltet ein oder aus, Umschalt + Pfeil malt weiter.",
  tagKlick: "„Schnell eintragen“ gilt dann nur für diesen Tag",
  handyHinweis: "Antippen = 30 Minuten an oder aus.",
  schnellTitel: "Schnell eintragen",
  schnellHinweis: "Fügt Zeiten hinzu – ersetzt nichts.",
  gilt: "Gilt erst nach dem Speichern.",
  speichern: "Wochenplan speichern",
  speichert: "Speichert …",
  fuss: "Alle Zeiten in deutscher Zeit. Schon gebuchte Termine bleiben, auch wenn du Zeiten änderst.",
  /** Die kurze Meldung (Toast) — der genaue Stand steht am Knopf. */
  gemeldet: "Wochenplan gespeichert.",
  gemeldetWenig: (h: string, m: string) => `Gespeichert – erst ${h} h. Dein Ziel: mindestens ${m} h.`,
  gemeldetZwischen: "Stand von eben gespeichert – bitte noch einmal speichern.",
  geleert: "Ganze Woche geleert – noch nicht gespeichert.",
  giltFuer: (global: boolean) => global ? "Erstgespräche werden nur in diesen Zeiten gebucht." : "Termine und Leads kommen nur in diesen Zeiten.",
  fehlt: (global: boolean, rest: string, m: string) => global ? `Trag noch ${rest} h ein – mindestens ${m} h.` : `Bis ${m} h bekommst du keine Leads.`,
  zwischendurch: { zeile: "Stand von eben gespeichert", unter: "Neue Änderungen noch nicht – bitte noch einmal speichern." },
  keinNetz: "Nicht gespeichert – keine Verbindung. Bitte noch einmal.",
  ladeFehler: "Dein Plan ließ sich nicht laden.",
  ladeFehlerUnter: "Malen und Speichern sind gesperrt, bis er da ist – sonst würde dein gespeicherter Plan überschrieben.",
  nochmal: "Noch einmal laden",
  wiederNicht: (uhr: string) => `Wieder nicht geklappt (${uhr} Uhr). Bitte gleich noch einmal.`,
  tippLeer: "Tipp: „Voller Tag 9–17“ für Mo–Fr = 40 h",
};

type Stand = { art: "gut" | "warn" | "fehler"; text: string; unter?: string };

/** Neuer Versuch, neuer Stand: alte Meldungen dieses Raums über ihr eigenes „×“ schließen — sonst steht nach einem gelungenen
 *  Speichern bis zu 7 s lang „Nicht gespeichert“ neben „Gespeichert“. */
function alteMeldungenZu() {
  document.querySelectorAll<HTMLElement>(".on-meldungen .on-meldung:not(.geht)").forEach((m) => {
    if (/Nicht gespeichert|Speichern fehlgeschlagen|noch nicht gespeichert|Wochenplan gespeichert|Gespeichert – erst|Stand von eben/.test(m.textContent ?? "")) m.querySelector<HTMLButtonElement>(":scope > button")?.click();
  });
}

export default function AgentArbeitszeitenPage() { return <AgentShell><ArbeitszeitenInnen /></AgentShell>; }

function ArbeitszeitenInnen() {
  useNeueSeite("Availability");
  const office = useOffice();
  const melden = useMeldung();
  // Wortlaut und Pflicht wie das Erinnerungsfenster des Rahmens (OfficeShell): Global-Konten → Erstgespräche,
  // Pflicht nur für die Ansicht „Gespräche“; Konten ohne Global-Rolle → wie bisher (Termine und Leads, Pflicht).
  const globalRolle = office.start.stand === "global" || office.start.stand === "alt";
  const pflicht = !globalRolle || startArbeitszeitenPflicht(office.start.vorgabe);
  const heute = Math.min(6, Math.max(0, (new Date().getDay() + 6) % 7));

  const [raster, setRaster] = useState<Raster>(leer());
  const [mindest, setMindest] = useState(15);
  const [geladen, setGeladen] = useState(false);                     // E-567: erst nach GELUNGENEM Laden frei
  const [laedt, setLaedt] = useState(true);
  const [ladeFehler, setLadeFehler] = useState<string | null>(null);  // null = kein Fehler, "" = Fehler ohne Text
  const [wiederFehler, setWiederFehler] = useState<{ uhr: string; n: number } | null>(null); // „Noch einmal laden“ scheiterte wieder: wann, wie oft
  const [abweichung, setAbweichung] = useState<{ server: number; raster: number } | null>(null);
  const [stand, setStand] = useState<Stand | null>(null);
  const [speichert, setSpeichert] = useState(false);
  const [handyTag, setHandyTag] = useState(() => Math.min(6, Math.max(0, (new Date().getDay() + 6) % 7))); // Handy: ein Tag auf einmal · Rechner: Ziel „Nur …“
  const [ziel, setZiel] = useState<"woche" | "tag">(() => (istHandy() ? "tag" : "woche"));               // wie bisher: Rechner Mo–Fr, Handy ein Tag
  const [gespeichert, setGespeichert] = useState<Raster | null>(null);  // so steht es beim Server (nach Laden/Speichern)
  const [rueck, setRueck] = useState<{ text: string; raster: Raster } | null>(null);
  const [fokus, setFokus] = useState(() => ({ t: heute, i: 6 }));      // das eine Feld, das die Tab-Taste erreicht
  const malen = useRef<{ wert: boolean } | null>(null);
  const zeiger = useRef<{ t: number; i: number; am: number } | null>(null); // am = Zeit des Drückens, ab dem Loslassen = Zeit des Loslassens
  const gesendet = useRef<Raster | null>(null);
  const rasterJetzt = useRef<Raster>(raster);                       // der neueste Stand — für den Vergleich nach dem Speichern
  rasterJetzt.current = raster;
  const rueckFrisch = useRef(false);
  const rueckAusloeser = useRef<HTMLElement | null>(null);
  const gitterRef = useRef<HTMLDivElement>(null);

  const laden = useCallback(async (nochmal = false) => {
    setLaedt(true);
    try {
      const r = await api("/agent/arbeitszeiten");
      if (r.ok) {
        const neu = ausBloecken(r.json.bloecke || []);
        setRaster(neu); setGespeichert(neu); setMindest(r.json.mindestStunden || 15); setGeladen(true); setLadeFehler(null); setWiederFehler(null);
        // Zeiten außerhalb von 6–22 Uhr oder nicht auf der halben Stunde (altes Profil-Formular) kennt das Raster nicht.
        const imRaster = neu.reduce((s, t) => s + t.filter(Boolean).length, 0) / 2;
        const beimServer = Number(r.json.stundenProWoche);
        setAbweichung(Number.isFinite(beimServer) && Math.abs(beimServer - imRaster) > 0.05 ? { server: beimServer, raster: imRaster } : null);
        // Nach „Noch einmal laden“ ist der Knopf weg — der Fokus geht ins Raster (Handy: an den gewählten Tag).
        if (nochmal) window.setTimeout(() => sichtbar('.r-verfuegbarkeit-gitter [tabindex="0"], .r-verfuegbarkeit-tab[aria-selected="true"]')?.focus({ preventScroll: true }), 60);
      } else {
        setLadeFehler(r.json?.error ? String(r.json.error) : "");
        if (nochmal) setWiederFehler((w) => ({ uhr: berlinUhr(), n: (w?.n ?? 0) + 1 }));
      }
    } catch {
      setLadeFehler("Keine Verbindung zum Server.");
      if (nochmal) setWiederFehler((w) => ({ uhr: berlinUhr(), n: (w?.n ?? 0) + 1 }));
    }
    setLaedt(false);
  }, []);
  useEffect(() => { void laden(); }, [laden]);
  /** „Noch einmal laden“: aria-disabled statt disabled, damit der Fokus am Knopf bleibt, während es lädt. */
  const nochmalLaden = () => { if (laedt) return; void laden(true); };

  const stunden = useMemo(() => raster.reduce((s, t) => s + t.filter(Boolean).length, 0) / 2, [raster]);
  const proTag = useMemo(() => raster.map((t) => t.filter(Boolean).length / 2), [raster]);
  const beschriftung = useMemo(() => raster.map((tag) => new Map(bloeckeVon(tag).map(([v, e]) => [v, `${kurzZeit(v)}–${kurzZeit(e)}`] as const))), [raster]);
  const setze = (t: number, i: number, wert: boolean) => setRaster((r) => { if (r[t][i] === wert) return r; const n = r.map((x) => x.slice()); n[t][i] = wert; return n; });
  const start = (t: number, i: number) => { const wert = !raster[t][i]; malen.current = { wert }; setze(t, i, wert); };
  const ueber = (t: number, i: number) => { if (malen.current) setze(t, i, malen.current.wert); };
  useEffect(() => {
    // Loslassen beendet das Malen. E-567 (Prüfrunde 1): Ab hier läuft das Zeitfenster gegen den Klick derselben Geste —
    // vorher lief es ab dem Drücken, und wer länger als 1,5 s drückte, schaltete das Feld beim Loslassen wieder zurück.
    const ende = () => { malen.current = null; if (zeiger.current) zeiger.current.am = performance.now(); };
    const arten = ["mouseup", "touchend", "pointerup", "pointercancel", "blur"];
    arten.forEach((a) => window.addEventListener(a, ende));
    return () => arten.forEach((a) => window.removeEventListener(a, ende));
  }, []);
  const vorlage = (bl: [number, number][], tage: number[]) => setRaster((r) => { const n = r.map((x) => x.slice()); for (const t of tage) for (const [v, e] of bl) for (let i = (v - START) * 2; i < (e - START) * 2; i++) n[t][i] = true; return n; });

  // Ändert sich das Raster, passt die alte Bestätigung nicht mehr (sonst stünde „Gespeichert.“ über Ungespeichertem).
  useEffect(() => {
    if (stand && gesendet.current && !gleich(raster, gesendet.current)) setStand(null);
    if (rueckFrisch.current) rueckFrisch.current = false; else if (rueck) setRueck(null);
  }, [raster]); // eslint-disable-line react-hooks/exhaustive-deps
  // „Rückgängig“ erscheint unter den Knöpfen — nur wenn die Zeile nicht ganz frei im Bild steht, rückt die Seite nach.
  useEffect(() => {
    if (!rueck) return;
    const el = sichtbar(".r-verfuegbarkeit-rueck");
    const { oben, unten } = raender();
    if (el && !ganzImBild(el, oben, unten)) el.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" });
  }, [rueck]);
  // Die Bestätigung steht in der Stand-Zeile über dem Knopf: ins Bild holen, falls sie gerade nicht ganz zu sehen ist (Handy).
  useEffect(() => {
    if (!stand || stand.art === "fehler") return;
    const el = sichtbar(".r-verfuegbarkeit-stand");
    const { oben, unten } = raender();
    if (el && !ganzImBild(el, oben, unten)) el.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
  }, [stand]);

  /** Merkt den Stand vor einer Schnell-Aktion (für „Rückgängig“) und gibt den Wert unverändert weiter. */
  function mitRueckgaengig<T>(text: string, wert: T): T {
    setRueck({ text, raster }); rueckFrisch.current = true;
    rueckAusloeser.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return wert;
  }
  /** Holt den gemerkten Stand zurück; der Fokus geht an den Knopf, der die Aktion ausgelöst hat (der Knopf „Rückgängig“ verschwindet). */
  const rueckgaengig = (): Raster => {
    const r = rueck?.raster ?? raster; rueckFrisch.current = false; setRueck(null); alteMeldungenZu();
    const zuvor = rueckAusloeser.current;
    window.setTimeout(() => { (zuvor?.isConnected ? zuvor : document.querySelector<HTMLElement>(".r-verfuegbarkeit-vorlagen button"))?.focus({ preventScroll: true }); }, 0);
    return r;
  };

  /** Fehler am Knopf: Stehen Knopf und Fehlertext schon ganz im Bild, nur den Fokus setzen (kein Ruck) — sonst hinscrollen. */
  const fehlerZeigen = () => window.setTimeout(() => {
    const knopf = sichtbar(".r-verfuegbarkeit-knopf");
    const antwort = knopf?.closest(".r-verfuegbarkeit-speichern")?.querySelector(".r-verfuegbarkeit-antwort") ?? null;
    const { oben, unten } = raender();
    if (knopf && ganzImBild(knopf, oben, unten) && ganzImBild(antwort, oben, unten)) knopf.focus({ preventScroll: true });
    else zeigeFehler(knopf);
  }, 60);

  const speichern = async () => {
    if (!geladen || speichert) return;
    gesendet.current = raster;
    setSpeichert(true); setStand(null); alteMeldungenZu();
    try {
      const r = await api("/agent/arbeitszeiten", { method: "PUT", body: JSON.stringify({ bloecke: zuBloecken(raster) }) });
      if (r.ok) {
        const h = Number(r.json.stundenProWoche) || 0, m = Number(r.json.mindestStunden) || mindest;
        setGespeichert(gesendet.current); setAbweichung(null);
        if (gesendet.current && !gleich(rasterJetzt.current, gesendet.current)) {
          // Während des Speicherns weiter gemalt: gespeichert ist nur der Stand vom Klick — das sagt die Stand-Zeile gelb und die Meldung.
          setStand({ art: "warn", text: TEXT.zwischendurch.zeile, unter: TEXT.zwischendurch.unter });
          melden(TEXT.gemeldetZwischen);
        } else if (r.json.vollstaendig) {
          setStand({ art: "gut", text: `Gespeichert – ${zahl(h)} h`, unter: TEXT.giltFuer(globalRolle) });
          melden(TEXT.gemeldet);
        } else {
          // Gespeichert, aber unter dem Ziel: gelb am Knopf. JEDES gelungene Speichern meldet sich — sonst bliebe nach einem Netzfehler
          // „Nicht gespeichert“ als einzige Meldung stehen, obwohl es jetzt gespeichert ist.
          melden(TEXT.gemeldetWenig(zahl(h), zahl(m)));
          setStand({ art: "warn", text: `Gespeichert – erst ${zahl(h)} h`, unter: TEXT.fehlt(globalRolle, zahl(Math.max(0, m - h)), zahl(m)) });
        }
        // Für den Rahmen: das Fenster „Verfügbarkeit fehlt“ sieht sofort neu nach (OfficeShell hört darauf).
        window.dispatchEvent(new Event("fiaon-arbeitszeiten"));
      } else {
        const text = r.json?.error ? `Nicht gespeichert: ${serverSatz(String(r.json.error))}` : "Speichern fehlgeschlagen.";
        setStand({ art: "fehler", text }); melden(text, "fehler"); fehlerZeigen();
      }
    } catch {
      setStand({ art: "fehler", text: TEXT.keinNetz }); melden(TEXT.keinNetz, "fehler"); fehlerZeigen();
    } finally { setSpeichert(false); }
  };

  // ── Malen im großen Raster: ein Weg für Maus, Finger und Stift ─────────────────────────────────────────────
  const zelle = (el: EventTarget | Element | null): { t: number; i: number } | null => {
    const z = (el as HTMLElement | null)?.closest?.("[data-t][data-i]") as HTMLElement | null;
    if (!z || !gitterRef.current?.contains(z)) return null;
    return { t: Number(z.dataset.t), i: Number(z.dataset.i) };
  };
  const zeigerRunter = (e: React.PointerEvent) => {
    if (!geladen || (e.pointerType === "mouse" && e.button !== 0)) return;
    const z = zelle(e.target);
    if (!z) return;
    e.preventDefault();                       // keine Textauswahl, keine doppelten Maus-Ereignisse nach einem Tipp
    start(z.t, z.i);
    zeiger.current = { ...z, am: performance.now() };
    setFokus(z);
  };
  const zeigerBewegt = (e: React.PointerEvent) => {
    if (!malen.current) return;
    if (e.pointerType === "mouse" && (e.buttons & 1) === 0) { malen.current = null; return; }   // Taste außerhalb des Fensters losgelassen
    const z = zelle(document.elementFromPoint(e.clientX, e.clientY));
    if (z) ueber(z.t, z.i);
  };
  // Klick ohne Zeiger davor = Tastatur oder Bildschirmleser → umschalten. Nach einem Zeiger-Druck ist schon umgeschaltet:
  // Der Klick derselben Geste kommt direkt nach dem Loslassen (Maus sofort, Finger nach ~15 ms) — er wird übergangen.
  const klick = (e: React.MouseEvent) => {
    const z = zelle(e.target);
    if (!z || !geladen) return;
    const p = zeiger.current; zeiger.current = null;
    if (p && p.t === z.t && p.i === z.i && performance.now() - p.am < 600) return;
    setze(z.t, z.i, !raster[z.t][z.i]);
    setFokus(z);
  };
  const taste = (e: React.KeyboardEvent) => {
    const z = zelle(e.target);
    if (!z) return;
    if (e.key === " " || e.key === "Enter") { zeiger.current = null; return; }   // der Knopf löst selbst einen Klick aus
    const grenze = (n: number, max: number) => Math.max(0, Math.min(max, n));
    const weg: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], PageUp: [0, -4], PageDown: [0, 4] };
    let n: { t: number; i: number } | null = null;
    if (weg[e.key]) n = { t: grenze(z.t + weg[e.key][0], 6), i: grenze(z.i + weg[e.key][1], SLOTS - 1) };
    else if (e.key === "Home") n = { t: z.t, i: 0 };
    else if (e.key === "End") n = { t: z.t, i: SLOTS - 1 };
    if (!n) return;
    e.preventDefault();
    if (e.shiftKey && geladen && (n.t !== z.t || n.i !== z.i)) setze(n.t, n.i, raster[z.t][z.i]);
    setFokus(n);
    gitterRef.current?.querySelector<HTMLElement>(`[data-t="${n.t}"][data-i="${n.i}"]`)?.focus();
  };
  const tagWaehlen = (t: number) => { setHandyTag(t); setZiel("tag"); };
  const reiterTaste = (e: React.KeyboardEvent) => {
    const n = e.key === "ArrowRight" ? (handyTag + 1) % 7 : e.key === "ArrowLeft" ? (handyTag + 6) % 7 : e.key === "Home" ? 0 : e.key === "End" ? 6 : -1;
    if (n < 0) return;
    e.preventDefault();
    setHandyTag(n);
    document.getElementById(`r-verfuegbarkeit-reiter-${n}`)?.focus();
  };

  const ungespeichert = geladen && !!gespeichert && !gleich(raster, gespeichert);
  const ladeHaenger = ladeFehler !== null && !geladen;
  const ersteLadung = !geladen && laedt && !ladeHaenger;
  const zielTage = ziel === "woche" ? WERKTAGE : [handyTag];
  const zielName = ziel === "woche" ? "Mo–Fr" : TAGE_LANG[handyTag];
  const anteil = Math.min(100, (stunden / Math.max(mindest, 1)) * 100);
  const tageMit = proTag.filter((h) => h > 0).length;

  // Ungespeichert neu laden oder den Tab schließen: der Browser fragt nach (Wechsel im Office: Rahmen, siehe Bericht E-567).
  useEffect(() => {
    if (!ungespeichert) return;
    const warnen = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warnen);
    return () => window.removeEventListener("beforeunload", warnen);
  }, [ungespeichert]);

  // Was gilt gerade? Eine Zeile mit Zeichen (Punkt oder Haken) und ein kurzer Satz darunter — immer über dem Knopf.
  const anzeige: { zeichen: "haken" | "rot" | "warn" | "gruen" | "still"; zeile: string; unter: string } =
    ladeHaenger ? { zeichen: "rot", zeile: "Nicht geladen", unter: "Erst laden – sonst überschreibst du deinen Plan." }
    : !geladen ? { zeichen: "still", zeile: "Lädt deinen Plan …", unter: "Gleich kannst du malen." }
    : speichert ? { zeichen: "still", zeile: "Wird gespeichert …", unter: "Einen Moment." }
    : stand && stand.art !== "fehler" ? { zeichen: stand.art === "gut" ? "haken" : "warn", zeile: stand.text, unter: stand.unter ?? "" }
    : ungespeichert ? { zeichen: "warn", zeile: "Nicht gespeichert", unter: TEXT.gilt }
    : stunden === 0 ? { zeichen: "warn", zeile: "Noch nichts eingetragen", unter: `Mindestens ${mindest} h pro Woche.` }
    : stunden < mindest ? { zeichen: "warn", zeile: `Gespeichert – unter ${mindest} h`, unter: TEXT.fehlt(globalRolle, zahl(mindest - stunden), zahl(mindest)) }
    : { zeichen: "gruen", zeile: "Gespeichert", unter: TEXT.giltFuer(globalRolle) };

  // Speichern: Stand-Zeile, Knopf und Fehler direkt am Knopf. Die Karte steht zweimal im Code — im mitlaufenden Feld
  // rechts (Rechner) und ganz unten (Handy) —, damit Tastatur und Bildschirmleser auf beiden Geräten in der Reihenfolge
  // der Anzeige gehen. Sichtbar ist immer nur eine (CSS).
  const speicherKarte = (wo: "rechner" | "handy", i: number) => (
    <Karte className={`r-verfuegbarkeit-speichern r-verfuegbarkeit-speichern-${wo}`} i={i}>
      <div className="r-verfuegbarkeit-stand">
        <span className="r-verfuegbarkeit-stand-zeichen" aria-hidden="true">
          {anzeige.zeichen === "haken" ? <Haken /> : <i className={`on-punkt-farbe ${anzeige.zeichen}`} />}
        </span>
        <span className="r-verfuegbarkeit-stand-text" role="status">
          <b key={anzeige.zeile}>{anzeige.zeile}</b>
          <small key={`u ${anzeige.unter}`}>{anzeige.unter}</small>
        </span>
        {wo === "handy" && geladen && <span className="r-verfuegbarkeit-stand-zahl">{zahl(stunden)} h<small>pro Woche</small></span>}
      </div>
      {/* Während des Speicherns nur aria-disabled (nicht disabled): So bleibt der Tastatur-Fokus am Knopf. speichern() hält Doppelklicks ab. */}
      <button type="button" className={`on-knopf r-verfuegbarkeit-knopf${speichert ? " wartet" : ""}`} data-fiaon="az-speichern" onClick={speichern} disabled={!geladen}
              aria-disabled={speichert} aria-describedby={`r-verfuegbarkeit-antwort-${wo}`}>{speichert ? TEXT.speichert : TEXT.speichern}</button>
      <div id={`r-verfuegbarkeit-antwort-${wo}`} className="r-verfuegbarkeit-antwort" aria-live="polite">
        {stand?.art === "fehler" && (
          <p className="on-fehlertext r-verfuegbarkeit-fehler" role="alert"><i className="on-punkt-farbe rot" aria-hidden="true" /><span>{stand.text}</span></p>
        )}
        {ladeHaenger && (
          <button type="button" className="on-leise-knopf r-verfuegbarkeit-nochmal" aria-disabled={laedt} onClick={nochmalLaden}>{laedt ? "Lädt …" : TEXT.nochmal}</button>
        )}
        {ladeHaenger && wiederFehler && !laedt && <p key={wiederFehler.n} className="r-verfuegbarkeit-klein r-verfuegbarkeit-wieder">{TEXT.wiederNicht(wiederFehler.uhr)}</p>}
      </div>
      <small className="r-verfuegbarkeit-fuss">{TEXT.fuss}</small>
    </Karte>
  );

  return (
    <Seite className="r-verfuegbarkeit">
      <Seitenkopf auge={pflicht ? `${TEXT.auge} · Pflicht` : TEXT.auge} titel={TEXT.titel} unter={TEXT.unter(globalRolle, mindest)} />

      <div className="r-verfuegbarkeit-flaeche">
        {/* ── LINKS (Rechner): Hinweise, „Schnell eintragen“ als Leiste, das Raster ── */}
        <div className="r-verfuegbarkeit-links">
          {ladeHaenger && (
            <div className="r-verfuegbarkeit-ladefehler" role="alert">
              <i className="on-punkt-farbe rot" aria-hidden="true" />
              <div>
                <b>{TEXT.ladeFehler}</b>
                <p>{ladeFehler ? `${serverSatz(ladeFehler)} ` : ""}{TEXT.ladeFehlerUnter}</p>
                {wiederFehler && !laedt && <p key={wiederFehler.n} className="r-verfuegbarkeit-wieder">{TEXT.wiederNicht(wiederFehler.uhr)}</p>}
              </div>
              <button type="button" className="on-knopf klein" aria-disabled={laedt} onClick={nochmalLaden}>{laedt ? "Lädt …" : TEXT.nochmal}</button>
            </div>
          )}
          {abweichung && (
            <p className="on-hinweis r-verfuegbarkeit-abweichung" role="status">
              <i className="on-punkt-farbe warn" aria-hidden="true" />
              <span>Gespeichert sind {zahl(abweichung.server)} h, im Raster stehen {zahl(abweichung.raster)} h: Ein Teil deiner Zeiten liegt außerhalb von 6–22 Uhr oder nicht auf einer halben Stunde. Speicherst du, gilt das Raster.</span>
            </p>
          )}

          {/* ── Schnell eintragen (Rechner und Handy): klares Ziel, vier Vorlagen, leeren ── */}
          {/* Nach einer Schnell-Aktion steht „Rückgängig“ mit dem Satz, was passiert ist, direkt unter den Knöpfen, die sie auslösen
              (vorher in der Titelzeile, 50–220 px darüber und oft außer Sicht). */}
          <Karte className="r-verfuegbarkeit-schnell" i={1}>
            <div className="r-verfuegbarkeit-schnell-kopf">
              <div className="r-verfuegbarkeit-schnell-titel">
                <h2>{TEXT.schnellTitel}</h2>
                <p><span className="r-verfuegbarkeit-hinweis-text">{TEXT.schnellHinweis}</span></p>
              </div>
              <div className="on-segment gross r-verfuegbarkeit-wohin" role="group" aria-label="Wofür eintragen?">
                <button type="button" aria-pressed={ziel === "woche"} onClick={() => setZiel("woche")}>Für Mo–Fr</button>
                <button type="button" aria-pressed={ziel === "tag"} onClick={() => setZiel("tag")}>Nur {TAGE_LANG[handyTag]}</button>
              </div>
            </div>
            <div className="r-verfuegbarkeit-vorlagen" data-fiaon="az-vorlagen">
              {VORLAGEN.map(([n, bl]) => (
                <button key={n} type="button" className="on-chip" disabled={!geladen} aria-label={`${n} für ${zielName} eintragen`}
                        onClick={() => vorlage(bl, mitRueckgaengig(`${n} für ${zielName} eingetragen.`, zielTage))}>{n}</button>
              ))}
            </div>
            <div className="r-verfuegbarkeit-leeren">
              {/* Rechner: der Tag-Knopf nur, wenn oben „Nur …“ gewählt ist (dann ist der Tag im Raster hervorgehoben). Handy: immer — die Liste zeigt den Tag. */}
              <button type="button" className={`on-leise-knopf klein${ziel === "woche" ? " r-verfuegbarkeit-nur-handy" : ""}`} disabled={!geladen}
                      onClick={() => setRaster(mitRueckgaengig(`${TAGE_LANG[handyTag]} geleert.`, (r: Raster) => { const n = r.map((x) => x.slice()); n[handyTag] = Array(SLOTS).fill(false); return n; }))}>
                {TAGE_LANG[handyTag]} leeren
              </button>
              <button type="button" className="on-leise-knopf klein" disabled={!geladen} onClick={() => { setRaster(mitRueckgaengig("Ganze Woche geleert.", leer())); melden(TEXT.geleert); }}>Alles leeren</button>
              {rueck && (
                <span className="r-verfuegbarkeit-rueck">
                  <button type="button" className="on-leise-knopf klein r-verfuegbarkeit-zurueck" title={`Rückgängig: ${rueck.text}`} aria-label={`Rückgängig: ${rueck.text}`}
                          onClick={() => setRaster(rueckgaengig())}>
                    <ZurueckZeichen />Rückgängig
                  </button>
                  <span className="r-verfuegbarkeit-rueck-text" aria-hidden="true">{rueck.text}</span>
                </span>
              )}
            </div>
            <p className="on-nur-leser" role="status">{rueck ? `${rueck.text} ${TEXT.gilt}` : ""}</p>
          </Karte>

          {/* ── RECHNER: das Wochenraster ── */}
          <Karte className="r-verfuegbarkeit-raster" i={2}>
            <div className="r-verfuegbarkeit-raster-kopf"><h2>{TEXT.rasterTitel}</h2><Legende /></div>
            {/* Beide Sätze liegen übereinander (gleiche Höhe): mit Tastatur im Raster steht der Tastatur-Satz da, sonst der fürs Ziehen. */}
            <p className="r-verfuegbarkeit-raster-hinweis">
              <span className="r-verfuegbarkeit-hinweis-zeiger">{TEXT.rasterHinweis}</span>
              <span className="r-verfuegbarkeit-hinweis-tastatur" id="r-verfuegbarkeit-tastatur">{TEXT.tastatur}</span>
            </p>
            <div ref={gitterRef} className={`r-verfuegbarkeit-gitter${geladen ? "" : " gesperrt"}${ersteLadung ? " laedt" : ""}`} role="group"
                 aria-label="Wochenplan: Montag bis Sonntag, 6 bis 22 Uhr" aria-describedby="r-verfuegbarkeit-tastatur" aria-busy={ersteLadung} data-fiaon="az-raster"
                 onPointerDown={zeigerRunter} onPointerMove={zeigerBewegt} onClick={klick} onKeyDown={taste}>
              <span className="r-verfuegbarkeit-ecke" aria-hidden="true" />
              {TAGE.map((tag, t) => (
                <button key={tag} type="button" className={`r-verfuegbarkeit-tagkopf${zielTage.includes(t) ? " ziel" : ""}`}
                        aria-pressed={ziel === "tag" && handyTag === t} title={`${TAGE_LANG[t]} wählen – ${TEXT.tagKlick}`}
                        onClick={() => tagWaehlen(t)}>
                  <b>{tag}</b><small>{proTag[t] ? `${zahl(proTag[t])} h` : "–"}</small>
                </button>
              ))}
              {Array.from({ length: SLOTS }, (_, i) => (
                <Fragment key={i}>
                  <span className={`r-verfuegbarkeit-zeit${i % 2 ? " halb" : ""}`} aria-hidden="true">{i % 2 ? "" : slotZeit(i)}</span>
                  {TAGE.map((tag, t) => {
                    const an = raster[t][i];
                    const name = beschriftung[t].get(i);
                    return (
                      <button key={tag} type="button" data-t={t} data-i={i} tabIndex={fokus.t === t && fokus.i === i ? 0 : -1} aria-pressed={an}
                              aria-label={`${TAGE_LANG[t]} ${slotZeit(i)} bis ${bisZeit(i)}`}
                              className={`r-verfuegbarkeit-zelle${an ? " an" : ""}${i % 2 ? " halb" : ""}${an && i > 0 && raster[t][i - 1] ? " oben" : ""}${an && i + 1 < SLOTS && raster[t][i + 1] ? " unten" : ""}`}>
                        {name && <span className="r-verfuegbarkeit-block" aria-hidden="true">{name}</span>}
                      </button>
                    );
                  })}
                </Fragment>
              ))}
              {/* Die letzte Marke: das Raster endet sichtbar um 22 Uhr. */}
              <span className="r-verfuegbarkeit-zeit ende" aria-hidden="true">{`${ENDE}:00`}</span>
            </div>
          </Karte>
        </div>

        {/* ── RECHTS (Rechner): das mitlaufende Feld — Wochensumme und Speichern. Handy: löst sich auf (display:contents). ── */}
        <div className="r-verfuegbarkeit-akte">
          {/* Die Wochensumme: die eine dunkle Stelle der Seite */}
          <section className="r-verfuegbarkeit-summe" style={{ ["--i" as any]: 2 }} aria-label="Stunden pro Woche" data-fiaon="az-summe">
            <span className="r-verfuegbarkeit-auge">Pro Woche</span>
            <div className="r-verfuegbarkeit-summe-reihe">
              <b className="r-verfuegbarkeit-zahl">
                {geladen ? <Stunden n={stunden} /> : ersteLadung ? <><span className="r-verfuegbarkeit-zahl-skelett" aria-hidden="true" /><span className="on-nur-leser">Lädt</span></> : "–"}
                <small>h</small>
              </b>
              <div className="r-verfuegbarkeit-summe-text">
                <p className="r-verfuegbarkeit-ziel">
                  <i className={`on-punkt-farbe ${ladeHaenger ? "rot" : !geladen ? "still" : stunden >= mindest ? "gruen" : "warn"}`} aria-hidden="true" />
                  {!geladen ? (ladeHaenger ? "Nicht geladen" : "Lädt …") : stunden >= mindest ? `Ziel erreicht – mindestens ${mindest} h` : stunden === 0 ? `Ziel: mindestens ${mindest} h pro Woche` : `Noch ${zahl(mindest - stunden)} h bis zum Ziel von ${mindest} h`}
                </p>
                <p className="r-verfuegbarkeit-tagezahl">{!geladen ? "\u00a0" : stunden === 0 ? TEXT.tippLeer : `an ${tageMit} von 7 Tagen`}</p>
              </div>
            </div>
            <div className="r-verfuegbarkeit-balken" role="progressbar" aria-label={`${zahl(stunden)} von mindestens ${mindest} Stunden`}
                 aria-valuemin={0} aria-valuemax={mindest} aria-valuenow={Math.min(stunden, mindest)}>
              <i style={{ width: `${geladen ? anteil : 0}%` }} />
            </div>
          </section>

          {speicherKarte("rechner", 3)}
        </div>

        {/* ── HANDY: ein Tag auf einmal — die Reiter stehen direkt über ihrer Liste ── */}
        <div className="r-verfuegbarkeit-reiter" role="tablist" aria-label="Tag wählen" onKeyDown={reiterTaste} style={{ ["--i" as any]: 4 }}>
          {TAGE.map((tag, t) => (
            <button key={tag} id={`r-verfuegbarkeit-reiter-${t}`} type="button" role="tab" aria-selected={handyTag === t} aria-controls="r-verfuegbarkeit-tag"
                    tabIndex={handyTag === t ? 0 : -1} className={`r-verfuegbarkeit-tab${proTag[t] ? " voll" : ""}`} onClick={() => setHandyTag(t)}>
              <b>{tag}</b><small>{proTag[t] ? `${zahl(proTag[t])} h` : "–"}</small>
            </button>
          ))}
        </div>

        {/* ── HANDY: die halben Stunden des gewählten Tags ── */}
        <Karte className="r-verfuegbarkeit-liste" i={5}>
          <div key={handyTag} id="r-verfuegbarkeit-tag" role="tabpanel" aria-labelledby={`r-verfuegbarkeit-reiter-${handyTag}`} data-fiaon="az-raster"
               className={`r-verfuegbarkeit-tag${geladen ? "" : " gesperrt"}${ersteLadung ? " laedt" : ""}`} aria-busy={ersteLadung}>
            <div className="r-verfuegbarkeit-tag-kopf">
              <h2>{TAGE_LANG[handyTag]}</h2>
              <span>{proTag[handyTag] ? `${zahl(proTag[handyTag])} h` : "noch frei"}</span>
            </div>
            <p className="r-verfuegbarkeit-klein">{TEXT.handyHinweis}</p>
            <div className="r-verfuegbarkeit-stunden">
              {Array.from({ length: SLOTS / 2 }, (_, h) => (
                <div key={h} className="r-verfuegbarkeit-zeile">
                  <span>{String(START + h).padStart(2, "0")} Uhr</span>
                  {[0, 1].map((k) => { const i = h * 2 + k; const an = raster[handyTag][i]; const bis = i + 1 >= SLOTS ? `${ENDE}:00` : slotZeit(i + 1); return (
                    <button key={k} type="button" className={`r-verfuegbarkeit-slot${an ? " an" : ""}`} aria-pressed={an} aria-label={`${TAGE[handyTag]} ${slotZeit(i)} bis ${bis}`}
                            disabled={!geladen} onClick={() => setze(handyTag, i, !an)}>{slotZeit(i)}<i>–</i>{bis}</button>
                  ); })}
                </div>
              ))}
            </div>
          </div>
        </Karte>

        {speicherKarte("handy", 6)}
      </div>

      {/* 24.08.2026: Rundgang je Raum (E-063). Schlüssel „availability“ nie ändern (Merker beim Server). */}
      <Rundgang raum="availability" titel={RUNDGAENGE.availability.titel} schritte={RUNDGAENGE.availability.schritte} />
    </Seite>
  );
}

/** Was die Farben im Raster bedeuten. */
function Legende() {
  return (
    <span className="r-verfuegbarkeit-legende">
      <span><i aria-hidden="true" />frei</span>
      <span><i className="an" aria-hidden="true" />Arbeitszeit</span>
    </span>
  );
}

function Haken() {
  return <svg className="r-verfuegbarkeit-haken" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}

function ZurueckZeichen() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg>;
}

/** Stunden mit Komma, die sanft zur neuen Zahl laufen (ohne Bewegung sofort). */
function Stunden({ n }: { n: number }) {
  const [w, setW] = useState(() => (ohneBewegung() ? n : 0));
  const jetzt = useRef(w);
  jetzt.current = w;
  useEffect(() => {
    if (ohneBewegung()) { setW(n); return; }
    const von = jetzt.current; const t0 = performance.now(); let raf = 0;
    const schritt = (t: number) => { const p = Math.min(1, (t - t0) / 560); const e = 1 - Math.pow(1 - p, 3); setW(von + (n - von) * e); if (p < 1) raf = requestAnimationFrame(schritt); };
    raf = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return <>{(Math.round(w * 2) / 2).toLocaleString("de-DE")}</>;
}
