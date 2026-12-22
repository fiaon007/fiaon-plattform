// ═══════════════════════════════════════════════════════════════════════════
// /agent/bestand — Der Portfolio-Raum: die mandatierten Kunden (24.08.2026)
// E-050 (Plan §19), Bezug „Plan §4/§11“.
//
// VORHER lebte der Bestand als zweiter Reiter in /agent/pipeline und mischte
// ALLE zugewiesenen Kunden (Leads, Rechnungen, Raten) mit dem 3D-Strom.
// NACHHER ist dieser Raum das PORTFOLIO: nur übernommene Mandate
// (fiaon_persons.mandat_seit, §16a), geliefert von GET /agent/vertrieb/bestand
// (je Mandat: Karte + Raten-Stand + Monatsrate).
//
//   · Kopf, grafisch: Mandate x/500 mit Fortschrittsbogen (SVG-Ring) ·
//     „Dein Bestand zahlt dir X €/Monat“ (Σ Monatsraten × Provisionssatz aus
//     GET /agent/provision-satz) · Ratengesundheit als segmentierter Balken
//     (pünktlich grün · offen blau · überfällig rot).
//   · Kundenkarten im Raster: Name, Gesundheits-Ampel (läuft · Rate offen ·
//     überfällig seit X Tagen), Monatsrate, nächster Termin bzw.
//     „lange kein Kontakt“ (> 14 Tage, gelb), Schnell-Aktionen Anrufen
//     (fiaon-anrufen) · Akte (?person= → DIESELBE Akte-Lade aus pipeline.tsx,
//     importiert, kein Duplikat) · Senden (SendeMenue ton="dunkel").
//   · Filter-Chips (Alle · Überfällig · Termin fällig · > 14 Tage
//     kein Kontakt), Suche, Sortierung (Gesundheit · Mandat seit · Rate).
//   · Ansicht „Strom“: der 3D-Kundenstrom aus pipeline.tsx (importiert) als
//     optionale zweite Ansicht über dieselbe Mandatsliste.
//   · Leerzustand motivierend mit Link in die Pipeline. Handytauglich.
//   · 19.09.2026 (E-194): FIAON zieht keine Raten mehr ein — jede Rate kommt
//     per Überweisung. Einzugs-Ampel, Einzugs-Quote und der Knopf, der den
//     Kunden um einen Einzugsauftrag bat, sind entfernt.
// Wording: FIAON berät nicht — „begleitet“, „zeigt“, „sortiert“.
//
// ── E-567 (21.12.2026): DER BESTAND IM NEUEN OFFICE ─────────────────────────
// VORHER: dunkle Fläche, Ring-Karte mit langem Satz, Raster aus bis zu 700 Glas-Karten mit drei Bild-Knöpfen, die Akte
//   als dunkle Lade über der Seite; drei Namen für einen Raum (Bestand · Portfolio · Mein Bestand); ein Ladefehler sah aus
//   wie „noch kein Mandat“; ?filter=karte vom Schreibtisch wurde nicht gelesen.
// NACHHER (C oben, B darunter): dünner Titel „Dein Bestand“ und EIN Satz; Kacheln mit je einer dünnen Zahl (Mandate x/500,
//   im Monat für dich, Überfällig, Termin fällig, Konto & Karte, In Betreuung — die vier letzten setzen den Filter bzw. den
//   Reiter). Darunter der Arbeitsplatz: links die Liste (Suche, Reiter Mandate | In Betreuung, Filter + „Mehr Filter“,
//   Sortierung, Ansicht Liste | Strom), rechts DIESELBE Akte aus pipeline.tsx als Fläche (alsSeite). Am Handy: Liste → Akte
//   mit „‹ Bestand“ → zurück an dieselbe Zeile. Ladefehler mit „Nochmal laden“, Kein-Treffer mit „Filter zurücksetzen“.
// Logik unverändert: dieselben Aufrufe, dieselben Filterregeln, dieselbe Rechnung (Monatsraten × Satz), ?person=,
//   fiaon-akte-oeffnen, fiaon-ergebnis, fiaon-anrufen. Neu nur: ?filter= wird gelesen, die Suche gilt auch für „In Betreuung“,
//   „Termin fällig“ rechnet „heute“ in Berliner Zeit, der Konto-&-Karte-Stand lädt mit „Neu laden“ und nach einer Änderung neu.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Link } from "wouter";
import { Search, Send, RefreshCw, X } from "lucide-react";
import { AgentShell, api } from "./shared";
import { akteFehlerAus } from "@/lib/akte-link";
import { ToastAnbieter, eur } from "@/lib/fiaon-ui";
import { Akte, Strom, type Kunde } from "./pipeline";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Zahl } from "./office-neu/bausteine";
import { useAktePlatz, Flaeche, AkteBand, AkteHuelle, AkteLeer, AkteFehlt, Zeile, Hoerer, zeilenTasten, zurZeile, anrufen as anrufenWeg } from "./akte-platz";
import "@/styles/office-pipeline.css";
import "@/styles/office-raum-bestand.css";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import "@/styles/office-rundgang.css";

const MAX_MANDATE = 500;

interface Mandat {
  kunde: Kunde;
  raten: { bezahlt: number; offen: number; ueberfaellig: number; ueberfaelligSeitTagen: number | null };
  monatsrateCents: number | null;
}

type Gesund = "ueberfaellig" | "offen" | "laeuft";
// 24.08.2026: Die Rangfolge wurde nur noch von totem Code hinter einem return
// gelesen (Sortierung „Gesundheit", die es als Auswahl nicht mehr gibt). Sie
// bleibt als Dokumentation der Priorität stehen, die `gesundVon` abbildet.
// (Kein eslint-disable nötig: `void GESUND_RANG` unten markiert die Nutzung.
//  Die Regel @typescript-eslint/no-unused-vars ist in diesem Projekt gar nicht
//  eingerichtet — ein Stilllegen dafür ist selbst ein Fehler.)
const GESUND_RANG: Record<Gesund, number> = { ueberfaellig: 0, offen: 1, laeuft: 2 };
void GESUND_RANG;

/** Die EINE Ampel je Mandat — Priorität: überfällig → offen → läuft. E-567: Farbe nur als Punkt (rot · graphit · grün). */
function gesundVon(m: Mandat): { art: Gesund; label: string; punkt: string } {
  if (m.raten.ueberfaellig > 0) {
    const t = m.raten.ueberfaelligSeitTagen;
    return {
      art: "ueberfaellig",
      label: `überfällig${t != null && t > 0 ? ` seit ${t} ${t === 1 ? "Tag" : "Tagen"}` : ""}`,
      punkt: "rot",
    };
  }
  if (m.raten.offen > 0) return { art: "offen", label: "Rate offen", punkt: "blau" };
  return { art: "laeuft", label: "läuft", punkt: "gruen" };
}

function kontaktTage(iso: string | null | undefined): number | null {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
}
function dtag(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" });
}
const inBerlin = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
function terminText(beginn: string): string {
  const d = new Date(beginn);
  const uhr = d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
  const tag = inBerlin(d);
  if (tag === inBerlin(new Date())) return `Heute ${uhr}`;
  if (tag === inBerlin(new Date(Date.now() + 86_400_000))) return `Morgen ${uhr}`;
  return d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit" }) + ` ${uhr}`;
}
const anrufen = (nummer: string | null | undefined, personId: number, name: string) => anrufenWeg(nummer, personId, name);
// 24.08.2026 (Justin: „warum steht da 1 von 2 Raten bezahlt — der Kunde
// bezahlt ja 12 Monate?"): VORHER zählte die Anzeige die ANGELEGTEN
// Ratenzeilen. Die entstehen aber fortlaufend, immer nur die nächste fällige
// (server/lib/fiaon-abo-pflicht.ts) — bei einem Kunden im zweiten Monat gibt
// es also genau zwei Zeilen, und die Karte behauptete „von 2". GEMESSEN am
// 24.08.2026: 239 von 379 Bestellungen haben zwei Zeilen, keine einzige hat
// zwölf. NACHHER steht die LAUFZEIT des Vertrags im Nenner — dieselbe Zahl,
// mit der überall der Vertragswert gerechnet wird (Preis × 12).
const VERTRAGSRATEN = 12;
const euro0 = (c: number) => (c / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const NETZ_FEHLER = "Keine Verbindung zum Server – bitte noch einmal.";
const uhrzeit = (d: Date) => d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });

// 24.08.2026 (Justin): VORHER fünf Filter, darunter „> 14 Tage kein
// Kontakt" — NACHHER nur noch drei, und die müssen ALLE tun, was
// draufsteht. (Der Einzugs-Filter von damals wanderte als Hinweis auf die
// Kundenkarte; seit 19.09.2026 ist er ganz weg — E-194, FIAON zieht keine
// Raten mehr ein.)
// E-567: Die ersten vier stehen immer da, die übrigen hinter „Mehr Filter“ (ein Klick, beschriftet).
const FILTER: { key: string; label: string; mehr?: boolean }[] = [
  { key: "alle", label: "Alle" },
  { key: "ueberfaellig", label: "Überfällig" },
  { key: "termin_faellig", label: "Termin fällig" },
  // NEU 24.08.2026 (Justin): „es MUSS vermerkt werden, wenn alle Bedingungen
  // bei einem Kunden erfüllt sind, muss es der Mitarbeiter ja auch sehen!"
  // Ein eigener Filter, damit man die wenigen Bereiten nicht in 500 Karten
  // suchen muss.
  // E-IT-B (08.10.2026): Seit der Automatik (E-206) ist „bereit, noch ohne Einladung“ binnen Minuten leer —
  // übrig blieben Gekündigte. Jetzt die Fälle, in denen ein Mensch etwas tun kann, ohne Ausgeschlossene.
  { key: "karte", label: "Konto & Karte nachfassen" },
  // P17 (Team-Feedback 28.08.): Der Bestand nach Bearbeitungsstand — damit
  // aus der Liste direkt eine Anrufliste wird, ohne jeden Kunden zu öffnen.
  { key: "bezahlt_onb_offen", label: "Bezahlt · Startgespräch offen", mehr: true },
  { key: "bezahlt_onb_da", label: "Bezahlt · Startgespräch erledigt", mehr: true },
  { key: "nicht_bezahlt", label: "Nicht bezahlt", mehr: true },
  { key: "giro_beantragt", label: "Girokonto beantragt", mehr: true },
  { key: "giro_moeglich", label: "Girokonto möglich, nicht beantragt", mehr: true },
];
// „Gesundheit" ist als Sortierung entfallen (Justin) — sie sortierte nach
// einer Ampel, die es in dieser Form nicht mehr gibt.
const SORT: { key: string; label: string }[] = [
  { key: "mandat", label: "Neueste zuerst" },
  { key: "rate", label: "Höchste Rate" },
];
const filterAusAdresse = (): string => {
  try { const f = new URLSearchParams(window.location.search).get("filter"); return f && FILTER.some((x) => x.key === f) ? f : "alle"; } catch { return "alle"; }
};
type KartenFall = { zustand: string; marke: string; satz: string };

/** Ein Filter — dieselben Regeln wie bisher (jetzt an EINER Stelle, damit Kacheln und Liste gleich zählen). */
function passt(m: Mandat, filter: string, kartenBereit: Set<number>, kartenFall: Map<number, KartenFall>): boolean {
  const g = gesundVon(m);
  if (filter === "ueberfaellig" && g.art !== "ueberfaellig") return false;

  // „Termin fällig“ = es steht KEIN kommender Termin — einer gehört gebucht.
  // 24.08.2026: VORHER blendete „Termin fällig" alle Kunden aus, die einen
  // Termin HABEN — es zeigte also das Gegenteil seines Namens. NACHHER
  // heißt fällig, was fällig heißt: Ein gebuchter Termin, dessen Zeitpunkt
  // heute erreicht oder schon vorbei ist.
  // 24.08.2026, zweiter Anlauf: VORHER prüfte der Filter `terminAm` — das
  // Feld liefert aber NUR Termine in der Zukunft (t.beginn > NOW()), ein
  // fälliger Termin liegt per Definition dahinter. Der Filter konnte also
  // nie etwas finden. NACHHER liest er `terminFaelligAm` (erreicht oder
  // überschritten, noch nicht erledigt) UND lässt zusätzlich Termine gelten,
  // die heute noch anstehen — beides ist „heute dran".
  // E-567: „heute“ in Berliner Zeit (VORHER die Uhr des Geräts — im Ausland falsch).
  if (filter === "termin_faellig") {
    const faellig = m.kunde.terminFaelligAm ? new Date(m.kunde.terminFaelligAm).getTime() : null;
    const heuteNoch = !!m.kunde.terminAm && inBerlin(new Date(m.kunde.terminAm)) <= inBerlin(new Date());
    if (faellig == null && !heuteNoch) return false;
  }
  // E-IT-B Fertigstellung (08.10.2026, Befund 7): Der Filter zeigt dieselben Fälle, die die Schreibtisch-Kachel zählt
  // und auf die sie verlinkt — nur Arbeit (Mail kam nicht an · eingeladen, nicht geklickt). „Bereit“ und „wartet auf
  // Widerrufsfrist“ laufen von selbst; sie stehen weiter als Hinweis auf der Karte („bereit“ auch unter „Girokonto möglich“).
  if (filter === "karte" && !["nicht_angekommen", "nicht_geklickt"].includes(String(kartenFall.get(Number(m.kunde.personId))?.zustand ?? ""))) return false;
  // P17: Bearbeitungsstand-Filter — die Felder kommen vom Server.
  if (filter === "bezahlt_onb_offen" && !((m as any).bezahlt && !(m as any).onboardingErledigt)) return false;
  if (filter === "bezahlt_onb_da" && !((m as any).bezahlt && (m as any).onboardingErledigt)) return false;
  if (filter === "nicht_bezahlt" && (m as any).bezahlt) return false;
  if (filter === "giro_beantragt" && !(m.kunde as any).karte?.status) return false;
  // E-IT-B: „Girokonto möglich“ = in der Konto-&-Karte-Liste (ohne Ausgeschlossene), nicht in der Widerrufsfrist, keine Bank-Meldung.
  if (filter === "giro_moeglich" && !(kartenBereit.has(Number(m.kunde.personId)) && kartenFall.get(Number(m.kunde.personId))?.zustand !== "frist" && !(m.kunde as any).karte?.status)) return false;
  return true;
}
const sucheTrifft = (k: Kunde, q: string) => !q || `${k.name} ${k.email ?? ""} ${k.telefon ?? ""}`.toLowerCase().includes(q);

export default function AgentBestandPage() {
  return <AgentShell><ToastAnbieter ton="dunkel"><BestandInnen /></ToastAnbieter></AgentShell>;
}

function BestandInnen() {
  // E-567: im neuen Stil. VORHER dunkel(true) + titel("Portfolio") — NACHHER ein Name überall: „Bestand“.
  useNeueSeite("Bestand");
  const melden = useMeldung();

  const [mandate, setMandate] = useState<Mandat[]>([]);
  // P7 (01.09.2026): zugewiesene Kunden OHNE Mandat, mit denen schon
  // gearbeitet wurde — sichtbar, damit ein Rückruf immer zuordenbar ist.
  const [inArbeit, setInArbeit] = useState<any[]>([]);
  const [laedt, setLaedt] = useState(true);
  const [geladen, setGeladen] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [stand, setStand] = useState<Date | null>(null);
  const [satz, setSatz] = useState(0.25);
  // E-567: ?filter= (der Schreibtisch verlinkt „Konto & Karte nachfassen“ auf /agent/bestand?filter=karte).
  const [filter, setFilter] = useState(filterAusAdresse);
  const [mehrAuf, setMehrAuf] = useState(() => FILTER.some((f) => f.mehr && f.key === filterAusAdresse()));
  // 24.08.2026: VORHER stand der Anfangswert auf „gesundheit" — eine Option,
  // die es in SORT gar nicht mehr gibt. NACHHER steht dort der Wert, nach dem auch wirklich sortiert wird.
  const [sort, setSort] = useState("mandat");
  const [suche, setSuche] = useState("");
  const [ansicht, setAnsicht] = useState<"karten" | "strom">("karten");
  // E-567: zwei Listen in einem Platz — die Mandate und „In Betreuung, noch ohne Mandat“.
  const [reiter, setReiter] = useState<"mandate" | "betreuung">("mandate");
  const [zeigen, setZeigen] = useState(100);
  const [aktiv, setAktiv] = useState(0);
  const [offen, setOffen] = useState<number | null>(null);
  const [fremd, setFremd] = useState<Kunde | null>(null);
  // E-IT-E (08.10.2026): Warum die Akte nicht aufging — vom Server, mit Grund.
  const [fremdFehler, setFremdFehler] = useState<{ titel: string; text: string } | null>(null);
  const [fremdRunde, setFremdRunde] = useState(0);
  const [sendeAn, setSendeAn] = useState<number | null>(null);
  const [rueck, setRueck] = useState<string | null>(null);
  const handy = useMedia("(max-width: 700px)");
  const ruhig = useMedia("(prefers-reduced-motion: reduce)");
  const listeRef = useRef<HTMLDivElement | null>(null);

  const laden = useCallback(async (leise = false) => {
    if (!leise) setLaedt(true);
    // E-567: VORHER warf ein Netzfehler aus api() heraus — „Lade …“ stand für immer da.
    let r: any;
    try { r = await api("/agent/vertrieb/bestand"); } catch { r = { ok: false, json: { error: NETZ_FEHLER } }; }
    if (r.ok) { setMandate(r.json.mandate || []); setInArbeit(r.json.inArbeit || []); setFehler(null); setStand(new Date()); setGeladen(true); }
    else {
      const text = r.json?.error || "Der Bestand ließ sich gerade nicht laden.";
      setFehler(text);
      if (leise) melden(`Nicht aktualisiert – ${text}`, "fehler");
    }
    setLaedt(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Wer ist bereit für Konto & Karte? ────────────────────────────────────
  // Als MENGE geladen, nicht je Karte einzeln: Der Bestand zeigt bis zu 500
  // Kunden, und 500 Einzelabfragen wären eine halbe Sekunde Wartezeit für
  // einen Hinweis. Der Server rechnet alle drei Bedingungen in einer Abfrage.
  const [kartenBereit, setKartenBereit] = useState<Set<number>>(new Set());
  // E-IT-B (08.10.2026): je Mensch der Zustand (nicht angekommen · nicht geklickt · bereit · Widerrufsfrist) mit Satz.
  const [kartenFall, setKartenFall] = useState<Map<number, KartenFall>>(new Map());
  // E-567: lädt auch bei „Neu laden“ und nach einer Änderung in der Akte (VORHER nur einmal beim Betreten).
  const kartenLaden = useCallback(() => {
    api("/agent/karte/bereit/liste").then((r) => {
      if (!r.ok) return;
      const kunden = (r.json.kunden || []) as any[];
      setKartenBereit(new Set(kunden.map((k: any) => Number(k.personId))));
      setKartenFall(new Map(kunden.map((k: any) => [Number(k.personId), { zustand: String(k.zustand || "bereit"), marke: String(k.marke || ""), satz: String(k.satz || "") }])));
    }).catch(() => { /* der Hinweis fehlt dann eben — die Liste bleibt */ });
  }, []);
  const neuLaden = () => { void laden(true); kartenLaden(); };

  useEffect(() => {
    void laden();
    kartenLaden();
    api("/agent/provision-satz").then((r) => { if (r.ok && r.json?.satz) setSatz(Number(r.json.satz)); }).catch(() => {});
    const p = new URLSearchParams(window.location.search);
    const person = p.get("person");
    if (person && Number(person) > 0) setOffen(Number(person));
  }, [laden, kartenLaden]);
  // Ergebnisse aus dem Softphone o. Ä. füllen still nach — kein Neuladen.
  useEffect(() => {
    const h = () => void laden(true);
    window.addEventListener("fiaon-ergebnis", h);
    return () => window.removeEventListener("fiaon-ergebnis", h);
  }, [laden]);

  // ── Kopf-Zahlen ─────────────────────────────────────────────────────────
  const kopf = useMemo(() => {
    const rate = mandate.reduce((s, m) => s + (m.monatsrateCents ?? 0), 0);
    const bez = mandate.reduce((s, m) => s + m.raten.bezahlt, 0);
    const off = mandate.reduce((s, m) => s + m.raten.offen, 0);
    const ueb = mandate.reduce((s, m) => s + m.raten.ueberfaellig, 0);
    // ── 24.08.2026: NICHT JEDE ZAHL IN DIESER SUMME IST EINE MONATSRATE ────
    // Der Server (GET /agent/vertrieb/bestand) nimmt als `monatsrateCents` den
    // echten Ratenbetrag — und wenn zu einem Mandat noch KEINE Rate angelegt
    // ist, ersatzweise den offenen Bestellbetrag (amount_due), also den
    // Paketpreis. Die Zahl bleibt der beste bekannte Wert — aber der Satz darunter darf
    // nicht behaupten, es seien lauter Monatsraten.
    const ohneRate = mandate.filter((m) => (m.raten.bezahlt + m.raten.offen + m.raten.ueberfaellig) === 0).length;
    return {
      monatlichCents: Math.round(rate * satz),
      bez, off, ueb, ratenGesamt: bez + off + ueb, ohneRate,
    };
  }, [mandate, satz]);

  // ── Filter, Suche, Sortierung ───────────────────────────────────────────
  const q = suche.trim().toLowerCase();
  const sichtbar = useMemo(() => {
    const f = mandate.filter((m) => passt(m, filter, kartenBereit, kartenFall) && sucheTrifft(m.kunde, q));
    return [...f].sort((a, b) => {
      if (sort === "rate") return (b.monatsrateCents ?? 0) - (a.monatsrateCents ?? 0);
      if (sort === "mandat") return new Date(b.kunde.mandatSeit ?? 0).getTime() - new Date(a.kunde.mandatSeit ?? 0).getTime();
      // Ohne Wahl: das jüngste Mandat zuerst.
      return new Date(b.kunde.mandatSeit ?? 0).getTime() - new Date(a.kunde.mandatSeit ?? 0).getTime();
    });
    // `kartenBereit` gehört in die Abhängigkeiten: Die Menge kommt erst nach
    // dem ersten Aufbau vom Server. Ohne sie bliebe der Filter „Bereit für
    // Konto & Karte" beim ersten Klick leer, bis irgendetwas anderes die
    // Liste neu rechnet.
  }, [mandate, filter, q, sort, kartenBereit, kartenFall]);
  // E-567: Die Suche gilt auch für „In Betreuung“ (VORHER blieb diese Liste ungefiltert).
  const betreuung = useMemo(() => inArbeit.filter((e: any) => sucheTrifft(e.kunde, q)), [inArbeit, q]);
  // Die Zahlen der Kacheln — dieselben Regeln wie die Filter.
  const zaehle = (f: string) => mandate.filter((m) => passt(m, f, kartenBereit, kartenFall)).length;
  const nUeber = useMemo(() => zaehle("ueberfaellig"), [mandate, kartenBereit, kartenFall]); // eslint-disable-line react-hooks/exhaustive-deps
  const nTermin = useMemo(() => zaehle("termin_faellig"), [mandate, kartenBereit, kartenFall]); // eslint-disable-line react-hooks/exhaustive-deps
  const nKarte = useMemo(() => zaehle("karte"), [mandate, kartenBereit, kartenFall]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (aktiv > sichtbar.length - 1) setAktiv(Math.max(0, sichtbar.length - 1)); }, [sichtbar.length, aktiv]);
  useEffect(() => { setZeigen(100); }, [filter, q, reiter, sort]);

  // ── Akte (?person=) — DIESELBE Akte wie in der Pipeline, jetzt als Fläche rechts ─────────
  const oeffnen = (id: number | null) => {
    setOffen(id);
    setRueck(null);
    const u = new URL(window.location.href);
    if (id) u.searchParams.set("person", String(id)); else u.searchParams.delete("person");
    window.history.replaceState(null, "", u.toString());
  };
  const akteZu = () => { const id = offen; oeffnen(null); zurZeile(id); };
  const { akteRef, flaecheRef } = useAktePlatz(offen, akteZu);

  // ── AUS DEM TELEFON IN DIE AKTE (24.08.2026) ─────────────────────────────
  // Justin: „Je nachdem, was man klickt, kommt man in die Akte."
  // Das Softphone meldet nach dem Dokumentieren, welchen Menschen es weiter
  // bearbeitet sehen will. Bewusst über ein Ereignis und NICHT über einen
  // Seitenwechsel: Ein voller Wechsel würde die Twilio-Verbindung abbauen —
  // und damit auch den nächsten Anruf.
  useEffect(() => {
    const auf = (e: Event) => {
      const id = Number((e as CustomEvent).detail?.personId);
      if (Number.isFinite(id) && id > 0) oeffnen(id);
    };
    window.addEventListener("fiaon-akte-oeffnen", auf as EventListener);
    return () => window.removeEventListener("fiaon-akte-oeffnen", auf as EventListener);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!offen || laedt) { setFremd(null); return; }
    if (mandate.some((m) => m.kunde.personId === offen)) { setFremd(null); return; }
    let an = true;
    setFremdFehler(null);
    api(`/agent/crm/kunden/${offen}`).then((r) => {
      if (!an) return;
      setFremd(r.ok && r.json?.kunde ? r.json.kunde : null);
      setFremdFehler(r.ok && r.json?.kunde ? null : akteFehlerAus(r));
    }).catch(() => { if (an) setFremdFehler(akteFehlerAus({ status: 0 })); });
    return () => { an = false; };
  }, [offen, laedt, mandate, fremdRunde]);
  const geoeffnet = useMemo(
    () => mandate.find((m) => m.kunde.personId === offen)?.kunde || fremd || null,
    [mandate, offen, fremd],
  );
  const ersetzen = (k: Kunde) => {
    setMandate((l) => l.map((m) => (m.kunde.personId === k.personId ? { ...m, kunde: { ...m.kunde, ...k } } : m)));
    setFremd((f) => (f && f.personId === k.personId ? k : f));
  };

  // Die Zeilen, die gerade links stehen — für ‹ › und „die nächste nach dieser“.
  const ids: number[] = reiter === "mandate" ? sichtbar.map((m) => m.kunde.personId) : betreuung.map((e: any) => e.kunde.personId);
  const pos = offen != null ? ids.indexOf(offen) : -1;
  const waehle = (id: number) => { oeffnen(id); };
  // Nach „Kunde abgelehnt“ / Übergabe (onWeg): VORHER ging die Lade zu — NACHHER rückt die nächste Zeile nach.
  const nachWeg = (id: number) => {
    const i = ids.indexOf(id);
    const naechste = i >= 0 ? (ids[i + 1] ?? ids[i - 1] ?? null) : null;
    setMandate((l) => l.filter((m) => m.kunde.personId !== id));
    void laden(true);
    if (naechste != null) { oeffnen(naechste); setRueck("Erledigt. Der Nächste in deiner Liste steht schon da."); }
    else { oeffnen(null); zurZeile(null); }
  };
  // Esc-freie Pfeile: ↑/↓ in der Liste.
  const tasten = (e: KeyboardEvent<HTMLElement>) => zeilenTasten(e, (el) => { const id = Number(el.id.replace("r-akteplatz-z-", "")); if (id) oeffnen(id); });

  const anzahl = mandate.length;
  const bogen = Math.min(1, anzahl / MAX_MANDATE);
  const umfang = 2 * Math.PI * 22;
  const kopfSatz = !geladen ? (fehler ? "Der Bestand ließ sich gerade nicht laden." : "Lädt …")
    : anzahl === 0 ? "Noch kein Mandat – dein Bestand wächst mit jedem angenommenen Mandat."
    : `${anzahl} ${anzahl === 1 ? "Mandat" : "Mandate"} · bringt dir rund ${euro0(kopf.monatlichCents)} im Monat.`;
  const strom = reiter === "mandate" && ansicht === "strom" && sichtbar.length > 0;
  const fallKarte = offen != null ? kartenFall.get(Number(offen)) : undefined;
  const kartenStil = (key: string) => ({ "aria-pressed": filter === key && reiter === "mandate" });
  const filterSetzen = (key: string) => { setReiter("mandate"); setFilter(key); if (FILTER.find((f) => f.key === key)?.mehr) setMehrAuf(true); window.requestAnimationFrame(() => listeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })); };

  return (
    <div className="r-bestand">
      <Seite className="r-bestand-seite">
        <Seitenkopf auge="Privatkunden" titel="Dein Bestand" unter={kopfSatz}
          tun={<>
            <span className="r-bestand-stand" aria-live="polite">{laedt && geladen ? "Lädt …" : stand ? `Stand ${uhrzeit(stand)}` : ""}</span>
            <button type="button" className="on-leise-knopf" onClick={neuLaden} disabled={laedt} title="Neu laden – die Liste bleibt stehen">
              <RefreshCw size={14} strokeWidth={1.8} className={laedt && geladen ? "r-bestand-dreh an" : "r-bestand-dreh"} /> Neu laden
            </button>
            <Link href="/agent/pipeline" className="on-leise-knopf">Zur Pipeline →</Link>
          </>} />

        {/* ── Kacheln (C): je eine dünne Zahl. Die vier rechten setzen den Filter bzw. öffnen „In Betreuung“. ── */}
        <section className="on-kennzahlen be-kopf-zahlen r-bestand-zahlen" aria-label="Dein Bestand in Zahlen">
          <div className="on-kennzahl r-bestand-kachel" style={{ ["--i" as any]: 0 }}>
            <span>Mandate</span>
            <b className="r-bestand-ring-zahl">
              <svg viewBox="0 0 50 50" className="r-bestand-ring" aria-hidden="true">
                <circle cx="25" cy="25" r="22" fill="none" stroke="#e5e5ea" strokeWidth="3" />
                <circle cx="25" cy="25" r="22" fill="none" stroke="#1d1d1f" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={`${umfang * bogen} ${umfang}`} transform="rotate(-90 25 25)" />
              </svg>
              {geladen ? <Zahl n={anzahl} /> : "–"}<em> / {MAX_MANDATE}</em>
            </b>
            <small>Menschen mit Mandat, die du begleitest.</small>
          </div>
          <div className="on-kennzahl r-bestand-kachel r-bestand-geld" style={{ ["--i" as any]: 1 }}>
            <span>Im Monat für dich</span>
            <b>{geladen ? euro0(kopf.monatlichCents) : "–"}</b>
            <small>Summe der Monatsraten × {Math.round(satz * 100)} % Provision je bankbestätigter Rate{kopf.ohneRate > 0 ? ` · bei ${kopf.ohneRate} ${kopf.ohneRate === 1 ? "Mandat" : "Mandaten"} steht noch keine Rate — dort ist der Bestellbetrag gerechnet` : ""}</small>
          </div>
          <button type="button" className="on-kennzahl r-bestand-kachel" style={{ ["--i" as any]: 2 }} onClick={() => filterSetzen("ueberfaellig")} {...kartenStil("ueberfaellig")}
            aria-label={`Überfällig: ${nUeber} – Liste danach filtern`}>
            <span>Überfällig {nUeber > 0 && <i className="on-punkt-farbe rot" aria-hidden="true" />}</span>
            <b>{geladen ? <Zahl n={nUeber} /> : "–"}</b>
            <small>Mandate mit einer Rate, die über der Zeit ist.</small>
          </button>
          <button type="button" className="on-kennzahl r-bestand-kachel" style={{ ["--i" as any]: 3 }} onClick={() => filterSetzen("termin_faellig")} {...kartenStil("termin_faellig")}
            aria-label={`Termin fällig: ${nTermin} – Liste danach filtern`}>
            <span>Termin fällig</span>
            <b>{geladen ? <Zahl n={nTermin} /> : "–"}</b>
            <small>Heute dran oder schon vorbei.</small>
          </button>
          <button type="button" className="on-kennzahl r-bestand-kachel" style={{ ["--i" as any]: 4 }} onClick={() => filterSetzen("karte")} {...kartenStil("karte")}
            aria-label={`Konto & Karte nachfassen: ${nKarte} – Liste danach filtern`}>
            <span>Konto &amp; Karte {nKarte > 0 && <i className="on-punkt-farbe warn" aria-hidden="true" />}</span>
            <b>{geladen ? <Zahl n={nKarte} /> : "–"}</b>
            <small>Einladung nicht angekommen oder nicht geklickt.</small>
          </button>
          <button type="button" className="on-kennzahl r-bestand-kachel" style={{ ["--i" as any]: 5 }} onClick={() => { setReiter("betreuung"); window.requestAnimationFrame(() => listeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })); }}
            aria-pressed={reiter === "betreuung"} aria-label={`In Betreuung, ohne Mandat: ${inArbeit.length} – Liste öffnen`}>
            <span>In Betreuung</span>
            <b>{geladen ? <Zahl n={inArbeit.length} /> : "–"}</b>
            <small>Angenommen und dran – noch ohne Mandat.</small>
          </button>
        </section>

        {fehler && geladen && (
          <p className="on-hinweis r-bestand-hinweis" role="alert"><i className="on-punkt-farbe rot" aria-hidden="true" /><span>Nicht aktualisiert – {fehler} Du siehst den Stand von {stand ? uhrzeit(stand) : "vorhin"}.</span>
            <button type="button" className="on-text-knopf" onClick={neuLaden}>Nochmal laden</button></p>
        )}

        {!geladen && fehler ? (
          <section className="on-karte r-bestand-fehler" role="alert">
            <b>Der Bestand ließ sich gerade nicht laden.</b>
            <p className="on-fehlertext">{fehler}</p>
            <button type="button" className="on-knopf" onClick={() => void laden()}>Nochmal laden</button>
          </section>
        ) : !geladen ? (
          <div className="on-skelett r-bestand-skelett" aria-busy="true" aria-label="Lädt deinen Bestand" />
        ) : (
          <>
            {strom && (
              <section className="r-bestand-strom" aria-label="Kundenstrom">
                <div className="r-bestand-strom-kopf">
                  <button type="button" className="on-leise-knopf klein" onClick={() => setAnsicht("karten")}>‹ Zur Liste</button>
                  <small>Ansicht „Strom“: dieselben Mandate als Karten-Bahn. Klick auf die vordere Karte öffnet die Akte.</small>
                </div>
                <Strom liste={sichtbar.map((m) => m.kunde)} aktiv={aktiv} setAktiv={setAktiv} erledigt={new Set()}
                       onAkte={(id) => oeffnen(id)} flach={handy || ruhig} ruhig={ruhig} laedt={false} />
              </section>
            )}
            {/* In der Ansicht „Strom“ steht die Bahn oben über die ganze Breite — die Akte geht darunter auf. */}
            {(!strom || offen != null) && <div ref={listeRef} className="r-bestand-platz">
              <Flaeche offen={offen != null} flaecheRef={flaecheRef} akteRef={akteRef}
                liste={strom ? undefined : (
                  <div className="r-bestand-liste" onKeyDown={tasten}>
                    <label className="on-suchfeld r-akteplatz-suchfeld">
                      <Search size={16} strokeWidth={1.8} aria-hidden="true" />
                      <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Name, E-Mail, Nummer" aria-label="Im Bestand suchen" />
                      {suche && <button type="button" className="r-akteplatz-suche-weg" onClick={() => setSuche("")} aria-label="Suche leeren" title="Suche leeren"><X size={15} /></button>}
                    </label>
                    <div className="on-segment gross r-bestand-reiter" role="group" aria-label="Welche Liste">
                      <button type="button" aria-pressed={reiter === "mandate"} onClick={() => setReiter("mandate")}>Mandate ({sichtbar.length}{sichtbar.length !== anzahl ? ` von ${anzahl}` : ""})</button>
                      <button type="button" aria-pressed={reiter === "betreuung"} onClick={() => setReiter("betreuung")}>In Betreuung ({betreuung.length})</button>
                    </div>
                    {reiter === "mandate" ? (
                      <>
                        <div className="be-chips r-bestand-chips" role="group" aria-label="Filter">
                          {FILTER.filter((f) => !f.mehr || mehrAuf).map((f) => (
                            <button key={f.key} type="button" className="on-chip" aria-pressed={filter === f.key}
                                    onClick={() => setFilter(filter === f.key ? "alle" : f.key)}>{f.label}</button>
                          ))}
                          <button type="button" className="on-text-knopf r-bestand-mehr" aria-expanded={mehrAuf} onClick={() => setMehrAuf((v) => !v)}>
                            {mehrAuf ? "Weniger Filter" : "Mehr Filter ›"}
                          </button>
                        </div>
                        <div className="r-bestand-steuer">
                          <label className="on-feld"><span>Sortierung</span>
                            <select className="on-eingabe" value={sort} onChange={(e) => setSort(e.target.value)}>{SORT.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select>
                          </label>
                          <label className="on-feld"><span>Ansicht</span>
                            <select className="on-eingabe" value={ansicht} onChange={(e) => setAnsicht(e.target.value as "karten" | "strom")}>
                              <option value="karten">Liste</option><option value="strom">Strom</option>
                            </select>
                          </label>
                        </div>
                        {anzahl === 0 ? (
                          <div className="r-akteplatz-liste-leer r-bestand-leer">
                            <b>Dein Bestand entsteht mit deinem ersten Mandat.</b>
                            <p>Jedes angenommene Mandat zahlt 12 Raten — und {Math.round(satz * 100)} % jeder bankbestätigten Rate gehören dir. Hol dir das erste in der Pipeline.</p>
                            <Link href="/agent/pipeline" className="on-knopf">Zur Pipeline</Link>
                          </div>
                        ) : sichtbar.length === 0 ? (
                          <div className="r-akteplatz-liste-leer">
                            {q ? `Niemand passt zu „${suche.trim()}“${filter !== "alle" ? " in diesem Filter" : ""}.` : "Kein Mandat passt zu diesem Filter."}
                            <div><button type="button" className="on-leise-knopf" onClick={() => { setFilter("alle"); setSuche(""); }}>Filter zurücksetzen</button></div>
                          </div>
                        ) : (
                          <ul className="r-akteplatz-zeilen" aria-label="Deine Mandate">
                            {sichtbar.slice(0, zeigen).map((m, i) => {
                              const g = gesundVon(m);
                              const t = kontaktTage(m.kunde.letzterKontakt);
                              const stille = t != null && t > 14;
                              const kf = kartenFall.get(Number(m.kunde.personId));
                              return (
                                <Zeile key={m.kunde.personId} id={m.kunde.personId} i={i} an={offen === m.kunde.personId} punkt={g.punkt} extraKlasse="be-karte"
                                  onWaehlen={() => waehle(m.kunde.personId)}
                                  titel={<>{m.kunde.name}{kf && <em className="r-akteplatz-chip" title={kf.satz}>Konto &amp; Karte: {kf.marke}</em>}</>}
                                  unter={<>{m.monatsrateCents ? `${eur(m.monatsrateCents)} / Monat` : "Rate folgt mit der Aktivierung"} · {m.raten.bezahlt} von {VERTRAGSRATEN} Raten bezahlt</>}
                                  meta={<>
                                    {g.label}
                                    {m.kunde.mandatSeit ? ` · Mandat seit ${dtag(m.kunde.mandatSeit)}` : ""}
                                    {" · "}
                                    <span className={stille && !m.kunde.terminAm ? "r-bestand-still" : undefined}>
                                      {m.kunde.terminAm ? `Termin ${terminText(m.kunde.terminAm)}`
                                        : stille ? `lange kein Kontakt — ${t} Tage`
                                        : t != null ? `letzter Kontakt ${t === 0 ? "heute" : `vor ${t} ${t === 1 ? "Tag" : "Tagen"}`}`
                                        : "noch kein Kontakt"}
                                    </span>
                                  </>}
                                  tun={<>
                                    <Hoerer nummer={m.kunde.telefonWaehlbar} name={m.kunde.name} hinweis={m.kunde.telefonHinweis} onClick={() => anrufen(m.kunde.telefonWaehlbar, m.kunde.personId, m.kunde.name)} />
                                    <button type="button" className="r-akteplatz-klein-rund" onClick={() => setSendeAn(m.kunde.personId)} aria-label={`${m.kunde.name}: E-Mail senden`} title="E-Mail senden"><Send size={14} strokeWidth={1.8} /></button>
                                  </>} />
                              );
                            })}
                          </ul>
                        )}
                        {sichtbar.length > zeigen && (
                          <div className="r-akteplatz-mehr"><button type="button" className="on-leise-knopf" onClick={() => setZeigen((n) => n + 100)}>Weitere {Math.min(100, sichtbar.length - zeigen)} zeigen</button></div>
                        )}
                      </>
                    ) : (
                      <>
                        {/* ── „IN BETREUUNG — NOCH KEIN MANDAT" (P7, 01.09.2026) ─────────────
                            Angenommene Kunden verschwinden nach „Nicht erreicht" bewusst aus der
                            Arbeitsliste (Wiedervorlage) — aber sie dürfen nicht UNSICHTBAR sein.
                            Hier bleibt jeder auffindbar, auch die Ruhenden; die Akte öffnet über
                            denselben Weg wie bei den Mandaten. */}
                        <p className="r-bestand-satz">Angenommen und dran — „Nicht erreicht“ nimmt sie nur aus der Tagesliste, nicht aus deinem Bestand.</p>
                        {betreuung.length === 0 ? (
                          <div className="r-akteplatz-liste-leer">
                            {q ? `Niemand in Betreuung passt zu „${suche.trim()}“.` : "Gerade niemand in Betreuung ohne Mandat."}
                            {q && <div><button type="button" className="on-leise-knopf" onClick={() => setSuche("")}>Suche leeren</button></div>}
                          </div>
                        ) : (
                          <ul className="r-akteplatz-zeilen" aria-label="In Betreuung, noch ohne Mandat">
                            {betreuung.slice(0, zeigen).map((e: any, i: number) => {
                              const wv = e.wiedervorlage ? new Date(e.wiedervorlage) : null;
                              const le = e.letzterEintrag ? new Date(e.letzterEintrag) : null;
                              return (
                                <Zeile key={e.kunde.personId} id={e.kunde.personId} i={i} an={offen === e.kunde.personId} punkt="still" extraKlasse="be-karte"
                                  onWaehlen={() => waehle(e.kunde.personId)} titel={e.kunde.name}
                                  unter="in Betreuung"
                                  meta={<>
                                    {le ? `letzter Eintrag ${le.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}` : "noch kein Eintrag"}
                                    {wv ? ` · Wiedervorlage ${wv.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}` : ""}
                                  </>}
                                  tun={<Hoerer nummer={e.kunde.telefonWaehlbar} name={e.kunde.name} hinweis={e.kunde.telefonHinweis} onClick={() => anrufen(e.kunde.telefonWaehlbar, e.kunde.personId, e.kunde.name)} />} />
                              );
                            })}
                          </ul>
                        )}
                        {betreuung.length > zeigen && (
                          <div className="r-akteplatz-mehr"><button type="button" className="on-leise-knopf" onClick={() => setZeigen((n) => n + 100)}>Weitere {Math.min(100, betreuung.length - zeigen)} zeigen</button></div>
                        )}
                      </>
                    )}
                  </div>
                )}
                akte={offen == null ? (
                  <AkteLeer titel="Wähle links einen Menschen." text="Seine Akte geht hier auf – mit allem für das Gespräch: anrufen, Termin, Zahlung, Ergebnis."
                    knopf={ids.length > 0 ? <button type="button" className="on-knopf" onClick={() => oeffnen(ids[0])}>Mit dem Ersten in der Liste starten</button> : undefined}
                    punkte={["Mit ↑ und ↓ blätterst du durch die Liste.", "Der Hörer in der Zeile ruft direkt an, der Umschlag schickt eine E-Mail.",
                      "Der Punkt sagt, wie die Raten stehen: rot überfällig, dunkelgrau Rate offen, grün läuft."]} />
                ) : (
                  <div className="r-akteplatz-innen" key={offen}>
                    <AkteBand zurueck={strom ? "Zum Strom" : "Bestand"} onZu={akteZu}
                      auge={pos >= 0 ? `${reiter === "mandate" ? "Mandate" : "In Betreuung"} · ${pos + 1} von ${ids.length}` : "Akte"}
                      vorige={pos > 0 ? () => oeffnen(ids[pos - 1]) : null} naechste={pos >= 0 && pos < ids.length - 1 ? () => oeffnen(ids[pos + 1]) : null} />
                    {rueck && <p className="on-gut" role="status"><span>{rueck}</span></p>}
                    {/* 24.08.2026 (Justin): „Es MUSS vermerkt werden — wenn alle Bedingungen erfüllt sind, muss es der Mitarbeiter
                        ja auch sehen!" Der Hinweis steht über der Akte: Vor dem Link steht ein Anruf, in dem der Ablauf erklärt wird.
                        E-IT-B (08.10.2026): der Zustand aus der Liste „Konto & Karte nachfassen“ — mit Satz, was zu tun ist. */}
                    {fallKarte && (
                      <p className="on-hinweis r-akteplatz-vorspann"><i className="on-punkt-farbe warn" aria-hidden="true" /><span><b>Konto &amp; Karte: {fallKarte.marke}</b> · {fallKarte.satz}</span></p>
                    )}
                    {geoeffnet ? (
                      <AkteHuelle>
                        <Akte key={geoeffnet.personId} k={geoeffnet} alsSeite onZu={akteZu}
                              onWeg={() => nachWeg(geoeffnet.personId)}
                              onNeu={ersetzen}
                              onErledigt={() => {}}
                              onZaehler={() => { void laden(true); kartenLaden(); }} />
                      </AkteHuelle>
                    ) : (
                      <AkteFehlt laedt={laedt || !fremdFehler} titel={fremdFehler?.titel} text={fremdFehler?.text} onZu={akteZu}
                        nochmal={fremdFehler ? () => setFremdRunde((n) => n + 1) : undefined} />
                    )}
                  </div>
                )} />
            </div>}
          </>
        )}
      </Seite>

      {/* ── Senden: dieselbe Komponente wie in der Akte ── */}
      {sendeAn != null && <SendeSchnell personId={sendeAn} onZu={() => setSendeAn(null)} onGesendet={() => void laden(true)} />}

      {/* 24.08.2026 (Justin): Jeder Raum erklaert sich beim ersten
          Betreten selbst — danach jederzeit ueber den Knopf unten rechts. */}
      <Rundgang raum="bestand" titel={RUNDGAENGE.bestand.titel} schritte={RUNDGAENGE.bestand.schritte} />
    </div>
  );
}

/** Kleiner Media-Haken — wie in pipeline.tsx, bewusst lokal (drei Zeilen). */
function useMedia(q: string): boolean {
  const [m, setM] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => { const mq = window.matchMedia(q); const h = () => setM(mq.matches); mq.addEventListener("change", h); return () => mq.removeEventListener("change", h); }, [q]);
  return m;
}

/** Senden-Schnellzugriff einer Zeile — lazy geladen. E-567: helle Fassung (VORHER ton="dunkel"). */
function SendeSchnell({ personId, onZu, onGesendet }: { personId: number; onZu: () => void; onGesendet: () => void }) {
  const [Menue, setMenue] = useState<null | typeof import("@/components/SendeMenue").SendeMenue>(null);
  useEffect(() => {
    let an = true;
    import("@/components/SendeMenue").then((m) => { if (an) setMenue(() => m.SendeMenue); });
    return () => { an = false; };
  }, []);
  if (!Menue) return null;
  return <Menue personId={personId} offen onSchliessen={onZu} onGesendet={onGesendet} ton="hell" />;
}
