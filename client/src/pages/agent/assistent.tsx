// ═══════════════════════════════════════════════════════════════════════════
// /agent/assistent — der FIAON Copilot (30.08.2026)
//
// Justin: „Ein KI-Assistent für Mitarbeiter und Admin, der auf Zuruf echte
// Aufgaben im System ERLEDIGT — nicht nur beantwortet. WOW ist Pflicht."
//
// ── WAS DIESE SEITE IST ────────────────────────────────────────────────────
// Ein Command-Deck: EIN zentrales Eingabefeld, dazu eine 3D-Szene
// (AssistentSzene.tsx), die auf die Zustände des Assistenten reagiert.
// Antworten streamen live; Werkzeug-Aufrufe erscheinen als Aktionskarten.
// Alles mit Folgen (Mail, Termin, Bestellung, Sperre, Einmal-Passwort) wartet
// als Bestätigungskarte auf den KLICK DES MENSCHEN — mit echter Mail-Vorschau,
// wo es eine gibt.
//
// ── ZWEI TÜREN, EINE SEITE ─────────────────────────────────────────────────
// `alsAdmin` schaltet auf die Chef-Endpunkte um (Muster: space.tsx). Die
// Mitarbeiter-Fassung läuft in der AgentShell, die Chef-Fassung nackt in der
// ChefShell. Der Rundgang gehört nur zur Mitarbeiter-Fassung — der Chef hat
// keine Agent-Anmeldung, und der Rundgang-Endpunkt verlangt eine.
//
// ── DIE BÜHNE, NEU (02.09.2026) ────────────────────────────────────────────
// Justin: „viel hochwertiger, cleaner, cinematisch, Matrix, kein weißer Rand."
// Die Szene ist der Partikel-Humanoid (AssistentSzene.tsx, Prototyp von Justin
// freigegeben). Im Chefbüro steht das Deck weiter auf der dunklen Bühne.
//
// ── E-567 (09.12.2026): IM NEUEN OFFICE-STIL ───────────────────────────────
// Justin: „Mischung aus B und C … es soll nichts mehr Blaues geben – nur noch hochwertigstes Design … jeder Knopf,
// jedes Eingabefeld … 100 % … achte auch auf Scrollfehler … ALLES muss erklärbar sein … PERFEKTE und VIELE Animationen“.
// VORHER: nachtblaue Bühne über die ganze Fläche; Fehler oben unter dem Kopf, während man unten sendete; „ans Ende
//   scrollen“ wirkte nicht (die Seite wuchs mit); „Ausführen“ schrieb das Ergebnis immer in die LETZTE Antwort;
//   Abbrechen, Abheften, Umbenennen, Archivieren und Laden scheiterten still; Archivieren fragte mit dem Browser-Fenster.
// NACHHER (nur in der Office-Tür — das Chefbüro behält seine Bühne bis zu seinem eigenen Umbau):
//   C oben: dünner Titel (Name der Sitzung), ein Satz, „Neue Sitzung“. B darunter: eine Arbeitsfläche fester Höhe —
//   links die Sitzungen (einklappbar über das Zeichen mit den drei Strichen), in der Mitte das Gespräch (nur es rollt)
//   mit der Akte oben und dem Eingabefeld unten, rechts das Wesen in EINER Graphit-Kachel (Zustand in Worten), die
//   Kachel „Wartet auf dich“ und „Was der Copilot kann“. Handy: alles untereinander, Sitzungen als Blatt von unten.
//   Rückmeldungen stehen IMMER im Bild (useMeldung) UND an der Stelle der Arbeit (über dem Feld, an der Karte, an der
//   Zeile). Logik unverändert: derselbe Strom (fetch + getReader), dieselben Aufrufe (Pfad, Methode, Körper).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AgentShell } from "./shared";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import AssistentSzene, { type SzenenZustand } from "@/components/agent/AssistentSzene";
import { useNeueSeite, useMeldung, Seitenkopf, Dialog, Zahl, istHandy, ohneBewegung } from "./office-neu/bausteine";
import {
  VORSCHLAEGE, ZUSTAND_TEXT, NeueKarte, Antworttext, WesenKachel, gruss, wann, klar, akteTeile, istAbgelaufen,
  WERKZEUG_EINFACH, MIT_VORSCHAU,
  ZeichenSenden, ZeichenPlus, ZeichenStift, ZeichenArchiv, ZeichenKreuz, ZeichenNadel, ZeichenLeiste, ZeichenSchild,
  ZeichenBlitz, ZeichenCopilot, ZeichenSuche, ZeichenRunter, ZeichenNeuLaden,
  type Sitzung, type Karte, type Nachricht, type WerkzeugInfo, type Treffer,
} from "./assistent-teile";
import "@/styles/office-assistent.css";
import "@/styles/office-raum-copilot.css";

let schluesselZaehler = 0;
const neuerSchluessel = () => `n${Date.now()}_${schluesselZaehler += 1}`;

/** E-567: Wo ein Fehler hingehört — er steht dort, wo man geklickt hat (die alte Ansicht zeigt alle oben im Band). */
type FehlerOrt = "senden" | "sitzung" | "akte" | "zugang";
const NETZ = "Keine Verbindung zum Server – bitte noch einmal.";
/** Ein Fenster (Dialog) gehört an den Körper der Seite — sonst hängt es an einer Glasfläche (backdrop-filter) fest. */
const amKoerper = (inhalt: ReactNode) => (typeof document === "undefined" ? null : createPortal(inhalt, document.body));

export default function AgentAssistentPage({ alsAdmin = false }: { alsAdmin?: boolean } = {}) {
  // E-567: Die Logik steht in CopilotInnen — INNERHALB der AgentShell, damit Meldungen und der neue Rahmen greifen.
  // Im Chefbüro gibt es keine AgentShell: dort liefern useOffice/useMeldung ihre stillen Vorgaben.
  if (alsAdmin) return <CopilotInnen alsAdmin />;
  return (
    <AgentShell>
      <CopilotInnen alsAdmin={false} />
    </AgentShell>
  );
}

function CopilotInnen({ alsAdmin }: { alsAdmin: boolean }) {
  const basis = alsAdmin ? "/api/fiaon/chef/assistent" : "/api/fiaon/agent/assistent";
  // Neuer Rahmen: der Raum steht ohne dunkle Fläche (im Chefbüro ohne Wirkung).
  useNeueSeite("Copilot");
  const meldenRoh = useMeldung();
  // E-567 Runde 1: Dieselbe Meldung kurz hintereinander (z. B. zweimal „Ausführen“ mit demselben Serverfehler) steht nur
  // EINMAL oben — sonst stapeln sich drei gleiche Meldungen über dem Akte-Feld.
  const letzteMeldung = useRef<{ text: string; zeit: number } | null>(null);
  const melden = (text: string, art?: "gut" | "fehler") => {
    const t = Date.now();
    const l = letzteMeldung.current;
    if (l && l.text === text && t - l.zeit < 3500) return;
    letzteMeldung.current = { text, zeit: t };
    meldenRoh(text, art);
  };

  // ── Alle Haken stehen HIER OBEN, vor jedem return (AGENTS.md-Wand). ──────
  const [sitzungen, setSitzungen] = useState<Sitzung[]>([]);
  const [aktiv, setAktiv] = useState<number | null>(null);
  const [nachrichten, setNachrichten] = useState<Nachricht[]>([]);
  const [eingabe, setEingabe] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [zustand, setZustand] = useState<SzenenZustand>("idle");
  const [fehler, setFehler] = useState<string | null>(null);
  const [name, setName] = useState<string>("");
  const [werkzeuge, setWerkzeuge] = useState<WerkzeugInfo[]>([]);
  const [hatAgentZugang, setHatAgentZugang] = useState(true);
  const [kontext, setKontext] = useState<{ personId: number; zeile: string } | null>(null);
  const [suchtext, setSuchtext] = useState("");
  const [treffer, setTreffer] = useState<Treffer[] | null>(null);
  // Rechner: Leiste offen, bis man sie einklappt. Handy: Schublade, zu bis man sie öffnet. (alte Ansicht)
  const [leisteOffen, setLeisteOffen] = useState<boolean>(() => typeof window !== "undefined" && window.innerWidth > 760);
  const [umbenennen, setUmbenennen] = useState<{ id: number; wert: string } | null>(null);
  const [beschaeftigt, setBeschaeftigt] = useState<string | null>(null);
  const stromRef = useRef<HTMLDivElement | null>(null);
  const eingabeRef = useRef<HTMLTextAreaElement | null>(null);
  const ruheTimer = useRef<number | null>(null);
  const suchTimer = useRef<number | null>(null);

  // ── E-567: Rückmeldungen an der Stelle der Arbeit, Ansicht, Scrollen ─────
  const [fehlerOrt, setFehlerOrt] = useState<FehlerOrt | null>(null);
  const [zeileFehler, setZeileFehler] = useState<{ id: number; text: string } | null>(null);
  const [listeFehler, setListeFehler] = useState<string | null>(null);
  const [werkzeugFehler, setWerkzeugFehler] = useState<string | null>(null);
  const [sucht, setSucht] = useState(false);
  const [suchFehler, setSuchFehler] = useState<string | null>(null);
  const [suchHinweis, setSuchHinweis] = useState<string | null>(null);
  const [trefferZu, setTrefferZu] = useState(false);
  const [trefferWahl, setTrefferWahl] = useState(-1);
  const [beschaeftigtArt, setBeschaeftigtArt] = useState<"bestaetigen" | "verwerfen" | null>(null);
  const [kartenHinweis, setKartenHinweis] = useState<Record<string, { text: string; art: "gut" | "fehler" }>>({});
  const [hervor, setHervor] = useState<string | null>(null);
  const [archivFrage, setArchivFrage] = useState<{ id: number; titel: string; ausBlatt: boolean } | null>(null);
  const [archivFehler, setArchivFehler] = useState<string | null>(null);
  const [archiviert, setArchiviert] = useState(false);
  const [fokusNach, setFokusNach] = useState<number | null>(null);
  const [blattOffen, setBlattOffen] = useState(false);
  const [mehrVorschlaege, setMehrVorschlaege] = useState(false);
  const [neuesUnten, setNeuesUnten] = useState(false);
  const [jetzt, setJetzt] = useState(() => Date.now());
  // Handy: Bestätigung IM Blatt „Sitzungen“ — die Meldung des Rahmens liegt hinter seinem Schleier.
  const [blattMeldung, setBlattMeldung] = useState<string | null>(null);
  // Bei mehreren wartenden Karten führt „Zur Karte“ reihum zu jeder.
  const [kartenNr, setKartenNr] = useState(0);
  // Ein gescheiterter Auftrag steht wieder im Feld — wechselt man dann die Sitzung, sagt ein Satz, woher der Text kommt.
  const rueckgeholt = useRef("");
  const [entwurfFremd, setEntwurfFremd] = useState("");
  // Solange eine andere Sitzung lädt, bleiben Titel und Verlauf bei der bisherigen.
  const vorherAktiv = useRef<number | null>(null);
  // Zählt jeden Wechsel der Sitzung (Öffnen, Neu) — der Verlauf blendet dann neu ein, nicht aber mitten im Strom.
  const [fadenNr, setFadenNr] = useState(0);
  // Sitzungen links (Rechner, neue Ansicht): offen oder schmal — die Wahl bleibt gemerkt.
  // E-567 Runde 1: Ohne gemerkte Wahl entscheidet die Breite des RAUMS (unten beim Messen), nicht die des Fensters —
  // vorher war die Liste auf 1280er-Laptops zuerst eingeklappt.
  const listeGemerkt = useRef<boolean>(false);
  const [listeOffen, setListeOffen] = useState<boolean>(() => {
    try {
      const m = localStorage.getItem("fiaon_copilot_sitzungen");
      if (m === "auf" || m === "zu") { listeGemerkt.current = true; return m === "auf"; }
    } catch { /* egal */ }
    return typeof window !== "undefined" && window.innerWidth >= 1180;
  });
  const listeAutoErledigt = useRef(false);
  // E-567 Runde 1: Was noch fehlte — Uhr des Servers, halb gescheiterte Aufträge, Laden einer Sitzung, Fokus-Ziele.
  const uhrVersatz = useRef(0); // Rechner-Uhr minus Server-Uhr (ms), aus dem Date-Kopf jeder Antwort
  const [teilAuftrag, setTeilAuftrag] = useState<string | null>(null);
  const [ladeId, setLadeId] = useState<number | null>(null);
  const [feldNachArchiv, setFeldNachArchiv] = useState(false);
  const nurKarteRef = useRef(false);
  const benennenFertig = useRef<object | null>(null);
  const archivKnopfRef = useRef<HTMLButtonElement | null>(null);
  // Handy-Ansicht nach der Breite des Raums (nicht des Fensters): ein schmaler Raum bekommt die Ansicht untereinander.
  const [handy, setHandy] = useState<boolean>(() => istHandy());
  const wurzelRef = useRef<HTMLDivElement | null>(null);
  const eingabeBereichRef = useRef<HTMLDivElement | null>(null);
  const sucheRef = useRef<HTMLDivElement | null>(null);
  const anheftenRef = useRef<HTMLInputElement | null>(null);
  const amEndeRef = useRef(true);
  const letzteLage = useRef(0);
  const zumEndeRef = useRef(false);
  const handyRef = useRef(handy);
  handyRef.current = handy;
  const suchNr = useRef(0);
  const vorherLaeuft = useRef(false);
  const fadenRef = useRef<HTMLDivElement | null>(null);

  // E-567 Runde 1: Wie weit geht die Uhr dieses Rechners gegenüber dem Server falsch? (Date-Kopf der Antwort, auf die
  // Sekunde genau.) Damit gilt die 15-Minuten-Frist der Karten nach der Uhr des Servers, nicht nach einer falsch gestellten.
  // Nur eine echte Abweichung zählt (über 5 Sekunden) — der Date-Kopf ist auf die Sekunde gerundet und die Antwort
  // braucht ein paar Millisekunden; so steht eine frische Karte weiter bei „Gilt noch 15 Minuten“.
  const versatzMerken = (r: Response | null) => {
    const d = r?.headers?.get("date");
    const t = d ? Date.parse(d) : NaN;
    if (!Number.isFinite(t)) return;
    const v = Date.now() - t;
    uhrVersatz.current = Math.abs(v) > 5000 ? v : 0;
  };

  const anfrage = async (pfad: string, init?: RequestInit): Promise<{ ok: boolean; status: number; json: any }> => {
    const r = await fetch(`${basis}${pfad}`, {
      credentials: "include",
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      ...init,
    }).catch(() => null);
    if (!r) return { ok: false, status: 0, json: null };
    versatzMerken(r);
    const j = await r.json().catch(() => null);
    return { ok: r.ok && j?.ok !== false, status: r.status, json: j };
  };

  const sitzungenLaden = async () => {
    const r = await anfrage("/sitzungen");
    if (r.ok) { setSitzungen(r.json.sitzungen || []); setListeFehler(null); }
    // E-567: vorher still („Noch keine Sitzungen.“ sah aus wie ein leeres Konto).
    else setListeFehler(r.status === 0 ? NETZ : "Die Sitzungen ließen sich nicht laden.");
  };

  // Werkzeugliste, Name und Zugang — beim Öffnen und auf „Nochmal laden“ (E-567: vorher nur beim Öffnen, Fehler still).
  const werkzeugeLaden = () => anfrage("/werkzeuge").then((r) => {
    if (r.ok) {
      setWerkzeuge(r.json.werkzeuge || []);
      setHatAgentZugang(r.json.hatAgentZugang !== false);
      setName(String(r.json.name || ""));
      setWerkzeugFehler(null);
    } else if (r.status === 401 || r.status === 403) {
      setFehler("Keine Berechtigung für den Copilot — bitte neu anmelden.");
      setFehlerOrt("zugang");
    } else {
      setWerkzeugFehler(r.status === 0 ? NETZ : "Die Liste ließ sich nicht laden.");
    }
  });

  useEffect(() => {
    sitzungenLaden();
    werkzeugeLaden();
    return () => {
      if (ruheTimer.current) window.clearTimeout(ruheTimer.current);
      if (suchTimer.current) window.clearTimeout(suchTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [basis]);

  // ── Scrollen: wer liest, liest unten ─────────────────────────────────────
  // E-567: VORHER wirkte das nicht (die Seite wuchs mit, der Strom rollte nie selbst). NACHHER rollt am Rechner nur die
  // Gesprächsspalte, am Handy die Seite bis zum Eingabefeld — und nur, wenn man unten war (wer hochgerollt hat, um zu
  // lesen, wird nicht weggerissen; dann erscheint „Neueste Antwort“). Nach dem eigenen Senden und beim Öffnen einer
  // Sitzung geht es immer ans Ende.
  // „Weg vom Ende“ zählt nur, wenn wirklich nach OBEN gerollt wurde — das eigene Rollen ans Ende (das erst ankommt,
  // wenn schon weiterer Text da ist) darf das nicht auslösen.
  const pruefeEnde = () => {
    let nahe = false;
    let lage = 0;
    if (handyRef.current) {
      const b = eingabeBereichRef.current;
      if (!b) return;
      nahe = b.getBoundingClientRect().top < window.innerHeight + 40;
      lage = document.getElementById("root")?.scrollTop ?? window.scrollY;
    } else {
      const el = stromRef.current;
      if (!el) return;
      nahe = el.scrollHeight - el.scrollTop - el.clientHeight < 72;
      lage = el.scrollTop;
    }
    if (nahe) amEndeRef.current = true;
    else if (lage < letzteLage.current - 2) amEndeRef.current = false;
    letzteLage.current = lage;
    if (amEndeRef.current) setNeuesUnten(false);
  };
  const zumEnde = (sanft = false) => {
    const verhalten: ScrollBehavior = sanft && !ohneBewegung() ? "smooth" : "auto";
    if (handyRef.current) {
      eingabeBereichRef.current?.scrollIntoView({ block: "end", behavior: verhalten });
      letzteLage.current = document.getElementById("root")?.scrollTop ?? window.scrollY;
    } else {
      const el = stromRef.current;
      if (el) { el.scrollTo({ top: el.scrollHeight, behavior: verhalten }); letzteLage.current = el.scrollTop; }
    }
    amEndeRef.current = true;
    setNeuesUnten(false);
  };
  useEffect(() => {
    if (alsAdmin) return;
    const f = () => pruefeEnde();
    window.addEventListener("scroll", f, true);
    return () => window.removeEventListener("scroll", f, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alsAdmin]);

  // Immer ans Ende des Stroms — wer liest, liest unten.
  useEffect(() => {
    const el = stromRef.current;
    if (alsAdmin) { if (el) el.scrollTop = el.scrollHeight; return; }
    // E-567 Runde 1: „Ausführen“/„Abbrechen“ ändert nur EINE Karte — das ist nichts Neues unten. Kein Sprung ans Ende,
    // keine Pille „Neueste Antwort“; die Karte selbst bleibt im Bild (karteFokus).
    if (nurKarteRef.current) { nurKarteRef.current = false; return; }
    // Leer (neue Sitzung): oben beginnen — die Begrüßung steht oben, nicht ans Ende springen (am Handy nie die Seite rollen).
    if (!nachrichten.length) { zumEndeRef.current = false; amEndeRef.current = true; setNeuesUnten(false); if (el && !handyRef.current) el.scrollTop = 0; return; }
    if (zumEndeRef.current || amEndeRef.current) zumEnde(false);
    else if (nachrichten.length) setNeuesUnten(true);
    zumEndeRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nachrichten, laeuft]);

  // Was NACH der letzten Nachricht wächst (Mail-Vorschau lädt, Zeilen brechen um): wer unten war, bleibt unten.
  useEffect(() => {
    const f = fadenRef.current;
    if (alsAdmin || !f || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => { if (amEndeRef.current) zumEnde(false); });
    ro.observe(f);
    // Auch die Spalte selbst: Wächst das Eingabefeld, wird sie kürzer — die Knöpfe der letzten Karte rutschten sonst darunter.
    if (stromRef.current) ro.observe(stromRef.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alsAdmin, fadenNr, nachrichten.length === 0]);

  // Nach jeder Antwort zurück ins Feld (Rechner) — nur, wenn man nicht gerade woanders ist.
  useEffect(() => {
    if (!alsAdmin && vorherLaeuft.current && !laeuft && !handyRef.current) {
      const a = document.activeElement;
      if (!a || a === document.body || a === eingabeRef.current) eingabeRef.current?.focus({ preventScroll: true });
    }
    vorherLaeuft.current = laeuft;
  }, [laeuft, alsAdmin]);

  // Kundensuche fürs Anheften — mit kurzer Atempause statt je Tastendruck.
  useEffect(() => {
    if (suchTimer.current) window.clearTimeout(suchTimer.current);
    const q = suchtext.trim();
    if (q.length < 2) { setTreffer(null); setSucht(false); setSuchFehler(null); setSuchHinweis(null); return; }
    suchTimer.current = window.setTimeout(async () => {
      const nr = ++suchNr.current;
      setSucht(true);
      const r = await anfrage(`/kunden-suche?q=${encodeURIComponent(q)}`);
      if (nr !== suchNr.current) return; // eine spätere Suche hat übernommen
      setTreffer(r.ok ? (r.json.kunden || []) : []);
      // E-567: Ein Fehler sieht nicht mehr aus wie „Keine Treffer.“
      setSuchFehler(r.ok ? null : r.status === 0 ? NETZ : "Die Suche hat nicht geklappt. Bitte noch einmal.");
      setSuchHinweis(r.ok && r.json?.hinweis ? String(r.json.hinweis) : null);
      setSucht(false);
    }, 280);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suchtext]);

  const zustandSetzen = (wert: SzenenZustand) => {
    setZustand(wert);
    if (ruheTimer.current) window.clearTimeout(ruheTimer.current);
    if (wert === "fertig" || wert === "fehler") {
      ruheTimer.current = window.setTimeout(() => setZustand("idle"), 2400);
    }
  };

  // E-567: Die Karte wird dort aktualisiert, wo sie STEHT — auch wenn danach noch etwas gefragt wurde. VORHER landete
  // das Ergebnis immer in der letzten Antwort (die geklickte Karte blieb „wartet auf dich“, unten stand eine zweite).
  // Neue Karten gehören weiter an die letzte Antwort.
  const karteAktualisieren = (karte: Karte) => {
    setNachrichten((alt) => {
      for (let j = alt.length - 1; j >= 0; j -= 1) {
        const i = alt[j].karten.findIndex((k) => k.id === karte.id);
        if (i < 0) continue;
        const neu = alt.slice();
        const karten = alt[j].karten.slice();
        // Ein leerer Titel im Nachtrag (bestaetigen/verwerfen) darf den echten
        // Titel nicht überschreiben — sonst steht auf der Karte nur „Aktion".
        karten[i] = { ...karten[i], ...karte, titel: karte.titel || karten[i].titel };
        neu[j] = { ...alt[j], karten };
        return neu;
      }
      const neu = alt.slice();
      const letzte = neu[neu.length - 1];
      if (!letzte || letzte.rolle !== "assistent") return alt;
      neu[neu.length - 1] = { ...letzte, karten: [...letzte.karten, karte] };
      return neu;
    });
  };

  const entwurfPruefen = () => { if (eingabe.trim() && eingabe.trim() === rueckgeholt.current) setEntwurfFremd(eingabe); };

  // `ausBlatt` (nur die neue Ansicht, Handy): Die Zeile stand im Blatt „Sitzungen“ — scheitert das Laden, geht das Blatt
  // wieder auf, damit der Grund direkt an der Zeile steht (nicht nur oben als Meldung).
  const sitzungOeffnen = async (id: number, ausBlatt = false) => {
    const vorher = aktiv;
    vorherAktiv.current = vorher;
    setAktiv(id);
    setLeisteOffen(false);
    setFehler(null);
    setFehlerOrt(null);
    setZeileFehler(null);
    setTeilAuftrag(null);
    nurKarteRef.current = false;
    setLadeId(id);
    const r = await anfrage(`/sitzungen/${id}`);
    setLadeId((x) => (x === id ? null : x));
    if (!r.ok) {
      // E-567: Die bisherige Sitzung bleibt die aktive — sonst ginge der nächste Auftrag in eine, die man nicht sieht.
      setAktiv(vorher);
      setFehler(r.json?.error || "Die Sitzung ließ sich nicht laden.");
      setFehlerOrt("sitzung");
      const text = klar(r.json?.error) || (r.status === 0 ? NETZ : "Die Sitzung ließ sich nicht laden.");
      setZeileFehler({ id, text });
      melden(text, "fehler");
      if (ausBlatt) setBlattOffen(true);
      return;
    }
    const kartenLesen = (n: any): Karte[] => {
      if (Array.isArray(n.karten)) return n.karten;
      try { return (n.karten ? JSON.parse(String(n.karten)) : []) || []; } catch { return []; }
    };
    const offeneListe: any[] = Array.isArray(r.json.offeneVorbereitungen) ? r.json.offeneVorbereitungen : [];
    const offene = new Set<string>(offeneListe.map((v: any) => String(v.id)));
    const offenInfo = new Map<string, any>(offeneListe.map((v: any) => [String(v.id), v]));
    // E-567: Nach „Ausführen“ schreibt der Server das Ergebnis als eigene Karte (gleiche Kennung) ans Ende — die
    // Bestätigung darüber ist dann ausgeführt, nicht „abgelaufen“. Offene Karten behalten Warnung, Frist und Vorschau.
    const ausgefuehrt = new Set<string>();
    for (const n of (r.json.nachrichten || [])) for (const k of kartenLesen(n)) if (k.typ === "werkzeug" && k.status === "erledigt") ausgefuehrt.add(String(k.id));
    const geladen: Nachricht[] = (r.json.nachrichten || [])
      .map((n: any) => {
        const karten: Karte[] = kartenLesen(n);
        return {
          schluessel: `db${n.id}`,
          rolle: n.rolle === "nutzer" ? "nutzer" as const : "assistent" as const,
          inhalt: String(n.inhalt || ""),
          karten: karten.map((k) => {
            if (k.typ !== "bestaetigung" || k.status !== "offen") return k;
            const info = offenInfo.get(String(k.id));
            if (offene.has(String(k.id))) {
              // E-567 Runde 1: Eine Vorschau gibt es nur bei Mail-Werkzeugen — sonst kein unnötiger Abruf (und kein
              // kurz aufblitzender Platzhalter). Unbekanntes Werkzeug: lieber nachsehen.
              const wz = String(info?.werkzeug || k.werkzeug || "");
              const vorschau = !wz || MIT_VORSCHAU.has(wz) || !(wz in WERKZEUG_EINFACH);
              return { ...k, warnung: k.warnung ?? info?.warnung ?? null, gueltigBis: info?.gueltig_bis ? String(info.gueltig_bis) : (k.gueltigBis ?? null), hatVorschau: vorschau };
            }
            return { ...k, status: ausgefuehrt.has(String(k.id)) ? "ausgefuehrt" : "abgelaufen" };
          }),
        };
      })
      .filter((n: Nachricht) => n.inhalt || n.karten.length);
    zumEndeRef.current = true;
    setFadenNr((x) => x + 1);
    entwurfPruefen();
    setNachrichten(geladen);
    const s = r.json.sitzung;
    if (s?.person_id) {
      setKontext((alt) => (alt && alt.personId === Number(s.person_id) ? alt : { personId: Number(s.person_id), zeile: `Akte ${s.person_id} angeheftet` }));
    } else {
      setKontext(null);
    }
  };

  const neueSitzung = () => {
    if (nachrichten.length) entwurfPruefen();
    setFadenNr((x) => x + 1);
    setAktiv(null);
    setNachrichten([]);
    setKontext(null);
    setFehler(null);
    setFehlerOrt(null);
    setZeileFehler(null);
    setTeilAuftrag(null);
    nurKarteRef.current = false;
    setLeisteOffen(false);
    // E-567 Runde 1: Am Handy beginnt die neue Sitzung oben (Titel, Akte, Feld) — vorher blieb die Seite unten stehen.
    if (!alsAdmin && handyRef.current) {
      document.getElementById("root")?.scrollTo({ top: 0, behavior: ohneBewegung() ? "auto" : "smooth" });
      return;
    }
    eingabeRef.current?.focus();
  };

  // ── Das Herz: den Auftrag senden und den Strom lesen ─────────────────────
  const senden = async (text?: string) => {
    const auftrag = (text ?? eingabe).trim();
    if (!auftrag || laeuft) return;
    setEingabe("");
    rueckgeholt.current = "";
    setFehler(null);
    setFehlerOrt(null);
    setZeileFehler(null);
    setTeilAuftrag(null);
    nurKarteRef.current = false;
    setLaeuft(true);
    zustandSetzen("denkt");
    const meinSchluessel = neuerSchluessel();
    zumEndeRef.current = true;
    setNachrichten((alt) => [
      ...alt,
      { schluessel: meinSchluessel, rolle: "nutzer", inhalt: auftrag, karten: [] },
      { schluessel: neuerSchluessel(), rolle: "assistent", inhalt: "", karten: [] },
    ]);
    const gescheitert = { text: "" }; // E-567: Der Auftrag geht bei einem Fehler nicht verloren (siehe unten).
    // E-567 Runde 1: Was vom Auftrag schon passiert ist, bevor der Strom abbrach — nur für die Rückmeldung danach.
    // Ein Werkzeug zählt als „schon passiert“, solange es läuft oder erledigt ist (fehlgeschlagen = nichts passiert).
    const teil = { werkzeuge: new Map<string, string>(), vorbereitet: false, text: false };

    try {
      const r = await fetch(`${basis}/chat`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sitzungId: aktiv, text: auftrag }),
      });
      versatzMerken(r);
      if (!r.ok || !r.body) {
        const j = await r.json().catch(() => null);
        throw new Error(j?.error || `Der Copilot ist nicht erreichbar (HTTP ${r.status}).`);
      }
      const leser = r.body.getReader();
      const dekodierer = new TextDecoder();
      let puffer = "";

      const ereignis = (roh: string) => {
        const zeile = roh.trim();
        if (!zeile.startsWith("data:")) return;
        let e: any = null;
        try { e = JSON.parse(zeile.slice(5).trim()); } catch { return; }
        if (!e || typeof e !== "object") return;
        if (e.art === "sitzung") {
          setAktiv(Number(e.sitzungId));
        } else if (e.art === "text" && typeof e.delta === "string") {
          if (e.delta.trim()) teil.text = true;
          setNachrichten((alt) => {
            const neu = alt.slice();
            const letzte = neu[neu.length - 1];
            if (!letzte || letzte.rolle !== "assistent") return alt;
            neu[neu.length - 1] = { ...letzte, inhalt: letzte.inhalt + e.delta };
            return neu;
          });
        } else if (e.art === "zustand") {
          zustandSetzen(String(e.wert) as SzenenZustand);
        } else if (e.art === "werkzeug") {
          teil.werkzeuge.set(String(e.id), String(e.status || "laeuft"));
          karteAktualisieren({
            typ: "werkzeug", id: String(e.id), titel: String(e.titel || e.name || "Werkzeug"),
            status: String(e.status || "laeuft"), fehler: e.fehler || null, ergebnis: e.ergebnis,
          });
        } else if (e.art === "bestaetigung") {
          teil.vorbereitet = true;
          karteAktualisieren({
            typ: "bestaetigung", id: String(e.id), titel: String(e.titel || "Aktion"),
            status: "offen", zusammenfassung: String(e.zusammenfassung || ""),
            warnung: e.warnung || null, hatVorschau: !!e.hatVorschau,
            gueltigBis: e.gueltigBis ? String(e.gueltigBis) : null,
          });
        } else if (e.art === "fehler") {
          setFehler(String(e.text || "Unbekannter Fehler"));
          setFehlerOrt("senden");
          gescheitert.text = String(e.text || "Unbekannter Fehler");
          zustandSetzen("fehler");
        }
      };

      let fertig = false;
      while (!fertig) {
        const { done, value } = await leser.read();
        if (done) break;
        puffer += dekodierer.decode(value, { stream: true });
        let umbruch = puffer.indexOf("\n");
        while (umbruch >= 0) {
          ereignis(puffer.slice(0, umbruch));
          puffer = puffer.slice(umbruch + 1);
          umbruch = puffer.indexOf("\n");
        }
      }
      if (puffer) ereignis(puffer);
      fertig = true;
      sitzungenLaden();
    } catch (err: any) {
      setFehler(String(err?.message || "Der Copilot ist gerade nicht erreichbar."));
      setFehlerOrt("senden");
      gescheitert.text = String(err?.message || "Der Copilot ist gerade nicht erreichbar.");
      zustandSetzen("fehler");
    } finally {
      setLaeuft(false);
      setZustand((z) => (z === "denkt" || z === "fuehrt_aus" ? "fertig" : z));
    }
    if (gescheitert.text) {
      // E-567: VORHER war der getippte Auftrag weg. NACHHER steht er wieder im Feld, und die Blase sagt, dass keine
      // Antwort kam — „Nochmal senden“ steht direkt über dem Feld.
      // Runde 1: Lief schon ein Werkzeug (z. B. eine Notiz) oder ist eine Aktion vorbereitet, kommt der Text NICHT von
      // selbst zurück — „Nochmal senden“ mit einem Klick hätte alles doppelt gemacht. Erst ein bewusster Klick auf
      // „Auftrag ins Feld holen“ (nach einem Blick auf die Karten) bringt ihn zurück.
      const schonPassiert = teil.vorbereitet || Array.from(teil.werkzeuge.values()).some((s) => s === "erledigt" || s === "laeuft");
      if (schonPassiert) setTeilAuftrag(auftrag);
      else { rueckgeholt.current = auftrag; setEingabe((jetzt) => (jetzt.trim() ? jetzt : auftrag)); }
      const art: Nachricht["fehler"] = schonPassiert ? "teil" : teil.text ? "abbruch" : true;
      setNachrichten((alt) => alt.map((n) => (n.schluessel === meinSchluessel ? { ...n, fehler: art } : n)));
      melden(klar(gescheitert.text), "fehler");
    }
  };

  // E-567 Runde 1: Eine Karte im Bild halten. Nach „Ausführen“/„Abbrechen“ wird sie viel kleiner (Vorschau und Knöpfe
  // gehen weg) — VORHER rutschte sie samt Ergebnis oder Fehler oben aus dem Bild. Am Rechner rollt nur die
  // Gesprächsspalte (Seite und Kopf bleiben stehen), am Handy die Seite.
  // Ist die Karte höher als die Spalte, kommt ihr unteres Ende ins Bild (dort stehen Knöpfe, Ergebnis und Fehler).
  // Lage in den Pixeln der Spalte selbst — der alte Rahmen ist gezoomt (0,875), Bildschirm-Pixel ≠ Pixel der Spalte.
  const lageInSpalte = (strom: HTMLElement, el: HTMLElement) => {
    const s = strom.getBoundingClientRect();
    const f = strom.clientHeight > 0 && s.height > 0 ? s.height / strom.clientHeight : 1;
    const k = el.getBoundingClientRect();
    return { oben: (k.top - s.top) / f, unten: (k.bottom - s.top) / f, sicht: strom.clientHeight };
  };
  const karteInsBild = (el: HTMLElement) => {
    const strom = stromRef.current;
    if (!handyRef.current && strom) {
      const k = lageInSpalte(strom, el);
      const rand = 24;
      let ziel = strom.scrollTop;
      if (k.unten - k.oben > k.sicht - 2 * rand) ziel += k.unten - k.sicht + rand;
      else if (k.oben < rand) ziel += k.oben - rand;
      else if (k.unten > k.sicht - rand) ziel += k.unten - k.sicht + rand;
      if (Math.abs(ziel - strom.scrollTop) > 1) strom.scrollTo({ top: Math.max(0, ziel), behavior: "auto" });
    } else if (el.offsetHeight > window.innerHeight - 160) {
      el.scrollIntoView({ block: "end", behavior: "auto" });
    } else {
      el.scrollIntoView({ block: "nearest", behavior: "auto" });
    }
  };
  // Nach „Ausführen“/„Abbrechen“ verschwinden die Knöpfe — die Karte bleibt im Bild, und der Fokus geht auf die Karte,
  // nicht ins Leere (Tastatur). Zwei Bilder warten: dann steht die neue, kleinere Karte schon. Bleibt die Karte offen
  // (Abbrechen ging schief), kommt der Fokus zurück auf den Knopf, der während des Wartens gesperrt war.
  const karteFokus = (id: string, knopf?: "abbrechen") => window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
    const el = document.getElementById(`r-copilot-karte-bestaetigung-${id}`);
    if (!el) return;
    karteInsBild(el);
    const a = document.activeElement;
    if (a && a !== document.body && document.contains(a)) return;
    const ziel = knopf ? el.querySelector<HTMLElement>(`[data-tun='${knopf}']`) : null;
    (ziel ?? el).focus({ preventScroll: true });
  }));
  const kartenTitel = (id: string) => {
    for (const n of nachrichten) { const k = n.karten.find((x) => x.id === id); if (k?.titel) return k.titel; }
    return "";
  };

  // ── Bestätigen und Verwerfen — der Mensch entscheidet ────────────────────
  const bestaetigen = async (id: string) => {
    setBeschaeftigt(id);
    setBeschaeftigtArt("bestaetigen");
    setKartenHinweis((h) => { if (!h[id]) return h; const n = { ...h }; delete n[id]; return n; });
    zustandSetzen("fuehrt_aus");
    const r = await anfrage(`/bestaetigen/${id}`, { method: "POST" });
    setBeschaeftigt(null);
    setBeschaeftigtArt(null);
    const titel = kartenTitel(id);
    nurKarteRef.current = true;
    if (r.ok) {
      karteAktualisieren({ typ: "bestaetigung", id, titel: "", status: "erledigt", ergebnis: r.json?.ergebnis } as Karte);
      zustandSetzen("fertig");
      melden(titel ? `Ausgeführt: ${titel}.` : "Ausgeführt.");
    } else {
      karteAktualisieren({ typ: "bestaetigung", id, titel: "", status: "fehlgeschlagen", fehler: r.json?.error || "Ausführung fehlgeschlagen." } as Karte);
      zustandSetzen("fehler");
      melden(klar(r.json?.error) || (r.status === 0 ? NETZ : "Das hat nicht geklappt. Der Grund steht an der Karte."), "fehler");
    }
    karteFokus(id);
  };

  const verwerfen = async (id: string) => {
    setBeschaeftigt(id);
    setBeschaeftigtArt("verwerfen");
    const r = await anfrage(`/verwerfen/${id}`, { method: "POST" });
    setBeschaeftigt(null);
    setBeschaeftigtArt(null);
    if (r.ok) {
      nurKarteRef.current = true;
      karteAktualisieren({ typ: "bestaetigung", id, titel: "", status: "verworfen" } as Karte);
      setKartenHinweis((h) => { if (!h[id]) return h; const n = { ...h }; delete n[id]; return n; });
      melden("Abgebrochen – es wurde nichts ausgeführt.");
    } else {
      // E-567: vorher still — die Karte blieb einfach offen, ohne ein Wort.
      const text = klar(r.json?.error) || (r.status === 0 ? NETZ : "Abbrechen hat nicht geklappt. Bitte noch einmal.");
      // Auf dem Server ist die Aktion gar nicht mehr offen (schon ausgeführt, abgebrochen, abgelaufen) — dann wartet auch
      // die Karte nicht mehr auf einen Klick. Der Grund steht weiter an ihr.
      if (!alsAdmin && (r.status === 404 || r.status === 409 || r.status === 410)) {
        const wort = String(r.json?.error || "");
        nurKarteRef.current = true;
        karteAktualisieren({ typ: "bestaetigung", id, titel: "", status: /ausgef|erledigt/i.test(wort) ? "erledigt" : /verworfen/i.test(wort) ? "verworfen" : "abgelaufen" } as Karte);
      }
      setKartenHinweis((h) => ({ ...h, [id]: { text, art: "fehler" } }));
      melden(text, "fehler");
      karteFokus(id, "abbrechen");
      return;
    }
    karteFokus(id);
  };

  // ── Akte anheften ─────────────────────────────────────────────────────────
  const anheften = async (t: Treffer) => {
    setSuchtext("");
    setTreffer(null);
    if (fehlerOrt === "akte") { setFehler(null); setFehlerOrt(null); }
    // E-567 Runde 1: Scheitert es, geht der Fokus zurück ins Suchfeld (vorher fiel er ins Leere — die Trefferzeile ist weg).
    const zurueckInsFeld = () => { if (!handyRef.current) window.requestAnimationFrame(() => anheftenRef.current?.focus({ preventScroll: true })); };
    let sitzungId = aktiv;
    if (!sitzungId) {
      const neu = await anfrage("/sitzungen", { method: "POST" });
      if (!neu.ok) {
        setFehler(neu.json?.error || "Sitzung ließ sich nicht anlegen.");
        setFehlerOrt("akte");
        melden(klar(neu.json?.error) || (neu.status === 0 ? NETZ : "Die Sitzung ließ sich nicht anlegen."), "fehler");
        zurueckInsFeld();
        return;
      }
      sitzungId = Number(neu.json.sitzung.id);
      setAktiv(sitzungId);
      sitzungenLaden();
    }
    const r = await anfrage(`/sitzungen/${sitzungId}/kontext`, { method: "POST", body: JSON.stringify({ personId: t.personId }) });
    if (r.ok) {
      setZeileFehler(null);
      setKontext({ personId: t.personId, zeile: r.json.kontext?.zeile || `${t.name || "Akte"} angeheftet` });
      melden(`${t.name || "Die Akte"} ist angeheftet. Jeder Auftrag gilt jetzt für diese Akte.`);
      // Angeheftet — jetzt den Auftrag tippen: der Fokus geht ins Feld (Rechner), nicht ins Leere.
      if (!handyRef.current) window.requestAnimationFrame(() => eingabeRef.current?.focus({ preventScroll: true }));
    } else {
      setFehler(r.json?.error || "Die Akte ließ sich nicht anheften.");
      setFehlerOrt("akte");
      melden(klar(r.json?.error) || (r.status === 0 ? NETZ : "Die Akte ließ sich nicht anheften."), "fehler");
      zurueckInsFeld();
    }
  };

  const abheften = async () => {
    if (!aktiv) { setKontext(null); return; }
    const r = await anfrage(`/sitzungen/${aktiv}/kontext`, { method: "POST", body: JSON.stringify({ personId: null }) });
    if (r.ok) {
      setKontext(null);
      if (fehlerOrt === "akte") { setFehler(null); setFehlerOrt(null); }
      melden("Akte abgeheftet. Aufträge gelten wieder allgemein.");
      if (!handyRef.current) window.requestAnimationFrame(() => anheftenRef.current?.focus({ preventScroll: true }));
    } else {
      // E-567: vorher still — der Chip blieb einfach stehen.
      setFehler(r.json?.error || "Abheften hat nicht geklappt. Bitte noch einmal.");
      setFehlerOrt("akte");
      melden(klar(r.json?.error) || (r.status === 0 ? NETZ : "Abheften hat nicht geklappt. Bitte noch einmal."), "fehler");
    }
  };

  // ── Sitzungen pflegen ─────────────────────────────────────────────────────
  // E-567 Runde 1: Ein Feld speichert nur EINMAL. Vorher kam nach Enter beim Verschwinden des Felds noch ein Blur —
  // zwei gleiche Aufrufe und zwei Meldungen; und Esc speicherte über denselben Blur doch. Das Feld (sein Zustand) wird
  // beim ersten Speichern bzw. bei Esc als „fertig“ gemerkt; jeder weitere Aufruf desselben Felds tut nichts.
  const umbenennenSpeichern = async () => {
    if (!umbenennen || benennenFertig.current === umbenennen) return;
    benennenFertig.current = umbenennen;
    const titel = umbenennen.wert.trim();
    const id = umbenennen.id;
    const vorher = sitzungen.find((s) => s.id === id)?.titel ?? "";
    if (!titel && !alsAdmin) setZeileFehler({ id, text: "Ohne Namen geht es nicht – der alte Name bleibt." });
    if (titel) {
      const r = await anfrage(`/sitzungen/${id}/umbenennen`, { method: "POST", body: JSON.stringify({ titel }) });
      // E-567: vorher still — der alte Name kam einfach zurück.
      if (!r.ok) {
        const text = klar(r.json?.error) || (r.status === 0 ? NETZ : "Der neue Name ließ sich nicht speichern.");
        setZeileFehler({ id, text });
        melden(text, "fehler");
      } else if (titel !== vorher) {
        melden("Sitzung umbenannt.");
        if (blattOffen) setBlattMeldung(`Umbenannt: „${titel}“.`);
      }
      sitzungenLaden();
    }
    setUmbenennen(null);
    // Das Feld verschwindet — der Fokus bleibt auf derselben Zeile (Tastatur), nicht im Leeren.
    window.requestAnimationFrame(() => {
      const a = document.activeElement;
      if (!a || a === document.body || !document.contains(a)) document.getElementById(`r-copilot-s-${id}`)?.focus({ preventScroll: true });
    });
  };

  // E-567: ein Office-Fenster statt des Browser-Fensters — Esc schließt, der Fokus kehrt zurück.
  const archivieren = (id: number) => {
    const s = sitzungen.find((x) => x.id === id);
    setArchivFehler(null);
    setArchivFrage({ id, titel: s?.titel || "Diese Sitzung", ausBlatt: blattOffen });
    if (blattOffen) setBlattOffen(false);
  };
  const archivZu = () => {
    const ausBlatt = !!archivFrage?.ausBlatt;
    setArchivFrage(null);
    setArchivFehler(null);
    if (ausBlatt) setBlattOffen(true);
  };
  const archivierenJetzt = async () => {
    if (!archivFrage) return;
    const { id, ausBlatt, titel: archivTitel } = archivFrage;
    setArchiviert(true);
    const r = await anfrage(`/sitzungen/${id}/archivieren`, { method: "POST" });
    setArchiviert(false);
    if (!r.ok) {
      const text = klar(r.json?.error) || (r.status === 0 ? NETZ : "Das hat nicht geklappt. Bitte noch einmal.");
      setArchivFehler(text);
      melden(text, "fehler");
      // E-567 Runde 1: Der Knopf war während des Wartens gesperrt — der Fokus kommt zurück auf ihn (vorher: ins Leere).
      window.requestAnimationFrame(() => archivKnopfRef.current?.focus({ preventScroll: true }));
      return;
    }
    // Die Zeile verschwindet — der Fokus geht auf die nächste, nicht ins Leere (die offene Sitzung: zurück ins Feld).
    const i = sitzungen.findIndex((s) => s.id === id);
    const naechste = sitzungen[i + 1] ?? sitzungen[i - 1] ?? null;
    setFokusNach(aktiv === id ? null : naechste ? naechste.id : null);
    setArchivFrage(null);
    if (aktiv === id) {
      neueSitzung();
      // Das Fenster gibt beim Schließen den Fokus an den Archiv-Knopf der entfernten Zeile zurück — danach ins Feld.
      if (!ausBlatt && !alsAdmin && !handyRef.current) setFeldNachArchiv(true);
    }
    sitzungenLaden();
    setZeileFehler(null);
    melden("Die Sitzung ist aus der Liste. Der Verlauf bleibt gespeichert.");
    if (ausBlatt) { setBlattMeldung(`„${archivTitel}“ ist aus der Liste. Der Verlauf bleibt gespeichert.`); setBlattOffen(true); }
  };
  useEffect(() => {
    if (!blattMeldung) return;
    const t = window.setTimeout(() => setBlattMeldung(null), 4500);
    return () => window.clearTimeout(t);
  }, [blattMeldung]);
  // Schließt man das Blatt (× oder daneben), während man umbenennt, gilt das als Abbrechen — sonst speicherte der Blur des
  // Felds noch schnell. Der Zeiger kommt vor dem Blur an.
  useEffect(() => {
    if (!umbenennen || !blattOffen) return;
    const zeiger = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.(".on-dialog-schleier, [data-zu]")) benennenFertig.current = umbenennen;
    };
    document.addEventListener("pointerdown", zeiger, true);
    return () => document.removeEventListener("pointerdown", zeiger, true);
  }, [umbenennen, blattOffen]);
  // Runde 1: erst NACH dem Aufräumen des Fensters (gleicher Durchgang, Effekte nach den Aufräum-Funktionen).
  useEffect(() => {
    if (!feldNachArchiv || archivFrage) return;
    setFeldNachArchiv(false);
    window.requestAnimationFrame(() => eingabeRef.current?.focus({ preventScroll: true }));
  }, [feldNachArchiv, archivFrage]);
  // Die nächste Zeile bekommt den Fokus — auch im Blatt „Sitzungen“, das nach dem Archivieren wieder aufgeht (kurz
  // warten: das Blatt setzt beim Öffnen selbst einen Fokus).
  useEffect(() => {
    if (fokusNach == null) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(`r-copilot-s-${fokusNach}`);
      if (el) { el.focus({ preventScroll: false }); setFokusNach(null); }
    }, 60);
    return () => window.clearTimeout(t);
  }, [sitzungen, fokusNach, blattOffen]);

  // ── E-567: kleine Helfer der neuen Ansicht ────────────────────────────────
  // Vorschlag antippen: Text ins Feld, das „…“ gleich markiert — man tippt nur den Namen darüber.
  const vorschlagNehmen = (text: string) => {
    setEingabe(text);
    window.requestAnimationFrame(() => {
      const ta = eingabeRef.current;
      if (!ta) return;
      ta.focus({ preventScroll: !handyRef.current });
      const i = text.indexOf("…");
      if (i >= 0) ta.setSelectionRange(i, i + 1); else ta.setSelectionRange(text.length, text.length);
    });
  };
  const zurKarte = (id: string) => {
    const el = document.getElementById(`r-copilot-karte-bestaetigung-${id}`);
    if (!el) return;
    const verhalten: ScrollBehavior = ohneBewegung() ? "auto" : "smooth";
    const strom = stromRef.current;
    // E-567 Runde 1: Eine Karte mit Mail-Vorschau ist oft höher als die Spalte. Dann kommen „Ausführen“ und
    // „Abbrechen“ unten ins Bild (vorher lagen sie unter dem Rand, der Fokus sprang auf einen unsichtbaren Knopf).
    const tun = el.querySelector<HTMLElement>(".r-copilot-karte-tun") ?? el;
    if (!handyRef.current && strom) {
      // Am Rechner rollt nur die Gesprächsspalte — die Seite (Kopf, Leiste) bleibt stehen.
      const k = lageInSpalte(strom, el);
      const hoehe = k.unten - k.oben;
      const ziel = hoehe > k.sicht - 32
        ? lageInSpalte(strom, tun).unten + strom.scrollTop - k.sicht + 28
        : k.oben + strom.scrollTop - (k.sicht - hoehe) / 2;
      strom.scrollTo({ top: Math.max(0, ziel), behavior: verhalten });
    } else if (el.offsetHeight > window.innerHeight - 200) {
      tun.scrollIntoView({ block: "center", behavior: verhalten });
    } else {
      el.scrollIntoView({ block: "center", behavior: verhalten });
    }
    setHervor(id);
    window.setTimeout(() => el.querySelector<HTMLButtonElement>("[data-fiaon='assistent-ausfuehren']")?.focus({ preventScroll: true }), 420);
    window.setTimeout(() => setHervor((h) => (h === id ? null : h)), 1800);
  };
  const kopieren = (id: string, wert: string) => {
    const gut = () => {
      setKartenHinweis((h) => ({ ...h, [id]: { text: "Kopiert. Gib es nur an die Person weiter, für die es gedacht ist.", art: "gut" } }));
      melden("Einmal-Passwort kopiert.");
    };
    const schlecht = () => {
      const text = "Kopieren ging nicht – tipp auf „Anzeigen“ und schreib es ab.";
      setKartenHinweis((h) => ({ ...h, [id]: { text, art: "fehler" } }));
      melden(text, "fehler");
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(wert).then(gut, schlecht); else schlecht();
  };
  const listeUmschalten = () => setListeOffen((offen) => {
    try { localStorage.setItem("fiaon_copilot_sitzungen", offen ? "zu" : "auf"); } catch { /* egal */ }
    return !offen;
  });

  // Handy oder Rechner — nach der Breite des Raums.
  useLayoutEffect(() => {
    const el = wurzelRef.current;
    if (!el || alsAdmin) return;
    const messen = () => {
      const w = el.clientWidth;
      if (w <= 0) return;
      setHandy(w < 760);
      // Runde 1: Ohne gemerkte Wahl ist die Liste offen, sobald der Raum breit genug ist (z. B. 1280er-Laptop) — einmal.
      if (!listeGemerkt.current && !listeAutoErledigt.current) { listeAutoErledigt.current = true; if (w >= 760) setListeOffen(w >= 920); }
    };
    messen();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(messen) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [alsAdmin]);

  // Das Feld wächst mit (bis etwa sechs Zeilen) — lange Aufträge stehen nicht mehr in einer Zeile.
  useLayoutEffect(() => {
    const ta = eingabeRef.current;
    if (!ta || alsAdmin) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 172)}px`;
  }, [eingabe, handy, alsAdmin]);

  // Die Trefferliste schließt bei Klick daneben (und mit Esc im Feld).
  const trefferOffen = !trefferZu && suchtext.trim().length >= 2 && (treffer !== null || sucht);
  useEffect(() => {
    if (!trefferOffen) return;
    const weg = (e: PointerEvent) => { if (!sucheRef.current?.contains(e.target as Node)) setTrefferZu(true); };
    document.addEventListener("pointerdown", weg);
    return () => document.removeEventListener("pointerdown", weg);
  }, [trefferOffen]);
  useEffect(() => { setTrefferWahl(-1); }, [treffer]);

  // Offene Aktionen gelten 15 Minuten — die Uhr läuft nur, solange eine offen ist.
  const hatOffene = nachrichten.some((n) => n.karten.some((k) => k.typ === "bestaetigung" && k.status === "offen"));
  useEffect(() => {
    if (!hatOffene) return;
    setJetzt(Date.now());
    const i = window.setInterval(() => setJetzt(Date.now()), 15_000);
    return () => window.clearInterval(i);
  }, [hatOffene]);
  // Runde 1: „jetzt“ nach der Uhr des SERVERS (Rechner-Uhr minus gemessene Abweichung) — eine falsch gestellte Uhr
  // macht frische Karten nicht mehr „abgelaufen“.
  const serverJetzt = jetzt - uhrVersatz.current;
  const wartend = useMemo(
    () => nachrichten.flatMap((n) => n.karten).filter((k) => k.typ === "bestaetigung" && k.status === "offen" && !istAbgelaufen(k, serverJetzt)),
    [nachrichten, serverJetzt],
  );

  // Runde 1 (Handy): Das Blatt „Sitzungen“ zeigt beim Öffnen die Zeile, um die es geht — eine Zeile mit Fehler (z. B.
  // ließ sie sich nicht öffnen), sonst die offene Sitzung (vorher stand das Blatt immer oben).
  const zeileFehlerId = zeileFehler?.id ?? null;
  useEffect(() => {
    // Nach dem Archivieren setzt der Fokus auf die nächste Zeile das Blatt selbst an die richtige Stelle.
    if (!blattOffen || fokusNach != null) return;
    const ziel = zeileFehlerId ?? aktiv;
    if (ziel == null) return;
    const t = window.setTimeout(() => {
      const zeile = document.querySelector<HTMLElement>(`.on-dialog #r-copilot-s-${ziel}`)?.closest("li");
      zeile?.scrollIntoView({ block: zeileFehlerId != null ? "center" : "nearest" });
      if (zeileFehlerId != null) zeile?.querySelector<HTMLElement>(".r-copilot-sitzung-waehlen")?.focus({ preventScroll: true });
    }, 80);
    return () => window.clearTimeout(t);
  }, [blattOffen]); // eslint-disable-line react-hooks/exhaustive-deps

  const vorname = name ? name.split(" ")[0] : "";
  const leer = nachrichten.length === 0;

  // ════════════════════════════════════════════════════════════════════════
  // DIE ALTE ANSICHT — nur noch im Chefbüro (/chef/s/assistent), unverändert bis zu seinem eigenen Umbau.
  // ════════════════════════════════════════════════════════════════════════
  const archivFenster = amKoerper(
    <Dialog
      offen={!!archivFrage}
      titel="Sitzung aus der Liste nehmen?"
      unter={archivFrage ? `„${archivFrage.titel}“ verschwindet aus deiner Liste. Der Verlauf bleibt gespeichert – gelöscht wird nichts.` : undefined}
      zu={archivZu}
      fuss={<>
        <button type="button" className="on-leise-knopf" onClick={archivZu} disabled={archiviert}>Abbrechen</button>
        <button type="button" className="on-knopf" ref={archivKnopfRef} onClick={() => void archivierenJetzt()} disabled={archiviert}>{archiviert ? "Wird aus der Liste genommen …" : "Aus der Liste nehmen"}</button>
      </>}
    >
      <div className="r-copilot-blatt">
        {archivFehler
          ? <p className="on-fehlertext" role="alert">{archivFehler}</p>
          : <p className="r-copilot-dialog-satz">Neue Aufträge beginnst du jederzeit mit „Neue Sitzung“.</p>}
      </div>
    </Dialog>,
  );

  if (alsAdmin) {
    const inhalt = (
      <div className="asx-buehne" data-fiaon="assistent">
        <AssistentSzene zustand={zustand} />
        <div className="asx-schleier" />

        {/* ── Linke Leiste: die letzten Sitzungen ── */}
        <aside className={`asx-leiste${leisteOffen ? " offen" : " zu"}`} data-fiaon="assistent-sitzungen">
          <div className="asx-leiste-kopf">
            <b>Sitzungen</b>
            <button type="button" className="asx-mini" onClick={neueSitzung} title="Neue Sitzung" aria-label="Neue Sitzung">
              <ZeichenPlus />
            </button>
          </div>
          {sitzungen.length === 0 && <span style={{ fontSize: 12.5, color: "rgba(196,216,246,.5)", padding: "4px 8px" }}>Noch keine Sitzungen.</span>}
          {sitzungen.map((s) => (
            <div key={s.id} className={`asx-sitzung${aktiv === s.id ? " an" : ""}`} role="button" tabIndex={0}
                 onClick={() => sitzungOeffnen(s.id)}
                 onKeyDown={(e) => { if (e.key === "Enter") sitzungOeffnen(s.id); }}>
              {umbenennen?.id === s.id ? (
                <input
                  autoFocus value={umbenennen.wert}
                  onChange={(e) => setUmbenennen({ id: s.id, wert: e.target.value })}
                  onBlur={umbenennenSpeichern}
                  onKeyDown={(e) => { if (e.key === "Enter") umbenennenSpeichern(); if (e.key === "Escape") setUmbenennen(null); }}
                  onClick={(e) => e.stopPropagation()}
                  style={{ flex: 1, minWidth: 0, background: "rgba(7,17,41,.8)", border: "1px solid rgba(96,165,250,.4)", borderRadius: 8, color: "#fff", fontSize: 12.5, padding: "4px 8px" }}
                />
              ) : (
                <span className="titel">{s.titel}</span>
              )}
              <span className="werkzeuge">
                <button type="button" className="asx-mini" title="Umbenennen" aria-label={`Sitzung ${s.titel} umbenennen`}
                        onClick={(e) => { e.stopPropagation(); setUmbenennen({ id: s.id, wert: s.titel }); }}>
                  <ZeichenStift />
                </button>
                <button type="button" className="asx-mini" title="Archivieren" aria-label={`Sitzung ${s.titel} archivieren`}
                        onClick={(e) => { e.stopPropagation(); archivieren(s.id); }}>
                  <ZeichenArchiv />
                </button>
              </span>
            </div>
          ))}
        </aside>

        {/* ── Die Mitte ── */}
        <div className="asx-mitte">
          <header className="asx-kopf">
            <button type="button" className="asx-mini" style={{ display: "inline-flex" }} onClick={() => setLeisteOffen(!leisteOffen)}
                    title="Sitzungen" aria-label="Sitzungen ein- oder ausblenden">
              <ZeichenLeiste />
            </button>
            <h1>FIAON Copilot</h1>
            <div className="frei">
              {kontext ? (
                <span className="asx-chip" data-fiaon="assistent-kontext">
                  <ZeichenNadel />
                  <span style={{ maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{kontext.zeile}</span>
                  <button type="button" onClick={abheften} aria-label="Akte abheften" title="Akte abheften"><ZeichenKreuz /></button>
                </span>
              ) : hatAgentZugang ? (
                <span className="asx-suche">
                  <input
                    value={suchtext}
                    onChange={(e) => setSuchtext(e.target.value)}
                    placeholder="Akte anheften: Name, E-Mail, Nummer …"
                    aria-label="Akte anheften"
                    data-fiaon="assistent-anheften"
                  />
                  {treffer !== null && (
                    <span className="asx-treffer">
                      {treffer.length === 0 && <span className="leer">Keine Treffer.</span>}
                      {treffer.map((t) => (
                        <button key={t.personId} type="button" onClick={() => anheften(t)}>
                          <b>{t.name || `Kunde ${t.personId}`}</b>
                          <span style={{ display: "block", opacity: .65 }}>{[t.email, t.telefon].filter(Boolean).join(" · ")}</span>
                        </button>
                      ))}
                    </span>
                  )}
                </span>
              ) : null}
            </div>
          </header>

          {!hatAgentZugang && (
            <div className="asx-fehlerband" data-fiaon="assistent-hinweis">
              Dein Chef-Zugang trägt keine Mitarbeiter-Kennung (alter Admin-Code). Kundenbezogene Werkzeuge sind
              deshalb aus — verfügbar bleibt das Mailwerk. Für alles andere bitte über die Team-Anmeldung ins Chefbüro.
            </div>
          )}
          {fehler && <div className="asx-fehlerband" role="alert" data-fiaon="assistent-fehler">{fehler}</div>}

          {leer ? (
            <div className="asx-deck" data-fiaon="assistent-deck">
              <span className="gruss">{vorname ? `Bereit, ${vorname}.` : "Bereit."}</span>
              <h2>Was soll ich <span className="verlauf">erledigen?</span></h2>
              <p className="satz">
                Ich schreibe dir den Tagesbrief, wache über Fristen, bereite Anrufe mit dem passenden Leitfaden
                vor, lese Akten, schreibe Notizen — und alles mit Folgen wartet auf deinen Klick.
              </p>
              <div className="asx-vorschlaege">
                {VORSCHLAEGE.map((v) => (
                  <button key={v.tag} type="button" className="asx-vorschlag"
                          onClick={() => { setEingabe(v.text); eingabeRef.current?.focus(); }}>
                    <b>{v.tag}</b>
                    {v.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="asx-strom" ref={stromRef} data-fiaon="assistent-strom">
              {nachrichten.map((n, i) => (
                <div key={n.schluessel}>
                  {(n.inhalt || n.rolle === "nutzer" || (laeuft && i === nachrichten.length - 1)) && (
                    <div className={`asx-nachricht ${n.rolle}`}>
                      <div className="asx-blase">
                        {n.inhalt}
                        {laeuft && i === nachrichten.length - 1 && n.rolle === "assistent" && <span className="asx-tippt" />}
                      </div>
                    </div>
                  )}
                  {n.karten.map((k) => (
                    <AktionsKarte
                      key={k.id} karte={k} basis={basis}
                      beschaeftigt={beschaeftigt === k.id}
                      onBestaetigen={() => bestaetigen(k.id)}
                      onVerwerfen={() => verwerfen(k.id)}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}

          <div className="asx-eingabe">
            <div className="asx-feld">
              <textarea
                ref={eingabeRef}
                value={eingabe}
                rows={1}
                placeholder="Was soll ich erledigen?"
                aria-label="Auftrag an den Copilot"
                data-fiaon="assistent-eingabe"
                onChange={(e) => setEingabe(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); }
                }}
                disabled={laeuft}
              />
              <button type="button" className="asx-senden" onClick={() => senden()} disabled={laeuft || !eingabe.trim()}
                      aria-label="Auftrag senden" data-fiaon="assistent-senden">
                <ZeichenSenden />
              </button>
            </div>
            <p className="hinweis">
              Enter sendet, Shift+Enter macht eine neue Zeile. Aktionen mit Folgen führt der Copilot erst nach deiner Bestätigung aus.
            </p>
          </div>

          <details className="asx-legende" data-fiaon="assistent-legende">
            <summary>Was der Copilot kann — {werkzeuge.length} Werkzeuge</summary>
            <ul>
              {werkzeuge.map((w) => (
                <li key={w.name}>
                  <span className={`stufe ${w.stufe === "frei" ? "frei" : "bestaetigen"}`}>{w.stufe === "frei" ? "frei" : "bestätigen"}</span>
                  <b>{w.titel}.</b> {w.beschreibung}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    );
    return <>{inhalt}{archivFenster}</>;
  }

  // ════════════════════════════════════════════════════════════════════════
  // DIE NEUE ANSICHT (Office, neuer und alter Rahmen) — B + C, kein Blau, eine dunkle Stelle (das Wesen).
  // ════════════════════════════════════════════════════════════════════════
  // Steht über dem Feld ein Sendefehler, sagt das Wesen nicht daneben „Bereit.“ (nur Anzeige).
  const gezeigt: SzenenZustand = !laeuft && fehlerOrt === "senden" && fehler ? "fehler" : zustand;
  const z = ZUSTAND_TEXT[gezeigt] ?? ZUSTAND_TEXT.idle;
  const titelId = ladeId != null ? vorherAktiv.current : aktiv;
  const titelText = titelId ? (sitzungen.find((s) => s.id === titelId)?.titel || "Neue Sitzung") : "Neue Sitzung";
  const offeneSitzung = titelId ? sitzungen.find((s) => s.id === titelId) : undefined;
  const karteNr = wartend.length ? kartenNr % wartend.length : 0;
  const zurNaechstenKarte = () => { if (!wartend.length) return; zurKarte(wartend[karteNr].id); setKartenNr(karteNr + 1); };
  const zurKarteText = wartend.length > 1 ? `Zur Karte ${karteNr + 1} von ${wartend.length}` : "Zur Karte";

  const sitzungsListe = (imBlatt: boolean) => (
    <>
      {laeuft && <p className="r-copilot-sitzungen-satz warten"><i className="on-punkt-farbe blau" aria-hidden="true" />Während der Copilot antwortet, bleibt diese Sitzung offen.</p>}
      {listeFehler && (
        <div className="r-copilot-liste-fehler" role="alert">
          <p className="on-fehlertext">{listeFehler}</p>
          <button type="button" className="on-leise-knopf klein" onClick={() => void sitzungenLaden()}>Nochmal laden</button>
        </div>
      )}
      {!listeFehler && sitzungen.length === 0 && (
        <p className="r-copilot-liste-leer">Noch keine Sitzungen. Die erste entsteht mit deinem ersten Auftrag – sie bleibt hier gespeichert.</p>
      )}
      {sitzungen.length > 0 && (
        <ul className="r-copilot-liste" aria-label="Deine Sitzungen">
          {sitzungen.map((s, i) => {
            const an = aktiv === s.id;
            const benennt = umbenennen?.id === s.id;
            const laedt = ladeId === s.id;
            // Runde 1: Die offene Sitzung lässt sich nicht archivieren, solange der Copilot in ihr antwortet (sonst ginge
            // die laufende Antwort samt vorbereiteter Aktionen still verloren).
            const archivGesperrt = laeuft && an;
            return (
              <li key={s.id} className={`asx-sitzung r-copilot-sitzung${an ? " gewaehlt" : ""}${benennt ? " benennt" : ""}${laedt ? " laedt" : ""}`} style={{ ["--i" as any]: Math.min(i, 14) }}>
                {benennt ? (
                  <label className="r-copilot-umbenennen">
                    <input
                      autoFocus value={umbenennen?.wert ?? ""} maxLength={80}
                      aria-label="Neuer Name für die Sitzung"
                      onChange={(e) => setUmbenennen({ id: s.id, wert: e.target.value })}
                      onFocus={(e) => e.currentTarget.select()}
                      onBlur={umbenennenSpeichern}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") { e.preventDefault(); void umbenennenSpeichern(); }
                        if (e.key === "Escape") {
                          e.preventDefault(); e.stopPropagation();
                          // Esc bricht wirklich ab: der Blur beim Verschwinden des Felds speichert nicht mehr.
                          benennenFertig.current = umbenennen;
                          setUmbenennen(null);
                          window.requestAnimationFrame(() => document.getElementById(`r-copilot-s-${s.id}`)?.focus({ preventScroll: true }));
                        }
                      }}
                    />
                    <small>{handy ? "Tipp daneben, um zu speichern." : "Enter speichert · Esc bricht ab"}</small>
                  </label>
                ) : (
                  <button
                    type="button" id={`r-copilot-s-${s.id}`} className="r-copilot-sitzung-waehlen"
                    aria-current={an ? "true" : undefined} aria-busy={laedt || undefined} disabled={laeuft} title={s.titel || undefined}
                    onClick={() => { if (imBlatt) setBlattOffen(false); void sitzungOeffnen(s.id, imBlatt); }}
                  >
                    <b>{s.titel || "Ohne Titel"}</b>
                    <small>{laedt ? "Wird geöffnet …" : <>{wann(s.aktualisiert_am || s.erstellt_am) || "Sitzung"}{s.person_id ? " · mit Akte" : ""}</>}</small>
                  </button>
                )}
                {!benennt && (
                  <span className="r-copilot-sitzung-tun">
                    <button type="button" className="r-copilot-mini" title="Umbenennen" aria-label={`Sitzung „${s.titel}“ umbenennen`}
                            onClick={() => { setZeileFehler(null); setUmbenennen({ id: s.id, wert: s.titel }); }}>
                      <ZeichenStift />
                    </button>
                    <button type="button" className="r-copilot-mini" disabled={archivGesperrt}
                            title={archivGesperrt ? "Warte, bis die Antwort fertig ist." : "Aus der Liste nehmen (archivieren)"}
                            aria-label={archivGesperrt ? `Sitzung „${s.titel}“ aus der Liste nehmen – geht, sobald die Antwort fertig ist` : `Sitzung „${s.titel}“ aus der Liste nehmen`}
                            onClick={() => archivieren(s.id)}>
                      <ZeichenArchiv />
                    </button>
                  </span>
                )}
                {zeileFehler?.id === s.id && <p className="on-fehlertext r-copilot-zeile-fehler" role="alert">{zeileFehler.text}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );

  const trefferTasten = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const liste = treffer || [];
    if (e.key === "ArrowDown") {
      if (!liste.length) return;
      e.preventDefault(); setTrefferZu(false); setTrefferWahl((w) => Math.min(liste.length - 1, w + 1));
    } else if (e.key === "ArrowUp") {
      if (!liste.length) return;
      e.preventDefault(); setTrefferWahl((w) => Math.max(0, w - 1));
    } else if (e.key === "Enter") {
      const t = trefferWahl >= 0 ? liste[trefferWahl] : liste.length === 1 ? liste[0] : undefined;
      if (t && trefferOffen) { e.preventDefault(); void anheften(t); }
    } else if (e.key === "Escape" && trefferOffen) {
      e.preventDefault(); e.stopPropagation(); setTrefferZu(true);
    }
  };

  const akteTeil = kontext ? akteTeile(kontext.zeile) : null;
  const akteName = kontext ? (akteTeil?.name || (/^Akte \d+/.test(kontext.zeile) ? `Akte Nr. ${kontext.personId}` : kontext.zeile)) : "";
  // Runde 1: die Kundennummer (hilft bei gleichen Namen) und die Lage stehen wieder mit drin; die ganze Serverzeile als Tooltip.
  const akteNr = kontext && !/^Akte Nr\./.test(akteName) ? `Nr. ${kontext.personId}` : "";
  const akteMeta = akteTeil ? [akteTeil.email, akteTeil.telefon, akteTeil.paket, akteTeil.lage ? `Lage: ${akteTeil.lage}` : null].filter(Boolean).join(" · ") : "";
  // Runde 1: Solange beim allerersten Auftrag die Sitzung noch entsteht, kein Anheften (es legte eine ZWEITE Sitzung an).
  const akteGesperrt = laeuft && aktiv === null;

  const akteLeiste = (
    <div className="r-copilot-akte" ref={sucheRef}>
      {kontext ? (
        <div className="r-copilot-angeheftet" data-fiaon="assistent-kontext" title={kontext.zeile}>
          <span className="r-copilot-nadel" aria-hidden="true"><ZeichenNadel /></span>
          <span className="r-copilot-angeheftet-text">
            <b>{akteName}{akteNr && <span className="r-copilot-angeheftet-nr">{akteNr}</span>}</b>
            <small>{akteMeta ? `${akteMeta} · ` : ""}angeheftet – jeder Auftrag gilt für diese Akte.</small>
          </span>
          <button type="button" className="on-leise-knopf klein r-copilot-abheften" onClick={abheften} aria-label="Akte abheften" title="Akte abheften">Abheften</button>
        </div>
      ) : hatAgentZugang ? (
        <div className="r-copilot-suche">
          <label className="on-suchfeld r-copilot-suchfeld">
            <ZeichenSuche />
            <input
              ref={anheftenRef}
              value={suchtext}
              onChange={(e) => { setSuchtext(e.target.value); setTrefferZu(false); }}
              onFocus={() => setTrefferZu(false)}
              onKeyDown={trefferTasten}
              disabled={akteGesperrt}
              title={akteGesperrt ? "Kurz warten – die Sitzung entsteht gerade." : undefined}
              placeholder={akteGesperrt ? "Kurz warten – die Sitzung entsteht …" : handy ? "Akte anheften: Name, Nr. …" : "Akte anheften: Name, E-Mail oder Nummer …"}
              aria-label="Akte anheften"
              data-fiaon="assistent-anheften"
              role="combobox" aria-expanded={trefferOffen && !akteGesperrt} aria-controls="r-copilot-treffer" aria-autocomplete="list"
              aria-activedescendant={trefferOffen && trefferWahl >= 0 ? `r-copilot-t-${trefferWahl}` : undefined}
              autoComplete="off" spellCheck={false}
            />
            {suchtext && (
              <button type="button" className="r-copilot-suche-weg" aria-label="Suche leeren" title="Suche leeren"
                      onClick={() => { setSuchtext(""); anheftenRef.current?.focus(); }}>
                <ZeichenKreuz />
              </button>
            )}
          </label>
          <p className="r-copilot-akte-satz">Heft eine Akte an – dann gilt jeder Auftrag für diesen Kunden.</p>
          {trefferOffen && !akteGesperrt && (
            <div className="r-copilot-treffer" id="r-copilot-treffer" role="listbox" aria-label="Treffer">
              {sucht && !(treffer && treffer.length) && <p className="r-copilot-treffer-leer">Sucht …</p>}
              {!sucht && suchFehler && <p className="on-fehlertext r-copilot-treffer-leer" role="alert"><i className="on-punkt-farbe rot" aria-hidden="true" /><span>{suchFehler}</span></p>}
              {!sucht && !suchFehler && treffer && treffer.length === 0 && (
                // Runde 1: Meldet das Werkzeug selbst einen Serverfehler (als Hinweis), steht er rot da — nicht wie „keine Treffer“.
                /Serverfehler|fehlgeschlagen|nicht geklappt/i.test(suchHinweis || "")
                  ? <p className="on-fehlertext r-copilot-treffer-leer" role="alert"><i className="on-punkt-farbe rot" aria-hidden="true" /><span>{klar(suchHinweis)}</span></p>
                  : <p className="r-copilot-treffer-leer">{klar(suchHinweis) || "Keine Treffer. Versuch den Nachnamen, die E-Mail oder die Kundennummer."}</p>
              )}
              {(treffer || []).map((t, i) => (
                <button
                  key={t.personId} id={`r-copilot-t-${i}`} type="button" role="option" aria-selected={i === trefferWahl}
                  className={`r-copilot-treffer-zeile${i === trefferWahl ? " an" : ""}`} style={{ ["--i" as any]: Math.min(i, 8) }}
                  onMouseEnter={() => setTrefferWahl(i)} onClick={() => anheften(t)}
                >
                  <b>{t.name || `Kunde ${t.personId}`}</b>
                  <small>{[t.email, t.telefon].filter(Boolean).join(" · ") || `Kundennummer ${t.personId}`}</small>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="on-hinweis r-copilot-akte-hinweis" data-fiaon="assistent-hinweis">
          <i className="on-punkt-farbe still" aria-hidden="true" />
          Mit diesem Zugang gehen nur die Mailwerk-Werkzeuge. Für Kunden bitte mit dem Team-Zugang anmelden.
        </p>
      )}
      {fehlerOrt === "akte" && fehler && <p className="on-fehlertext r-copilot-akte-fehler" role="alert">{klar(fehler)}</p>}
    </div>
  );

  const werkzeugListe = (
    <details className="r-copilot-werkzeuge" data-fiaon="assistent-legende">
      <summary>
        <span className="r-copilot-werkzeuge-kopf">
          <span className="r-copilot-werkzeuge-titel">Was der Copilot kann</span>
          {/* Runde 1: Bei einem Ladefehler keine „0 Werkzeuge“ — das sah aus wie ein Copilot ohne Fähigkeiten. */}
          {werkzeugFehler && !werkzeuge.length
            ? <small className="r-copilot-werkzeuge-nicht"><i className="on-punkt-farbe rot" aria-hidden="true" /><span>Liste nicht geladen<span className="r-copilot-werkzeuge-auf"> – aufklappen zum Neuladen</span></span></small>
            : (
              // Umbruch nur zwischen den Teilen (der Punkt bleibt am Ende der Zeile, nie vorn).
              <small>
                <span>{werkzeuge.length} Werkzeuge ·</span>{" "}
                <span>{werkzeuge.filter((w) => w.stufe === "frei").length} sofort ·</span>{" "}
                <span>{werkzeuge.filter((w) => w.stufe !== "frei").length} nach deinem Klick</span>
              </small>
            )}
        </span>
        <i className="r-copilot-pfeil" aria-hidden="true">›</i>
      </summary>
      {werkzeuge.length > 0 && (
        <p className="r-copilot-werkzeuge-satz">
          <span><i className="on-punkt-farbe gruen" aria-hidden="true" />macht es sofort</span>
          <span><i className="on-punkt-farbe warn" aria-hidden="true" />fragt dich vorher</span>
        </p>
      )}
      {werkzeugFehler && (
        <div className="r-copilot-werkzeuge-fehler" role="alert">
          <p className="on-fehlertext">{werkzeugFehler}</p>
          <button type="button" className="on-leise-knopf klein" onClick={() => void werkzeugeLaden()}>Nochmal laden</button>
        </div>
      )}
      <ul>
        {werkzeuge.map((w, i) => {
          const frei = w.stufe === "frei";
          return (
            <li key={w.name} style={{ ["--i" as any]: Math.min(i, 16) }}>
              <i className={`on-punkt-farbe ${frei ? "gruen" : "warn"}`} aria-hidden="true" />
              <span>
                <b>{w.titel}</b>
                {/* Runde 1: ein einfacher Satz statt der Anweisung an das Modell (personId, packKey …). */}
                {WERKZEUG_EINFACH[w.name]
                  ? <small>{WERKZEUG_EINFACH[w.name]}</small>
                  : <small className="lang" title={w.beschreibung}>{w.beschreibung}</small>}
                <em>{frei ? "macht es sofort" : "fragt dich vorher"}</em>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="r-copilot-werkzeuge-grenze">Nie möglich: löschen, Zahlungen oder Raten buchen, mehr als fünf Kunden in einem Auftrag.</p>
    </details>
  );

  const wartetKachel = (
    <section className={`r-copilot-wartet${wartend.length ? " an" : ""}`} aria-label="Wartet auf dich">
      <span className="r-copilot-wartet-auge">Wartet auf dich</span>
      <b className="r-copilot-wartet-zahl"><Zahl n={wartend.length} /></b>
      <small>{wartend.length === 0 ? "Nichts offen. Was Folgen hat, erscheint hier zuerst." : wartend.length === 1 ? "Eine Aktion wartet auf deinen Klick." : `${wartend.length} Aktionen warten auf deinen Klick.`}</small>
      {wartend.length > 0 && (
        <button type="button" className="on-leise-knopf klein" onClick={zurNaechstenKarte}>{zurKarteText} <ZeichenRunter /></button>
      )}
    </section>
  );

  // Gruß und Satz — am Rechner über den Vorschlägen, am Handy als eigener Block ÜBER dem Feld (Runde 1: das Feld steht
  // so im ersten Bild, vorher lag es rund 1.000 px tiefer).
  const startGruss = (
    <>
      <h2 className="r-copilot-gruss">{gruss()}{vorname ? `, ${vorname}` : ""}.</h2>
      <p className="r-copilot-start-satz">
        {offeneSitzung ? "Diese Sitzung ist noch leer. " : ""}Was soll ich erledigen? Ich schreibe den Tagesbrief, wache über Fristen,
        bereite Anrufe vor, lese Akten und schreibe Notizen.
      </p>
    </>
  );
  const leerzustand = (
    <div className="r-copilot-start" data-fiaon="assistent-deck">
      {!handy && startGruss}
      <div className={`r-copilot-vorschlaege${handy && !mehrVorschlaege ? " kurz" : ""}`}>
        {VORSCHLAEGE.map((v, i) => (
          <button key={v.tag} type="button" className={`asx-vorschlag r-copilot-vorschlag${i >= 3 ? " extra" : ""}`} style={{ ["--i" as any]: i }}
                  onClick={() => vorschlagNehmen(v.text)}>
            <span className="r-copilot-vorschlag-tag">{v.tag}</span>
            <span className="r-copilot-vorschlag-text">{v.text}</span>
            <span className="r-copilot-vorschlag-tun" aria-hidden="true">Übernehmen ›</span>
          </button>
        ))}
      </div>
      {handy && !mehrVorschlaege && (
        <button type="button" className="on-leise-knopf r-copilot-mehr" onClick={() => {
          setMehrVorschlaege(true);
          // Runde 1: Der Knopf verschwindet — der Fokus geht auf den ersten neuen Vorschlag, nicht ins Leere.
          window.requestAnimationFrame(() => document.querySelectorAll<HTMLButtonElement>(".r-copilot-vorschlaege .r-copilot-vorschlag")[3]?.focus({ preventScroll: false }));
        }}>Mehr Vorschläge ({VORSCHLAEGE.length - 3})</button>
      )}
      <p className="r-copilot-tipp"><i className="on-punkt-farbe blau" aria-hidden="true" />Ein Vorschlag landet im Feld – das „…“ ist schon markiert, du tippst nur den Namen.</p>
      {handy && <WesenKachel zustand={gezeigt} kompakt ansagen={false} />}
    </div>
  );

  const verlauf = nachrichten.map((n, i) => {
    const letzte = i === nachrichten.length - 1;
    const zeigen = n.inhalt || n.rolle === "nutzer" || (laeuft && letzte);
    return (
      <div key={n.schluessel} className={`r-copilot-n ${n.rolle === "nutzer" ? "ich" : "copilot"}`}>
        {zeigen && (n.rolle === "nutzer" ? (
          <div className="r-copilot-ich-huelle">
            <p className="r-copilot-ich">{n.inhalt}</p>
            {n.fehler && (
              <small className="r-copilot-ich-fehler">
                <i className="on-punkt-farbe rot" aria-hidden="true" />
                {n.fehler === "teil"
                  ? "Abgebrochen – ein Teil ist schon erledigt. Schau dir die Karten an, bevor du nochmal sendest."
                  : n.fehler === "abbruch"
                    ? "Antwort abgebrochen – der Text steht wieder im Feld."
                    : "Nicht beantwortet – der Text steht wieder im Feld."}
              </small>
            )}
          </div>
        ) : (
          <div className="r-copilot-antwort">
            <span className="r-copilot-wer"><ZeichenCopilot />Copilot</span>
            <div className={`r-copilot-text${!n.inhalt ? " leer" : ""}${laeuft && letzte && n.inhalt ? " schreibt" : ""}`}>
              {n.inhalt && <Antworttext text={n.inhalt} />}
              {laeuft && letzte && !n.inhalt && <span className="r-copilot-denkt"><i /><i /><i /><span>{z.kurz}</span></span>}
            </div>
          </div>
        ))}
        {n.karten.map((k) => (
          <NeueKarte
            key={k.id} karte={k} basis={basis} jetzt={serverJetzt}
            beschaeftigt={beschaeftigt === k.id ? (beschaeftigtArt ?? "bestaetigen") : null}
            hervor={hervor === k.id}
            hinweis={kartenHinweis[k.id] ?? null}
            onBestaetigen={() => bestaetigen(k.id)}
            onVerwerfen={() => verwerfen(k.id)}
            onKopieren={(wert) => kopieren(k.id, wert)}
          />
        ))}
      </div>
    );
  });

  const eingabeBereich = (
    <div className="r-copilot-eingabe" ref={eingabeBereichRef}>
      {fehlerOrt === "senden" && fehler && (
        <div className="r-copilot-sendefehler" role="alert" data-fiaon="assistent-fehler">
          <i className="on-punkt-farbe rot" aria-hidden="true" />
          <span>
            {klar(fehler)}
            {teilAuftrag != null && <em className="r-copilot-sendefehler-teil">Ein Teil ist schon erledigt – schau dir zuerst die Karten an. Schickst du den Auftrag noch einmal, läuft er ganz von vorn.</em>}
          </span>
          {teilAuftrag != null && !eingabe.trim()
            ? (
              <button type="button" className="on-leise-knopf klein" onClick={() => {
                setEingabe(teilAuftrag);
                window.requestAnimationFrame(() => eingabeRef.current?.focus({ preventScroll: !handyRef.current }));
              }}>Auftrag ins Feld holen</button>
            )
            : <button type="button" className="on-leise-knopf klein" onClick={() => senden()} disabled={laeuft || !eingabe.trim()}>Nochmal senden</button>}
        </div>
      )}
      {handy && wartend.length > 0 && (
        <button type="button" className="r-copilot-wartet-zeile" onClick={zurNaechstenKarte}>
          <i className="on-punkt-farbe warn" aria-hidden="true" />
          <span>{wartend.length === 1 ? "Eine Aktion wartet auf dich" : `${wartend.length} Aktionen warten auf dich`}</span>
          <em>{zurKarteText} ›</em>
        </button>
      )}
      <div className={`r-copilot-feld${laeuft ? " laeuft" : ""}`}>
        <textarea
          ref={eingabeRef}
          value={eingabe}
          rows={1}
          placeholder={laeuft ? "Der Copilot antwortet …" : "Was soll ich erledigen?"}
          aria-label="Auftrag an den Copilot"
          data-fiaon="assistent-eingabe"
          readOnly={laeuft}
          aria-busy={laeuft}
          onChange={(e) => setEingabe(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); }
          }}
        />
        <button type="button" className="r-copilot-senden" onClick={() => senden()} disabled={laeuft || !eingabe.trim()}
                aria-label={laeuft ? "Der Copilot antwortet noch" : "Auftrag senden"} title={laeuft ? "Der Copilot antwortet noch" : "Senden (Enter)"} data-fiaon="assistent-senden">
          {laeuft ? <span className="r-copilot-senden-laeuft" aria-hidden="true" /> : <ZeichenSenden />}
        </button>
      </div>
      {entwurfFremd !== "" && entwurfFremd === eingabe && (
        <p className="r-copilot-hinweis r-copilot-fremd" role="status"><i className="on-punkt-farbe warn" aria-hidden="true" /><span>Der Text stammt aus der vorigen Sitzung. Sendest du ihn, geht er in diese hier.</span></p>
      )}
      <p className="r-copilot-hinweis">
        {handy ? "Was Folgen hat, passiert erst nach deinem Klick auf „Ausführen“." : "Enter sendet · Shift+Enter macht eine neue Zeile"}
      </p>
      {/* Handy: In einer langen Sitzung stehen die Knöpfe des Kopfs weit oben — hier ist derselbe Weg noch einmal. */}
      {handy && !leer && (
        <button type="button" className="on-leise-knopf r-copilot-sitzungen-unten" aria-haspopup="dialog" onClick={() => setBlattOffen(true)}>
          <ZeichenLeiste />Andere Sitzung öffnen{sitzungen.length > 0 ? ` (${sitzungen.length})` : ""}
        </button>
      )}
    </div>
  );

  return (
    <div ref={wurzelRef} className={`r-copilot${handy ? " r-copilot-handy" : ""}`} data-fiaon="assistent" data-zustand={gezeigt}>
      <Seitenkopf
        auge={handy ? (
          <>Copilot
            <span className="r-copilot-zustand" role="status" aria-live="polite">
              <i className={`on-punkt-farbe ${z.punkt}${gezeigt === "denkt" || gezeigt === "fuehrt_aus" ? " r-copilot-puls" : ""}`} aria-hidden="true" />{z.kurz}
            </span>
          </>
        ) : "Copilot"}
        titel={<span key={titelText} className="r-copilot-titel">{titelText}</span>}
        unter={ladeId != null ? "Die Sitzung wird geöffnet …" : offeneSitzung?.aktualisiert_am
          ? `Zuletzt ${wann(offeneSitzung.aktualisiert_am)} · Was Folgen hat, passiert erst nach deinem Klick.`
          : "Sag in ganzen Sätzen, was passieren soll. Was Folgen hat, passiert erst nach deinem Klick."}
        tun={<>
          {handy && (
            <button type="button" className="on-leise-knopf r-copilot-sitzungen-knopf" data-fiaon="assistent-sitzungen" aria-haspopup="dialog" onClick={() => setBlattOffen(true)}
                    aria-label={listeFehler ? "Sitzungen – die Liste ließ sich nicht laden" : undefined}>
              <ZeichenLeiste />Sitzungen
              {listeFehler
                ? <i className="on-punkt-farbe rot r-copilot-knopf-punkt" aria-hidden="true" />
                : sitzungen.length > 0 && <em>{sitzungen.length}</em>}
            </button>
          )}
          {/* Nur, wenn es etwas zu verlassen gibt — in einer neuen, leeren Sitzung braucht es den Knopf nicht. */}
          {(aktiv !== null || !leer) && (
            <button type="button" className="on-knopf" onClick={neueSitzung} disabled={laeuft}
                    title={laeuft ? "Warte, bis die Antwort fertig ist." : "Eine neue, leere Sitzung beginnen"}>
              <ZeichenPlus />Neue Sitzung
            </button>
          )}
        </>}
      />

      {fehlerOrt === "zugang" && fehler && (
        <p className="on-hinweis r-copilot-zugang" role="alert"><i className="on-punkt-farbe rot" aria-hidden="true" />{fehler}</p>
      )}

      <div className="r-copilot-rahmen">
        <div className={`r-copilot-flaeche${listeOffen ? "" : " liste-zu"}`}>
          {!handy && (
            <aside className={`r-copilot-sitzungen${listeOffen ? "" : " zu"}`} data-fiaon="assistent-sitzungen" aria-label="Sitzungen">
              <div className="r-copilot-sitzungen-kopf">
                <button type="button" className="r-copilot-rund" onClick={listeUmschalten} aria-expanded={listeOffen}
                        aria-label={listeOffen ? "Sitzungen einklappen" : "Sitzungen ausklappen"} title={listeOffen ? "Sitzungen einklappen" : "Sitzungen ausklappen"}>
                  <ZeichenLeiste />
                </button>
                {listeOffen && <h2>Sitzungen</h2>}
                {listeOffen && !listeFehler && <span className="r-copilot-sitzungen-zahl" aria-label={`${sitzungen.length} Sitzungen`}><Zahl n={sitzungen.length} /></span>}
              </div>
              {listeOffen ? (
                <>
                  <p className="r-copilot-sitzungen-satz">Deine letzten Unterhaltungen. Ein Klick öffnet den Verlauf samt aller Karten.</p>
                  {sitzungsListe(false)}
                </>
              ) : (
                <div className="r-copilot-schiene">
                  <button type="button" className="r-copilot-rund" onClick={neueSitzung} disabled={laeuft} aria-label="Neue Sitzung" title="Neue Sitzung"><ZeichenPlus /></button>
                  {listeFehler
                    ? (
                      <button type="button" className="r-copilot-rund r-copilot-schiene-fehler" onClick={() => void sitzungenLaden()}
                              aria-label="Sitzungen nicht geladen – nochmal laden" title="Sitzungen nicht geladen – nochmal laden">
                        <ZeichenNeuLaden /><i className="on-punkt-farbe rot" aria-hidden="true" />
                      </button>
                    )
                    : sitzungen.length > 0 && <span className="r-copilot-schiene-zahl" title={`${sitzungen.length} Sitzungen`}>{sitzungen.length}</span>}
                </div>
              )}
            </aside>
          )}

          <section className={`r-copilot-gespraech${handy && leer ? " start" : ""}`} aria-label="Gespräch mit dem Copilot">
            {akteLeiste}
            {handy && leer && <div className="r-copilot-start-kopf">{startGruss}</div>}
            <div className="r-copilot-verlauf-huelle">
              <div className={`r-copilot-verlauf${ladeId != null ? " wechselt" : ""}`} ref={stromRef} data-fiaon="assistent-strom" role="log" aria-live="polite" aria-busy={laeuft} aria-label="Verlauf">
                {leer ? leerzustand : <div key={fadenNr} ref={fadenRef} className="r-copilot-faden">{verlauf}</div>}
              </div>
              {!handy && neuesUnten && (
                <button type="button" className="r-copilot-neuestes" onClick={() => { zumEnde(true); eingabeRef.current?.focus({ preventScroll: true }); }}>
                  <ZeichenRunter />Neueste Antwort
                </button>
              )}
            </div>
            {eingabeBereich}
            {handy && werkzeugListe}
          </section>

          {!handy && (
            <aside className="r-copilot-seite" aria-label="Copilot: Zustand und Fähigkeiten">
              <WesenKachel zustand={gezeigt} />
              {wartetKachel}
              {werkzeugListe}
              <section className="r-copilot-so" aria-label="So arbeitet der Copilot">
                <span className="r-copilot-so-auge">So arbeitet er</span>
                <ol>
                  <li><span>1</span>Du sagst in ganzen Sätzen, was passieren soll.</li>
                  <li><span>2</span>Er sucht Kunden, liest Akten und schreibt Notizen sofort.</li>
                  <li><span>3</span>Was Folgen hat – Mail, Termin, Sperre –, bereitet er vor. Du klickst „Ausführen“ oder „Abbrechen“. Nach 15 Minuten verfällt es.</li>
                </ol>
              </section>
            </aside>
          )}
        </div>
      </div>

      {/* Handy: Wer beim Lesen hochgerollt ist, sieht, dass unten etwas Neues steht (am Körper: über allen Flächen). */}
      {handy && neuesUnten && !blattOffen && amKoerper(
        <button type="button" className="r-copilot-neuestes am-handy" onClick={() => zumEnde(true)}><ZeichenRunter />Neueste Antwort</button>,
      )}
      {handy && amKoerper(
        <Dialog offen={blattOffen} titel="Sitzungen" unter="Deine letzten Unterhaltungen. Tipp eine an, um den Verlauf zu öffnen."
                zu={() => { benennenFertig.current = umbenennen; setBlattOffen(false); setUmbenennen(null); setBlattMeldung(null); }} label="Sitzungen">
          <div className="r-copilot-blatt">
            {blattMeldung && <p className="r-copilot-blatt-gut" role="status"><i className="on-punkt-farbe gruen" aria-hidden="true" /><span>{blattMeldung}</span></p>}
            <button type="button" className="on-knopf r-copilot-blatt-neu" onClick={() => { setBlattOffen(false); neueSitzung(); }} disabled={laeuft}>
              <ZeichenPlus />Neue Sitzung
            </button>
            {sitzungsListe(true)}
          </div>
        </Dialog>,
      )}
      {archivFenster}
      <Rundgang raum="assistent" titel={RUNDGAENGE.assistent.titel} schritte={RUNDGAENGE.assistent.schritte} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Die Aktionskarte der ALTEN Ansicht (Chefbüro) — ein Werkzeug-Aufruf oder eine wartende Bestätigung
// ═══════════════════════════════════════════════════════════════════════════
function AktionsKarte({ karte, basis, beschaeftigt, onBestaetigen, onVerwerfen }: {
  karte: Karte; basis: string; beschaeftigt: boolean;
  onBestaetigen: () => void; onVerwerfen: () => void;
}) {
  const [vorschau, setVorschau] = useState<string | null>(null);
  const [vorschauGeladen, setVorschauGeladen] = useState(false);

  useEffect(() => {
    if (!karte.hatVorschau || karte.status !== "offen" || vorschauGeladen) return;
    setVorschauGeladen(true);
    fetch(`${basis}/vorbereitungen/${karte.id}/vorschau`, { credentials: "include" })
      .then((r) => r.json())
      .then((j) => { if (j?.ok && j.html) setVorschau(String(j.html)); })
      .catch(() => { /* Die Karte funktioniert auch ohne Vorschau. */ });
  }, [karte.hatVorschau, karte.status, karte.id, basis, vorschauGeladen]);

  const STAND_TEXT: Record<string, string> = {
    geplant: "geplant", laeuft: "läuft", erledigt: "erledigt", ausgefuehrt: "erledigt",
    fehlgeschlagen: "fehlgeschlagen", offen: "wartet auf dich", verworfen: "verworfen", abgelaufen: "abgelaufen",
  };
  const standKlasse = karte.status === "ausgefuehrt" ? "erledigt" : karte.status;
  const meldung = karte.ergebnis && typeof karte.ergebnis === "object"
    ? (karte.ergebnis.meldung || karte.ergebnis.hinweis || null)
    : null;
  const einmalPasswort = karte.ergebnis && typeof karte.ergebnis === "object" && karte.ergebnis.passwort
    ? String(karte.ergebnis.passwort) : null;

  return (
    <div className="asx-nachricht assistent" style={{ marginTop: 8 }}>
      <div className="asx-karte" data-fiaon={`assistent-karte-${karte.typ}`}>
        <div className="kopf">
          {karte.typ === "bestaetigung" ? <ZeichenSchild /> : <ZeichenBlitz />}
          <b>{karte.titel || (karte.typ === "bestaetigung" ? "Aktion" : "Werkzeug")}</b>
          <span className={`stand ${standKlasse}`}>{STAND_TEXT[karte.status] || karte.status}</span>
        </div>
        {karte.zusammenfassung && <p className="satz">{karte.zusammenfassung}</p>}
        {karte.warnung && <p className="warnung">{karte.warnung}</p>}
        {karte.fehler && <p className="fehler">{karte.fehler}</p>}
        {vorschau && karte.status === "offen" && (
          <div className="asx-vorschau">
            <iframe title="E-Mail-Vorschau" sandbox="" srcDoc={vorschau} />
          </div>
        )}
        {meldung && (karte.status === "erledigt" || karte.status === "ausgefuehrt") && (
          <p className="ergebnis">{String(meldung)}{einmalPasswort ? ` — Einmal-Passwort: ${einmalPasswort}` : ""}</p>
        )}
        {karte.typ === "bestaetigung" && karte.status === "offen" && (
          <div className="knoepfe">
            <button type="button" className="asx-ausfuehren" onClick={onBestaetigen} disabled={beschaeftigt}
                    data-fiaon="assistent-ausfuehren">
              {beschaeftigt ? "Wird ausgeführt …" : "Ausführen"}
            </button>
            <button type="button" className="asx-abbrechen" onClick={onVerwerfen} disabled={beschaeftigt}>
              Abbrechen
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
