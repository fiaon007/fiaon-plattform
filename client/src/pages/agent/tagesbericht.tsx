// ═══════════════════════════════════════════════════════════════════════════
// /agent/tagesbericht — DER TAGESABSCHLUSS (23.09.2026, E-216)
//
// Justin: „Er wird gefragt: ‚Das System hat folgendes über Ihren heutigen
// Arbeitstag aufgezeichnet …‘ — so detailliert wie möglich, dass er sich denkt
// ‚wow, geil, was die alles wissen‘."
//
// Die Seite hat drei Teile, in dieser Reihenfolge:
//   1. WAS WIR WISSEN — die Aufzeichnung. Zahlen, Zeiten, Namen. Sie steht
//      zuerst, weil sie der Grund ist, warum der Rest ernst genommen wird.
//   2. WAS WIR NICHT WISSEN KÖNNEN — Gespräche über das eigene Telefon und
//      Zusagen, die noch nirgends stehen. Mit Namen, sonst ist es eine Zahl
//      ohne Deckung.
//   3. WIE DER TAG WAR — drei Felder, keine Pflicht.
//
// Die Systemzahl und die Selbstangabe stehen NEBENEINANDER und werden nie
// addiert. Wer 12 gezählte und 38 ergänzte Gespräche hat, soll genau das sehen.
//
// ── E-567 (09.12.2026): im neuen Office-Stil ───────────────────────────────
// Justin: „Mischung aus B und C … nichts Blaues … jeder Knopf, jedes Eingabefeld … achte auch auf Scrollfehler …
// ALLES muss übersichtlich sein, ALLES muss erklärbar sein“.
// VORHER: helle Fläche mit Farben für einen dunklen Grund (Überschrift kaum lesbar), Listen mit bis zu 300 Namen ohne
//   Suche, die Rückmeldung nur als Absatz über dem Knopf — bei einem Netzfehler gar keine (der Knopf hing für immer auf
//   „Speichert …“). Ein zweites „Aktualisieren“ buchte dieselben Nachträge noch einmal in die Akten, unvollständige
//   Zeilen fielen still weg, „Zahlt am …“ ohne Tag löschte eine gespeicherte Zusage, ohne dass es jemand sah.
// NACHHER (von oben nach unten):
//   C  Kopf mit Datum, Gruß und Stand („Abgegeben um 18:04“ / „Fällig ab 17:45“), Kacheln mit je einer dünnen Zahl,
//      „Aufgezeichnet“ zum Lesen (Ergebnisse je Art, alle Namen zu Terminen und Zahlungen).
//   B  „Ergänzen“ als Arbeitsplatz: links die Zahl „übers eigene Handy“ und die Liste der Nachträge (Punkt grau =
//      unvollständig, graphit = bereit, grün = gespeichert, rot = fehlt etwas), rechts der gewählte Nachtrag: Mensch per
//      Suche, Ergebnis als Wahl mit einer Zeile „was dann passiert“. Am Handy Liste → Nachtrag mit „Zurück zur Liste“.
//   „Wie war dein Tag?“ (Stimmung wieder abwählbar, Zähler fürs Ticket) und unten die eine dunkle Stelle der Seite: der
//   Abschluss mit dem Knopf und der Rückmeldung direkt darüber — dazu jede Rückmeldung als Meldung (useMeldung).
//   Gesendete Nachträge stehen danach als „gespeichert“ da und gehen nie ein zweites Mal hinaus. Fehlt etwas, wird die
//   Zeile rot, gewählt und ins Bild gerollt. Ohne Antwort vom Server wird erst nachgesehen, ob der Bericht ankam —
//   ein zweiter Klick bucht nichts doppelt. Die Zahlen frischen sich leise auf (alle 2 Minuten, beim Zurückkommen),
//   das Formular bleibt dabei unberührt.
//   NEU: Fehlt der Bericht von gestern, holt „Jetzt nachholen“ ihn nach — mit dem Tag, den der Server schon annimmt
//   (GET ?tag=, POST tag). Ohne diesen Klick läuft alles wie immer für heute (kein `tag`).
// Logik unverändert: GET/POST /agent/tagesbericht (Pfad, Methode, Felder), sonst immer für heute. „Zahlt am …“ braucht —
//   wie im Ergebnis-Fenster des Office — einen Tag und geht damit als Zusage hinaus, derselbe Weg wie „+ Zusage“
//   (server: nachtraegeBuchen). Ohne Tag hätte der Server eine schon gespeicherte Zusage gelöscht.
// ── E-567 Prüfrunde 1 (10.12.2026) ─────────────────────────────────────────
// VORHER: Kam ein Abgeben ohne Antwort doch an, galten beim nächsten Klick auch spätere, nie gesendete Zeilen als
//   „gespeichert“, und das Formular sprang auf den alten Stand zurück. Jeder Klick mit Prüffehler legte eine weitere
//   Fehler-Meldung an (sie stand noch neben dem Danke). Bucht der Server weniger als gesendet, standen trotzdem alle
//   Zeilen als „gespeichert“ da. Über Mitternacht gingen die Eingaben vom Vortag als Bericht für den neuen Tag hinaus.
// NACHHER: Der nächste Klick sperrt nur, was damals wirklich hinausging, und sendet den Rest normal. Prüffehler stehen nur
//   am Feld, in der Zeile und über dem Knopf; dieselbe Meldung kommt nicht doppelt. Unsichere Zeilen zeigen „bitte
//   prüfen“. Nach Mitternacht bleibt der gezeigte Tag stehen und wird nachgeholt (mit seinem `tag`), statt still zum
//   neuen Tag zu werden. Dazu: Rundgang ohne leere Schritte am Handy, Fehler direkt am Feld.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AgentShell, api } from "./shared";
import { useOffice } from "./OfficeShell";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Zahl, Dialog, zeigeFehler, istHandy, ohneBewegung } from "./office-neu/bausteine";
import { Rundgang, type RundgangSchritt } from "@/components/agent/Rundgang";
import { stufeAusTier } from "@shared/fiaon-kundenstatus";
import { ZAHLT_SOFORT_WERKTAGE, ZAHLT_AM_WERKTAGE_DANACH, SONSTIGES_WERKTAGE } from "@shared/fiaon-wiedervorlage";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-tagesbericht.css";

interface Aufzeichnung {
  tag: string;
  anrufe: { gesamt: number; gespraeche: number; minuten: number; ersterUm: string | null; letzterUm: string | null; nummern: number };
  ergebnisse: { gesamt: number; jeArt: { art: string; text: string; n: number }[] };
  termine: { gebucht: number; namen: string[] };
  zahlungGemeldet: { anzahl: number; namen: string[] };
  mandate: number;
  whatsapp: number;
  erstesZeichen: string | null;
  letztesZeichen: string | null;
}
interface Kunde { id: number; name: string; stufe: number }
interface Daten {
  aufzeichnung: Aufzeichnung;
  kunden: Kunde[];
  ergebnisse: { wert: string; text: string }[];
  stand: { faellig: boolean; abgegeben: boolean; tag: string; abUm: string | null; gestern: { tag: string; fehlt: boolean } };
  sperreAb: string;
  bereits: { abgegebenAm: string; anrufeSelbst: number; gut: string | null; schlecht: string | null; verbesserung: string | null; stimmung: number | null } | null;
}

/**
 * Eine Zeile zum Nachtragen (E-567: mit Schlüssel und Namen, damit sie wählbar ist und ihren Namen behält).
 * In `nachgetragen` ein Gespräch ({ personId, ergebnis } — `datum` nur bei „Zahlt am …“), in `zusagen` eine Zusage
 * ({ personId, datum }). `gespeichert` = Uhrzeit, zu der die Zeile beim Server war — dann geht sie nie wieder hinaus.
 * `pruefen` = gesendet, aber der Server hat von dieser Sorte weniger gebucht als gesendet (welche fehlt, sagt er nicht).
 */
interface Zeile { key: number; personId: number; name: string; ergebnis: string; datum: string; gespeichert: string | null; pruefen?: boolean }
type Art = "g" | "z";
/** Ein Abgeben ohne lesbare Antwort: was damals hinausging (Zeile → als Gespräch „g“ oder Zusage „z“), der Formular-Stand
 *  und der Bericht davor. Der nächste Klick sieht zuerst nach, ob es doch ankam — und bucht nur, was danach dazukam. */
interface Unklar { vorher: string | null; gesendet: Map<string, Art>; form: string; anzahl: { g: number; z: number }; erstesMal: boolean }
interface Eintrag extends Zeile { art: Art }
interface Problem { mensch?: string; ergebnis?: string; datum?: string }
type Ton = "gruen" | "warn" | "rot" | "blau" | "still";

const NETZ = "Keine Verbindung zum Server.";
const LADEFEHLER = "Der Tagesbericht ließ sich nicht laden.";
const ZAHLT_AM = "erreicht_zahlt_am";
/** Reihenfolge der Wahl: das Häufige vorn, was Folgen hat („Abgelehnt“) zuletzt. Unbekannte Werte hinten. */
const REIHE = ["erreicht_zahlt_gleich", "erreicht_zahlt_am", "rueckruf_termin", "erreicht_sonstiges", "erreicht_abgelehnt"];
const STIMMUNG = ["zäh", "mau", "okay", "gut", "stark"];
const TICKET_AB = 10;
const MAX_TEXT = 2000;

const inWerktagen = (n: number) => (n === 1 ? "am nächsten Werktag" : `in ${n} Werktagen`);
const danach = (n: number) => (n === 1 ? "am Werktag danach" : `${n} Werktage danach`);
/** „8.12.“ aus JJJJ-MM-TT. */
const tagZahl = (iso: string) => { const [, m, t] = iso.split("-").map(Number); return m && t ? `${t}.${m}.` : iso; };
/** Wann der Mensch wieder in der Liste steht. Beim Nachholen von gestern rechnet der Server ab JENEM Tag (amTag). */
const spaeter = (n: number, fuer?: string) => (fuer ? (n === 1 ? `am Werktag nach dem ${tagZahl(fuer)}` : `${n} Werktage nach dem ${tagZahl(fuer)}`) : inWerktagen(n));
/**
 * Was eine Wahl bewirkt — in einfachen Worten, gerechnet mit denselben Zahlen wie der Server (shared/fiaon-wiedervorlage.ts,
 * server/lib/fiaon-kontakt-ergebnis.ts). Kein Wert ohne Eintrag fällt weg: er steht mit dem Text des Servers da.
 * `fuer` = der nachgeholte Tag (sonst heute).
 */
const ERGEBNIS: Record<string, { kurz: string; folge: (fuer?: string) => string; ton: Ton }> = {
  erreicht_zahlt_gleich: { kurz: "Zahlt sofort", ton: "blau",
    folge: (f) => `Kommt als Zusage für ${f ? `den ${tagZahl(f)}` : "heute"} in die Akte. Kommt kein Geld, steht der Mensch ${spaeter(ZAHLT_SOFORT_WERKTAGE, f)} wieder in deiner Liste.` },
  erreicht_zahlt_am: { kurz: "Zahlt am …", ton: "still",
    folge: () => "Trag unten den Tag ein, den der Mensch dir genannt hat – dann steht die Zusage in seiner Akte." },
  rueckruf_termin: { kurz: "Rückruf vereinbart", ton: "blau",
    folge: (f) => `Der Mensch steht ${spaeter(1, f)} wieder in deiner Liste. Einen festen Tag trägst du in seiner Akte ein.` },
  erreicht_sonstiges: { kurz: "Sonstiges", ton: "blau",
    folge: (f) => `Das Gespräch wird festgehalten. Der Mensch steht ${spaeter(SONSTIGES_WERKTAGE, f)} wieder in deiner Liste. Was genau war, schreibst du am besten in seine Akte.` },
  erreicht_abgelehnt: { kurz: "Abgelehnt", ton: "warn",
    folge: () => "Der Mensch kommt aus allen Anruflisten: keine Zahlungserinnerung und keine Werbung mehr. Wer schon zahlt, bleibt in deinen Listen." },
};
const zusageFolge = (datum: string) => datum
  ? `Zusage für ${tagKurz(datum)}: Die Zahlungserinnerungen (Mahnlauf) und deine Liste (Pipeline) kennen den Tag dann. Kommt kein Geld, ist der Mensch ${danach(ZAHLT_AM_WERKTAGE_DANACH)} wieder dran.`
  : "Trag den Tag ein, den der Mensch dir genannt hat.";

/** Der Rundgang des Raums (bisher hatte der Tagesbericht keinen — Regel: jede Seite erklärt sich selbst, E-063). */
const RUNDGANG: RundgangSchritt[] = [
  {
    titel: "Dein Tagesabschluss.",
    text: "Am Ende des Tages siehst du hier, was das System über deinen Tag weiß. Du ergänzt, was es nicht wissen kann – "
      + "und gibst den Bericht ab. Das dauert zwei Minuten.",
    tipp: "Fehlt dein Bericht von gestern, steht oben ein Hinweis. Mit „Jetzt nachholen“ gibst du ihn noch ab.",
  },
  {
    ziel: '[data-fiaon="tb-zahlen"]',
    titel: "Das hat das System gezählt.",
    text: "Anrufe über das Office, Minuten am Telefon, gebuchte Ergebnisse und neue Termine. Die Leitung sieht genau "
      + "dieselben Zahlen – keine Zahl über dich, die du nicht selbst siehst.",
  },
  {
    ziel: '[data-fiaon="tb-aufgezeichnet"]',
    titel: "Die Einzelheiten.",
    text: "Welche Ergebnisse du gebucht hast, mit wem du Termine gemacht hast und wer eine Zahlung gemeldet hat. Nur zum "
      + "Lesen. „Aktualisieren“ holt die neuesten Zahlen.",
  },
  {
    ziel: '[data-fiaon="tb-ergaenzen"]',
    titel: "Ergänzen, was das System nicht sieht.",
    text: "Gespräche über dein eigenes Handy und Zahlungszusagen. Such den Menschen, tipp an, was herauskam – darunter "
      + "steht, was dann passiert. Wen du hier einträgst, der steht morgen nicht mehr in deiner Liste.",
    tipp: "Erst die Zahl „Übers eigene Handy erreicht“, dann je Gespräch eine Zeile mit Namen.",
  },
  {
    ziel: '[data-fiaon="tb-tag"]',
    titel: "Wie war dein Tag?",
    text: "Freiwillig: deine Stimmung und drei kurze Fragen. Ein Verbesserungsvorschlag ab zehn Zeichen geht als Ticket "
      + "an die Leitung.",
  },
  {
    ziel: '[data-fiaon="tb-abschluss"]',
    titel: "Abgeben – fertig.",
    text: "Ein Klick speichert alles. Die Bestätigung steht direkt über dem Knopf. Bis Mitternacht kannst du den Bericht "
      + "noch ändern.",
  },
];
// Am Handy ist der ganze Abschluss höher als das Bild — die Karte des Rundgangs läge dann auf dem Knopf. Dort zeigt der
// letzte Schritt nur auf Knopf und Rückmeldung. Ist am Handy ein Nachtrag offen, sind Kopf, Kacheln und Abschluss
// ausgeblendet: Dann erklärt der Rundgang nur, was zu sehen ist (keine Schritte ins Leere). Feste Listen, damit der
// Rundgang nicht bei jedem Zeichnen neu misst und rollt.
const RUNDGANG_HANDY: RundgangSchritt[] = RUNDGANG.map((s) => (s.ziel === '[data-fiaon="tb-abschluss"]' ? { ...s, ziel: '[data-fiaon="tb-abschluss-fuss"]' } : s));
const RUNDGANG_HANDY_NACHTRAG: RundgangSchritt[] = RUNDGANG_HANDY.filter((s) => !s.ziel || s.ziel.includes("tb-ergaenzen"));

// ── Kleine Helfer (nur Anzeige) ──────────────────────────────────────────────
/** „Mittwoch, 9. Dezember“ aus JJJJ-MM-TT — ohne die Zeitzone des Geräts. Zwischen Tag und Monat ein festes Leerzeichen:
 *  kein Umbruch mitten im Datum („9. / Dezember“). */
function tagLang(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).replace(/(\d+\.) /, "$1 ");
}
/** Der Tag in Berlin als JJJJ-MM-TT — heute oder der eines Zeitpunkts (Hausregel: Berliner Zeit nur über formatToParts). */
function berlinHeute(wann: Date = new Date()): string {
  const t: Record<string, string> = {};
  if (Number.isNaN(wann.getTime())) return "";
  for (const p of new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(wann)) t[p.type] = p.value;
  return `${t.year}-${t.month}-${t.day}`;
}
/** „Fr., 12.12.“ */
function tagKurz(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" });
}
/** Uhrzeit (Berlin) eines Zeitstempels, „18:04“. */
function uhrzeit(v: string | null | undefined): string {
  if (!v) return "";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
}
const jetztUhr = () => new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const mehrzahl = (n: number, eins: string, viele: string) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
const normal = (s: string) => s.toLocaleLowerCase("de-DE").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");
const initialen = (name: string) => name.split(/\s+/).filter(Boolean).map((t) => t[0]).join("").slice(0, 2).toUpperCase() || "?";
const ergebnisKurz = (wert: string, ergebnisse: Daten["ergebnisse"]) => ERGEBNIS[wert]?.kurz ?? ergebnisse.find((e) => e.wert === wert)?.text ?? wert;
const rang = (wert: string) => { const i = REIHE.indexOf(wert); return i < 0 ? REIHE.length : i; };
/** Die kleine Zeile der Kachel „Termine“: die ersten zwei Namen und wie viele noch (alle Namen stehen in „Aufgezeichnet“). */
function terminKurz(t: Aufzeichnung["termine"]): string {
  if (!t.gebucht) return "noch keiner";
  const gezeigt = t.namen.slice(0, 2);
  if (!gezeigt.length) return "ohne Namen";
  const rest = t.gebucht - gezeigt.length;
  return `${gezeigt.join(", ")}${rest > 0 ? ` und ${rest.toLocaleString("de-DE")} mehr` : ""}`;
}
/** Ein Gespräch „Zahlt am …“ mit Tag geht als Zusage hinaus (sonst löschte der Server eine gespeicherte Zusage). */
const alsZusage = (e: Pick<Eintrag, "art" | "ergebnis" | "datum">) => e.art === "z" || (e.ergebnis === ZAHLT_AM && !!e.datum);
const zeilenId = (e: Pick<Eintrag, "art" | "key">) => `${e.art}${e.key}`;
/** Erst zeichnen lassen, dann scrollen/fokussieren. */
const nachDemZeichnen = (f: () => void) => window.requestAnimationFrame(() => window.requestAnimationFrame(f));
const bewegung = (): ScrollBehavior => (ohneBewegung() ? "auto" : "smooth");
/** Nach einem Ansichtswechsel (anderer Tag, „Nochmal laden“) ist der geklickte Knopf weg — der Fokus beginnt oben bei der
 *  Überschrift, nicht im Nichts. */
const fokusTitel = () => nachDemZeichnen(() => { const h = document.querySelector<HTMLElement>(".r-tagesbericht .on-titel"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } });
/** Nach einem Ladefehler: Fokus auf „Nochmal laden“ (sonst stand er nach dem Klick auf body). */
const fokusLadefehler = () => nachDemZeichnen(() => document.querySelector<HTMLElement>(".r-tagesbericht-ladefehler .on-knopf")?.focus({ preventScroll: true }));
/** Das erste rote Feld eines Nachtrags (in Lese-Reihenfolge: rotes Feld oder Fehlertext) samt seiner Beschriftung. */
const erstesRotesFeld = (akte: HTMLElement | null): HTMLElement | null => {
  const rot = akte?.querySelector<HTMLElement>('[aria-invalid="true"], .on-fehlertext');
  return rot?.closest<HTMLElement>(".r-tagesbericht-suche, .r-tagesbericht-wahl, .r-tagesbericht-datum, .on-feld") ?? akte ?? null;
};

// ── Zeichen: selbst gezeichnet, 1,5-px-Strich, currentColor (AGENTS.md: keine Icon-Bibliotheken) ──
function Zeichen({ d, groesse = 16, strich = 1.6, className }: { d: ReactNode; groesse?: number; strich?: number; className?: string }) {
  return <svg className={className} width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strich} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
}
const HAKEN = <path d="M5 12.5l4.2 4.2L19 7" />;
const PFEIL_LINKS = <path d="M15 18l-6-6 6-6" />;
const LUPE = <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></>;
const TELEFON = <path d="M5.5 4.5h3l1.5 4-2 1.2a11 11 0 0 0 6.3 6.3l1.2-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 4 6.1a1.5 1.5 0 0 1 1.5-1.6z" />;
const PLUS = <path d="M12 5.5v13M5.5 12h13" />;
const MINUS = <path d="M5.5 12h13" />;
const NEU_LADEN = <><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" /><path d="M19.5 4.5v4h-4" /></>;

export default function Tagesbericht() {
  return <AgentShell><TagesberichtInnen /></AgentShell>;
}

function TagesberichtInnen() {
  useNeueSeite("Tagesbericht");
  const melden = useMeldung();
  const { vorname } = useOffice();
  /**
   * Meldungen dieser Seite (E-567 Prüfrunde 1): Dieselbe Meldung kommt nicht ein zweites Mal, solange die erste noch steht
   * (Fehler 7 s, sonst 4,2 s — so lange zeigt der Rahmen sie). Klappt das Abgeben kurz nach einem Fehler doch, sagt die
   * Erfolgsmeldung das dazu — dann liest sich der Fehler darüber als „vorhin“, nicht als Widerspruch.
   */
  const letzteMeldung = useRef<{ text: string; art: "gut" | "fehler"; am: number } | null>(null);
  const abgebenFehlerAm = useRef(0);
  /** Gibt zurück, ob die Meldung wirklich neu erschien (false = dieselbe steht noch da). */
  const sagen = useCallback((text: string, art: "gut" | "fehler" = "gut"): boolean => {
    const jetzt = Date.now();
    const l = letzteMeldung.current;
    if (l && l.text === text && l.art === art && jetzt - l.am < (art === "fehler" ? 7000 : 4200)) return false;
    letzteMeldung.current = { text, art, am: jetzt };
    melden(text, art);
    return true;
  }, [melden]);
  /**
   * Das Danke nach einem Abgabe-Fehler (Fix-Runde 1, „muss“): Steht die rote Meldung noch, beginnt das Danke mit „Jetzt hat
   * es geklappt:“ — und bleibt mindestens so lange stehen wie die rote (der Rahmen zeigt Fehler 7 s, Gutes 4,2 s). Sonst blieb
   * am Handy am Ende nur „Speichern ging nicht“ im Bild, obwohl der Bericht gespeichert war.
   */
  const gutNachFehler = useCallback((kurz: string, mitVorsatz = true) => {
    const rest = abgebenFehlerAm.current + 7000 - Date.now();
    const text = rest > 0 && mitVorsatz ? `Jetzt hat es geklappt: ${kurz}` : kurz;
    sagen(text);
    abgebenFehlerAm.current = 0;
    // Würde die rote Meldung das Danke überleben: das Danke genau dann noch einmal zeigen, wenn das erste geht.
    if (rest > 4200) window.setTimeout(() => { letzteMeldung.current = { text, art: "gut", am: Date.now() }; melden(text, "gut"); }, 4200);
  }, [sagen, melden]);
  /** Wie oft hintereinander derselbe Abgabe-Fehler kam (für „2. Versuch, 17:50 Uhr“ über dem Knopf). */
  const [fehlerVersuch, setFehlerVersuch] = useState<{ n: number; um: string; text: string } | null>(null);
  // Am Handy (unter 900 px) zeigt der Rundgang andere Schritte — die Breite wird beobachtet, nicht nur einmal gelesen.
  const [handy, setHandy] = useState(istHandy);
  useEffect(() => {
    const mq = window.matchMedia?.("(max-width: 899px)");
    if (!mq) return;
    const f = () => setHandy(mq.matches);
    mq.addEventListener?.("change", f);
    return () => mq.removeEventListener?.("change", f);
  }, []);

  const [d, setD] = useState<Daten | null>(null);
  /** Fehler beim Abgeben (Server oder Netz). */
  const [fehler, setFehler] = useState<string | null>(null);
  const [ladeFehler, setLadeFehler] = useState<string | null>(null);
  const [auffrischFehler, setAuffrischFehler] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [laedt, setLaedt] = useState(false);
  const [frischt, setFrischt] = useState(false);
  const [fertig, setFertig] = useState<string | null>(null);
  const [stand, setStand] = useState("");

  const [anrufeSelbst, setAnrufeSelbst] = useState("");
  const [nachgetragen, setNachgetragen] = useState<Zeile[]>([]);
  const [zusagen, setZusagen] = useState<Zeile[]>([]);
  const [gut, setGut] = useState("");
  const [schlecht, setSchlecht] = useState("");
  const [verbesserung, setVerbesserung] = useState("");
  const [stimmung, setStimmung] = useState<number | null>(null);

  // E-567: nur Anzeige — welcher Nachtrag ist gewählt, ist er am Handy offen, welche Zeilen wurden beim letzten
  // Abgeben geprüft (nur sie zeigen ihre Fehler — eine neue, leere Zeile wird nicht sofort rot; `null` = noch nicht
  // versucht bzw. danach gespeichert), was wurde zuletzt entfernt (für „Rückgängig“).
  const [wahl, setWahl] = useState<{ art: Art; key: number } | null>(null);
  const [akteOffen, setAkteOffen] = useState(false);
  const [geprueft, setGeprueft] = useState<Set<string> | null>(null);
  const [weg, setWeg] = useState<{ e: Eintrag; n: number } | null>(null);

  const schluessel = useRef(1);
  const geladenAm = useRef(0);
  const busyRef = useRef(false);
  /** Ein Abgeben ohne Antwort (siehe `Unklar`). Der nächste Klick sieht zuerst nach, ob es doch ankam. */
  const unklar = useRef<Unklar | null>(null);
  /** Welcher Tag steht gerade da (aus der letzten Antwort)? Und gibt es ungespeicherte Eingaben? — für Mitternacht. */
  const gezeigterTag = useRef("");
  const geaendertRef = useRef(false);
  const fokusSuche = useRef(false);
  const platzRef = useRef<HTMLElement>(null);
  const akteRef = useRef<HTMLDivElement>(null);
  const zahlRef = useRef<HTMLDivElement>(null);
  const fussRef = useRef<HTMLDivElement>(null);
  const knopfRef = useRef<HTMLButtonElement>(null);
  const auffrischRef = useRef<HTMLButtonElement>(null);

  // E-567: Für welchen Tag gilt der Bericht? `null` = heute (wie immer, ohne `tag`). Sonst der fehlende Bericht von
  // gestern — der Server kann ihn schon (GET ?tag=JJJJ-MM-TT, POST tag; server/routes/fiaon-tagesbericht.ts).
  // `tagNr` zählt die Wechsel: Eine Antwort, die noch für den alten Tag unterwegs war, wird verworfen.
  const [fuerTag, setFuerTag] = useState<string | null>(null);
  const fuerTagRef = useRef<string | null>(null);
  const tagNr = useRef(0);
  /** Wechsel mit ungespeicherten Eingaben: erst fragen. `undefined` = keine Frage offen; sonst das Ziel (null = heute). */
  const [wechselZiel, setWechselZiel] = useState<string | null | undefined>(undefined);

  // ── Laden ────────────────────────────────────────────────────────────────
  const holen = useCallback(async (): Promise<{ daten: Daten | null; fehler: string | null; veraltet?: boolean }> => {
    const nr = tagNr.current;
    const t = fuerTagRef.current;
    try {
      const r = await api(t ? `/agent/tagesbericht?tag=${encodeURIComponent(t)}` : "/agent/tagesbericht");
      if (nr !== tagNr.current) return { daten: null, fehler: null, veraltet: true };
      if (r.ok && r.json?.aufzeichnung) return { daten: r.json as Daten, fehler: null };
      return { daten: null, fehler: String(r.json?.error || LADEFEHLER) };
    } catch { return nr !== tagNr.current ? { daten: null, fehler: null, veraltet: true } : { daten: null, fehler: NETZ }; }
  }, []);
  const uebernehmen = useCallback((j: Daten, formular: boolean) => {
    setD(j); geladenAm.current = Date.now(); setStand(jetztUhr()); setAuffrischFehler(null);
    gezeigterTag.current = j.aufzeichnung.tag;
    if (formular && j.bereits) {
      setAnrufeSelbst(String(j.bereits.anrufeSelbst || ""));
      setGut(j.bereits.gut ?? ""); setSchlecht(j.bereits.schlecht ?? "");
      setVerbesserung(j.bereits.verbesserung ?? ""); setStimmung(j.bereits.stimmung ?? null);
    }
  }, []);
  /** Erstes Laden, „Nochmal laden“ und nach dem Abgeben: die Daten UND das Formular aus dem gespeicherten Bericht. */
  const laden = useCallback(async () => {
    setLaedt(true);
    const { daten, fehler: f, veraltet } = await holen();
    if (veraltet) return null;
    if (daten) { uebernehmen(daten, true); setLadeFehler(null); }
    else if (geladenAm.current) setAuffrischFehler(f);
    else setLadeFehler(f);
    setLaedt(false);
    return daten;
  }, [holen, uebernehmen]);
  useEffect(() => { void laden(); }, [laden]);
  /** Ab jetzt gilt der Bericht für `tag` (wie „Jetzt nachholen“) — ohne etwas zu verwerfen. Für Mitternacht: Die Eingaben
   *  gehören zu dem Tag, der dasteht, nicht zum neuen. Antworten, die noch für den alten Stand unterwegs sind, verfallen. */
  const alsNachholen = useCallback((tag: string) => {
    tagNr.current += 1; fuerTagRef.current = tag; setFuerTag(tag);
  }, []);
  /** Mitternacht ohne ungespeicherte Eingaben: Der neue Tag beginnt leer (die Zeilen von gestern gehören zu gestern). */
  const neuerTag = useCallback((j: Daten) => {
    unklar.current = null;
    setNachgetragen([]); setZusagen([]); setWahl(null); setAkteOffen(false); setGeprueft(null); setWeg(null);
    setFehler(null); setFehlerVersuch(null); setFertig(null);
    setAnrufeSelbst(""); setGut(""); setSchlecht(""); setVerbesserung(""); setStimmung(null);
    uebernehmen(j, true);
    sagen(`Ein neuer Tag hat begonnen – hier steht jetzt ${tagLang(j.aufzeichnung.tag)}.`);
  }, [uebernehmen, sagen]);
  /** Nur die Zahlen — nie das Formular (sonst überschriebe das Auffrischen, was gerade getippt wird). */
  const leiseLaden = useCallback(async (zeigen = false): Promise<Daten | null> => {
    const { daten, fehler: f, veraltet } = await holen();
    if (veraltet) return null;
    if (!daten) { if (zeigen) setAuffrischFehler(f); return null; }
    // Mitternacht (E-567 Prüfrunde 1): Ohne `tag` antwortet der Server schon für den neuen Tag. Stehen ungespeicherte
    // Eingaben da, bleibt der gezeigte Tag — er wird nachgeholt, statt dass die Eingaben als Bericht für den neuen Tag
    // hinausgehen. Ohne Eingaben beginnt der neue Tag.
    const alt = gezeigterTag.current;
    if (!fuerTagRef.current && alt && daten.aufzeichnung.tag !== alt) {
      if (!geaendertRef.current) { neuerTag(daten); return daten; }
      alsNachholen(alt);
      sagen(`Mitternacht ist vorbei. Deine Eingaben bleiben und zählen für ${tagLang(alt)} – du holst diesen Bericht jetzt nach.`);
      const fuerAlt = await holen();
      if (fuerAlt.daten) uebernehmen(fuerAlt.daten, false);
      return fuerAlt.daten;
    }
    uebernehmen(daten, false);
    return daten;
  }, [holen, uebernehmen, neuerTag, alsNachholen, sagen]);
  // Frisch halten, ohne zu stören: alle zwei Minuten und beim Zurückkommen ins Fenster (nicht während des Abgebens).
  useEffect(() => {
    const pruefen = () => {
      if (!geladenAm.current || busyRef.current || document.visibilityState !== "visible") return;
      if (Date.now() - geladenAm.current > 60_000) void leiseLaden();
    };
    const takt = window.setInterval(pruefen, 120_000);
    window.addEventListener("focus", pruefen);
    document.addEventListener("visibilitychange", pruefen);
    return () => { window.clearInterval(takt); window.removeEventListener("focus", pruefen); document.removeEventListener("visibilitychange", pruefen); };
  }, [leiseLaden]);
  const auffrischen = async () => {
    setFrischt(true);
    const neu = await leiseLaden(true);
    setFrischt(false);
    if (neu) sagen(`Die Zahlen sind frisch – Stand ${jetztUhr()} Uhr.`);
    else sagen("Die Zahlen ließen sich gerade nicht auffrischen.", "fehler");
    // Der Knopf war beim Laden gesperrt und hat dabei den Fokus verloren — danach steht er wieder darauf.
    nachDemZeichnen(() => { if (document.activeElement === document.body) auffrischRef.current?.focus({ preventScroll: true }); });
  };
  /** Den Tag wechseln (heute ↔ der fehlende Bericht von gestern). Was eingegeben war, gehört zum alten Tag — weg damit. */
  const wechsle = (ziel: string | null) => {
    if (busyRef.current) return;
    tagNr.current += 1; fuerTagRef.current = ziel; setFuerTag(ziel); setWechselZiel(undefined);
    unklar.current = null; geladenAm.current = 0; gezeigterTag.current = "";
    setD(null); setLadeFehler(null); setAuffrischFehler(null); setFehler(null); setFehlerVersuch(null); setFertig(null); setStand("");
    setNachgetragen([]); setZusagen([]); setWahl(null); setAkteOffen(false); setGeprueft(null); setWeg(null);
    setAnrufeSelbst(""); setGut(""); setSchlecht(""); setVerbesserung(""); setStimmung(null);
    void laden().then((neu) => {
      // Klappt das Laden nicht, ist der geklickte Knopf weg — der Fokus geht auf „Nochmal laden“, nicht ins Nichts.
      if (!neu) { fokusLadefehler(); return; }
      sagen(ziel ? `Du holst jetzt den Bericht für ${tagLang(ziel)} nach.` : "Du bist wieder beim Bericht für heute.");
      fokusTitel();
    });
  };
  /** Mit ungespeicherten Eingaben erst fragen (Dialog), sonst gleich wechseln. */
  const wechseln = (ziel: string | null) => { if (geaendert) setWechselZiel(ziel); else wechsle(ziel); };

  // ── Die Nachträge ────────────────────────────────────────────────────────
  /** Der echte heutige Tag (Berlin, vom Server) — frühester Tag für eine Zusage, auch beim Nachholen von gestern. */
  const heute = d?.stand.tag || d?.aufzeichnung.tag || "";
  const eintraege: Eintrag[] = useMemo(() => [
    ...nachgetragen.map((z) => ({ ...z, art: "g" as const })),
    ...zusagen.map((z) => ({ ...z, art: "z" as const })),
  ].sort((x, y) => x.key - y.key), [nachgetragen, zusagen]);
  const gewaehlt = wahl ? eintraege.find((e) => e.art === wahl.art && e.key === wahl.key) ?? null : null;
  /** Was einer Zeile fehlt — nur ungespeicherte; dieselbe Person zweimal in einer Abgabe ist fast immer ein Versehen. */
  const probleme = useMemo(() => {
    const m = new Map<string, Problem>();
    const gesehen = new Set<string>();
    for (const e of eintraege) {
      if (e.gespeichert) continue;
      const p: Problem = {};
      if (!e.personId) p.mensch = e.art === "g" ? "Bitte wähle, mit wem du gesprochen hast." : "Bitte wähle, wer dir die Zahlung zugesagt hat.";
      else {
        const k = `${alsZusage(e) ? "z" : "g"}${e.personId}`;
        if (gesehen.has(k)) p.mensch = `${e.name} steht schon in deinen Nachträgen. Zweimal mit diesem Menschen gesprochen? Trag nur das letzte Ergebnis ein und entferne die andere Zeile.`;
        gesehen.add(k);
      }
      if (e.art === "g" && !e.ergebnis) p.ergebnis = "Bitte wähle, was herauskam.";
      // „Zahlt am …“ braucht einen Tag — wie im Ergebnis-Fenster des Office (ErgebnisWahl). Ohne Tag hätte der Server
      // eine schon gespeicherte Zusage gelöscht (zusageDatum leer → promised_payment_date = null).
      if ((e.art === "z" || e.ergebnis === ZAHLT_AM) && !e.datum) p.datum = "Bitte trag den Tag ein, an dem gezahlt werden soll.";
      if (e.datum && heute && e.datum < heute) p.datum = "Dieser Tag ist schon vorbei. Bitte heute oder einen späteren Tag wählen.";
      if (p.mensch || p.ergebnis || p.datum) m.set(zeilenId(e), p);
    }
    return m;
  }, [eintraege, heute]);
  const zahlFehler = anrufeSelbst.trim() !== "" && !/^\d{1,3}$/.test(anrufeSelbst.trim()) ? "Bitte eine ganze Zahl von 0 bis 999." : null;

  /** Neu angelegt → den Nachtrag ins Bild holen und ins Suchfeld; am Handy geöffnet → oben beginnen, Fokus auf „Zurück“. */
  useEffect(() => {
    if (!wahl) return;
    const suche = fokusSuche.current;
    fokusSuche.current = false;
    if (!suche && !(akteOffen && istHandy())) return;
    nachDemZeichnen(() => {
      const akte = akteRef.current;
      if (!akte) return;
      if (istHandy()) platzRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
      else akte.scrollIntoView({ block: "nearest", behavior: bewegung() });
      const ziel = (suche ? akte.querySelector<HTMLElement>(".r-tagesbericht-suche input") : null)
        ?? (istHandy() ? akte.querySelector<HTMLElement>(".r-tagesbericht-zurueck") : null);
      ziel?.focus({ preventScroll: true });
    });
  }, [wahl, akteOffen]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Eine neue, leere Zeile — gleich gewählt, am Handy offen, der Fokus im Suchfeld. */
  const neueZeile = (art: Art): Zeile => {
    const z: Zeile = { key: schluessel.current++, personId: 0, name: "", ergebnis: "", datum: "", gespeichert: null };
    fokusSuche.current = true;
    setWahl({ art, key: z.key }); setWeg(null); setAkteOffen(true);
    return z;
  };
  const dazu = (z: Zeile) => (v: Zeile[]) => [...v, z];
  const aendern = (e: Eintrag, patch: Partial<Zeile>) => {
    const p = { ...patch };
    if (p.ergebnis !== undefined && p.ergebnis !== ZAHLT_AM) p.datum = "";
    (e.art === "g" ? setNachgetragen : setZusagen)((v) => v.map((x) => (x.key === e.key ? { ...x, ...p } : x)));
    setWeg(null);
  };
  const waehlen = (e: Eintrag) => {
    setWahl({ art: e.art, key: e.key }); setWeg(null);
    if (istHandy()) { setAkteOffen(true); return; }
    // Schmaler Rechner (Liste und Nachtrag untereinander): Liegt der Nachtrag unten außerhalb des Bilds, kommt er herauf.
    nachDemZeichnen(() => {
      const akte = akteRef.current;
      if (akte && akte.getBoundingClientRect().top > window.innerHeight - 140) akte.scrollIntoView({ block: "start", behavior: bewegung() });
    });
  };
  /** Am Handy zurück zur Liste: die Zeile steht wieder im Bild und hat den Fokus. */
  const zurListe = (zeile: Eintrag | null) => {
    setAkteOffen(false);
    nachDemZeichnen(() => {
      const el = zeile ? document.getElementById(`r-tagesbericht-z-${zeilenId(zeile)}`) : null;
      if (el) { el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); }
      else platzRef.current?.scrollIntoView({ block: "start" });
    });
  };
  /** Nimmt eine ungespeicherte Zeile heraus, merkt sie für „Rückgängig“ und wählt die nächste. */
  const entfernen = (e: Eintrag) => {
    const i = eintraege.findIndex((x) => x.art === e.art && x.key === e.key);
    const rest = eintraege.filter((x) => !(x.art === e.art && x.key === e.key));
    const naechste = rest[Math.min(Math.max(i, 0), rest.length - 1)] ?? null;
    (e.art === "g" ? setNachgetragen : setZusagen)((v) => v.filter((x) => x.key !== e.key));
    setWeg((w) => ({ e, n: (w?.n ?? 0) + 1 }));
    if (istHandy()) { setWahl(null); zurListe(null); }
    else setWahl(naechste ? { art: naechste.art, key: naechste.key } : null);
    // Der Knopf „Entfernen“ ist mit der Zeile weg — der Fokus geht auf „Rückgängig“ (Enter holt sie zurück).
    nachDemZeichnen(() => { const k = document.querySelector<HTMLElement>(".r-tagesbericht-weg button"); k?.focus({ preventScroll: true }); k?.scrollIntoView({ block: "nearest" }); });
  };
  const rueckgaengig = () => {
    if (!weg) return;
    const { e } = weg;
    const z: Zeile = { key: e.key, personId: e.personId, name: e.name, ergebnis: e.ergebnis, datum: e.datum, gespeichert: e.gespeichert, pruefen: e.pruefen };
    (e.art === "g" ? setNachgetragen : setZusagen)((v) => [...v, z].sort((x, y) => x.key - y.key));
    setWeg(null); setWahl({ art: e.art, key: e.key });
    sagen(`Wieder da: ${e.name || "die leere Zeile"}.`);
    nachDemZeichnen(() => document.getElementById(`r-tagesbericht-z-${zeilenId(e)}`)?.focus({ preventScroll: true }));
  };
  useEffect(() => {
    if (!weg) return;
    const t = window.setTimeout(() => {
      // Stand der Fokus noch auf „Rückgängig“, springt er nicht ins Nichts, sondern zur Liste.
      const hatteFokus = !!document.activeElement?.closest(".r-tagesbericht-weg");
      setWeg(null);
      if (hatteFokus) nachDemZeichnen(() => document.querySelector<HTMLElement>(".r-tagesbericht-zeile.an, .r-tagesbericht-zeile, .r-tagesbericht-dazu button")?.focus({ preventScroll: true }));
    }, 10_000);
    return () => window.clearTimeout(t);
  }, [weg?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const zeilenTasten = (ev: React.KeyboardEvent) => {
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    ev.preventDefault();
    const i = eintraege.findIndex((x) => gewaehlt && x.art === gewaehlt.art && x.key === gewaehlt.key);
    const n = eintraege[Math.max(0, Math.min(eintraege.length - 1, i + (ev.key === "ArrowDown" ? 1 : -1)))];
    if (n) { setWahl({ art: n.art, key: n.key }); document.getElementById(`r-tagesbericht-z-${zeilenId(n)}`)?.focus(); }
  };
  /** Die erste Zeile mit Fehler wählen und ins Bild holen (Fehler stehen am Feld; der Fokus geht aufs erste rote Feld). */
  const zeigeErstesProblem = () => {
    const e = eintraege.find((x) => probleme.has(zeilenId(x)) && (!geprueft || geprueft.has(zeilenId(x))))
      ?? eintraege.find((x) => probleme.has(zeilenId(x)));
    if (!e) return;
    setWahl({ art: e.art, key: e.key });
    if (istHandy()) setAkteOffen(true);
    // In die Bildmitte kommt das erste rote Feld — nicht der ganze, am Handy sehr hohe Nachtrag (sonst lagen Titel und
    // Feld außer Sicht oder unter der Meldung oben).
    window.setTimeout(() => zeigeFehler(erstesRotesFeld(akteRef.current)), 90);
  };

  // ── Geändert seit dem letzten Speichern? ─────────────────────────────────
  const b = d?.bereits ?? null;
  const offen = eintraege.filter((e) => !e.gespeichert);
  const formGleich = b
    ? (Number(anrufeSelbst) || 0) === (b.anrufeSelbst || 0) && gut.trim() === (b.gut ?? "").trim() && schlecht.trim() === (b.schlecht ?? "").trim()
      && verbesserung.trim() === (b.verbesserung ?? "").trim() && (stimmung ?? null) === (b.stimmung ?? null)
    : !(Number(anrufeSelbst) || 0) && !gut.trim() && !schlecht.trim() && !verbesserung.trim() && stimmung == null;
  const geaendert = offen.length > 0 || !formGleich;
  geaendertRef.current = geaendert;
  /** Das Formular so, wie der Server es speichert (getrimmt, 0–999) — zum Vergleich mit einem Abgeben ohne Antwort. */
  const formStand = () => JSON.stringify([Math.max(0, Math.min(999, Math.round(Number(anrufeSelbst) || 0))), gut.trim(), schlecht.trim(), verbesserung.trim(), stimmung ?? null]);

  // ── Abgeben ──────────────────────────────────────────────────────────────
  /** Rückmeldung UND Knopf ins Bild (scroll-margin unten hält beide über Rundgang- und Telefonknopf). Ohne weiche Bewegung
   *  (Fix-Runde 1): Ein weiches Rollen brach durch das Neuladen danach ab — die letzte Zeile lag dann unter dem Rundgang-Knopf. */
  const zeigeRueck = () => {
    const hin = () => {
      const f = fussRef.current;
      if (!f) return;
      f.scrollIntoView({ block: "nearest", behavior: "auto" });
      // Der Browser lässt den Abstand unten (scroll-margin) weg, weil die dunkle Karte ihren Inhalt beschneidet — also selbst nachrollen.
      const zuTief = f.getBoundingClientRect().bottom + (parseFloat(getComputedStyle(f).scrollMarginBottom) || 0) - window.innerHeight;
      if (zuTief > 0) document.getElementById("root")?.scrollBy(0, zuTief);
    };
    nachDemZeichnen(hin);
    // Die Karte wächst durch das Danke noch ein Stück, wenn die neuen Daten gezeichnet sind — dann einmal nachziehen.
    window.setTimeout(hin, 320);
  };
  /**
   * Die gesendeten Zeilen sind beim Server: als „gespeichert“ sperren — sie gehen nie ein zweites Mal hinaus.
   * `gesendet`: Zeile („g12“, „z13“) → hinausgegangen als Gespräch („g“) oder als Zusage („z“). Hat der Server von einer
   * Sorte weniger gebucht als gesendet, weiß niemand, welche Zeile fehlt: Dann tragen die Zeilen dieser Sorte „bitte
   * prüfen“ (weiter gesperrt — die anderen sind ja gebucht).
   */
  const alsGespeichert = (gesendet: Map<string, Art>, unsicher?: { g: boolean; z: boolean }) => {
    const zeit = jetztUhr();
    const setzen = (art: Art) => (v: Zeile[]) => v.map((z) => {
      const als = gesendet.get(`${art}${z.key}`);
      return als ? { ...z, gespeichert: zeit, pruefen: !!unsicher?.[als] } : z;
    });
    setNachgetragen(setzen("g")); setZusagen(setzen("z"));
  };
  const abgeben = async () => {
    if (busyRef.current || !d) return;
    setFehler(null); setFertig(null); setGeprueft(new Set(eintraege.map(zeilenId)));
    // Was fehlt, steht am Feld, in der roten Zeile und über dem Knopf — dorthin rollt die Seite, der Fokus springt aufs
    // Feld. Keine Meldung zusätzlich (E-567 Prüfrunde 1: sie kam bei jedem Klick neu und stand noch neben dem Danke).
    if (zahlFehler) { zeigeFehler(zahlRef.current); return; }
    if (probleme.size > 0) { zeigeErstesProblem(); return; }
    // Mitternacht ist vorbei, die Seite zeigt noch den alten Tag: Der Bericht gehört zu dem Tag, der dasteht. Er geht mit
    // dessen `tag` hinaus (wie beim Nachholen) — nicht still als Bericht für den neuen Tag.
    if (!fuerTagRef.current && d.aufzeichnung.tag && berlinHeute() > d.aufzeichnung.tag) alsNachholen(d.aufzeichnung.tag);
    const form = formStand();
    busyRef.current = true; setBusy(true);
    // Der Fehler steht über dem Knopf, und die Seite rollt dorthin. Eine rote Meldung zusätzlich gibt es nur, wenn du die
    // Seite schon verlassen hast (Fuß nicht mehr da) — sonst stünde sie beim zweiten Versuch noch neben dem Danke. Der Satz dort zählt die Versuche mit (sonst sah ein
    // zweiter Klick mit demselben Fehler aus, als hätte der Knopf nichts getan).
    const scheitern = (t: string) => {
      setFehler(t);
      setFehlerVersuch((v) => ({ n: v && v.text === t ? v.n + 1 : 1, um: jetztUhr(), text: t }));
      const jetzt = Date.now();
      if (!fussRef.current && jetzt - abgebenFehlerAm.current > 7000 && sagen(t, "fehler")) abgebenFehlerAm.current = jetzt;
      zeigeRueck();
    };
    try {
      let vorher = d.bereits?.abgegebenAm ?? null;
      let erstesMal = !d.bereits;
      /** Zeilen, die ein früheres Abgeben ohne Antwort doch gebucht hat — sie gehen nicht noch einmal hinaus. */
      let schonDa = new Map<string, Art>();
      // Kam ein früheres Abgeben ohne Antwort doch an? Dann davon nichts noch einmal buchen.
      const u = unklar.current;
      if (u) {
        const neu = await leiseLaden();
        if (!neu) { scheitern(`${NETZ} Prüf dein Internet und versuch es dann noch einmal – doppelt gebucht wird dabei nichts.`); return; }
        unklar.current = null;
        if (neu.bereits && neu.bereits.abgegebenAm !== u.vorher) {
          // Es IST angekommen: nur die Zeilen von damals sperren (vorher galten auch spätere, nie gesendete als gespeichert).
          alsGespeichert(u.gesendet); schonDa = u.gesendet;
          vorher = neu.bereits.abgegebenAm; erstesMal = false;
          if (u.gesendet.size) window.dispatchEvent(new Event("fiaon-ergebnis"));
          if (!offen.some((e) => !u.gesendet.has(zeilenId(e))) && form === u.form) {
            // Seither nichts dazugekommen: Der Bericht steht genau so beim Server — fertig, ohne neues Senden.
            setGeprueft(null);
            setFertig("Dein Bericht war doch angekommen – die Verbindung war nur kurz weg. Nichts wurde doppelt gebucht.");
            gutNachFehler("Doch angekommen: Dein Bericht ist gespeichert.", false);
            setFehlerVersuch(null);
            zeigeRueck();
            return;
          }
          // Seither kam etwas dazu: Jetzt geht nur das Neue hinaus — mit dem Formular, wie es jetzt dasteht.
        }
      }
      const offenG = nachgetragen.filter((z) => !z.gespeichert && !schonDa.has(`g${z.key}`));
      const offenZ = zusagen.filter((z) => !z.gespeichert && !schonDa.has(`z${z.key}`));
      const gespraeche = offenG.filter((z) => !alsZusage({ ...z, art: "g" }));
      const zahltAm = offenG.filter((z) => alsZusage({ ...z, art: "g" }));
      const zusageListe = [...zahltAm, ...offenZ];
      const gesendet = new Map<string, Art>([
        ...gespraeche.map((z): [string, Art] => [`g${z.key}`, "g"]),
        ...zahltAm.map((z): [string, Art] => [`g${z.key}`, "z"]),
        ...offenZ.map((z): [string, Art] => [`z${z.key}`, "z"]),
      ]);
      const anzahl = { g: gespraeche.length, z: zusageListe.length };
      const auchVorhin = schonDa.size > 0;
      // So steht der Bericht danach beim Server (dieselben Regeln: getrimmt, höchstens 2000 Zeichen, 0–999). Scheitert das
      // Neuladen nach dem Speichern, zeigt die Seite damit trotzdem „Abgegeben“ — nicht wieder „Bereit zum Abgeben?“.
      const soGespeichert: NonNullable<Daten["bereits"]> = {
        abgegebenAm: new Date().toISOString(),
        anrufeSelbst: Math.max(0, Math.min(999, Math.round(Number(anrufeSelbst) || 0))),
        gut: gut.trim().slice(0, MAX_TEXT) || null, schlecht: schlecht.trim().slice(0, MAX_TEXT) || null,
        verbesserung: verbesserung.trim().slice(0, MAX_TEXT) || null, stimmung,
      };
      const angekommen = async (antwort: { gebucht: number; zusagen: number; ticket: boolean } | null) => {
        unklar.current = null;
        alsGespeichert(gesendet, antwort ? { g: antwort.gebucht < anzahl.g, z: antwort.zusagen < anzahl.z } : undefined);
        setGeprueft(null);
        if (antwort ? antwort.gebucht + antwort.zusagen > 0 : gesendet.size > 0) window.dispatchEvent(new Event("fiaon-ergebnis"));
        const tagJetzt = fuerTagRef.current;
        const fuer = tagJetzt ? tagLang(tagJetzt) : undefined;
        const lang = antwort
          ? `${fertigText(antwort, anzahl, erstesMal, fuer)}${auchVorhin ? " Dein Versuch von vorhin war auch angekommen – nichts wurde doppelt gebucht." : ""}`
          : "Dein Bericht ist angekommen – die Verbindung war nur kurz weg.";
        setFertig(lang);
        const kurz = antwort ? kurzText(antwort, erstesMal, fuer) : lang;
        gutNachFehler(kurz);
        setFehlerVersuch(null);
        const neu = await laden();
        if (!neu) setD((x) => (x ? { ...x, bereits: antwort || !x.bereits ? soGespeichert : x.bereits, stand: { ...x.stand, abgegeben: true, faellig: false } } : x));
        zeigeRueck();
      };
      /** Keine lesbare Antwort: Ob der Server den Bericht schon hat, weiß hier niemand — erst nachsehen, sonst bucht ein
       *  zweiter Klick dieselben Nachträge doppelt. Scheitert auch das Nachsehen, merkt sich die Seite, was hinausging. */
      const unbekannt = async (grund: string, tipp: string) => {
        const neu = await leiseLaden();
        if (neu?.bereits && neu.bereits.abgegebenAm !== vorher) { await angekommen(null); return; }
        if (!neu) unklar.current = { vorher, gesendet, form, anzahl, erstesMal };
        scheitern(neu ? `${grund} Der Bericht ist noch nicht gespeichert – bitte noch einmal versuchen.` : `${grund} ${tipp} – doppelt gebucht wird dabei nichts.`);
      };
      const tag = fuerTagRef.current;
      let r: any;
      try {
        r = await api("/agent/tagesbericht", {
          method: "POST",
          body: JSON.stringify({
            // Nur beim Nachholen (Bericht von gestern, oder Mitternacht ist vorbei): für welchen Tag. Sonst wie immer ohne —
            // der Server nimmt heute.
            ...(tag ? { tag } : {}),
            anrufeSelbst: Number(anrufeSelbst) || 0,
            nachgetragen: gespraeche.filter((n) => n.personId && n.ergebnis).map((n) => ({ personId: n.personId, ergebnis: n.ergebnis })),
            zusagen: zusageListe.filter((z) => z.personId && z.datum).map((z) => ({ personId: z.personId, datum: z.datum })),
            gut, schlecht, verbesserung, stimmung,
          }),
        });
      } catch {
        await unbekannt(NETZ, "Prüf dein Internet und versuch es dann noch einmal");
        return;
      }
      // Ohne lesbare Antwort (z. B. Zeitüberschreitung unterwegs, Seite statt Daten) ist genauso unklar, ob er ankam.
      if (!r.ok && !r.json) { await unbekannt("Der Server hat nicht geantwortet.", "Versuch es gleich noch einmal"); return; }
      if (!r.ok) { scheitern(String(r.json?.error || "Der Bericht ließ sich nicht speichern.")); return; }
      await angekommen({ gebucht: Number(r.json?.gebucht || 0), zusagen: Number(r.json?.zusagen || 0), ticket: !!r.json?.ticket });
    } finally {
      busyRef.current = false; setBusy(false);
      // Der Knopf war während des Speicherns gesperrt — dabei verliert er den Fokus. Danach steht er wieder darauf.
      nachDemZeichnen(() => { if (document.activeElement === document.body) knopfRef.current?.focus({ preventScroll: true }); });
    }
  };

  // ── Laden, Fehler ────────────────────────────────────────────────────────
  if (!d) {
    return (
      <div className="r-tagesbericht" data-fiaon="tagesbericht">
        <Seite className="r-tagesbericht-seite">
          {ladeFehler ? (<>
            {/* Fix-Runde 1: Der Kopf bleibt stehen — man sieht weiter, wo man ist und welcher Tag gemeint war. */}
            <Seitenkopf auge={<>Tagesabschluss · <span className="r-tagesbericht-tag-ganz">{fuerTag ? tagLang(fuerTag) : "heute"}</span></>}
                        titel={`Dein Tag${vorname ? `, ${vorname}` : ""}.`}
                        unter={fuerTag ? `Hier holst du den Bericht für ${tagLang(fuerTag)} nach.` : "Hier steht, was das System über deinen Tag aufgezeichnet hat."} />
            <div className="r-tagesbericht-ladefehler" role="alert">
              <span className="r-tagesbericht-ladefehler-zeichen" aria-hidden="true">!</span>
              <div>
                <b>Der Tagesbericht ließ sich nicht laden.</b>
                <p>{ladeFehler === NETZ ? "Keine Verbindung zum Server – prüf dein Internet." : ladeFehler === LADEFEHLER ? "Der Server hatte gerade ein Problem." : ladeFehler.replace(/([^.!?])$/, "$1.")} Dann noch einmal versuchen.</p>
              </div>
              <div className="r-tagesbericht-ladefehler-knoepfe">
                <button type="button" className="on-knopf" disabled={laedt} onClick={() => void laden().then((neu) => { if (neu) fokusTitel(); else fokusLadefehler(); })}>{laedt ? "Lädt …" : "Nochmal laden"}</button>
                {fuerTag && <button type="button" className="on-leise-knopf" disabled={laedt} onClick={() => wechsle(null)}>Zurück zu heute</button>}
              </div>
            </div>
          </>) : (
            <div className="r-tagesbericht-lade" aria-busy="true" aria-label="Dein Tagesbericht wird geladen">
              <div className="on-skelett r-tagesbericht-lade-kopf" />
              <div className="r-tagesbericht-lade-zahlen">{[0, 1, 2, 3].map((i) => <div key={i} className="on-skelett" />)}</div>
              <div className="on-skelett r-tagesbericht-lade-gross" />
            </div>
          )}
        </Seite>
      </div>
    );
  }

  const a = d.aufzeichnung;
  const gezaehlt = a.anrufe.gesamt;
  const ergaenzt = Number(anrufeSelbst) || 0;
  const mitNamen = nachgetragen.filter((z) => z.personId && !alsZusage({ ...z, art: "g" })).length;
  const belegt = (e: Eintrag) => new Set(eintraege.filter((x) => !x.gespeichert && x.key !== e.key && alsZusage(x) === alsZusage(e) && x.personId).map((x) => x.personId));
  const ticketSchon = !!b && (b.verbesserung ?? "").trim().length >= TICKET_AB && verbesserung.trim() === (b.verbesserung ?? "").trim();
  const vLaenge = verbesserung.trim().length;
  const zaehler = ticketSchon
    ? "Liegt schon als Ticket bei der Leitung. Speicherst du den Bericht noch einmal, kommt der Text erneut als Ticket an."
    : vLaenge === 0 ? `Ab ${TICKET_AB} Zeichen wird daraus ein Ticket für die Leitung.`
      : vLaenge < TICKET_AB ? `Noch ${TICKET_AB - vLaenge} Zeichen, dann geht es als Ticket an die Leitung.`
        : `Geht beim Abgeben als Ticket an die Leitung · ${verbesserung.length.toLocaleString("de-DE")} / ${MAX_TEXT.toLocaleString("de-DE")}`;
  const nichtsAufgezeichnet = !a.anrufe.gesamt && !a.ergebnisse.gesamt && !a.termine.gebucht && !a.zahlungGemeldet.anzahl && !a.mandate && !a.whatsapp;
  const zeigtFehler = (e: Eintrag) => !!geprueft?.has(zeilenId(e)) && probleme.has(zeilenId(e));
  const roteListe = eintraege.filter(zeigtFehler);
  const roteZeilen = roteListe.length;
  /** Fix-Runde 1: Oben im Nachtrag steht, warum man hier gelandet ist — am Handy ist der Abschluss mit dem Satz über dem
   *  Knopf ausgeblendet, man sah nur das rote Feld und wusste nicht, dass noch ein zweiter Nachtrag fehlt. */
  const pruefHinweis = (e: Eintrag): string | undefined => {
    if (!zeigtFehler(e)) return undefined;
    const nr = roteListe.findIndex((x) => zeilenId(x) === zeilenId(e)) + 1;
    return `Abgeben ging noch nicht: Hier fehlt noch etwas.${roteZeilen > 1 ? ` Das ist Nachtrag ${nr} von ${roteZeilen}, bei denen etwas fehlt.` : ""}`;
  };
  /** „Fertig“ (am Handy): Ist dieser Nachtrag jetzt vollständig und fehlt bei einem anderen noch etwas, geht es direkt dorthin —
   *  sonst zurück zur Liste. */
  const fertigMit = (e: Eintrag) => {
    const naechste = roteListe.find((x) => zeilenId(x) !== zeilenId(e));
    if (naechste && !zeigtFehler(e)) {
      setWahl({ art: naechste.art, key: naechste.key });
      window.setTimeout(() => zeigeFehler(erstesRotesFeld(akteRef.current)), 90);
      return;
    }
    zurListe(e);
  };
  const pruefFehler = geprueft ? (zahlFehler ? "Bei „Übers eigene Handy erreicht“ stimmt die Zahl nicht." : roteZeilen > 0
    ? `${roteZeilen === 1 ? "Bei einem Nachtrag" : `Bei ${roteZeilen} Nachträgen`} fehlt noch etwas – die Zeile ist rot markiert.` : null) : null;
  // Der Spiegel im Abschluss: so steht der Bericht da — genau das sieht auch die Leitung.
  const nZusagen = eintraege.filter((e) => alsZusage(e)).length;
  const nGespraeche = eintraege.length - nZusagen;
  const antworten = [gut, schlecht, verbesserung].filter((t) => t.trim()).length;
  // Fix-Runde 1: Speichert man den Bericht noch einmal, ersetzt der Server die Nachtrag-Listen im Bericht durch die neuen
  // (server/lib/fiaon-tagesbericht.ts, ON CONFLICT). In den Akten bleibt alles gebucht — darum steht bei schon Gespeichertem
  // „in den Akten gebucht“, und der Satz unten verspricht nur, was stimmt.
  const nGebucht = eintraege.filter((e) => e.gespeichert).length;
  const beleg: [string, string, string?][] = [
    ["Aufgezeichnet", `${mehrzahl(a.anrufe.gesamt, "Anruf", "Anrufe")} · ${mehrzahl(a.ergebnisse.gesamt, "Ergebnis", "Ergebnisse")}`],
    ["Nachgetragen", eintraege.length ? [nGespraeche ? mehrzahl(nGespraeche, "Gespräch", "Gespräche") : "", nZusagen ? mehrzahl(nZusagen, "Zusage", "Zusagen") : ""].filter(Boolean).join(" · ") : "nichts",
      nGebucht ? (nGebucht === eintraege.length ? "in den Akten gebucht" : `davon ${nGebucht.toLocaleString("de-DE")} in den Akten gebucht`) : undefined],
    ["Übers Handy", ergaenzt && !zahlFehler ? mehrzahl(ergaenzt, "Mensch", "Menschen") : "–"],
    ["Stimmung", stimmung ? `${stimmung} · ${STIMMUNG[stimmung - 1]}` : "–"],
    ["Antworten", `${antworten} von 3`],
  ];
  // Dasselbe Wort wie die Marke im Kopf: beim Nachholen „Nachgeholt“, außer der Bericht kam noch am selben Tag (Fix-Runde 1).
  const amTag = !!b && berlinHeute(new Date(b.abgegebenAm)) === a.tag;
  const abschlussTitel = !b ? (fuerTag ? "Bereit zum Nachholen?" : "Bereit zum Abgeben?") : geaendert ? "Du hast etwas geändert."
    : `${fuerTag && !amTag ? "Nachgeholt" : "Abgegeben"} um ${uhrzeit(b.abgegebenAm)}.`;
  const abschlussUnter = !b ? (fuerTag ? `Ein Klick – dann ist dein Bericht für ${tagLang(a.tag)} da.` : "Ein Klick – fertig. Bis Mitternacht kannst du den Bericht noch ändern.")
    : geaendert ? (offen.length ? `${mehrzahl(offen.length, "Nachtrag ist", "Nachträge sind")} noch nicht gespeichert.` : "Noch nicht gespeichert – speichere es mit dem Knopf.")
      : "Alles ist gespeichert. Noch einmal speichern musst du nur, wenn du etwas änderst.";
  const knopfText = busy ? "Speichert …" : !b ? (fuerTag ? "Bericht nachholen" : "Bericht abgeben") : geaendert ? "Änderungen speichern" : "Bericht aktualisieren";

  return (
    <div className={`r-tagesbericht${akteOffen ? " r-tagesbericht-mit-akte" : ""}`} data-fiaon="tagesbericht">
      <Rundgang raum="tagesbericht" titel="Tagesbericht" schritte={handy ? (akteOffen ? RUNDGANG_HANDY_NACHTRAG : RUNDGANG_HANDY) : RUNDGANG} />
      <Seite className="r-tagesbericht-seite">
        <Seitenkopf
          auge={<>Tagesabschluss · <span className="r-tagesbericht-tag-ganz">{tagLang(a.tag)}</span></>}
          titel={`Dein Tag${vorname ? `, ${vorname}` : ""}.`}
          unter={fuerTag
            ? (b ? "Das hat das System an diesem Tag über deine Arbeit aufgezeichnet. Dein Bericht für diesen Tag ist abgegeben – du kannst noch etwas ergänzen."
              : "Das hat das System an diesem Tag über deine Arbeit aufgezeichnet. Ergänze, was es nicht wissen kann – dann hol den Bericht nach.")
            : b ? "Das hat das System heute über deinen Tag aufgezeichnet. Dein Bericht ist abgegeben – bis Mitternacht kannst du noch etwas ergänzen."
              : "Das hat das System heute über deinen Tag aufgezeichnet. Ergänze, was es nicht wissen kann – dann gib den Bericht ab."}
          tun={<StatusMarke d={d} nachgeholt={!!fuerTag} />}
        />

        {fuerTag ? (
          <div className="on-hinweis r-tagesbericht-hinweis" role="status">
            <i className="on-punkt-farbe blau" aria-hidden="true" />
            <span>Du holst gerade den Bericht für <b>{tagLang(a.tag)}</b> nach. Alles, was du hier einträgst, zählt für diesen Tag.</span>
            <button type="button" className="on-leise-knopf klein r-tagesbericht-hinweis-knopf" disabled={busy} onClick={() => wechseln(null)}>Zurück zu heute</button>
          </div>
        ) : d.stand.gestern.fehlt && (
          <div className="on-hinweis r-tagesbericht-hinweis" role="status">
            <i className="on-punkt-farbe warn" aria-hidden="true" />
            <span>
              Für <b>{tagLang(d.stand.gestern.tag)}</b> fehlt noch dein Bericht.
              {d.sperreAb > heute ? ` Ab dem ${tagKurz(d.sperreAb)} braucht die Arbeitsliste den Bericht vom Vortag.` : ""}
              {" "}Du kannst ihn hier nachholen.
            </span>
            <button type="button" className="on-leise-knopf klein r-tagesbericht-hinweis-knopf" disabled={busy}
                    title={`Den Bericht für ${tagLang(d.stand.gestern.tag)} jetzt abgeben`} onClick={() => wechseln(d.stand.gestern.tag)}>Jetzt nachholen</button>
          </div>
        )}

        <Dialog offen={wechselZiel !== undefined} zu={() => setWechselZiel(undefined)}
                titel={wechselZiel ? "Erst den Bericht von gestern?" : "Zurück zu heute?"}
                unter="Was du hier gerade eingetragen hast, ist noch nicht gespeichert. Beim Wechseln geht es verloren."
                fuss={<>
                  <button type="button" className="on-knopf" onClick={() => setWechselZiel(undefined)}>Hierbleiben</button>
                  <button type="button" className="on-leise-knopf" onClick={() => wechsle(wechselZiel ?? null)}>Verwerfen und wechseln</button>
                </>}>
          <p className="r-tagesbericht-dialog-text">Tipp: Erst unten auf „{knopfText}“ – dann ist alles gespeichert, und du wechselst ohne Verlust.</p>
        </Dialog>

        {/* ── 1. WAS WIR WISSEN ──────────────────────────────────────────── */}
        <div className="on-kennzahlen r-tagesbericht-zahlen" data-fiaon="tb-zahlen" role="group" aria-label={fuerTag ? `Das hat das System am ${tagLang(a.tag)} gezählt` : "Das hat das System heute gezählt"}>
          <div className="on-kennzahl r-tagesbericht-kachel" style={{ ["--i" as any]: 0 }}>
            <span>Anrufe</span><b><Zahl n={a.anrufe.gesamt} /></b>
            <small>{a.anrufe.gesamt ? `davon ${a.anrufe.gespraeche.toLocaleString("de-DE")} länger als 30 Sekunden` : "über das Office-Telefon"}</small>
          </div>
          <div className="on-kennzahl r-tagesbericht-kachel" style={{ ["--i" as any]: 1 }}>
            <span>Minuten am Telefon</span><b><Zahl n={a.anrufe.minuten} /></b>
            <small>{a.anrufe.nummern ? mehrzahl(a.anrufe.nummern, "Nummer", "verschiedene Nummern") : "noch keine Nummer gewählt"}</small>
          </div>
          <div className="on-kennzahl r-tagesbericht-kachel" style={{ ["--i" as any]: 2 }}>
            <span>Ergebnisse gebucht</span><b><Zahl n={a.ergebnisse.gesamt} /></b>
            <small>{a.erstesZeichen ? `erster Eintrag ${a.erstesZeichen} · letzter ${a.letztesZeichen}` : "noch keins"}</small>
          </div>
          <div className="on-kennzahl r-tagesbericht-kachel" style={{ ["--i" as any]: 3 }}>
            <span>Termine gebucht</span><b><Zahl n={a.termine.gebucht} /></b>
            <small>{terminKurz(a.termine)}</small>
          </div>
        </div>

        <section className="on-karte still r-tagesbericht-auf" data-fiaon="tb-aufgezeichnet" style={{ ["--i" as any]: 2 }} aria-labelledby="r-tagesbericht-auf-titel">
          <div className="on-karte-kopf">
            <div>
              <h2 id="r-tagesbericht-auf-titel">Aufgezeichnet</h2>
              <p>Nur zum Lesen – so steht dein Tag im System.</p>
            </div>
            <div className="r-tagesbericht-stand">
              {stand && <span>Stand {stand} Uhr</span>}
              <button ref={auffrischRef} type="button" className="on-leise-knopf klein" disabled={frischt} onClick={() => void auffrischen()}
                      title="Die neuesten Zahlen vom System holen – deine Eingaben bleiben, wie sie sind">
                <Zeichen d={NEU_LADEN} groesse={15} className={frischt ? "r-tagesbericht-dreht" : undefined} />{frischt ? "Lädt …" : "Aktualisieren"}
              </button>
            </div>
          </div>
          {auffrischFehler && <p className="on-fehlertext r-tagesbericht-auf-fehler" role="alert">Die Zahlen ließen sich gerade nicht auffrischen ({auffrischFehler.replace(/\.$/, "")}). Was hier steht, ist der Stand von {stand} Uhr.</p>}
          {nichtsAufgezeichnet ? (
            <div className="r-tagesbericht-auf-nichts">
              <span className="r-tagesbericht-auf-nichts-zeichen" aria-hidden="true"><Zeichen d={TELEFON} groesse={20} /></span>
              <div>
                <b>{fuerTag ? "An diesem Tag ist nichts aufgezeichnet." : "Heute ist noch nichts aufgezeichnet."}</b>
                <p>{fuerTag
                  ? "Für diesen Tag gibt es im Office keine Anrufe, Ergebnisse oder Termine. Was du übers Handy gemacht hast, trägst du unten nach."
                  : "Sobald du über das Office telefonierst, Ergebnisse buchst oder Termine machst, steht es hier – und in den Kacheln oben."}</p>
              </div>
            </div>
          ) : (
            <div className="r-tagesbericht-auf-raster">
              <div className="r-tagesbericht-auf-spalte">
                <h3>Ergebnisse je Art</h3>
                {a.ergebnisse.jeArt.length ? (
                  <ul className="r-tagesbericht-auf-liste">
                    {a.ergebnisse.jeArt.map((e, i) => (
                      <li key={e.art} style={{ ["--i" as any]: i }}><span>{e.text}</span><b>{e.n.toLocaleString("de-DE")}</b></li>
                    ))}
                  </ul>
                ) : <p className="r-tagesbericht-auf-leer">{fuerTag ? "Keine Ergebnisse gebucht." : "Heute noch keine Ergebnisse gebucht."}</p>}
              </div>
              <div className="r-tagesbericht-auf-spalte">
                <h3>Neue Termine</h3>
                {a.termine.namen.length ? (
                  <ul className="r-tagesbericht-auf-namen">
                    {a.termine.namen.map((n, i) => (
                      <li key={`${n}-${i}`} style={{ ["--i" as any]: i }}><span className="r-tagesbericht-kreis klein" aria-hidden="true">{initialen(n)}</span><span>{n}</span></li>
                    ))}
                    {a.termine.gebucht > a.termine.namen.length && <li className="r-tagesbericht-auf-mehr">und {a.termine.gebucht - a.termine.namen.length} weitere</li>}
                  </ul>
                ) : <p className="r-tagesbericht-auf-leer">{a.termine.gebucht ? `${mehrzahl(a.termine.gebucht, "Termin", "Termine")}, ohne Namen.` : fuerTag ? "Keine Termine gebucht." : "Heute noch keine Termine gebucht."}</p>}
              </div>
              <div className="r-tagesbericht-auf-spalte">
                <h3>Außerdem</h3>
                {(a.zahlungGemeldet.anzahl || a.mandate || a.whatsapp || a.anrufe.ersterUm) ? (
                  <ul className="r-tagesbericht-auf-liste">
                    {a.zahlungGemeldet.anzahl > 0 && (
                      <li><span>Zahlung gemeldet{a.zahlungGemeldet.namen.length ? <small>{a.zahlungGemeldet.namen.join(", ")}</small> : null}</span><b>{a.zahlungGemeldet.anzahl.toLocaleString("de-DE")}</b></li>
                    )}
                    {a.mandate > 0 && <li><span>Mandate übernommen</span><b>{a.mandate.toLocaleString("de-DE")}</b></li>}
                    {a.whatsapp > 0 && <li><span>WhatsApp geschrieben</span><b>{a.whatsapp.toLocaleString("de-DE")}</b></li>}
                    {a.anrufe.ersterUm && <li><span>Erster Anruf {a.anrufe.ersterUm} · letzter {a.anrufe.letzterUm}</span></li>}
                  </ul>
                ) : <p className="r-tagesbericht-auf-leer">Keine Zahlungsmeldung, kein Mandat, keine WhatsApp.</p>}
              </div>
            </div>
          )}
        </section>

        {/* ── 2. WAS WIR NICHT WISSEN KÖNNEN ─────────────────────────────── */}
        <section ref={platzRef} className={`on-arbeitsplatz r-tagesbericht-platz${akteOffen ? " akte-offen" : ""}`} data-fiaon="tb-ergaenzen" aria-labelledby="r-tagesbericht-erg-titel">
          <div className="on-arbeitsplatz-liste r-tagesbericht-liste">
            <header className="r-tagesbericht-liste-kopf">
              <h2 id="r-tagesbericht-erg-titel">Ergänzen</h2>
              <p>Was das System nicht sehen kann: Gespräche über dein eigenes Handy und Zusagen, die noch nirgends stehen.</p>
            </header>

            <div className="on-feld r-tagesbericht-handy" ref={zahlRef}>
              <label htmlFor="r-tagesbericht-anrufe">Übers eigene Handy erreicht</label>
              <div className="r-tagesbericht-zaehlwerk">
                <button type="button" className="r-tagesbericht-schritt" aria-label="Eins weniger" title="Eins weniger" disabled={busy || ergaenzt <= 0 || !!zahlFehler}
                        onClick={() => setAnrufeSelbst(String(Math.max(0, ergaenzt - 1)))}><Zeichen d={MINUS} groesse={16} strich={1.8} /></button>
                <input id="r-tagesbericht-anrufe" type="number" inputMode="numeric" min={0} max={999} className="on-eingabe" value={anrufeSelbst}
                       onChange={(e) => setAnrufeSelbst(e.target.value)} placeholder="0" aria-invalid={zahlFehler ? true : undefined}
                       aria-describedby="r-tagesbericht-anrufe-hilfe" disabled={busy} />
                <button type="button" className="r-tagesbericht-schritt" aria-label="Eins mehr" title="Eins mehr" disabled={busy || ergaenzt >= 999 || !!zahlFehler}
                        onClick={() => setAnrufeSelbst(String(Math.min(999, ergaenzt + 1)))}><Zeichen d={PLUS} groesse={16} strich={1.8} /></button>
              </div>
              <small id="r-tagesbericht-anrufe-hilfe">Wie viele Menschen hast du {fuerTag ? "an diesem Tag" : "heute"} zusätzlich über dein eigenes Handy erreicht?</small>
              {zahlFehler && <p className="on-fehlertext" role="alert">{zahlFehler}</p>}
              {ergaenzt > 0 && !zahlFehler && (
                <p className="r-tagesbericht-vergleich" key="vergleich">
                  <span><b>{gezaehlt.toLocaleString("de-DE")}</b> vom System gezählt</span>
                  <span><b>{ergaenzt.toLocaleString("de-DE")}</b> von dir ergänzt</span>
                  <small>Beide Zahlen bleiben getrennt stehen.{mitNamen > 0 ? ` Mit Namen nachgetragen: ${mitNamen.toLocaleString("de-DE")}.` : ""}</small>
                </p>
              )}
            </div>

            <div className="r-tagesbericht-nachtraege-kopf">
              <h3>Deine Nachträge</h3>
              {eintraege.length > 0 && <span className="r-tagesbericht-anzahl">{eintraege.length.toLocaleString("de-DE")}</span>}
            </div>
            {eintraege.length > 0 ? (
              <div className="r-tagesbericht-zeilen" role="listbox" aria-label="Deine Nachträge" onKeyDown={zeilenTasten}>
                {eintraege.map((e, i) => {
                  const p = probleme.get(zeilenId(e));
                  const rot = zeigtFehler(e);
                  const an = !!gewaehlt && gewaehlt.art === e.art && gewaehlt.key === e.key;
                  // Bereit, aber mit spürbarer Folge („Abgelehnt“ nimmt den Menschen aus allen Listen): gelber Punkt.
                  const folgenreich = !alsZusage(e) && e.ergebnis === "erreicht_abgelehnt";
                  const ton: Ton = e.gespeichert ? (e.pruefen ? "warn" : "gruen") : rot ? "rot" : p ? "still" : folgenreich ? "warn" : "blau";
                  const meta = e.gespeichert ? (e.pruefen ? "bitte prüfen" : "gespeichert") : rot ? "fehlt noch" : p ? "unvollständig" : "bereit";
                  return (
                    <button key={zeilenId(e)} id={`r-tagesbericht-z-${zeilenId(e)}`} type="button" role="option" aria-selected={an}
                            className={`r-tagesbericht-zeile${an ? " an" : ""}${e.gespeichert ? " gespeichert" : ""}${rot ? " fehlt" : ""}`}
                            style={{ ["--i" as any]: i }} onClick={() => waehlen(e)} tabIndex={an || (!gewaehlt && i === 0) ? 0 : -1}>
                      <i className={`on-punkt-farbe ${ton}`} aria-hidden="true" />
                      <span className="r-tagesbericht-zeile-text">
                        <b>{e.name || (e.art === "g" ? "Mit wem?" : "Wer hat zugesagt?")}</b>
                        <small>{beschreibung(e, d.ergebnisse)}</small>
                      </span>
                      <span className="r-tagesbericht-zeile-meta">{meta}</span>
                      <span className="r-tagesbericht-zeile-pfeil" aria-hidden="true">›</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="r-tagesbericht-leer">Noch nichts nachgetragen. Über dein Handy telefoniert? Trag jedes Gespräch mit Namen ein – {fuerTag ? "es kommt in die Akte dieses Menschen." : "dann steht dieser Mensch morgen nicht mehr in deiner Liste."}</p>
            )}
            <div className="r-tagesbericht-dazu">
              <button type="button" className="on-leise-knopf" disabled={busy || !d.kunden.length} onClick={() => setNachgetragen(dazu(neueZeile("g")))}>
                <Zeichen d={PLUS} groesse={15} strich={1.8} />Gespräch
              </button>
              <button type="button" className="on-leise-knopf" disabled={busy || !d.kunden.length} onClick={() => setZusagen(dazu(neueZeile("z")))}>
                <Zeichen d={PLUS} groesse={15} strich={1.8} />Zusage
              </button>
            </div>
            {/* „Rückgängig“ unter den Knöpfen (Fix-Runde 1): Über der Liste schob die Zeile alle Nachträge um ~46 px nach unten
                und ließ sie nach 10 s wieder hochspringen. */}
            {weg && (
              <p className="on-gut r-tagesbericht-weg" role="status" key={weg.n}>
                <span>Entfernt: {weg.e.name || "leere Zeile"}.</span>
                <button type="button" className="on-text-knopf" onClick={rueckgaengig}>Rückgängig</button>
              </p>
            )}
            {!d.kunden.length && <p className="r-tagesbericht-tipp"><i className="on-punkt-farbe still" aria-hidden="true" />Nachtragen geht nur für Menschen aus deiner Liste – deine Liste ist gerade leer.</p>}
            {b && !eintraege.length && <p className="r-tagesbericht-tipp"><i className="on-punkt-farbe still" aria-hidden="true" />Was du früher schon nachgetragen hast, steht in den Akten dieser Menschen.</p>}
          </div>

          <div className="on-arbeitsplatz-akte r-tagesbericht-akte" ref={akteRef}>
            {gewaehlt ? (
              <NachtragAkte key={zeilenId(gewaehlt)} e={gewaehlt} p={zeigtFehler(gewaehlt) ? probleme.get(zeilenId(gewaehlt)) : undefined}
                            kunden={d.kunden} ergebnisse={d.ergebnisse} heute={heute} fuer={fuerTag ?? undefined} knopf={!b ? (fuerTag ? "Bericht nachholen" : "Bericht abgeben") : "Änderungen speichern"}
                            belegt={belegt(gewaehlt)} aus={busy} pruefHinweis={pruefHinweis(gewaehlt)}
                            onAendern={(patch) => aendern(gewaehlt, patch)} onEntfernen={() => entfernen(gewaehlt)} onZurueck={() => zurListe(gewaehlt)}
                            onFertig={() => fertigMit(gewaehlt)} />
            ) : (
              <div className="r-tagesbericht-akte-leer">
                <span className="r-tagesbericht-akte-leer-zeichen" aria-hidden="true"><Zeichen d={TELEFON} groesse={20} /></span>
                <b>{eintraege.length ? "Wähl links einen Nachtrag." : "Über dein Handy telefoniert?"}</b>
                <p>Jedes Gespräch, das du hier mit Namen einträgst, kommt in die Akte – wie ein Ergebnis aus dem Office.</p>
                <ol>
                  <li><span>1</span>„+{"\u00a0"}Gespräch“ oder „+{"\u00a0"}Zusage“ antippen</li>
                  <li><span>2</span>den Menschen suchen und antippen</li>
                  <li><span>3</span>wählen, was herauskam – darunter steht, was dann passiert</li>
                </ol>
              </div>
            )}
          </div>
        </section>

        {/* ── 3. WIE DER TAG WAR · ABSCHLUSS ─────────────────────────────── */}
        <div className="r-tagesbericht-ende">
          <section className="on-karte r-tagesbericht-tag" data-fiaon="tb-tag" style={{ ["--i" as any]: 4 }} aria-labelledby="r-tagesbericht-tag-titel">
            <div className="on-karte-kopf">
              <div>
                <h2 id="r-tagesbericht-tag-titel">Wie war dein Tag?</h2>
                <p>Freiwillig – hilft der Leitung, dich gut zu unterstützen.</p>
              </div>
            </div>
            <div className="r-tagesbericht-stimmung" role="group" aria-labelledby="r-tagesbericht-stimmung-titel">
              <span id="r-tagesbericht-stimmung-titel" className="r-tagesbericht-feldtitel">Deine Stimmung</span>
              <div className="on-wahl r-tagesbericht-stimmung-wahl">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" aria-pressed={stimmung === n} disabled={busy} aria-label={`Stimmung ${n} von 5: ${STIMMUNG[n - 1]}`}
                          onClick={() => setStimmung(stimmung === n ? null : n)}>
                    <b>{n}</b><span>{STIMMUNG[n - 1]}</span>
                  </button>
                ))}
              </div>
              <small>{stimmung ? "Nochmal antippen hebt die Wahl auf." : "1 = zäh · 5 = stark"}</small>
            </div>
            <div className="r-tagesbericht-texte">
              <label className="on-feld">
                <span>Was lief besonders gut?</span>
                <textarea className="on-eingabe" rows={3} value={gut} onChange={(e) => setGut(e.target.value)} maxLength={MAX_TEXT} placeholder="Ein Satz reicht." disabled={busy} />
              </label>
              <label className="on-feld">
                <span>Was lief schlecht?</span>
                <textarea className="on-eingabe" rows={3} value={schlecht} onChange={(e) => setSchlecht(e.target.value)} maxLength={MAX_TEXT} placeholder="Ein Satz reicht." disabled={busy} />
              </label>
              <label className="on-feld r-tagesbericht-breit">
                <span>Was sollen wir verbessern?</span>
                <textarea className="on-eingabe" rows={3} value={verbesserung} onChange={(e) => setVerbesserung(e.target.value)} maxLength={MAX_TEXT}
                          placeholder="Was würde dir die Arbeit leichter machen?" aria-describedby="r-tagesbericht-zaehler" disabled={busy} />
                <small id="r-tagesbericht-zaehler" className={`r-tagesbericht-zaehler${vLaenge >= TICKET_AB && !ticketSchon ? " an" : ""}`} aria-live="polite">
                  {vLaenge >= TICKET_AB && !ticketSchon && <i className="on-punkt-farbe gruen" aria-hidden="true" />}{zaehler}
                </small>
              </label>
            </div>
          </section>

          <section className="r-tagesbericht-abschluss" data-fiaon="tb-abschluss" aria-labelledby="r-tagesbericht-ab-titel">
            <span className="r-tagesbericht-abschluss-auge">Abschluss</span>
            <h2 id="r-tagesbericht-ab-titel" className="r-tagesbericht-abschluss-titel" key={abschlussTitel}>{abschlussTitel}</h2>
            <p className="r-tagesbericht-abschluss-unter">{abschlussUnter}</p>
            <dl className="r-tagesbericht-beleg" aria-label="So steht dein Bericht da">
              {beleg.map(([was, wert, zusatz], i) => (
                <div key={was} style={{ ["--i" as any]: i }}><dt>{was}</dt><dd key={wert}>{wert}{zusatz ? <small>{zusatz}</small> : null}</dd></div>
              ))}
            </dl>
            <div className="r-tagesbericht-abschluss-fuss" ref={fussRef} data-fiaon="tb-abschluss-fuss">
              <div className="r-tagesbericht-rueck-platz">
                {(fehler || pruefFehler) && (
                  <p className="r-tagesbericht-rueck fehler" role="alert" key={fehler ? `f${fehlerVersuch?.n ?? 1}` : "p"}>
                    <span className="r-tagesbericht-rueck-zeichen" aria-hidden="true">!</span>
                    <span>{fehler || pruefFehler}{fehler && fehlerVersuch && fehlerVersuch.n > 1 && fehlerVersuch.text === fehler
                      ? <small className="r-tagesbericht-versuch"> ({fehlerVersuch.n}. Versuch, {fehlerVersuch.um} Uhr)</small> : null}</span>
                    {!fehler && (zahlFehler || roteZeilen > 0) && (
                      <button type="button" className="r-tagesbericht-rueck-tun" title="Zur Stelle, an der etwas fehlt"
                              onClick={() => (zahlFehler ? zeigeFehler(zahlRef.current) : zeigeErstesProblem())}>Zeigen</button>
                    )}
                  </p>
                )}
                {fertig && !geaendert && !fehler && (
                  <p className="r-tagesbericht-rueck" role="status"><Zeichen d={HAKEN} groesse={16} strich={2.6} className="r-tagesbericht-haken" /><span>{fertig}</span></p>
                )}
              </div>
              <button ref={knopfRef} type="button" className="r-tagesbericht-weiss" aria-disabled={busy || undefined} aria-busy={busy || undefined} onClick={() => void abgeben()}>
                {busy && <span className="r-tagesbericht-kreisel" aria-hidden="true" />}{knopfText}
              </button>
              {ticketSchon && <small className="r-tagesbericht-abschluss-hinweis">Dein Verbesserungsvorschlag geht beim Speichern noch einmal als Ticket an die Leitung.</small>}
              <p className="r-tagesbericht-spiegel">{b
                ? "Die Leitung sieht dieselben Zahlen wie du – keine Zahl über dich, die du nicht selbst siehst. Deine Nachträge stehen in den Akten der Menschen."
                : "Die Leitung sieht genau das, was du hier siehst – keine Zahl über dich, die du nicht selbst siehst."}</p>
            </div>
          </section>
        </div>
      </Seite>
    </div>
  );
}

/** Der Stand im Kopf — immer da (vorher kam die Marke erst nach dem Abgeben dazu und schob die Seite nach unten). */
function StatusMarke({ d, nachgeholt }: { d: Daten; nachgeholt: boolean }) {
  const b = d.bereits;
  // Beim Nachholen gilt `stand` (fällig ab …) für HEUTE — dann zählt nur: ist der Bericht für jenen Tag da?
  // Am selben Tag abgegeben (z. B. Mitternacht ist erst seither vorbei) heißt „Abgegeben“, später „Nachgeholt“.
  const amTag = !!b && berlinHeute(new Date(b.abgegebenAm)) === d.aufzeichnung.tag;
  const [ton, text, unter]: [Ton, string, string] = nachgeholt
    ? (b ? ["gruen", `${amTag ? "Abgegeben" : "Nachgeholt"} um ${uhrzeit(b.abgegebenAm)}`, `Dein Bericht für ${tagLang(d.aufzeichnung.tag)} ist da.`]
      : ["warn", "Fehlt noch", `Der Bericht für ${tagLang(d.aufzeichnung.tag)}.`])
    : b ? ["gruen", `Abgegeben um ${uhrzeit(b.abgegebenAm)}`, "Bis Mitternacht kannst du ihn noch ändern."]
    : d.stand.faellig && d.stand.abUm ? ["warn", `Fällig seit ${d.stand.abUm} Uhr`, "15 Minuten vor dem Ende deiner letzten Arbeitszeit."]
      : d.stand.abUm ? ["still", `Fällig ab ${d.stand.abUm} Uhr`, "15 Minuten vor dem Ende deiner letzten Arbeitszeit."]
        : ["still", "Noch nicht abgegeben", "Heute stehen keine Zeiten in deinem Wochenplan."];
  return (
    <div className="r-tagesbericht-status-box">
      <span key={text} className={`r-tagesbericht-status ${ton}`}><i className={`on-punkt-farbe ${ton}`} aria-hidden="true" />{text}</span>
      <small>{unter}</small>
    </div>
  );
}

/** Die zweite Zeile eines Nachtrags in der Liste. */
function beschreibung(e: Eintrag, ergebnisse: Daten["ergebnisse"]): string {
  if (alsZusage(e)) return `Zusage · ${e.datum ? `zahlt am ${tagKurz(e.datum)}` : "Tag fehlt"}`;
  if (!e.ergebnis) return "Gespräch · Ergebnis fehlt";
  if (e.ergebnis === "erreicht_abgelehnt") return "Gespräch · Abgelehnt – aus allen Listen";
  if (e.ergebnis === ZAHLT_AM) return "Gespräch · Zahlt am … – Tag fehlt";
  return `Gespräch · ${ergebnisKurz(e.ergebnis, ergebnisse)}`;
}

// ── Der gewählte Nachtrag (rechts; am Handy statt der Liste) ─────────────────
function NachtragAkte({ e, p, kunden, ergebnisse, heute, fuer, knopf, belegt, aus, pruefHinweis, onAendern, onEntfernen, onZurueck, onFertig }: {
  e: Eintrag; p: Problem | undefined; kunden: Kunde[]; ergebnisse: Daten["ergebnisse"]; heute: string;
  /** Der nachgeholte Tag (sonst heute) — die Folge-Texte rechnen ab ihm. */ fuer?: string;
  /** Wie der Knopf unten gerade heißt („Bericht abgeben“ / „Bericht nachholen“ …). */ knopf: string;
  belegt: Set<number>; aus: boolean;
  /** Warum man hier ist, wenn das Abgeben an diesem Nachtrag scheiterte. */ pruefHinweis?: string;
  onAendern: (patch: Partial<Zeile>) => void; onEntfernen: () => void; onZurueck: () => void;
  /** „Fertig“ — weiter zum nächsten Nachtrag mit Fehler oder zurück zur Liste. */ onFertig: () => void;
}) {
  const id = `r-tagesbericht-n-${zeilenId(e)}`;
  const liste = useMemo(() => [...ergebnisse].sort((x, y) => rang(x.wert) - rang(y.wert)), [ergebnisse]);
  const info = e.ergebnis ? ERGEBNIS[e.ergebnis] : undefined;
  const zusage = alsZusage(e);
  // Mensch gewählt → der Fokus geht zum nächsten Feld (Ergebnis bzw. Tag), nicht ins Leere.
  const wurzel = useRef<HTMLDivElement>(null);
  const weiter = useRef(false);
  useEffect(() => {
    if (!weiter.current || !e.personId) return;
    weiter.current = false;
    nachDemZeichnen(() => {
      const w = wurzel.current;
      (w?.querySelector<HTMLElement>(".r-tagesbericht-chip input:checked") ?? w?.querySelector<HTMLElement>(".r-tagesbericht-chip input, .r-tagesbericht-datum input"))?.focus({ preventScroll: true });
    });
  }, [e.personId]);
  const zurueck = (
    <button type="button" className="r-tagesbericht-zurueck" onClick={onZurueck}><Zeichen d={PFEIL_LINKS} groesse={16} strich={2} />Zurück zur Liste</button>
  );

  if (e.gespeichert) {
    const was = zusage ? `Die Zusage für ${tagKurz(e.datum)}` : `„${ergebnisKurz(e.ergebnis, ergebnisse)}“`;
    return (
      <div className="r-tagesbericht-akte-innen" id={id}>
        {zurueck}
        <span className="on-auge r-tagesbericht-akte-auge">{e.pruefen ? "Gesendet" : "Gespeichert"} um {e.gespeichert} Uhr</span>
        <h2 className="r-tagesbericht-akte-titel">{e.name}</h2>
        {e.pruefen ? (
          // Der Server hat von dieser Sorte weniger gebucht als gesendet — welche Zeile fehlt, sagt er nicht. Ehrlich sagen
          // und nicht noch einmal senden (die anderen sind gebucht, sie kämen sonst doppelt in die Akten).
          <p className="r-tagesbericht-unsicher" role="note">
            <i className="on-punkt-farbe warn" aria-hidden="true" />
            <span>Nicht sicher gebucht: Der Server hat weniger eingetragen, als du gesendet hast. Sieh bitte in der Akte dieses Menschen nach, ob {zusage ? "die Zusage" : was} dort steht – fehlt es, trag es dort ein.</span>
          </p>
        ) : (
          <p className="on-gut r-tagesbericht-gespeichert">
            <Zeichen d={HAKEN} groesse={16} strich={2.6} className="r-tagesbericht-haken" />
            <span>{was} steht in der Akte.</span>
          </p>
        )}
        <p className="r-tagesbericht-tipp"><i className="on-punkt-farbe still" aria-hidden="true" />{e.pruefen ? "Schon gesendet" : "Schon gebucht"} – ändern geht jetzt nur noch in der Akte dieses Menschen.</p>
        <div className="r-tagesbericht-akte-knoepfe"><button type="button" className="on-knopf r-tagesbericht-fertig" onClick={onZurueck}>Fertig</button></div>
      </div>
    );
  }

  return (
    <div className="r-tagesbericht-akte-innen" id={id} ref={wurzel}>
      {zurueck}
      {pruefHinweis && (
        <p className="r-tagesbericht-pruefhinweis" role="alert">
          <span className="r-tagesbericht-rueck-zeichen" aria-hidden="true">!</span><span>{pruefHinweis}</span>
        </p>
      )}
      <span className="on-auge r-tagesbericht-akte-auge">{e.art === "g" ? "Gespräch nachtragen" : "Zusage nachtragen"}</span>
      <h2 className="r-tagesbericht-akte-titel">{e.name || (e.art === "g" ? "Neues Gespräch" : "Neue Zusage")}</h2>
      <p className="r-tagesbericht-akte-unter">
        {e.art === "g"
          ? "Ein Gespräch über dein eigenes Handy. Es kommt in die Akte – wie ein Ergebnis aus dem Office."
          : "Jemand hat dir gesagt, an welchem Tag er zahlt – und das steht noch nirgends."}
      </p>
      <fieldset className="r-tagesbericht-felder" disabled={aus}>
        <legend className="on-nur-leser">{e.art === "g" ? "Gespräch nachtragen" : "Zusage nachtragen"}</legend>
        <MenschWahl id={id} art={e.art} zeile={e} kunden={kunden} belegt={belegt} fehler={p?.mensch}
                    onWahl={(k) => { weiter.current = !!k; onAendern(k ? { personId: k.id, name: k.name } : { personId: 0, name: "" }); }} />

        {e.art === "g" ? (
          <div className="r-tagesbericht-ergebnis">
            <fieldset className="r-tagesbericht-wahl">
              <legend className="r-tagesbericht-feldtitel">Was kam heraus?</legend>
              <div className="r-tagesbericht-chips">
                {liste.map((x) => (
                  <label key={x.wert} className={`r-tagesbericht-chip${x.wert === "erreicht_abgelehnt" ? " vorsicht" : ""}`}>
                    <input type="radio" name={`${id}-ergebnis`} value={x.wert} checked={e.ergebnis === x.wert} aria-invalid={p?.ergebnis ? true : undefined}
                           onChange={() => onAendern({ ergebnis: x.wert })} />
                    <span>{ERGEBNIS[x.wert]?.kurz ?? x.text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {p?.ergebnis && <p className="on-fehlertext" role="alert">{p.ergebnis}</p>}
            {e.ergebnis && (
              <p className={`r-tagesbericht-folge${info?.ton === "warn" && !zusage ? " vorsicht" : ""}`} key={`${e.ergebnis}-${zusage ? "z" : "g"}`}>
                <i className={`on-punkt-farbe ${zusage ? "blau" : info?.ton ?? "still"}`} aria-hidden="true" />
                <span>{zusage ? zusageFolge(e.datum) : info ? info.folge(fuer) : "Wird so in die Akte gebucht."}</span>
              </p>
            )}
            {e.ergebnis === ZAHLT_AM && (
              <div className="r-tagesbericht-datum">
                <label className="on-feld">
                  <span>An welchem Tag will der Mensch zahlen?</span>
                  <input type="date" className="on-eingabe" min={heute || undefined} value={e.datum} aria-invalid={p?.datum ? true : undefined}
                         aria-describedby={`${id}-datum-hilfe`} onChange={(ev) => onAendern({ datum: ev.target.value })} />
                  <small id={`${id}-datum-hilfe`}>Mit Tag geht es als Zusage in die Akte – genau wie „+{"\u00a0"}Zusage“.</small>
                </label>
                {p?.datum && <p className="on-fehlertext" role="alert">{p.datum}</p>}
              </div>
            )}
          </div>
        ) : (
          <div className="r-tagesbericht-ergebnis">
            <div className="r-tagesbericht-datum">
              <label className="on-feld">
                <span>An welchem Tag will der Mensch zahlen?</span>
                <input type="date" className="on-eingabe" min={heute || undefined} value={e.datum} aria-invalid={p?.datum ? true : undefined}
                       onChange={(ev) => onAendern({ datum: ev.target.value })} />
              </label>
              {p?.datum && <p className="on-fehlertext" role="alert">{p.datum}</p>}
            </div>
            <p className="r-tagesbericht-folge" key={e.datum ? "mit" : "ohne"}>
              <i className={`on-punkt-farbe ${e.datum ? "blau" : "still"}`} aria-hidden="true" />
              <span>{zusageFolge(e.datum)}</span>
            </p>
          </div>
        )}
      </fieldset>
      <div className="r-tagesbericht-akte-knoepfe">
        <button type="button" className="on-knopf r-tagesbericht-fertig" onClick={onFertig}>Fertig</button>
        <button type="button" className="on-leise-knopf" disabled={aus} onClick={onEntfernen}>Entfernen</button>
      </div>
      <p className="r-tagesbericht-tipp"><i className="on-punkt-farbe blau" aria-hidden="true" />Gespeichert wird erst unten mit „{knopf}“.</p>
    </div>
  );
}

/**
 * Den Menschen suchen statt in einer Liste mit bis zu 300 Namen zu blättern: tippen, Treffer antippen (oder ↑ ↓ und
 * Enter). Nur Menschen aus der eigenen Liste (Server: kundenFuerAuswahl) — wie vorher die Auswahlliste.
 */
function MenschWahl({ id, art, zeile, kunden, belegt, fehler, onWahl }: {
  id: string; art: Art; zeile: Eintrag; kunden: Kunde[]; belegt: Set<number>; fehler?: string; onWahl: (k: Kunde | null) => void;
}) {
  const [q, setQ] = useState("");
  const [an, setAn] = useState(0);
  const eingabe = useRef<HTMLInputElement>(null);
  const titel = art === "g" ? "Mit wem hast du gesprochen?" : "Wer hat dir die Zahlung zugesagt?";
  const passende = useMemo(() => {
    const woerter = normal(q.trim()).split(/\s+/).filter(Boolean);
    return woerter.length ? kunden.filter((k) => { const n = normal(k.name); return woerter.every((w) => n.includes(w)); }) : kunden;
  }, [q, kunden]);
  // Ohne Suchtext 4, beim Tippen 6 Treffer: So bleibt der Nachtrag rechts kurz genug für jedes Laptop-Bild (Fix-Runde 1).
  const treffer = passende.slice(0, q.trim() ? 6 : 4);
  useEffect(() => { setAn(0); }, [q]);

  if (zeile.personId) {
    const s = stufeAusTier(kunden.find((k) => k.id === zeile.personId)?.stufe);
    return (
      <div className="on-feld r-tagesbericht-mensch" role="group" aria-labelledby={`${id}-mensch`}>
        <span id={`${id}-mensch`} className="r-tagesbericht-feldtitel">{titel}</span>
        <div className="r-tagesbericht-gewaehlt">
          <span className="r-tagesbericht-kreis" aria-hidden="true">{initialen(zeile.name)}</span>
          <span className="r-tagesbericht-gewaehlt-text"><b>{zeile.name}</b>{s && <small>Stufe {s.marke} · {s.text}</small>}</span>
          <button type="button" className="on-leise-knopf klein" aria-label={`Anderen Menschen statt ${zeile.name} wählen`}
                  onClick={() => { onWahl(null); setQ(""); nachDemZeichnen(() => eingabe.current?.focus()); }}>Ändern</button>
        </div>
        {fehler && <p className="on-fehlertext" role="alert">{fehler}</p>}
      </div>
    );
  }

  const listId = `${id}-treffer`;
  const waehle = (k: Kunde) => { if (belegt.has(k.id)) return; onWahl(k); setQ(""); };
  const tasten = (ev: React.KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === "ArrowDown") { ev.preventDefault(); setAn((i) => Math.min(treffer.length - 1, i + 1)); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); setAn((i) => Math.max(0, i - 1)); }
    else if (ev.key === "Enter") { ev.preventDefault(); const k = treffer[an]; if (k) waehle(k); }
    else if (ev.key === "Escape" && q) { ev.preventDefault(); setQ(""); }
  };
  const mehr = passende.length - treffer.length;
  return (
    <div className="on-feld r-tagesbericht-mensch">
      <label htmlFor={`${id}-q`} className="r-tagesbericht-feldtitel">{titel}</label>
      <div className="r-tagesbericht-suche">
        <Zeichen d={LUPE} groesse={16} strich={1.8} />
        <input ref={eingabe} id={`${id}-q`} type="search" role="combobox" aria-autocomplete="list" aria-expanded={treffer.length > 0}
               aria-controls={listId} aria-activedescendant={treffer[an] ? `${id}-o-${treffer[an].id}` : undefined}
               aria-invalid={fehler ? true : undefined} aria-describedby={fehler ? `${id}-q-fehler ${id}-q-hilfe` : `${id}-q-hilfe`} autoComplete="off" spellCheck={false}
               value={q} onChange={(ev) => setQ(ev.target.value)} onKeyDown={tasten} placeholder="Namen tippen …" />
      </div>
      {/* Der Fehler steht direkt am roten Suchfeld — nicht erst unter der Trefferliste (Bauanleitung §3). */}
      {fehler && <p className="on-fehlertext r-tagesbericht-suche-fehler" id={`${id}-q-fehler`} role="alert">{fehler}</p>}
      {treffer.length > 0 ? (
        <ul id={listId} role="listbox" aria-label={`Treffer für „${q || "alle"}“`} className="r-tagesbericht-treffer">
          {treffer.map((k, i) => {
            const schon = belegt.has(k.id);
            const s = stufeAusTier(k.stufe);
            return (
              <li key={k.id} id={`${id}-o-${k.id}`} role="option" aria-selected={i === an} aria-disabled={schon || undefined}
                  className={`r-tagesbericht-treffer-zeile${i === an ? " an" : ""}${schon ? " belegt" : ""}`} style={{ ["--i" as any]: i }}
                  onMouseDown={(ev) => ev.preventDefault()} onMouseEnter={() => setAn(i)} onClick={() => waehle(k)}>
                <span className="r-tagesbericht-kreis klein" aria-hidden="true">{initialen(k.name)}</span>
                <span className="r-tagesbericht-treffer-text">
                  <b>{k.name}</b>
                  <small>{schon ? "steht schon in deinen Nachträgen" : s ? `Stufe ${s.marke} · ${s.text}` : "aus deiner Liste"}</small>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="r-tagesbericht-nichts" id={listId}>{kunden.length ? `Niemand mit „${q.trim()}“ in deiner Liste.` : "Deine Liste ist gerade leer."}</p>
      )}
      <small id={`${id}-q-hilfe`}>
        {q.trim()
          ? (mehr > 0 ? `${mehrzahl(passende.length, "Treffer", "Treffer")} – tipp weiter, um die Liste kürzer zu machen.` : "Antippen zum Wählen. Oder ↑ ↓ und Enter.")
          : kunden.length > treffer.length
            ? `Hier stehen ${treffer.length} von ${mehrzahl(kunden.length, "Mensch", "Menschen")} aus deiner Liste – tipp einen Namen, um alle zu finden.`
            : `${kunden.length === 1 ? "Der Mensch" : `Alle ${kunden.length} Menschen`} aus deiner Liste.`}
      </small>
    </div>
  );
}

/**
 * „Danke …“ — mit richtiger Mehrzahl (vorher „Gespräch(e)“) und ehrlich, wenn der Server weniger gebucht hat als gesendet.
 * `fuer` = der nachgeholte Tag (dann ohne „morgen nicht mehr in deiner Liste“ — gerechnet wird ab jenem Tag).
 */
function fertigText(r: { gebucht: number; zusagen: number; ticket: boolean }, gesendet: { g: number; z: number }, erstesMal: boolean, fuer?: string): string {
  const teile = [erstesMal ? `Danke – dein Bericht${fuer ? ` für ${fuer}` : ""} ist abgegeben.` : "Danke – deine Änderungen sind gespeichert."];
  if (r.gebucht > 0) {
    teile.push(fuer
      ? `${mehrzahl(r.gebucht, "Gespräch ist", "Gespräche sind")} jetzt in den Akten.`
      : `${mehrzahl(r.gebucht, "Gespräch ist", "Gespräche sind")} jetzt in den Akten – ${r.gebucht === 1 ? "dieser Mensch steht" : "diese Menschen stehen"} morgen nicht mehr in deiner Liste.`);
  }
  if (r.zusagen > 0) teile.push(`${mehrzahl(r.zusagen, "Zusage ist", "Zusagen sind")} eingetragen.`);
  const fehlt = Math.max(0, gesendet.g - r.gebucht) + Math.max(0, gesendet.z - r.zusagen);
  if (fehlt > 0) teile.push(`${mehrzahl(fehlt, "Nachtrag ließ", "Nachträge ließen")} sich nicht buchen – bitte in der Akte nachsehen.`);
  if (r.ticket) teile.push("Dein Verbesserungsvorschlag liegt als Ticket bei der Leitung.");
  return teile.join(" ");
}
/** Die kurze Fassung für die Meldung, die immer im Bild steht. */
function kurzText(r: { gebucht: number; zusagen: number; ticket: boolean }, erstesMal: boolean, fuer?: string): string {
  return [
    erstesMal ? (fuer ? `Bericht für ${fuer} abgegeben` : "Bericht abgegeben") : "Änderungen gespeichert",
    r.gebucht ? mehrzahl(r.gebucht, "Gespräch in der Akte", "Gespräche in den Akten") : "",
    r.zusagen ? mehrzahl(r.zusagen, "Zusage eingetragen", "Zusagen eingetragen") : "",
    r.ticket ? "Ticket an die Leitung" : "",
  ].filter(Boolean).join(" · ") + ".";
}
