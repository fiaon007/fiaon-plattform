// ═══════════════════════════════════════════════════════════════════════════
// /agent/global/:ref — DIE AKTE EINES GLOBAL-AUFTRAGS (17.09.2026, E-188)
//
// Das Werkzeug der zuständigen Person. Was die Pakete dem Unternehmen
// versprechen — Dokumentenraum, Pflichtenkalender, fester Ansprechpartner,
// monatlicher Durchgang —, wird HIER geliefert; der Kunde sieht es auf seiner
// Seite „Mein Auftrag".
//
// ── E-567 (09.12.2026): IM NEUEN OFFICE ────────────────────────────────────
// Justin: „Mischung aus B und C … es soll nichts mehr Blaues geben … JEDE Seite … jeder Knopf, jedes Eingabefeld …
// achte auch auf Scrollfehler … ALLES muss übersichtlich sein, ALLES muss erklärbar sein.“
// ── E-607 (21.12.2026): DAS COCKPIT (Justin: „nimm B“) ─────────────────────
//   Kopf      Firmenname groß und dünn, EIN Satz, wo der Fall steht, die Kontakt-Knöpfe, nur besondere Marken als Chips.
//   Kacheln   die eine dunkle Stelle „Als Nächstes“ mit dem EINEN nächsten Schritt + vier dünne Zahlen: Etappe · Unterlagen ·
//             Fristen · Konten (Back Office: Gründung statt Konten — Konten sieht es wie bisher nicht).
//   Reiter    fünf: Überblick · Gründung & Fahrplan · Dokumente · Verlauf · Kontakt & Vertrag. In zwei davon stecken mehrere
//             Bereiche (Unter-Reiter): Gründung bestellen / Fahrplan & Werte / Gesellschaft & Pflichten und Unterlagen / Unterschriften.
//   Adresse   In ?reiter= steht weiter der BEREICH mit seinem alten Namen (gruendung, fahrplan, gesellschaft, dokumente,
//             unterschriften, verlauf, kontakt) — jeder alte Link öffnet den passenden Reiter. Neu dazu: ?reiter=ueberblick und
//             ?reiter=konten. „Zurück“ im Browser geht einen Bereich zurück.
//   Eingaben  Ein Bereich, der einmal offen war, bleibt stehen (nur ausgeblendet) — Getipptes geht beim Wechseln nicht verloren.
//   Rückmeldungen stehen IMMER im Bild: als Meldung (useAkteMeldung — in beiden Ansichten) UND direkt am Knopf. Fehler
//             rollen zur Stelle. Dialoge sind die Office-Dialoge (rollen bei langem Inhalt, Esc schließt).
//   Dieselben Wege wie vorher — kein Knopf, kein Feld, kein Server-Aufruf ist weggefallen (Liste im Bericht E-567).
//
// ── DREI FESTE REGELN DIESER SEITE ─────────────────────────────────────────
// 1. NICHTS WIRD VORAB BEHAUPTET. Der Bildschirm ändert sich erst, wenn der
//    Server „ok" gesagt hat; danach lädt die Akte leise nach. Jede Aktion
//    meldet, was passiert ist — oder warum nicht.
// 2. WAS DER KUNDE LIEST, WIRD BEIM SCHREIBEN GEPRÜFT. Etappen-Text, nächster
//    Schritt, sichtbare Notiz: Die Wortwand (shared/fiaon-wortverbote.ts) und
//    die schärferen Global-Regeln (shared/fiaon-global-wortregeln.ts) laufen
//    mit. Ein Hinweis, keine Sperre — den Zusammenhang kennt der Mensch.
// 3. KEIN FELD IST PFLICHT FÜR DEN BILDSCHIRM. global-logik.ts liest jede
//    Antwort so, dass ein fehlendes Feld eine leere Stelle ist, kein Absturz.
//
// Der Mitarbeiter wird geduzt, der Kunde gesiezt. E-556 (08.12.2026): Die Texte sagen, was FIAON tut (erster Satz von S2),
// Steuer- und Rechtsfragen gehen an Justin; „Wer was tut“ ohne Partner-Fachleute; der Block zum Angebot und der Kasten je
// nach Vertrag (global-logik.ts, angebotArt). E-556 Runde 3: Der Dialog „Etappe setzen“ richtet sich nach dem Vertrag —
// bei einem Kapital-Auftrag ist der Text für den Kunden leer statt vorbelegt (etappeVorbelegung).
// E-196: Jahresbetreuung als Marke im Kopf, Einzelheiten unter „Kontakt & Vertrag“ › Vertrag und Rechnung.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Link, useLocation, useRoute, useSearch } from "wouter";
import { AgentShell, api } from "./shared";
import { useNeueSeite, Zahl, istHandy, ohneBewegung, zeigeFehler } from "./office-neu/bausteine";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import {
  type GlobalAkte, type GlobalFrist, type GlobalVerlaufZeile, JAHRESBETREUUNG_MARKE,
  akteLesen, STATUS_TEXT, etappenImPaket, etappeKundentext, kundenPlatzhalter, kundentextHinweise, nichtZusagen,
  tagText, zeitText, fristLage, groesseText, euroText, berlinTag, tageBis, dateiPruefen, UPLOAD_ERLAUBT,
  US_STAATEN, staatName, FIRMA_FELDER, LAND_NAME, VERLAUF_ART, telLink,
  ANTRAG_SATZ, angebotAufgehoben, angebotFristText, angebotLeitungText,
  etappeVorbelegung, etappeTextAusVertrag, etappeDialogHinweis,
} from "./global-logik";
import GlobalStationen, { type StationenDaten } from "@/components/global/GlobalStationen";
import GlobalFormulare from "@/components/global/GlobalFormulare";
import GlobalGruendung, { type GruendungKurz } from "./global-gruendung";
import { MeldungsWeiche, useAkteMeldung, AkteDialog, RueckfrageAnbieter, useRueckfrage, Mitlesen, Haken, StelleMeldung, rollbereich, haltePlatz, type Stelle } from "./global-akte-hilfen";
import type { KontoStatus } from "@shared/fiaon-konto-partner";
// E-606 (19.12.2026): „Konto eröffnen · Airwallex“ / „Kreditkarte beantragen · Mercury“ — eigenständiges Bauteil (Reiter „Gründung & Fahrplan“).
import KontoKnoepfe from "@/components/global/KontoKnoepfe";
import KontoHilfe from "@/components/global/KontoHilfe";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-global-akte.css";

type Zustand = "laedt" | "ok" | "kein_zugriff" | "nicht_da" | "fehler";
// 22.10.2026: „Fahrplan & Werte“ — der Stationen-Editor des Chefbüros (EIN, ITIN, D-U-N-S, Telefon, Adressen, Konto, Karten).
// 22.10.2026: + „Unterschriften“ — Dokumente & Unterschriften je Mandat (GlobalFormulare, dieselben Wege wie das Chefbüro).
// E-520 (17.11.2026): + „Gründung bestellen“ — die Bestell-Anleitung für den Auftrag vom Zahlungstag (global-gruendung.tsx).
// E-567: + „Kontakt & Vertrag“ — was vorher rechts in der Spalte stand (Kontakt mit Telefon, Firmendaten, Vertrag und Rechnung).
type Reiter = "stand" | "gruendung" | "fahrplan" | "gesellschaft" | "dokumente" | "unterschriften" | "verlauf" | "kontakt";
const REITER: [Reiter, string][] = [["stand", "Stand"], ["gruendung", "Gründung bestellen"], ["fahrplan", "Fahrplan & Werte"], ["gesellschaft", "Gesellschaft & Pflichten"], ["dokumente", "Unterlagen & Dateien"], ["unterschriften", "Unterschriften"], ["verlauf", "Verlauf"], ["kontakt", "Kontakt & Vertrag"]];
const istReiter = (w: string | null): w is Reiter => !!w && REITER.some(([k]) => k === w);
// E-607: die fünf Reiter des Cockpits und welche Bereiche darin stecken.
type Haupt = "ueberblick" | "gruendung" | "dokumente" | "verlauf" | "kontakt";
const HAUPT: { k: Haupt; titel: string; bereiche: Reiter[] }[] = [
  { k: "ueberblick", titel: "Überblick", bereiche: ["stand"] },
  { k: "gruendung", titel: "Gründung & Fahrplan", bereiche: ["gruendung", "fahrplan", "gesellschaft"] },
  { k: "dokumente", titel: "Dokumente", bereiche: ["dokumente", "unterschriften"] },
  { k: "verlauf", titel: "Verlauf", bereiche: ["verlauf"] },
  { k: "kontakt", titel: "Kontakt & Vertrag", bereiche: ["kontakt"] },
];
const hauptVon = (r: Reiter): Haupt => HAUPT.find((h) => h.bereiche.includes(r))?.k ?? "ueberblick";
/** In welchem Bereich das Ziel eines Rundgang-Schritts steht — null: es steht im Kopf und ist immer da. */
function bereichVomZiel(ziel: string): Reiter | null {
  const m = ziel.match(/data-reiter="([a-z]+)"/)?.[1] ?? null;
  if (istReiter(m)) return m;
  if (/konto-knoepfe|konto-hilfe|akte-konten|gl-ab-konten/.test(ziel)) return "fahrplan";
  if (/gl-etappen|gl-ab-(etappe|schritt|stichtag|angebot)|gl-karte-abschluss|gl-nicht/.test(ziel)) return "stand";
  return null;
}
/** Rundgang-Ziele, die es nur in der vollen Sicht gibt (nicht im Back Office). */
const NUR_VOLLE_SICHT = ['[data-fiaon="office-akte-zip"]', '[data-reiter="unterschriften"]', ".gl-karte-abschluss"];
/** Was jeder Bereich ist — ein Satz, oben im Bereich. */
const REITER_SATZ: Record<Reiter, string> = {
  stand: "Wo der Auftrag steht und was der Kunde als Nächstes tut.",
  gruendung: "Die Bestellung beim Registered Agent — Schritt für Schritt, jedes Feld mit Kopieren-Knopf.",
  fahrplan: "Jede Station mit Status und echtem Wert. Der Kunde sieht die Werte sofort in seinem Portal.",
  gesellschaft: "Die US-Gesellschaft und ihre Fristen. Aus den Daten setzt der Server die Regel-Fristen.",
  dokumente: "Was der Kunde liefern muss, was schon da ist — und was du für ihn hochlädst.",
  unterschriften: "Formulare vollständig erzeugen und zur Unterschrift bereitstellen. Der Kunde unterschreibt nur.",
  verlauf: "Das Gedächtnis des Auftrags. Grüner Punkt = sieht der Kunde, grauer Punkt = nur intern.",
  kontakt: "Wer der Kunde ist, wie du ihn erreichst — und die Papiere aus dem Auftrag.",
};

interface TunWahl { method?: "POST" | "DELETE"; body?: unknown; gut: string; gutText?: string; fehlerTitel?: string; lokal?: (a: GlobalAkte) => GlobalAkte }
type Tun = (schluessel: string, pfad: string, wahl: TunWahl) => Promise<boolean>;
interface Werk { akte: GlobalAkte; tun: Tun; laeuft: string | null; heute: string; frisch: () => void; stelle: Stelle | null; /** Alte Rückmeldung weg (Dialog neu offen, Feld geändert). */ meldungWeg: (schluessel?: string) => void }
/** Stand der zwei Konto-Mails (GET …/konto-mail — derselbe Weg wie in KontoKnoepfe). */
type KontenStand = { airwallex?: KontoStatus; mercury?: KontoStatus; mercuryFrei: boolean };

export default function AgentGlobalAktePage() {
  return <AgentShell><AkteInnen /></AgentShell>;
}

/** Was der Server NICHT in Worte gefasst hat, sagt die Seite selbst. */
function statusSatz(status: number): string {
  if (status === 403) return "Dafür hast du bei diesem Auftrag keinen Zugriff.";
  if (status === 404) return "Diesen Weg kennt der Server nicht. Es wurde nichts gespeichert.";
  if (status === 413) return "Die Datei ist dem Server zu groß — erlaubt sind 15 MB.";
  if (status === 0) return "Keine Verbindung zum Server. Es wurde nichts gespeichert.";
  return "Das hat gerade nicht geklappt. Es wurde nichts gespeichert — bitte noch einmal.";
}
/** „Nächster Schritt gespeichert. Der Kunde liest ihn …“ — Titel und Satz der Meldung in einem. Schickt der Server einen ganzen
 *  Satz, steht nur er da (er nennt die Sache selbst — sonst stünde sie doppelt da). Ist der Text kein Satz, sondern ein Name
 *  („Jährliche US-Meldung“), heißt es „Frist erledigt: Jährliche US-Meldung.“ */
const klein = (t: string) => t.toLowerCase().replace(/[^a-zäöüß0-9]+/g, " ").trim();
const satzAus = (titel: string, text: string, vomServer = false) => {
  const t = text.trim();
  if (!t) return `${titel}.`;
  if (vomServer && (t.length >= 25 || klein(t).startsWith(klein(titel)))) return t;
  return /[.!?]$/.test(t) ? `${titel}. ${t}` : `${titel}: ${t}.`;
};
/** Ein kurzer, allgemeiner Satz des Servers („Frist gespeichert.“), der nur wiederholt, was der Titel schon sagt — dann zählt der
 *  genauere Text der Seite (vorher hieß es „Frist wieder offen. Frist gespeichert.“). */
const nurAllgemein = (titel: string, vomServer: string) => vomServer.length < 25 && klein(vomServer).split(" ")[0] === klein(titel).split(" ")[0];
/** Berliner Uhrzeit „14:05“ (formatToParts — nie Number(format()), das ergibt NaN). */
function uhrJetzt(): string {
  const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  return `${t.find((x) => x.type === "hour")?.value ?? "00"}:${t.find((x) => x.type === "minute")?.value ?? "00"}`;
}
/** JJJJ-MM-TT plus n Tage — ohne die Zeitzone des Geräts. */
function tagPlus(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const PUNKT: Record<string, string> = { warn: "warn", dringend: "rot", gut: "gruen", still: "still", "": "blau", rot: "rot" };
const mehrzahl = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`;

/** Hinweise der Wortwand zu einem Satz, der an den Kunden geht. */
function WandHinweise({ text }: { text: string }) {
  const funde = useMemo(() => kundentextHinweise(text), [text]);
  if (!funde.length) return null;
  return (
    <ul className="r-global-akte-wand" role="status" aria-live="polite">
      <li><i className="on-punkt-farbe warn" aria-hidden="true" /><b>Dieser Satz geht an den Kunden — bitte prüfen:</b></li>
      {funde.map((f, i) => <li key={i}>„{f.treffer}“ — {f.hinweis}</li>)}
    </ul>
  );
}

/** Kopf eines Abschnitts: Titel, ein Satz, rechts ein Knopf oder eine Marke. */
function AbschnittKopf({ titel, satz, rechts }: { titel: ReactNode; satz?: ReactNode; rechts?: ReactNode }) {
  return (
    <div className="r-global-akte-block-kopf">
      <div><h3>{titel}</h3>{satz && <p>{satz}</p>}</div>
      {rechts}
    </div>
  );
}
function Pfeil({ links }: { links?: boolean }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={links ? "M15 18l-6-6 6-6" : "M9 6l6 6-6 6"} /></svg>;
}

function AkteInnen() {
  const neuerRahmen = useNeueSeite("Global");
  return (
    <MeldungsWeiche neu={neuerRahmen}>
      <RueckfrageAnbieter>
        <AkteRaum neuerRahmen={neuerRahmen} />
      </RueckfrageAnbieter>
    </MeldungsWeiche>
  );
}

function AkteRaum({ neuerRahmen }: { neuerRahmen: boolean }) {
  const melden = useAkteMeldung();
  const [, params] = useRoute("/agent/global/:ref");
  const [, navigate] = useLocation();
  const suche = useSearch();
  // Eine kaputte Adresse (halbes %-Zeichen) darf die Seite nicht werfen — dann gilt, was dasteht.
  const ref = useMemo(() => { const roh = String(params?.ref || ""); try { return decodeURIComponent(roh).trim(); } catch { return roh.trim(); } }, [params?.ref]);

  const [zustand, setZustand] = useState<Zustand>("laedt");
  const [fehlerText, setFehlerText] = useState("");
  const [akte, setAkte] = useState<GlobalAkte | null>(null);
  const [laeuft, setLaeuft] = useState<string | null>(null);
  const [stelle, setStelle] = useState<Stelle | null>(null);
  const stelleNr = useRef(0);
  const [geladenUm, setGeladenUm] = useState("");
  const [frischLaeuft, setFrischLaeuft] = useState(false);
  const [gruendungOffen, setGruendungOffen] = useState(false);
  const [gruendung, setGruendung] = useState<GruendungKurz | null>(null);
  const [telWunsch, setTelWunsch] = useState(0);
  const [konten, setKonten] = useState<KontenStand | "fehler" | null>(null);
  const [besucht, setBesucht] = useState<Reiter[]>([]);
  // Zählt hoch, wenn der Fahrplan (Werte) bzw. die Konto-Karten neu lesen sollen — ohne dass etwas Getipptes verloren geht.
  const [werteRunde, setWerteRunde] = useState(0);
  const [kontenRunde, setKontenRunde] = useState(0);
  const heute = useMemo(() => berlinTag(), []);
  const basis = `/agent/global/auftraege/${encodeURIComponent(ref)}`;

  // E-520: Der Auftrag „Gründung bestellen“ verlinkt mit ?reiter=gruendung — dann öffnet die Akte gleich dort.
  // E-567: Jeder Bereich steht so in der Adresse (wouter sieht nur den Pfad: der Rahmen setzt dabei nichts zurück).
  const wunsch = new URLSearchParams(suche).get("reiter");
  const wunschBereich = wunsch === "konten" ? "fahrplan" : wunsch;
  const reiter: Reiter = istReiter(wunschBereich) && !(wunschBereich === "unterschriften" && akte?.eingeschraenkt) ? wunschBereich : "stand";
  const haupt = hauptVon(reiter);

  const laden = useCallback(async (leise = false): Promise<boolean> => {
    if (!ref) { setFehlerText("In der Adresse fehlt die Referenz des Auftrags."); setZustand("fehler"); return false; }
    if (!leise) setZustand("laedt");
    try {
      const r = await api(`/agent/global/auftraege/${encodeURIComponent(ref)}`);
      const gelesen = r.ok ? akteLesen(r.json) : null;
      if (gelesen) { setAkte(gelesen); setZustand("ok"); setGeladenUm(uhrJetzt()); return true; }
      if (leise) return false; // Das leise Nachladen darf eine offene Akte nie gegen eine Fehlerseite tauschen.
      if (r.status === 403) setZustand("kein_zugriff");
      else if (r.status === 404) { setFehlerText(String(r.json?.error || "")); setZustand("nicht_da"); }
      else { setFehlerText(String(r.json?.error || (r.ok ? "Die Antwort des Servers enthält keinen Auftrag." : ""))); setZustand("fehler"); }
    } catch {
      if (!leise) { setFehlerText("Keine Verbindung zum Server."); setZustand("fehler"); }
    }
    return false;
  }, [ref]);
  useEffect(() => { void laden(); }, [laden]);
  // Von einer Akte zur nächsten (dieselbe Seite, andere Referenz): nichts aus der vorigen Akte stehen lassen.
  useEffect(() => { setStelle(null); setGruendung(null); setGruendungOffen(false); setLaeuft(null); setKonten(null); setBesucht([]); }, [ref]);
  // Ein Bereich, der einmal offen war, bleibt stehen (ausgeblendet) — so überlebt jede Eingabe den Wechsel.
  useEffect(() => { setBesucht((b) => (b.includes(reiter) ? b : [...b, reiter])); }, [reiter, ref]);
  const war = (k: Reiter) => reiter === k || besucht.includes(k);

  // Die Zahl „Konten“: dieselbe Auskunft, die auch die Konto-Karten lesen. In der beschränkten Sicht gibt es sie nicht.
  const kontenDa = zustand === "ok" && !!akte && !akte.eingeschraenkt;
  const kontenLaden = useCallback(async () => {
    try {
      const r = await api(`${basis}/konto-mail`);
      setKonten(r.ok && r.json?.status ? { airwallex: r.json.status.airwallex, mercury: r.json.status.mercury, mercuryFrei: !!r.json.mercuryFrei } : "fehler");
    } catch { setKonten("fehler"); }
  }, [basis]);
  useEffect(() => { if (kontenDa) void kontenLaden(); }, [kontenDa, kontenLaden]);

  const tun: Tun = useCallback(async (schluessel, pfad, wahl) => {
    setLaeuft(schluessel);
    setStelle(null);
    const zeigen = (art: "gut" | "fehler", text: string, netz = false) => {
      stelleNr.current += 1;
      setStelle({ schluessel, art, text, n: stelleNr.current });
      if (art === "gut") { melden(text); return; }
      // E-607: Ein Fehler steht am Knopf bzw. im Dialog, und die Seite rollt hin. Die Meldung am Bildrand kommt nur dazu, wenn das
      // Netz weg war oder die Stelle gerade nicht zu sehen ist (anderer Reiter offen) — am Handy deckte sie sonst die Knöpfe oben zu.
      window.setTimeout(() => {
        const zuSehen = Array.from(document.querySelectorAll<HTMLElement>(".r-global-akte-fehler")).some((e) => e.getClientRects().length > 0);
        const imDialog = !!document.querySelector(".r-global-akte-dialog");
        if (!zuSehen || (netz && !imDialog)) melden(text, "fehler");
      }, 120);
    };
    try {
      const r = await api(`${basis}${pfad}`, { method: wahl.method ?? "POST", body: wahl.method === "DELETE" ? undefined : JSON.stringify(wahl.body ?? {}) });
      if (!r.ok) { zeigen("fehler", `${wahl.fehlerTitel ?? "Nicht gespeichert"}: ${String(r.json?.error || statusSatz(r.status))}`); return false; }
      if (wahl.lokal) setAkte((a) => (a ? wahl.lokal!(a) : a));
      const vomServer = String(r.json?.meldung ?? "").trim();
      zeigen("gut", vomServer && !nurAllgemein(wahl.gut, vomServer) ? satzAus(wahl.gut, vomServer, true) : satzAus(wahl.gut, wahl.gutText ?? ""));
      void laden(true);
      return true;
    } catch {
      zeigen("fehler", `${wahl.fehlerTitel ?? "Nicht gespeichert"}: ${statusSatz(0)}`, true);
      return false;
    } finally { setLaeuft(null); }
  }, [basis, laden, melden]);
  // E-607: Eine Rückmeldung am Knopf bleibt stehen, bis man dort weitermacht oder den Reiter wechselt (vorher verschwand sie nach
  // Sekunden, und alles darunter sprang).
  const meldungWeg = useCallback((schluessel?: string) => setStelle((s) => (s && (!schluessel || s.schluessel === schluessel) ? null : s)), []);
  useEffect(() => { setStelle((s) => (s?.art === "gut" ? null : s)); }, [reiter]);

  const aktualisieren = async () => {
    setFrischLaeuft(true);
    const ok = await laden(true);
    if (akte && !akte.eingeschraenkt) { void kontenLaden(); setKontenRunde((n) => n + 1); }
    setWerteRunde((n) => n + 1);
    setFrischLaeuft(false);
    melden(ok ? `Die Akte ist aktuell – Stand ${uhrJetzt()} Uhr.` : "Neu laden ging gerade nicht. Du siehst den letzten Stand — bitte gleich noch einmal.", ok ? "gut" : "fehler");
  };

  // ── Bereich wechseln ──────────────────────────────────────────────────────
  // Klick = neuer Eintrag im Verlauf des Browsers (Zurück geht einen Bereich zurück); Pfeiltasten und Rundgang ersetzen nur.
  const rollZiel = useRef<string | null>(null);
  const eigenerWechsel = useRef(false);
  const rollen = useCallback(() => {
    const z = rollZiel.current;
    rollZiel.current = null;
    if (z) document.querySelector<HTMLElement>(z)?.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" });
  }, []);
  const setReiter = useCallback((k: Reiter, art: "neu" | "ersetzen" = "neu") => {
    if (k === reiter) { rollen(); return; }
    eigenerWechsel.current = true;
    navigate(`/agent/global/${encodeURIComponent(ref)}${k === "stand" ? "" : `?reiter=${k}`}`, { replace: art === "ersetzen" });
  }, [navigate, ref, reiter, rollen]);
  /** Aus den Kacheln und „Als Nächstes“: Bereich öffnen und zur genannten Stelle rollen — sonst zu den Reitern bzw. Unter-Reitern. */
  const bereichOeffnen = (k: Reiter, ziel?: string) => {
    rollZiel.current = ziel ?? (hauptVon(k) === "gruendung" ? "#gl-unter-gruendung" : ".r-global-akte-platz");
    setReiter(k);
  };
  // Welcher Bereich sich in einem Reiter öffnet: der zuletzt benutzte; beim ersten Mal der, in dem etwas zu tun ist.
  const zuletztIn = useRef<Partial<Record<Haupt, Reiter>>>({});
  useEffect(() => { zuletztIn.current[hauptVon(reiter)] = reiter; }, [reiter]);
  const hauptOeffnen = (h: Haupt, art: "neu" | "ersetzen" = "neu") => {
    if (h === haupt) return;
    const erster = HAUPT.find((x) => x.k === h)!.bereiche[0];
    const start: Reiter = h === "gruendung" && gruendung && (gruendung.fertig || gruendung.bestand) ? "fahrplan" : erster;
    const zuletzt = zuletztIn.current[h];
    setReiter(zuletzt && !(zuletzt === "unterschriften" && akte?.eingeschraenkt) ? zuletzt : start, art);
  };
  // Nach dem Wechsel: hinrollen, wohin der Klick wollte. Kam der Wechsel vom Browser („Zurück“, Wischgeste), beginnt der Bereich an
  // seinem Anfang, wenn die Reiter schon aus dem Bild sind — nie mitten im vorigen Bereich; der Fokus steht dann auf dem Reiter.
  const erstesMal = useRef(true);
  useEffect(() => {
    const eigen = eigenerWechsel.current;
    eigenerWechsel.current = false;
    if (erstesMal.current) { erstesMal.current = false; return; }
    if (rollZiel.current) { rollen(); return; }
    if (eigen) return;
    const platz = document.querySelector<HTMLElement>(".r-global-akte-platz");
    if (platz && (platz.getBoundingClientRect().top < 0 || platz.getBoundingClientRect().top > window.innerHeight - 120)) platz.scrollIntoView({ block: "start", behavior: "auto" });
    const a = document.activeElement as HTMLElement | null;
    if (!a || a === document.body || a.getClientRects().length === 0) document.getElementById(`gl-haupt-${hauptVon(reiter)}`)?.focus({ preventScroll: true });
  }, [reiter, rollen]);
  // Ein Link auf einen Bereich (z. B. aus dem Auftrag „Gründung bestellen“): einmal nach dem Laden dorthin rollen.
  const verlinkt = useRef("");
  useEffect(() => {
    if (zustand !== "ok" || !wunsch || verlinkt.current === ref) return;
    verlinkt.current = ref;
    if (reiter === "stand") return;
    const ziel = wunsch === "konten" ? ".gl-ab-konten" : hauptVon(reiter) === "gruendung" ? "#gl-unter-gruendung" : ".r-global-akte-platz";
    const t = window.setTimeout(() => document.querySelector<HTMLElement>(ziel)?.scrollIntoView({ block: "start", behavior: "auto" }), 60);
    return () => window.clearTimeout(t);
  }, [zustand]); // eslint-disable-line react-hooks/exhaustive-deps
  // Der gewählte Reiter steht in der (am Handy wischbaren) Leiste immer im Bild.
  useEffect(() => {
    for (const el of [document.getElementById(`gl-haupt-${haupt}`), document.getElementById(`gl-reiter-${reiter}`)]) {
      const leiste = el?.parentElement;
      if (!el || !leiste || leiste.scrollWidth <= leiste.clientWidth + 1) continue;
      leiste.scrollTo({ left: Math.max(0, el.offsetLeft - (leiste.clientWidth - el.offsetWidth) / 2), behavior: ohneBewegung() ? "auto" : "smooth" });
    }
  }, [haupt, reiter, zustand]);

  // Pfeiltasten wechseln den Reiter UND nehmen den Fokus mit (Muster für Reiter nach WAI-ARIA). Der Fokus folgt in einem Effekt nach
  // dem Neuzeichnen — nicht über requestAnimationFrame, das in einem Fenster im Hintergrund gar nicht läuft.
  const fokusFolgt = useRef<"haupt" | "unter" | null>(null);
  const tasteZiel = (e: KeyboardEvent<HTMLDivElement>, i: number, n: number): number => {
    const z = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (z >= 0) e.preventDefault();
    return z;
  };
  const hauptTaste = (e: KeyboardEvent<HTMLDivElement>) => {
    const z = tasteZiel(e, HAUPT.findIndex((h) => h.k === haupt), HAUPT.length);
    if (z >= 0 && HAUPT[z].k !== haupt) { fokusFolgt.current = "haupt"; hauptOeffnen(HAUPT[z].k, "ersetzen"); }
  };
  const unterTaste = (e: KeyboardEvent<HTMLDivElement>, liste: Reiter[]) => {
    const z = tasteZiel(e, liste.indexOf(reiter), liste.length);
    if (z >= 0 && liste[z] !== reiter) { fokusFolgt.current = "unter"; setReiter(liste[z], "ersetzen"); }
  };
  useEffect(() => {
    if (!fokusFolgt.current) return;
    const id = fokusFolgt.current === "haupt" ? `gl-haupt-${haupt}` : `gl-reiter-${reiter}`;
    fokusFolgt.current = null;
    document.getElementById(id)?.focus({ preventScroll: true });
  }, [haupt, reiter]);

  // E-607: Der Rundgang geht mit. Zeigt ein Schritt auf etwas in einem anderen Reiter, öffnet die Akte diesen Reiter (der Rundgang
  // wartet bis zu vier Sekunden auf sein Ziel). Nach dem Rundgang steht wieder der Bereich da, in dem man angefangen hat.
  const reiterJetzt = useRef(reiter); reiterJetzt.current = reiter;
  const setReiterJetzt = useRef(setReiter); setReiterJetzt.current = setReiter;
  useEffect(() => {
    if (typeof MutationObserver === "undefined") return;
    let vorher: Reiter | null = null;
    let schritt: MutationObserver | null = null;
    const folgen = () => {
      const k = bereichVomZiel(document.querySelector<HTMLElement>(".ru-karte")?.dataset.ziel ?? "");
      if (k && k !== reiterJetzt.current) { rollZiel.current = null; setReiterJetzt.current(k, "ersetzen"); }
    };
    const pruefen = () => {
      const ru = document.querySelector<HTMLElement>("body > .ru");
      if (ru && !schritt) {
        vorher = reiterJetzt.current;
        schritt = new MutationObserver(folgen);
        schritt.observe(ru, { subtree: true, attributes: true, attributeFilter: ["data-ziel"] });
        folgen();
      } else if (!ru && schritt) {
        schritt.disconnect(); schritt = null;
        if (vorher && vorher !== reiterJetzt.current) setReiterJetzt.current(vorher, "ersetzen");
        vorher = null;
      }
    };
    const da = new MutationObserver(pruefen);
    da.observe(document.body, { childList: true });
    pruefen();
    return () => { da.disconnect(); schritt?.disconnect(); };
  }, []);

  const telefonEintragen = () => { setTelWunsch((n) => n + 1); bereichOeffnen("kontakt"); };

  // E-567: Der Rundgang zeigt nur auf das, was DIESE Akte hat (kein Schritt ins Leere). Beschränkte Sicht (Back Office): ZIP,
  // Unterschriften und „Auftrag abschließen“ gibt es dort nicht. Auftrag aus einem Angebot: An der Stelle des Stichtags steht der
  // Block „Individualangebot“ — der Schritt erklärt genau das und zeigt deshalb dorthin (ebenso der Schritt zum Angebot). Die Texte
  // bleiben. Fest gemerkt (useMemo): Der Rundgang misst bei jeder neuen Liste neu und rollte sonst bei jedem Neuzeichnen.
  const beschraenkt = !!akte?.eingeschraenkt;
  const mitAngebot = !!akte?.angebot;
  const rundgangSchritte = useMemo(() => RUNDGAENGE.globalAkte.schritte
    .filter((s) => !(beschraenkt && s.ziel && NUR_VOLLE_SICHT.includes(s.ziel)))
    .map((s) => (mitAngebot && (s.ziel === ".gl-ab-stichtag" || (!s.ziel && s.titel.startsWith("Auftrag aus einem Angebot"))) ? { ...s, ziel: ".gl-ab-angebot" } : s)),
  [beschraenkt, mitAngebot]);

  if (zustand !== "ok" || !akte) {
    return (
      <div className={`on-seite r-global-akte-raum${neuerRahmen ? "" : " im-alten-rahmen"}`} data-fiaon="global-akte">
        <div className="r-global-akte-ortzeile"><Link href="/agent/global" className="r-global-akte-zurueck"><Pfeil links />Alle Global-Aufträge</Link></div>
        {zustand === "laedt" && (
          <div className="r-global-akte-laedt" aria-busy="true" aria-label="Die Akte wird geladen">
            <div className="on-skelett r-global-akte-skelett-titel" />
            <div className="r-global-akte-skelett-reihe">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="on-skelett" />)}</div>
            <div className="on-skelett r-global-akte-skelett-reiter" />
            <div className="on-skelett r-global-akte-skelett-platz" />
          </div>
        )}
        {zustand === "kein_zugriff" && (
          <div className="r-global-akte-still" role="status">
            <b>Dieser Auftrag liegt bei jemand anderem.</b>
            <p>Diese Akte sehen nur die zuständige Person, die Leitung und das Back Office. Hat sich das Unternehmen bei dir gemeldet, gib es an die zuständige Person weiter.</p>
            <Link href="/agent/global" className="on-leise-knopf">Zur Liste</Link>
          </div>
        )}
        {zustand === "nicht_da" && (
          <div className="r-global-akte-still" role="status">
            <b>Zu dieser Referenz gibt es keinen Global-Auftrag.</b>
            <p>{fehlerText || "Vielleicht ist der Link alt oder unvollständig."} In der Liste findest du alle Aufträge, für die du zuständig bist.</p>
            <Link href="/agent/global" className="on-leise-knopf">Zur Liste</Link>
          </div>
        )}
        {zustand === "fehler" && (
          <div className="r-global-akte-still" role="alert">
            <b>Die Akte lässt sich gerade nicht laden.</b>
            <p>{fehlerText || "Der Server hat nicht geantwortet."} Es ist nichts verloren.</p>
            <button type="button" className="on-knopf" onClick={() => void laden()}>Noch einmal laden</button>
          </div>
        )}
      </div>
    );
  }

  const werk: Werk = { akte, tun, laeuft, heute, frisch: () => void laden(true), stelle, meldungWeg };
  // E-554 Nachbesserung: In der beschränkten Sicht (Back Office, Gründungs-Weg) gibt es den Bereich „Unterschriften“ nicht —
  // dort unterschreibt FIAON (Statement of Organizer); das bleibt bei der zuständigen Person und der Leitung.
  const reiterListe = akte.eingeschraenkt ? REITER.filter(([k]) => k !== "unterschriften") : REITER;
  const erlaubt = (h: Haupt) => HAUPT.find((x) => x.k === h)!.bereiche.filter((k) => reiterListe.some(([r]) => r === k));
  const offeneUnterlagen = akte.unterlagen.filter((u) => !u.vorhanden).length;
  const offeneFristen = akte.fristen.filter((f) => !f.erledigt);
  const ueberfaellig = offeneFristen.some((f) => (tageBis(f.faelligAm, heute) ?? 1) < 0);
  const verlaufAnzahl = akte.verlaufAlles.length || akte.verlauf.length + akte.notizen.length;
  // Kleine Marke am Reiter: was dort wartet. Der Punkt trägt die Farbe, das Wort sagt es.
  const hauptMarke: Record<Haupt, [text: string, punkt: string]> = {
    ueberblick: ["", ""], gruendung: gruendungOffen ? ["heute", "warn"] : ueberfaellig ? ["überfällig", "rot"] : ["", ""],
    dokumente: offeneUnterlagen ? [offeneUnterlagen === 1 ? "1 fehlt" : `${offeneUnterlagen} fehlen`, "warn"] : ["", ""],
    verlauf: verlaufAnzahl ? [String(verlaufAnzahl), ""] : ["", ""], kontakt: akte.kontakt.telefon ? ["", ""] : ["Telefon fehlt", "warn"],
  };
  const marke: Partial<Record<Reiter, [text: string, punkt: string]>> = {
    gruendung: gruendungOffen ? ["heute", "warn"] : gruendung?.fertig ? ["bestellt", "gruen"] : gruendung?.bestand ? ["entfällt", "still"] : gruendung?.startAb ? [`ab ${tagText(gruendung.startAb)}`, "still"] : undefined,
    gesellschaft: ueberfaellig ? [`${offeneFristen.length} offen`, "rot"] : offeneFristen.length ? [`${offeneFristen.length} offen`, "warn"] : undefined,
    dokumente: offeneUnterlagen ? [offeneUnterlagen === 1 ? "1 fehlt" : `${offeneUnterlagen} fehlen`, "warn"] : undefined,
  };
  /** Die Unter-Reiter eines Reiters (nur, wo mehrere Bereiche darin stecken). */
  const unterReiter = (h: Haupt, name: string) => {
    const liste = reiterListe.filter(([k]) => erlaubt(h).includes(k));
    if (liste.length < 2) return null;
    return (
      <div className="r-global-akte-unter-reiter" id={`gl-unter-${h}`} role="tablist" aria-label={name} onKeyDown={(e) => unterTaste(e, liste.map(([k]) => k))}>
        {liste.map(([k, t]) => (
          <button key={k} type="button" role="tab" id={`gl-reiter-${k}`} className={reiter === k ? "an" : ""} data-reiter={k}
                  aria-selected={reiter === k} aria-controls={`gl-panel-${k}`} tabIndex={reiter === k ? 0 : -1} onClick={() => setReiter(k)}>
            {t}{marke[k] && <em><i className={`on-punkt-farbe ${marke[k]![1]}`} aria-hidden="true" />{marke[k]![0]}</em>}
          </button>
        ))}
      </div>
    );
  };
  const nachStation = () => { void laden(true); if (!akte.eingeschraenkt) { void kontenLaden(); setKontenRunde((n) => n + 1); } };

  return (
    <div key={akte.ref} className={`on-seite r-global-akte-raum${neuerRahmen ? "" : " im-alten-rahmen"}`} data-fiaon="global-akte">
      <Kopf {...werk} geladenUm={geladenUm} frischLaeuft={frischLaeuft} aktualisieren={() => void aktualisieren()} telefonEintragen={telefonEintragen} />
      <Kacheln akte={akte} heute={heute} gruendung={gruendung} gruendungOffen={gruendungOffen} konten={konten} oeffnen={bereichOeffnen} />

      <div className="r-global-akte-platz">
        <div className="r-global-akte-reiter" role="tablist" aria-label="Reiter der Akte" onKeyDown={hauptTaste}>
          {HAUPT.map(({ k: h, titel }) => {
            const einer = erlaubt(h).length === 1 ? erlaubt(h)[0] : undefined;
            const [text, ton] = hauptMarke[h];
            return (
              <button key={h} type="button" role="tab" id={`gl-haupt-${h}`} className={haupt === h ? "an" : ""} data-fiaon={`akte-reiter-${h}`} data-reiter={einer}
                      aria-selected={haupt === h} aria-controls={`gl-inhalt-${h}`} tabIndex={haupt === h ? 0 : -1} onClick={() => hauptOeffnen(h)}>
                {titel}{text && <em>{ton && <i className={`on-punkt-farbe ${ton}`} aria-hidden="true" />}{text}</em>}
              </button>
            );
          })}
        </div>

        <div className="r-global-akte-inhalt">
          <section className="r-global-akte-tafel" role="tabpanel" id="gl-inhalt-ueberblick" aria-labelledby="gl-haupt-ueberblick" hidden={haupt !== "ueberblick"}>
            <BereichKopf titel="Überblick" satz={REITER_SATZ.stand} />
            <div className="r-global-akte-ueberblick" id="gl-panel-stand">
              <div className="r-global-akte-spalte">
                <EtappenAbschnitt {...werk} /><SchrittAbschnitt {...werk} />
                {/* E-268: Ein Individualangebot hat keinen Stichtag, sondern Teile und eine Frist mit Erstattungszusage. */}
                {akte.angebot ? <AngebotAbschnitt {...werk} /> : <StichtagAbschnitt {...werk} />}
                {!akte.eingeschraenkt && <AbschlussAbschnitt {...werk} />}
              </div>
              <div className="r-global-akte-spalte">
                <AufEinenBlick akte={akte} />
                <NichtZusagen akte={akte} />
              </div>
            </div>
          </section>

          <section className="r-global-akte-tafel" role="tabpanel" id="gl-inhalt-gruendung" aria-labelledby="gl-haupt-gruendung" hidden={haupt !== "gruendung"}>
            {/* E-606: die beiden Antrags-Mails, ganz oben; nicht in der beschränkten Sicht (Back Office). */}
            {!akte.eingeschraenkt && (war("gruendung") || war("fahrplan") || war("gesellschaft")) && (
              <div className="r-global-akte-block gl-ab-konten" data-fiaon="akte-konten">
                <h3>Konten &amp; Karten</h3>
                {!akte.eingeschraenkt && <KontoKnoepfe key={kontenRunde} basis={`/api/fiaon${basis}`} ton="office" onGesendet={() => { void laden(true); void kontenLaden(); setWerteRunde((n) => n + 1); }} />}
                {/* E-690: jedes Feld im Antrag erklärt, ein Klick schickt dem Kunden die Hilfe. */}
                <KontoHilfe basis={`/api/fiaon${basis}`} onGeschickt={() => void laden(true)} />
              </div>
            )}
            {unterReiter("gruendung", "Bereiche in Gründung & Fahrplan")}
            <div className="r-global-akte-panel" role="tabpanel" id="gl-panel-gruendung" aria-labelledby="gl-reiter-gruendung" hidden={reiter !== "gruendung"}>
              <BereichKopf titel="Gründung bestellen" satz={REITER_SATZ.gruendung} />
              <GlobalGruendung basis={basis} sichtbar={reiter === "gruendung"} onStand={setGruendungOffen} onSicht={setGruendung} frisch={() => void laden(true)} />
            </div>
            <div className="r-global-akte-panel" role="tabpanel" id="gl-panel-fahrplan" aria-labelledby="gl-reiter-fahrplan" hidden={reiter !== "fahrplan"}>
              <BereichKopf titel="Fahrplan & Werte" satz={REITER_SATZ.fahrplan} />
              {war("fahrplan") && <FahrplanAbschnitt basis={basis} akte={akte} frisch={nachStation} sichtbar={reiter === "fahrplan"} anstoss={werteRunde} />}
            </div>
            <div className="r-global-akte-panel" role="tabpanel" id="gl-panel-gesellschaft" aria-labelledby="gl-reiter-gesellschaft" hidden={reiter !== "gesellschaft"}>
              <BereichKopf titel="Gesellschaft & Pflichten" satz={REITER_SATZ.gesellschaft} />
              <GesellschaftAbschnitt {...werk} /><FristenAbschnitt {...werk} />
            </div>
          </section>

          <section className="r-global-akte-tafel" role="tabpanel" id="gl-inhalt-dokumente" aria-labelledby="gl-haupt-dokumente" hidden={haupt !== "dokumente"}>
            {unterReiter("dokumente", "Bereiche in Dokumente")}
            <div className="r-global-akte-panel zwei" role="tabpanel" id="gl-panel-dokumente" aria-labelledby={akte.eingeschraenkt ? "gl-haupt-dokumente" : "gl-reiter-dokumente"} hidden={reiter !== "dokumente"}>
              <BereichKopf titel="Dokumente" satz={REITER_SATZ.dokumente} />
              <DokumenteAbschnitt {...werk} basis={basis} />
            </div>
            {!akte.eingeschraenkt && (
              <div className="r-global-akte-panel" role="tabpanel" id="gl-panel-unterschriften" aria-labelledby="gl-reiter-unterschriften" hidden={reiter !== "unterschriften"}>
                <BereichKopf titel="Unterschriften" satz={REITER_SATZ.unterschriften} />
                {war("unterschriften") && <UnterschriftenAbschnitt basis={basis} sichtbar={reiter === "unterschriften"} anstoss={werteRunde} frisch={() => void laden(true)} />}
              </div>
            )}
          </section>

          <section className="r-global-akte-tafel" role="tabpanel" id="gl-inhalt-verlauf" aria-labelledby="gl-haupt-verlauf" hidden={haupt !== "verlauf"}>
            <BereichKopf titel="Verlauf" satz={REITER_SATZ.verlauf} />
            <div className="r-global-akte-panel verlauf" id="gl-panel-verlauf"><VerlaufAbschnitt {...werk} /></div>
          </section>

          <section className="r-global-akte-tafel" role="tabpanel" id="gl-inhalt-kontakt" aria-labelledby="gl-haupt-kontakt" hidden={haupt !== "kontakt"}>
            <BereichKopf titel="Kontakt & Vertrag" satz={REITER_SATZ.kontakt} />
            <div className="r-global-akte-panel zwei" id="gl-panel-kontakt"><KontaktAbschnitt {...werk} telWunsch={telWunsch} /></div>
          </section>

          <button type="button" className="r-global-akte-hoch" onClick={() => {
            document.querySelector<HTMLElement>(".r-global-akte-platz")?.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" });
            document.getElementById(`gl-haupt-${haupt}`)?.focus({ preventScroll: true });
          }}><Pfeil links />Nach oben zu den Reitern</button>
        </div>
      </div>
      <Rundgang raum="global-akte" titel={RUNDGAENGE.globalAkte.titel} schritte={rundgangSchritte} />
    </div>
  );
}

/** Ein Satz, was dieser Bereich ist. Der Name steht schon im Reiter — als Überschrift liest ihn nur der Bildschirmleser. */
function BereichKopf({ titel, satz }: { titel: string; satz: string }) {
  return <header className="r-global-akte-bereich-kopf"><h2>{titel}</h2><p>{satz}</p></header>;
}

// ═══ (a) DER KOPF ════════════════════════════════════════════════════════════
/** EIN Satz, was jetzt dran ist — nur aus dem, was der Server geschickt hat. */
function jetztSatz(a: GlobalAkte): string {
  if (a.status === "offen") return "Wartet auf die Zahlung des Kunden. Mit dem Zahlungseingang beginnt die Arbeit.";
  if (a.status === "bezahlt") return "Bezahlt — der Auftrag ist noch nicht gestartet.";
  if (a.status === "abgeschlossen") return "Abgeschlossen. Dokumente und Kalender bleiben für den Kunden sichtbar.";
  if (a.status === "storniert") return "Storniert. Hier ist nichts mehr zu tun.";
  const e = a.etappen.find((x) => x.nr === a.etappe);
  if (a.etappe <= 0 || !e) return "In Arbeit · noch vor Etappe 1 — der Auftrag ist angelegt.";
  if (a.etappe >= 5) return "In Arbeit · alle vier Etappen sind geschafft.";
  return `In Arbeit · Etappe ${a.etappe} von 4: ${e.titel}${e.seit ? ` (seit ${tagText(e.seit)})` : ""}.`;
}

function Kopf({ akte, tun, laeuft, stelle, geladenUm, frischLaeuft, aktualisieren, telefonEintragen }: Werk & {
  geladenUm: string; frischLaeuft: boolean; aktualisieren: () => void; telefonEintragen: () => void;
}) {
  const fragen = useRueckfrage();
  const melden = useAkteMeldung();
  const k = akte.kontakt;
  const name = [k.anrede, k.vorname, k.nachname].filter(Boolean).join(" ");
  const zugangSenden = async () => {
    if (!(await fragen({
      titel: "Zugang an den Kunden senden?",
      text: `${name || "Der Kunde"} bekommt eine E-Mail mit einem frischen Link zu „Mein Auftrag“${k.email ? ` an ${k.email}` : ""}.`,
      folge: "Der alte Link bleibt gültig, bis er abläuft. Nutze das, wenn der Kunde seinen Link nicht mehr findet oder er abgelaufen ist.",
      ja: "Zugang senden",
    }))) return;
    await tun("zugang", "/zugang-senden", { gut: "Zugang ist unterwegs", gutText: "Die E-Mail mit dem Link ist an den Kunden gegangen.", fehlerTitel: "Nicht gesendet" });
  };
  const vorStart = !!akte.widerruf && !akte.widerruf.sofortBeginn && berlinTag() < akte.widerruf.startAb;
  // „Akte als ZIP“: der Link bleibt ein Link; der Klick holt die Datei selbst, damit ein Server-Fehler einen Satz bekommt (vorher
  // brach der Download still ab). Mit gedrückter Taste (neuer Tab) geht der Browser seinen eigenen Weg.
  const [zip, setZip] = useState<"" | "laeuft" | "gut" | "fehler">("");
  const [zipText, setZipText] = useState("");
  const zipHolen = async (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (zip === "laeuft") return;
    const adresse = e.currentTarget.href;
    setZip("laeuft"); setZipText("");
    let grund = statusSatz(0).replace(" Es wurde nichts gespeichert.", ""), netz = true;
    try {
      const antwort = await fetch(adresse, { credentials: "include" });
      netz = false;
      if (antwort.ok) {
        const name = decodeURIComponent(/filename\*?=(?:UTF-8'')?"?([^";]+)/i.exec(antwort.headers.get("content-disposition") ?? "")?.[1] ?? `Akte-${akte.ref}.zip`);
        const url = URL.createObjectURL(await antwort.blob());
        const a = document.createElement("a");
        a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        setZip("gut"); setZipText("Die Akte liegt in deinen Downloads."); melden("Die Akte ist heruntergeladen.");
        return;
      }
      const json = await antwort.json().catch(() => null);
      grund = String(json?.error || (antwort.status === 403 ? statusSatz(403) : antwort.status === 404 ? "Der Server findet diese Akte nicht." : `Der Server meldet Fehler ${antwort.status}. Bitte gleich noch einmal.`));
    } catch { /* keine Verbindung — der Satz oben gilt */ }
    setZip("fehler"); setZipText(`Akte als ZIP ging nicht: ${grund}`);
    if (netz) melden(`Akte als ZIP ging nicht: ${grund}`, "fehler");
  };
  // Gesperrte Knöpfe sagen, warum — sichtbar, nicht nur im Tooltip.
  const gruende: string[] = [];
  if (!k.telefon && akte.eingeschraenkt) gruende.push("Anrufen: Im Auftrag steht keine Telefonnummer.");
  if (!k.telefon && !akte.eingeschraenkt) gruende.push("Im Auftrag steht keine Telefonnummer — „Telefon eintragen“ öffnet das Feld unter „Kontakt & Vertrag“.");
  if (!k.email) gruende.push(akte.eingeschraenkt ? "E-Mail: Im Auftrag steht keine E-Mail-Adresse." : "E-Mail und Zugang senden: Im Auftrag steht keine E-Mail-Adresse.");
  if (!akte.eingeschraenkt && !akte.kundenLink) gruende.push("Kundenansicht: Der Server hat keinen Link zur Kundenansicht mitgegeben.");
  const person = [k.vorname, k.nachname].filter(Boolean).join(" ");

  return (
    <header className="r-global-akte-kopf">
      <div className="r-global-akte-ortzeile">
        <Link href="/agent/global" className="r-global-akte-zurueck"><Pfeil links />Alle Global-Aufträge</Link>
        <span className="r-global-akte-ref">{akte.ref}</span>
        <span className="r-global-akte-zeit">Stand {geladenUm} Uhr</span>
        <button type="button" className="r-global-akte-neu" disabled={frischLaeuft} onClick={aktualisieren}>{frischLaeuft ? "Lädt …" : "Aktualisieren"}</button>
      </div>
      <div className="r-global-akte-kopf-reihe">
      <div className="r-global-akte-kopf-text">
        <h1 className="on-titel r-global-akte-name">{akte.firma.name}</h1>
        <p className="on-unter r-global-akte-satz">{person && person !== akte.firma.name ? `${person} · ` : ""}{jetztSatz(akte)}</p>
        {/* Nur, was besonders ist — Status, Zahlung, Preis und Sitz stehen im Überblick unter „Auf einen Blick“. */}
        <div className="r-global-akte-chips">
          {akte.sprache === "en" && <span className="on-marke-chip"><i className="on-punkt-farbe still" aria-hidden="true" />Kunde liest Englisch</span>}
          {akte.auftraggeber === "privat" && <span className="on-marke-chip"><i className="on-punkt-farbe still" aria-hidden="true" />Privatperson</span>}
          {/* E-196: im Auftrag angekreuzt — Einzelheiten unter „Kontakt & Vertrag“ › Vertrag und Rechnung. */}
          {akte.jahresbetreuung.gebucht && <span className="on-marke-chip"><i className="on-punkt-farbe gruen" aria-hidden="true" />{JAHRESBETREUUNG_MARKE}</span>}
          {akte.widerruf && (akte.widerruf.sofortBeginn
            ? <span className="on-marke-chip"><i className="on-punkt-farbe still" aria-hidden="true" />{`Widerruf bis ${tagText(akte.widerruf.fristEnde)} · sofort beginnen`}</span>
            : <span className="on-marke-chip"><i className={`on-punkt-farbe ${vorStart ? "warn" : "still"}`} aria-hidden="true" />{`Widerruf bis ${tagText(akte.widerruf.fristEnde)} · Start ab ${tagText(akte.widerruf.startAb)}`}</span>)}
        </div>
        {vorStart && <p className="r-global-akte-warnzeile"><i className="on-punkt-farbe warn" aria-hidden="true" />Noch nichts beantragen und keine Gebühren auslösen — der Auftrag startet am {tagText(akte.widerruf!.startAb)} von selbst.</p>}
      </div>
      <div className="r-global-akte-kopf-tun">
      <div className="gl-knoepfe">
        {k.telefon
          ? <a className="on-knopf" href={telLink(k.telefon)}>Anrufen</a>
          : !akte.eingeschraenkt
            ? <button type="button" className="on-knopf" onClick={telefonEintragen}>Telefon eintragen</button>
            : <button type="button" className="on-knopf" disabled>Anrufen</button>}
        {k.email
          ? <a className="on-leise-knopf" href={`mailto:${k.email}`}>E-Mail</a>
          : <button type="button" className="on-leise-knopf" disabled>E-Mail</button>}
        {/* 22.10.2026: die vollständige Akte als ZIP (Verträge, alle Rechnungen der Person, Vollmachten, Tresor, Verzeichnis). */}
        {/* E-554 Nachbesserung: ZIP, Kundenansicht und Zugang gibt es in der beschränkten Sicht (Back Office) nicht. */}
        {/* E-567/E-607: Antwortet der Server mit einem Fehler, bleibt der Tab im Office und der Satz steht unter den Knöpfen. */}
        {!akte.eingeschraenkt && <a className="pi-knopf still" href={`/api/fiaon/agent/global/auftraege/${encodeURIComponent(akte.ref)}/akte.zip`} data-fiaon="office-akte-zip" download onClick={(e) => void zipHolen(e)} aria-busy={zip === "laeuft" || undefined} title="Lädt die ganze Akte in einer Datei: Verträge, alle Rechnungen, Unterschriebenes, Tresor und ein Inhaltsverzeichnis.">{zip === "laeuft" ? "Packt die Akte …" : "Akte als ZIP"}</a>}
        {!akte.eingeschraenkt && (akte.kundenLink
          ? <a className="on-leise-knopf" href={akte.kundenLink} target="_blank" rel="noopener noreferrer" title="Zeigt in einem neuen Fenster genau das, was der Kunde auf „Mein Auftrag“ sieht.">Kundenansicht öffnen</a>
          : <button type="button" className="on-leise-knopf" disabled>Kundenansicht öffnen</button>)}
        {!akte.eingeschraenkt && <button type="button" className="on-leise-knopf" disabled={laeuft === "zugang" || !k.email} onClick={() => void zugangSenden()} title="Schickt dem Kunden per E-Mail einen frischen Link zu „Mein Auftrag“.">{laeuft === "zugang" ? "Sende …" : "Zugang senden"}</button>}
        {akte.zahlung.status === "offen" && akte.zahlung.zahlungsseite && <a className="r-global-akte-textlink" href={akte.zahlung.zahlungsseite} target="_blank" rel="noopener noreferrer">Zahlungsseite des Kunden <Pfeil /></a>}
      </div>
      {!akte.eingeschraenkt && <p className="r-global-akte-erklaert">ZIP = alle Papiere in einer Datei · Kundenansicht = so sieht es der Kunde · Zugang senden = neuer Link per E-Mail</p>}
      </div>
      </div>
      {(zip === "gut" || zip === "fehler") && <p className={zip === "fehler" ? "on-fehlertext" : "on-gut r-global-akte-gut"} role={zip === "fehler" ? "alert" : "status"}>{zip === "gut" && <Haken />}{zipText}</p>}
      {gruende.length > 0 && <ul className="r-global-akte-gruende">{gruende.map((g) => <li key={g}>{g}</li>)}</ul>}
      <StelleMeldung stelle={stelle} k="zugang" />
    </header>
  );
}

// ═══ (a2) DIE KACHELN ════════════════════════════════════════════════════════
/** Ein Wort je Konto-Mail — dieselbe Reihenfolge wie der Satz unter dem Knopf (kontoStatusSatz): eröffnet, gesendet, offen. */
const kontoWort = (s: KontoStatus | undefined, frei = true) => (s?.station?.status === "erledigt" ? "erledigt" : s?.gesendetAm ? "gesendet" : frei ? "offen" : "wartet");
function Kacheln({ akte, heute, gruendung, gruendungOffen, konten, oeffnen }: {
  akte: GlobalAkte; heute: string; gruendung: GruendungKurz | null; gruendungOffen: boolean; konten: KontenStand | "fehler" | null; oeffnen: (k: Reiter, ziel?: string) => void;
}) {
  const offene = [...akte.fristen].filter((f) => !f.erledigt).sort((a, b) => (a.faelligAm < b.faelligAm ? -1 : a.faelligAm > b.faelligAm ? 1 : 0));
  const naechsteFrist = offene[0] ?? null;
  const fristTon = naechsteFrist ? fristLage(naechsteFrist.faelligAm, heute) : null;
  const fehlend = akte.unterlagen.filter((u) => !u.vorhanden).length;
  const etappeNr = Math.max(0, Math.min(4, akte.etappe));
  const etappe = akte.etappen.find((e) => e.nr === akte.etappe);
  // „Als Nächstes“: Gründung heute → die nächste Frist, wenn sie drängt → der nächste Schritt des Kunden.
  const naechst = gruendungOffen
    ? { titel: "Gründung heute bestellen", text: "Dauer etwa 10 Minuten. Jedes Feld steht in der Anleitung — mit Kopieren-Knopf.", ziel: "gruendung" as Reiter, knopf: "Anleitung öffnen", wo: undefined as string | undefined }
    : naechsteFrist && fristTon && fristTon.ton !== "still"
      ? { titel: naechsteFrist.titel, text: `Frist ${tagText(naechsteFrist.faelligAm)}${fristTon.text ? ` · ${fristTon.text}` : ""}. Abhaken, sobald sie erledigt ist.`, ziel: "gesellschaft" as Reiter, knopf: "Zur Frist", wo: "#r-global-akte-fristen" }
      : akte.naechsterSchritt
        ? { titel: "Der Kunde ist dran", text: `„${akte.naechsterSchritt.text}“${akte.naechsterSchritt.bis ? ` · bis ${tagText(akte.naechsterSchritt.bis)}` : ""}`, ziel: "stand" as Reiter, knopf: "Schritt ansehen", wo: ".gl-ab-schritt" }
        : null;
  // Drängt nichts: ehrlich sagen, warum — nicht „Alles im Plan“, solange die Zahlung fehlt oder der Auftrag zu Ende ist.
  const ruhe = akte.status === "offen" ? ["Wartet auf die Zahlung", "Mit dem Zahlungseingang beginnt die Arbeit."]
    : akte.status === "abgeschlossen" ? ["Abgeschlossen.", "Hier ist nichts mehr zu tun."] : akte.status === "storniert" ? ["Storniert.", "Hier ist nichts mehr zu tun."]
    : ["Alles im Plan.", "Gerade drängt nichts. Was neu dazukommt, steht hier von selbst."];
  const kontenZahl = konten && konten !== "fehler" ? [kontoWort(konten.airwallex), kontoWort(konten.mercury, konten.mercuryFrei)] : null;
  const gr = gruendung;
  const gruendungZahl = !gr ? "…" : gr.fehler ? "—" : gr.fertig ? "Bestellt" : gr.bestand ? "Entfällt" : gr.startAb ? "Wartet" : !gr.bezahlt ? "Wartet" : gr.faellig ? "Heute" : "Offen";
  const gruendungText = !gr ? "Lädt den Stand …" : gr.fehler ? "Stand ließ sich nicht laden" : gr.fertig ? `eingereicht${gr.eingereichtAm ? ` am ${tagText(gr.eingereichtAm)}` : ""}`
    : gr.bestand ? "Übernahme — nichts gründen" : gr.startAb ? `Start ab ${tagText(gr.startAb)}` : !gr.bezahlt ? "erst nach der Zahlung" : gr.faellig ? "bitte heute bestellen" : "Anleitung ansehen";
  return (
    <div className="r-global-akte-kacheln">
      <section className="on-kennzahl blau r-global-akte-naechst" style={{ ["--i" as any]: 0 }} aria-label="Als Nächstes">
        <span>Als Nächstes</span>
        {naechst ? (
          <>
            <b className="r-global-akte-naechst-titel">{naechst.titel}</b>
            <small>{naechst.text}</small>
            <button type="button" className="r-global-akte-weiss" onClick={() => oeffnen(naechst.ziel, naechst.wo)}>{naechst.knopf} <Pfeil /></button>
          </>
        ) : (
          <>
            <b className="r-global-akte-naechst-titel">{ruhe[0]}</b>
            <small>{ruhe[1]}</small>
            {akte.status === "offen" && akte.zahlung.zahlungsseite && <a className="r-global-akte-weiss" href={akte.zahlung.zahlungsseite} target="_blank" rel="noopener noreferrer">Zahlungsseite öffnen <Pfeil /></a>}
          </>
        )}
      </section>
      <button type="button" className="on-kennzahl r-global-akte-kachel" style={{ ["--i" as any]: 1 }} onClick={() => oeffnen("stand", ".gl-ab-etappe")}
              aria-label={`Etappe ${etappeNr} von 4 — im Überblick zeigen`}>
        <span>Etappe</span>
        <b><Zahl n={etappeNr} /><em> von 4</em></b>
        <small>{akte.etappe >= 5 ? "alle Etappen geschafft" : etappe && akte.etappe > 0 ? etappe.titel : "noch vor Etappe 1"}</small>
        <i className="r-global-akte-kachel-fuss" aria-hidden="true">Überblick <Pfeil /></i>
      </button>
      <button type="button" className="on-kennzahl r-global-akte-kachel" style={{ ["--i" as any]: 2 }} onClick={() => oeffnen("dokumente")}
              aria-label={`${mehrzahl(fehlend, "Unterlage fehlt", "Unterlagen fehlen")} — Reiter Dokumente öffnen`}>
        <span>Unterlagen {fehlend > 0 && <i className="on-punkt-farbe warn" aria-hidden="true" />}</span>
        <b><Zahl n={fehlend} /><em>{fehlend === 1 ? " fehlt" : " fehlen"}</em></b>
        <small>{akte.unterlagen.length === 0 ? "keine Liste vom Server" : fehlend ? `von ${akte.unterlagen.length} Unterlagen` : "alles da"}</small>
        <i className="r-global-akte-kachel-fuss" aria-hidden="true">Dokumente <Pfeil /></i>
      </button>
      <button type="button" className="on-kennzahl r-global-akte-kachel" style={{ ["--i" as any]: 3 }} onClick={() => oeffnen("gesellschaft", "#r-global-akte-fristen")}
              aria-label={`${mehrzahl(offene.length, "offene Frist", "offene Fristen")} — unter Gründung & Fahrplan zeigen`}>
        <span>Fristen {fristTon && fristTon.ton === "rot" && <i className="on-punkt-farbe rot" aria-hidden="true" />}</span>
        <b><Zahl n={offene.length} /><em> offen</em></b>
        <small>{naechsteFrist ? `nächste: ${naechsteFrist.titel} · ${tagText(naechsteFrist.faelligAm)}` : "keine offene Frist"}</small>
        <i className="r-global-akte-kachel-fuss" aria-hidden="true">Fristen <Pfeil /></i>
      </button>
      {/* Back Office: Konten und Karten sieht es nicht (wie bisher) — dort steht der Stand der Gründung, seine Arbeit. */}
      {akte.eingeschraenkt ? (
        <button type="button" className="on-kennzahl r-global-akte-kachel" style={{ ["--i" as any]: 4 }} onClick={() => oeffnen("gruendung")}
                aria-label={`Gründung: ${gruendungZahl}, ${gruendungText} — unter Gründung & Fahrplan zeigen`}>
          <span>Gründung {gr?.faellig && <i className="on-punkt-farbe warn" aria-hidden="true" />}</span>
          <b className="r-global-akte-kachel-wort">{gruendungZahl}</b>
          <small>{gruendungText}</small>
          <i className="r-global-akte-kachel-fuss" aria-hidden="true">Gründung <Pfeil /></i>
        </button>
      ) : (
        <button type="button" className="on-kennzahl r-global-akte-kachel" style={{ ["--i" as any]: 4 }} onClick={() => oeffnen("fahrplan", ".gl-ab-konten")}
                aria-label={`Konten: ${kontenZahl ? `Konto ${kontenZahl[0]}, Kreditkarte ${kontenZahl[1]}` : "Stand unbekannt"} — unter Gründung & Fahrplan zeigen`}>
          <span>Konten</span>
          {kontenZahl ? <b><Zahl n={kontenZahl.filter((w) => w === "gesendet" || w === "erledigt").length} /><em> von 2</em></b> : <b>{konten === "fehler" ? "—" : "…"}</b>}
          <small>{kontenZahl ? `Konto ${kontenZahl[0]} · Karte ${kontenZahl[1]}` : konten === "fehler" ? "Stand ließ sich nicht laden" : "Lädt den Stand …"}</small>
          <i className="r-global-akte-kachel-fuss" aria-hidden="true">Konten &amp; Karten <Pfeil /></i>
        </button>
      )}
    </div>
  );
}

// ═══ (a3) AUF EINEN BLICK ════════════════════════════════════════════════════
/** Was früher als Marken und Hinweiszeilen im Kopf stand — geordnet, jede Zeile mit Namen. */
function AufEinenBlick({ akte }: { akte: GlobalAkte }) {
  const [standText, ton] = STATUS_TEXT[akte.status];
  const ort = [akte.firma.ort, LAND_NAME[akte.firma.land] ?? akte.firma.land].filter(Boolean).join(" · ");
  const hinweise: string[] = [];
  if (akte.widerruf && !akte.widerruf.sofortBeginn) hinweise.push(`Kein sofortiger Beginn gewünscht: Vor dem Starttag (${tagText(akte.widerruf.startAb)}) nichts beantragen und keine Gebühren auslösen. Der Auftrag startet dann von selbst.`);
  if (akte.widerruf?.sofortBeginn) hinweise.push("Der Kunde wollte, dass wir vor Ende der Widerrufsfrist beginnen. Widerruft er, zahlt er anteilig.");
  if (akte.sprache === "en") hinweise.push("Der Kunde hat auf der englischen Seite unterschrieben — schreib ihm auf Englisch.");
  if (akte.auftraggeber === "privat") hinweise.push("Beauftragt als Privatperson: Vertrag mit Widerrufsbelehrung, Preis als Endpreis, kein Registerauszug.");
  if (akte.jahresbetreuung.gebucht) hinweise.push("Jahresbetreuung ab dem zweiten Jahr, alle Gebühren inklusive. Die Rechnung für das zweite Jahr kommt rund einen Monat vor dem ersten Jahrestag als Aufgabe.");
  return (
    <div className="r-global-akte-block gl-ab-blick">
      <h3>Auf einen Blick</h3>
      <dl className="r-global-akte-paare schmal">
        <div><dt>Stand</dt><dd><i className={`on-punkt-farbe ${PUNKT[ton] ?? "still"}`} aria-hidden="true" />{standText}</dd></div>
        <div><dt>Zahlung</dt><dd><i className={`on-punkt-farbe ${akte.zahlung.status === "bezahlt" ? "gruen" : "warn"}`} aria-hidden="true" />{akte.zahlung.status === "bezahlt" ? "eingegangen" : "offen"}</dd></div>
        <div><dt>Auftrag</dt><dd>{akte.paketName}</dd></div>
        {/* E-556 (08.12.2026): Vorher immer „… einmalig“ → nachher bei einem Auftrag aus einem Angebot mit Teilen „Teil 1: …“ — der Betrag
            ist dort die Rechnung über Teil 1, die weiteren Teile stehen im Block „Individualangebot“. Aufträge aus der Paket-Zeit wie bisher. */}
        {!akte.eingeschraenkt && <div><dt>Preis</dt><dd>{akte.betragCents != null ? (akte.angebot?.teile.some((t) => t.nr === 1) ? `Teil 1: ${euroText(akte.betragCents)}` : `${euroText(akte.betragCents)} einmalig`) : "Preis laut Rechnung"}</dd></div>}
        {ort && <div><dt>Sitz</dt><dd>{ort}</dd></div>}
      </dl>
      {hinweise.length > 0 && (
        <ul className="r-global-akte-hinweise" aria-label="Gut zu wissen">
          {hinweise.map((h) => <li key={h}><i className="on-punkt-farbe still" aria-hidden="true" />{h}</li>)}
        </ul>
      )}
    </div>
  );
}

// ═══ (a4) WAS ICH DEM KUNDEN NICHT ZUSAGE ═══════════════════════════════════
function NichtZusagen({ akte }: { akte: GlobalAkte }) {
  // E-271: Beim Individualangebot der Kasten mit der Kreditgarantie statt der Paket-Regeln.
  // E-556 (08.12.2026): … und nur dort — der Kasten richtet sich nach der Art des Vertrags (Kapital, Firmenangebot, Begleitvertrag).
  const nicht = useMemo(() => nichtZusagen({ angebot: !!akte.angebot, art: akte.angebot?.art, aufgehoben: angebotAufgehoben(akte.angebot) }), [akte.angebot]);
  return (
    <aside className="gl-nicht r-global-akte-nicht" aria-label="Was ich dem Kunden NICHT zusage">
      <h2><i className="on-punkt-farbe warn" aria-hidden="true" />Was ich dem Kunden NICHT zusage</h2>
      <ul>{nicht.verbote.map((s, i) => <li key={i}>{s}</li>)}</ul>
      <details><summary>So sagst du es dem Kunden</summary><ul>{nicht.saetze.map((s, i) => <li key={i}>{s}</li>)}</ul></details>
      <details><summary>Die drei Pflichthinweise aus dem Auftrag</summary><ul>{nicht.pflicht.map((s, i) => <li key={i}>{s}</li>)}</ul></details>
      {/* E-556 (08.12.2026, Fund K1): Vorher „Wer was tut — FIAON und die Partner“ mit Paket-, Festpreis- und Partner-Sätzen → nachher
          drei feste Sätze (beleg „rolle“, UEBERGANG-EINREICHUNG, S10). */}
      <details><summary>Wer was tut</summary><ul>{nicht.rollen.map((s, i) => <li key={i}>{s}</li>)}</ul></details>
    </aside>
  );
}

// ═══ (b) DIE ETAPPE ══════════════════════════════════════════════════════════
function EtappenAbschnitt({ akte, tun, laeuft, stelle, meldungWeg }: Werk) {
  const [dialog, setDialog] = useState<{ etappe: number; text: string; mitteilen: boolean; angefasst: boolean } | null>(null);
  // Stabil halten: Der Dialog merkt sich beim Öffnen, wie er zugeht.
  const zu = useCallback(() => setDialog(null), []);
  const reicht = etappenImPaket(akte.paket);
  const zuEnde = akte.status === "abgeschlossen" || akte.status === "storniert";
  // E-556 Runde 3 (09.12.2026, Fund K2-4): Vorher `etappeKundentext(nr, akte.sprache, !!akte.angebot)` — jede Akte mit Angebot bekam die
  // Fassung des Individualangebots von 10/2026 vorbelegt, auch Kapital-Aufträge aus dem Honorarrechner → nachher nach der Art des
  // Vertrags (global-logik.ts, etappeVorbelegung): Individualangebot und Paket-Zeit wie bisher; Kapital und jede andere Art leer.
  const ausVertrag = etappeTextAusVertrag(akte.angebot);
  // E-607: Ein Fehler von vorhin gehört nicht in den neuen Dialog.
  const oeffnen = (nr: number) => { meldungWeg(); setDialog({ etappe: nr, text: etappeVorbelegung(nr, akte.sprache, akte.angebot), mitteilen: true, angefasst: false }); };
  const setzen = async () => {
    if (!dialog) return;
    const { etappe, text, mitteilen } = dialog;
    const ok = await tun("etappe", "/etappe", {
      body: { etappe, text: text.trim() || undefined, mitteilen },
      gut: `Etappe ${etappe} gesetzt`, gutText: mitteilen ? "Der Kunde hat die E-Mail bekommen und sieht den Eintrag in seinem Verlauf." : "Ohne E-Mail. Der Eintrag steht im Verlauf des Kunden.",
      lokal: (a) => ({ ...a, etappe, etappen: a.etappen.map((e) => ({ ...e, stand: e.nr < etappe ? "fertig" : e.nr === etappe ? "jetzt" : "offen" })) }),
    });
    if (ok) setDialog(null);
  };
  // E-556 Runde 3 (Fund K2-4): Die Zeile sagt auch, wenn das Feld leer ist (bei einem Kapital-Auftrag von Anfang an): Die Mail geht dann ohne eigenen Text.
  const folge = !dialog || !dialog.mitteilen ? "Keine E-Mail. Der Eintrag steht trotzdem im Verlauf des Kunden."
    : dialog.text.trim() ? "Der Kunde bekommt eine E-Mail mit diesem Text. Der Eintrag steht danach in seinem Verlauf."
    : "Der Kunde bekommt eine E-Mail zur neuen Etappe — ohne eigenen Text von dir. Der Eintrag steht danach in seinem Verlauf.";
  const standText = (e: GlobalAkte["etappen"][number]) => e.stand === "fertig" ? "abgeschlossen" : e.stand === "jetzt" ? `läuft${e.seit ? ` seit ${tagText(e.seit)}` : ""}` : e.nr > reicht ? "nicht im Paket" : "folgt";
  const dialogFehler = stelle?.schluessel === "etappe" && stelle.art === "fehler" ? stelle.text : "";
  return (
    <div className="r-global-akte-block gl-ab-etappe" data-stelle>
      <AbschnittKopf titel="Etappe" satz={akte.eingeschraenkt ? "Der Kunde sieht dieselbe Leiste. Die Etappe setzt die zuständige Person." : zuEnde ? "Der Kunde sieht dieselbe Leiste." : "Der Kunde sieht dieselbe Leiste. Ein Klick auf eine Etappe öffnet den Dialog."}
        rechts={akte.eingeschraenkt
          ? <span className="r-global-akte-marke-leise">setzt die zuständige Person</span>
          : <button type="button" className="on-knopf klein" disabled={zuEnde} onClick={() => oeffnen(Math.min(4, Math.max(1, akte.etappe + (akte.etappe >= 4 ? 0 : 1))))}>{akte.etappe >= 4 ? "Etappe setzen" : "Nächste Etappe setzen"}</button>} />
      <div className="gl-etappen">
        {akte.etappen.filter((e) => e.nr >= 1 && e.nr <= 4).map((e, i) => (
          <button key={e.nr} type="button" className={`r-global-akte-etappe ${e.stand}${e.nr > reicht ? " ausser" : ""}`} disabled={zuEnde || akte.eingeschraenkt}
                  aria-label={`Etappe ${e.nr}: ${e.titel}, ${standText(e)}`} style={{ ["--i" as any]: i }}
                  onClick={() => oeffnen(e.nr)}>
            <small><i className={`on-punkt-farbe ${e.stand === "fertig" ? "gruen" : e.stand === "jetzt" ? "blau" : "still"}`} aria-hidden="true" />Etappe {e.nr}</small>
            <b>{e.titel}</b>
            <span>{standText(e)}</span>
          </button>
        ))}
      </div>
      {zuEnde && !akte.eingeschraenkt && <p className="r-global-akte-grund">Der Auftrag ist {akte.status === "storniert" ? "storniert" : "abgeschlossen"} — Etappen setzt du hier nicht mehr.</p>}
      <StelleMeldung stelle={stelle} k="etappe" nurGut />
      <details className="r-global-akte-mehr">
        <summary>Mehr dazu</summary>
        <p>
          {akte.etappe === 0 ? "Noch vor Etappe 1 — der Auftrag ist angelegt. " : akte.etappe >= 5 ? "Alle Etappen sind abgeschlossen. " : ""}
          {akte.paketName} reicht bis Etappe {reicht}{reicht < 4 ? " — ist sie geliefert, schließt du den Auftrag unten ab" : ""}. Der Kunde sieht dieselbe Leiste auf seiner Seite; jede Änderung steht mit deinem Text in seinem Verlauf.
        </p>
      </details>

      <AkteDialog offen={!!dialog} breit titel="Etappe setzen" unter={`${akte.firma.name} — der Kunde sieht die Etappe sofort auf seiner Seite.`}
                  consequence={folge}
                  ja="Etappe setzen" busy={laeuft === "etappe"} fehler={dialogFehler} onConfirm={() => void setzen()} zu={zu}>
        {dialog && (
          <div className="r-global-akte-dialog-felder">
            <label className="on-feld"><span>Etappe</span>
              <select className="on-eingabe" value={dialog.etappe}
                      onChange={(e) => { const nr = Number(e.target.value); setDialog((d) => (d ? { ...d, etappe: nr, text: d.angefasst ? d.text : etappeVorbelegung(nr, akte.sprache, akte.angebot) } : d)); }}>
                {akte.etappen.filter((e) => e.nr <= 4).map((e) => <option key={e.nr} value={e.nr}>{e.nr === 0 ? "0 · " : `${e.nr} · `}{e.titel}{e.nr > reicht ? " (nicht im Paket)" : ""}</option>)}
              </select>
            </label>
            <label className="on-feld"><span>Text für den Kunden {akte.sprache === "en" ? "(Englisch)" : "(Sie-Form)"}</span>
              <textarea className="on-eingabe" value={dialog.text} maxLength={1200}
                        onChange={(e) => setDialog((d) => (d ? { ...d, text: e.target.value, angefasst: true } : d))} />
            </label>
            {/* E-556 Runde 3/4: Bei einem Kapital-Auftrag (und jedem Angebot außer dem Individualangebot von 10/2026) ist das Feld leer — dieser Hinweis sagt, warum. */}
            {ausVertrag && <p data-fiaon="office-etappe-aus-vertrag">{etappeDialogHinweis(akte.angebot)}</p>}
            {/* E-556 (08.12.2026): ohne Institut-Satz, mit dem ersten Satz von S2 (wie die „NIE zusagen“-Zeile im Leitfaden). */}
            <p>Sag nur, was FIAON gerade tut — nie eine Frist, ein Konto, eine Karte, einen Rahmen oder ein Darlehen zusagen. Für Konto, Karte und Finanzierung: „{ANTRAG_SATZ}“</p>
            <WandHinweise text={dialog.text} />
            <label className="on-haken">
              <input type="checkbox" checked={dialog.mitteilen} onChange={(e) => setDialog((d) => (d ? { ...d, mitteilen: e.target.checked } : d))} />
              Kunden benachrichtigen (E-Mail)
            </label>
          </div>
        )}
      </AkteDialog>
    </div>
  );
}

// ═══ (c) DER NÄCHSTE SCHRITT ═════════════════════════════════════════════════
function SchrittAbschnitt({ akte, tun, laeuft, heute, stelle, meldungWeg }: Werk) {
  const [text, setText] = useState(akte.naechsterSchritt?.text ?? "");
  const [bis, setBis] = useState(akte.naechsterSchritt?.bis ?? "");
  // Nur wenn sich der gespeicherte Stand ändert — ein leises Nachladen überschreibt nichts, was du gerade tippst.
  useEffect(() => { setText(akte.naechsterSchritt?.text ?? ""); setBis(akte.naechsterSchritt?.bis ?? ""); }, [akte.naechsterSchritt?.text, akte.naechsterSchritt?.bis]);
  const unveraendert = text.trim() === (akte.naechsterSchritt?.text ?? "") && bis === (akte.naechsterSchritt?.bis ?? "");
  const speichern = () => void tun("schritt", "/naechster-schritt", {
    body: { text: text.trim(), bis: bis || undefined }, gut: "Nächster Schritt gespeichert", gutText: "Der Kunde liest ihn jetzt oben auf seiner Seite.",
    lokal: (a) => ({ ...a, naechsterSchritt: { text: text.trim(), bis: bis || null } }),
  });
  const leeren = () => void tun("schritt", "/naechster-schritt", {
    body: { text: "" }, gut: "Nächster Schritt geleert", gutText: "Der Kunde liest jetzt: Im Moment ist nichts von ihm nötig.",
    lokal: (a) => ({ ...a, naechsterSchritt: null }),
  });
  const grund = laeuft === "schritt" ? "" : text.trim().length < 3 ? "Speichern geht ab 3 Zeichen." : unveraendert ? "Noch nichts geändert." : "";
  const fehler = stelle?.schluessel === "schritt" && stelle.art === "fehler";
  return (
    <div className="r-global-akte-block gl-ab-schritt" data-stelle>
      <AbschnittKopf titel="Nächster Schritt des Kunden" satz="Der Kunde liest diesen Satz wörtlich, ganz oben auf seiner Seite." />
      <div className="r-global-akte-felder">
        <label className="on-feld breit"><span>Was der Kunde als Nächstes tut {akte.sprache === "en" ? "(Englisch)" : "(Sie-Form)"}</span>
          <textarea className="on-eingabe" value={text} maxLength={600} aria-invalid={fehler || undefined} onChange={(e) => { meldungWeg("schritt"); setText(e.target.value); }} placeholder={kundenPlatzhalter(akte.sprache).schritt} />
        </label>
        <label className="on-feld"><span>Bis wann (freiwillig)</span>
          <input type="date" className="on-eingabe" value={bis} min={heute} onChange={(e) => { meldungWeg("schritt"); setBis(e.target.value); }} />
        </label>
      </div>
      <WandHinweise text={text} />
      <div className="r-global-akte-tun">
        <button type="button" className="on-knopf" disabled={laeuft === "schritt" || text.trim().length < 3 || unveraendert} onClick={speichern}>{laeuft === "schritt" ? "Speichere …" : "Speichern"}</button>
        {akte.naechsterSchritt && <button type="button" className="on-leise-knopf" disabled={laeuft === "schritt"} onClick={leeren} title="Leert den Schritt. Der Kunde liest dann: „Im Moment ist nichts von Ihnen nötig.“">Schritt ist erledigt</button>}
        {grund && <span className="r-global-akte-grund">{grund}</span>}
      </div>
      <StelleMeldung stelle={stelle} k="schritt" />
      <p className="r-global-akte-leise">Steht hier nichts, liest der Kunde: „Im Moment ist nichts von Ihnen nötig.“</p>
    </div>
  );
}

// ═══ (d) DER STICHTAG ════════════════════════════════════════════════════════
function StichtagAbschnitt({ akte, tun, laeuft, heute, stelle, meldungWeg }: Werk) {
  const fragen = useRueckfrage();
  const [tag, setTag] = useState(akte.stichtag ?? "");
  const [mitteilen, setMitteilen] = useState(true);
  useEffect(() => { setTag(akte.stichtag ?? ""); }, [akte.stichtag]);
  const bezahlt = akte.status === "bezahlt" || akte.status === "gestartet";
  const inZukunft = (tageBis(tag || null, heute) ?? 0) > 0;
  const lage = fristLage(akte.stichtag, heute);
  // E-567: Der Kalender bietet erst morgen an — der Knopf nimmt nur einen Tag in der Zukunft (vorher bot er „heute“ an und lehnte ab).
  const morgen = useMemo(() => tagPlus(heute, 1), [heute]);
  const speichern = async () => {
    if (!(await fragen({
      titel: `Stichtag ${tagText(tag)} eintragen?`,
      text: "An diesem Tag hängt die Geld-zurück-Zusage aus Ziffer 6 des Auftrags: Stehen Gesellschaft und EIN bis dahin nicht, erstattet FIAON den Paketpreis.",
      folge: mitteilen ? "Der Kunde bekommt den Stichtag sofort per E-Mail — der Auftrag sagt diese Mitteilung in Textform zu." : "Ohne E-Mail. Der Auftrag sagt dem Kunden die Mitteilung in Textform zu — hol sie nach.",
      ja: "Stichtag eintragen",
    }))) return;
    await tun("stichtag", "/stichtag", { body: { stichtag: tag, mitteilen }, gut: "Stichtag eingetragen", gutText: mitteilen ? "Der Kunde hat ihn per E-Mail bekommen." : "Ohne E-Mail gespeichert.", lokal: (a) => ({ ...a, stichtag: tag }) });
  };
  const grund = laeuft === "stichtag" ? "" : !tag ? "Erst einen Tag wählen." : !inZukunft ? "Der Stichtag muss in der Zukunft liegen." : tag === akte.stichtag ? "Das ist schon der eingetragene Stichtag." : "";
  return (
    <div className="r-global-akte-block gl-ab-stichtag" data-stelle>
      <AbschnittKopf titel="Stichtag für Gesellschaft und EIN" satz="Ein Vertragsdatum: Daran hängt die Geld-zurück-Zusage."
        rechts={akte.stichtag ? <span className="on-marke-chip"><i className={`on-punkt-farbe ${lage.ton === "rot" ? "rot" : lage.ton === "warn" ? "warn" : "still"}`} aria-hidden="true" />{tagText(akte.stichtag)}{lage.text ? ` · ${lage.text}` : ""}</span> : undefined} />
      {akte.eingeschraenkt ? (
        <p className="r-global-akte-leise">{akte.stichtag ? "Den Stichtag ändert die zuständige Person." : "Noch keiner eingetragen — das macht die zuständige Person."}</p>
      ) : !bezahlt ? (
        <p className="r-global-akte-leise">Der Stichtag wird im Startgespräch vereinbart — also nach dem Zahlungseingang. {akte.stichtag ? "" : "Noch ist keiner eingetragen."}</p>
      ) : (
        <>
          <div className="r-global-akte-felder">
            <label className="on-feld"><span>Vereinbart im Startgespräch</span>
              <input type="date" className="on-eingabe" value={tag} min={morgen} aria-invalid={(!!tag && !inZukunft) || undefined} onChange={(e) => { meldungWeg("stichtag"); setTag(e.target.value); }} />
            </label>
            <label className="on-haken r-global-akte-haken-unten">
              <input type="checkbox" checked={mitteilen} onChange={(e) => setMitteilen(e.target.checked)} />
              dem Kunden per E-Mail mitteilen
            </label>
          </div>
          <div className="r-global-akte-tun">
            <button type="button" className="on-knopf" disabled={laeuft === "stichtag" || !tag || !inZukunft || tag === akte.stichtag} onClick={() => void speichern()}>{laeuft === "stichtag" ? "Speichere …" : akte.stichtag ? "Stichtag ändern" : "Stichtag eintragen"}</button>
            {grund && <span className={`r-global-akte-grund${tag && !inZukunft ? " warn" : ""}`}>{grund}</span>}
          </div>
          <StelleMeldung stelle={stelle} k="stichtag" />
          <details className="r-global-akte-mehr">
            <summary>Mehr dazu</summary>
            <p>Trag nur ein, was mit dem Kunden besprochen ist. Der Stichtag ist ein Vertragsdatum, keine Planungsgröße — und er gilt nur für das, was FIAON selbst liefert: Gesellschaft und EIN.</p>
          </details>
        </>
      )}
    </div>
  );
}

// ═══ (d2) DAS ANGEBOT ═══════════════════════════════════════════════════════
// ── Individualangebot (01.10.2026, E-268) — nur lesen; Meilenstein, Hemmung und Erstattung führt die Leitung ──
function AngebotAbschnitt({ akte }: Werk) {
  const a = akte.angebot;
  if (!a) return null;
  const eur = (c: number) => (c / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  return (
    <div className="r-global-akte-block gl-ab-angebot">
      <AbschnittKopf titel={`${a.art === "folge" ? "Folgevertrag" : "Individualangebot"} ${a.ref}`} satz="Nur zum Lesen — Meilensteine und Rechnungen führt die Leitung." />
      <ul className="r-global-akte-teile">
        {a.teile.map((t) => (
          <li key={t.nr}>
            <i className="on-punkt-farbe still" aria-hidden="true" />
            <span><b>{t.titel}</b><small>{[t.betragCents != null ? eur(t.betragCents) : "", t.stand, t.rechnungsnummer ?? ""].filter(Boolean).join(" · ")}</small></span>
          </li>
        ))}
      </ul>
      {/* E-273 (02.10.2026): Das Startgespräch bucht das System nach der Annahme — hier steht, wann und mit wem. */}
      {a.startgespraech && (
        <p className="r-global-akte-leise" data-fiaon="office-startgespraech">
          Startgespräch: {a.startgespraech.zeile ? <><b>{a.startgespraech.zeile}</b> — steht im Kalender; der Kunde hat Tag und Uhrzeit.</>
            : a.startgespraech.stand === "gefuehrt" ? "geführt."
            : a.startgespraech.stand === "abgesagt" ? "abgesagt — Justin vereinbart einen neuen Termin."
            : a.startgespraech.stand === "folgt" ? "wird gerade eingetragen."
            : "nicht gebucht — Justin bucht es von Hand."}
        </p>
      )}
      {/* E-556 (08.12.2026, Fund K2): Sätze je nach Vertrag (global-logik.ts: angebotArt, angebotFristText, angebotLeitungText). */}
      <p className="r-global-akte-leise">{angebotFristText(a)}</p>
      <p className="r-global-akte-leise">{angebotLeitungText(a)}</p>
    </div>
  );
}

// ═══ (d3) AUFTRAG ABSCHLIESSEN ═══════════════════════════════════════════════
function AbschlussAbschnitt({ akte, tun, laeuft, stelle, meldungWeg }: Werk) {
  const [abschluss, setAbschluss] = useState<{ text: string } | null>(null);
  // E-607: Beim Schließen geht auch ein Fehler von eben weg — der nächste Dialog beginnt sauber.
  const zu = useCallback(() => { meldungWeg("abschluss"); setAbschluss(null); }, [meldungWeg]);
  const kannAbschliessen = akte.status === "gestartet";
  const abschliessen = async () => {
    if (!abschluss) return;
    const ok = await tun("abschluss", "/abschliessen", {
      body: { text: abschluss.text.trim() || undefined }, gut: "Auftrag abgeschlossen", gutText: "Stand „abgeschlossen“, Etappe 5 — der Kunde sieht es auf seiner Seite.",
      lokal: (a) => ({ ...a, status: "abgeschlossen", etappe: 5, etappen: a.etappen.map((e) => ({ ...e, stand: e.nr < 5 ? "fertig" : "jetzt" })) }),
    });
    if (ok) setAbschluss(null);
  };
  const dialogFehler = stelle?.schluessel === "abschluss" && stelle.art === "fehler" ? stelle.text : "";
  return (
    <div className="r-global-akte-block gl-karte-abschluss" data-stelle>
      {/* E-556 (08.12.2026): Vorher „Wenn alles aus dem Paket geliefert ist“ → nachher „aus dem Auftrag“ (alte und neue Aufträge). */}
      <AbschnittKopf titel="Auftrag abschließen"
        satz={akte.status === "abgeschlossen" ? "Dieser Auftrag ist abgeschlossen." : akte.status === "storniert" ? "Dieser Auftrag ist storniert." : kannAbschliessen ? "Wenn alles aus dem Auftrag geliefert ist: Stand „abgeschlossen“, Etappe 5. Dokumente und Kalender bleiben für den Kunden sichtbar." : "Abschließen kannst du einen Auftrag, der gestartet ist."} />
      <div className="r-global-akte-tun">
        <button type="button" className="on-leise-knopf" disabled={!kannAbschliessen || laeuft === "abschluss"} onClick={() => setAbschluss({ text: etappeKundentext(5, akte.sprache) })}>Auftrag abschließen</button>
      </div>
      <StelleMeldung stelle={stelle} k="abschluss" nurGut />
      <AkteDialog offen={!!abschluss} gefaehrlich titel="Auftrag abschließen?" unter={`${akte.firma.name} · ${akte.paketName}`}
                  consequence="Der Stand wird „abgeschlossen“, die Etappe 5. Der Text steht danach im Verlauf des Kunden. In diesem Werkzeug lässt sich das nicht zurücknehmen."
                  ja="Abschließen" busy={laeuft === "abschluss"} fehler={dialogFehler} onConfirm={() => void abschliessen()} zu={zu}>
        {abschluss && (
          <div className="r-global-akte-dialog-felder">
            <label className="on-feld"><span>Text für den Kunden {akte.sprache === "en" ? "(Englisch)" : "(Sie-Form)"}</span>
              <textarea className="on-eingabe" value={abschluss.text} maxLength={1200} placeholder={kundenPlatzhalter(akte.sprache).abschluss} onChange={(e) => setAbschluss({ text: e.target.value })} />
            </label>
            <WandHinweise text={abschluss.text} />
          </div>
        )}
      </AkteDialog>
    </div>
  );
}

// ═══ (e) DIE GESELLSCHAFT ════════════════════════════════════════════════════
function GesellschaftAbschnitt({ akte, tun, laeuft, heute, stelle, meldungWeg }: Werk) {
  const g = akte.gesellschaft;
  const [f, setF] = useState(g);
  useEffect(() => { setF(g); }, [g.name, g.form, g.bundesstaat, g.gegruendetAm, g.einVorhanden, g.itinStand]); // eslint-disable-line react-hooks/exhaustive-deps
  const unveraendert = f.name.trim() === g.name && f.form === g.form && f.bundesstaat === g.bundesstaat && f.gegruendetAm === g.gegruendetAm && f.einVorhanden === g.einVorhanden && f.itinStand === g.itinStand;
  const inZukunft = (tageBis(f.gegruendetAm || null, heute) ?? 0) > 0;
  const speichern = () => void tun("gesellschaft", "/gesellschaft", {
    body: { name: f.name.trim(), form: f.form || undefined, bundesstaat: f.bundesstaat || undefined, gegruendetAm: f.gegruendetAm || undefined, einVorhanden: f.einVorhanden, itinStand: f.itinStand },
    gut: "Gesellschaft gespeichert", gutText: "Der Pflichtenkalender ist mit den Regel-Fristen neu gesetzt.",
    lokal: (a) => ({ ...a, gesellschaft: { ...f, name: f.name.trim() } }),
  });
  const grund = laeuft === "gesellschaft" ? "" : inZukunft ? "Das Gründungsdatum liegt in der Zukunft." : unveraendert ? "Noch nichts geändert." : "";
  return (
    <div className="r-global-akte-block gl-ab-gesellschaft" data-stelle onChange={() => meldungWeg("gesellschaft")}>
      <AbschnittKopf titel="Die US-Gesellschaft" satz="Trag ein, was im Gründungsdokument steht. Der Kunde sieht Name, Form, Staat und Datum." />
      <div className="r-global-akte-felder">
        <label className="on-feld breit"><span>Name der Gesellschaft</span>
          <input className="on-eingabe" value={f.name} maxLength={160} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="wie im Gründungsdokument, z. B. Beispiel Holdings LLC" />
        </label>
        <label className="on-feld"><span>Form</span>
          <select className="on-eingabe" value={f.form} onChange={(e) => setF({ ...f, form: e.target.value as typeof f.form })}>
            <option value="">— noch offen —</option><option value="LLC">LLC</option><option value="Corporation">Corporation</option>
          </select>
        </label>
        <label className="on-feld"><span>Bundesstaat</span>
          <select className="on-eingabe" value={f.bundesstaat} onChange={(e) => setF({ ...f, bundesstaat: e.target.value })}>
            <option value="">— noch offen —</option>
            {f.bundesstaat && !US_STAATEN.some(([k]) => k === f.bundesstaat) && <option value={f.bundesstaat}>{f.bundesstaat}</option>}
            {US_STAATEN.map(([k, n]) => <option key={k} value={k}>{n} ({k})</option>)}
          </select>
        </label>
        <label className="on-feld"><span>Gegründet am</span>
          <input type="date" className="on-eingabe" value={f.gegruendetAm} max={heute} aria-invalid={inZukunft || undefined} onChange={(e) => setF({ ...f, gegruendetAm: e.target.value })} />
        </label>
        <label className="on-feld"><span>ITIN des Inhabers (US-Steuernummer der Person)</span>
          {/* E-554 Nachbesserung 3: In der beschränkten Sicht streicht der Server itinStand — also hier gesperrt statt still verworfen. */}
          <select value={f.itinStand} disabled={akte.eingeschraenkt} className="on-eingabe" title={akte.eingeschraenkt ? "Den ITIN-Stand pflegt die zuständige Person." : undefined}
            onChange={(e) => setF({ ...f, itinStand: e.target.value as typeof f.itinStand })}>
            <option value="offen">noch nicht beantragt</option><option value="beantragt">beantragt</option><option value="vorhanden">liegt vor</option>
          </select>
          {akte.eingeschraenkt && <small>Den ITIN-Stand pflegt die zuständige Person.</small>}
        </label>
        <label className="on-haken breit">
          <input type="checkbox" checked={f.einVorhanden} onChange={(e) => setF({ ...f, einVorhanden: e.target.checked })} />
          Die EIN liegt vor (EIN = US-Steuernummer der Firma; die Bestätigung der US-Steuerbehörde liegt in den Dokumenten)
        </label>
      </div>
      <div className="r-global-akte-tun">
        <button type="button" className="on-knopf" disabled={laeuft === "gesellschaft" || unveraendert || inZukunft} onClick={speichern}>{laeuft === "gesellschaft" ? "Speichere …" : "Gesellschaft speichern"}</button>
        {grund && <span className={`r-global-akte-grund${inZukunft ? " warn" : ""}`}>{grund}</span>}
      </div>
      <StelleMeldung stelle={stelle} k="gesellschaft" />
      <details className="r-global-akte-mehr">
        <summary>Mehr dazu</summary>
        <p>Aus Form, Bundesstaat und Gründungsdatum setzt der Server die Regel-Fristen im Pflichtenkalender{g.bundesstaat ? ` (heute: ${staatName(g.bundesstaat)})` : ""}. Trag ein, was im Gründungsdokument steht — der Kunde sieht Name, Form, Staat und Datum auf seiner Seite.</p>
      </details>
    </div>
  );
}

// ═══ (f) DER PFLICHTENKALENDER ═══════════════════════════════════════════════
function FristenAbschnitt({ akte, tun, laeuft, heute, stelle }: Werk) {
  const fragen = useRueckfrage();
  const leer = { titel: "", faelligAm: "", hinweis: "" };
  const [neu, setNeu] = useState(leer);
  const [inArbeit, setInArbeit] = useState<(typeof leer & { id: string }) | null>(null);
  // E-567: Offen und Erledigt in zwei Gruppen — eine abgehakte Frist gleitet nach „Erledigt“, oben steht, wohin (mit „Rückgängig“).
  const [erledigtAuf, setErledigtAuf] = useState(false);
  // „platz“: wo die Zeile stand — dort steht die Bestätigung mit „Rückgängig“ (nichts springt unter dem Finger weg).
  const [zuletzt, setZuletzt] = useState<{ id: string; titel: string; erledigt: boolean; n: number; platz: number } | null>(null);
  const zuletztNr = useRef(0);
  const geistRef = useRef<HTMLParagraphElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const neuTitel = useRef<HTMLInputElement>(null);
  /** Formular „Ändern“ zu — der Fokus kehrt auf den Knopf „Ändern“ dieser Zeile zurück. */
  const formZu = (id: string) => { setInArbeit(null); window.setTimeout(() => document.getElementById(`r-global-akte-frist-aendern-${id}`)?.focus({ preventScroll: true }), 30); };
  const sortiert = useMemo(() => [...akte.fristen].sort((a, b) => (a.erledigt !== b.erledigt ? (a.erledigt ? 1 : -1) : a.faelligAm < b.faelligAm ? -1 : a.faelligAm > b.faelligAm ? 1 : 0)), [akte.fristen]);
  const offen = sortiert.filter((f) => !f.erledigt);
  const erledigt = sortiert.filter((f) => f.erledigt);
  // E-607: Die Bestätigung bleibt, bis man weitermacht (vorher verschwand sie nach 9 Sekunden, und die Liste sprang).
  const geistSichtbar = !!zuletzt && (zuletzt.erledigt || (erledigt.length > 0 && erledigtAuf));
  // Das Häkchen war während des Speicherns gesperrt (der Fokus ging verloren): Er steht danach auf der Bestätigung — Tab führt zu „Rückgängig“.
  useEffect(() => {
    if (!zuletzt) return;
    const id = zuletzt.id;
    const t = window.setTimeout(() => {
      const a = document.activeElement;
      if (a && a !== document.body) return;
      (geistRef.current ?? document.getElementById(`r-global-akte-frist-${id}`))?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [zuletzt?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  // Das Formular „Ändern“ öffnet sich unter der Zeile: Der Knopf bleibt unter dem Finger (eine andere offene Zeile klappt dabei zu),
  // dann kommt das Formular ganz ins Bild.
  const vorDemUmschalten = (knopf: HTMLElement) => haltePlatz(knopf, () => formRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }));
  /** `zurueck`: „Rückgängig“ — die Zeile kehrt an ihren Platz zurück, der Fokus auf ihr Häkchen (keine neue Bestätigung). */
  const haken = async (f: GlobalFrist, zurueck = false) => {
    const platz = Math.max(0, (f.erledigt ? erledigt : offen).findIndex((x) => x.id === f.id));
    const ok = await tun(`frist-${f.id}`, `/frist/${encodeURIComponent(f.id)}`, {
      body: { erledigt: !f.erledigt }, gut: f.erledigt ? "Frist wieder offen" : "Frist erledigt", gutText: f.titel,
      lokal: (a) => ({ ...a, fristen: a.fristen.map((x) => (x.id === f.id ? { ...x, erledigt: !f.erledigt } : x)) }),
    });
    if (!ok) return;
    if (zurueck) { setZuletzt(null); window.setTimeout(() => document.getElementById(`r-global-akte-frist-${f.id}`)?.focus({ preventScroll: true }), 80); return; }
    zuletztNr.current += 1;
    setZuletzt({ id: f.id, titel: f.titel, erledigt: !f.erledigt, n: zuletztNr.current, platz });
  };
  const rueckgaengig = () => {
    // Erst wenn der Server „ok“ sagt, verschwindet die Bestätigung — scheitert es, steht der Fehler genau hier und „Rückgängig“ bleibt.
    const f = zuletzt ? akte.fristen.find((x) => x.id === zuletzt.id) : null;
    if (f) void haken(f, true); else setZuletzt(null);
  };
  const anlegen = async () => {
    const ok = await tun("frist-neu", "/frist", { body: { titel: neu.titel.trim(), faelligAm: neu.faelligAm, hinweis: neu.hinweis.trim() || undefined }, gut: "Frist angelegt", gutText: `${neu.titel.trim()} · ${tagText(neu.faelligAm)}` });
    if (ok) { setNeu(leer); setZuletzt(null); if (!istHandy()) window.setTimeout(() => neuTitel.current?.focus({ preventScroll: true }), 60); }
  };
  const aendern = async () => {
    if (!inArbeit) return;
    const w = inArbeit;
    const ok = await tun(`frist-${w.id}`, `/frist/${encodeURIComponent(w.id)}`, {
      body: { titel: w.titel.trim(), faelligAm: w.faelligAm, hinweis: w.hinweis.trim() }, gut: "Frist geändert", gutText: `${w.titel.trim()} · ${tagText(w.faelligAm)}`,
      lokal: (a) => ({ ...a, fristen: a.fristen.map((x) => (x.id === w.id ? { ...x, titel: w.titel.trim(), faelligAm: w.faelligAm, hinweis: w.hinweis.trim() } : x)) }),
    });
    if (ok) formZu(w.id);
  };
  const loeschen = async (f: GlobalFrist) => {
    if (!(await fragen({ titel: "Frist löschen?", text: `„${f.titel}“ am ${tagText(f.faelligAm)} verschwindet aus dem Kalender — auch beim Kunden.`, folge: f.regel ? "Das ist eine Regel-Frist. Speicherst du die Gesellschaft neu, setzt der Server sie wieder." : undefined, ja: "Löschen", gefaehrlich: true }))) return;
    // Die Zeile verschwindet: danach steht der Fokus auf der nächsten Frist (nicht im Leeren).
    const liste = f.erledigt ? erledigt : offen;
    const i = liste.findIndex((x) => x.id === f.id);
    const naechste = liste[i + 1] ?? liste[i - 1] ?? null;
    const ok = await tun(`frist-${f.id}`, `/frist/${encodeURIComponent(f.id)}`, { method: "DELETE", fehlerTitel: "Nicht gelöscht", gut: "Frist gelöscht", gutText: f.titel, lokal: (a) => ({ ...a, fristen: a.fristen.filter((x) => x.id !== f.id) }) });
    if (!ok) return;
    setZuletzt((z) => (z?.id === f.id ? null : z));
    window.setTimeout(() => (naechste ? document.getElementById(`r-global-akte-frist-${naechste.id}`) : document.getElementById("r-global-akte-fristen-titel"))?.focus({ preventScroll: true }), 60);
  };
  const neuGrund = laeuft === "frist-neu" ? "" : neu.titel.trim().length < 3 ? "Titel: mindestens 3 Zeichen." : !neu.faelligAm ? "Bitte einen Tag wählen." : "";

  const zeile = (f: GlobalFrist, i: number) => {
    const lage = f.erledigt ? { text: "erledigt", ton: "still" as const } : fristLage(f.faelligAm, heute);
    const bearbeitet = inArbeit?.id === f.id;
    const aendernGrund = inArbeit && bearbeitet ? (inArbeit.titel.trim().length < 3 ? "Titel: mindestens 3 Zeichen." : !inArbeit.faelligAm ? "Bitte einen Tag wählen." : "") : "";
    return (
      <li key={f.id} className={`r-global-akte-frist${f.erledigt ? " erledigt" : ""}${zuletzt?.id === f.id ? " neu" : ""}`} style={{ ["--i" as any]: i }} data-stelle>
        <label className="r-global-akte-frist-haken">
          <input id={`r-global-akte-frist-${f.id}`} type="checkbox" checked={f.erledigt} disabled={laeuft === `frist-${f.id}`} onChange={() => void haken(f)} aria-label={`${f.titel} — ${f.erledigt ? "als offen markieren" : "als erledigt markieren"}`} />
        </label>
        <div className="r-global-akte-frist-text">
          <b>{f.titel}</b>
          <span className="r-global-akte-frist-unter">
            <span>{tagText(f.faelligAm)}</span>
            {lage.text && <span className="r-global-akte-lage"><i className={`on-punkt-farbe ${lage.ton === "rot" ? "rot" : lage.ton === "warn" ? "warn" : "still"}`} aria-hidden="true" />{lage.text}</span>}
            {f.regel && <span>Regel-Frist</span>}
            {f.hinweis && <span>{f.hinweis}</span>}
          </span>
        </div>
        <div className="r-global-akte-frist-tun">
          <button type="button" id={`r-global-akte-frist-aendern-${f.id}`} className="on-leise-knopf klein" aria-expanded={bearbeitet} onClickCapture={(e) => vorDemUmschalten(e.currentTarget)} onClick={() => setInArbeit(bearbeitet ? null : { id: f.id, titel: f.titel, faelligAm: f.faelligAm, hinweis: f.hinweis })}>{bearbeitet ? "Schließen" : "Ändern"}</button>
          <button type="button" className="r-global-akte-gefahr-text" disabled={laeuft === `frist-${f.id}`} onClick={() => void loeschen(f)}>Löschen</button>
        </div>
        {bearbeitet && inArbeit && (
          <div className="r-global-akte-frist-form" ref={formRef}>
            <label className="on-feld"><span>Titel</span><input className="on-eingabe" value={inArbeit.titel} maxLength={160} aria-invalid={inArbeit.titel.trim().length < 3 || undefined} onChange={(e) => setInArbeit({ ...inArbeit, titel: e.target.value })} /></label>
            <label className="on-feld"><span>Fällig am</span><input type="date" className="on-eingabe" value={inArbeit.faelligAm} onChange={(e) => setInArbeit({ ...inArbeit, faelligAm: e.target.value })} /></label>
            <label className="on-feld breit"><span>Hinweis für den Kunden (freiwillig)</span><input className="on-eingabe" value={inArbeit.hinweis} maxLength={300} onChange={(e) => setInArbeit({ ...inArbeit, hinweis: e.target.value })} /></label>
            <div className="breit"><WandHinweise text={`${inArbeit.titel} ${inArbeit.hinweis}`} /></div>
            <div className="r-global-akte-tun breit">
              <button type="button" className="on-knopf klein" disabled={laeuft === `frist-${f.id}` || inArbeit.titel.trim().length < 3 || !inArbeit.faelligAm} onClick={() => void aendern()}>{laeuft === `frist-${f.id}` ? "Speichere …" : "Änderung speichern"}</button>
              <button type="button" className="on-leise-knopf klein" onClick={() => formZu(f.id)}>Abbrechen</button>
              {aendernGrund && <span className="r-global-akte-grund">{aendernGrund}</span>}
            </div>
          </div>
        )}
        <div className="r-global-akte-frist-meldung">{!(geistSichtbar && zuletzt?.id === f.id) && <StelleMeldung stelle={stelle} k={`frist-${f.id}`} nurFehler />}</div>
      </li>
    );
  };

  /** Die Bestätigung an der Stelle, an der die Zeile stand — in der Liste, die sie verlassen hat. */
  const mitGeist = (liste: GlobalFrist[], wo: "offen" | "erledigt") => {
    const zeilen: ReactNode[] = liste.map(zeile);
    if (zuletzt && (zuletzt.erledigt ? wo === "offen" : wo === "erledigt")) {
      zeilen.splice(Math.min(zuletzt.platz, zeilen.length), 0, (
        <li key={`geist-${zuletzt.n}`} className="r-global-akte-frist-geist" data-stelle>
          <p ref={geistRef} className="on-gut r-global-akte-gut" role="status" tabIndex={-1}>
            <Haken />
            <span>{zuletzt.erledigt ? `„${zuletzt.titel}“ ist erledigt — steht jetzt unten unter „Erledigt“.` : `„${zuletzt.titel}“ ist wieder offen — steht jetzt oben bei den offenen Fristen.`}</span>
            <button type="button" className="r-global-akte-textknopf" disabled={laeuft === `frist-${zuletzt.id}`} onClick={rueckgaengig}>Rückgängig</button>
          </p>
          <StelleMeldung stelle={stelle} k={`frist-${zuletzt.id}`} nurFehler />
        </li>
      ));
    }
    return zeilen;
  };
  const geistOffen = !!zuletzt?.erledigt;

  return (
    <div className="r-global-akte-block gl-ab-fristen" id="r-global-akte-fristen">
      <AbschnittKopf titel={<span id="r-global-akte-fristen-titel" tabIndex={-1}>Pflichtenkalender</span>} satz="Hak ab, was erledigt ist. Eigene Fristen legst du unten an."
        rechts={<span className="r-global-akte-marke-leise">{offen.length} offen · {erledigt.length} erledigt</span>} />
      <StelleMeldung stelle={stelle} k={(s) => s.startsWith("frist-") && !(geistSichtbar && s === `frist-${zuletzt?.id}`)} nurGut />
      {sortiert.length === 0 && <p className="r-global-akte-leise">Noch keine Frist. Sobald Form, Bundesstaat und Gründungsdatum oben gespeichert sind, setzt der Server die Regel-Fristen — die wiederkehrenden US-Meldungen und Staatsgebühren dieser Gesellschaft. Eigene Fristen legst du unten an.</p>}
      {(offen.length > 0 || geistOffen) && <ul className="r-global-akte-fristen" aria-label="Offene Fristen">{mitGeist(offen, "offen")}</ul>}
      {sortiert.length > 0 && offen.length === 0 && <p className="r-global-akte-leise">Alle Fristen sind erledigt. Stark.</p>}
      {erledigt.length > 0 && (
        <details className="r-global-akte-erledigt" open={erledigtAuf} onToggle={(e) => setErledigtAuf((e.target as HTMLDetailsElement).open)}>
          <summary>Erledigt ({erledigt.length})</summary>
          <ul className="r-global-akte-fristen" aria-label="Erledigte Fristen">{mitGeist(erledigt, "erledigt")}</ul>
        </details>
      )}
      <div className="r-global-akte-frist-neu" role="group" aria-label="Eigene Frist anlegen" data-stelle>
        <h4>Eigene Frist anlegen</h4>
        <div className="r-global-akte-felder">
          <label className="on-feld"><span>Titel (der Kunde liest ihn)</span><input ref={neuTitel} className="on-eingabe" value={neu.titel} maxLength={160} onChange={(e) => setNeu({ ...neu, titel: e.target.value })} placeholder={kundenPlatzhalter(akte.sprache).fristTitel} /></label>
          <label className="on-feld"><span>Fällig am</span><input type="date" className="on-eingabe" value={neu.faelligAm} min={heute} onChange={(e) => setNeu({ ...neu, faelligAm: e.target.value })} /></label>
          <label className="on-feld breit"><span>Hinweis für den Kunden (freiwillig)</span><input className="on-eingabe" value={neu.hinweis} maxLength={300} onChange={(e) => setNeu({ ...neu, hinweis: e.target.value })} placeholder={kundenPlatzhalter(akte.sprache).fristHinweis} /></label>
        </div>
        <WandHinweise text={`${neu.titel} ${neu.hinweis}`} />
        <div className="r-global-akte-tun">
          <button type="button" className="on-knopf" disabled={laeuft === "frist-neu" || neu.titel.trim().length < 3 || !neu.faelligAm} onClick={() => void anlegen()}>{laeuft === "frist-neu" ? "Lege an …" : "Frist hinzufügen"}</button>
          {neuGrund && <span className="r-global-akte-grund">{neuGrund}</span>}
        </div>
        <StelleMeldung stelle={stelle} k="frist-neu" nurFehler />
      </div>
      {/* E-556 (08.12.2026): Steuerfragen gehen an Justin (Partner-Fachleute erst, wenn Justin sie bestätigt). */}
      <p className="r-global-akte-leise">Der Kunde sieht diesen Kalender auf seiner Seite. Ob eine Frist für ihn gilt und wann genau, ist eine Steuerfrage — die beantwortest du nicht: Notier sie und gib sie an Justin. Du hältst den Kalender aktuell und erinnerst.</p>
    </div>
  );
}

// ═══ (g) UNTERLAGEN UND DOKUMENTE ════════════════════════════════════════════
/** multipart mit Fortschritt. `fetch` kennt keinen Upload-Fortschritt — deshalb hier XMLHttpRequest.
 *  Wie überall im Office OHNE eigenen Content-Type: Die Grenzmarke setzt der Browser.
 *  E-567: `halter.abbrechen` hält das Hochladen an (Knopf „Abbrechen“) — vorher blieb bei hängender Verbindung alles gesperrt. */
function sendeDatei(url: string, daten: FormData, fortschritt: (anteil: number) => void, halter?: { abbrechen?: () => void }): Promise<{ status: number; json: any }> {
  return new Promise((fertig) => {
    const x = new XMLHttpRequest();
    x.open("POST", url);
    x.withCredentials = true;
    x.upload.onprogress = (e) => { if (e.lengthComputable && e.total > 0) fortschritt(e.loaded / e.total); };
    x.onload = () => { let json: any = null; try { json = JSON.parse(x.responseText); } catch { /* keine JSON-Antwort */ } fertig({ status: x.status, json }); };
    x.onerror = () => fertig({ status: 0, json: null });
    x.onabort = () => fertig({ status: 0, json: null });
    if (halter) halter.abbrechen = () => x.abort();
    x.send(daten);
  });
}

function DokumenteAbschnitt({ akte, tun, laeuft, frisch, basis, stelle }: Werk & { basis: string }) {
  const fragen = useRueckfrage();
  const melden = useAkteMeldung();
  const dateiFeld = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLDivElement>(null);
  const halter = useRef<{ abbrechen?: () => void } | null>(null);
  const abgebrochen = useRef(false);
  const [art, setArt] = useState("");
  const [datei, setDatei] = useState<File | null>(null);
  const [sichtbar, setSichtbar] = useState(true);
  const [anteil, setAnteil] = useState<number | null>(null);
  const [meldung, setMeldung] = useState<string | null>(null);
  const [abbruch, setAbbruch] = useState(false);
  const ladeKnopf = useRef<HTMLButtonElement>(null);
  const [gut, setGut] = useState<string | null>(null);
  const gutRef = useRef<HTMLParagraphElement>(null);
  const offen = akte.status === "bezahlt" || akte.status === "gestartet";
  const fehlend = akte.unterlagen.filter((u) => !u.vorhanden);
  const gewaehlteArt = art || akte.dokumentArten[0]?.art || "";
  // Der Knopf „Hochladen“ war gesperrt (der Fokus ging verloren): Er steht danach auf der Bestätigung.
  useEffect(() => { if (!gut) return; const a = document.activeElement; if (!a || a === document.body) gutRef.current?.focus({ preventScroll: true }); }, [gut]);

  // Passt die Datei nicht (Art, Größe): Satz am Feld, Feld rot, Fokus hinein (zeigeFehler).
  const waehlen = (f: File | null) => {
    const grund = f ? dateiPruefen(f) : null;
    setDatei(f); setGut(null); setAbbruch(false); setMeldung(grund);
    if (grund) window.setTimeout(() => zeigeFehler(uploadRef.current), 30);
  };
  const hochladen = async () => {
    const grund = dateiPruefen(datei);
    if (grund || !datei) { setMeldung(grund); return; }
    if (!gewaehlteArt) { setMeldung("Bitte wähl die Art des Dokuments."); return; }
    setMeldung(null); setGut(null); setAbbruch(false); setAnteil(0);
    abgebrochen.current = false;
    const h: { abbrechen?: () => void } = {};
    halter.current = h;
    const daten = new FormData();
    daten.append("art", gewaehlteArt); daten.append("sichtbarFuerKunde", sichtbar ? "true" : "false"); daten.append("datei", datei);
    const r = await sendeDatei(`/api/fiaon${basis}/dokument`, daten, setAnteil, h);
    halter.current = null;
    setAnteil(null);
    // Selbst abgebrochen ist kein Fehler: eine ruhige Zeile, der Fokus auf „Hochladen“.
    if (abgebrochen.current) { setAbbruch(true); window.setTimeout(() => ladeKnopf.current?.focus({ preventScroll: true }), 40); return; }
    if (r.status >= 200 && r.status < 300 && r.json?.ok) {
      // Lag genau diese Datei schon da, sagt der Server das — dann steht sein Satz da (sonst klänge es nach einer neuen Datei).
      const schonDa = /schon/i.test(String(r.json?.meldung ?? ""));
      const text = schonDa ? String(r.json.meldung) : sichtbar ? "Dokument liegt in der Akte. Der Kunde sieht es in seinem Dokumentenraum." : "Dokument liegt in der Akte. Nur intern — der Kunde sieht es nicht.";
      melden(text); setGut(text);
      setDatei(null); if (dateiFeld.current) dateiFeld.current.value = "";
      frisch();
    } else {
      const satz = String(r.json?.error || statusSatz(r.status));
      setMeldung(satz); if (r.status === 0) melden(`Hochladen fehlgeschlagen: ${satz}`, "fehler");
      window.setTimeout(() => zeigeFehler(uploadRef.current), 30);
    }
  };
  const abbrechen = () => { abgebrochen.current = true; halter.current?.abbrechen?.(); };
  const loeschen = async (id: string, name: string, von: string) => {
    if (!(await fragen({ titel: "Dokument aus der Akte nehmen?", text: `„${name}“ verschwindet aus der Akte${von === "kunde" ? " — der Kunde hat es hochgeladen und sieht es danach nicht mehr" : " und aus dem Dokumentenraum des Kunden"}.`, folge: "Die Datei wird nicht vernichtet, sondern ausgeblendet; der Verlauf hält fest, wer sie entfernt hat.", ja: "Entfernen", gefaehrlich: true }))) return;
    const i = akte.dokumente.findIndex((d) => d.id === id);
    const naechstes = akte.dokumente[i + 1] ?? akte.dokumente[i - 1] ?? null;
    const ok = await tun(`dok-${id}`, `/dokument/${encodeURIComponent(id)}`, { method: "DELETE", fehlerTitel: "Nicht entfernt", gut: "Dokument entfernt", gutText: name, lokal: (a) => ({ ...a, dokumente: a.dokumente.filter((d) => d.id !== id) }) });
    // Die Zeile ist weg: Der Fokus steht auf der nächsten Datei.
    if (ok && naechstes) window.setTimeout(() => document.getElementById(`r-global-akte-dok-${naechstes.id}`)?.focus({ preventScroll: true }), 40);
  };
  const ladeGrund = anteil !== null ? "" : !datei ? "Erst eine Datei auswählen." : "";

  return (
    <>
      <div className="r-global-akte-block gl-ab-unterlagen">
        <AbschnittKopf titel="Unterlagen vom Kunden" satz="Der Kunde lädt jede Unterlage auf seiner Seite selbst hoch."
          rechts={<span className="on-marke-chip"><i className={`on-punkt-farbe ${akte.unterlagen.length === 0 ? "still" : fehlend.length ? "warn" : "gruen"}`} aria-hidden="true" />{akte.unterlagen.length === 0 ? "keine Liste" : fehlend.length ? `${fehlend.length} von ${akte.unterlagen.length} fehlen` : "vollständig"}</span>} />
        {akte.unterlagen.length === 0
          ? <p className="r-global-akte-leise">Der Server hat zu diesem Auftrag keine Unterlagenliste mitgegeben.</p>
          : (
            <ul className="r-global-akte-unterlagen">
              {akte.unterlagen.map((u, i) => (
                <li key={u.art} className={u.vorhanden ? "da" : ""} style={{ ["--i" as any]: i }}>
                  <i className={`on-punkt-farbe ${u.vorhanden ? "gruen" : "warn"}`} aria-hidden="true" />
                  <span><b>{u.titel}</b>{u.hinweis && <small>{u.hinweis}</small>}</span>
                  <em>{u.vorhanden ? "liegt vor" : "fehlt noch"}</em>
                </li>
              ))}
            </ul>
          )}
        {fehlend.length > 0 && <p className="r-global-akte-leise">Schafft der Kunde es nicht: Lass sie dir schicken und lade sie unten für ihn hoch — mit der passenden Art, dann hakt die Liste sie ab.</p>}
      </div>

      <div className="r-global-akte-block gl-ab-upload" ref={uploadRef} data-stelle>
        <AbschnittKopf titel="Dokument hochladen" satz="Art wählen, Datei wählen, entscheiden, ob der Kunde es sieht." />
        {!offen ? (
          <p className="r-global-akte-leise">{akte.status === "offen" ? "Der Dokumentenraum öffnet sich mit dem Zahlungseingang." : "Dieser Auftrag ist beendet — der Dokumentenraum nimmt nichts Neues mehr an."}</p>
        ) : (
          <div className="r-global-akte-upload">
            <div className="r-global-akte-upload-reihe">
              <label className="on-feld"><span>Art</span>
                <select className="on-eingabe" value={gewaehlteArt} onChange={(e) => setArt(e.target.value)} disabled={anteil !== null}>
                  {akte.dokumentArten.map((a) => <option key={a.art} value={a.art}>{a.titel}</option>)}
                </select>
              </label>
              <label className="on-feld"><span>Datei (PDF, JPG, PNG, HEIC · höchstens 15 MB)</span>
                <span className={`r-global-akte-datei${datei ? " gewaehlt" : ""}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
                  <span>{datei ? `${datei.name} · ${groesseText(datei.size)}` : "Datei auswählen …"}</span>
                  <input ref={dateiFeld} type="file" accept={UPLOAD_ERLAUBT} disabled={anteil !== null} aria-invalid={!!meldung || undefined}
                         onChange={(e) => waehlen(e.target.files?.[0] ?? null)} />
                </span>
              </label>
            </div>
            <label className="on-haken">
              <input type="checkbox" checked={sichtbar} onChange={(e) => setSichtbar(e.target.checked)} disabled={anteil !== null} />
              für den Kunden sichtbar (erscheint in seinem Dokumentenraum)
            </label>
            {meldung && <p className="on-fehlertext" role="alert">{meldung}</p>}
            <div className="r-global-akte-tun">
              <button ref={ladeKnopf} type="button" className="on-knopf r-global-akte-lade-knopf" disabled={anteil !== null || !datei || !!dateiPruefen(datei)} onClick={() => void hochladen()}
                      style={anteil !== null ? ({ ["--anteil" as any]: `${Math.round(anteil * 100)}%` }) : undefined}>
                {anteil !== null && <i className="r-global-akte-lade-balken" role="progressbar" aria-label="Hochladen" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(anteil * 100)} />}
                <span>{anteil === null ? "Hochladen" : anteil >= 1 ? "Server prüft …" : `Lädt hoch … ${Math.round(anteil * 100)} %`}</span>
              </button>
              {/* Ist die Datei ganz drüben, entscheidet der Server — dann gibt es nichts mehr abzubrechen. */}
              {anteil !== null && anteil < 1 && <button type="button" className="on-leise-knopf" onClick={abbrechen}>Abbrechen</button>}
              {(ladeGrund || abbruch) && <span className="r-global-akte-grund" role={abbruch ? "status" : undefined}>{abbruch ? "Hochladen abgebrochen. Es wurde nichts gespeichert." : ladeGrund}</span>}
            </div>
            {gut && <p ref={gutRef} className="on-gut r-global-akte-gut" role="status" tabIndex={-1}><Haken />{gut}</p>}
          </div>
        )}
      </div>

      <div className="r-global-akte-block gl-ab-doks" data-stelle>
        <AbschnittKopf titel="Dokumentenraum" satz="Beide Richtungen: was der Kunde hochgeladen hat und was von FIAON kommt."
          rechts={<span className="r-global-akte-marke-leise">{akte.dokumente.length} {akte.dokumente.length === 1 ? "Dokument" : "Dokumente"}</span>} />
        <StelleMeldung stelle={stelle} k={(s) => s.startsWith("dok-")} />
        {akte.dokumente.length === 0 && <p className="r-global-akte-leise">Noch nichts da — weder vom Kunden noch von FIAON.</p>}
        <ul className="r-global-akte-doks">
          {akte.dokumente.map((d, i) => (
            <li key={d.id} style={{ ["--i" as any]: i }}>
              <span className="r-global-akte-dok-text">
                <b>{d.name}</b>
                <small>{[d.artText, d.von === "kunde" ? "vom Kunden" : "von FIAON", d.am ? zeitText(d.am) : "", groesseText(d.groesse)].filter(Boolean).join(" · ")}</small>
              </span>
              <span className="r-global-akte-dok-tun">
                {d.sichtbar !== null && <span className="r-global-akte-sicht"><i className={`on-punkt-farbe ${d.sichtbar ? "gruen" : "still"}`} aria-hidden="true" />{d.sichtbar ? "Kunde sieht das" : "nur intern"}</span>}
                <a id={`r-global-akte-dok-${d.id}`} className="on-leise-knopf klein" href={`/api/fiaon${basis}/dokument/${encodeURIComponent(d.id)}`} target="_blank" rel="noopener noreferrer">Ansehen</a>
                {/* E-554 Nachbesserung 3: Beschränkt entfernt man nur, was FIAON abgelegt hat (den Rest — Unterschrift, Pflichtformular, Art — prüft der Server). */}
                {(!akte.eingeschraenkt || d.von === "fiaon")
                  ? <button type="button" className="gl-textknopf rot" disabled={laeuft === `dok-${d.id}`} onClick={() => void loeschen(d.id, d.name, d.von)}>Löschen</button>
                  : <span className="r-global-akte-marke-leise">Uploads des Kunden entfernt die zuständige Person.</span>}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

// ═══ (h) VERLAUF UND NOTIZ ═══════════════════════════════════════════════════
/** Art eines Verlauf-Eintrags in Worten. VERLAUF_ART (global-logik.ts) kennt nicht jede Art, die der Server schreibt —
 *  die übrigen stehen hier, und was keiner kennt, steht lesbar da (ohne Unterstrich) statt als Schlüssel. */
const ART_MEHR: Record<string, string> = {
  arbeitsablauf: "Gründung bestellen", formular: "Formular", formular_angaben: "Angaben für Formulare", kapital: "Banken & Kapital",
  station: "Fahrplan", unterschrift: "Unterschrift", unterschrift_angefordert: "Zur Unterschrift", akte_zip: "Akte als ZIP", akte: "Akte",
  dokument_neu: "Dokument", dokument_ok: "Dokument geprüft", mail_neuigkeiten: "E-Mail", mail_dokument: "E-Mail", erinnerung: "Erinnerung",
  telefon: "Telefon", itin: "ITIN", kontonummer: "Kontonummer", post: "Post", zusatz: "Zusatz", durchgang: "Durchgang", checkliste: "Checkliste",
};
const artText = (a: string) => VERLAUF_ART[a] ?? ART_MEHR[a] ?? `${a.charAt(0).toUpperCase()}${a.slice(1)}`.replace(/[_-]+/g, " ");
function VerlaufAbschnitt({ akte, tun, laeuft, stelle }: Werk) {
  const [text, setText] = useState("");
  const [sichtbar, setSichtbar] = useState(false);
  // E-607: kein zweiter Rollbereich mehr — die neuesten Einträge stehen da, der Rest einen Klick entfernt.
  const VERLAUF_ERST = 15;
  const [alle, setAlle] = useState(false);
  const zeilen: GlobalVerlaufZeile[] = useMemo(() => {
    const roh = akte.verlaufAlles.length
      ? akte.verlaufAlles
      : [...akte.verlauf.map((v) => ({ am: v.am, art: "", text: v.text, sichtbar: true, von: "" })), ...akte.notizen.map((n) => ({ am: n.am, art: "notiz", text: n.text, sichtbar: n.sichtbar, von: n.von }))];
    return [...roh].sort((a, b) => String(b.am ?? "").localeCompare(String(a.am ?? "")));
  }, [akte.verlaufAlles, akte.verlauf, akte.notizen]);
  const speichern = async () => {
    const ok = await tun("notiz", "/notiz", { body: { text: text.trim(), sichtbar }, gut: sichtbar ? "Notiz gespeichert — der Kunde sieht sie" : "Interne Notiz gespeichert", gutText: sichtbar ? "Sie steht jetzt in seinem Verlauf." : "Nur das Team sieht sie." });
    if (ok) { setText(""); setSichtbar(false); }
  };
  const grund = laeuft === "notiz" ? "" : text.trim().length < 3 ? "Speichern geht ab 3 Zeichen." : "";
  return (
    <>
      <div className={`r-global-akte-block gl-ab-notiz${sichtbar ? " fuer-kunde" : ""}`} data-stelle>
        <AbschnittKopf titel="Notiz" satz="Halt jedes Gespräch fest: intern, was besprochen wurde — für den Kunden, was als Nächstes passiert." />
        <label className="r-global-akte-schalter">
          <input type="checkbox" checked={sichtbar} onChange={(e) => setSichtbar(e.target.checked)} aria-label="Für den Kunden sichtbar" />
          <span className="r-global-akte-schalter-bahn" aria-hidden="true"><i /></span>
          <span className="r-global-akte-schalter-text">
            <b><i className={`on-punkt-farbe ${sichtbar ? "gruen" : "still"}`} aria-hidden="true" />{sichtbar ? "Für den Kunden sichtbar" : "Nur intern"}</b>
            <small>{sichtbar ? "Die Notiz steht in seinem Verlauf — in Sie-Form und ohne Zusage." : "Nur das Team sieht sie. Einschalten, wenn der Kunde sie lesen soll."}</small>
          </span>
        </label>
        <label className="on-feld"><span>{sichtbar ? `Für den Kunden ${akte.sprache === "en" ? "(Englisch)" : "(Sie-Form)"}` : "Intern (nur das Team)"}</span>
          <textarea className="on-eingabe" value={text} maxLength={2000} onChange={(e) => setText(e.target.value)}
                    placeholder={sichtbar ? kundenPlatzhalter(akte.sprache).notiz : "z. B. Gespräch mit dem Kunden geführt: Kartenantrag liegt beim Institut, Kunde schickt den Adressnachweis nach."} />
        </label>
        {sichtbar && <WandHinweise text={text} />}
        <div className="r-global-akte-tun">
          <button type="button" className="on-knopf" disabled={laeuft === "notiz" || text.trim().length < 3} onClick={() => void speichern()}>{laeuft === "notiz" ? "Speichere …" : sichtbar ? "Für den Kunden speichern" : "Intern speichern"}</button>
          {grund && <span className="r-global-akte-grund">{grund}</span>}
        </div>
        <StelleMeldung stelle={stelle} k="notiz" />
      </div>
      <div className="r-global-akte-block gl-ab-verlauf">
        <AbschnittKopf titel="Verlauf" satz="Neueste Einträge oben."
          rechts={<span className="r-global-akte-marke-leise">{zeilen.length} {zeilen.length === 1 ? "Eintrag" : "Einträge"}</span>} />
        <p className="r-global-akte-legende"><span><i className="on-punkt-farbe gruen" aria-hidden="true" />Kunde sieht das</span><span><i className="on-punkt-farbe still" aria-hidden="true" />nur intern</span></p>
        {zeilen.length === 0 && <p className="r-global-akte-leise">Noch kein Eintrag.</p>}
        <ul className="r-global-akte-verlauf" aria-label="Verlauf des Auftrags">
          {(alle ? zeilen : zeilen.slice(0, VERLAUF_ERST)).map((v, i) => (
            <li key={i}>
              <i className={`on-punkt-farbe ${v.sichtbar ? "gruen" : "still"}`} aria-hidden="true" />
              <div>
                <p>{v.text}</p>
                <small><span>{v.sichtbar ? "Kunde sieht das" : "nur intern"}</span>{v.von && <span>{v.von}</span>}{v.art && <span>{artText(v.art)}</span>}</small>
              </div>
              <time>{zeitText(v.am)}</time>
            </li>
          ))}
        </ul>
        {zeilen.length > VERLAUF_ERST && <div className="r-global-akte-tun"><button type="button" className="on-leise-knopf" aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? "Nur die neuesten zeigen" : `Alle ${zeilen.length} Einträge zeigen`}</button></div>}
      </div>
    </>
  );
}

// ═══ (i) KONTAKT & VERTRAG (vorher rechts in der Spalte) ═════════════════════
function KontaktAbschnitt({ akte, tun, laeuft, stelle, telWunsch }: Werk & { telWunsch: number }) {
  const k = akte.kontakt;
  const bekannt = new Set(FIRMA_FELDER.map(([s]) => s));
  const weitere = Object.entries(akte.firmaVoll).filter(([s]) => !bekannt.has(s) && s !== "ustId" && s !== "art");
  // E-487 (09.11.2026): Telefon eintragen/ändern — vorher gab es dafür kein Feld (Kunden aus Angeboten hatten keine Nummer).
  const [telAuf, setTelAuf] = useState(false);
  const [telNeu, setTelNeu] = useState("");
  const telFeld = useRef<HTMLInputElement>(null);
  // „Telefon eintragen“ oben im Kopf: dieses Feld aufklappen und hineinsetzen.
  useEffect(() => {
    if (!telWunsch || akte.eingeschraenkt) return;
    setTelAuf(true); setTelNeu(k.telefon || "");
    const t = window.setTimeout(() => { telFeld.current?.focus({ preventScroll: true }); telFeld.current?.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" }); }, 80);
    return () => window.clearTimeout(t);
  }, [telWunsch]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (telAuf) telFeld.current?.focus({ preventScroll: true }); }, [telAuf]);
  const telSpeichern = async () => {
    const roh = telNeu.trim();
    if (!roh) return;
    const ok = await tun("telefon", "/telefon", {
      body: { telefon: roh }, gut: "Telefon gespeichert", gutText: "Die Nummer steht jetzt in der Akte; „Anrufen“ geht direkt.",
      lokal: (a) => ({ ...a, kontakt: { ...a.kontakt, telefon: roh } }),
    });
    if (ok) { setTelAuf(false); setTelNeu(""); }
  };
  return (
    <>
      <div className="r-global-akte-block gl-karte-kontakt" data-stelle>
        <AbschnittKopf titel="Kontakt" satz="So erreichst du den Kunden. Die Nummer gilt auch für die Anruf-Erkennung." />
        <dl className="r-global-akte-paare">
          <div><dt>Person</dt><dd>{[k.anrede, k.vorname, k.nachname].filter(Boolean).join(" ") || "—"}</dd></div>
          <div><dt>Funktion</dt><dd>{akte.auftraggeber === "privat" ? "beauftragt selbst, als Privatperson" : k.funktion || "—"}</dd></div>
          <div><dt>E-Mail</dt><dd>{k.email ? <a href={`mailto:${k.email}`}>{k.email}</a> : "—"}</dd></div>
          <div><dt>Telefon</dt><dd>
            <span className="r-global-akte-tel-zeile">
              {k.telefon ? <a href={telLink(k.telefon)}>{k.telefon}</a> : <span className="r-global-akte-leise">noch keine Nummer</span>}
              {/* E-554 Nachbesserung: die Kontaktnummer des Kunden (nicht die US-Nummer) ändert nur die zuständige Person. */}
              {!akte.eingeschraenkt && <button type="button" className="on-leise-knopf klein" aria-expanded={telAuf} onClick={() => { setTelAuf(!telAuf); setTelNeu(k.telefon || ""); }}>
                {telAuf ? "Schließen" : k.telefon ? "Ändern" : "Eintragen"}
              </button>}
            </span>
            {telAuf && !akte.eingeschraenkt && (
              <span className="r-global-akte-tel-feld">
                <input ref={telFeld} type="tel" className="on-eingabe" inputMode="tel" autoComplete="off" value={telNeu} placeholder="+49 171 1234567" aria-label="Telefonnummer des Kunden"
                       aria-invalid={(stelle?.schluessel === "telefon" && stelle.art === "fehler") || undefined}
                       onChange={(e) => setTelNeu(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void telSpeichern(); }} />
                <button type="button" className="on-knopf" disabled={laeuft === "telefon" || !telNeu.trim()} onClick={() => void telSpeichern()}>
                  {laeuft === "telefon" ? "Speichert …" : "Speichern"}
                </button>
              </span>
            )}
            {telAuf && !telNeu.trim() && <small className="r-global-akte-grund">Erst die Nummer eintippen, dann speichern (Enter geht auch).</small>}
            <StelleMeldung stelle={stelle} k="telefon" />
          </dd></div>
          <div><dt>Sprache</dt><dd>{akte.sprache === "en" ? "Englisch" : "Deutsch"}</dd></div>
          {akte.ansprechpartner && <div><dt>Zuständig</dt><dd>{akte.ansprechpartner.name}</dd></div>}
        </dl>
      </div>

      <div className="r-global-akte-block gl-karte-firma">
        <AbschnittKopf titel={akte.auftraggeber === "privat" ? "Auftraggeber (Privatperson)" : "Firmendaten"} />
        <dl className="r-global-akte-paare">
          {FIRMA_FELDER.filter(([s]) => akte.firmaVoll[s]).map(([s, titel]) => <div key={s}><dt>{titel}</dt><dd>{s === "land" ? LAND_NAME[akte.firmaVoll[s]] ?? akte.firmaVoll[s] : akte.firmaVoll[s]}</dd></div>)}
          {Object.keys(akte.firmaVoll).length === 0 && <div><dt>Firma</dt><dd>{akte.firma.name}{akte.firma.ort ? `, ${akte.firma.ort}` : ""}</dd></div>}
          {akte.auftraggeber !== "privat" && <div><dt>USt-IdNr.</dt><dd>{akte.ustId || "nicht angegeben"}</dd></div>}
          {weitere.map(([s, w]) => <div key={s}><dt>{s}</dt><dd>{w}</dd></div>)}
        </dl>
      </div>

      {!akte.eingeschraenkt && <div className="r-global-akte-block gl-karte-papiere">
        <AbschnittKopf titel="Vertrag und Rechnung" satz="Dieselben Dateien, die der Kunde per E-Mail bekommen hat." />
        <div className="r-global-akte-tun">
          {akte.vertragUrl ? <a className="on-leise-knopf" href={akte.vertragUrl} target="_blank" rel="noopener noreferrer">Vertrag (PDF)</a> : <span className="r-global-akte-leise">Kein Vertrag hinterlegt.</span>}
          {akte.rechnungUrl ? <a className="on-leise-knopf" href={akte.rechnungUrl} target="_blank" rel="noopener noreferrer">Rechnung (PDF)</a> : <span className="r-global-akte-leise">Keine Rechnung hinterlegt.</span>}
        </div>
        {/* E-196: Wann die Rechnung für das zweite Betreuungsjahr rausgeht — dieselbe Regel wie der Tageslauf (Server). */}
        {akte.jahresbetreuung.gebucht && (
          <p className="r-global-akte-leise">
            <b>{JAHRESBETREUUNG_MARKE}</b>{akte.jahresbetreuung.preisCents != null ? ` · ${euroText(akte.jahresbetreuung.preisCents)} je Betreuungsjahr` : ""}, alle Gebühren inklusive — auch die Staatsgebühr. Die Rechnung oben enthält nur den Paketpreis.
            {akte.jahresbetreuung.rechnungAb && akte.jahresbetreuung.jahrestag
              ? ` Das zweite Jahr beginnt am ${tagText(akte.jahresbetreuung.jahrestag)}; die Rechnung dafür stellst du ab dem ${tagText(akte.jahresbetreuung.rechnungAb)} — an diesem Tag kommt die Aufgabe dazu.${akte.jahresbetreuung.basis === "start" ? " Gerechnet ab dem Start: Trag den Gründungstag ein, dann zählt er." : ""}`
              : " Wann die Rechnung für das zweite Jahr fällig wird, steht hier, sobald der Auftrag gestartet ist."}
          </p>
        )}
      </div>}
    </>
  );
}

// ── Fahrplan & Werte (22.10.2026) ────────────────────────────────────────────
// Derselbe Editor wie im Chefbüro, über die Office-Wege (/agent/global/auftraege/<ref>/stationen|station|itin|kapital).
// Eigener Lader mit Zeitgrenze und Fehlerweg — „lädt noch“ und „hat nicht geklappt“ sind zwei Zustände.
// E-567: In der Hülle „Mitlesen“ — jede Rückmeldung des Editors steht zusätzlich als Meldung im Bild, ein Feldfehler rollt
// zum Feld, und „Entfernen“ (Karten, Kreditrahmen) fragt im Office-Dialog.
function FahrplanAbschnitt({ basis, akte, frisch, sichtbar, anstoss }: { basis: string; akte: GlobalAkte; frisch: () => void; sichtbar: boolean; anstoss: number }) {
  const [daten, setDaten] = useState<StationenDaten | null>(null);
  const [fehler, setFehler] = useState("");
  const [runde, setRunde] = useState(0);
  // E-607: Der Bereich bleibt beim Reiter-Wechsel stehen. Kommt man zurück (oder klickt „Aktualisieren“), liest er leise neu — der Editor
  // übernimmt neue Werte nur dort, wo niemand tippt.
  useEffect(() => {
    if (!sichtbar) return;
    let aus = false;
    const ab = new AbortController();
    const uhr = window.setTimeout(() => ab.abort(), 15_000);
    setFehler("");
    fetch(`/api/fiaon${basis}/stationen`, { credentials: "include", signal: ab.signal })
      .then(async (r) => { const j = await r.json().catch(() => null); if (!r.ok || !j?.ok) throw new Error(j?.error || `Fehler ${r.status}`); return j; })
      .then((j) => { if (!aus) setDaten({ schritte: j.schritte, gesellschaft: j.gesellschaft, gesellschaftPlus: j.gesellschaftPlus, kapital: j.kapital, kontaktVorschlag: j.kontaktVorschlag ?? null,
        nurStationen: Array.isArray(j.nurStationen) ? j.nurStationen.map(String) : null,
        dokumente: (j.dokumente ?? []).map((d: any) => ({ ...d, name: d.titel, url: `/api/fiaon${basis}/dokument/${encodeURIComponent(d.id)}` })) }); })
      .catch((e) => { if (!aus) setFehler(e?.name === "AbortError" ? "Der Server antwortet gerade nicht." : String(e?.message || e)); })
      .finally(() => window.clearTimeout(uhr));
    return () => { aus = true; ab.abort(); window.clearTimeout(uhr); };
  }, [basis, runde, sichtbar, anstoss]);
  if (fehler && !daten) return <div className="r-global-akte-still" role="alert"><b>Der Fahrplan lässt sich gerade nicht laden.</b><p>{fehler}</p><button type="button" className="on-knopf" onClick={() => setRunde((x) => x + 1)}>Noch einmal laden</button></div>;
  if (!daten) return <div className="r-global-akte-laedt" aria-busy="true" aria-label="Der Fahrplan wird geladen">{[0, 1, 2].map((i) => <div key={i} className="on-skelett" />)}</div>;
  return (
    <Mitlesen fangeEntfernen className="r-global-akte-fahrplan">
      {fehler && <p className="on-fehlertext" role="alert">Neu lesen ging gerade nicht: {fehler} Du siehst den letzten Stand. <button type="button" className="r-global-akte-textknopf" onClick={() => setRunde((x) => x + 1)}>Noch einmal laden</button></p>}
      <GlobalStationen basis={`/api/fiaon${basis}`} ton="hell" onGespeichert={() => { setRunde((x) => x + 1); frisch(); }}
        daten={{ ...daten, dokumente: [...(daten.dokumente ?? []).filter((d: any) => d.pflichtKey), ...akte.dokumente.map((d) => ({ id: d.id, art: d.art, name: d.name, url: `/api/fiaon${basis}/dokument/${encodeURIComponent(d.id)}` }))] }} />
    </Mitlesen>
  );
}

// ── Unterschriften (22.10.2026) ──────────────────────────────────────────────
// Derselbe Editor wie im Chefbüro. E-607: Er bleibt beim Reiter-Wechsel stehen, damit „Angaben für die Dokumente“ nicht verloren geht.
// Kommt man zurück und hat nichts Ungespeichertes getippt, startet er frisch — eine inzwischen eingetragene EIN fehlt dann nicht mehr.
function UnterschriftenAbschnitt({ basis, sichtbar, anstoss, frisch }: { basis: string; sichtbar: boolean; anstoss: number; frisch: () => void }) {
  const getippt = useRef(false);
  const warWeg = useRef(false);
  const [runde, setRunde] = useState(0);
  useEffect(() => {
    if (!sichtbar) { warWeg.current = true; return; }
    if (warWeg.current && !getippt.current) setRunde((n) => n + 1);
    warWeg.current = false;
  }, [sichtbar]);
  const ersterAnstoss = useRef(anstoss);
  useEffect(() => { if (anstoss !== ersterAnstoss.current && !getippt.current) { ersterAnstoss.current = anstoss; setRunde((n) => n + 1); } }, [anstoss]);
  return (
    <div onInput={(e) => { if ((e.target as HTMLElement).closest(".gfo-angaben")) getippt.current = true; }}
         onClick={(e) => { if ((e.target as HTMLElement).closest(".gfo-mitglied button, .gfo-angaben .gst-knopf.leise")) getippt.current = true; }}>
      <Mitlesen className="r-global-akte-formulare">
        <GlobalFormulare key={runde} basis={`/api/fiaon${basis}`} ton="hell" onGeaendert={() => { getippt.current = false; frisch(); }} />
      </Mitlesen>
    </div>
  );
}
