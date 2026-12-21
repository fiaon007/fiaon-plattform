import { useCallback, useEffect, useRef, useState } from "react";
import { terminVorschlagZeigen } from "@/components/agent/TerminAusNotiz";
import { useLocation } from "wouter";
// Meldet dem Office-Rahmen, ob ein Gespräch läuft (Nachfrage vor „Abmelden“) — und seit E-611, ob das Telefon wählen kann.
import { telefon, telefonBereit, telefonKlingelt } from "@/lib/office-zustand";
import { FiaonTastatur } from "@/components/FiaonGeraet";
import { HalteMischer, halteSpracheFuer, type HalteSprache } from "@/lib/fiaon-halten";
import { AnrufBuehne, type BuehnenGroesse } from "@/components/agent/AnrufBuehne";
import { AnrufZuordnen } from "@/components/AnrufZuordnen";
import { nachbereitungsWege, nachLageSatz, type NachEingang, type NachLage }
  from "@shared/fiaon-anruf-nachbereitung";
import { telefonFehler, telefonFehlerText } from "@shared/fiaon-telefon-fehler";
import { ERGEBNIS_LISTE, NOTIZ_MINDESTLAENGE } from "@shared/fiaon-kontakt-ergebnis-liste";
import { RATEN_ERGEBNISSE } from "@shared/fiaon-raten-ergebnisse";
// E-611: der Vertrag mit der Anrufseite im Chefbüro — vier Fensterereignisse, die Typen stehen an EINER Stelle.
import {
  DIALER_QUELLE, type AnrufAbgelehntDetail, type AnrufEndeDetail, type AnrufenDetail, type AnrufStandDetail,
} from "@shared/fiaon-global-dialer";
// Die sieben Schritte des Startgesprächs — DAS Bauteil, nicht eine zweite
// Fassung davon. Es wird nur gerendert, wenn ein eigener Termin vorliegt.
import { OnboardingCockpit } from "@/components/agent/OnboardingCockpit";
import { FiaonEbene } from "./FiaonEbene";
// Gerätewahl, Pegelrechnung und die Hörbarkeitsschwellen stehen an EINER Stelle:
// Sie werden hier an vier Stellen gebraucht (Balken, Sperre, Sprechprobe,
// Warnung im Gespräch) und in der Twilio-Verbindung noch einmal.
import {
  eingabegeraeteHolen, gewaehltesGeraet, geraetSpeichern, tonAuflagen,
  pegelAusZeitdaten, pegelText, HOERBAR_AB, SPERRE_NACH_SEKUNDEN,
  WARNUNG_NACH_SEKUNDEN, probeBestanden, probeMerken, type Eingabegeraet,
} from "@/lib/fiaon-mikrofon";
// ── DIE STYLES LIEGEN JETZT IN EINER EIGENEN DATEI (23.08.2026) ────────────
// Vorher standen ~600 Zeilen CSS als Template-Strings in dieser Datei und
// wurden bei jedem Öffnen als <style>-Knoten eingehängt. Die Klassen und der
// Präfix .fi-tel- sind UNVERÄNDERT — die Prüfstände und der Rest des Systems
// finden sie weiter. Nur der schwebende Knopf und der Statuspunkt bleiben
// unten eingebettet (scripts/pruef-feinschliff.ts misst beide im Quelltext
// dieser Komponente).
import "@/styles/softphone.css";

// ═══════════════════════════════════════════════════════════════════════════
// SOFTPHONE — der schwebende Knopf und das Gerät dahinter
//
// Der Knopf ist das Prunkstück: Er liegt unten rechts über allem, aus Glas,
// mit einem Schatten, der ihn über die Seite hebt. Beim Zeigen kommt er dem
// Zeiger ENTGEGEN (translateZ) statt nur die Farbe zu wechseln — der
// Unterschied zwischen „anklickbar" und „will angefasst werden".
//
// Das Panel ist auf dem Bildschirm ein GERÄT: abgerundeter Körper, dunkle
// Fassung, Anzeige, Tastatur. Nicht aus Verspieltheit — ein Telefon bedient
// man anders als ein Formular, und die Form sagt einem das, bevor man liest.
// Auf 380 px wird daraus ein Blatt in voller Breite; ein Gerät im Gerät wäre
// dort albern.
//
// OHNE ZUGANGSDATEN existiert alles, und der Bildschirm sagt ruhig, dass noch
// etwas fehlt. Kein Absturz, kein leerer Kasten, kein toter Knopf ohne Grund.
// ═══════════════════════════════════════════════════════════════════════════

interface OffenerAnruf {
  id: number; nummer: string; name: string; beginn: string; dauer_sek: number | null; person_id: number | null;
}

/** E-585 Nachtrag 3: eine Zeile der Anrufliste („Zuletzt") — kommt fertig vom Server (/telefon/stand). */
interface AnrufZeile {
  id: number; richtung: string; nummer: string; name: string | null; personId: number | null; firmaId?: number | null;
  beginn: string; dauer: number | null; status: string; nachricht: boolean;
}

/** Berliner Kalendertag (JJJJ-MM-TT) und Uhrzeit eines Zeitpunkts — über formatToParts, nie über die Gerätezeit. */
function berlinTeile(d: Date): { tag: string; uhr: string } {
  const t = new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(d);
  const w = (k: string) => t.find((p) => p.type === k)?.value ?? "";
  return { tag: `${w("year")}-${w("month")}-${w("day")}`, uhr: `${w("hour")}:${w("minute")}` };
}

/** „heute 14:32", „gestern 09:10" oder „12.12. 16:05" — Berliner Zeit. */
export function anrufZeitKurz(iso: string, jetzt: Date = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const a = berlinTeile(d);
  if (a.tag === berlinTeile(jetzt).tag) return `heute ${a.uhr}`;
  if (a.tag === berlinTeile(new Date(jetzt.getTime() - 86_400_000)).tag) return `gestern ${a.uhr}`;
  const [, m, t] = a.tag.split("-");
  return `${t}.${m}. ${a.uhr}`;
}

/** Verpasst = eingehend und niemand hat gesprochen. */
export function anrufVerpasst(z: Pick<AnrufZeile, "richtung" | "status" | "dauer">): boolean {
  return z.richtung === "eingehend" && (z.status === "verpasst" || (!z.dauer && z.status !== "laeuft"));
}

interface Stand {
  bereit: boolean;
  abgeschaltet: boolean;
  hinweis: string;
  maxMinuten: number;
  offene: OffenerAnruf[];
  /** E-585 Nachtrag 3: die Anrufliste (14 Tage, höchstens 20) — eingehend, ausgehend, verpasst. */
  zuletzt?: AnrufZeile[];
  testkonto: boolean;
  /**
   * Wer ist angemeldet? Gebraucht fuer die gespeicherte Mikrofon-Wahl.
   *
   * Sie wird JE MITARBEITER gemerkt und nicht je Browser: Zwei Menschen an einem
   * Rechner (Schulung, Springer) haben verschiedene Headsets. Ohne die Kennung
   * wuerde der zweite das Geraet des ersten erben.
   */
  agentId?: number | null;
  /** E-585: die eigene Handynummer (mit Ländervorwahl) — schaltet „Über mein Handy anrufen" frei. */
  handy?: string | null;
  /**
   * Der Tagesstand der Absendernummer.
   *
   * ── EIN HINWEIS, KEINE SPERRE (19.08.2026) ──────────────────────────────
   * Bis heute war das eine Grenze, die das Wählen ab 100 Anrufen verweigert hat
   * — sie hat 26 Gespräche des Vertriebs blockiert. Jetzt zählt sie nur noch.
   *
   * `hinweis` ist `null`, solange nichts zu sagen ist. Der Satz kommt vom
   * SERVER und wird hier nicht zusammengebaut: Das Panel gibt es auf dem
   * Desktop und auf 380 px, und zwei Fassungen liefen auseinander.
   */
  kontingent?: {
    heute: number;
    schwelle: number;
    warnSchwelle: number;
    stufe: "ruhig" | "hinweis" | "warnung";
    hinweis: string | null;
  } | null;
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE ERGEBNISSE KOMMEN AUS `shared/` (19.08.2026)
//
// Hier stand die VIERTE handgeschriebene Fassung derselben Liste — acht Werte
// statt neun (`nummer_blockiert` fehlte), eigene Beschriftungen, eigenes
// `notizPflicht` und die 10 als Zahl im Quelltext. Vier Fassungen sind der
// Grund, warum „Erreicht – Sonstiges" dreimal gemeldet wurde.
//
// ── WARUM HIER KEIN `ErgebnisWahl` STEHT ──────────────────────────────────
// Das Softphone rendert IN einem Telefongehäuse mit eigener Formsprache
// (`fi-tel-*`). Ein Bauteil mit den Knopfklassen der Kundenkarte hineinzuwuchten
// würde die Anzeige zerlegen — und der Screenshot müsste es beweisen. Geteilt
// wird deshalb, was auseinanderlaufen KANN: die Liste, die Beschriftungen, die
// Notizpflicht und ihre Mindestlänge. Die Darstellung bleibt gerätespezifisch.
//
// `scripts/pruef-ergebnis-eine-liste.ts` verbietet eine fünfte Fassung.
// ═══════════════════════════════════════════════════════════════════════════
/** Die Ergebnisse des Forderungsmanagements — in derselben Form wie die Vertriebsliste. */
const RATEN_ERGEBNISSE_PANEL = RATEN_ERGEBNISSE.map((e) => ({
  art: e.art as string,
  label: e.label,
  braucht: (e.braucht === "datum" ? "zusage" : null) as "zusage" | "termin" | null,
  notizPflicht: e.braucht === "notiz",
}));
const ERGEBNISSE = ERGEBNIS_LISTE.map((e) => ({
  art: e.art,
  label: e.knopf,
  braucht: e.braucht === "zusage" || e.braucht === "termin" ? e.braucht : undefined,
  /** Notiz ist PFLICHT: Ohne sie sagt das Ergebnis dem nächsten Menschen nichts. */
  notizPflicht: e.braucht === "notiz" ? true : undefined,
}));

/** Hörer — 20×20, 1,5 px, currentColor. */
export function MarkeHoerer({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor"
         strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M6.6 3.2 8.2 6a1 1 0 0 1-.2 1.2L6.7 8.4a.9.9 0 0 0-.2 1c.5 1.2 1.3 2.3 2.3 3.2 1 .9 2.1 1.6 3.3 2a.9.9 0 0 0 1-.2l1.2-1.2a1 1 0 0 1 1.2-.2l2.8 1.5c.4.2.6.7.4 1.1l-.9 1.7c-.3.5-.8.8-1.4.7-2.9-.3-5.7-1.7-7.9-3.9C6.4 12 5 9.2 4.7 6.3c-.1-.6.2-1.1.7-1.4l1.7-.9c.4-.2.9 0 1.1.4Z" />
    </svg>
  );
}

/** Die Funken-Linie der Wortmarke — für das Gesprächsblatt. */
export function MarkeFunke({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor"
         strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M3 16c2.4-1.2 4.1-3.1 5.2-5.6C9.3 7.8 11.1 5.9 13.6 5" />
      <path d="M15.4 3.2v3.1M17 4.7h-3.1" />
      <circle cx="6.2" cy="6.4" r="1" />
      <circle cx="16.4" cy="13.6" r="1" />
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// E-611 (21.12.2026): WEN RUFE ICH AN, UND FÜR WEN?
//
// Bis heute kannte das Telefon nur die NUMMER und die PERSON aus der Kundenkarte. Ein Lead von FIAON Global ist oft keine
// Person, sondern eine Firmenkarte — das Telefon zeigte dann „Unbekannte Nummer“, und ein Protokoll fand den Weg nicht.
// ═══════════════════════════════════════════════════════════════════════════

/** Womit gewählt wird, wenn es nicht aus dem Wählfeld kommt (Anrufliste, Anrufseite). */
interface WaehlZiel {
  nummer: string; personId: number | null; name?: string | null; rateId?: number | null;
  firmaId?: number | null; angebotId?: number | null; quelle?: string | null;
}

/**
 * Der Zusammenhang neben Nummer und Person: Firma, Angebot, Herkunft.
 *
 * `nummer` steht mit drin, damit sich der Zusammenhang nicht verselbständigen kann: Wer danach eine andere Nummer tippt, ruft
 * nicht mehr diese Firma an. Verglichen wird beim Lesen (`zielJetzt`) — dieselbe Bauart wie bei `gespraechsDaten`.
 */
interface RufZiel {
  nummer: string; firmaId: number | null; firmaName: string | null; angebotId: number | null; quelle: string | null; name: string | null;
}

/** Ein SELBST gewählter Anruf vom Klick bis zur Schlussmeldung. Als Ref: Zuhörer und Rückrufe lesen immer den frischen Stand. */
interface EigenerRuf {
  callId: number | null; firmaId: number | null; angebotId: number | null; personId: number | null;
  nummer: string; quelle: string | null; weg: "browser" | "handy";
  /** Wann abgehoben wurde (ms) — die Dauer kommt aus der Uhr der Maschine, nicht aus gezählten Takten. */
  seit: number | null;
  /** Steht ein Grund im Telefon, den man lesen muss? Dann bleibt es nach dem Ende offen. */
  hinweis: boolean;
}

const LEITUNG_BELEGT = "Du telefonierst gerade. Leg erst auf, dann geht der nächste Anruf raus.";

function rufZielAus(z: WaehlZiel): RufZiel | null {
  if (!z.firmaId && !z.angebotId && !z.quelle) return null;
  return {
    nummer: z.nummer, firmaId: z.firmaId ?? null, firmaName: null, angebotId: z.angebotId ?? null,
    quelle: z.quelle ?? null, name: String(z.name ?? "").trim() || null,
  };
}

const kennung = (v: unknown): number | null => (Number(v) > 0 ? Number(v) : null);

function ereignisSenden(
  ...[name, detail]: ["fiaon-anruf-stand", AnrufStandDetail] | ["fiaon-anruf-ende", AnrufEndeDetail] | ["fiaon-anruf-abgelehnt", AnrufAbgelehntDetail]
): void {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

function dauerText(sek: number): string {
  const m = Math.floor(sek / 60);
  const s = sek % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// ═══════════════════════════════════════════════════════════════════════════

/**
 * Die Richtlinien-Tafel.
 *
 * ── WARUM SIE NICHT WEGKLICKBAR IST ────────────────────────────────────────
 * Man kann sie schließen — aber ohne Annahme bleibt das Wählen gesperrt, und
 * zwar SERVERSEITIG. Eine Tafel, die man einfach wegschiebt und danach
 * telefoniert, wäre eine Beruhigung für die Firma und keine Absicherung für
 * den Menschen, der aufzeichnet.
 */
// ── DIE TAFEL IN DER HAUS-CI (24.08.2026, Plan §4/§11) ─────────────────────
// Der Auftrag: „Die Annahme-Tafel wirkt fremd." Sie war die helle FiaonEbene
// mitten im dunklen Office. NACHHER trägt dieselbe Ebene die dunkle
// Glas-Fassung des Office (Referenz: .of-modal in office.css und die
// ZusageTafel mit ton="dunkel"): Pille oben, ruhige Überschrift mit wenig
// Gewicht, Kopf und Fuß als Glas fest stehend, der Text rollt dazwischen in
// seiner eigenen Fläche. Umgeschaltet wird NUR über CSS — der Wrapper
// `.fi-ri-ueber-geraet` (unten am Einbau) ist der Geltungsbereich, die
// Regeln stehen in styles/softphone.css. Aufbau, Haken, Namensfeld und der
// Weg der Annahme sind unverändert; NEU ist allein `fehler`: die Absage des
// Servers, sichtbar direkt unter dem Knopf statt unsichtbar hinter der Tafel.
function RichtlinienTafel({
  offen, daten, name, onName, gelesen, onGelesen, onZu, onAnnehmen, fehler,
}: {
  offen: boolean; daten: any;
  name: string; onName: (v: string) => void;
  gelesen: boolean; onGelesen: (v: boolean) => void;
  onZu: () => void; onAnnehmen: () => void;
  fehler?: string | null;
}) {
  const t = daten?.text;
  return (
    <FiaonEbene
      offen={offen && !!t} onZu={onZu}
      titel={t?.ueberschrift ?? "Telefon-Richtlinie"}
      ueberschrift={daten?.neufassung ? "Neue Fassung — bitte erneut lesen" : "Vor dem ersten Anruf"}
      breite={640}
      kinder={t ? (
        <>
          <p className="text-[14.5px] font-bold" style={{ color: "var(--fi-text)" }}>{t.gratulation}</p>
          <p className="mt-2 text-[13.5px] leading-relaxed" style={{ color: "var(--fi-text-leise)" }}>
            {t.einleitung}
          </p>

          <p className="fi-ri-titel">Was du kannst</p>
          {t.kann.map((k: any) => (
            <div key={k.titel} className="fi-ri-kann">
              <p className="fi-ri-kann-titel">{k.titel}</p>
              <p className="fi-ri-kann-text">{k.text}</p>
            </div>
          ))}

          <p className="fi-ri-titel">Was ausdrücklich nicht geht</p>
          <ul className="fi-ri-nicht">
            {t.kannNicht.map((x: string) => <li key={x}>{x}</li>)}
          </ul>

          <p className="fi-ri-titel">Deine Zusagen</p>
          {t.pflichten.map((pf: any) => (
            <div key={pf.nr} className="fi-ri-pflicht">
              <span className="fi-ri-ziffer">{pf.nr}</span>
              <div className="min-w-0 flex-1">
                <p className="fi-ri-pflicht-titel">{pf.titel}</p>
                <p className="fi-ri-pflicht-text">{pf.text}</p>
              </div>
            </div>
          ))}

          <p className="mt-4 text-[13px] leading-relaxed" style={{ color: "var(--fi-text-leise)" }}>
            {t.schlusssatz}
          </p>
          {/* Vorher trug dieser Kasten sein helles Grau als Inline-Stil —
              auf der dunklen Tafel wäre er unsichtbar. Jetzt eine Klasse. */}
          <p className="fi-ri-protokoll">
            {t.hinweisProtokoll}
          </p>

          <label className="fi-ri-haken">
            <input type="checkbox" checked={gelesen} onChange={(e) => onGelesen(e.target.checked)} />
            <span>Ich habe die Richtlinie gelesen und verstanden.</span>
          </label>
          <input value={name} onChange={(e) => onName(e.target.value)}
                 placeholder="Dein vollständiger Name" aria-label="Name"
                 className="fi-ri-name" />
          <p className="mt-1.5 text-[11px]" style={{ color: "var(--fi-text-still)" }}>
            Deine Annahme wird mit Zeitpunkt, Fassung {t.version} und Gerätekennung festgehalten.
          </p>
        </>
      ) : null}
      fuss={
        <>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onZu}
                    className="text-[13px] font-semibold" style={{ color: "var(--fi-text-still)" }}>
              Später
            </button>
            <button type="button" onClick={onAnnehmen}
                    disabled={!gelesen || name.trim().length < 3}
                    className="ml-auto fi-knopf-primaer px-5">
              Annehmen und telefonieren
            </button>
          </div>
          {/* ── DIE ABSAGE DES SERVERS, UNÜBERSEHBAR (24.08.2026) ──────────
              Der Server lehnt mit Text ab (z. B. falscher Name). Vorher
              landete der Satz in `meldung` — im Gerät, HINTER dieser Tafel.
              Jetzt steht er hier, direkt unter dem Knopf, den man gedrückt
              hat. `role="alert"`, damit auch Vorleseprogramme ihn melden. */}
          {fehler && <p className="fi-ri-fehler" role="alert">{fehler}</p>}
        </>
      }
    />
  );
}

// Die Styles der Tafel (.fi-ri-*) liegen in styles/softphone.css — seit dem
// 24.08.2026 mit der dunklen Office-Fassung unter `.fi-ri-ueber-geraet`.

// E-408: Warum Aras übergibt (mensch_verbinden) — in Klartext fürs Klingelfenster.
const ARAS_GRUND: Record<string, string> = {
  wunsch: "der Kunde möchte mit dir sprechen", kuendigung: "Kündigung", widerruf: "Widerruf", beschwerde: "Beschwerde", recht: "Anwalt oder Behörde",
  erstattung: "Erstattung", erlass: "Erlass", global: "Firmenkunde", unklar: "das klärst besser du", chef: "die Leitung übernimmt",
};

export function Softphone() {
  const [stand, setStand] = useState<Stand | null>(null);
  const [offen, setOffen] = useState(false);
  const [nummer, setNummer] = useState("");
  // `rateId`: Kommt der Anruf aus dem Forderungsmanagement, hängt die Rate
  // dran — dann zeigt das Panel die RATEN-Ergebnisse (shared/fiaon-raten-
  // ergebnisse.ts) und bucht an der Rate, nicht im Vertrieb.
  const [kunde, setKunde] = useState<{ personId: number; name: string; rateId?: number | null } | null>(null);
  // ── WEN RUFE ICH GLEICH AN? ─────────────────────────────────────────────
  // Der Server beantwortet das anhand der GEWÄHLTEN NUMMER, nicht anhand der
  // offenen Kundenkarte. Beides kann auseinandergehen: Wer eine Karte offen
  // hat und nebenher eine andere Nummer eintippt, hätte sonst geglaubt, er
  // ruft den Kunden auf der Karte an — und die Aufnahme landete dort.
  const [wem, setWem] = useState<{
    person: { id: number; name: string } | null; firma: { id: number; name: string } | null; anzeige: string; mehrdeutig: boolean;
  } | null>(null);
  // ── AUTO-ADVANCE ────────────────────────────────────────────────────────
  // Wen haben wir in dieser Sitzung schon dokumentiert? Ohne diese Liste
  // schlägt das Telefon denselben Menschen wieder vor — die Wiedervorlage
  // steht zwar auf morgen, aber die Kundenliste im Server kennt sie erst nach
  // dem nächsten Ladevorgang.
  const [erledigte, setErledigte] = useState<number[]>([]);
  // Kam dieser Kunde aus der Liste (statt von Hand eingetippt)? Nur dann
  // zeigen wir die Marke „Nächster aus deiner Liste".
  const [ausListe, setAusListe] = useState(false);
  // ══════════════════════════════════════════════════════════════════════════
  // DER ZUSTAND MUSS DIE WAHRHEIT SAGEN (31.08.2026)
  //
  // ── DER BEFUND (Videoauswertung, Anruf Nikita vom 19.08.) ─────────────────
  // Direkt nach dem Klick auf „Anrufen" stand da „IM GESPRÄCH · 00:00" mit
  // laufender Uhr — beim Kunden hatte es zu diesem Zeitpunkt noch nicht einmal
  // geklingelt.
  //
  // ── DIE URSACHE ───────────────────────────────────────────────────────────
  // Am Ende des Wählvorgangs stand ein unbedingtes
  //
  //     setZustand("gespraech");
  //
  // gleich NACH dem Registrieren der Ereignis-Handler. Der Handler für „accept"
  // (der echte Moment, in dem der Mensch abhebt) war korrekt — er kam nur nie
  // zum Tragen, weil die Zeile darunter den Zustand ohnehin sofort weiterschob.
  //
  // ── WARUM DAS MEHR IST ALS EINE FALSCHE BESCHRIFTUNG ─────────────────────
  // Der Agent glaubt, die Leitung stehe, und begrüßt einen Menschen, der noch
  // gar nicht dran ist. Seine ersten Sätze gehen ins Freizeichen. Wenn der Kunde
  // dann abhebt, ist die Begrüßung vorbei — und er hört jemanden, der mitten im
  // Satz ist oder gerade Luft holt. Aus dem Blickwinkel des Kunden: „nimmt ab,
  // keiner spricht."
  //
  // ── DIE VIER ZUSTÄNDE ─────────────────────────────────────────────────────
  //   waehlt    Der Ausweis wird geholt, das SDK verbindet sich zu Twilio.
  //   klingelt  Twilio hat gewählt, beim Kunden klingelt es (SDK-Ereignis
  //             „ringing"). Das gibt es nur, weil das TwiML
  //             `answerOnBridge="true"` trägt: Ohne das Attribut würde Twilio
  //             sofort durchstellen und ein Freizeichen einspielen — dann wäre
  //             „accept" bedeutungslos und dieser Zustand nicht messbar.
  //   gespraech Der Mensch hat abgehoben (SDK-Ereignis „accept"). ERST HIER
  //             läuft die Uhr.
  //   ergebnis  Aufgelegt.
  const [zustand, setZustand] = useState<
    "bereit" | "waehlt" | "klingelt" | "gespraech" | "ergebnis"
  >("bereit");
  // Der Device-Fehlerbehandler entsteht beim Aufbau des Geräts und würde den
  // damaligen `zustand` einfrieren — die Ref liest immer den aktuellen.
  const zustandRef = useRef(zustand);
  useEffect(() => { zustandRef.current = zustand; }, [zustand]);

  // ══════════════════════════════════════════════════════════════════════════
  // DAS GESPRÄCH ÜBERLEBT DEN SEITENWECHSEL (09.09.2026, E-169)
  //
  // Hans-Jürgen (Android-Handy, Chrome): „Die Verbindung bricht alle paar
  // Minuten ab, ich muss neu anrufen.“ Gemessen: Jeder Abbruch kam von seiner
  // Seite, und in derselben Sekunde hat sein Browser entweder die Seite neu
  // geladen (08.09.) oder im Office die Akte geöffnet (09.09., 09:02). Dieser
  // Baustein hing an jeder einzelnen Office-Seite und legte beim Verlassen
  // selbst auf. Jetzt hängt er EINMAL an der App (SoftphoneHost) — ein
  // Seitenwechsel lässt ihn in Ruhe. Dazu vier Sicherungen für das Handy:
  //   · closeProtection (Gerät): Neuladen/Verlassen im Gespräch fragt nach.
  //   · maxCallSignalingTimeoutMs (Gerät): 30 s Nachsicht, wenn die
  //     Signalleitung zu Twilio im Mobilfunk kurz abreißt — das Gespräch
  //     bleibt stehen, das SDK verbindet die Signalisierung neu.
  //   · Wachhalten des Bildschirms, solange gewählt/geklingelt/gesprochen
  //     wird — ein abgeschaltetes Handy-Display legt den Tab schlafen.
  //   · Kein Pull-to-refresh im Gespräch (html.fi-telefon-aktiv, softphone.css).
  // ══════════════════════════════════════════════════════════════════════════
  const [, navigiere] = useLocation();
  const wachhalter = useRef<any>(null);
  const wachHalten = async () => {
    try {
      const wl = (navigator as any).wakeLock;
      if (!wl?.request || wachhalter.current) return;
      const sperre = await wl.request("screen");
      wachhalter.current = sperre;
      sperre.addEventListener?.("release", () => { if (wachhalter.current === sperre) wachhalter.current = null; });
    } catch { /* Kein Wachhalten möglich (Browser, Energiesparmodus) — kein Fehler. */ }
  };
  const wachLoslassen = () => {
    try { void wachhalter.current?.release?.(); } catch { /* schon frei */ }
    wachhalter.current = null;
  };
  const gespraechAktiv = zustand === "waehlt" || zustand === "klingelt" || zustand === "gespraech";
  useEffect(() => {
    telefon.setzen(gespraechAktiv);
    document.documentElement.classList.toggle("fi-telefon-aktiv", gespraechAktiv);
    if (gespraechAktiv) void wachHalten(); else wachLoslassen();
    // Ein Wachhalten erlischt, sobald der Tab in den Hintergrund geht —
    // beim Zurückkommen wird es erneuert, solange das Gespräch läuft.
    const zurueck = () => { if (document.visibilityState === "visible" && gespraechAktiv) void wachHalten(); };
    document.addEventListener("visibilitychange", zurueck);
    return () => {
      document.removeEventListener("visibilitychange", zurueck);
      telefon.setzen(false);
      document.documentElement.classList.remove("fi-telefon-aktiv");
      wachLoslassen();
    };
    // wachHalten/wachLoslassen sind zustandslose Helfer über einer Ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gespraechAktiv]);
  const [callId, setCallId] = useState<number | null>(null);
  // ══════════════════════════════════════════════════════════════════════════
  // KEIN PFLICHT-ERGEBNIS MEHR (E-585 Nachtrag 3, 17.12.2026)
  //
  // Justin: „Man muss nach jedem Anruf irgendwelche Events und Ergebnisse
  // festhalten, was ja völlig dumm ist."
  // VORHER: Nach dem Auflegen stand der Schritt „Wie lief es?" — wählen ging
  // erst wieder nach einem Ergebnis, und ein Zähler „X ohne Ergebnis" drängelte.
  // NACHHER: Nach dem Auflegen ist das Telefon SOFORT wieder bereit. Oben steht
  // eine kleine, freiwillige Karte „Letztes Gespräch" (Name, Dauer, Ergebnis
  // per Tipp, wer will). Aufnahme, Abschrift und Zusammenfassung schreibt der
  // Server ohnehin selbst in die Akte (anrufNachbereiten am Aufnahme-Rückruf).
  // `nach` ist ein SCHNAPPSCHUSS des beendeten Gesprächs — wer schon die nächste
  // Nummer tippt, ändert damit nicht, wozu das freiwillige Ergebnis gehört.
  // ══════════════════════════════════════════════════════════════════════════
  const [nach, setNach] = useState<{
    callId: number | null; name: string; nummer: string; dauer: number;
    kunde: { personId: number; name: string; rateId?: number | null } | null;
    /** E-611: das Gespräch gehört zu einer Firmenkarte — dann gibt es nichts zuzuordnen. */
    firma: string | null; firmaId: number | null;
    verbunden: boolean; mitAufnahme: boolean;
  } | null>(null);
  /** E-611: eine Notiz aus der Karte „Letztes Gespräch“, zu der es keinen Kunden gibt — sie bleibt sichtbar, bis man sie woanders hat. */
  const [notizRest, setNotizRest] = useState<{ text: string; von: string } | null>(null);
  /** Hat in diesem Gespräch wirklich jemand abgehoben? (accept / angenommen / Brücke verbunden) */
  const warVerbunden = useRef(false);
  /** Anrufliste: die ersten fünf, auf Tipp alle. */
  const [listeAlle, setListeAlle] = useState(false);
  // Am Rechner bleibt das Telefon nach dem Gespräch in der Ecke (Konsole) —
  // kein Sprung in die Mitte mit Schleier über der Akte, in der man gerade
  // arbeitet. Erst Schließen und neu Öffnen bringt die große Wählansicht.
  const [eckig, setEckig] = useState(false);
  const [sekunden, setSekunden] = useState(0);
  const [stumm, setStumm] = useState(false);
  const [meldung, setMeldung] = useState<string | null>(null);
  const [datumFeld, setDatumFeld] = useState<"zusage" | "termin" | null>(null);
  // ═══════════════════════════════════════════════════════════════════════
  // DIE NACHBEREITUNG, NEU (24.08.2026)
  //
  // Justin: „Nach dem Gespräch soll man knappe Antworten zum Auswählen haben,
  // weil ich ja während des Telefonats schon am Arbeiten bin — also am Ende
  // des Telefonats sowas wie Daumen rauf oder Daumen runter … und dann ist es
  // wichtig, dass du mitdenkst: Wenn er bereits einen Termin mit dem Kunden
  // gebucht hat, dann wäre es dumm, wenn wir ihn fragen, wann er einen Termin
  // buchen mag."
  //
  // VORHER: elf gleich aussehende Knöpfe, sofort nach dem Auflegen. Wer
  // nebenher gearbeitet hat, musste erst lesen, was er selbst gerade getan
  // hatte.
  // NACHHER zwei Stufen:
  //   1. EINE Frage mit drei großen Antworten — gut, nicht erreicht, kein
  //      Interesse. Ein Griff, kein Lesen.
  //   2. Danach NUR die Schritte, die wirklich noch offen sind. Was während
  //      des Gesprächs schon passiert ist, wird BESTÄTIGT statt gefragt.
  //
  // Die Lage kommt vom Server (dieselbe Antwort wie die Akte), nicht aus
  // mitgezählten Klicks: Wer in einem zweiten Tab einen Termin bucht, wäre
  // sonst nicht erfasst. Der Server weiß es immer.
  // ═══════════════════════════════════════════════════════════════════════
  const [urteil, setUrteil] = useState<"gut" | "nicht_erreicht" | "schlecht" | null>(null);
  /** Wen die Akte danach zeigen soll — gemerkt, BEVOR `kunde` auf den nächsten
   *  Menschen aus der Liste wechselt. Steht hier oben bei den übrigen Haken:
   *  Ein `useRef` weiter unten läge hinter einem frühen `return` und damit in
   *  wechselnder Reihenfolge — das verbietet React zu Recht. */
  const personIdFuerAkte = useRef<number | null>(null);
  const [lage, setLage] = useState<{
    hatTermin: boolean; terminText: string | null;
    hatZusage: boolean; zusageText: string | null;
    hatMandat: boolean; art: NachLage; vorname: string;
  } | null>(null);
  // ── DIE NOTIZ ZUM ERGEBNIS ──────────────────────────────────────────────
  // Bei „Erreicht — Sonstiges" Pflicht (min. 10 Zeichen), bei allen anderen
  // freiwillig. GEMESSEN: siebenmal im Panel gedrückt — es gab hier gar kein
  // Feld dafür, und in der Akte stand nur „Sonstiges".
  const [notiz, setNotiz] = useState("");
  const [notizFuer, setNotizFuer] = useState<string | null>(null);
  const [notizFehler, setNotizFehler] = useState<string | null>(null);
  const [tastenOffen, setTastenOffen] = useState(false);
  const [datum, setDatum] = useState("");
  // Kundensuche im Display — man wählt einen Menschen, nicht eine Nummer.
  const [suche, setSuche] = useState("");
  const [treffer, setTreffer] = useState<any[]>([]);
  // Die Richtlinie: bis sie angenommen ist, sperrt der Server das Wählen.
  const [richtlinie, setRichtlinie] = useState<any>(null);
  const [tafelOffen, setTafelOffen] = useState(false);
  const [nameGetippt, setNameGetippt] = useState("");
  // ── DIE ABSAGE DES SERVERS ZUR ANNAHME (24.08.2026, Plan §4/§11) ────────
  // VORHER landete sie in `meldung` — und `meldung` steht IM Gerät, während
  // die Tafel DARÜBER liegt. Der Server lehnt inzwischen mit Text ab (z. B.
  // falscher Name), und genau dieser Satz war unsichtbar: Der Mensch drückte
  // „Annehmen", nichts passierte. Eigener Zustand, angezeigt direkt UNTER dem
  // Annehmen-Knopf — in der Tafel und im Display. Reine Darstellung: Der
  // POST auf /telefon/richtlinie bleibt unverändert.
  const [riFehler, setRiFehler] = useState<string | null>(null);
  // ── ERREICHBARKEIT UND EINGEHENDE ANRUFE ────────────────────────────────
  // „Erreichbar" heißt: Twilio kennt diesen Browser und kann ihn klingeln
  // lassen. Es steht klein im Display — wer es nicht ist, soll das wissen,
  // bevor ein Kunde vergeblich anruft.
  const [erreichbar, setErreichbar] = useState(false);
  const [eingehend, setEingehend] = useState<{
    ruf: any; von: string;
    kunde: { id: number; name: string; paket: string | null; tageOffen: number | null; offenCents: number } | null;
    grund: string | null;
    fuerMich: boolean | null;
    /** E-408: Aras übergibt ein laufendes Gespräch (customParameters von=aras) — nach dem Annehmen öffnet sich die Akte. */
    aras?: boolean;
    /** E-585: die Anruf-Zeile der Hotline (customParameter `anruf`) — gehört nach dem Annehmen zu diesem Gespräch. */
    anruf?: number | null;
  } | null>(null);
  // ── E-408 (Scheibe 2): HERZSCHLAG FÜR ARAS ─────────────────────────────
  // Aras verbindet einen Kunden nur in ein Softphone, das gerade erreichbar ist
  // (sonst bucht er einen Rückruf). Solange Twilio diesen Browser kennt, meldet
  // er sich alle 60 s: POST /telefon/herzschlag (fiaon_softphone_praesenz).
  useEffect(() => {
    if (!erreichbar) return;
    const schlagen = () => { void fetch("/api/fiaon/telefon/herzschlag", { method: "POST", credentials: "include" }).catch(() => null); };
    schlagen();
    const t = window.setInterval(schlagen, 60_000);
    return () => window.clearInterval(t);
  }, [erreichbar]);
  const [gelesen, setGelesen] = useState(false);
  const [ohneAufnahme, setOhneAufnahme] = useState(false);
  // Der Abbau des Telefons hängt an der ersten Zeichnung — er liest den Stand über die Ref.
  const ohneAufnahmeRef = useRef(false);
  ohneAufnahmeRef.current = ohneAufnahme;
  // ── DIE KUNDENDATEN FÜRS GESPRÄCH ──────────────────────────────────────
  // „Während des Anrufs kann ich die Stammdaten nicht vernünftig einsehen."
  // Erst beim Verbinden geholt, damit die Wähltastatur nicht wartet.
  //
  // ── WARUM HIER EINE PERSONEN-KENNUNG DANEBEN STEHT (30.08.2026) ─────────
  // Meldung des Teams: „Beim Öffnen/Anrufen verschiedener Kunden erscheinen
  // dieselben Stammdaten (Adresse, E-Mail, Paket)." Der Verdacht lag auf einer
  // Fehl-Zusammenführung. GEMESSEN: 742 Merges nachgerechnet, kein einziger
  // hat zwei verschiedene Menschen verschmolzen. Die Ursache stand hier:
  //
  //   Der Ladewächter hieß `!gespraechsDaten` und die Abhängigkeitsliste des
  //   Effekts nur `[zustand]`. Nach dem ERSTEN Gespräch war das Feld gefüllt —
  //   damit war die Bedingung für jeden weiteren Anruf falsch, und es wurde
  //   nie wieder geladen. Zurückgesetzt hat es niemand: `setGespraechsDaten`
  //   kam im ganzen Bauteil genau einmal vor. Jeder Anruf ab dem zweiten zeigte
  //   die Daten des ERSTEN Kunden — und zwar genau die fünf Felder aus der
  //   Meldung (Paket, Offen, Verwendungszweck, E-Mail, Ort).
  //
  // Der naheliegende Weg wäre, an alle acht `setKunde`-Stellen ein Zurücksetzen
  // zu hängen. Das ist die Regel, die drei Oberflächen einzeln kennen müssen —
  // an der vierten wird sie vergessen. Stattdessen trägt der Datensatz, ZU WEM
  // er gehört. Die Anzeige vergleicht das mit dem aktuellen Kunden: Passt es
  // nicht, wird nichts gezeigt. Ein vergessenes Zurücksetzen kann damit keine
  // fremden Stammdaten mehr einblenden.
  const [gespraechsDaten, setGespraechsDaten] = useState<{ personId: number; kunde: any } | null>(null);
  // ── WARUM KEINE DATEN DA SIND (21.08.2026) ──────────────────────────────
  // Der Ladevorgang verschluckte jede Absage: `if (!j?.ok) return;` — und dann
  // stand „Wird geladen …" für immer. Das ist die Meldung „Onboarding sieht
  // keine Kundendaten": kein Ausfall, sondern ein 403 ohne Stimme.
  const [datenFehler, setDatenFehler] = useState<string | null>(null);
  /** Das Cockpit mit den sieben Schritten — offen WÄHREND des Gesprächs. */
  const [cockpitOffen, setCockpitOffen] = useState(false);
  // ══════════════════════════════════════════════════════════════════════════
  // DAS COCKPIT WIRD BEIM ÖFFNEN EINGEFROREN
  // (26.08.2026, Florentines Punkt 11)
  //
  // „Nach dem Anklicken wird der Leitfaden für ungefähr eine Sekunde
  // angezeigt und verschwindet anschließend automatisch wieder."
  //
  // URSACHE: Das Cockpit hing an `cockpitDaten?.termin` — einem Feld aus
  // Daten, die WÄHREND des Gesprächs neu geladen werden (die Wirkung hängt
  // an `zustand`, und der wechselt von „waehlt" über „klingelt" zu
  // „gespraech"). Liefert eine dieser Antworten den Termin nicht mehr — etwa
  // weil er inzwischen als laufend gilt —, wird die Bedingung falsch und die
  // Komponente verschwindet mitsamt allem, was der Mensch schon abgehakt hat.
  //
  // NACHHER: Beim Öffnen wird der Stand kopiert; gerendert wird aus der
  // Kopie. Ein Leitfaden, der mitten im Gespräch verschwindet, ist schlimmer
  // als einer, der eine Minute alte Daten zeigt.
  // ══════════════════════════════════════════════════════════════════════════
  const [cockpitFest, setCockpitFest] = useState<any | null>(null);
  // Der Stand des Mikrofonrechts. Wird VOR dem ersten Wählversuch geklärt.
  const [mikrofon, setMikrofon] = useState<"offen" | "erlaubt" | "verweigert">("offen");
  // ══════════════════════════════════════════════════════════════════════════
  // DER MIKROFONPEGEL — GEGEN „KUNDE NIMMT AB, HÖRT NICHTS"
  //
  // ── DIE MELDUNG (Team, 30.08.2026) ────────────────────────────────────────
  // „Der Kunde nimmt ab, aber es spricht niemand."
  //
  // ── WARUM EIN BALKEN UND KEINE PRÜFUNG ───────────────────────────────────
  // Das Panel wusste bisher nur, ob das Mikrofon ERLAUBT ist. Erlaubt heißt
  // nicht, dass es liefert: Ein stummgeschaltetes Headset, ein falsch gewähltes
  // Eingabegerät, ein Mikrofonschalter am Kabel — in allen drei Fällen sagt der
  // Browser „erlaubt" und überträgt Stille. Der Agent merkt es erst, wenn der
  // Kunde auflegt.
  //
  // Eine automatische Prüfung („ist das Mikro in Ordnung?") kann das nicht
  // beantworten: Stille ist ein zulässiger Zustand, solange niemand spricht.
  // Deshalb ein BALKEN — der Mensch sieht in einer halben Sekunde, ob sein
  // Sprechen ankommt, und braucht dafür kein Urteil des Programms.
  //
  // ── UND EINE WARNUNG, DIE ZÄHLT ──────────────────────────────────────────
  // Im GESPRÄCH wird gezählt, wie lange der Eingang bei null liegt. Zehn
  // Sekunden Stille sind im Gespräch kein Zufall mehr — dann kommt die Warnung.
  // Kürzer wäre ein Fehlalarm bei jeder Pause.
  // ══════════════════════════════════════════════════════════════════════════
  const [pegel, setPegel] = useState<number | null>(null);
  const [stilleSek, setStilleSek] = useState(0);
  const pegelKette = useRef<{ ctx: AudioContext; strom: MediaStream; timer: number } | null>(null);
  // ── DIE GERÄTEWAHL (31.08.2026) ─────────────────────────────────────────
  // Bis heute gab es keine: `getUserMedia({ audio: true })` nahm den Standard,
  // und das Twilio-SDK ebenfalls. Wer ein stummes Standardgerät hatte, konnte in
  // der Anwendung nichts dagegen tun.
  const [geraete, setGeraete] = useState<Eingabegeraet[]>([]);
  const [geraetId, setGeraetId] = useState<string | null>(null);
  const [geraetFehler, setGeraetFehler] = useState<string | null>(null);
  // Die Sprechprobe: 2 Sekunden aufnehmen, sofort abspielen. Wer sich selbst
  // hört, ist sendebereit — das ist der einzige Beweis, den ein Mensch ohne
  // Messtechnik führen kann.
  const [probe, setProbe] = useState<"aus" | "laeuft" | "spielt" | "fertig">("aus");
  const [probeFehler, setProbeFehler] = useState<string | null>(null);
  const probeUrl = useRef<string | null>(null);
  // ══════════════════════════════════════════════════════════════════════════
  // STUMM-VERDACHT: DIE BEDINGUNG, DIE DEN KNOPF SPERRT
  //
  // Wahr, wenn der Eingangspegel länger als SPERRE_NACH_SEKUNDEN unter der
  // Hörbarkeitsschwelle liegt. Abgeleitet und nicht gespeichert: Ein zweiter
  // Zustand daneben würde beim ersten vergessenen `set` auseinanderlaufen — und
  // dann sperrt der Knopf, obwohl der Balken ausschlägt.
  //
  // `pegel == null` sperrt NICHT. Das heißt „wird noch gemessen" (die Messkette
  // braucht einen Moment) und nicht „kein Signal". Wer beim Öffnen des Panels
  // eine Sperre sieht, hält sie für einen Fehler der Anwendung.
  const stummVerdacht = mikrofon === "erlaubt"
    && pegel != null && pegel < HOERBAR_AB
    && stilleSek >= SPERRE_NACH_SEKUNDEN;

  // ── DIE PROBENPFLICHT (31.08.2026) ──────────────────────────────────────
  // Einmal je Mitarbeiter UND je Gerät. Zwei getrennte Gründe, den Knopf zu
  // sperren — sie werden absichtlich NICHT zusammengeworfen: Der Agent muss
  // wissen, ob sein Mikrofon stumm ist oder ob er nur noch die Probe braucht.
  const probePflicht = mikrofon === "erlaubt" && geraete.length > 0
    && !probeBestanden(stand?.agentId, geraetId) && probe !== "fertig";
  // Hat das SDK schon einen Fehler MIT Twilio-Code gemeldet? Dann bleibt der
  // stehen — ein Code ist genauer als jede Vermutung.
  const codeGesehen = useRef(false);
  const uhr = useRef<ReturnType<typeof setInterval> | null>(null);
  // Das Twilio-Gerät und die laufende Verbindung. Als Referenz, nicht als
  // Zustand: Ein neu gerendertes Gerät würde die Verbindung abreißen.
  const geraet = useRef<any>(null);
  // ── E-585: „ÜBER MEIN HANDY", LEITUNGSTEST, MESSUNG ──────────────────────
  /** Läuft gerade ein Gespräch über das Handy (Handy-Brücke)? */
  const [bruecke, setBruecke] = useState<{ phase: "klingelt" | "verbunden"; handyEnde: string } | null>(null);
  const brueckeTakt = useRef<number | null>(null);
  const [leitung, setLeitung] = useState<{ stand: "laeuft" | "fertig" | "fehler"; text: string; gut?: boolean } | null>(null);
  /** Wann wurde „Anrufen" gedrückt? Für die gemessene Aufbauzeit. */
  const waehlStart = useRef(0);
  const geraetVorbereitet = useRef(false);
  const verbindung = useRef<any>(null);
  // ── E-585 NACHTRAG 9: HALTEN, ABSENDER, LAUTSPRECHER ─────────────────────
  // Halten: der Mischer sitzt einmal je Gerät vor dem Mikrofon (lib/fiaon-halten.ts). `gehalten` = seit wann (ms).
  const halteMischer = useRef<HalteMischer | null>(null);
  const [gehalten, setGehalten] = useState<number | null>(null);
  const [halteOhneMusik, setHalteOhneMusik] = useState(false);
  const gespraechSprache = useRef<HalteSprache | null>(null);
  // Absender: „auto“ (die Plattform wählt die günstigste passende Nummer) oder eine eigene Hotline.
  const [absenderWahl, setAbsenderWahl] = useState<string>(() => {
    try { return localStorage.getItem("fiaon-tel-absender") || "auto"; } catch { return "auto"; }
  });
  const [absenderInfo, setAbsenderInfo] = useState<{
    fuer: string; nummer: string | null; empfohlen: string | null;
    liste: { tel: string; anzeige: string; land: string; landDe: string; preis: number | null }[];
  } | null>(null);
  const [absenderOffen, setAbsenderOffen] = useState(false);
  // Weiterleiten (Teil 2): Liste der Kollegen und der Stand.
  const [weiterOffen, setWeiterOffen] = useState(false);
  const [kollegen, setKollegen] = useState<{ agentId: number; name: string; frei: boolean }[] | null>(null);
  const [weiterStand, setWeiterStand] = useState<{ phase: "laeuft" | "fertig" | "fehler"; text: string } | null>(null);
  // Lautsprecher (Ausgabegerät) — nur wo der Browser es kann (Chrome/Edge).
  const [lautsprecher, setLautsprecher] = useState<{ deviceId: string; label: string }[]>([]);
  const [lautsprecherId, setLautsprecherId] = useState<string>(() => {
    try { return localStorage.getItem("fiaon-tel-lautsprecher") || ""; } catch { return ""; }
  });

  // ══════════════════════════════════════════════════════════════════════════
  // E-611 (21.12.2026): EIN KLICK WÄHLT — UND JEDER ANRUF HAT GENAU EIN ENDE
  //
  // Justins Anrufseite telefoniert eine Reihe von Leads durch: Klick, es klingelt, Ergebnis, nächster. Dafür fehlten dem
  // Telefon drei Dinge, und zwei davon waren schon vorher Fehler für alle:
  //
  //   1. EIN ZWEITER ANRUF WÄHREND EINES GESPRÄCHS. „fiaon-anrufen“ setzte die Ansicht ungeprüft auf „bereit“: Der alte
  //      Anruf lief unsichtbar weiter, der Auflegen-Knopf war weg. Jetzt fasst der Hörer dann nichts an und sagt es.
  //   2. DER GEISTER-ANRUF. Wer bei „Verbinde …“ auflegte, beendete nur die Anzeige — das Wählen lief im Hintergrund weiter
  //      und rief den Menschen trotzdem an. Jetzt trägt jeder Versuch eine Laufnummer (`rufLauf`): Auflegen zählt sie weiter,
  //      und jeder Schritt danach (auch der letzte vor `d.connect`) prüft, ob er noch gemeint ist.
  //   3. DIE SEITE ERFUHR NICHTS. Jetzt endet jeder selbst gewählte Anruf mit GENAU EINER Schlussmeldung:
  //      „fiaon-anruf-ende“, wenn er unterwegs war (auch besetzt, nicht angenommen, abgebrochen) — oder
  //      „fiaon-anruf-abgelehnt“ mit einem Satz, wenn er gar nicht zustande kam. `eigenerRuf` ist der Merker dafür: Wer
  //      meldet, leert ihn; ein zweites Mal gibt es damit nicht.
  //
  // Alles hier liest nur Refs und Setter — die Funktionen dürfen deshalb auch in alten Zuhörern (Twilio-Gerät) hängen.
  // ══════════════════════════════════════════════════════════════════════════
  const [rufZiel, setRufZiel] = useState<RufZiel | null>(null);
  const zielJetzt = rufZiel && rufZiel.nummer === nummer ? rufZiel : null;
  const ausDialer = zielJetzt?.quelle === DIALER_QUELLE;
  const rufLauf = useRef(0);
  const eigenerRuf = useRef<EigenerRuf | null>(null);
  /** `waehlen` und `auflegen` entstehen erst hinter dem frühen Ausstieg — der Zuhörer erreicht sie über diese Refs. */
  const sofortRef = useRef<((ziel: WaehlZiel) => void) | null>(null);
  const auflegenRef = useRef<(() => void) | null>(null);

  /**
   * Dem Server sagen, dass dieser Anruf nicht (mehr) gewählt wird. Beim Handy-Weg ist das Pflicht: Dort hat der Server das
   * Handy schon angerufen, während hier noch „Verbinde …“ stand.
   */
  const anrufVerwerfen = (id: number | null) => {
    if (!id) return;
    void fetch(`/api/fiaon/telefon/${id}/auflegen`, { method: "POST", credentials: "include" }).catch(() => null);
  };
  const endeMelden = (ruf: EigenerRuf, mitAufnahme: boolean) => {
    const verbunden = warVerbunden.current && ruf.seit != null;
    ereignisSenden("fiaon-anruf-ende", {
      callId: ruf.callId, firmaId: ruf.firmaId, angebotId: ruf.angebotId, personId: ruf.personId, nummer: ruf.nummer || null,
      dauerSek: verbunden ? Math.max(0, Math.round((Date.now() - (ruf.seit as number)) / 1000)) : 0,
      verbunden, mitAufnahme: verbunden && mitAufnahme, weg: ruf.weg, quelle: ruf.quelle,
    });
  };
  const brueckeBeenden = () => {
    if (brueckeTakt.current) { window.clearInterval(brueckeTakt.current); brueckeTakt.current = null; }
    setBruecke(null);
  };
  /**
   * Der Anruf kam nicht zustande: im Telefon zeigen (wie bisher) UND hinausmelden.
   * `kurz` = der Satz für die Seite, wenn die Meldung im Telefon länger ist. `meldung` null = das Telefon zeigt schon etwas
   * Besseres (Richtlinien-Tafel, Meldung mit Twilio-Code).
   */
  const anrufScheitern = (meldung: string | null, kurz: string, danach: "bereit" | "ergebnis" = "bereit") => {
    const ruf = eigenerRuf.current;
    eigenerRuf.current = null;
    rufLauf.current += 1;
    zustandRef.current = danach;
    setZustand(danach);
    // Der Merker der Handy-Brücke geht mit: Blieb er stehen, hielt sich der nächste Anruf im Browser für ein Gespräch auf dem Handy — Stumm und
    // Halten gesperrt, und „Auflegen“ trennte die Leitung nicht.
    brueckeBeenden();
    if (meldung) {
      setMeldung(meldung);
      // Am Handy läuft ein Anruf der Anrufseite in der kleinen Leiste — einen Grund muss man lesen können.
      if (ruf?.quelle === DIALER_QUELLE) setOffen(true);
    }
    // Die Oberfläche sagt „vorbei“, also muss auch die Leitung zu sein — sonst klingelt es weiter, und niemand sieht es.
    const rest = verbindung.current;
    verbindung.current = null;
    try { rest?.disconnect?.(); } catch { /* schon getrennt */ }
    if (!rest) anrufVerwerfen(ruf?.callId ?? null);
    if (ruf) ereignisSenden("fiaon-anruf-abgelehnt", { grund: kurz, firmaId: ruf.firmaId, angebotId: ruf.angebotId, quelle: ruf.quelle });
  };
  /**
   * E-611: Steht in der Karte „Letztes Gespräch“ noch eine Notiz, wenn der nächste Anruf beginnt (selbst gewählt oder angenommen)? Sie geht vorher an
   * ihren Kunden oder ihre Firma. Gibt es keinen Empfänger, bleibt sie sichtbar stehen — vorher war sie ohne ein Wort weg.
   */
  const letzteNotizSichern = () => {
    const text = notiz.trim();
    if (!text || !nach) return;
    if (nach.kunde) notizSichern(text, { personId: nach.kunde.personId }, true);
    else if (nach.firmaId) notizSichern(text, { firmaId: nach.firmaId }, true);
    else setNotizRest({ text, von: nach.name });
  };
  /**
   * Alles, was vor JEDEM Wählen frisch sein muss — EINE Stelle für den grünen Knopf und „Über mein Handy“.
   *
   * Notiz und Stumm standen vorher nicht dabei: Eine Notiz ohne erkannten Kunden blieb im Feld und landete nach dem nächsten
   * Gespräch in DESSEN Akte; „Stumm an“ blieb stehen, obwohl die neue Leitung offen war — ein Klick darauf schaltete dann
   * verkehrt herum. Zurück kommt die Frage, die nach jedem `await` gestellt wird: Bin ich noch gemeint?
   */
  const wahlBeginnen = (
    weg: "browser" | "handy", nummer: string, kunde: { personId: number } | null, kontext: RufZiel | null,
  ): { ruf: EigenerRuf; veraltet: () => boolean } => {
    const lauf = ++rufLauf.current;
    letzteNotizSichern();
    brueckeBeenden();
    const ruf: EigenerRuf = {
      callId: null, firmaId: kontext?.firmaId ?? null, angebotId: kontext?.angebotId ?? null, personId: kunde?.personId ?? null,
      nummer, quelle: kontext?.quelle ?? null, weg, seit: null, hinweis: false,
    };
    eigenerRuf.current = ruf;
    // Sofort in die Ref, nicht erst nach dem Zeichnen: Ein zweiter Klick im selben Augenblick muss „belegt“ sehen.
    zustandRef.current = "waehlt";
    warVerbunden.current = false;
    gespraechSprache.current = null;
    waehlStart.current = performance.now();
    setMeldung(null);
    setNach(null);
    setCallId(null);
    setSekunden(0);
    setOhneAufnahme(false);
    setStumm(false);
    setNotiz(""); setNotizFuer(null); setNotizFehler(null);
    setRufZiel(kontext);
    setZustand("waehlt");
    return { ruf, veraltet: () => rufLauf.current !== lauf };
  };
  /**
   * Wem gehört der Anruf wirklich? Der Server folgt der gewählten Nummer (und seit E-611 der mitgeschickten Firmenkarte).
   * Weicht das von der offenen Karte ab, wird die Anzeige HIER berichtigt — sonst stünde im Gespräch ein falscher Name.
   */
  const zuordnungUebernehmen = (j: any, ruf: EigenerRuf, kontext: RufZiel | null) => {
    const firmaId = kennung(j.anruftFirma?.id) ?? kontext?.firmaId ?? null;
    const firmaName = String(j.anruftFirma?.name ?? "").trim() || null;
    ruf.callId = kennung(j.callId);
    ruf.firmaId = firmaId;
    setCallId(ruf.callId);
    if (firmaId || kontext) {
      setRufZiel({
        nummer: ruf.nummer, firmaId, firmaName, angebotId: kontext?.angebotId ?? null, quelle: kontext?.quelle ?? null, name: kontext?.name ?? null,
      });
    }
    if (j.anruftPerson) {
      ruf.personId = Number(j.anruftPerson.id);
      setKunde({ personId: Number(j.anruftPerson.id), name: String(j.anruftPerson.name) });
    } else if (j.zuordnungPflicht) {
      ruf.personId = null;
      setKunde(null);
      // Eine Firma ist nicht „unbekannt“ — und bei einem Lead ohne Karte kennt ihn die Anrufseite.
      if (!firmaId && !kontext) setMeldung("Unbekannte Nummer — keinem Kunden zugeordnet.");
    }
  };

  /**
   * Eine Notiz aus dem Gespräch sofort dorthin schreiben, wo das Gespräch hingehört: in die Akte des Menschen oder an die
   * Firmenkarte. Klappt es nicht, darf sie nicht verschwinden — normalerweise steht sie dann in der Karte „Letztes Gespräch“.
   * Bei der Anrufseite gibt es diese Karte nicht, deshalb zeigt das Telefon den Text selbst (`ohneKarte`).
   */
  const notizUnterwegs = useRef<{ text: string; ohneKarte: boolean } | null>(null);
  const notizSichern = (text: string, wohin: { firmaId: number } | { personId: number }, ohneKarte: boolean) => {
    // Noch unterwegs (aufgelegt und gleich weitergewählt)? Dann nicht ein zweites Mal — nur die Karte, die sie auffinge, gibt es dann nicht mehr.
    if (notizUnterwegs.current?.text === text) { notizUnterwegs.current.ohneKarte ||= ohneKarte; return; }
    const lauf = { text, ohneKarte };
    notizUnterwegs.current = lauf;
    const anFirma = "firmaId" in wohin;
    const verloren = () => {
      if (!lauf.ohneKarte) { setNotizFuer("frei"); return; }
      setOffen(true); setEckig(true);
      setMeldung(`Deine Notiz ist NICHT gespeichert. Trag sie bitte ${anFirma ? "beim Lead" : "beim Kunden"} ein: „${text}“`);
    };
    void fetch(anFirma ? `/api/fiaon/agent/firmen/${wohin.firmaId}/notiz` : `/api/fiaon/agent/crm/kunden/${wohin.personId}/aktivitaet`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(anFirma ? { text } : { art: "notiz", notiz: text }),
    }).then((r) => r.json()).then((j) => {
      if (!j?.ok) { verloren(); return; }
      setNotiz((n) => (n.trim() === text ? "" : n));
      if (!lauf.ohneKarte) setMeldung(anFirma ? "Deine Notiz steht bei der Firma." : "Deine Notiz steht in der Akte.");
    }).catch(verloren).finally(() => { if (notizUnterwegs.current === lauf) notizUnterwegs.current = null; });
  };

  // Fertig heißt: geladen, eingerichtet, kein Testkonto. Beim Abmelden (Abbau) ist das Telefon wieder weg.
  const kannWaehlen = !!stand?.bereit && !stand?.testkonto;
  useEffect(() => { telefonBereit.setzen(kannWaehlen); }, [kannWaehlen]);
  useEffect(() => () => telefonBereit.setzen(false), []);
  // E-611: Klingelt jemand an? Die Anrufseite wählt so lange nicht — mit dem eigenen Ruf verwürfe das SDK den klingelnden ohne ein Wort.
  const klingelt = eingehend !== null;
  useEffect(() => { telefonKlingelt.setzen(klingelt); return () => telefonKlingelt.setzen(false); }, [klingelt]);

  // ══════════════════════════════════════════════════════════════════════════
  // REINE DARSTELLUNG (23.08.2026) — nichts hiervon berührt Twilio
  //
  // Der Vorgesetzte: „Am Handy ist es eine Katastrophe zu bedienen — man muss
  // darin scrollen. Es darf am Handy nicht zu scrollen sein im Phone, da
  // verklickt man sich immer."
  //
  // `schmal` (≤ 700 px, dieselbe Grenze wie im FiaonGeraet) entscheidet
  // deshalb, WIE bestehende Dinge gezeigt werden — nie, WAS passiert:
  //   · Tastatur im Gespräch und Notiz werden eigene Vollbild-Ansichten
  //     (umschalten statt scrollen),
  //   · die offenen Anrufe werden ein Chip, der eine Vollbild-Liste öffnet,
  //   · der Mikrofon-Kasten klappt zu einer schmalen Pegelzeile zusammen,
  //     solange er nichts zu melden hat (`mikroAuf` öffnet ihn von Hand).
  // `gnotizOffen` zeigt das Notizfeld WÄHREND des Gesprächs — es schreibt in
  // denselben `notiz`-Zustand, den der Ergebnis-Schritt schon immer mitsendet.
  // ══════════════════════════════════════════════════════════════════════════
  const [schmal, setSchmal] = useState(
    () => typeof window !== "undefined" && window.innerWidth <= 700,
  );
  const [gnotizOffen, setGnotizOffen] = useState(false);
  const [mikroAuf, setMikroAuf] = useState(false);
  useEffect(() => {
    const messen = () => setSchmal(window.innerWidth <= 700);
    window.addEventListener("resize", messen);
    return () => window.removeEventListener("resize", messen);
  }, []);
  // Muss der Mikrofon-Kasten offen stehen? Nur, wenn er etwas zu MELDEN hat.
  // Abgeleitet, nicht gespeichert — derselbe Grund wie bei `stummVerdacht`.
  // E-585 Nachtrag 3: Die Sprechprobe öffnet den Kasten nicht mehr von selbst
  // und sperrt nicht mehr — sie bleibt im Zahnrad als Angebot. Sperren darf
  // nur, was wirklich nicht geht: echte Stille (`stummVerdacht`) oder ein
  // verweigertes Mikrofon.
  const mikMuss = stummVerdacht || !!geraetFehler || !!probeFehler
    || probe === "laeuft" || probe === "spielt";
  // ── EINMAL ERZWUNGEN, BLEIBT ER OFFEN (24.08.2026, Plan §4/§11) ─────────
  // VORHER galt die schmale Pegelzeile nur am Handy; am Rechner stand der
  // volle Kasten immer da — einer der Gründe, warum die Wählansicht am PC
  // nicht auf das Panel passte („am PC muss/kann ich darin scrollen").
  // NACHHER ist die Zeile der Normalfall auf ALLEN Breiten; der Kasten
  // erscheint bei Sperre/Probenpflicht/Fehler von selbst (`mikMuss`,
  // unveränderte Logik). Dieser Effekt macht das Erzwingen KLEBRIG: Ohne ihn
  // klappte der Kasten in der Sekunde zu, in der die Sprechprobe bestanden
  // ist — mitten unter der Hand des Nutzers (und unter dem Blick des
  // Browser-Prüfstands, der danach den Probentext liest). Zu geht er erst
  // über „Einklappen". Nur Darstellung — Messung und Sperren unberührt.
  useEffect(() => { if (mikMuss) setMikroAuf(true); }, [mikMuss]);

  // ══════════════════════════════════════════════════════════════════════════
  // MINIMIEREN IM GESPRÄCH (E-047 Nr. 7, Plan §18, 23.08.2026)
  //
  // Justin: „Der Mitarbeiter muss während des Telefonierens agieren können —
  // Kalender sehen, Termin vergeben, Rechnung senden."
  //
  // Die Vollbild-Ansicht verdeckte die ganze Arbeit. Minimieren heißt hier
  // NUR: `offen = false` — das Gerät (FiaonGeraet) verschwindet aus dem DOM,
  // und stattdessen steht die Gesprächs-Pille unten. Die Twilio-Verbindung
  // wohnt in Refs DIESER Komponente, und die bleibt eingehängt: nichts wird
  // getrennt, nichts neu aufgebaut, kein Ruf-Zustand angefasst. Deshalb
  // braucht „minimiert" auch keinen eigenen Zustand — es IST `imRuf && !offen`.
  //
  // Ein Nebeneffekt aus dem Bestand, absichtlich NICHT verändert: Die
  // Pegelmesskette hängt an `offen` und pausiert, solange die Pille steht.
  // Sie umzuhängen hieße, an der Mess- und Meldelogik zu drehen
  // (stumm_verdacht-Meldung) — das verbietet die Eiserne Regel.
  const imRuf = zustand === "waehlt" || zustand === "klingelt" || zustand === "gespraech";

  // ── DAS SIGNAL FÜR DEN GESPRÄCHS-MODUS (25.08.2026, §10) ────────────────
  // Die Akte zeigt während eines laufenden Anrufs einen Schrittgeber („genau
  // eine Sache"). Dafür muss sie wissen, DASS telefoniert wird und MIT WEM —
  // ohne das Telefon zu importieren. Ein Fenster-Ereignis ist die lose
  // Kopplung: dieselbe Bauart wie „fiaon-akte-oeffnen" in der Gegenrichtung.
  //
  // E-611: `aktiv` und `personId` bedeuten dasselbe wie immer; dazu Phase, Kennung, Nummer, Firma und Herkunft. Ohne laufenden
  // Anruf sind die neuen Felder leer — sonst meldete jeder Tastendruck im Wählfeld einen neuen „Stand“. Der Effekt steht VOR
  // dem nächsten, damit „kein Anruf mehr“ immer vor „fiaon-anruf-ende“ ankommt.
  const standPhase = imRuf ? (zustand as "waehlt" | "klingelt" | "gespraech") : "bereit";
  const standCallId = imRuf ? callId : null;
  const standNummer = imRuf ? (nummer || null) : null;
  const standFirma = imRuf ? (zielJetzt?.firmaId ?? null) : null;
  const standQuelle = imRuf ? (zielJetzt?.quelle ?? null) : null;
  useEffect(() => {
    ereignisSenden("fiaon-anruf-stand", {
      aktiv: standPhase !== "bereit", personId: kunde?.personId ?? null,
      phase: standPhase, callId: standCallId, nummer: standNummer, firmaId: standFirma, quelle: standQuelle,
    });
  }, [standPhase, kunde?.personId, standCallId, standNummer, standFirma, standQuelle]);

  // ── NACH DEM AUFLEGEN: SOFORT WIEDER BEREIT (E-585 Nachtrag 3) ───────────
  // VORHER öffnete sich hier das Gerät von selbst für den Pflicht-Schritt
  // „Wie lief es?". NACHHER ist „ergebnis" nur noch ein Durchgang: Die Handler
  // (disconnect, cancel, Fehler, Auflegen, Brücke) setzen ihn wie immer, und
  // dieser Effekt macht daraus im selben Takt „bereit" — mit einem Schnappschuss
  // des Gesprächs für die freiwillige Karte. Endet das Gespräch minimiert,
  // bleibt das Telefon zu; die Karte steht beim nächsten Öffnen da.
  // Eine Notiz, die WÄHREND des Gesprächs geschrieben wurde, geht nicht
  // verloren: Bei bekanntem Kunden wird sie sofort als Notiz in die Akte
  // geschrieben (dieselbe Route wie „Notiz" in der Kundenkarte).
  //
  // E-611: Gehört das Gespräch zu einer Firmenkarte, geht die Notiz dorthin (vorher blieb sie liegen). Kam der Anruf von
  // der Anrufseite, gibt es hier KEINE Karte und keinen „Nächsten aus der Liste“ — Ergebnis und Reihe führt die Seite, und
  // eine zweite Frage nach demselben Gespräch wäre eine zu viel. Das Telefon räumt dann seinen Platz (es liegt über der
  // Reihe), außer es steht ein Grund darin, den man lesen muss.
  useEffect(() => {
    if (zustand !== "ergebnis") return;
    const ruf = eigenerRuf.current;
    eigenerRuf.current = null;
    const k = kunde ? { ...kunde } : null;
    const firma = zielJetzt?.firmaId ? { id: zielJetzt.firmaId, name: zielJetzt.firmaName } : null;
    setNach(ausDialer ? null : {
      callId, name: (kunde?.name || firma?.name || nummer || "Unbekannt"), nummer, dauer: sekunden, kunde: k, firma: firma?.name ?? null, firmaId: firma?.id ?? null,
      verbunden: warVerbunden.current, mitAufnahme: warVerbunden.current && !ohneAufnahme,
    });
    setUrteil(null); setDatumFeld(null); setDatum(""); setNotizFuer(null); setNotizFehler(null);
    setTastenOffen(false); setGnotizOffen(false);
    const text = notiz.trim();
    if (text && firma && (ausDialer || !k)) notizSichern(text, { firmaId: firma.id }, ausDialer);
    else if (text && k) notizSichern(text, { personId: k.personId }, ausDialer);
    else if (text) setNotizFuer("frei");
    setMeldung((m) => (m === LEITUNG_BELEGT ? null : m));
    if (ausDialer && ruf && !ruf.hinweis) {
      setOffen(false); setMeldung(null);
      setNummer(""); setKunde(null); setRufZiel(null);
    } else if (ausDialer && ruf?.hinweis) setOffen(true);
    setZustand("bereit");
    if (ruf) endeMelden(ruf, !ohneAufnahme);
    // Nur der Übergang zählt; die gelesenen Werte sind der Stand GENAU in diesem Takt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zustand]);
  // E-585 Nachtrag 9: Nach dem Gespräch ist nichts mehr gehalten — Mischer zurück auf „sprechen“.
  useEffect(() => {
    if (zustand === "gespraech" || zustand === "klingelt" || zustand === "waehlt") return;
    setGehalten(null);
    setHalteOhneMusik(false);
    halteMischer.current?.zuruecksetzen();
    setWeiterOffen(false);
    setWeiterStand(null);
  }, [zustand]);
  // E-585 Nachtrag 9: Absender + Preis je Minute für die getippte Nummer (entprellt, nur im Wählfeld).
  useEffect(() => {
    const ziffern = nummer.replace(/\D/g, "");
    if (zustand !== "bereit" || ziffern.length < 6 || /[a-zA-ZäöüÄÖÜß]/.test(nummer)) return;
    let weg = false;
    const uhr = window.setTimeout(async () => {
      const r = await fetch(`/api/fiaon/telefon/absender?nummer=${encodeURIComponent(nummer)}`, { credentials: "include" }).catch(() => null);
      const j = await r?.json().catch(() => null);
      if (!weg && j?.ok && Array.isArray(j.liste)) setAbsenderInfo({ fuer: nummer, nummer: j.nummer ?? null, empfohlen: j.empfohlen ?? null, liste: j.liste });
    }, 450);
    return () => { weg = true; window.clearTimeout(uhr); };
  }, [nummer, zustand]);
  // E-585 Nachtrag 9: Namen tippen = Kunden suchen (Ziffern = Nummer wie bisher).
  useEffect(() => {
    setSuche(/[a-zA-ZäöüÄÖÜß]/.test(nummer) ? nummer.trim() : "");
  }, [nummer]);

  // Konsole am Rechner nach dem Gespräch — bis das Telefon geschlossen wird.
  useEffect(() => { if (imRuf) setEckig(true); }, [imRuf]);
  useEffect(() => { if (!offen && !imRuf) setEckig(false); }, [offen, imRuf]);

  // ── DIE LAGE NACH DEM GESPRÄCH HOLEN ─────────────────────────────────────
  // Sobald aufgelegt ist, fragen wir den Server, wie der Kunde JETZT dasteht —
  // nach allem, was der Mitarbeiter währenddessen in der Akte getan hat.
  // Daraus entscheidet sich, was die Nachbereitung überhaupt noch fragt.
  useEffect(() => {
    // E-585 Nachtrag 3: Die Lage gehört zur freiwilligen Karte „Letztes Gespräch"
    // (Schnappschuss `nach`), nicht mehr zum Pflicht-Schritt.
    const lagePerson = nach?.kunde?.personId ?? null;
    if (!lagePerson) { setLage(null); return; }
    let an = true;
    fetch(`/api/fiaon/agent/crm/kunden/${lagePerson}`, { credentials: "include" })
      .then((r) => r.json())
      .then((j) => {
        if (!an || !j?.ok || !j.kunde) return;
        const k = j.kunde;
        // Ein Termin heute zählt genauso wie einer morgen: Wurde er im
        // Gespräch für heute Nachmittag gebucht, darf die Nachbereitung nicht
        // erneut nach einem Termin fragen.
        const terminIso = k.terminAm ?? k.termin?.beginn ?? j.situation?.terminAm ?? j.situation?.terminHeute ?? null;
        const zusage = k.zusagedatum ?? null;
        setLage({
          hatTermin: !!terminIso,
          terminText: terminIso
            ? new Date(terminIso).toLocaleString("de-DE",
                { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })
            : null,
          hatZusage: !!zusage,
          zusageText: zusage ? new Date(zusage).toLocaleDateString("de-DE") : null,
          // DIE Leitfrage der ganzen Nachbereitung (Justin 24.08.):
          // „FALLS ER NOCH KEIN MANDAT HAT: Mandat gewonnen oder nicht.
          //  Wenn schon Mandat: Termin gebucht, Zahlung bestätigt, Sonstiges."
          hatMandat: !!k.mandatSeit,
          art: (j.situation?.art ?? "alles_gut") as NachLage,
          vorname: String(k.name || "").trim().split(/\s+/)[0] || "",
        });
      })
      .catch(() => { /* ohne Lage fragt die Nachbereitung eben alles */ });
    return () => { an = false; };
  }, [nach?.kunde?.personId, nach?.callId]);

  // ── E-585 Nachtrag 3: IST DAS MIKROFON SCHON FREIGEGEBEN? ───────────────
  // VORHER stand nach jedem Neuladen „Mikrofon erlauben — einmal antippen",
  // auch wenn der Browser es längst erlaubt hatte. Wo der Browser es verrät
  // (Chrome, Edge, Firefox), gilt der echte Stand sofort. Safari verrät es
  // nicht — dort bleibt die eine Zeile, bis man tippt oder anruft.
  useEffect(() => {
    let weg = false;
    const frage = (navigator as any).permissions?.query?.({ name: "microphone" });
    if (!frage || typeof frage.then !== "function") return;
    frage.then((st: any) => {
      if (weg || !st) return;
      const setzen = () => {
        if (weg) return;
        if (st.state === "granted") setMikrofon((m) => (m === "offen" ? "erlaubt" : m));
        else if (st.state === "denied") setMikrofon("verweigert");
      };
      setzen();
      try { st.onchange = setzen; } catch { /* egal */ }
    }).catch(() => { /* nicht unterstützt */ });
    return () => { weg = true; };
  }, []);

  const laden = useCallback(async () => {
    const r = await fetch("/api/fiaon/telefon/stand", { credentials: "include" }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (j?.ok) setStand(j);
  }, []);

  useEffect(() => { void laden(); }, [laden]);

  // ── E-585: DAS TELEFON MELDET SICH SOFORT AN ─────────────────────────────
  // Kurz nach dem Laden entsteht das Twilio-Gerät und meldet sich an — damit
  // ist dieser Browser für die Hotline erreichbar, und der erste Anruf muss
  // nichts mehr aufbauen. Ein Mikrofon braucht die Anmeldung nicht.
  useEffect(() => {
    if (!stand?.bereit || stand?.testkonto || geraetVorbereitet.current) return;
    geraetVorbereitet.current = true;
    const t = window.setTimeout(() => void (async () => {
      if (geraet.current) return;
      try {
        const r = await fetch("/api/fiaon/telefon/ausweis", {
          method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nurVerlaengern: true }),
        });
        const j = await r.json().catch(() => null);
        if (!j?.ok || !j.token || geraet.current) return;
        const { Device } = await import("@twilio/voice-sdk");
        if (geraet.current) return;
        geraetErstellen(j.token, Device);
      } catch (e) {
        void fehlerMelden("geraet-vorab", e);
      }
    })(), 1500);
    return () => window.clearTimeout(t);
    // geraetErstellen/fehlerMelden lesen nur Refs und Setter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stand?.bereit, stand?.testkonto]);
  useEffect(() => () => { if (brueckeTakt.current) window.clearInterval(brueckeTakt.current); }, []);

  // Beim ABBAU des Telefons wird aufgelegt: Ein Gespräch ohne Oberfläche kostet
  // weiter Geld und ist für den Kunden eine offene Leitung ins Nichts.
  // Bis zum 09.09.2026 lief dieser Abbau bei JEDEM Seitenwechsel im Office
  // (das Telefon hing an der Seite) — genau das waren Hans-Jürgens Abbrüche.
  // Seit E-169 hängt das Telefon an der App; abgebaut wird nur noch beim
  // Abmelden oder beim Verlassen des Office (SoftphoneHost).
  //
  // E-611: Auch dieser Anruf bekommt sein EINES Ende — sonst glaubt die Anrufseite für immer, sie sei „im Gespräch“ (ihr Stand liegt im Tab und
  // überlebt den Seitenwechsel). Und was noch auf eine Antwort wartet, darf danach nicht mehr wählen.
  useEffect(() => () => {
    const ruf = eigenerRuf.current;
    eigenerRuf.current = null;
    rufLauf.current += 1;
    if (ruf && !verbindung.current && ruf.weg === "browser") anrufVerwerfen(ruf.callId);
    if (ruf) endeMelden(ruf, !ohneAufnahmeRef.current);
    try { verbindung.current?.disconnect?.(); } catch { /* schon getrennt */ }
    try { geraet.current?.destroy?.(); } catch { /* schon weg */ }
    // endeMelden und anrufVerwerfen lesen nur Refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Von außen anrufen: Die Kundenkarte schickt ein Ereignis mit Kontext.
  //
  // E-611: Läuft schon ein Anruf (auch ein angenommener), wird NICHTS angefasst — vorher sprang die Ansicht auf „bereit“, der
  // alte Anruf lief unsichtbar weiter und war nicht mehr aufzulegen. Mit `sofort` wählt das Ereignis selbst; ohne füllt es
  // wie immer nur das Wählfeld. Die Abhängigkeiten sind leer, deshalb liest der Hörer ausschließlich Refs.
  useEffect(() => {
    const laeuft = () => zustandRef.current === "waehlt" || zustandRef.current === "klingelt" || zustandRef.current === "gespraech";
    const hoer = (e: Event) => {
      const d = ((e as CustomEvent).detail || {}) as Partial<AnrufenDetail>;
      const ziel: WaehlZiel = {
        nummer: String(d.nummer || ""), personId: kennung(d.personId), name: d.name ?? null, rateId: kennung(d.rateId),
        firmaId: kennung(d.firmaId), angebotId: kennung(d.angebotId), quelle: d.quelle ? String(d.quelle) : null,
      };
      const ablehnen = (grund: string) => ereignisSenden("fiaon-anruf-abgelehnt",
        { grund, firmaId: ziel.firmaId ?? null, angebotId: ziel.angebotId ?? null, quelle: ziel.quelle ?? null });
      if (laeuft()) {
        // Auch im Telefon steht es — auf den übrigen Seiten hört niemand das Ereignis. Eine Warnung zur Leitung geht vor. Und das Telefon geht dafür
        // auf: Verkleinert zeigte es nur Name und Uhr, der Klick sah aus, als wäre nichts passiert.
        setMeldung((m) => (m && /wackelt|Verbindungswarnung/.test(m) ? m : LEITUNG_BELEGT));
        if (ziel.quelle !== DIALER_QUELLE) setOffen(true);
        ablehnen(LEITUNG_BELEGT);
        return;
      }
      if (d.sofort && !sofortRef.current) {
        ablehnen("Das Telefon lädt noch. Versuch es in ein paar Sekunden noch einmal.");
        return;
      }
      setNummer(ziel.nummer);
      setKunde(ziel.personId ? { personId: ziel.personId, name: String(ziel.name || ""), rateId: ziel.rateId } : null);
      setRufZiel(rufZielAus(ziel));
      // Für die Anrufseite gleich in der Ecke: Die große Wählansicht legt einen Schleier über den Lead, den man gerade liest.
      if (ziel.quelle === DIALER_QUELLE) setEckig(true);
      // Am Handy füllte das Telefon den ganzen Bildschirm — genau dann, wenn der Lead abnimmt und man Stand, ersten Satz und „Mitschreiben“ braucht.
      // Dort startet es in der kleinen Leiste (Halten, Stumm, Auflegen sind darin).
      setOffen(!(ziel.quelle === DIALER_QUELLE && d.sofort && window.innerWidth <= 700));
      setZustand("bereit");
      if (d.sofort) sofortRef.current?.(ziel);
    };
    const auf = () => { if (laeuft()) auflegenRef.current?.(); };
    window.addEventListener("fiaon-anrufen", hoer);
    window.addEventListener("fiaon-auflegen", auf);
    return () => {
      window.removeEventListener("fiaon-anrufen", hoer);
      window.removeEventListener("fiaon-auflegen", auf);
    };
  }, []);

  // Die Stammdaten des Menschen, der GERADE in der Leitung ist. Die
  // Abhängigkeitsliste nennt `kunde?.personId` ausdrücklich — ohne sie lief der
  // Effekt beim Kundenwechsel nicht erneut (siehe die Begründung am Zustand).
  const gespraechsPersonId = kunde?.personId ?? null;
  useEffect(() => {
    if (zustand !== "gespraech" || !gespraechsPersonId) return;
    // `abgebrochen` fängt den Wettlauf: Wechselt der Agent den Kunden, während
    // die Antwort noch unterwegs ist, darf sie nicht mehr ankommen. Dasselbe
    // Muster wie bei der Nummernauflösung weiter unten.
    let abgebrochen = false;
    setDatenFehler(null);
    void fetch(`/api/fiaon/telefon/kunde/${gespraechsPersonId}`, { credentials: "include" })
      .then((r) => r.json())
      .then((j) => {
        if (abgebrochen) return;
        // ── JEDER AUSGANG IST SICHTBAR ────────────────────────────────────
        // Hier stand `if (!j?.ok) return;`. Ein 403 („kein Startgespräch zu
        // diesem Kunden") wurde damit zu einem ewigen „Wird geladen …" —
        // ununterscheidbar von einem Ausfall. Genau das haben Viktoria und
        // Rifka als „ich sehe keine Kundendaten" gemeldet.
        if (!j?.ok) {
          setDatenFehler(j?.error || "Die Kundendaten konnten nicht geladen werden.");
          return;
        }
        setGespraechsDaten({ personId: gespraechsPersonId, kunde: j.kunde });
      })
      .catch(() => {
        if (!abgebrochen) {
          setDatenFehler("Keine Verbindung zum Server — die Kundendaten fehlen. Das Gespräch läuft weiter.");
        }
      });
    return () => { abgebrochen = true; };
  }, [zustand, gespraechsPersonId]);

  useEffect(() => {
    if (zustand === "gespraech") {
      uhr.current = setInterval(() => setSekunden((s) => s + 1), 1000);
    } else if (uhr.current) {
      clearInterval(uhr.current);
      uhr.current = null;
    }
    return () => { if (uhr.current) clearInterval(uhr.current); };
  }, [zustand]);

  // ── DIE PEGELMESSUNG ──────────────────────────────────────────────────────
  // Sie läuft, wenn das Panel offen ist und das Mikrofon erlaubt ist — also
  // VOR dem ersten Anruf und während des Gesprächs. Nicht dauerhaft im
  // Hintergrund: Ein offener Audiostrom zeigt in manchen Browsern ein
  // Aufnahme-Symbol, und ein Symbol ohne Anlass beunruhigt.
  useEffect(() => {
    const aus = () => {
      const k = pegelKette.current;
      if (!k) return;
      window.clearInterval(k.timer);
      for (const t of k.strom.getTracks()) t.stop();
      void k.ctx.close().catch(() => {});
      pegelKette.current = null;
      setPegel(null);
      setStilleSek(0);
    };

    if (!offen || mikrofon !== "erlaubt") { aus(); return aus; }
    if (pegelKette.current) return;

    let abgebrochen = false;
    void (async () => {
      try {
        // ── AM GEWÄHLTEN GERÄT MESSEN, NICHT AM STANDARD (31.08.2026) ────
        // Hier stand `getUserMedia({ audio: true })`. Der Balken maß damit
        // immer das Standardgerät — auch dann, wenn der Agent ein anderes
        // gewählt hatte. Ein Balken, der ein anderes Gerät misst als der
        // Anruf benutzt, ist schlimmer als keiner: Er beruhigt falsch.
        const strom = await navigator.mediaDevices.getUserMedia(tonAuflagen(geraetId));
        if (abgebrochen) { for (const t of strom.getTracks()) t.stop(); return; }
        setGeraetFehler(null);
        const Ctx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new Ctx();
        const quelle = ctx.createMediaStreamSource(strom);
        const messer = ctx.createAnalyser();
        messer.fftSize = 512;
        quelle.connect(messer);
        const daten = new Uint8Array(messer.frequencyBinCount);

        const timer = window.setInterval(() => {
          messer.getByteTimeDomainData(daten);
          const wert = pegelAusZeitdaten(daten);
          setPegel(wert);
          // Die Schwelle kommt aus fiaon-mikrofon.ts — dieselbe, die auch die
          // Sperre und die Warnung im Gespräch benutzen.
          setStilleSek((s) => (wert < HOERBAR_AB ? s + 0.2 : 0));
        }, 200);

        pegelKette.current = { ctx, strom, timer };
      } catch (e) {
        // ── `exact` KANN SCHEITERN, UND DAS IST DER ZWECK ────────────────
        // Fehlt das gewählte Gerät (Headset abgezogen), gibt es hier einen
        // Fehler statt eines stillen Ausweichens auf ein anderes Mikrofon.
        // Der Fehler wird ANGEZEIGT — sonst stünde der Agent vor einem leeren
        // Balken und wüsste nicht, warum.
        setPegel(null);
        const name = (e as any)?.name;
        if (name === "OverconstrainedError" || name === "NotFoundError") {
          setGeraetFehler(
            "Das gewählte Mikrofon ist nicht mehr da (abgezogen oder umbenannt). "
            + "Wähl unten ein anderes aus.",
          );
        }
      }
    })();

    return () => { abgebrochen = true; aus(); };
    // `geraetId` gehört in die Abhängigkeiten: Bei einem Gerätewechsel muss die
    // Messkette neu aufgebaut werden, sonst misst der Balken weiter das alte.
  }, [offen, mikrofon, geraetId]);

  // ══════════════════════════════════════════════════════════════════════════
  // DEN STUMMEN ANRUF IM PROTOKOLL MARKIEREN (31.08.2026)
  //
  // ── WARUM DAS NICHT NUR EINE ANZEIGE SEIN DARF ────────────────────────────
  // Die Warnung im Gespräch hilft dem Agenten, der gerade telefoniert. Sie hilft
  // NICHT bei der Frage „warum kommen bei Nikita nur 2 von 158 Anrufen durch?" —
  // dafür braucht es eine Spur, die den Anruf überlebt.
  //
  // Genau EINMAL je Anruf: `stummGemeldet` hält fest, ob die Marke schon
  // draußen ist. Ohne diesen Merker schickte der 200-Millisekunden-Takt fünfmal
  // je Sekunde eine Meldung.
  const stummGemeldet = useRef<number | null>(null);
  useEffect(() => {
    if (zustand !== "gespraech" || !callId) return;
    if (stilleSek < WARNUNG_NACH_SEKUNDEN) return;
    if (stummGemeldet.current === callId) return;
    stummGemeldet.current = callId;
    void fetch(`/api/fiaon/telefon/${callId}/verbindung`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ art: "stumm_verdacht", wert: `${Math.floor(stilleSek)}s`, pegel }),
    }).catch(() => { /* Diagnose darf ein Gespräch nie stören. */ });
  }, [zustand, callId, stilleSek, pegel]);

  // ── DIE GERÄTELISTE LADEN ────────────────────────────────────────────────
  // Erst NACH erteilter Erlaubnis: Vorher liefert `enumerateDevices` leere
  // Namen, und eine Auswahlliste aus vier leeren Einträgen ist schlimmer als
  // keine. `devicechange` fängt das eingesteckte Headset im laufenden Betrieb.
  useEffect(() => {
    if (!offen || mikrofon !== "erlaubt") return;
    let weg = false;
    const laden = async () => {
      const liste = await eingabegeraeteHolen();
      if (weg) return;
      setGeraete(liste);
      // E-585 Nachtrag 9: die Lautsprecher dazu (Ausgabegeräte).
      try {
        const alle = await navigator.mediaDevices?.enumerateDevices?.();
        if (!weg && alle) setLautsprecher(alle.filter((g) => g.kind === "audiooutput" && g.deviceId && g.deviceId !== "communications")
          .map((g, i) => ({ deviceId: g.deviceId, label: g.label || `Lautsprecher ${i + 1}` })));
      } catch { /* ohne Liste */ }
      // Die gespeicherte Wahl nur übernehmen, wenn das Gerät noch existiert.
      // Ein Verweis auf ein abgezogenes Headset würde jeden Anruf blockieren.
      const gemerkt = gewaehltesGeraet(stand?.agentId);
      if (gemerkt && liste.some((g) => g.deviceId === gemerkt)) setGeraetId(gemerkt);
      else if (gemerkt) {
        geraetSpeichern(stand?.agentId, null);
        setGeraetId(null);
      }
    };
    void laden();
    navigator.mediaDevices?.addEventListener?.("devicechange", laden);
    return () => {
      weg = true;
      navigator.mediaDevices?.removeEventListener?.("devicechange", laden);
    };
  }, [offen, mikrofon, stand?.agentId]);

  // ── HOOKS STEHEN VOR JEDEM RETURN ──────────────────────────────────────
  // Diese zwei Effekte standen zuerst weiter unten, hinter `if (!stand)
  // return null` — React zählt dann in zwei Durchläufen unterschiedlich viele
  // Hooks und bricht ab („Rendered more hooks than during the previous
  // render"). Die Seite war weiß.
  // Die Richtlinie beim Öffnen holen — nicht beim Wählen. Wer erst beim
  // Druck auf „Anrufen" erfährt, dass er etwas lesen muss, hat den Kunden
  // schon im Kopf.
  // ══════════════════════════════════════════════════════════════════════════
  // EIN HAKEN FÜR DIE ABNAHME
  //
  // ── WARUM ER NICHT AM GERÄT HÄNGT ────────────────────────────────────────
  // Erster Versuch: den Haken beim Aufbau des Twilio-Geräts setzen. Er wurde
  // nie gesetzt — das Gerät entsteht erst beim WÄHLEN, und lokal fehlen die
  // Zugangsdaten. Die Abnahme meldete „Testhaken fehlt".
  //
  // Ein echter eingehender Anruf braucht Twilio und einen Anrufer. Geprüft
  // werden soll aber die OBERFLÄCHE: Erscheint das Fenster, steht der richtige
  // Name darin, sind die Knöpfe zu treffen. Dafür genügt derselbe Zustand,
  // den das Ereignis setzen würde.
  //
  // Die Attrappe erzeugt KEINEN Anruf: `accept` und `reject` tun nichts.
  // ══════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    (window as any).__fiaonTelefonTest = (von: string, anruf?: number) => {
      setEingehend({
        anruf: anruf ?? null,
        // E-585 Nachtrag 9: wie ein echter Ruf — Auflegen/Stumm/Tastatur/Halten greifen auf ihn zu.
        ruf: { accept: () => {}, reject: () => {}, on: () => {}, mute: () => {}, sendDigits: () => {}, getRemoteStream: () => null,
               disconnect: () => { (window as any).__fiaonTestAufgelegt = true; } },
        von, kunde: null, grund: null, fuerMich: null,
      });
      void fetch(`/api/fiaon/telefon/eingehend/wer-ist-zustaendig?von=${encodeURIComponent(von)}`,
        { credentials: "include" })
        .then((r) => r.json())
        .then((j) => {
          // ── WER RUFT AN? EIN STUMMES `return` HILFT NIEMANDEM ──────────
          // Vorher: `if (!j?.ok) return;`. Das Klingelfenster blieb dann bei
          // „Unbekannte Nummer" stehen — auch wenn der Kunde bekannt ist und
          // nur die Abfrage scheiterte. Der Mensch nimmt ab und weiss nicht,
          // mit wem er spricht. Jetzt steht der Grund im Fenster.
          if (!j?.ok) {
            setEingehend((v) => v && v.von === von
              ? { ...v, grund: j?.error || "Wir konnten nicht nachsehen, wer anruft." } : v);
            return;
          }
          setEingehend((v) => v && v.von === von
            ? { ...v, kunde: j.kunde, grund: j.grund, fuerMich: j.fuerMich } : v);
        })
        .catch((e) => {
          console.error("[TELEFON] Anrufer nicht aufgeloest:", e);
          setEingehend((v) => v && v.von === von
            ? { ...v, grund: "Keine Verbindung — wer anruft, ist gerade nicht feststellbar." } : v);
        });
    };
    return () => { delete (window as any).__fiaonTelefonTest; };
  }, []);

  useEffect(() => {
    if (!offen) return;
    void fetch("/api/fiaon/telefon/richtlinie", { credentials: "include" })
      .then((r) => r.json()).then((j) => { if (j?.ok) setRichtlinie(j); })
      .catch(() => {});
  }, [offen]);

  // Kundensuche, entprellt.
  useEffect(() => {
    if (suche.trim().length < 2) { setTreffer([]); return; }
    const uhr = window.setTimeout(async () => {
      const r = await fetch(`/api/fiaon/telefon/suche?q=${encodeURIComponent(suche)}&waehlen=1`,
        { credentials: "include" }).catch(() => null);
      const j = await r?.json().catch(() => null);
      setTreffer(j?.ok ? j.treffer : []);
    }, 280);
    return () => window.clearTimeout(uhr);
  }, [suche]);


  /**
   * Der Sparmodus.
   *
   * ── WARUM DIESER HAKEN HIER OBEN STEHT ────────────────────────────────────
   * Er stand zuerst hinter `if (!stand) return null;`. Der Browser meldete
   * „Rendered more hooks than during the previous render", und das ganze
   * Telefon verschwand hinter einem roten Fehlerfenster.
   *
   * React zählt Haken. Läuft einer nicht bei JEDEM Durchgang, verrutscht die
   * Zuordnung aller folgenden. Weder `tsc --noEmit` noch `vite build` finden
   * das — beide waren grün. Erst der laufende Browser zeigte es.
   *
   * ── DIE RÜCKMELDUNG ───────────────────────────────────────────────────────
   * Ein Agent (iPhone 15 Pro Max): „Am Laptop funktioniert es sehr gut — keine
   * Verzögerungen, keine Störgeräusche. Am Handy reagiert die Oberfläche
   * zeitversetzt, Buttons hängen kurz, und während des Telefonats habe ich
   * immer wieder ein starkes Klackern."
   *
   * Es liegt nicht am Gerät. Ein `backdrop-filter` auf einer
   * bildschirmfüllenden Fläche zwingt Safari, bei jedem Bild den gesamten
   * Hintergrund neu zu zeichnen. Läuft daneben WebRTC, konkurrieren Zeichnen
   * und Audio-Verarbeitung um dieselbe Rechenzeit — die Audio-Puffer laufen
   * leer, und das hört man als Klackern.
   *
   * Diese Marke am <body> schaltet die teuren Effekte ab, solange ein Ruf
   * läuft. Sie steht am body und nicht an einer Komponente, weil auch die
   * Seite DAHINTER Effekte hat: Der Space zeichnet ein Video, die
   * Mail-Zentrale eine Glasfläche. Beide malen weiter, während man
   * telefoniert — und beide sieht man in dem Moment gar nicht.
   */
  useEffect(() => {
    // „klingelt" gehoert dazu: Auch waehrend des Klingelns will man keine
    // Video-Effekte im Hintergrund rechnen lassen.
    const laeuft = zustand === "waehlt" || zustand === "klingelt" || zustand === "gespraech";
    // An der WURZEL, nicht am <body>: Das Gerät hängt in einem Portal, das
    // nicht unter <body> sitzt — eine body-Regel griff nachweislich nicht.
    const wurzel = document.documentElement;
    if (laeuft) wurzel.setAttribute("data-gespraech", "1");
    else wurzel.removeAttribute("data-gespraech");
    return () => wurzel.removeAttribute("data-gespraech");
  }, [zustand]);

  // ── WEM GEHÖRT DIE GETIPPTE NUMMER? ───────────────────────────────────
  // Fragt den Server, sobald die Nummer lang genug ist, um etwas zu bedeuten.
  // 350 ms Verzögerung, damit nicht bei jedem Tastendruck eine Abfrage geht.
  //
  // ── WARUM DIESER HAKEN HIER OBEN STEHT ────────────────────────────────
  // Er stand zuerst weiter unten, HINTER „if (!stand) return null". Der
  // Browser meldete daraufhin „Rendered more hooks than during the previous
  // render" und die halbe Verwaltung war weiß — sichtbar geworden erst auf
  // dem Screenshot der Browser-Abnahme. React zählt Haken in jedem Durchlauf,
  // und hinter einem Ausstieg werden es unterschiedlich viele.
  //
  // Dieselbe Falle steht ein paar Zeilen weiter unten schon einmal
  // dokumentiert. Eine Regel, die man zweimal vergisst, gehört an die Stelle,
  // an der man sie vergisst.
  useEffect(() => {
    const ziffern = nummer.replace(/\D/g, "");
    if (ziffern.length < 7) { setWem(null); return; }
    let abgebrochen = false;
    const t = setTimeout(() => {
      void fetch(`/api/fiaon/telefon/wem?nummer=${encodeURIComponent(nummer)}`, { credentials: "include" })
        .then((r) => r.json())
        .then((j) => {
          if (abgebrochen || !j?.ok) return;
          setWem({ person: j.person ?? null, firma: j.firma ?? null, anzeige: String(j.anzeige || ""), mehrdeutig: !!j.mehrdeutig });
        })
        .catch(() => {});
    }, 350);
    return () => { abgebrochen = true; clearTimeout(t); };
  }, [nummer]);

  if (!stand) return null;


  const richtlinieAnnehmen = async () => {
    setRiFehler(null);
    const r = await fetch("/api/fiaon/telefon/richtlinie", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: nameGetippt, gelesen, pruefwert: richtlinie?.pruefwert }),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    // ── DIE ABLEHNUNG STEHT UNTER DEM KNOPF (24.08.2026) ──────────────────
    // Vorher: `setMeldung(j?.error || …)` — die Meldung lag im Gerät, die
    // Tafel darüber. Der Server begründet Ablehnungen inzwischen (falscher
    // Name, abgelaufener Prüfwert), und niemand sah den Satz. `riFehler`
    // wird direkt unter „Annehmen und telefonieren" gezeigt — an beiden
    // Stellen (Tafel und Display). Der POST selbst ist unverändert.
    if (!j?.ok) { setRiFehler(j?.error || "Annahme fehlgeschlagen."); return; }
    setTafelOffen(false);
    setRichtlinie((v: any) => v && { ...v, offen: false });
  };

  /**
   * Einen Browser-Fehler an den Server melden.
   *
   * ── WARUM DAS NÖTIG IST ───────────────────────────────────────────────────
   * Ein Fehler, der nur im Browser des Nutzers erscheint, ist aus der Ferne
   * nicht einkreisbar. Der Vorgesetzte kann einen Schnappschuss schicken —
   * aber ein Schnappschuss zeigt den Text, nicht das Objekt.
   *
   * Diese Meldung landet in der Telefon-Diagnose als Schritt 10. Beim
   * nächsten Mal kann ich sagen, WAS geworfen wurde, statt zu raten.
   */
  const fehlerMelden = async (wo: string, err: unknown) => {
    const e = (err ?? {}) as any;
    await fetch("/api/fiaon/telefon/browser-fehler", {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        wo,
        name: e?.name ?? null,
        code: e?.code ?? null,
        message: e?.message ?? null,
        description: e?.description ?? null,
        explanation: e?.explanation ?? null,
        causes: Array.isArray(e?.causes) ? e.causes.slice(0, 4) : null,
        // Die Browserkennung sagt, ob es ein iPhone ist — dort gelten
        // eigene Regeln für Mikrofon und Autoplay.
        browser: navigator.userAgent.slice(0, 200),
        roh: (() => {
          try { return JSON.stringify(err, Object.getOwnPropertyNames(e ?? {})).slice(0, 600); }
          catch { return String(err).slice(0, 600); }
        })(),
      }),
    }).catch(() => {});
  };

  /**
   * Warum ging das Mikrofon nicht auf?
   *
   * Die Browser werfen hier fünf verschiedene Namen, und jeder bedeutet etwas
   * anderes für den Menschen davor. „NotSupportedError" ist der tückischste:
   * Er heißt fast immer „keine https-Verbindung" — und niemand käme von dem
   * Wort auf diese Ursache.
   */
  const mikrofonGrund = (err: unknown): string => {
    const name = (err as any)?.name ?? "";
    switch (name) {
      case "NotAllowedError":
      case "PermissionDeniedError":
        return "Der Browser hat das Mikrofon nicht freigegeben. Klicke links in der Adresszeile "
          + "auf das Schloss (am iPhone auf „aA“) und erlaube das Mikrofon — danach die Seite "
          + "einmal neu laden.";
      case "NotFoundError":
      case "DevicesNotFoundError":
        return "Es ist kein Mikrofon angeschlossen. Ohne Mikrofon kann dich niemand hören.";
      case "NotReadableError":
      case "TrackStartError":
        return "Das Mikrofon ist von einem anderen Programm belegt. Schließe andere Telefon- "
          + "oder Besprechungsprogramme und versuche es erneut.";
      case "NotSupportedError":
        // Der häufigste Grund ist eine unsichere Herkunft. Browser geben für
        // getUserMedia auf http:// kein Mikrofon heraus — und melden das mit
        // diesem völlig unverständlichen Namen.
        return window.location.protocol !== "https:"
          ? `Diese Seite läuft über ${window.location.protocol.replace(":", "")} statt https. `
            + "Browser geben ein Mikrofon nur über eine gesicherte Verbindung heraus. "
            + "Öffne das Portal über https://www.fiaon.com."
          : "Dieser Browser unterstützt keinen Mikrofonzugriff. Auf dem iPhone braucht es Safari; "
            + "andere Browser auf iOS können kein WebRTC-Audio.";
      case "OverconstrainedError":
        return "Das angeschlossene Mikrofon passt nicht zu den Anforderungen. Wähle in den "
          + "Systemeinstellungen ein anderes Eingabegerät.";
      case "SecurityError":
        return "Der Browser hat den Zugriff aus Sicherheitsgründen blockiert. Das passiert bei "
          + "eingebetteten Seiten — öffne das Portal in einem eigenen Tab.";
      default:
        return `Das Mikrofon konnte nicht geöffnet werden${name ? ` (${name})` : ""}. `
          + "Der Vorgesetzte sieht den genauen Grund unter Einstellungen → Telefon.";
    }
  };

  const aufnahmeStoppen = async () => {
    if (!callId) return;
    const r = await fetch(`/api/fiaon/telefon/${callId}/ohne-aufzeichnung`, {
      method: "POST", credentials: "include",
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    // 21.12.2026: „beendet“ steht nur da, wenn es bestätigt ist. Vorher zeigte auch ein Server- oder Netzfehler „Die Aufnahme ist
    // beendet“ — jetzt bleibt der Knopf stehen, und die Meldung sagt, was zu tun ist.
    if (r?.ok && j?.ok && j?.gestoppt) {
      setOhneAufnahme(true);
      setMeldung(j.meldung || "Die Aufnahme ist beendet.");
      return;
    }
    setMeldung(j?.ok && j?.meldung ? j.meldung
      : "Die Aufnahme ist noch nicht beendet. Tipp nochmal. Klappt es wieder nicht: auflegen und vom Handy zurückrufen.");
  };

  // ══════════════════════════════════════════════════════════════════════════
  // DIE SPRECHPROBE
  //
  // Zwei Sekunden aufnehmen, sofort abspielen. Der einzige Beweis, den ein
  // Mensch ohne Messtechnik führen kann: Wer sich selbst hört, ist sendebereit.
  //
  // Sie nimmt AUSDRÜCKLICH über `tonAuflagen(geraetId)` auf, also über dasselbe
  // Gerät, das der Anruf benutzt. Eine Probe über ein anderes Gerät wäre eine
  // Beruhigung ohne Aussage.
  //
  // ── WAS HIER NICHT PASSIERT ───────────────────────────────────────────────
  // Die Aufnahme verlässt den Browser nicht. Sie wird nicht hochgeladen, nicht
  // gespeichert, und die Objekt-URL wird nach dem Abspielen wieder freigegeben.
  // Eine Sprachaufnahme eines Mitarbeiters auf dem Server wäre ein
  // Datenschutzvorgang, den niemand bestellt hat.
  const sprechprobe = async () => {
    setProbeFehler(null);
    if (!window.MediaRecorder) {
      setProbeFehler("Dieser Browser kann keine Sprechprobe aufnehmen. Nimm Chrome, Edge oder Safari.");
      return;
    }
    let strom: MediaStream | null = null;
    try {
      strom = await navigator.mediaDevices.getUserMedia(tonAuflagen(geraetId));
      const rec = new MediaRecorder(strom);
      const teile: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) teile.push(e.data); };
      rec.onstop = () => {
        for (const t of strom!.getTracks()) t.stop();
        if (teile.length === 0) {
          setProbe("aus");
          setProbeFehler("Es wurde nichts aufgenommen — das Gerät liefert keine Daten.");
          return;
        }
        if (probeUrl.current) URL.revokeObjectURL(probeUrl.current);
        probeUrl.current = URL.createObjectURL(new Blob(teile, { type: rec.mimeType || "audio/webm" }));
        const ton = new Audio(probeUrl.current);
        setProbe("spielt");
        ton.onended = () => {
          setProbe("fertig");
          // Erst wenn sie ABGESPIELT wurde, gilt sie als bestanden: Ein Klick
          // auf „Sprechprobe" allein beweist nichts — gehört haben muss man sie.
          probeMerken(stand?.agentId, geraetId);
        };
        // Ein blockiertes Abspielen ist kein Fehler des Mikrofons — der Satz
        // muss das unterscheiden, sonst tauscht jemand ein gesundes Headset aus.
        ton.play().catch(() => {
          setProbe("fertig");
          setProbeFehler("Der Browser hat das Abspielen blockiert. Tippe einmal auf die Seite und probier es erneut.");
        });
      };
      setProbe("laeuft");
      rec.start();
      window.setTimeout(() => { if (rec.state !== "inactive") rec.stop(); }, 2000);
    } catch (e) {
      for (const t of strom?.getTracks() ?? []) t.stop();
      setProbe("aus");
      const name = (e as any)?.name;
      setProbeFehler(name === "OverconstrainedError" || name === "NotFoundError"
        ? "Das gewählte Mikrofon ist nicht erreichbar. Wähl ein anderes aus."
        : "Die Sprechprobe hat nicht funktioniert. Prüfe die Mikrofon-Erlaubnis im Browser.");
    }
  };

  // ══════════════════════════════════════════════════════════════════════════
  // E-585 (17.12.2026): EIN TELEFON PRO SITZUNG — IMMER ANGEMELDET
  //
  // ── DER BEFUND ───────────────────────────────────────────────────────────
  // Bis heute entstand das Twilio-Gerät erst IM Wählknopf: Jeder Anruf baute
  // ein neues Gerät auf (Anmeldung bei Twilio, Ausweis, Signalleitung) und
  // „Auflegen" zerstörte es wieder. Folgen: langsamer Aufbau bei jedem Anruf,
  // und für eingehende Anrufe war niemand erreichbar, der nicht gerade selbst
  // telefoniert hatte — die Hotline klingelte fast nie.
  //
  // ── JETZT ────────────────────────────────────────────────────────────────
  // Das Gerät entsteht EINMAL, kurz nachdem das Telefon geladen ist, meldet
  // sich an und bleibt. Jeder Anruf nutzt es; Auflegen trennt nur das
  // Gespräch. Der Ausweis wird still verlängert (tokenWillExpire), nach dem
  // Entsperren am Handy neu angemeldet — alles wie vorher, nur einmal.
  // ══════════════════════════════════════════════════════════════════════════
  const geraetErstellen = (token: string, Device: any): any => {
      // ── ALTES GERÄT WIRKLICH STILLLEGEN (05.09.2026) ─────────────────
      // Daniel, 10:03: Zwei Minuten nach einem sauberen Gespräch meldete
      // das Gerät „TransportError 31009" und danach sechsmal „Zugangsausweis
      // abgelehnt (20101)" — ohne dass jemand gewählt hatte. Das war das
      // Gerät des VORIGEN Anrufs, das nach dem Sperren des iPhones seine
      // Leitung verlor und sich mit dem Ausweis neu anmelden wollte. Seine
      // Fehler landeten in derselben Oberfläche und sahen aus wie ein
      // kaputtes Telefon. Deshalb: Zuhörer abhängen, dann zerstören — und
      // jeder Fehler prüft, ob er vom AKTUELLEN Gerät kommt.
      try { geraet.current?.removeAllListeners?.(); } catch { /* egal */ }
      try { geraet.current?.destroy?.(); } catch { /* schon weg */ }
      const d = new Device(token, {
        // Opus zuerst: bessere Sprachqualität bei gleicher Bandbreite.
        codecPreferences: ["opus", "pcmu"] as any,
        // ── E-585: DER NÄCHSTE TWILIO-KNOTEN ZUERST ───────────────────
        // Frankfurt liegt am nächsten an DE/AT/CH; fällt er aus, nimmt das SDK
        // Dublin. Vorher entschied der „roaming"-Standard je Verbindung neu.
        edge: ["frankfurt", "dublin"],
        // ── NICHT KLINGELN, WÄHREND MAN TELEFONIERT ────────────────────
        // Der Vorgesetzte: „Irgendwie bauen, dass es smart ist und nicht
        // stört!" Genau das ist hier gemeint: Wer gerade im Gespräch ist,
        // wird nicht unterbrochen. Twilio geht dann selbst zur nächsten
        // Stelle in der Kette weiter (siehe fiaon-anruf-eingehend.ts).
        allowIncomingWhileBusy: false,
        // ── SCHLIESSSCHUTZ UND SIGNAL-NACHSICHT (09.09.2026, E-169) ──────
        // closeProtection: Im Gespräch fragt der Browser vor Neuladen oder
        // Verlassen der Seite nach (Pull-to-refresh am Handy, Tipp auf einen
        // Link). maxCallSignalingTimeoutMs: Reißt die Signalleitung zu Twilio
        // kurz ab (Mobilfunk, Netzwechsel), bleibt das Gespräch bis zu 30 s
        // stehen und das SDK verbindet die Signalisierung neu — vorher
        // (Standard 0) war der Anruf mit dem ersten Abriss beendet.
        closeProtection: true,
        maxCallSignalingTimeoutMs: 30_000,
      });
      geraet.current = d;
      // ── E-585 Nachtrag 9: HALTEN ──────────────────────────────────────
      // Der Mischer kommt einmal je Gerät vor das Mikrofon. Scheitert das, telefoniert alles wie vorher;
      // „Halten“ schaltet dann nur stumm (und sagt das).
      try {
        if (!halteMischer.current) halteMischer.current = new HalteMischer();
        const p = d.audio?.addProcessor?.(halteMischer.current);
        if (p && typeof p.catch === "function") p.catch((e: any) => console.warn("[TELEFON] Halten ohne Musik:", e));
      } catch (e) { console.warn("[TELEFON] Halten ohne Musik:", e); }
      // Der gewählte Lautsprecher (falls gemerkt und vom Browser unterstützt).
      try {
        const lsp = localStorage.getItem("fiaon-tel-lautsprecher");
        if (lsp && d.audio?.isOutputSelectionSupported) {
          void d.audio.speakerDevices?.set?.(lsp)?.catch?.(() => {});
          void d.audio.ringtoneDevices?.set?.(lsp)?.catch?.(() => {});
        }
      } catch { /* Standard des Browsers */ }
      // Ausweis erneuern und Anmeldung wiederholen — die Selbstheilung für
      // 20101/31204 (Ausweis nicht angenommen) und 20104 (abgelaufen).
      let heilungen = 0;
      const ausweisErneuern = async (grund: string): Promise<boolean> => {
        if (geraet.current !== d) return false;
        heilungen += 1;
        if (heilungen > 3) return false;
        try {
          const rn = await fetch("/api/fiaon/telefon/ausweis", {
            method: "POST", credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nurVerlaengern: true }),
          });
          const jn = await rn.json().catch(() => null);
          if (rn.status === 401) {
            setMeldung("Deine Anmeldung ist abgelaufen — bitte melde dich neu an, dann geht das Telefon wieder.");
            return false;
          }
          if (!jn?.ok || !jn.token) return false;
          if (geraet.current !== d) return false;
          d.updateToken(jn.token);
          await d.register();
          setErreichbar(true);
          setMeldung((m) => (m && /Zugangsausweis|Verbindung wird erneuert|Verbindung zu Twilio unterbrochen/.test(m) ? null : m));
          void fehlerMelden("ausweis-erneuert", { name: "AusweisErneuert", message: `nach ${grund}` });
          return true;
        } catch (e) {
          void fehlerMelden("ausweis-erneuern", e);
          return false;
        }
      };

      d.on("error", (e: any) => {
        // ── DIESE MELDUNG HAT VORRANG ───────────────────────────────────
        // Der Device-Fehler trägt den TWILIO-CODE — er ist immer genauer als
        // meine Vermutung im catch-Zweig. Gemessen: Hier kam
        // „AccessTokenInvalid (20101)", während die Vermutung nur „fast immer
        // ein API-Key" sagen konnte. Der Code nennt es genau.
        //
        // `codeGesehen` merkt sich das, damit der nachfolgende catch-Zweig
        // die genaue Meldung nicht durch eine allgemeine ersetzt.
        codeGesehen.current = true;
        void fehlerMelden("device-error", e);
        // ══════════════════════════════════════════════════════════════════
        // EIN GERÄTEFEHLER BEENDET KEIN LAUFENDES GESPRÄCH (25.08.2026)
        //
        // Florentine, mitten im Kundengespräch: „Während eines Gesprächs
        // wurde das Telefonat nach einigen Minuten automatisch beendet",
        // danach stand „Der Zugangsausweis wurde abgelehnt" (20101) auf dem
        // Bildschirm.
        //
        // VORHER schaltete JEDER Gerätefehler hart auf die Ergebnis-Ansicht —
        // auch einer, der nur die Signalisierung betrifft (Erreichbarkeits-
        // Anmeldung, ablaufender Ausweis, Netzwerk-Schluckauf). Die
        // Sprachverbindung läuft in solchen Fällen WEITER; beendet hat sie
        // erst unser Ansichtswechsel, weil der Mensch auflegte, als die
        // Oberfläche „vorbei" sagte.
        //
        // NACHHER gilt: Läuft ein Gespräch, bleibt die Gesprächsansicht.
        // Der Fehler erscheint als Zeile IM Gespräch. Beendet wird nur durch
        // Auflegen oder durch das disconnect-Ereignis des Anrufs selbst —
        // das ist die einzige Stelle, die wirklich weiß, dass es vorbei ist.
        // ══════════════════════════════════════════════════════════════════
        // ── NUR DAS AKTUELLE GERÄT DARF SPRECHEN (05.09.2026) ─────────────
        if (geraet.current !== d) return;
        const code = Number(e?.code ?? e?.originalError?.code ?? 0);
        const ausweisFehler = [20101, 20104, 31204, 31205].includes(code);
        const leitungsFehler = [31009, 31005, 53000, 53001, 53405].includes(code);
        const mittenImGespraech = zustandRef.current === "gespraech" || zustandRef.current === "klingelt";
        // Ein Anruf „über mein Handy“ braucht dieses Gerät nicht: Sein Fehler darf ihn nicht beenden (vorher legte der Server das klingelnde Handy auf).
        const ueberHandyLaeuft = zustandRef.current === "waehlt" && eigenerRuf.current?.weg === "handy";
        const beimWaehlen = zustandRef.current === "waehlt" && !ueberHandyLaeuft;
        // E-611: Gemeint ist DIESER Wählversuch. Bis die Heilung aufgibt, kann längst der nächste laufen.
        const laufDamals = rufLauf.current;
        const FEHLER_KURZ = "Das Telefon konnte keine Verbindung aufbauen. Der Grund steht im Telefon.";
        if (ausweisFehler && !mittenImGespraech) {
          // Ein abgelehnter Ausweis zwischen zwei Gesprächen ist kein Grund
          // für eine rote Wand: frischen Ausweis holen, neu anmelden, fertig.
          // Erst wenn das dreimal scheitert, sieht der Mensch die Meldung.
          setMeldung("Verbindung wird erneuert …");
          void ausweisErneuern(`Fehler ${code}`).then((ok) => {
            if (ok || geraet.current !== d) return;
            if (beimWaehlen && rufLauf.current === laufDamals && zustandRef.current === "waehlt") {
              anrufScheitern(telefonFehlerText(e), FEHLER_KURZ, "ergebnis");
            } else setMeldung(telefonFehlerText(e));
          });
          return;
        }
        if (leitungsFehler && !mittenImGespraech) {
          // Die Signalleitung ist weg (iPhone gesperrt, Netzwechsel). Das SDK
          // verbindet selbst neu; die Meldung bleibt leise und verschwindet
          // mit der nächsten Anmeldung.
          setErreichbar(false);
          setMeldung((m) => m ?? "Verbindung zu Twilio unterbrochen — wird neu aufgebaut.");
          return;
        }
        // Ohne laufendes Gespräch ändert ein Gerätefehler die Ansicht nur
        // beim Wählen — dort wartet der Mensch sonst auf einen Ruf, der nie
        // kommt. In Ruhe (bereit/ergebnis) bleibt alles, wie es war.
        if (beimWaehlen) { anrufScheitern(telefonFehlerText(e), FEHLER_KURZ, "ergebnis"); return; }
        if (ueberHandyLaeuft) { setMeldung("Das Telefon am Rechner meldet einen Fehler. Dein Anruf über das Handy läuft weiter."); return; }
        setMeldung(mittenImGespraech
          ? "Verbindungswarnung: " + telefonFehlerText(e) + " — das Gespräch läuft weiter, solange du es hörst."
          : telefonFehlerText(e));
      });
      d.on("registered", () => {
        if (geraet.current !== d) return;
        setErreichbar(true);
        setMeldung((m) => (m && /Verbindung zu Twilio unterbrochen|Verbindung wird erneuert/.test(m) ? null : m));
      });
      d.on("unregistered", () => { if (geraet.current === d) setErreichbar(false); });

      // ── DER AUSWEIS LÄUFT AB, DAS GESPRÄCH NICHT ──────────────────────
      // Der Ausweis gilt eine Stunde. Ohne Erneuerung meldet Twilio kurz vor
      // Ablauf einen Fehler und trennt die Signalisierung — bei langen
      // Gesprächen oder lange offenen Tabs genau der Abbruch, den Florentine
      // erlebt hat. `tokenWillExpire` kommt rechtzeitig vorher; wir holen
      // still einen frischen Ausweis. Scheitert das, telefoniert man weiter,
      // ist danach nur nicht mehr erreichbar — das ist der kleinere Schaden.
      d.on("tokenWillExpire", async () => {
        try {
          const rn = await fetch("/api/fiaon/telefon/ausweis", {
            method: "POST", credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nurVerlaengern: true }),
          });
          const jn = await rn.json().catch(() => null);
          if (jn?.ok && jn.token) { d.updateToken(jn.token); return; }
          // 03.09.2026, 14:03–17:28: Nach dem Sicherheits-Update waren alle
          // Sitzungen neu — die Verlängerung bekam 401, die Ausweise liefen
          // aus, und jeder offene Softphone-Tab meldete stundenlang 20101.
          // Jetzt: einmal nachfassen, dann klar sagen, was zu tun ist.
          if (rn.status === 401) {
            setMeldung("Deine Anmeldung ist abgelaufen — bitte melde dich neu an, dann geht das Telefon wieder.");
            return;
          }
          setTimeout(() => { void ausweisErneuern("Verlängerung fehlgeschlagen"); }, 20_000);
        } catch { setTimeout(() => { void ausweisErneuern("Verlängerung ohne Antwort"); }, 20_000); }
      });
      // iPhone: Nach dem Entsperren ist die Leitung oft tot, das Gerät sagt
      // „unregistered" — dann mit frischem Ausweis wieder anmelden.
      const sichtbarkeit = () => {
        if (document.visibilityState !== "visible" || geraet.current !== d) return;
        if (d.state === "unregistered" && zustandRef.current !== "gespraech") void ausweisErneuern("Rückkehr in den Vordergrund");
      };
      document.addEventListener("visibilitychange", sichtbarkeit);
      d.on("destroyed", () => document.removeEventListener("visibilitychange", sichtbarkeit));

      // ══════════════════════════════════════════════════════════════════
      // register() — JETZT RICHTIG
      //
      // ── DIE GESCHICHTE DIESER ZEILE ───────────────────────────────────
      // Heute Morgen hatte ich hier `await d.register()` eingebaut, in der
      // Annahme, es mache den Aufbau verlässlicher. Es machte ihn kaputt:
      // `register()` meldet das Gerät für EINGEHENDE Anrufe an, und der
      // Ausweis trug damals `incomingAllow: false`. Eine Anmeldung für
      // Eingang auf einem Ausweis ohne Eingangsrecht scheitert — mit einem
      // LEEREN Fehler, der geworfene Wert war buchstäblich `undefined`.
      //
      // Jetzt trägt der Ausweis `incomingAllow: true`, weil der Vorgesetzte
      // eingehende Anrufe braucht. Damit ist register() nicht nur erlaubt,
      // sondern NÖTIG: Ohne Anmeldung weiß Twilio nicht, dass dieser Browser
      // erreichbar ist, und das TwiML findet den Client „agent-<id>" nicht.
      //
      // ── ES SCHEITERT LEISE, WENN ES SCHEITERT ─────────────────────────
      // Ein ausgehender Anruf braucht register() NICHT. Wenn die Anmeldung
      // also fehlschlägt, darf sie das Telefonieren nicht verhindern — dann
      // ist man eben nur nicht erreichbar. Deshalb `.catch()` mit Vermerk
      // statt eines Abbruchs.
      // ══════════════════════════════════════════════════════════════════
      void d.register().then(() => {
        setErreichbar(true);
      }).catch((e: any) => {
        setErreichbar(false);
        // Kein setMeldung: Der Mensch wollte anrufen, nicht erreichbar sein.
        // Eine Fehlermeldung über die Erreichbarkeit würde hier nur den
        // Wählvorgang überdecken.
        console.warn("[TELEFON] Anmeldung für eingehende Anrufe fehlgeschlagen:", e);
        void fehlerMelden("register", e);
      });

      // ── EIN EINGEHENDER ANRUF ─────────────────────────────────────────
      // Er wird NICHT automatisch angenommen. Der Mensch sieht, wer anruft
      // und warum, und entscheidet. Ein Telefon, das von selbst abhebt, ist
      // ein Lautsprecher im Büro.
      d.on("incoming", (ruf: any) => {
        // E-585: Die Hotline zeigt dem Handy die FIAON-Nummer als Absender — die
        // echte Nummer des Anrufers reist deshalb als Parameter „anrufer" mit.
        const von = String((ruf?.customParameters as Map<string, string> | undefined)?.get?.("anrufer")
          || ruf?.parameters?.From || "");
        // ── E-408 (Scheibe 2): ÜBERGABE VON ARAS ────────────────────────
        // `From` ist hier Aras' Nummer, nicht der Kunde. Wer dran ist, steht in
        // den <Parameter> der Übergabe (personId, anruf, grund) — die Karte zeigt
        // die Person und die letzten Sätze, nach dem Annehmen öffnet sich die Akte.
        const cp = ruf?.customParameters as Map<string, string> | undefined;
        const vonAras = cp?.get?.("von") === "aras";
        const arasGrund = String(cp?.get?.("grund") ?? "");
        const anrufKennung = Number(cp?.get?.("anruf") || 0) || null;
        // E-585 Nachtrag 9 (Teil 2): ein weitergeleiteter Anruf — wer gibt ihn mir?
        const weiterArt = String(cp?.get?.("weiter") ?? "");
        const weiterText = weiterArt === "zurueck"
          ? `Zurück zu dir — ${String(cp?.get?.("von_name") ?? "Kollege")}`
          : weiterArt ? `Weitergeleitet von ${String(cp?.get?.("von_name") ?? "Kollege")}` : null;
        setEingehend({ ruf, von, anruf: anrufKennung, kunde: null, grund: weiterText ? weiterText : vonAras ? `Übergabe von Aras${arasGrund && arasGrund !== "wunsch" ? ` (${ARAS_GRUND[arasGrund] ?? arasGrund})` : " — der Kunde möchte mit dir sprechen"}` : null, fuerMich: vonAras ? true : null, aras: vonAras });
        if (vonAras) {
          void fetch(`/api/fiaon/agent/aras/uebergabe/${encodeURIComponent(String(cp?.get?.("anruf") ?? ""))}`, { credentials: "include" })
            .then((r) => r.json())
            .then((j) => {
              if (!j?.ok) return;
              const zuletzt = Array.isArray(j.zeilen) && j.zeilen.length
                ? ` — zuletzt: ${j.zeilen.map((z: { wer: string; text: string }) => `${z.wer === "kunde" ? "Kunde" : "Aras"}: ${z.text}`).join(" / ")}` : "";
              setEingehend((v) => v && v.ruf === ruf ? {
                ...v, von: j.nummer ? String(j.nummer) : v.von, grund: `${v.grund ?? "Übergabe von Aras"}${zuletzt}`.slice(0, 400),
                kunde: j.personId ? { id: Number(j.personId), name: String(j.name ?? "Kunde"), paket: null, tageOffen: null, offenCents: 0 } : v.kunde,
              } : v);
            })
            .catch(() => null);
        }
        // Wer ist das? Die Antwort kommt in Millisekunden und steht dann im
        // Klingelfenster — der Mensch weiß beim Abnehmen schon, worum es geht.
        if (!vonAras) void fetch(`/api/fiaon/telefon/eingehend/wer-ist-zustaendig?von=${encodeURIComponent(von)}`,
          { credentials: "include" })
          .then((r) => r.json())
          .then((j) => {
            // Derselbe Grund wie bei der Attrappe weiter oben: Ein stummes
            // `return` liess das Klingelfenster bei „Unbekannte Nummer" stehen.
            if (!j?.ok) {
              setEingehend((v) => v && v.von === von
                ? { ...v, grund: j?.error || "Wir konnten nicht nachsehen, wer anruft." } : v);
              return;
            }
            // E-585: Die Hotline gibt die gewählte Sprache mit (Taste 2 = English).
            const englisch = (ruf?.customParameters as Map<string, string> | undefined)?.get?.("sprache") === "en";
            setEingehend((v) => v && v.von === von
              ? { ...v, kunde: j.kunde, grund: `${weiterText ? `${weiterText}${j.grund ? " · " : ""}` : ""}${j.grund ?? ""}${englisch ? " · Anrufer spricht Englisch" : ""}`, fuerMich: weiterText ? true : j.fuerMich } : v);
          })
          .catch((e) => {
            console.error("[TELEFON] Anrufer nicht aufgeloest:", e);
            setEingehend((v) => v && v.von === von
              ? { ...v, grund: "Keine Verbindung — wer anruft, ist gerade nicht feststellbar." } : v);
          });
        // Legt der Anrufer auf, bevor jemand abnimmt, verschwindet das
        // Fenster von selbst. Ein Klingelfenster, das stehen bleibt, ist ein
        // Fehlalarm, den man wegklicken muss.
        ruf.on("cancel", () => setEingehend(null));
        ruf.on("reject", () => setEingehend(null));
        // Auch der eingehende Ruf meldet Abrisse und Fehler (E-169).
        ruf.on("error", (e: any) => { void fehlerMelden("ruf-error", e); });
        ruf.on("reconnecting", () => setMeldung("Die Verbindung wackelt — sie wird gerade wiederhergestellt. Bleib dran."));
        ruf.on("reconnected", () => setMeldung((m) => (m && /wackelt/.test(m) ? null : m)));
        // ── NACH DEM AUFLEGEN KOMMT DER ERGEBNIS-SCHRITT (21.08.2026) ────
        // Beim AUSGEHENDEN Anruf tut „disconnect" genau das (Zeile weiter
        // unten). Beim eingehenden wurde nur das Klingelfenster geschlossen —
        // wer angerufen wurde, blieb im Zustand „gespraech" stehen und musste
        // von Hand auf „auflegen" drücken, um überhaupt zu den Ergebnissen zu
        // kommen. `laden()` holt dabei die offenen Anrufe nach; daraus
        // bestimmt `dokumentieren` die Anruf-Kennung, die es beim eingehenden
        // Anruf sonst nicht gibt.
        ruf.on("disconnect", () => {
          // E-585 Nachtrag 9: Der angenommene Ruf war nie im Verbindungs-Ref — Auflegen, Stumm und Tastatur
          // gingen bei eingehenden Gesprächen ins Leere. Jetzt hängt er dort (siehe „Annehmen“) und geht hier wieder raus.
          // E-611: Nur der Ruf, der gerade die Leitung IST, darf sie beenden. Kam sein Ende verspätet (man hat selbst aufgelegt
          // und schon den nächsten gewählt), schaltete es sonst den neuen Anruf auf „vorbei“.
          const warDran = verbindung.current === ruf;
          if (warDran) verbindung.current = null;
          setEingehend(null);
          if (warDran) setZustand((z) => (z === "gespraech" || z === "klingelt" ? "ergebnis" : z));
          void laden();
        });
      });
      return d;
  };

  const nummerJetzt = nummer;
  const kundeJetzt = kunde;
  const callIdJetzt = callId;
  /** Der Server hat das Wählen abgelehnt — für beide Wege dieselbe Antwort. */
  const ausweisAbgelehnt = (j: any, sonst: string) => {
    // Der Server sperrt das Wählen, bis die Richtlinie angenommen ist
    // (HTTP 412). Statt einer Fehlermeldung öffnet sich dann die Tafel —
    // der Mensch soll lesen, nicht rätseln.
    if (j?.richtlinieOffen) {
      setRichtlinie((v: any) => ({ ...(v ?? {}), offen: true, neufassung: !!j.neufassung }));
      setTafelOffen(true);
      anrufScheitern(null, "Bitte nimm zuerst die Telefon-Richtlinie an. Sie ist im Telefon schon offen.");
      setOffen(true);
      return;
    }
    anrufScheitern(j?.error || sonst, j?.error || sonst);
  };

  /**
   * E-611: Sofort wählen, ohne zweiten Klick. Es gelten dieselben Sperren wie am grünen Knopf — nur dass hier niemand den
   * grauen Knopf sieht: Deshalb wird jeder Grund gesagt, im Telefon und an die Seite, die gewählt hat.
   */
  const sofortWaehlen = (ziel: WaehlZiel) => {
    const grund = !stand.bereit ? (stand.hinweis || "Das Telefon ist noch nicht freigeschaltet.")
      : stand.testkonto ? "Testkonten können nicht telefonieren."
      : ziel.nummer.replace(/\D/g, "").length < 4 || /[a-zA-ZäöüÄÖÜß]/.test(ziel.nummer) ? "Diese Nummer lässt sich nicht wählen."
      : stummVerdacht ? "Dein Mikrofon liefert kein Signal — du würdest nicht gehört. Prüf es im Telefon und ruf dann noch einmal an."
      : null;
    if (!grund) { void waehlen(ziel); return; }
    setMeldung(grund);
    setOffen(true);
    ereignisSenden("fiaon-anruf-abgelehnt",
      { grund, firmaId: ziel.firmaId ?? null, angebotId: ziel.angebotId ?? null, quelle: ziel.quelle ?? null });
  };

  /**
   * E-611: Über welches Mikrofon läuft dieser Ruf?
   *
   * Die gemerkte Wahl wurde bisher erst geladen, wenn das Telefon OFFEN ist — man öffnete es ja immer vor dem Wählen. Beim
   * Sofort-Wählen fällt das weg: Der erste Anruf wäre über das Standardgerät gelaufen statt über das gewählte Headset.
   * Ist die Liste schon da, gilt die Wahl im Telefon. Ein abgezogenes Gerät wird nie übernommen (es würde jeden Anruf sperren).
   */
  const mikrofonFuerRuf = async (): Promise<string | null> => {
    if (geraetId || geraete.length > 0) return geraetId;
    const gemerkt = gewaehltesGeraet(stand?.agentId);
    if (!gemerkt) return null;
    return (await eingabegeraeteHolen()).some((g) => g.deviceId === gemerkt) ? gemerkt : null;
  };

  /**
   * Wählen. `ziel` (E-585 Nachtrag 3): Rückruf aus der Anrufliste — Nummer und
   * Kunde kommen dann aus der Zeile, nicht aus dem (noch nicht neu gezeichneten)
   * Zustand. E-611: genauso das Sofort-Wählen der Anrufseite, samt Firma und Angebot.
   */
  const waehlen = async (ziel?: WaehlZiel) => {
    const nummer = ziel ? ziel.nummer : nummerJetzt;
    const kunde = ziel
      ? (ziel.personId ? { personId: ziel.personId, name: String(ziel.name || ziel.nummer), rateId: ziel.rateId ?? null } : null)
      : kundeJetzt;
    const kontext = ziel ? rufZielAus(ziel) : zielJetzt;
    if (ziel) { setNummer(ziel.nummer); setKunde(kunde); }
    const { ruf, veraltet } = wahlBeginnen("browser", nummer, kunde, kontext);

    // ══════════════════════════════════════════════════════════════════════
    // SCHRITT 1: DAS MIKROFON — VOR ALLEM ANDEREN
    //
    // ── DER FEHLER, DEN DAS BEHEBT ────────────────────────────────────────
    // Im Panel stand „Das Telefon konnte nicht starten, und der Fehler nennt
    // keinen Grund". Das ist mein eigener Rückfalltext für ein Fehlerobjekt,
    // in dem nichts Brauchbares steht.
    //
    // Ursache: Es gab KEINEN EINZIGEN getUserMedia-Aufruf im ganzen Panel.
    // Das Mikrofonrecht wurde nie angefragt. Twilios `connect()` fragt es
    // intern nach — und wenn der Nutzer es nie erteilt hat, wirft das SDK
    // einen Fehler, der je nach Browser und Fassung LEER sein kann. Genau
    // dieser leere Fehler landete in meinem Rückfalltext.
    //
    // Jetzt wird zuerst gefragt, und zwar mit eigener Meldung. Ein
    // Mikrofonrecht, das der Browser verweigert, ist kein Telefonfehler —
    // es ist eine Einstellung, die der Mensch selbst ändern kann.
    //
    // ── UND SEIT E-611 WIRKLICH ZUERST ────────────────────────────────────
    // Der Schritt stand NACH dem Ausweis. Der Ausweis legt aber die Anruf-Zeile
    // an: Ein gesperrtes Mikrofon hinterließ jedes Mal einen Anruf, den es nie
    // gab und der für immer auf „gewählt“ stand.
    // ══════════════════════════════════════════════════════════════════════
    let mikId: string | null = null;
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        const satz = "Dieser Browser kann kein Mikrofon freigeben. Auf dem iPhone braucht es Safari, "
          + "auf dem Rechner Chrome, Edge oder Safari — und in jedem Fall eine "
          + "https-Verbindung.";
        anrufScheitern(satz, satz);
        return;
      }
      mikId = await mikrofonFuerRuf();
      if (veraltet()) return;
      // Mit dem GEWÄHLTEN Gerät, nicht mit dem Standard (31.08.2026). Hier
      // stand `{ audio: true }` — der Browser nahm sein Standardmikrofon, und
      // das war im Video das stumme.
      const strom = await navigator.mediaDevices.getUserMedia(tonAuflagen(mikId));
      // Sofort wieder freigeben: Twilio holt sich seinen eigenen Strom. Wer
      // den hier offen lässt, hat in manchen Browsern zwei belegte Mikrofone
      // und eine leuchtende Anzeige, die nach dem Auflegen bleibt.
      for (const spur of strom.getTracks()) spur.stop();
      setMikrofon("erlaubt");
    } catch (err) {
      setMikrofon("verweigert");
      void fehlerMelden("mikrofon-vor-wahl", err);
      if (veraltet()) return;
      anrufScheitern(mikrofonGrund(err), mikrofonGrund(err));
      return;
    }
    if (veraltet()) return;

    // ══════════════════════════════════════════════════════════════════════
    // DER AUSWEIS — erst hier entsteht der Anruf beim Server
    // ══════════════════════════════════════════════════════════════════════
    // `personId` ist nur noch ein VORSCHLAG aus der offenen Karte. Der Server
    // entscheidet anhand der gewählten Nummer und schickt in `anruftPerson`
    // zurück, wem der Anruf wirklich gehört. `firmaId` (E-611) ist mehr als ein
    // Vorschlag: Der Server prüft, dass die Nummer zu genau dieser Karte gehört.
    const r = await fetch("/api/fiaon/telefon/ausweis", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      // E-585 Nachtrag 9: die gewählte Absendernummer (Server prüft gegen die eigenen Hotlines).
      body: JSON.stringify({
        nummer, personId: kunde?.personId ?? null, absender: absenderFuer(nummer),
        firmaId: ruf.firmaId, angebotId: ruf.angebotId, quelle: ruf.quelle,
      }),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    // E-611: Inzwischen aufgelegt? Dann wird nicht gewählt — und die eben angelegte Zeile ist kein Anruf.
    if (veraltet()) { if (j?.ok) anrufVerwerfen(kennung(j.callId)); return; }
    if (!j?.ok) { ausweisAbgelehnt(j, "Der Anruf konnte nicht aufgebaut werden."); return; }
    codeGesehen.current = false;
    zuordnungUebernehmen(j, ruf, kontext);

    // ── Das Browser-SDK ──────────────────────────────────────────────────
    // NACHGELADEN, nicht importiert: Das Paket bringt rund 300 KB mit. Wer
    // nie telefoniert — und ohne Zugangsdaten telefoniert niemand — soll es
    // auch nicht herunterladen müssen.
    // ══════════════════════════════════════════════════════════════════════
    // SCHRITT 2: DAS SDK
    // ══════════════════════════════════════════════════════════════════════
    let Device: any;
    try {
      ({ Device } = await import("@twilio/voice-sdk"));
    } catch (err) {
      // Ein fehlgeschlagenes Nachladen ist KEIN Telefonfehler: Es ist eine
      // Netzsache oder eine veraltete Fassung im Browser-Zwischenspeicher.
      void fehlerMelden("sdk-laden", err);
      if (veraltet()) return;
      anrufScheitern(
        "Das Telefon-Modul konnte nicht geladen werden. Lade die Seite einmal hart neu "
        + "(Strg+Umschalt+R bzw. Cmd+Umschalt+R). Bleibt es dabei, ist die Verbindung gestört.",
        "Das Telefon-Modul konnte nicht geladen werden. Lade die Seite einmal neu.",
      );
      return;
    }
    if (veraltet()) return;

    try {
      // ── E-585: DAS VORHANDENE GERÄT NEHMEN ───────────────────────────
      // Es ist seit dem Laden des Telefons angemeldet. Nur wenn es (noch)
      // fehlt oder zerstört ist, entsteht es hier — mit dem frischen Ausweis.
      let d = geraet.current;
      if (!d || d.state === "destroyed") {
        d = geraetErstellen(j.token, Device);
      } else {
        try { d.updateToken(j.token); } catch { /* der alte Ausweis gilt noch */ }
      }
      // ══════════════════════════════════════════════════════════════════════
      // DEM SDK SAGEN, WELCHES MIKROFON ES NEHMEN SOLL (31.08.2026)
      //
      // ── DER HAUPTVERDÄCHTIGE, BESTÄTIGT ─────────────────────────────────
      // Diese vier Zeilen fehlten. Das Twilio-SDK holt sich seinen eigenen
      // Audiostrom und nimmt dafür das Gerät, das der Browser als STANDARD
      // führt — der `getUserMedia`-Aufruf oben hat darauf keinen Einfluss, er
      // wird ja sofort wieder freigegeben.
      //
      // Damit war jede Gerätewahl in der Anwendung wirkungslos: Der Balken
      // konnte am richtigen Mikrofon messen und der Anruf trotzdem über das
      // stumme laufen. Genau die Lage aus dem Video — „sehr leise" am Balken
      // und beim Kunden niemand zu hören.
      //
      // `d.audio.setInputDevice` ist der einzige Weg, dem SDK ein Gerät
      // vorzugeben. Ein Fehlschlag ist kein Abbruch: Dann telefoniert der Agent
      // über den Standard — schlechter als gewollt, aber besser als kein Anruf.
      // Er wird PROTOKOLLIERT, damit der Fall nicht unsichtbar bleibt.
      if (mikId && d.audio?.setInputDevice) {
        try {
          await d.audio.setInputDevice(mikId);
        } catch (e) {
          void fehlerMelden("mikrofon-an-sdk", e);
          setMeldung(
            "Das gewählte Mikrofon konnte nicht an die Telefonie übergeben werden — "
            + "der Anruf läuft über das Standardgerät. Wenn dich der Kunde nicht hört, "
            + "leg auf und mach die Sprechprobe.",
          );
        }
      }
      // E-611: DIE LETZTE SCHWELLE. Ab der nächsten Zeile klingelt es bei einem Menschen.
      if (veraltet()) return;

      // ── „To" IST BEI TWILIO RESERVIERT ────────────────────────────────
      // Das Browser-SDK setzt `To` selbst — auf die Client-Identität, nicht
      // auf die gewählte Nummer. Ein eigener Parameter mit diesem Namen wird
      // dabei überschrieben. Im Twilio-Log stand deshalb bei jedem
      // Browser-Anruf eine LEERE To-Spalte, und die TwiML-Antwort konnte
      // keine Nummer wählen — obwohl die Selbstdiagnose alles grün meldete.
      //
      // `An` ist nicht reserviert und kommt unverändert an. `Ziel` geht als
      // zweiter Name mit: kostet nichts und überlebt eine Umbenennung.
      // `Anruf` ist die Kennung der Zeile, die /telefon/waehlen soeben angelegt
      // hat. Mit ihr bindet der Server die Twilio-SID an GENAU diesen Anruf —
      // vorher riet er „die jüngste gewählte Zeile ohne SID", und bei zwei
      // Agenten, die binnen Sekunden wählten, bekam jeder die Aufnahme des
      // anderen (Twilio-Abgleich 22.08.2026: 194 von 1.613 Anrufen, 132 Aufnahmen).
      const c = await d.connect({ params: { An: j.nummer, Ziel: j.nummer, Anruf: String(j.callId) } });
      // E-611: `connect` wartet selbst auf die Signalleitung. Wer in diesem Moment aufgelegt hat, konnte nichts trennen — es gab
      // ja noch keine Verbindung. Der Zuhörer für „error“ muss dran sein: ohne ihn wirft das SDK beim Trennen.
      if (veraltet()) {
        c.on("error", () => {});
        try { c.disconnect(); } catch { /* schon zu */ }
        return;
      }
      verbindung.current = c;
      // Mit dem eigenen Ruf verwirft das SDK jeden noch klingelnden eingehenden — ohne Ereignis. Das Fenster bliebe sonst stehen,
      // und „Annehmen“ nähme einen Ruf an, den es nicht mehr gibt (und ließe den eigenen unsichtbar weiterlaufen).
      setEingehend(null);
      // ══════════════════════════════════════════════════════════════════
      // E-585: JEDES GESPRÄCH WIRD GEMESSEN
      // Twilios eigene Auswertung (Voice Insights) ist im Konto aus. Das SDK
      // liefert jede Sekunde eine Stichprobe (Sprachnote MOS, Laufzeit,
      // Schwankung, Paketverlust in %) — der Schnitt landet beim Auflegen an
      // der Anruf-Zeile, dazu die Zeit vom Klick bis „es klingelt".
      // ══════════════════════════════════════════════════════════════════
      {
        const proben: { mos: number | null; rtt: number | null; jitter: number | null; verlust: number | null }[] = [];
        const warnungen: string[] = [];
        let aufbauMs: number | null = null;
        let gesendet = false;
        const zahl = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
        c.on("sample", (p: any) => {
          if (proben.length < 7200) proben.push({ mos: zahl(p?.mos), rtt: zahl(p?.rtt), jitter: zahl(p?.jitter), verlust: zahl(p?.packetsLostFraction) });
        });
        c.on("ringing", () => { if (aufbauMs == null && waehlStart.current) aufbauMs = Math.round(performance.now() - waehlStart.current); });
        c.on("accept", () => { if (aufbauMs == null && waehlStart.current) aufbauMs = Math.round(performance.now() - waehlStart.current); });
        c.on("warning", (name: string) => { if (warnungen.length < 20 && !warnungen.includes(String(name))) warnungen.push(String(name)); });
        const messwerteSenden = () => {
          if (gesendet) return;
          gesendet = true;
          const werte = (k: "mos" | "rtt" | "jitter" | "verlust") => proben.map((p) => p[k]).filter((v): v is number => v != null);
          const schnitt = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
          const mos = werte("mos");
          void fetch(`/api/fiaon/telefon/${j.callId}/qualitaet`, {
            method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mosSchnitt: schnitt(mos), mosMin: mos.length ? Math.min(...mos) : null,
              rttMs: schnitt(werte("rtt")), jitterMs: schnitt(werte("jitter")), verlustProzent: schnitt(werte("verlust")),
              proben: proben.length, warnungen, aufbauMs, edge: d.edge ?? null, codec: (c as any).codec ?? null,
            }),
          }).catch(() => { /* Messwerte dürfen nie ein Gespräch stören */ });
        };
        c.on("disconnect", messwerteSenden);
        c.on("cancel", messwerteSenden);
        c.on("reject", messwerteSenden);
      }
      // „accept" ist der Moment, in dem der Gegenüber abnimmt — erst dann
      // läuft die Uhr. Sonst zählt sie das Klingeln mit, und die Dauer im
      // Protokoll passt nicht zur Twilio-Abrechnung.
      // ── „ringing": ES KLINGELT BEIM KUNDEN ────────────────────────────
      // Nur wegen `answerOnBridge="true"` im TwiML bekommt der Browser dieses
      // Ereignis überhaupt. Bis zum 31.08.2026 wurde es nicht ausgewertet — der
      // Zustand sprang direkt auf „im Gespräch".
      c.on("ringing", () => {
        if (veraltet()) return;
        // Nicht zurückschalten, wenn schon abgehoben wurde: Die Reihenfolge der
        // SDK-Ereignisse ist nicht garantiert, und ein „klingelt" NACH einem
        // „accept" würde die Uhr wieder anhalten.
        setZustand((z) => (z === "gespraech" ? z : "klingelt"));
      });
      c.on("accept", () => { if (veraltet()) return; setSekunden(0); warVerbunden.current = true; ruf.seit = Date.now(); setZustand("gespraech"); });
      // ── DAS ENDE GEHÖRT ZU GENAU DIESEM ANRUF (E-611) ─────────────────────
      // Das SDK meldet das Ende auch dann, wenn man selbst aufgelegt hat — und manchmal erst, wenn schon der nächste gewählt
      // ist. Ohne die Laufnummer schaltete so ein Nachzügler den NEUEN Anruf auf „vorbei“, während er weiterklingelte.
      const vorbei = (satz: string | null = null) => {
        void laden();
        if (veraltet()) return;
        rufLauf.current += 1;
        if (verbindung.current === c) verbindung.current = null;
        if (satz) { ruf.hinweis = true; setMeldung(satz); }
        setZustand("ergebnis");
      };
      c.on("disconnect", () => vorbei());
      c.on("cancel", () => vorbei());
      c.on("reject", () => vorbei("Der Ruf wurde abgelehnt."));

      // ══════════════════════════════════════════════════════════════════════
      // ICE- UND VERBINDUNGSSTATUS AM ANRUF PROTOKOLLIEREN (30.08.2026)
      //
      // ── WARUM ─────────────────────────────────────────────────────────────
      // „Der Kunde nimmt ab, aber es spricht niemand." Der Mikrofonpegel deckt
      // die eine Hälfte ab (unser Eingang). Die andere Hälfte ist der WEG: Bei
      // Einweg-Audio ist typischerweise der Medienpfad in eine Richtung nicht
      // aufgebaut — ein NAT/Firewall-Problem, das sich im ICE-Zustand zeigt und
      // NUR dort.
      //
      // Diese Zustände sind flüchtig: Sie stehen für Sekunden in der
      // Verbindung und sind nach dem Auflegen weg. Wer hinterher fragt „warum
      // hat der Kunde nichts gehört?", hat keine Daten. Deshalb werden sie
      // festgehalten — an den Anruf, nicht in die Browserkonsole.
      //
      // ── WAS DAS NICHT IST ─────────────────────────────────────────────────
      // Keine Diagnose. Das Panel entscheidet nicht, WORAN es lag — es hält
      // fest, was war. Die Deutung braucht Twilios Sicht dazu (Region, Codec),
      // und die steht im Report als Betreiber-TODO.
      const zustandMelden = (art: string, wert: string) => {
        void fetch(`/api/fiaon/telefon/${j.callId}/verbindung`, {
          method: "POST", credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ art, wert, pegel }),
        }).catch(() => { /* Diagnose darf ein Gespräch nie stören */ });
      };
      try {
        const pc = (c as any).getRTCPeerConnection?.() as RTCPeerConnection | undefined;
        if (pc) {
          pc.addEventListener("iceconnectionstatechange", () => {
            // Nur die aussagekräftigen Zustände: „checking" und „completed"
            // kommen bei jedem gesunden Anruf und wären Rauschen.
            const s = pc.iceConnectionState;
            if (s === "failed" || s === "disconnected" || s === "connected") {
              zustandMelden("ice", s);
            }
          });
          pc.addEventListener("connectionstatechange", () => {
            const s = pc.connectionState;
            if (s === "failed" || s === "disconnected") zustandMelden("verbindung", s);
          });
        }
      } catch { /* Ohne Zugriff auf die Verbindung gibt es keine Diagnose — kein Fehler. */ }
      // Twilios eigene Warnungen (Paketverlust, kein Audio) — genau die
      // Ereignisse, die bei Einweg-Audio feuern.
      c.on("warning", (name: string) => zustandMelden("warnung", String(name)));
      c.on("warning-cleared", (name: string) => zustandMelden("warnung_weg", String(name)));
      // ── NEUVERBINDUNG UND FEHLER AM ANRUF (09.09.2026, E-169) ────────────
      // Das SDK baut die Medienverbindung bei einem Abriss selbst neu auf
      // (ICE-Restart) und meldet das als „reconnecting“/„reconnected“. Bis
      // heute stand dazu nichts im Protokoll und nichts auf dem Bildschirm —
      // ein Abbruch ließ sich hinterher nicht von einem Auflegen unterscheiden.
      c.on("reconnecting", (e: any) => {
        zustandMelden("neuverbindung", String(e?.code ?? "medien"));
        setMeldung("Die Verbindung wackelt — sie wird gerade wiederhergestellt. Bleib dran.");
      });
      c.on("reconnected", () => {
        zustandMelden("neuverbindung", "wieder da");
        setMeldung((m) => (m && /wackelt/.test(m) ? null : m));
      });
      c.on("error", (e: any) => {
        void fehlerMelden("call-error", e);
        zustandMelden("fehler", String(e?.code ?? "?"));
      });

      // ── HIER STAND `setZustand("gespraech")` ──────────────────────────────
      // Unbedingt, gleich nach dem Registrieren der Handler. Das war der Fehler
      // aus der Videoauswertung: „IM GESPRÄCH · 00:00" mit laufender Uhr,
      // während beim Kunden noch nichts klingelte. Der „accept"-Handler oben war
      // richtig — diese Zeile hat ihn nur überholt.
      //
      // Es wird hier NICHTS gesetzt. Der Zustand bleibt „waehlt", bis das SDK
      // „ringing" oder „accept" meldet. Wer den Zustand vorwegnimmt, behauptet
      // etwas über die Gegenseite, das er nicht wissen kann.
    } catch (err) {
      // NICHT `err.message`: Twilio-Fehler SIND Error-Instanzen, tragen ihre
      // Aussage aber in code/description/explanation. In Produktion stand
      // deshalb „Das Telefon konnte nicht starten: undefined".
      void fehlerMelden("connect", err);
      // Schon aufgelegt — oder das Gerät hat den genaueren Fehler bereits gemeldet (dann ist dieser Lauf zu Ende).
      if (veraltet()) return;
      const kurz = "Das Telefon konnte keine Verbindung aufbauen. Der Grund steht im Telefon.";
      if (codeGesehen.current) { anrufScheitern(null, kurz, "ergebnis"); return; }
      const f = telefonFehler(err);
      // ── EIN LEERER WURF IST EINE EIGENE AUSSAGE ───────────────────────
      // Gemessen: Der geworfene Wert war `undefined` — kein Objekt, keine
      // Nachricht, nichts. Das passiert beim Twilio-SDK, wenn die Verbindung
      // abbricht, bevor sie zustande kam: kein Netz zu Twilio, ein Ausweis,
      // den der Dienst ablehnt, oder eine Firewall, die WebRTC blockt.
      //
      // Vorher endete der Weg bei „der Fehler nennt keinen Grund". Das war
      // ehrlich und nutzlos. Jetzt stehen die drei Ursachen da, die es sein
      // können — und die Reihenfolge ist nach Häufigkeit sortiert.
      anrufScheitern(err === undefined || err === null
        ? "Das Telefon hat die Verbindung zu Twilio nicht aufbauen können und keinen Grund "
          + "genannt. Die drei häufigsten Ursachen, in dieser Reihenfolge:\n\n"
          + "1. Eine Firewall blockt WebRTC (UDP 10000–20000). Probiere ein anderes Netz — "
          + "am Handy einmal über Mobilfunk statt WLAN.\n"
          + "2. Der Zugangsausweis wurde abgelehnt. Der Vorgesetzte prüft das unter "
          + "Einstellungen → Telefon.\n"
          + "3. Eine alte Fassung im Browser. Lade die Seite hart neu "
          + "(Strg+Umschalt+R bzw. Cmd+Umschalt+R)."
        : f.code === null && !/Twilio-Fehler/.test(f.titel)
          ? `${telefonFehlerText(err)}\n\nRohfassung: ${f.roh.slice(0, 300)}`
          : telefonFehlerText(err), kurz, "ergebnis");
    }
  };

  const auflegen = () => {
    // E-611: Zuerst die Laufnummer — ab hier darf kein wartender Schritt mehr wählen.
    const ruf = eigenerRuf.current;
    rufLauf.current += 1;
    // Erst wirklich auflegen, dann die Oberfläche umschalten. Umgekehrt sähe
    // es beendet aus, während das Gespräch weiterläuft — und weiter kostet.
    // E-585: Läuft das Gespräch über das Handy, legt der Server bei Twilio auf.
    if (bruecke && callId) {
      void fetch(`/api/fiaon/telefon/${callId}/auflegen`, { method: "POST", credentials: "include" }).catch(() => null);
      brueckeBeenden();
      setZustand("ergebnis");
      void laden();
      return;
    }
    // Aufgelegt, bevor es eine Leitung gab: Beim Server steht der Anruf dann schon als „gewählt“ — er soll erfahren, dass nichts kam.
    if (!verbindung.current) anrufVerwerfen(ruf?.callId ?? null);
    try { verbindung.current?.disconnect?.(); } catch { /* schon getrennt */ }
    // E-585: Das GERÄT bleibt — nur das Gespräch endet. Vorher wurde hier auch
    // das Gerät zerstört: Danach war niemand mehr für eingehende Anrufe
    // erreichbar, und der nächste Anruf baute alles neu auf.
    verbindung.current = null;
    setZustand("ergebnis");
    void laden();
  };

  // ══════════════════════════════════════════════════════════════════════════
  // E-585: „ÜBER MEIN HANDY ANRUFEN" (Handy-Brücke)
  //
  // Dieselben Wände wie der grüne Knopf (Richtlinie, Nummer, Zugriff) — der
  // Server ruft danach ZUERST das Handy des Mitarbeiters an. Er nimmt ab,
  // drückt die 1, und Twilio wählt den Kunden mit der FIAON-Nummer. Ton wie
  // ein normales Handygespräch, auch bei schwachem WLAN; Mikrofon und
  // Sprechprobe spielen dabei keine Rolle. Der Stand kommt alle 2 s vom Server.
  // ══════════════════════════════════════════════════════════════════════════
  /** Ein eigener Wählversuch, der einem angenommenen Anruf Platz macht. Ein Gespräch auf dem Handy bleibt stehen — dort hat man es in der Hand. */
  const eigenenRufAbloesen = () => {
    const ruf = eigenerRuf.current;
    if (!ruf) return;
    eigenerRuf.current = null;
    rufLauf.current += 1;
    if (ruf.weg === "handy") brueckeBeenden();
    else {
      if (!verbindung.current) anrufVerwerfen(ruf.callId);
      try { verbindung.current?.disconnect?.(); } catch { /* schon getrennt */ }
      verbindung.current = null;
    }
    endeMelden(ruf, !ohneAufnahme);
  };
  const ueberHandy = async () => {
    const kontext = zielJetzt;
    const { ruf, veraltet } = wahlBeginnen("handy", nummer, kunde, kontext);
    const r = await fetch("/api/fiaon/telefon/ausweis", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nummer, personId: kunde?.personId ?? null, weg: "handy", absender: absenderFuer(nummer),
        firmaId: ruf.firmaId, angebotId: ruf.angebotId, quelle: ruf.quelle,
      }),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    // E-611: Hier ist der Geister-Anruf besonders lästig — mit der Antwort klingelt das Handy schon. Also beim Server auflegen.
    if (veraltet()) { if (j?.ok) anrufVerwerfen(kennung(j.callId)); return; }
    if (!j?.ok) { ausweisAbgelehnt(j, "Der Anruf über dein Handy konnte nicht starten."); return; }
    zuordnungUebernehmen(j, ruf, kontext);
    setBruecke({ phase: "klingelt", handyEnde: String(j.handyEnde || "") });
    const id = Number(j.callId);
    let imGespraech = false;
    const fragen = async () => {
      const rr = await fetch(`/api/fiaon/telefon/${id}/lage`, { credentials: "include" }).catch(() => null);
      const l = await rr?.json().catch(() => null);
      // Aufgelegt, während die Antwort unterwegs war: Sie gehört zu einem Anruf, den es hier nicht mehr gibt.
      if (veraltet()) return;
      if (!l?.ok || l.status === "gewaehlt") return;
      if (l.status === "laeuft") {
        setBruecke((b) => (b ? { ...b, phase: "verbunden" } : b));
        // Mailbox-Erkennung meldet, wer abgenommen hat — erst dann läuft die Uhr.
        if (l.angenommen && !imGespraech) { imGespraech = true; warVerbunden.current = true; ruf.seit = Date.now(); setSekunden(0); setZustand("gespraech"); }
        else if (!imGespraech) setZustand("klingelt");
        return;
      }
      rufLauf.current += 1;
      brueckeBeenden();
      if (l.status === "abgebrochen" && l.grund) { ruf.hinweis = true; setMeldung(String(l.grund).replace(/^Über das Handy: /, "")); }
      setZustand("ergebnis");
      void laden();
    };
    brueckeTakt.current = window.setInterval(() => void fragen(), 2000);
  };

  // ══════════════════════════════════════════════════════════════════════════
  // E-585: DER LEITUNGSTEST (Twilio Preflight)
  // Ein Probeanruf an die eigene Plattform: Man hört die Hotline-Ansage, und
  // das SDK misst Sprachnote, Laufzeit und Schwankung. Danach steht in einem
  // Satz, ob die Leitung trägt — und wenn nicht, was zu tun ist.
  // ══════════════════════════════════════════════════════════════════════════
  const leitungTesten = async () => {
    if (leitung?.stand === "laeuft") return;
    setLeitung({ stand: "laeuft", text: "Leitungstest läuft — du hörst gleich unsere Hotline-Ansage (rund 15 Sekunden)." });
    try {
      const r = await fetch("/api/fiaon/telefon/leitungstest", { method: "POST", credentials: "include" });
      const j = await r.json().catch(() => null);
      if (!j?.ok || !j.token) { setLeitung({ stand: "fehler", text: j?.error || "Der Leitungstest konnte nicht starten." }); return; }
      const { Device } = await import("@twilio/voice-sdk");
      const test = (Device as any).runPreflight(j.token, { codecPreferences: ["opus", "pcmu"], edge: "frankfurt" });
      test.on("completed", (bericht: any) => {
        const mos = Number(bericht?.stats?.mos?.average);
        const rtt = Number(bericht?.stats?.rtt?.average);
        const q = String(bericht?.callQuality || "");
        const gut = q === "excellent" || q === "great" || q === "good";
        const wort: Record<string, string> = { excellent: "sehr gut", great: "sehr gut", good: "gut", fair: "mittel", degraded: "schwach" };
        setLeitung({
          stand: "fertig", gut,
          text: `Leitung ${wort[q] ?? "gemessen"}`
            + (Number.isFinite(mos) ? ` · Sprachnote ${mos.toFixed(1).replace(".", ",")} von 4,5` : "")
            + (Number.isFinite(rtt) ? ` · ${Math.round(rtt)} ms` : "")
            + (gut ? "" : " — nimm für Gespräche lieber „Über mein Handy“ oder ein anderes Netz."),
        });
      });
      test.on("failed", (e: any) => {
        setLeitung({ stand: "fehler", text: `Der Leitungstest ist fehlgeschlagen${e?.code ? ` (Fehler ${e.code})` : ""}. Prüfe dein Netz oder nimm „Über mein Handy“.` });
        void fehlerMelden("leitungstest", e);
      });
    } catch (e) {
      setLeitung({ stand: "fehler", text: "Der Leitungstest konnte nicht starten." });
      void fehlerMelden("leitungstest", e);
    }
  };

  const stummSchalten = () => {
    const neu = !stumm;
    try { verbindung.current?.mute?.(neu); } catch { /* ohne Verbindung wirkungslos */ }
    setStumm(neu);
  };

  /** Eine Ziffer INS GESPRÄCH senden — für Sprachmenüs der Gegenseite. */
  const tasteSenden = (t: string) => {
    try { verbindung.current?.sendDigits?.(t); } catch { /* wirkungslos */ }
  };

  /**
   * E-585 Nachtrag 9: HALTEN. Der Kunde hört die FIAON-Warteschleife (in seiner Sprache) und dich nicht —
   * du hörst ihn weiter (Justin 18.12.). Fortsetzen = derselbe Knopf. Ohne Mischer: nur stumm, und das Telefon sagt es.
   */
  const haltenUmschalten = async () => {
    const c = verbindung.current;
    if (!c || bruecke || zustand !== "gespraech") return;
    const an = gehalten == null;
    const sprache = gespraechSprache.current ?? halteSpracheFuer(nummer);
    const mitMusik = halteMischer.current ? await halteMischer.current.halten(an, sprache) : false;
    if (!mitMusik) { try { c.mute?.(an ? true : stumm); } catch { /* ohne Verbindung wirkungslos */ } }
    setHalteOhneMusik(an && !mitMusik);
    setGehalten(an ? Date.now() : null);
  };

  /** E-585 Nachtrag 9 (Teil 2): die Kollegen-Liste öffnen. */
  const weiterOeffnen = async () => {
    setWeiterOffen((v) => !v);
    setWeiterStand(null);
    const r = await fetch("/api/fiaon/telefon/kollegen", { credentials: "include" }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setKollegen(j?.ok && Array.isArray(j.kollegen) ? j.kollegen : []);
  };
  /** Das laufende Gespräch an einen Kollegen geben. Dein Teil endet von selbst, sobald der Kunde wartet. */
  const weiterleitenAn = async (k: { agentId: number; name: string }) => {
    if (!callId) { setWeiterStand({ phase: "fehler", text: "Dieses Gespräch hat noch keine Kennung — bitte kurz warten und erneut versuchen." }); return; }
    setWeiterStand({ phase: "laeuft", text: `Leite an ${k.name} weiter …` });
    const r = await fetch(`/api/fiaon/telefon/${callId}/weiterleiten`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ an: k.agentId }),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (!j?.ok) { setWeiterStand({ phase: "fehler", text: j?.error || "Keine Verbindung — bitte noch einmal." }); return; }
    setWeiterStand({ phase: "fertig", text: `Weitergeleitet an ${j.name}.` });
    // Kurz stehen lassen (man sieht, dass es geklappt hat), dann zu — am Handy lag das Blatt sonst über „Auflegen“.
    window.setTimeout(() => setWeiterOffen(false), 1500);
    setMeldung(`Weitergeleitet an ${j.name}. Der Kunde hört kurz Musik, dann klingelt es bei ${j.name}. Nimmt niemand ab, kommt er zu dir zurück.`);
  };

  /** Die Kollegen-Liste — am Rechner unter der Leiste, am Handy als Vollbild (sonst rutscht Auflegen aus dem Bild). */
  const weiterInhalt = () => (
    <>
      {kollegen == null && <p className="fi-tel-weiter-stand">Lädt …</p>}
      {kollegen != null && kollegen.length === 0 && <p className="fi-tel-weiter-stand">Gerade niemand im Team erreichbar.</p>}
      {kollegen?.map((k) => (
        <button key={k.agentId} type="button" className="fi-tel-weiter-zeile" data-frei={k.frei ? "1" : "0"}
                disabled={weiterStand?.phase === "laeuft" || weiterStand?.phase === "fertig"}
                onClick={() => void weiterleitenAn(k)}>
          <span className="fi-tel-weiter-name">{k.name}</span>
          <span className="fi-tel-weiter-stand">{k.frei ? "am Rechner" : "nicht am Rechner"}</span>
        </button>
      ))}
      {weiterStand && (
        <p className="fi-tel-weiter-meldung" role={weiterStand.phase === "fehler" ? "alert" : "status"}
           data-phase={weiterStand.phase}>{weiterStand.text}</p>
      )}
      <p className="fi-tel-weiter-fuss">Der Kunde hört kurz Musik. Nimmt niemand ab, kommt er zu dir zurück.</p>
    </>
  );

  /** Die Absendernummer für diesen Ruf: die eigene Wahl — oder bei „auto“ die Empfehlung für genau diese Nummer. */
  const absenderFuer = (ziel: string): string | null => {
    if (absenderWahl !== "auto") return absenderWahl;
    return absenderInfo && absenderInfo.fuer === ziel ? absenderInfo.empfohlen : null;
  };

  // ═══════════════════════════════════════════════════════════════════════
  // DAS ERGEBNIS AUS DEM PANEL — ES VERPUFFTE STILL (Vika, 21.08.2026, 16:46)
  //
  // ── DIE MELDUNG ────────────────────────────────────────────────────────
  // „Ich kann es anklicken, aber es wird nicht angenommen." Im Telefon-Panel.
  // Über die Kundenliste ging dasselbe Ergebnis.
  //
  // ── DIE URSACHE, IN EINER ZEILE ────────────────────────────────────────
  // Hier stand:
  //
  //     if (!callId) { setZustand("bereit"); return; }
  //
  // Keine Anfrage, keine Meldung, kein Eintrag in der Konsole — der Klick
  // sprang zurück auf die Wähltastatur, als hätte man nichts gedrückt.
  //
  // Und `callId` IST bei einem eingehenden Anruf null: Gesetzt wird sie nur
  // an einer einzigen Stelle, in der Antwort des Wählvorgangs (`j.callId`).
  // Der Knopf „Annehmen" setzt Zustand, Kunde und Nummer — die Kennung des
  // Anrufs nicht. Wer angerufen WIRD, konnte sein Gespräch also nie
  // dokumentieren. Dasselbe gilt nach einem Wählversuch, der vor der Antwort
  // scheitert: Auch dort landet man im Ergebnis-Schritt ohne Kennung.
  //
  // ── DIE BEHEBUNG: ZWEI WEGE, KEIN STILLER ──────────────────────────────
  //  1. Die Kennung nachschlagen. Der Server liefert mit `stand.offene`
  //     ohnehin die eigenen Anrufe ohne Ergebnis — darunter der eben
  //     beendete. Passt die Nummer, ist es seiner.
  //  2. Bleibt sie leer, aber der Kunde ist bekannt, geht das Ergebnis über
  //     DIESELBE Route wie in der Kundenliste
  //     (`/agent/crm/kunden/:id/aktivitaet`). Beide Routen laufen im Server
  //     durch `ergebnisNachbereiten` — es ist wirklich ein Weg, nicht zwei.
  //  3. Geht beides nicht, steht das ROT im Panel. Ein Ergebnis, das
  //     verschwindet, ist schlimmer als eines, das sich weigert.
  // ═══════════════════════════════════════════════════════════════════════
  // Welche Ergebnisse? Vertrieb — oder, wenn eine Rate mitkam, die des
  // Forderungsmanagements. Zwei Listen, EINE Quelle je Liste (shared/).
  // E-585 Nachtrag 3: Das freiwillige Ergebnis gehört zum BEENDETEN Gespräch
  // (Schnappschuss `nach`), nicht zu dem, was gerade im Wählfeld steht.
  const kundeNach = nach ? nach.kunde : kunde;
  const ergebnisListe: { art: string; label: string; braucht: "zusage" | "termin" | null; notizPflicht: boolean }[] =
    kundeNach?.rateId ? RATEN_ERGEBNISSE_PANEL : (ERGEBNISSE as any);

  const dokumentieren = async (art: string) => {
    const kunde = kundeNach;
    const callId = nach ? nach.callId : callIdJetzt;
    const nummer = nach ? nach.nummer : nummerJetzt;
    const vorherImFeld = nummerJetzt;
    personIdFuerAkte.current = kunde?.personId ?? null;
    // Die Kennung des Anrufs — gesetzt beim Wählen, sonst aus den offenen
    // Gesprächen dieses Menschen nachgeschlagen (eingehender Anruf).
    const nummerGleich = (a: string, b: string) =>
      a.replace(/\D/g, "").slice(-9) === b.replace(/\D/g, "").slice(-9);
    const offeneListe: { id: number; nummer: string; personId?: number | null }[] =
      (stand?.offene ?? []) as any[];
    const gefunden = callId
      ?? (nummer ? offeneListe.find((a) => a.nummer && nummerGleich(String(a.nummer), nummer))?.id : null)
      ?? null;

    const personId = kunde?.personId ?? null;
    if (!gefunden && !personId) {
      setNotizFehler(null);
      setMeldung(
        "Dieses Ergebnis lässt sich nicht zuordnen: Zu diesem Anruf gibt es weder eine "
        + "Anruf-Kennung noch einen erkannten Kunden. Ordne den Anruf über „Anderen Kunden "
        + "wählen" + "\u201c zu — oder trag das Ergebnis in der Kundenliste ein.",
      );
      return;
    }

    const ziel = gefunden
      ? `/api/fiaon/telefon/${gefunden}/ergebnis`
      : kunde?.rateId
        ? `/api/fiaon/inkasso/rate/${kunde.rateId}/ergebnis`
        : `/api/fiaon/agent/crm/kunden/${personId}/aktivitaet`;
    // Die Kundenliste nennt das Feld `art`, die Anrufroute `ergebnis`. Beide
    // Namen gehen mit; der Server liest jeweils seinen. Das ist billiger als
    // eine Umbenennung in zwei Routen mitten in einem Notfall.
    const koerper = {
      ergebnis: art,
      art,
      rateId: kunde?.rateId ?? null,
      notiz: notiz.trim() || null,
      zusageDatum: datumFeld === "zusage" ? datum : null,
      terminDatum: datumFeld === "termin" ? datum : null,
    };

    const r = await fetch(ziel, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(koerper),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    // Verlangt der Server eine Notiz, bleibt das Feld offen und sagt warum —
    // statt das Ergebnis stillschweigend zu verwerfen.
    if (j?.brauchtNotiz) {
      setNotizFuer(art);
      setNotizFehler(j.error || "Bitte eine Notiz eintragen.");
      return;
    }
    // ── AUCH DER STUMME AUSGANG BEKOMMT EINEN SATZ ────────────────────────
    // Vorher stand hier `setMeldung(j?.meldung || j?.error || null)`. Bei
    // einem Netzfehler ist `j` null, und dann setzte diese Zeile die Meldung
    // auf NICHTS — derselbe Eindruck wie beim toten Knopf.
    setMeldung(j?.meldung || j?.error
      || (r == null
        ? "Keine Verbindung zum Server — das Ergebnis ist NICHT gespeichert. "
          + "Prüf dein Netz und drück noch einmal."
        : `Der Server hat mit ${r.status} geantwortet und keinen Grund genannt. `
          + "Das Ergebnis ist nicht gespeichert."));
    setDatumFeld(null); setDatum("");
    if (!j?.ok) return;
    // E-397: Steht ein künftiger Tag mit Uhrzeit in der Notiz → „Daraus einen Termin machen?“ (Host neben dem Telefon).
    terminVorschlagZeigen(j.terminVorschlag, kunde?.name ?? null);
    setNotiz(""); setNotizFuer(null); setNotizFehler(null);

    if (!nach || callIdJetzt === nach.callId) setCallId(null);
    // E-585 Nachtrag 3: Die Karte ist erledigt — sie geht zu, die Meldung bleibt stehen.
    setNach(null);
    setUrteil(null);
    // Wer inzwischen schon eine andere Nummer eingetippt hat, dem wird nichts
    // überschrieben: Der „Nächste aus der Liste" kommt nur in ein Feld, das noch
    // die Nummer des eben beendeten Gesprächs trägt (oder leer ist).
    const feldFrei = !vorherImFeld.trim() || vorherImFeld === nummer;
    void laden();
    // ── DIE LISTE DAHINTER ERFÄHRT ES (22.08.2026, V-3) ───────────────────
    // Vorher sah der Agent hinter dem Panel die UNVERÄNDERTE Karte: keine
    // Marke, alte Zähler — zwei Wahrheiten über denselben Kunden auf einem
    // Bildschirm. Ein Ereignis hinaus, so wie `fiaon-anrufen` hinein.
    window.dispatchEvent(new CustomEvent("fiaon-ergebnis", { detail: { personId: personId ?? null, art } }));

    // ══════════════════════════════════════════════════════════════════════
    // AUTO-ADVANCE: DER NÄCHSTE KOMMT VON SELBST
    //
    // ── DER ANLASS ────────────────────────────────────────────────────────
    // Ein Agent, sinngemäß: „Wenn ich ‚Nicht erreicht' klicke, lande ich
    // wieder auf der Wähltastatur — mit der Nummer DESSELBEN Kunden. Um zum
    // nächsten zu kommen, muss ich auf ‚Anderen Kunden wählen', und dort steht
    // ein leeres Suchfeld. Ich muss die Nummer von Hand eintippen."
    //
    // Bisher: `setZustand("bereit")` — und `nummer` blieb stehen. Zwei Klicks
    // und eine Sucheingabe zwischen zwei Anrufen. Bei sechzig Gesprächen am
    // Tag sind das zwei Minuten reines Klicken; schlimmer ist der Bruch im
    // Rhythmus. Wer abarbeitet, will nicht suchen.
    //
    // ── WARUM NICHT AUTOMATISCH WÄHLEN ────────────────────────────────────
    // Der nächste Kunde wird GELADEN, nicht angerufen. Ein Telefon, das von
    // selbst wählt, nimmt dem Menschen die Entscheidung — und wer gerade
    // Luft holen oder eine Notiz zu Ende schreiben will, hat schon einen
    // klingelnden Hörer am Ohr. Ein Klick bleibt; zwei fallen weg.
    // ══════════════════════════════════════════════════════════════════════
    const erledigtJetzt = kunde?.personId ? [...erledigte, kunde.personId] : erledigte;
    setErledigte(erledigtJetzt);

    const n = await fetch(
      `/api/fiaon/telefon/naechster?ausser=${erledigtJetzt.join(",")}`,
      { credentials: "include" },
    ).catch(() => null);
    const nj = await n?.json().catch(() => null);

    // ── „JE NACHDEM WAS MAN KLICKT KOMMT MAN IN DIE AKTE" ─────────────────
    // Justin, 24.08.2026. Das Ergebnis ist dokumentiert — jetzt geht es weiter
    // dort, wo man weiterarbeitet. Nur bei den Ergebnissen, nach denen wirklich
    // noch etwas zu tun ist: Nach „nicht erreicht" oder „falsche Nummer" wäre
    // die Akte eine Sackgasse, dort ruft man den Nächsten an.
    const inDieAkte = ["erreicht_zahlt_gleich", "erreicht_zahlt_am", "rueckruf_termin", "erreicht_sonstiges"];
    const zurAkte = personIdFuerAkte.current;
    if (inDieAkte.includes(art) && zurAkte) {
      setOffen(false);
      setUrteil(null);
      // Ein voller Seitenwechsel würde die Twilio-Verbindung abbauen. Deshalb
      // derselbe Weg, den die Räume untereinander nutzen: die Adresse ändern
      // und die Akte per Ereignis öffnen.
      window.dispatchEvent(new CustomEvent("fiaon-akte-oeffnen", { detail: { personId: zurAkte } }));
    }

    if (!feldFrei) {
      setZustand("bereit");
    } else if (nj?.ok && nj.kunde) {
      // Die Nummer steht, der Name steht — es fehlt nur noch der Griff zum
      // grünen Knopf. Die Marke „Nächster aus deiner Liste" sagt, woher er
      // kommt: Ein Kunde, der ungefragt im Wählfeld auftaucht, verunsichert.
      setNummer(nj.kunde.nummer);
      setKunde({ personId: nj.kunde.personId, name: nj.kunde.name });
      setAusListe(true);
      setZustand("bereit");
    } else {
      setNummer("");
      setKunde(null);
      setAusListe(false);
      setZustand("bereit");
      if (nj?.hinweis) setMeldung(`${j?.meldung ? `${j.meldung} ` : ""}${nj.hinweis}`);
    }
  };

  // ── DAS COCKPIT NEBEN DEM LAUFENDEN ANRUF ───────────────────────────────
  // Es ersetzt das Telefon nicht, es liegt daneben: Wer während des Gesprächs
  // auflegen müsste, um die Agenda zu lesen, liest sie nicht. Der Termin kommt
  // aus derselben Antwort wie die Kundendaten.
  const cockpitDaten = gespraechsDaten && kunde
    && gespraechsDaten.personId === kunde.personId ? gespraechsDaten.kunde : null;

  // ── E-611: WER STEHT GROSS IM GESPRÄCH? ─────────────────────────────────
  // Der Mensch, sonst die Firma, erst zuletzt die Nummer. Ein Lead ohne Personen-Akte stand hier bis heute als nackte
  // Nummer. Kennt man beide, steht die Firma klein darunter.
  const werName = kunde?.name || zielJetzt?.name || zielJetzt?.firmaName || nummer;
  const werFirma = zielJetzt?.firmaName && zielJetzt.firmaName !== werName ? zielJetzt.firmaName : null;

  // ══════════════════════════════════════════════════════════════════════════
  // DIE KARTE „LETZTES GESPRÄCH" (E-585 Nachtrag 3) — freiwillig, nie sperrend
  //
  // Sie steht oben in der Wählansicht, solange niemand das nächste Gespräch
  // beginnt oder sie wegklickt. Ein Tipp auf ein Ergebnis hält es fest — dieselbe
  // geprüfte Wege-Liste wie früher (shared/fiaon-anruf-nachbereitung.ts), nur
  // eben angeboten statt verlangt. Nichts darin hält das Wählen auf.
  // ══════════════════════════════════════════════════════════════════════════
  const karteSchliessen = () => {
    setNach(null); setUrteil(null); setDatumFeld(null); setNotizFuer(null); setNotizFehler(null);
  };
  const notizAllein = async () => {
    const pid = nach?.kunde?.personId;
    const text = notiz.trim();
    if (!pid || !text) return;
    const r = await fetch(`/api/fiaon/agent/crm/kunden/${pid}/aktivitaet`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ art: "notiz", notiz: text }),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (j?.ok) { setNotiz(""); setNotizFuer(null); setNotizFehler(null); setMeldung("Notiz steht in der Akte."); }
    else setNotizFehler(j?.error || "Die Notiz ist nicht gespeichert — prüf dein Netz und tipp noch einmal.");
  };
  const wegKlick = (e: any) => {
    if (e.braucht && datumFeld !== e.braucht) { setDatumFeld(e.braucht); return; }
    if (e.notizPflicht && notiz.trim().length < NOTIZ_MINDESTLAENGE) {
      setNotizFuer(e.art);
      setNotizFehler(notiz.trim().length > 0
        ? `Noch etwas ausführlicher, bitte (mindestens ${NOTIZ_MINDESTLAENGE} Zeichen).`
        : null);
      return;
    }
    // „Mandat gewonnen" mit stehendem Termin verbucht das Mandat gleich mit
    // (unverändert aus dem früheren Ergebnis-Schritt).
    if (e.mandat && kundeNach?.personId) {
      void fetch(`/api/fiaon/agent/vertrieb/mandat/${kundeNach.personId}`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" }, body: "{}",
      }).catch(() => null);
    }
    void dokumentieren(e.art);
  };
  const karteNach = nach && zustand === "bereit" ? (
    <section className="fi-tel-nach" data-ansicht="nach" aria-label="Letztes Gespräch">
      <div className="fi-tel-nach-kopf">
        <span className="fi-tel-nach-marke">Letztes Gespräch</span>
        <span className="fi-tel-nach-wer">
          <b>{nach.name}</b>
          <span>{nach.verbunden ? dauerText(nach.dauer) : "nicht verbunden"}</span>
        </span>
        <button type="button" className="fi-tel-nach-zu" onClick={karteSchliessen}
                aria-label="Karte schließen" title="Schließen — es ist nichts mehr zu tun">
          <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor"
               strokeWidth={1.9} strokeLinecap="round"><path d="m5 5 10 10M15 5 5 15" /></svg>
        </button>
      </div>
      {nach.mitAufnahme && (
        <p className="fi-tel-nach-satz">
          {nach.kunde ? "Aufnahme und Zusammenfassung landen automatisch in der Akte."
            : nach.firma ? "Die Zusammenfassung landet automatisch im Verlauf dieser Firma."
            : "Aufgenommen — die Zusammenfassung entsteht automatisch. Ordne das Gespräch einem Kunden zu, dann steht es in seiner Akte."}
        </p>
      )}
      {!nach.kunde && !nach.firma && nach.callId && nach.verbunden && (
        <AnrufZuordnen anrufId={nach.callId} knopfText="Gehört zu …"
                       onFertig={(name) => { setNach((v) => v ? { ...v, name, kunde: v.kunde } : v); void laden(); }} />
      )}
      {urteil === null ? (
        <div className="fi-tel-nach-chips" role="group" aria-label="Ergebnis festhalten (freiwillig)">
          <button type="button" className="fi-tel-nach-chip" data-ton="gut" onClick={() => setUrteil("gut")}>Gut gelaufen</button>
          <button type="button" className="fi-tel-nach-chip" onClick={() => setUrteil("nicht_erreicht")}>Nicht erreicht</button>
          <button type="button" className="fi-tel-nach-chip" data-ton="rot" onClick={() => setUrteil("schlecht")}>Kein Interesse</button>
          {!notizFuer && (
            <button type="button" className="fi-tel-nach-chip" data-ton="leise" onClick={() => setNotizFuer("frei")}>Notiz</button>
          )}
        </div>
      ) : (
        <div className="fi-tel-nach-wege">
          <button type="button" className="fi-tel-nach-zurueck"
                  onClick={() => { setUrteil(null); setDatumFeld(null); if (notizFuer !== "frei") setNotizFuer(null); }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
            andere Antwort
          </button>
          {urteil === "gut" && lage && (lage.hatTermin || lage.hatZusage) && (
            <p className="fi-tel-nach-erledigt">
              {lage.hatTermin && <span>✓ Termin steht: <b>{lage.terminText}</b></span>}
              {lage.hatZusage && <span>✓ Zahlung zugesagt für <b>{lage.zusageText}</b></span>}
            </p>
          )}
          {!kundeNach?.rateId && (
            <p className="fi-tel-nach-lagesatz">
              {nachLageSatz({
                lage: (lage?.art ?? "alles_gut"), hatMandat: !!lage?.hatMandat, hatTermin: !!lage?.hatTermin,
                hatZusage: !!lage?.hatZusage, ohneKunde: !kundeNach?.personId, mitRate: !!kundeNach?.rateId,
              } as NachEingang, lage?.vorname ?? "")}
            </p>
          )}
          {datumFeld && (
            <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)}
                   aria-label="Datum" className="fi-tel-datum" />
          )}
          <div className="fi-tel-nach-chips" role="group" aria-label="Was genau?">
            {(kundeNach?.rateId
              ? ergebnisListe.map((e) => ({ art: e.art, label: e.label, hinweis: undefined as string | undefined,
                  braucht: e.braucht ?? null, notizPflicht: !!e.notizPflicht, mandat: false, zurAkte: false, ton: "still" as const }))
              : nachbereitungsWege({
                  lage: (lage?.art ?? "alles_gut"), hatMandat: !!lage?.hatMandat, hatTermin: !!lage?.hatTermin,
                  hatZusage: !!lage?.hatZusage, ohneKunde: !kundeNach?.personId, mitRate: !!kundeNach?.rateId,
                }, urteil ?? "gut")
            ).map((e: any) => (
              <button key={e.art + e.label} type="button" title={e.hinweis || undefined}
                      onClick={() => wegKlick(e)}
                      className="fi-tel-nach-chip fi-tel-ergebnis" data-ton={e.ton ?? "still"}
                      data-pflicht={e.notizPflicht ? "ja" : undefined}>
                {e.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {notizFuer && (
        <div className="fi-tel-nach-notiz">
          <textarea value={notiz} onChange={(e) => { setNotiz(e.target.value); setNotizFehler(null); }}
                    rows={2} autoFocus={notizFuer !== "frei" || !notiz}
                    placeholder="Was wurde besprochen oder vereinbart?"
                    aria-label="Notiz zum Gespräch" className="fi-tel-notiz" />
          <p className="fi-tel-notiz-fuss" data-fehler={notizFehler ? "ja" : undefined}>
            {notizFehler
              ?? (ergebnisListe.find((e) => e.art === notizFuer)?.notizPflicht
                ? `Für dieses Ergebnis nötig — noch ${Math.max(0, NOTIZ_MINDESTLAENGE - notiz.trim().length)} Zeichen`
                : nach.kunde?.personId ? "Geht mit dem Ergebnis in die Akte — oder allein:" : "Geht mit dem Ergebnis in die Akte.")}
          </p>
          {notizFuer === "frei" && nach.kunde?.personId && urteil === null && (
            <button type="button" className="fi-tel-nach-chip" data-ton="gut"
                    disabled={!notiz.trim()} onClick={() => void notizAllein()}>
              Notiz speichern
            </button>
          )}
        </div>
      )}
      {kundeNach?.rateId && (
        <p className="fi-tel-notiz-fuss">Forderungsmanagement — das Ergebnis gilt für die Rate, nicht für den Vertrieb.</p>
      )}
    </section>
  ) : null;

  // ══════════════════════════════════════════════════════════════════════════
  // DIE ANRUFLISTE „ZULETZT" (E-585 Nachtrag 3)
  //
  // Eingehend, ausgehend, verpasst — mit Rückruf in einem Tipp. Ein Tipp auf die
  // Zeile setzt Nummer und Kunden ins Wählfeld (wie die Kundenkarte), der grüne
  // Hörer daneben ruft sofort zurück. Verpasste stehen rot.
  // ══════════════════════════════════════════════════════════════════════════
  const zuletzt = (stand.zuletzt ?? []).filter((z) => z.nummer);
  const rufSperre = mikrofon === "verweigert" || stummVerdacht;
  const listeAnrufe = zustand === "bereit" && zuletzt.length > 0 ? (
    <section className="fi-tel-liste" aria-label="Zuletzt">
      <p className="fi-tel-liste-titel">Zuletzt</p>
      <ul>
        {zuletzt.slice(0, listeAlle ? 20 : 5).map((z) => {
          const verpasst = anrufVerpasst(z);
          const wer = z.name || z.nummer;
          return (
            <li key={z.id} className="fi-tel-liste-zeile" data-verpasst={verpasst ? "1" : "0"}>
              <button type="button" className="fi-tel-liste-wahl"
                      onClick={() => {
                        setNummer(z.nummer);
                        setKunde(z.personId ? { personId: z.personId, name: wer } : null);
                        setRufZiel(null);
                        setAusListe(false);
                      }}
                      aria-label={`${wer} ins Wählfeld`}>
                <span className="fi-tel-liste-pfeil" aria-hidden="true" data-richtung={z.richtung}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    {z.richtung === "eingehend" ? <path d="M17 7 7 17M7 8v9h9" /> : <path d="M7 17 17 7M8 7h9v9" />}
                  </svg>
                </span>
                <span className="fi-tel-liste-text">
                  <b>{wer}</b>
                  <small>
                    {anrufZeitKurz(z.beginn)}
                    {verpasst ? " · verpasst" : z.dauer ? ` · ${dauerText(z.dauer)}` : ""}
                    {z.nachricht ? " · Nachricht" : ""}
                  </small>
                </span>
              </button>
              <button type="button" className="fi-tel-liste-ruf"
                      disabled={rufSperre || !stand.bereit || !!stand.testkonto || !!richtlinie?.offen}
                      onClick={() => void waehlen({ nummer: z.nummer, personId: z.personId, name: wer })}
                      aria-label={`${wer} zurückrufen`} title="Zurückrufen">
                <MarkeHoerer size={16} />
              </button>
              {/* E-595: Nummer keinem Kunden bekannt → hier zuordnen; das Gespräch kommt dann in dessen Akte. */}
              {!z.personId && !z.firmaId && <AnrufZuordnen anrufId={z.id} onFertig={() => void laden()} />}
            </li>
          );
        })}
      </ul>
      {zuletzt.length > 5 && (
        <button type="button" className="fi-tel-liste-mehr" onClick={() => setListeAlle((v) => !v)}>
          {listeAlle ? "Weniger" : `Alle ${zuletzt.length} zeigen`}
        </button>
      )}
    </section>
  ) : null;

  // E-611: Jede Zeichnung legt die frische Fassung bereit — der Zuhörer von „fiaon-anrufen“ ist nur einmal entstanden und sähe
  // sonst für immer Nummer, Mikrofon und Absender von damals. Keine Haken: Hinter dem frühen Ausstieg wären sie verboten.
  sofortRef.current = sofortWaehlen;
  auflegenRef.current = auflegen;

  return (
    <>
      {cockpitOffen && (cockpitFest ?? cockpitDaten)?.termin && kunde && (
        <OnboardingCockpit
          termin={{
            id: Number((cockpitFest ?? cockpitDaten)!.termin.id),
            personId: kunde.personId,
            name: (cockpitFest ?? cockpitDaten)!.name || kunde.name,
            telefon: nummer || null,
            email: (cockpitFest ?? cockpitDaten)!.email ?? null,
            beginn: String((cockpitFest ?? cockpitDaten)!.termin.beginn),
            datumText: new Date((cockpitFest ?? cockpitDaten)!.termin.beginn)
              .toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "long" }),
            uhrzeit: new Date((cockpitFest ?? cockpitDaten)!.termin.beginn)
              .toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }),
            dauerMin: Number((cockpitFest ?? cockpitDaten)!.termin.dauerMin ?? 15),
            status: String((cockpitFest ?? cockpitDaten)!.termin.status),
            paket: (cockpitFest ?? cockpitDaten)!.paket ?? null,
            zahlungsstand: cockpitDaten.zahlungsstand ?? null,
          }}
          onZu={() => { setCockpitOffen(false); setCockpitFest(null); }}
          onFertig={(m) => { setCockpitOffen(false); setCockpitFest(null); setMeldung(m); void laden(); }}
        />
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          DAS KLINGELFENSTER

          ── DER AUFTRAG (11.08.2026) ─────────────────────────────────────────
          Der Vorgesetzte: „Wenn der Kunde anruft, muss stehen, wer dafür
          zuständig ist, damit der richtige rangeht! Irgendwie bauen, dass es
          smart ist und nicht stört!"

          Also: KEIN Vollbild, keine Musik, kein Blockieren der Seite. Eine
          Karte oben rechts, die sagt, was man wissen muss, um in zwei Sekunden
          zu entscheiden:

            WER ruft an (Name, nicht nur die Nummer)
            WARUM landet er bei MIR (offene Rate? mein Kunde? Vertretung?)
            WAS ist offen (Betrag und Tage — der erste Satz am Telefon)

          Und wenn es NICHT für mich ist, steht das dort: „Vertretung für
          Diana". Dann weiß man, dass man nur einspringt.
          ══════════════════════════════════════════════════════════════════════ */}
      {eingehend && (
        <div className="fi-ein" role="alertdialog" aria-live="assertive"
             aria-label={`Anruf von ${eingehend.kunde?.name ?? eingehend.von}`}>
          <div className="fi-ein-kopf">
            <span className="fi-ein-puls" aria-hidden="true" />
            <span className="fi-ein-marke">
              {eingehend.fuerMich === false ? "Anruf · Vertretung" : "Anruf"}
            </span>
            <span className="fi-ein-nummer">{eingehend.von}</span>
          </div>

          <p className="fi-ein-name">
            {eingehend.kunde?.name ?? "Unbekannte Nummer"}
          </p>

          {/* Der Grund steht groß: Er entscheidet, wie das Gespräch beginnt. */}
          {eingehend.grund && (
            <p className="fi-ein-grund"
               data-dringend={eingehend.kunde?.tageOffen != null ? "1" : "0"}>
              {eingehend.grund}
            </p>
          )}

          {eingehend.kunde?.paket && (
            <p className="fi-ein-paket">{eingehend.kunde.paket}</p>
          )}

          {eingehend.fuerMich === false && (
            <p className="fi-ein-vertretung">
              Eigentlich zuständig ist jemand anderes — du springst ein.
            </p>
          )}

          <div className="fi-ein-tun">
            <button type="button" className="fi-ein-an"
                    onClick={() => {
                      // ── ANNEHMEN ─────────────────────────────────────────
                      // Das Telefon geht auf, damit man Notizen und Ergebnis
                      // gleich zur Hand hat. Ohne das müsste man während des
                      // Gesprächs erst suchen.
                      // E-611: Wer selbst gerade wählt und hier annimmt, hat sich entschieden — der eigene Versuch endet zuerst.
                      eigenenRufAbloesen();
                      letzteNotizSichern();
                      try { eingehend.ruf.accept(); } catch { /* schon weg */ }
                      // E-585 Nachtrag 9: DER FEHLER „AUFLEGEN TUT NICHTS“ — der angenommene Ruf kam nie in
                      // `verbindung`. Auflegen, Stumm, Tastatur und Halten wirken jetzt auch hier.
                      verbindung.current = eingehend.ruf;
                      gespraechSprache.current = (eingehend.ruf?.customParameters as Map<string, string> | undefined)?.get?.("sprache") === "en" ? "en" : "de";
                      setOffen(true);
                      // E-585 Nachtrag 3: frische Uhr, die Hotline-Zeile als Kennung (sonst
                      // hinge an der freiwilligen Karte die Kennung des VORIGEN Anrufs),
                      // und die Karte des vorigen Gesprächs geht weg.
                      setSekunden(0);
                      setMeldung(null);
                      setCallId(eingehend.anruf ?? null);
                      warVerbunden.current = true;
                      zustandRef.current = "gespraech";
                      setNach(null);
                      setKunde(null);
                      setRufZiel(null);
                      // E-611: auch hier frisch — Notiz, Stumm und „ohne Aufnahme“ gehörten zum vorigen Gespräch.
                      setNotiz(""); setNotizFuer(null); setNotizFehler(null);
                      setStumm(false); setOhneAufnahme(false);
                      setZustand("gespraech");
                      // ── DIE NUMMER GEHT IMMER MIT (21.08.2026) ──────────
                      // Sie stand bis heute NUR im `if` darunter — also nur,
                      // wenn der Anrufer erkannt wurde. Bei einer unbekannten
                      // Nummer blieb `nummer` leer, und damit fand
                      // `dokumentieren` später weder Anruf-Kennung noch
                      // Kunden: Der Ergebnis-Klick war tot (Vikas Meldung).
                      setNummer(eingehend.von);
                      if (eingehend.kunde) {
                        // Der Kunde ist damit gesetzt: Ergebnis festhalten,
                        // Notiz und Akte beziehen sich auf ihn.
                        setKunde({ personId: eingehend.kunde.id, name: eingehend.kunde.name });
                        // E-408: Übergabe von Aras — die Akte geht gleich auf (wer übernimmt, braucht sie sofort).
                        if (eingehend.aras) navigiere(`/agent/kunden?person=${eingehend.kunde.id}`);
                      }
                      setEingehend(null);
                    }}>
              Annehmen
            </button>
            <button type="button" className="fi-ein-ab"
                    onClick={() => {
                      // ── ABLEHNEN GIBT WEITER, ES BEENDET NICHT ───────────
                      // `reject()` sagt Twilio „nicht bei mir" — die Kette
                      // läuft dann zur nächsten Stelle. Der Kunde landet also
                      // nicht im Nichts, sondern beim Kollegen.
                      try { eingehend.ruf.reject(); } catch { /* schon weg */ }
                      setEingehend(null);
                    }}>
              Weitergeben
            </button>
          </div>
        </div>
      )}

      {/* ── Der schwebende Knopf ───────────────────────────────────────────
          Im minimierten Gespräch ERSETZT ihn die Gesprächs-Pille — beide an
          derselben Stelle wären übereinander (E-047 Nr. 7). */}
      {!(imRuf && !offen) && (
      <button
        type="button"
        onClick={() => setOffen((o) => !o)}
        aria-label={offen ? "Telefon schließen" : "Telefon öffnen"}
        className="fi-telefonknopf fixed z-[290] flex items-center justify-center"
        style={{
          // 12 px über der unteren Kante statt 20: Auf 380 px steht darunter
          // die Filterleiste, und ein Knopf, der Bedienelemente verdeckt, ist
          // kein Knopf, sondern ein Hindernis.
          right: 16, bottom: 12, width: 58, height: 58, borderRadius: 999,
          // E-585 Nachtrag 9: Graphit statt Blau (Office-Regel E-567: kein Blau).
          background: "linear-gradient(180deg, #3a3a3c, #1d1d1f)",
          color: "#fff",
          boxShadow: "0 1px 2px rgba(0,0,0,.22), 0 14px 32px -12px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.14)",
          border: "1px solid rgba(255,255,255,.1)",
        }}
      >
        <MarkeHoerer size={23} />
        {/* E-585 Nachtrag 3: Die Erinnerungsmarke „X ohne Ergebnis" ist weg — ein
            Ergebnis ist freiwillig, und ein Zähler, der drängelt, ist keiner. */}
      </button>
      )}
      <style>{`
        /* ── DER SCHWEBENDE KNOPF ─────────────────────────────────────────
           Vier Schichten Schatten: ein weiter blauer Wurf für die Höhe, ein
           enger für die Kante, eine Lichtkante innen oben, ein Ring außen.
           Beim Zeigen kommt er dem Zeiger ENTGEGEN (translateZ auf einer
           eigenen perspective-Bühne) statt nur die Farbe zu wechseln — der
           Unterschied zwischen „anklickbar" und „will angefasst werden".

           Der weiche Ring darunter (::after) pulst langsam, solange nichts
           offen ist: eine Einladung, kein Alarm. */
        .fi-telefonknopf {
          perspective: 600px;
          transform-style: preserve-3d;
          /* 24.08.2026: 300 ms → 180 ms. Justin: „die Bedienung ist zäh."
             Kurze, gezielte Übergänge; die Geste (translateZ) bleibt. */
          transition:
            transform 180ms cubic-bezier(.32,.72,0,1),
            box-shadow 180ms cubic-bezier(.32,.72,0,1),
            filter 150ms;
        }
        .fi-telefonknopf::after {
          content: ""; position: absolute; inset: -9px; border-radius: 999px;
          background: radial-gradient(circle, rgba(0,0,0,.16), transparent 70%);
          opacity: 0; transition: opacity 180ms; pointer-events: none;
        }
        .fi-telefonknopf:hover {
          transform: translateY(-5px) translateZ(30px) scale(1.07);
          box-shadow:
            0 24px 48px -16px rgba(0,0,0,.5),
            0 8px 18px -10px rgba(0,0,0,.35),
            inset 0 1px 0 rgba(255,255,255,.2),
            0 0 0 1px rgba(255,255,255,.12);
          filter: brightness(1.06);
        }
        .fi-telefonknopf:hover::after { opacity: 1; }
        .fi-telefonknopf:active { transform: translateY(-1px) translateZ(6px) scale(1.005); }
        .fi-telefonknopf:focus-visible {
          outline: none;
          box-shadow:
            0 0 0 3px #fff, 0 0 0 6px rgba(29,29,31,.55),
            0 18px 40px -14px rgba(0,0,0,.5);
        }
        @media (max-width: 640px) { .fi-telefonknopf { right: 14px; bottom: 76px; } }
        @media (prefers-reduced-motion: reduce) {
          .fi-telefonknopf { transition: none !important; }
          .fi-telefonknopf:hover { transform: none; }
        }

        /* ── DER STATUSPUNKT ─────────────────────────────────────────────
           Er pulst im Gespräch — dort ist die Zeit das Wichtigste. Diese
           Regeln bleiben absichtlich HIER (nicht in softphone.css):
           scripts/pruef-feinschliff.ts misst sie im Quelltext der
           Komponente. */
        .fi-tel-punkt {
          width: 8px; height: 8px; border-radius: 999px; flex-shrink: 0;
          background: #aeaeb2;
        }
        .fi-tel-punkt[data-zustand="waehlt"] { background: #ff9f0a; animation: fiTelPuls 1.1s ease-in-out infinite; }
        .fi-tel-punkt[data-zustand="klingelt"] { background: #ff9f0a; animation: fiTelPuls 1.1s ease-in-out infinite; }
        .fi-tel-punkt[data-zustand="gespraech"] { background: #34c759; animation: fiTelPuls 1.6s ease-in-out infinite; }
        .fi-tel-punkt[data-zustand="ergebnis"] { background: #8e8e93; }
        @keyframes fiTelPuls {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 currentColor; }
          50% { opacity: .55; box-shadow: 0 0 0 5px rgba(255,255,255,.06); }
        }
        @media (prefers-reduced-motion: reduce) {
          .fi-tel-punkt { animation: none !important; }
        }
      `}</style>

      {/* ── Das Gerät auf der FiaonEbene ───────────────────────────────
          Rechts unten angedockt, damit es aus dem Knopf zu wachsen scheint.
          Der Gerätekörper ist eine dunkle Fassung UM die helle Anzeige — ein
          Telefon bedient man anders als ein Formular, und die Form sagt einem
          das, bevor man liest. */}
      {/* ══════════════════════════════════════════════════════════════════
          DAS GERÄT
          Vorher lag das Telefon als Ebene rechts unten am Rand. Der
          Vorgesetzte wollte ein zentriertes Gerät — und er hat recht: Ein
          Anruf ist keine Randnotiz, sondern das Einzige, was man in dieser
          Minute tut.
          ══════════════════════════════════════════════════════════════════ */}
      {/* ══════════════════════════════════════════════════════════════════
          DIE ANRUFBÜHNE (24.08.2026, Justin: „weg mit dem Handy, das ist
          unpraktisch — irgendwas 3D mit guten Animationen")

          VORHER: `FiaonGeraet` — ein gezeichnetes Telefon, mittig, hinter
          einem Schleier, der die Seite sperrte. Genau währenddessen soll der
          Mitarbeiter aber in der Akte arbeiten.
          NACHHER: eine Glaskonsole in drei Größen. Welche gilt, entscheidet
          sich aus dem Zustand — es gibt keinen eigenen Schalter dafür:
            · minimiert und im Ruf → `pille` (bleibt IMMER sichtbar)
            · offen und im Ruf/Ergebnis → `konsole` (Ecke, Akte bleibt frei)
            · sonst → `voll` (Tastatur, Suche — dort arbeitet niemand nebenher)
          ══════════════════════════════════════════════════════════════════ */}
      <AnrufBuehne
        /* Die Bühne ist eingehängt, sobald das Telefon offen ist ODER ein Ruf
           läuft. Der zweite Fall ist der wichtige: Er hält die minimierte
           Leiste am Leben, statt sie mit dem Zuklappen zu entfernen. */
        offen={offen || imRuf}
        groesse={
          (!offen && imRuf) ? "pille"
            // E-585 Nachtrag 3: Am Rechner bleibt das Telefon nach dem Gespräch in
            // der Ecke (eckig), bis es zugemacht wird — kein Schleier über der Akte.
            : (imRuf || zustand === "ergebnis" || (eckig && !schmal)) ? "konsole"
            : "voll"
        }
        onGroesse={(g: BuehnenGroesse) => setOffen(g !== "pille")}
        onZu={() => setOffen(false)}
        titel="Telefon"
        kopf={
          /* Was in der minimierten Leiste steht. Stumm und Auflegen sind
             DIESELBEN Handler wie in der Konsole — kein zweiter
             Komponentenbaum, kein Abbau der Verbindung. */
          <>
            <button type="button" className="ab-kopf-name" onClick={() => setOffen(true)}
                    aria-label="Gespräch wieder groß anzeigen">
              <b>{werName}</b>
              <span>
                {zustand === "gespraech" ? (gehalten != null ? `Gehalten · ${dauerText(sekunden)}` : dauerText(sekunden))
                  : zustand === "klingelt" ? "klingelt …" : "verbinde …"}
                {zustand === "gespraech" && !ohneAufnahme && <i className="ab-rec" aria-hidden="true" />}
              </span>
            </button>
            {/* E-585 Nachtrag 9: Halten auch in der kleinen Leiste (derselbe Handler wie in der Konsole). */}
            <button type="button" onClick={() => void haltenUmschalten()} disabled={!!bruecke || zustand !== "gespraech"}
                    className="ab-kopf-rund" data-an={gehalten != null ? "1" : "0"}
                    aria-label={gehalten != null ? "Fortsetzen" : "Halten"}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {gehalten != null ? <path d="M8 5.5v13l10.5-6.5Z" /> : <><path d="M9 5v14" /><path d="M15 5v14" /></>}
              </svg>
            </button>
            <button type="button" onClick={stummSchalten} disabled={!!bruecke}
                    className="ab-kopf-rund" data-an={stumm ? "1" : "0"} aria-label="Stumm">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Z" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                {stumm && <path d="m4 4 16 16" />}
              </svg>
            </button>
            <button type="button" onClick={auflegen} className="ab-kopf-rot" aria-label="Auflegen">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"
                   style={{ transform: "rotate(135deg)" }}>
                <path d="M4.5 3.5h3.6l1.8 4.5-2.3 1.4a12 12 0 0 0 5.5 5.5l1.4-2.3 4.5 1.8v3.6a1.5 1.5 0 0 1-1.7 1.5A16.5 16.5 0 0 1 3 5.2 1.5 1.5 0 0 1 4.5 3.5Z" />
              </svg>
            </button>
          </>
        }
      >
        {/* Der Sparmodus steht in index.css, nicht hier: Er gilt auch für die
            Seite DAHINTER — Space-Video, Mail-Glasflächen, Blasen-Schatten.
            Die übrigen Styles liegen in styles/softphone.css. */}
        {/* `.fi-tel` ist die Zonen-Spalte: Am Handy füllt sie die ganze
            Vollbild-Ebene, und die Bedienleisten pinnen sich mit
            margin-top:auto nach unten — deshalb muss dort nichts rollen. */}
        <div className="fi-tel" data-schmal={schmal ? "1" : "0"}>

        {/* ── Statuszeile im Display ──────────────────────────────────── */}
        <div className="fi-tel-statuszeile">
          <span className="fi-tel-punkt" data-zustand={zustand} aria-hidden="true" />
          <span className="fi-tel-status-text">
            {zustand === "gespraech" ? `Im Gespräch · ${dauerText(sekunden)}`
              // Kein „Im Gespräch", solange es nur klingelt — und keine Uhr.
              : zustand === "klingelt" ? "Es klingelt beim Kunden"
              : zustand === "waehlt" ? "Verbinde …"
              : zustand === "ergebnis" ? "Wie lief es?"
              // ── ERREICHBAR HEISST: ES KANN KLINGELN ─────────────────────
              // Wer den Tab schließt, ist nicht erreichbar — und ein Kunde
              // ruft dann vergeblich an. Das steht hier, damit es niemand
              // erst merkt, wenn sich jemand beschwert.
              : stand.bereit ? (erreichbar ? "Bereit · erreichbar" : "Bereit") : "Bald verfügbar"}
          </span>
          {/* ── DER AUFNAHME-PUNKT ──────────────────────────────────────
              Gespräche werden aufgezeichnet (der Pflichtsatz sagt es dem
              Kunden) — die Anzeige sagt es dem Agenten, dauerhaft und ohne
              Text-Suche: roter Punkt, solange die Aufnahme läuft; „ohne
              Aufnahme", sobald sie auf Kundenwunsch beendet wurde. */}
          {zustand === "gespraech" && (
            ohneAufnahme
              ? <span className="fi-tel-rec" data-aus="1">ohne Aufnahme</span>
              : <span className="fi-tel-rec"><i aria-hidden="true" />Aufnahme</span>
          )}
          {/* ── MINIMIEREN STATT SCHLIESSEN (E-047 Nr. 7) ──────────────
              Während eines Rufs heißt dieser Knopf „Minimieren": Das Gerät
              geht zu, unten steht die Gesprächs-Pille, und die Seite
              darunter (Akte, Kalender, Arbeitsliste) ist voll bedienbar.
              Der Handler ist derselbe wie immer — setOffen(false) trennt
              nichts, die Verbindung wohnt in Refs. Am Handy tut der Wisch
              nach unten am Anfasser (FiaonGeraet) dasselbe. */}
          {/* ── DAS ZAHNRAD (24.08.2026) ───────────────────────────────
              Justin: „Mach ein Zahnrad, was als Einstellung gilt."
              Hinter ihm liegt alles, was mit dem Mikrofon zu tun hat:
              Gerätewahl, Pegel, Sprechprobe. Im Alltag interessiert davon
              nichts — es interessiert erst, wenn etwas nicht geht, und dann
              führt die einzeilige Warnung über der Tastatur genau hierher. */}
          {mikrofon === "erlaubt" && !imRuf && (
            <button type="button" onClick={() => setMikroAuf((v) => !v)}
                    aria-label="Einstellungen — Mikrofon und Sprechprobe"
                    title="Einstellungen — Mikrofon und Sprechprobe"
                    aria-expanded={mikroAuf}
                    className="fi-tel-zu fi-tel-zahnrad" data-an={mikroAuf ? "1" : "0"}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 9 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" />
              </svg>
            </button>
          )}
          {/* Minimieren und Schließen sitzen seit dem Umbau am Griff der
              Anrufbühne (24.08.2026). Hier standen sie ein zweites Mal —
              zwei Kreuze übereinander, von Justin im Bild gemeldet. */}
        </div>

        {/* ── Die Richtlinie ist nicht angenommen ─────────────────────── */}
        {/* ══════════════════════════════════════════════════════════════════
            DIE RICHTLINIE STEHT IM DISPLAY

            ── DER BEFUND ────────────────────────────────────────────────────
            Der Vorgesetzte: „Man kann als neuer Mitarbeiter die Telefon-
            Richtlinie nicht bestätigen, es erscheint hinter dem Telefon (da
            ist alles geblurt, man erkennt nichts). Wenn man dann rausgeht und
            das bestätigt und seinen Namen eintippt, geht es noch immer nicht!"

            Zwei Fehler in einem:
            1. Die Tafel lag bei z-index 400, das Gerät bei 420. Sie erschien
               zwangsläufig HINTER einer Fläche mit 20 px Weichzeichnung.
            2. Wer sie doch erreichte, musste das Telefon verlassen — und kam
               in einen Zustand, in dem zwei Fenster übereinander um dieselbe
               Entscheidung baten.

            Die Lösung ist keine höhere Zahl, sondern ein anderer Ort: Die
            Annahme gehört DORTHIN, wo sie gebraucht wird. Wer das Telefon
            öffnet und noch nicht angenommen hat, liest und unterschreibt im
            Display — ohne es zu verlassen.
            ══════════════════════════════════════════════════════════════════ */}
        {richtlinie?.offen && zustand === "bereit" && (
          <div className="fi-tel-richtlinie">
            <p className="fi-tel-ri-kopf">
              {richtlinie.neufassung ? "Neue Fassung — bitte erneut lesen" : "Vor dem ersten Anruf"}
            </p>
            <p className="fi-tel-ri-titel">
              {richtlinie.text?.ueberschrift ?? "Telefon-Richtlinie"}
            </p>

            {/* Der volle Text, rollbar. Nicht gekürzt: Eine Erklärung, die man
                unterschreibt, muss man auch lesen können. */}
            <div className="fi-tel-ri-text">
              {richtlinie.text?.gratulation && (
                <p className="fi-tel-ri-stark">{richtlinie.text.gratulation}</p>
              )}
              {richtlinie.text?.einleitung && <p>{richtlinie.text.einleitung}</p>}

              {(richtlinie.text?.kann ?? []).length > 0 && (
                <>
                  <p className="fi-tel-ri-zwisch">Was du kannst</p>
                  {richtlinie.text.kann.map((k: any) => (
                    <p key={k.titel}><b>{k.titel}.</b> {k.text}</p>
                  ))}
                </>
              )}
              {(richtlinie.text?.kannNicht ?? []).length > 0 && (
                <>
                  <p className="fi-tel-ri-zwisch">Was ausdrücklich nicht geht</p>
                  {richtlinie.text.kannNicht.map((x: string) => (
                    <p key={x} className="fi-tel-ri-nicht">{x}</p>
                  ))}
                </>
              )}
              {(richtlinie.text?.pflichten ?? []).length > 0 && (
                <>
                  <p className="fi-tel-ri-zwisch">Deine Zusagen</p>
                  {richtlinie.text.pflichten.map((pf: any) => (
                    <p key={pf.nr}><b>{pf.nr}. {pf.titel}.</b> {pf.text}</p>
                  ))}
                </>
              )}
              {richtlinie.text?.schlusssatz && <p>{richtlinie.text.schlusssatz}</p>}
              {richtlinie.text?.hinweisProtokoll && (
                <p className="fi-tel-ri-leise">{richtlinie.text.hinweisProtokoll}</p>
              )}
            </div>

            <label className="fi-tel-ri-haken">
              <input type="checkbox" checked={gelesen}
                     onChange={(e) => setGelesen(e.target.checked)} />
              <span>Ich habe die Richtlinie gelesen und verstanden.</span>
            </label>
            <input value={nameGetippt}
                   onChange={(e) => { setNameGetippt(e.target.value); setRiFehler(null); }}
                   placeholder="Dein vollständiger Name" aria-label="Vollständiger Name"
                   className="fi-tel-ri-name" autoComplete="name" />
            <button type="button" onClick={() => void richtlinieAnnehmen()}
                    disabled={!gelesen || nameGetippt.trim().length < 3}
                    className="fi-tel-ri-knopf">
              Annehmen und telefonieren
            </button>
            {/* Die Absage des Servers (z. B. falscher Name) — direkt unter dem
                Knopf, nicht mehr als `meldung` am Fuß des Geräts. */}
            {riFehler && <p className="fi-tel-ri-fehler" role="alert">{riFehler}</p>}
            <p className="fi-tel-ri-fuss">
              Festgehalten mit Zeitpunkt, Fassung {richtlinie.text?.version ?? "—"} und Gerätekennung.
            </p>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            DER NAME STEHT NUR EINMAL (31.08.2026)

            ── DER BEFUND (Videoauswertung) ────────────────────────────────
            „Der Kundenname steht im Gesprächsfenster zweimal."

            Diese Zeile stand ohne Zustandsbedingung da — also in JEDEM
            Zustand. Im Gespräch zeigt die große Ansicht den Namen ohnehin
            als `fi-tel-gross-name`; hier kam er ein zweites Mal darüber.

            Auf dem Wählbild ist er richtig (man will wissen, wen man
            anwählt), im Gespräch ist er doppelt. Also nur dort, wo die
            große Ansicht ihn NICHT zeigt.
            ══════════════════════════════════════════════════════════════ */}
        {kunde && zustand !== "waehlt" && zustand !== "klingelt" && zustand !== "gespraech" && !wem
          && !(nach && nummer === nach.nummer) && (
          <p className="fi-tel-kunde">{kunde.name}</p>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            „DU RUFST [NAME] AN" — VOR DEM WÄHLEN
            Der Satz steht hier und nicht in einer Meldung nach dem Verbinden.
            Eine Warnung, die kommt, wenn es schon klingelt, ist keine.
            Grün: bekannte Nummer. Gelb: unbekannt — dann muss die Zuordnung
            im Ergebnis-Schritt nachgeholt werden.
            ══════════════════════════════════════════════════════════════ */}
        {/* E-585 Nachtrag 3: nicht ein drittes Mal, wenn die Karte „Letztes Gespräch"
            denselben Menschen schon nennt (Wahlwiederholung). */}
        {wem && zustand === "bereit" && !(nach && nummer === nach.nummer) && (
          <p className="fi-tel-wem" data-unbekannt={wem.person || wem.firma ? undefined : "ja"}
             data-mehrdeutig={wem.mehrdeutig ? "ja" : undefined}>
            {wem.anzeige}
          </p>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            DAS MIKROFON — UNABHÄNGIG VON ALLEM ANDEREN
            Der Knopf stand zuerst INNERHALB des Wähl-Bereichs und war damit
            nur sichtbar, wenn Twilio eingerichtet ist. Zwei Fehler darin:
            Das Mikrofonrecht hat mit Twilio nichts zu tun, und ich konnte es
            lokal nicht prüfen, weil dort keine Zugangsdaten liegen.

            Jetzt steht er ganz oben. Wer das Panel öffnet, kann das Recht
            erteilen — während er den Kunden sucht, nicht in der Sekunde, in
            der er anrufen will.
            ══════════════════════════════════════════════════════════════════ */}
            {/* ── DAS MIKROFON, BEVOR ES DARAUF ANKOMMT ───────────────────
            Der Nutzer soll das Recht erteilen, während er den Kunden
            sucht — nicht in der Sekunde, in der er anrufen will. Wer
            erst beim Wählen gefragt wird, hat den Kunden im Kopf und
            klickt die Frage weg. */}
        {/* ══════════════════════════════════════════════════════════════════
            DER PEGELBALKEN — VOR DEM ERSTEN ANRUF
            „Der Kunde nimmt ab, aber es spricht niemand." Erlaubt heißt nicht,
            dass das Mikrofon liefert: stummes Headset, falsches Eingabegerät,
            Schalter am Kabel. Der Agent sagt „Test" und SIEHT, ob es ankommt —
            bevor ein Kunde in der Leitung ist.
            ══════════════════════════════════════════════════════════════════ */}
        {/* ── DIE SCHMALE PEGELZEILE STATT DES GANZEN KASTENS ─────────────
            Der Kasten (Gerätewahl + Sprechprobe + Hinweise) kostete auf
            375 px rund 100 px Höhe — mit ihm passte die Wählansicht nicht
            auf einen Bildschirm. Seit dem 24.08.2026 gilt das auf ALLEN
            Breiten (vorher nur am Handy): Auch am PC musste man mit dem
            offenen Kasten im Panel scrollen. Solange er nichts zu MELDEN
            hat (`mikMuss`), steht nur der Balken; ein Klick öffnet den
            vollen Kasten. Sperre, Warnungen und Probenpflicht erzwingen ihn
            weiterhin von selbst — die Sicherheitslogik ist unverändert. */}
        {/* ── DAS ZAHNRAD (24.08.2026) ─────────────────────────────────────
            Justin: „Mach ein Zahnrad, was als Einstellung gilt — und sowas wie
            [Mikrofon-Kasten] gehört weggeblendet und nur dort angezeigt. Wenn
            es notwendig ist, soll ein Link angezeigt werden, sowas wie ‚Mikro
            Zugriff erlauben', mit Klick darauf öffnet sich das dann in den
            Einstellungen."
            VORHER stand im Normalfall eine Pegelzeile über der Tastatur —
            eine Zeile, die im Alltag nichts sagt und trotzdem Platz und Blick
            kostet. NACHHER liegt alles hinter einem Zahnrad; sichtbar wird nur
            noch eine EINZEILIGE Warnung, wenn wirklich etwas nicht stimmt.
            Die Sicherheitslogik ist unverändert: `mikMuss` sperrt weiterhin
            das Anrufen, es zeigt sich jetzt nur kleiner. */}
        {mikrofon === "erlaubt" && zustand === "bereit" && !mikroAuf && mikMuss && (
          <button type="button" className="fi-tel-mik-warnung" onClick={() => setMikroAuf(true)}>
            <span className="fi-tel-mik-warnung-punkt" aria-hidden="true" />
            <span>
              {geraetFehler || probeFehler
                ? "Mikrofon prüfen — Einstellungen öffnen"
                : stummVerdacht ? "Kein Signal vom Mikrofon — Einstellungen öffnen"
                : "Mikrofon prüfen — Einstellungen öffnen"}
            </span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        )}
        {mikrofon === "erlaubt" && zustand === "bereit" && mikroAuf && (
          <div className="fi-tel-mik" data-stumm={stummVerdacht ? "1" : "0"}>
            <div className="fi-tel-pegel">
              <span className="fi-tel-pegel-marke">Mikrofon</span>
              <span className="fi-tel-pegel-bahn" aria-hidden="true">
                {/* scaleX statt width — siehe Pegelzeile oben. */}
                <span className="fi-tel-pegel-fuellung"
                      style={{ transform: `scaleX(${(pegel ?? 0) / 100})` }} />
              </span>
              <span className="fi-tel-pegel-text">{pegelText(pegel)}</span>
            </div>

            {/* ══════════════════════════════════════════════════════════════
                DIE WAND, NICHT DER HINWEIS (31.08.2026)

                Am 30.08. wurde hier ein Balken eingebaut. Das Video vom Anruf
                bei Nikita zeigt, warum das nicht genügt: Am Balken stand „sehr
                leise", der Balken war leer — und der Anruf ging trotzdem raus.

                Ein Hinweis, der einen Fehler nur BESCHREIBT, wird im Arbeitsfluss
                überlesen. Wer sechzig Gespräche am Tag führt, liest keine
                Randnotiz, er drückt den grünen Knopf.

                Deshalb ist der Knopf jetzt GESPERRT (siehe `stummVerdacht`) —
                und daneben stehen die zwei Wege heraus, statt nur der Vorwurf.
                ══════════════════════════════════════════════════════════════ */}
            {stummVerdacht && (
              <p className="fi-tel-mik-warnung" role="alert">
                <b>Dein Mikrofon liefert kein Signal</b> — der Kunde würde dich
                nicht hören. Anrufen ist gesperrt, bis etwas ankommt.
              </p>
            )}
            {geraetFehler && <p className="fi-tel-mik-warnung" role="alert">{geraetFehler}</p>}

            {/* ── DIE PROBENPFLICHT BEIM ERSTEN MAL (31.08.2026) ─────────
                Ein leerer Balken zeigt nur den einen Fall: Das Mikrofon liefert
                NICHTS. Es gibt einen zweiten, den kein Balken zeigt — der Ton
                geht in ein anderes Gerät als in die Telefonie, oder er ist zu
                leise, um am anderen Ende anzukommen. Beides sieht am Balken
                gesund aus. Nur das eigene Ohr entscheidet das. */}
            {probePflicht && !stummVerdacht && (
              <p className="fi-tel-mik-hinweis">
                <b>Tipp: einmal die Sprechprobe.</b> Wenn du dich selbst hörst,
                kommt dein Ton auch beim Kunden an. Freiwillig — anrufen geht auch so.
              </p>
            )}

            {/* ── (i) GERÄTEWAHL ─────────────────────────────────────────
                Bis zum 31.08.2026 gab es sie NICHT: `getUserMedia({audio:true})`
                und das SDK nahmen beide den Browser-Standard. Wer ein stummes
                Standardgerät hatte, konnte in der Anwendung nichts dagegen tun.
                Die Wahl wird je Mitarbeiter gemerkt und beim Anruf über
                `d.audio.setInputDevice` an Twilio übergeben. */}
            {geraete.length > 0 && (
              <label className="fi-tel-mik-wahl">
                <span>Eingabegerät</span>
                <select
                  value={geraetId ?? ""}
                  onChange={(e) => {
                    const v = e.target.value || null;
                    setGeraetId(v);
                    geraetSpeichern(stand?.agentId, v);
                    setProbe("aus");
                    setProbeFehler(null);
                  }}
                >
                  <option value="">Standard des Browsers</option>
                  {geraete.map((g) => (
                    <option key={g.deviceId} value={g.deviceId}>{g.label}</option>
                  ))}
                </select>
              </label>
            )}
            {/* E-585 Nachtrag 9: der Lautsprecher (Headset, Boxen) — nur wo der Browser die Wahl kann. */}
            {lautsprecher.length > 1 && !!geraet.current?.audio?.isOutputSelectionSupported && (
              <label className="fi-tel-mik-wahl fi-tel-lautsprecher">
                <span>Lautsprecher</span>
                <select value={lautsprecherId}
                        onChange={(e) => {
                          const v = e.target.value;
                          setLautsprecherId(v);
                          try { if (v) localStorage.setItem("fiaon-tel-lautsprecher", v); else localStorage.removeItem("fiaon-tel-lautsprecher"); } catch { /* egal */ }
                          const a = geraet.current?.audio;
                          try {
                            void a?.speakerDevices?.set?.(v || "default")?.catch?.(() => {});
                            void a?.ringtoneDevices?.set?.(v || "default")?.catch?.(() => {});
                          } catch { /* Standard */ }
                        }}>
                  <option value="">Standard des Browsers</option>
                  {lautsprecher.map((g) => <option key={g.deviceId} value={g.deviceId}>{g.label}</option>)}
                </select>
              </label>
            )}

            {/* ── (ii) SPRECHPROBE ────────────────────────────────────────
                Der einzige Beweis, den ein Mensch ohne Messtechnik führen kann:
                Wer sich selbst hört, ist sendebereit. Ein Balken kann man
                falsch deuten; die eigene Stimme nicht. */}
            <div className="fi-tel-mik-probe">
              <button type="button" onClick={() => void sprechprobe()}
                      disabled={probe === "laeuft" || probe === "spielt"}
                      className="fi-tel-mik-probe-knopf">
                {probe === "laeuft" ? "Sag einen Satz … (2 s)"
                  : probe === "spielt" ? "Wird abgespielt …"
                  : probe === "fertig" ? "Noch einmal prüfen"
                  : "Sprechprobe"}
              </button>
              <span className="fi-tel-mik-probe-text">
                {probe === "laeuft" ? "Ich nehme zwei Sekunden auf."
                  : probe === "spielt" ? "Hörst du dich selbst? Dann bist du sendebereit."
                  : probe === "fertig" ? "Wenn du dich gehört hast, ist alles in Ordnung."
                  : "Zwei Sekunden aufnehmen und sofort abspielen."}
              </span>
            </div>
            {probeFehler && <p className="fi-tel-mik-warnung">{probeFehler}</p>}
            {/* Zuklappen nur, wenn der Kasten nichts melden muss — eine
                Warnung, die man wegklappen kann, ist keine. (Seit 24.08.2026
                auch am Rechner: Dort ist die Zeile jetzt der Normalfall.) */}
            {!mikMuss && (
              <button type="button" className="fi-tel-mik-zu-knopf"
                      onClick={() => setMikroAuf(false)}>
                Einklappen
              </button>
            )}
          </div>
        )}

        {mikrofon !== "erlaubt" && (
          <button type="button"
                  onClick={async () => {
                    try {
                      // Auch die ERSTMALIGE Erlaubnis über das gewählte Gerät:
                      // Sonst fragt der Browser die Freigabe für den Standard ab,
                      // und der Agent erteilt sie für ein Mikrofon, das er nicht
                      // benutzen will. Beim ersten Mal ist `geraetId` ohnehin
                      // leer — dann verhält es sich wie vorher.
                      const st = await navigator.mediaDevices.getUserMedia(tonAuflagen(geraetId));
                      for (const t of st.getTracks()) t.stop();
                      setMikrofon("erlaubt");
                      setMeldung(null);
                    } catch (e) {
                      setMikrofon("verweigert");
                      setMeldung(mikrofonGrund(e));
                      void fehlerMelden("mikrofon-knopf", e);
                    }
                  }}
                  className="fi-tel-mikrofon" data-stand={mikrofon}>
            <span className="fi-tel-mikrofon-marke" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Z" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="fi-tel-mikrofon-titel">
            {mikrofon === "verweigert" ? "Mikrofon ist gesperrt" : "Mikrofon erlauben"}
              </span>
              <span className="fi-tel-mikrofon-text">
            {mikrofon === "verweigert"
                  ? "Ohne Mikrofon kann dich niemand hören. Erlaube es im Browser und tippe hier erneut."
                  : "Einmal antippen, damit der Browser fragt. Ohne Freigabe kann kein Anruf aufgebaut werden."}
              </span>
            </span>
          </button>
        )}


        {/* ── Nicht eingerichtet ──────────────────────────────────────── */}
        {!stand.bereit && (
          <div className="fi-tel-karte">
            <span className="fi-tel-karte-marke" aria-hidden="true"><MarkeHoerer size={22} /></span>
            <p className="fi-tel-karte-titel">Noch nicht freigeschaltet</p>
            <p className="fi-tel-karte-text">{stand.hinweis}</p>
          </div>
        )}
        {stand.bereit && stand.testkonto && (
          <p className="fi-tel-karte-text" style={{ textAlign: "center", padding: "18px 0" }}>
            Testkonten können nicht telefonieren.
          </p>
        )}

        {/* ── Wählen ──────────────────────────────────────────────────── */}
        {stand.bereit && !stand.testkonto && zustand === "bereit" && !richtlinie?.offen && (
          <div className="fi-tel-waehlen">
            {karteNach}
            {/* ══════════════════════════════════════════════════════════════
                DER TAGESSTAND DER NUMMER — DEZENT, UND OHNE FOLGEN

                Er erscheint erst ab der Schwelle und sagt ausdrücklich, dass
                weitergearbeitet werden kann. Grau, keine Farbe, kein Symbol:
                Wer hier eine Warnfarbe sieht, hört auf zu wählen — und genau
                das soll nicht passieren.

                Rot ist Fehlern vorbehalten; hier ist kein Fehler. Die
                Dringlichkeit gehört dem Betreiber (Diagnose + Mail), nicht dem
                Menschen am Telefon.
               ══════════════════════════════════════════════════════════════ */}
            {stand.kontingent?.hinweis && (
              /* E-585 Nachtrag 9: Aussehen in softphone.css (vorher blaue Inline-Farben, 11,5 px). */
              <p data-fiaon="anruf-tagesstand" className="fi-tel-tagesstand">
                {stand.kontingent.hinweis}
              </p>
            )}

            {/* ── DER NÄCHSTE AUS DER LISTE — ENTFERNT (24.08.2026) ────────
                Justin: „NÄCHSTER AUS DEINER LISTE / Paula Muster-Heiss /
                Anderen wählen — WEG bitte."
                Der Kasten wiederholte den Namen, der zwei Zeilen darüber schon
                als Überschrift stand, und trug einen Knopf, den man in der
                Wählansicht nicht braucht: Wer jemand anderen will, tippt die
                Nummer oder sucht. Unter dem Anrufknopf steht weiterhin
                „Anderen Kunden wählen" — einmal reicht. */}

            {/* ── DIE NUMMERNZEILE ────────────────────────────────────────
                Die Löschtaste steht NEBEN der Nummer, nicht mehr als
                schwebender Knopf unten rechts an der Tastatur: Dort lag sie
                über der #-Taste — am Handy ein Verklick-Herd, und auf dem
                Gerät verdeckte sie eine Taste. Gelöscht wird dasselbe wie
                vorher: die letzte Ziffer. */}
            <div className="fi-tel-nummernzeile">
              <input value={nummer} onChange={(e) => setNummer(e.target.value)}
                     inputMode="tel" placeholder="Nummer oder Name" aria-label="Rufnummer oder Name"
                     className="fi-tel-anzeige" />
              {nummer.length > 0 && (
                <button type="button" className="fi-tel-loeschen"
                        onClick={() => setNummer((n) => n.slice(0, -1))}
                        aria-label="Letzte Ziffer löschen">
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 5H9.5L3 12l6.5 7H20a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1Z" />
                    <path d="m12 9.5 5 5M17 9.5l-5 5" />
                  </svg>
                </button>
              )}
            </div>

            {/* ── E-585 Nachtrag 9: NAMEN TIPPEN = KUNDEN FINDEN ──────────────────
                Buchstaben im Feld suchen Kunden, Global-Klienten und Firmen (nur mit Nummer).
                Ein Tipp setzt Nummer und Kunde — dann nur noch „Anrufen“. */}
            {suche.trim().length >= 2 && (
              <div className="fi-tel-suche" role="listbox" aria-label="Treffer" data-fiaon="tel-suche">
                {treffer.filter((t: any) => String(t?.nummer || "").trim()).map((t: any) => (
                  <button key={`${t.personId ?? "f"}-${t.firmaId ?? ""}-${t.nummer}`} type="button" role="option"
                          aria-selected="false" className="fi-tel-suche-zeile"
                          onClick={() => {
                            setNummer(String(t.nummer));
                            setKunde(t.personId ? { personId: Number(t.personId), name: String(t.name) } : null);
                            setRufZiel(null);
                          }}>
                    <span className="fi-tel-suche-name">{t.name}</span>
                    {t.art && <span className="fi-tel-suche-art">{t.art}</span>}
                    <span className="fi-tel-suche-nr">{t.nummer}</span>
                  </button>
                ))}
                {!treffer.some((t: any) => String(t?.nummer || "").trim()) && (
                  <p className="fi-tel-suche-leer">Kein Treffer mit Telefonnummer.</p>
                )}
              </div>
            )}

            {/* In der Ecke (am Rechner nach einem Gespräch) die kleine Tastatur —
                so passen Karte, Nummer und grüner Knopf ohne Rollen hinein. */}
            <FiaonTastatur klein={eckig && !schmal} onZiffer={(z) => setNummer((n) => n + z)} />

            {/* ── DER FUSS DER WÄHLANSICHT ────────────────────────────────
                Pflichtsatz und Anrufknopf. Am Handy pinnt sich dieser Block
                mit margin-top:auto an die Unterkante — der grüne Knopf liegt
                damit immer in der Daumenzone, egal wie viel darüber steht. */}
            <div className="fi-tel-wahl-fuss">
            {/* ── DER PFLICHTSATZ ─────────────────────────────────────────
                Er steht ÜBER dem Anrufknopf, nicht darunter und nicht in
                einem Hinweisfeld. Wer ihn vergisst, macht sich nach
                § 201 StGB persönlich strafbar — das ist keine Zeile für
                das Kleingedruckte.

                ── ALS AUFKLAPPER (24.08.2026, Plan §4/§11) ────────────────
                VORHER stand der volle Satz immer offen — am PC einer der
                Blöcke, an denen die Wählansicht über die Panelhöhe wuchs.
                NACHHER ist er ein <details>: Am Rechner zu (die Marke
                „Zu Beginn sagen" bleibt sichtbar, ein Klick zeigt den
                Wortlaut), am Handy wie bisher offen — dort passte er schon.
                Klasse und Platz über dem grünen Knopf sind unverändert. */}
            {richtlinie?.hinweisSatz && (
              <details className="fi-tel-pflichtsatz">
                {/* E-585 Nachtrag 3: EINE Zeile — Marke und Wortlaut stehen in der
                    summary (abgeschnitten, wenn zu lang); ein Tipp zeigt ihn ganz. */}
                <summary>
                  <span className="fi-tel-pflichtsatz-marke">Zu Beginn sagen</span>
                  <span className="fi-tel-pflichtsatz-satz">„{richtlinie.hinweisSatz}“</span>
                </summary>
              </details>
            )}

            {/* ══════════════════════════════════════════════════════════════
                DER KNOPF IST GESPERRT, WENN DAS MIKROFON NICHTS LIEFERT

                ── DER BEFUND (Videoauswertung, 31.08.2026) ────────────────
                Am Pegelbalken stand „sehr leise", der Balken war leer — und der
                Anruf ging trotzdem raus. Der Balken vom 30.08. war ein HINWEIS,
                und ein Hinweis im Arbeitsfluss wird überlesen. Wer sechzig
                Gespräche am Tag führt, drückt den grünen Knopf.

                Die Sperre kostet einen Anruf, der ohnehin nichts geworden wäre —
                und spart dem Kunden das Erlebnis „nimmt ab, keiner spricht", das
                unsere Nummer bei ihm verbrennt.

                `title` nennt den Grund: Ein gesperrter Knopf ohne Begründung
                wird als Fehler der Anwendung gemeldet, nicht als Hinweis gelesen.
                ══════════════════════════════════════════════════════════════ */}
            {/* ── E-585 Nachtrag 11: DIE MELDUNG STEHT AM KNOPF ────────────────────
                Justin 18.12.: „Wenn ich auf Anrufen klick, verschwindet das Telefon für eine Millisekunde und kommt
                wieder.“ Der Server hatte die Nummer abgelehnt — die Begründung stand unten, außerhalb des Bildes.
                Jetzt steht sie direkt über dem Anrufknopf und wird ins Bild geholt. */}
            {meldung && zustand === "bereit" && (
              <p className="fi-tel-meldung fi-tel-meldung-knopf" role="alert" data-fiaon="tel-meldung"
                 ref={(el) => { el?.scrollIntoView?.({ block: "nearest" }); }}>
                {meldung}
              </p>
            )}
            {/* ── E-585 Nachtrag 9: VON WELCHER NUMMER RUFE ICH AN? ───────────────
                „Automatisch“ = die günstigste passende Hotline (DE-Kunde → 089, UK → London, USA → Miami).
                Jede eigene Hotline ist wählbar; der Preis je Minute kommt live von Twilio. Wird es teurer,
                steht es darunter. Die Wahl bleibt gemerkt. */}
            {absenderInfo && absenderInfo.fuer === nummer && absenderInfo.liste.length > 1 && (() => {
              const liste = absenderInfo.liste;
              const preise = liste.map((o) => o.preis).filter((x): x is number => x != null);
              const billigst = preise.length ? Math.min(...preise) : null;
              const manuell = absenderWahl !== "auto" ? liste.find((o) => o.tel === absenderWahl) : undefined;
              const gew = manuell ?? liste.find((o) => o.tel === absenderInfo.empfohlen) ?? liste[0];
              const preisText = (x: number | null) => x == null ? "" : x < 0.01 ? "unter 0,01 $/Min" : `${x.toFixed(2).replace(".", ",")} $/Min`;
              const teurer = gew.preis != null && billigst != null && gew.preis > billigst * 1.2;
              const waehle = (wert: string) => {
                setAbsenderWahl(wert);
                try { localStorage.setItem("fiaon-tel-absender", wert); } catch { /* nur für diese Sitzung */ }
                setAbsenderOffen(false);
              };
              return (
                <div className="fi-tel-absender" data-fiaon="absender">
                  <button type="button" className="fi-tel-absender-knopf" aria-expanded={absenderOffen}
                          onClick={() => setAbsenderOffen((v) => !v)}>
                    <span className="fi-tel-absender-marke">Anrufen als</span>
                    <span className="fi-tel-absender-land">{gew.landDe}</span>
                    <span className="fi-tel-absender-nr">{gew.anzeige}</span>
                    {gew.preis != null && <span className="fi-tel-absender-preis">{preisText(gew.preis)}</span>}
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                  </button>
                  {absenderOffen && (
                    <div className="fi-tel-absender-liste" role="listbox" aria-label="Absendernummer">
                      <button type="button" role="option" aria-selected={absenderWahl === "auto"}
                              className="fi-tel-absender-zeile" data-gewaehlt={absenderWahl === "auto" ? "1" : "0"}
                              onClick={() => waehle("auto")}>
                        <span className="fi-tel-absender-land">Automatisch</span>
                        <span className="fi-tel-absender-nr">günstigste passende Nummer</span>
                      </button>
                      {liste.map((o) => (
                        <button key={o.tel} type="button" role="option" aria-selected={absenderWahl === o.tel}
                                className="fi-tel-absender-zeile" data-gewaehlt={absenderWahl === o.tel ? "1" : "0"}
                                data-teurer={o.preis != null && billigst != null && o.preis > billigst * 1.2 ? "1" : "0"}
                                onClick={() => waehle(o.tel)}>
                          <span className="fi-tel-absender-land">{o.landDe}</span>
                          <span className="fi-tel-absender-nr">{o.anzeige}</span>
                          <span className="fi-tel-absender-preis">{preisText(o.preis)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {teurer && (
                    <p className="fi-tel-absender-hinweis" role="note">
                      Mit dieser Nummer kostet die Minute {preisText(gew.preis)} statt {preisText(billigst)}.
                    </p>
                  )}
                </div>
              );
            })()}
            <button type="button" onClick={() => void waehlen()}
                    disabled={nummer.length < 4 || mikrofon === "verweigert"
                              || stummVerdacht || /[a-zA-ZäöüÄÖÜß]/.test(nummer)}
                    title={stummVerdacht
                      ? "Dein Mikrofon liefert kein Signal — der Kunde würde dich nicht hören."
                      : undefined}
                    className="fi-tel-gruen">
              {/* Zwei Sperrgründe, zwei Aufschriften. „Mikrofon prüfen" bei
                  einem stummen Gerät wäre bei fehlender Probe falsch: Das Gerät
                  ist in Ordnung, es fehlt nur der Nachweis. Ein Knopf, der den
                  falschen Grund nennt, schickt jemanden auf die falsche Suche. */}
              <MarkeHoerer size={19} />{" "}
              {/* 24.08.2026: VORHER stand auch ohne Nummer „Anrufen" auf dem
                  gesperrten Knopf — er sah aus, als sei er kaputt. NACHHER
                  sagt jeder Sperrgrund, was fehlt. */}
              {stummVerdacht ? "Mikrofon prüfen"
                : /[a-zA-ZäöüÄÖÜß]/.test(nummer) ? "Treffer wählen"
                : nummer.length < 4 ? "Nummer eingeben"
                : "Anrufen"}
            </button>
            {/* ── E-585: ÜBER MEIN HANDY ─────────────────────────────────────
                Der zweite Weg: Die Plattform ruft erst dein Handy, dann den
                Kunden — mit der FIAON-Nummer. Kein Mikrofon, keine Sprechprobe
                nötig; Ton wie ein normales Handygespräch. Ohne hinterlegte
                Nummer führt der Knopf ins Profil. */}
            {/* E-585 Nachtrag 3: die zwei Nebenwege als EINE Zeile nebeneinander. */}
            <div className="fi-tel-nebenzeile">
              {stand.handy ? (
                <button type="button" onClick={() => void ueberHandy()} disabled={nummer.length < 4}
                        data-fiaon="ueber-handy" className="fi-tel-neben">
                  Über mein Handy
                </button>
              ) : (
                <button type="button" onClick={() => { setOffen(false); navigiere("/agent/more/profil"); }}
                        data-fiaon="ueber-handy-einrichten" className="fi-tel-neben"
                        title="Über mein Handy anrufen — dafür einmal die Handynummer im Profil eintragen">
                  Handy eintragen
                </button>
              )}
              {/* ── E-585: LEITUNGSTEST ─────────────────────────────────────
                  Ein Probeanruf an die eigene Plattform: Man hört die Hotline-
                  Ansage, danach steht in einem Satz, ob die Leitung trägt. */}
              <button type="button" onClick={() => void leitungTesten()} disabled={leitung?.stand === "laeuft"}
                      data-fiaon="leitungstest" className="fi-tel-neben">
                {leitung?.stand === "laeuft" ? "Test läuft …" : "Leitungstest"}
              </button>
            </div>
            {kunde && (
              <button type="button" onClick={() => { setKunde(null); setRufZiel(null); setNummer(""); }}
                      className="fi-tel-anderer">
                Anderen Kunden wählen
              </button>
            )}
            {leitung && (
              <p data-fiaon="leitungstest-ergebnis" data-gut={leitung.gut ? "1" : "0"} role="status"
                 className="fi-tel-leitung">
                {leitung.text}
              </p>
            )}
            </div>
            {listeAnrufe}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            NUR EINE HAUPTANSICHT — UND ZWAR NACHWEISLICH (31.08.2026)

            ── DER BEFUND (Videoauswertung) ────────────────────────────────
            „Beim Wechsel Gespräch → Ergebnis werden beide Ansichten
            gleichzeitig gezeichnet (Namen/Zahlen doppelt, unlesbar)."

            Die Blöcke schließen sich über `zustand === …` eigentlich aus. Genau
            das ist die Falle: Es SIEHT aus wie eine Garantie, ist aber nur eine
            Übereinkunft zwischen vier verstreuten Bedingungen. Wer eine fünfte
            Ansicht dazwischensetzt und die Bedingung falsch abschreibt, erzeugt
            wieder zwei gleichzeitige Ansichten — und niemand merkt es, weil kein
            Prüfstand darauf sieht.

            `data-ansicht` macht die Ansicht MESSBAR: Der Browsertest zählt die
            Knoten mit diesem Merkmal, und mehr als einer ist ein Fehlschlag.
            Eine Regel, die man nachzählen kann, hält.
            ══════════════════════════════════════════════════════════════════ */}
        {/* ══════════════════════════════════════════════════════════════════
            DIE GESPRÄCHSANSICHT IN DREI ZONEN (23.08.2026)

            Oben der KUNDENKONTEXT (wer, Nummer, Paket/Stand, Akte-Link),
            in der Mitte die STATUSANZEIGE (große Uhr, Hinweise, Warnungen),
            unten die BEDIENLEISTE (Stumm/Tastatur/Notiz, darunter — mit
            Abstand, gegen Verklicken — der große rote Auflegen-Knopf).
            Am Handy pinnt sich die Leiste in die Daumenzone; nichts rollt.
            Alle Handler sind unverändert die von vorher.
            ══════════════════════════════════════════════════════════════════ */}
        {(zustand === "waehlt" || zustand === "klingelt" || zustand === "gespraech") && (
          <div className="fi-tel-gespraech"
               data-ansicht="gespraech" data-zustand={zustand} data-gehalten={gehalten != null ? "1" : "0"}>
            {/* ── Zone 1: Kundenkontext ─────────────────────────────────── */}
            <div className="fi-tel-kontext">
              <p className="fi-tel-gross-name" data-rolle="kundenname">{werName}</p>
              {werName !== nummer && <p className="fi-tel-nummer">{nummer}</p>}
              {(cockpitDaten?.paket || cockpitDaten?.zahlungsstand || cockpitDaten?.kundeSeit || kunde || werFirma) && (
                <div className="fi-tel-kontext-zeile">
                  {werFirma && <span className="fi-tel-chip" data-rolle="firma">{werFirma}</span>}
                  {cockpitDaten?.paket && <span className="fi-tel-chip">{cockpitDaten.paket}</span>}
                  {cockpitDaten?.zahlungsstand && (
                    <span className="fi-tel-chip fi-tel-chip-leise">{cockpitDaten.zahlungsstand}</span>
                  )}
                  {cockpitDaten?.kundeSeit && (
                    <span className="fi-tel-chip fi-tel-chip-leise">Kunde seit {cockpitDaten.kundeSeit}</span>
                  )}
                  {/* Die Akte im SELBEN Tab (09.09.2026, E-169): Das Telefon
                      hängt jetzt an der App, nicht an der Seite — ein
                      Seitenwechsel legt nicht mehr auf. Am Handy ist derselbe
                      Tab der einzige Weg, bei dem Gespräch und Akte zusammen
                      bleiben (vorher: neuer Tab, als Notlösung gegen den
                      Aufräum-Effekt). Strg/Cmd-Klick öffnet weiter einen
                      neuen Tab.
                      E-611: nicht im Anruf von der Anrufseite — der Lead steht dort schon
                      offen, und der Link führte aus dem Chefbüro hinaus. */}
                  {kunde && !ausDialer && (
                    <a className="fi-tel-akte"
                       href={`/agent/kunden?person=${kunde.personId}`}
                       onClick={(e) => {
                         if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                         e.preventDefault();
                         // Auf Pipeline/Bestand wohnt die Akte-Lade schon: dort per
                         // Ereignis öffnen (die Seite liest ?person= nur beim Aufbau).
                         // Von jeder anderen Seite: hinnavigieren, die Seite liest
                         // ?person= beim Aufbau. Am Handy geht das Gerät dabei zur
                         // Pille — sonst läge es über der Akte.
                         if (/^\/agent\/(kunden|pipeline|bestand)$/.test(window.location.pathname)) {
                           window.dispatchEvent(new CustomEvent("fiaon-akte-oeffnen", { detail: { personId: kunde.personId } }));
                         } else {
                           navigiere(`/agent/kunden?person=${kunde.personId}`);
                         }
                         if (schmal) setOffen(false);
                       }}>
                      Akte öffnen
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* ── Zone 2: Statusanzeige ─────────────────────────────────── */}
            <div className="fi-tel-mitte">
            {/* Die Uhr läuft NUR im Gespräch. Im klingelnden Zustand stand hier
                bis zum 31.08.2026 „00:00" mit laufendem Timer — der Agent hielt
                die Leitung für offen und sprach ins Freizeichen. */}
            <p className="fi-tel-uhr">{zustand === "gespraech" ? dauerText(sekunden) : "···"}</p>
            {/* E-585 Nachtrag 9: gehalten — wie lange, und was der Kunde gerade hört. */}
            {gehalten != null && zustand === "gespraech" && (
              <p className="fi-tel-gehalten" role="status" data-fiaon="gehalten">
                Gehalten · {dauerText(Math.max(0, Math.floor((Date.now() - gehalten) / 1000)))}
                {" — "}{halteOhneMusik ? "du bist stumm, du hörst den Kunden (Warteschleife geht in diesem Browser nicht)" : "der Kunde hört die Warteschleife, du hörst ihn weiter"}
              </p>
            )}

            {/* ══════════════════════════════════════════════════════════════
                DER HINWEIS IM KLINGELNDEN ZUSTAND

                Er steht hier und nicht als Meldung nach dem Verbinden: Wer
                schon gesprochen hat, dem hilft der Hinweis nicht mehr.
                ══════════════════════════════════════════════════════════════ */}
            {zustand === "klingelt" && (
              <p className="fi-tel-klingelt-hinweis">
                Warte, bis der Kunde abhebt — sprich nicht ins Freizeichen.
              </p>
            )}
            {zustand === "waehlt" && !bruecke && (
              <p className="fi-tel-klingelt-hinweis">Verbinde …</p>
            )}
            {/* E-585: der Stand des Gesprächs über das Handy */}
            {bruecke && (
              <p className="fi-tel-klingelt-hinweis" data-fiaon="bruecke-stand">
                {zustand === "waehlt"
                  ? `Dein Handy klingelt${bruecke.handyEnde ? ` (…${bruecke.handyEnde})` : ""}. Nimm ab und drück die 1.`
                  : zustand === "klingelt" ? "Dein Handy ist verbunden — der Kunde wird angerufen."
                  : "Das Gespräch läuft über dein Handy. Stummschalten und Lautstärke am Handy."}
              </p>
            )}
            </div>

            {/* ══════════════════════════════════════════════════════════════
                DIE STAMMDATEN WÄHREND DES GESPRÄCHS

                ── DER BEFUND (11.08.2026) ────────────────────────────────────
                Ein Agent: „Während des Anrufs kann ich die Stammdaten und
                Kundendetails nicht vernünftig einsehen."

                Er hat recht: Hier stand nur Name, Dauer und Nummer. Wer am
                Telefon gefragt wird „welches Paket habe ich denn gebucht?",
                musste das Gespräch verlassen.

                Jetzt steht das Wichtigste da — Paket, offener Betrag,
                Verwendungszweck. Eingeklappt, damit die große Uhr bleibt: Wer
                sie braucht, tippt einmal.
                ══════════════════════════════════════════════════════════════ */}
            {/* ══════════════════════════════════════════════════════════════
                DIE WARNUNG IM GESPRÄCH (30.08.2026)
                Zehn Sekunden Stille am Eingang sind im laufenden Gespräch kein
                Zufall. Kürzer wäre ein Fehlalarm bei jeder Sprechpause; länger
                hätte der Kunde schon aufgelegt.
                ══════════════════════════════════════════════════════════════ */}
            {/* Acht Sekunden (WARNUNG_NACH_SEKUNDEN), nicht zehn: Der Wert steht
                jetzt in fiaon-mikrofon.ts neben der Sperrschwelle, damit beide
                nicht auseinanderlaufen. Und nur im GESPRÄCH — im klingelnden
                Zustand spricht niemand, da wäre die Warnung ein Fehlalarm. */}
            {zustand === "gespraech" && gehalten == null && stilleSek >= WARNUNG_NACH_SEKUNDEN && (
              <div className="fi-tel-stillwarnung" role="alert">
                <b>Der Kunde hört dich vermutlich nicht.</b> Seit {Math.floor(stilleSek)} Sekunden
                kommt an deinem Mikrofon nichts an. Prüfe den Stummschalter am Headset
                und das Eingabegerät.
              </div>
            )}

            {kunde && !ausDialer && (() => {
              // DIE WAND: Es werden nur Daten gezeigt, die zu DIESEM Kunden
              // gehören. Solange die Kennung nicht übereinstimmt, steht
              // „Wird geladen …" da — nie die Daten des vorigen Gesprächs.
              // Fremde Stammdaten am Telefon sind schlimmer als eine Lücke:
              // Der Agent liest dem Menschen dessen eigene Angaben falsch vor.
              const daten = gespraechsDaten && gespraechsDaten.personId === kunde.personId
                ? gespraechsDaten.kunde
                : null;
              return (
              /* ══════════════════════════════════════════════════════════════
                 AUFGEKLAPPT, WENN EIN STARTGESPRÄCH LÄUFT (21.08.2026)

                 Für einen Verkäufer ist die Nummer die Hauptsache und die
                 Kundendaten ein Nachschlagewerk — deshalb war der Block
                 zugeklappt. Für ein Startgespräch ist es umgekehrt: Der Kunde
                 hat bezahlt, und das Gespräch beginnt mit seinem Stand. Wer
                 dafür erst aufklappen muss, sieht ihn nicht.
                 ══════════════════════════════════════════════════════════════ */
              <details className="fi-tel-daten" open={!!daten?.termin}>
                <summary>Kundendaten</summary>
                {!daten && !datenFehler && <p className="fi-tel-daten-laedt">Wird geladen …</p>}
                {/* Der Grund, warum nichts da ist — statt „Wird geladen …" bis
                    zum Auflegen. */}
                {!daten && datenFehler && (
                  <p className="fi-tel-daten-fehler" role="alert">{datenFehler}</p>
                )}
                {daten && (
                  <>
                    <div className="fi-tel-daten-raster">
                      {([
                        ["Kunde", daten.name],
                        ["Paket", daten.paket || daten.buchungen?.map((b: any) =>
                          `${b.bezeichnung}${b.bezahlt ? " (bezahlt)" : ""}`).join(", ")],
                        ["Zahlung", daten.zahlungsstand],
                        ["Offen", daten.offenCents
                          ? `${(daten.offenCents / 100).toFixed(2).replace(".", ",")} €` : null],
                        ["SCHUFA", daten.schufaStand],
                        ["Offene Punkte", daten.offenePunkte?.length
                          ? daten.offenePunkte.join(", ") : "keine"],
                        ["Verwendungszweck", daten.verwendungszweck],
                        ["E-Mail", daten.email],
                        ["Ort", daten.ort],
                        ["Kunde seit", daten.kundeSeit],
                      ] as const).filter(([, w]) => w).map(([t, w]) => (
                        <div key={t}>
                          <span className="fi-tel-daten-marke">{t}</span>
                          <span className="fi-tel-daten-wert">{w}</span>
                        </div>
                      ))}
                    </div>
                    {/* ══════════════════════════════════════════════════════
                        „GESPRÄCH FÜHREN" — DIE SIEBEN SCHRITTE IM ANRUF

                        Das Cockpit gab es nur auf /agent/startgespraeche, und
                        zwar nur über die Termin-Karte. Wer aus dem Telefon
                        heraus arbeitete — also genau während des Gesprächs —
                        kam nicht hin und führte es aus dem Gedächtnis.
                        ══════════════════════════════════════════════════════ */}
                    {daten.termin && (
                      <button type="button" onClick={() => { setCockpitFest(cockpitDaten); setCockpitOffen(true); }}
                              data-fiaon="cockpit-oeffnen"
                              className="fi-tel-cockpit">
                        Gespräch führen — die 7 Schritte
                        {daten.termin.vertretung ? " (Vertretung)" : ""}
                      </button>
                    )}
                  </>
                )}
              </details>
              );
            })()}

            {!ohneAufnahme ? (
              <button type="button" onClick={() => void aufnahmeStoppen()} className="fi-tel-widerspruch">
                Ohne Aufzeichnung fortsetzen
              </button>
            ) : (
              <p className="fi-tel-ohne-marke">Aufzeichnung beendet — auf Kundenwunsch</p>
            )}

            {/* ── DIE NOTIZ WÄHREND DES GESPRÄCHS ────────────────────────
                „Notizfeld griffbereit" — sie schreibt in denselben `notiz`-
                Zustand, den `dokumentieren` seit jeher mitsendet
                (`notiz: notiz.trim() || null`). Kein zweiter Speicherweg.
                Auf dem Rechner ein Feld über der Leiste, am Handy eine
                eigene Vollbild-Ansicht (nichts rollt). */}
            {gnotizOffen && !schmal && (
              <div className="fi-tel-gnotiz">
                <textarea value={notiz} onChange={(e) => setNotiz(e.target.value)}
                          rows={3} autoFocus
                          placeholder="Notiz zum Gespräch — geht mit dem Ergebnis in die Akte."
                          aria-label="Notiz zum Gespräch"
                          className="fi-tel-notiz" />
                <p className="fi-tel-notiz-fuss">Bleibt stehen und wird mit dem Ergebnis gespeichert.</p>
              </div>
            )}

            {/* ── Zone 3: Bedienleiste ───────────────────────────────────
                Auflegen steht ALLEIN unter der Reihe, groß und rot, mit
                Abstand — wer Stumm oder Tastatur will, kann nicht aus
                Versehen auflegen. */}
            <div className="fi-tel-leiste">
              <div className="fi-tel-dreier">
                <button type="button" onClick={stummSchalten} disabled={!!bruecke}
                        className="fi-tel-rund" data-an={stumm ? "1" : "0"} aria-label="Stumm"
                        title={stumm ? "Stummschaltung aufheben" : "Stummschalten"}>
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Z" />
                    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                    {stumm && <path d="m4 4 16 16" />}
                  </svg>
                  <span className="fi-tel-rund-wort">{stumm ? "Stumm an" : "Stumm"}</span>
                </button>
                <button type="button" onClick={() => setTastenOffen((t) => !t)}
                        className="fi-tel-rund" data-an={tastenOffen ? "1" : "0"} aria-label="Tastatur"
                        title="Wähltastatur für Sprachmenüs">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
                      <circle key={`${r}-${c}`} cx={6 + c * 6} cy={5 + r * 6} r="1.5" />
                    )))}
                  </svg>
                  <span className="fi-tel-rund-wort">Tastatur</span>
                </button>
                {/* E-585 Nachtrag 9: HALTEN — Kunde hört die Warteschleife und dich nicht; du hörst ihn weiter. Derselbe Knopf holt ihn zurück. */}
                <button type="button" onClick={() => void haltenUmschalten()}
                        disabled={!!bruecke || zustand !== "gespraech"}
                        className="fi-tel-rund" data-art="halten" data-an={gehalten != null ? "1" : "0"}
                        aria-label={gehalten != null ? "Fortsetzen" : "Halten"} data-fiaon="halten"
                        title={gehalten != null ? "Gespräch fortsetzen" : "Kunden halten — er hört die FIAON-Warteschleife, du hörst ihn weiter"}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {gehalten != null
                      ? <path d="M8 5.5v13l10.5-6.5Z" />
                      : <><path d="M9 5v14" /><path d="M15 5v14" /></>}
                  </svg>
                  <span className="fi-tel-rund-wort">{gehalten != null ? "Fortsetzen" : "Halten"}</span>
                </button>
{/* E-611: nicht im Anruf von der Anrufseite — dort gibt es das Feld „Mitschreiben“. Zwei Felder für dasselbe Gespräch
                    schrieben an zwei Stellen, und die Notiz aus dem Telefon wirkte in der Nachbereitung wie verloren. */}
                {!ausDialer && (
                <button type="button" onClick={() => setGnotizOffen((v) => !v)}
                        className="fi-tel-rund" data-an={gnotizOffen || notiz.trim() ? "1" : "0"}
                        aria-label="Notiz" title="Notiz zum Gespräch">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                  <span className="fi-tel-rund-wort">Notiz</span>
                </button>
                )}
                {/* E-585 Nachtrag 9 (Teil 2): WEITERLEITEN — Kunde wartet kurz, dann klingelt der Kollege. */}
                <button type="button" onClick={() => void weiterOeffnen()}
                        disabled={!!bruecke || zustand !== "gespraech" || !callId}
                        className="fi-tel-rund" data-art="weiter" data-an={weiterOffen ? "1" : "0"}
                        aria-label="Weiterleiten" data-fiaon="weiterleiten"
                        title="An einen Kollegen weiterleiten">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 5l5 5-5 5" /><path d="M20 10H9a5 5 0 0 0-5 5v4" />
                  </svg>
                  <span className="fi-tel-rund-wort">Weiterleiten</span>
                </button>
              </div>
              <button type="button" onClick={auflegen} className="fi-tel-auflegen" aria-label="Auflegen">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"
                     style={{ transform: "rotate(135deg)" }}>
                  <path d="M4.5 3.5h3.6l1.8 4.5-2.3 1.4a12 12 0 0 0 5.5 5.5l1.4-2.3 4.5 1.8v3.6a1.5 1.5 0 0 1-1.7 1.5A16.5 16.5 0 0 1 3 5.2 1.5 1.5 0 0 1 4.5 3.5Z" />
                </svg>
                <span className="fi-tel-auflegen-wort">Auflegen</span>
              </button>
            </div>

            {/* ── E-585 Nachtrag 9 (Teil 2): AN WEN WEITERLEITEN? ─────────────── */}
            {weiterOffen && !schmal && (
              <div className="fi-tel-weiter" role="dialog" aria-label="Weiterleiten an" data-fiaon="weiter-liste">
                <p className="fi-tel-weiter-titel">An wen weiterleiten?</p>
                {weiterInhalt()}
              </div>
            )}

            {/* ── DTMF: am Rechner unter der Leiste, am Handy Vollbild ────
                „Wähltastatur als eigene Vollbild-Ansicht (umschalten, nicht
                scrollen)." Beide Wege senden über dasselbe `tasteSenden`
                (sendDigits) — nur die Darstellung unterscheidet sich. */}
            {tastenOffen && !schmal && (
              <div style={{ marginTop: 14 }}>
                <FiaonTastatur klein onZiffer={tasteSenden} />
              </div>
            )}
            <p className="fi-tel-karte-klein" style={{ marginTop: 14 }}>
              Höchstdauer {stand.maxMinuten} Minuten.
            </p>
          </div>
        )}

        {/* ── Vollbild-Ansichten am Handy (Tastatur / Notiz) ────────────── */}
        {tastenOffen && schmal
          && (zustand === "waehlt" || zustand === "klingelt" || zustand === "gespraech") && (
          <div className="fi-tel-voll" role="dialog" aria-label="Wähltastatur im Gespräch">
            <div className="fi-tel-voll-kopf">
              <div className="min-w-0">
                <p className="fi-tel-voll-titel">Ziffern ins Gespräch</p>
                <p className="fi-tel-voll-unter">
                  {werName}{zustand === "gespraech" ? ` · ${dauerText(sekunden)}` : ""}
                </p>
              </div>
              <button type="button" onClick={() => setTastenOffen(false)}
                      aria-label="Tastatur schließen" className="fi-tel-zu">
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                     strokeWidth={1.8} strokeLinecap="round"><path d="m5 5 10 10M15 5 5 15" /></svg>
              </button>
            </div>
            <div className="fi-tel-voll-mitte">
              <FiaonTastatur onZiffer={tasteSenden} />
            </div>
            <button type="button" className="fi-tel-voll-zurueck"
                    onClick={() => setTastenOffen(false)}>
              Zurück zum Gespräch
            </button>
          </div>
        )}
        {weiterOffen && schmal && zustand === "gespraech" && (
          <div className="fi-tel-voll" role="dialog" aria-label="Weiterleiten an">
            <div className="fi-tel-voll-kopf">
              <div className="min-w-0">
                <p className="fi-tel-voll-titel">An wen weiterleiten?</p>
                <p className="fi-tel-voll-unter">{werName} · {dauerText(sekunden)}</p>
              </div>
              <button type="button" onClick={() => setWeiterOffen(false)} aria-label="Weiterleiten schließen" className="fi-tel-zu">
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                     strokeWidth={1.8} strokeLinecap="round"><path d="m5 5 10 10M15 5 5 15" /></svg>
              </button>
            </div>
            <div className="fi-tel-voll-mitte fi-tel-weiter" data-fiaon="weiter-liste">{weiterInhalt()}</div>
            <button type="button" className="fi-tel-voll-zurueck" onClick={() => setWeiterOffen(false)}>
              Zurück zum Gespräch
            </button>
          </div>
        )}
        {gnotizOffen && schmal
          && (zustand === "waehlt" || zustand === "klingelt" || zustand === "gespraech") && (
          <div className="fi-tel-voll" role="dialog" aria-label="Notiz zum Gespräch">
            <div className="fi-tel-voll-kopf">
              <div className="min-w-0">
                <p className="fi-tel-voll-titel">Notiz</p>
                <p className="fi-tel-voll-unter">
                  {werName}{zustand === "gespraech" ? ` · ${dauerText(sekunden)}` : ""}
                </p>
              </div>
              <button type="button" onClick={() => setGnotizOffen(false)}
                      aria-label="Notiz schließen" className="fi-tel-zu">
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                     strokeWidth={1.8} strokeLinecap="round"><path d="m5 5 10 10M15 5 5 15" /></svg>
              </button>
            </div>
            <textarea value={notiz} onChange={(e) => setNotiz(e.target.value)}
                      autoFocus
                      placeholder="Notiz zum Gespräch — geht mit dem Ergebnis in die Akte."
                      aria-label="Notiz zum Gespräch"
                      className="fi-tel-notiz fi-tel-voll-notiz" />
            <button type="button" className="fi-tel-voll-zurueck"
                    onClick={() => setGnotizOffen(false)}>
              Fertig — zurück zum Gespräch
            </button>
          </div>
        )}

        {/* ── E-585 Nachtrag 3: Der Pflicht-Schritt „Wie lief es?" und die Liste
            „X ohne Ergebnis" sind weg. Das freiwillige Ergebnis steht als Karte
            „Letztes Gespräch" oben in der Wählansicht (`karteNach`). */}
        {/* E-585 Nachtrag 11: im Wählfeld steht die Meldung am Anrufknopf (siehe dort) — hier nur in den anderen Ansichten. */}
        {meldung && zustand !== "bereit" && <p className="fi-tel-meldung">{meldung}</p>}
        {notizRest && (
          <div className="fi-tel-meldung" role="status" data-fiaon="notiz-rest">
            <p>Notiz vom letzten Gespräch ({notizRest.von}), noch nicht gespeichert: „{notizRest.text}“</p>
            <div className="fi-tel-nach-chips">
              <button type="button" className="fi-tel-nach-chip" onClick={() => void navigator.clipboard?.writeText(notizRest.text).catch(() => {})}>Kopieren</button>
              <button type="button" className="fi-tel-nach-chip" data-ton="leise" onClick={() => setNotizRest(null)}>Ist erledigt</button>
            </div>
          </div>
        )}
        </div>
      </AnrufBuehne>

      {/* ── DIE TAFEL ALS RÜCKFALL, ÜBER DEM GERÄT ───────────────────────
          Der Vorgesetzte: „Es erscheint hinter dem Telefon (da ist alles
          geblurt, man erkennt nichts)."

          Gemessen: Das Gerät liegt bei z-index 420, die Ebene bei 400. Die
          Tafel lag zwangsläufig darunter.

          Der Hauptweg führt jetzt durch das Display selbst — diese Tafel
          bleibt für den Fall, dass jemand sie von anderswo öffnet. Die
          Hülle hebt sie über das Gerät. */}
      <div className="fi-ri-ueber-geraet">
      <RichtlinienTafel
        offen={tafelOffen}
        daten={richtlinie}
        name={nameGetippt} onName={(v) => { setNameGetippt(v); setRiFehler(null); }}
        gelesen={gelesen} onGelesen={setGelesen}
        onZu={() => setTafelOffen(false)}
        onAnnehmen={() => void richtlinieAnnehmen()}
        fehler={riFehler}
      />
      </div>
    </>
  );
}

/** Von überall aus anrufen — die Kundenkarte schickt nur ein Ereignis. */
export function anrufStarten(
  nummer: string, personId?: number | null, name?: string,
  kontext?: { rateId?: number | null },
): void {
  window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer, personId, name, rateId: kontext?.rateId ?? null } }));
}


// ═══════════════════════════════════════════════════════════════════════════
// DIE STYLES SIND AUSGEZOGEN (23.08.2026)
//
// Hier standen TELEFON_CSS, EINGEHEND_CSS und TELEFON_DATEN_CSS — rund 600
// Zeilen Gerätestyling als Template-Strings. Sie liegen jetzt unverändert
// (gleiche Klassen, gleicher .fi-tel-/.fi-ein-Präfix) in
// client/src/styles/softphone.css, zusammen mit den neuen Zonen- und
// Handy-Regeln. Nur der schwebende Knopf und der Statuspunkt sind oben im
// JSX eingebettet geblieben — scripts/pruef-feinschliff.ts misst beide im
// Quelltext dieser Komponente.
// ═══════════════════════════════════════════════════════════════════════════
